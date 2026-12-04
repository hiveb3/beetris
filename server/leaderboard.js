// Shared, verified leaderboard (roadmap step 3): a player who has already broadcast a score on-chain via
// HBPAuth.postScore() can submit it here too. The server independently fetches that transaction from the
// chain and checks it actually contains the claimed custom_json before trusting it — the client reporting
// "I posted this score" is never taken at face value. No monetary value attached (see project memory:
// token/HP-reserve idea is announcement-only for now, not implemented).
const fs = require('fs');
const path = require('path');
const { defaultClient } = require('./hive-verify');
const { CHAINS, chainOf } = require('./chains');

// One board per chain (Hive and Blurt never mix). Hive keeps its original file names.
const fileOf = (chain, kind) => path.join(__dirname, CHAINS[chainOf(chain)].files[kind]);
const APP_ID = CHAINS.hive.appId; // must match HBPAuth's custom_json id in net/hive-auth.js (Blurt: CHAINS.blurt.appId)
const MAX_ENTRIES = 50;
const MAX_HISTORY = 5000; // every valid submission, not just personal bests — powers period filters below

function load(chain = 'hive') {
  try {
    const data = JSON.parse(fs.readFileSync(fileOf(chain, 'board'), 'utf8'));
    return Array.isArray(data.entries) ? data.entries : [];
  } catch (e) { return []; }
}
function save(entries, chain = 'hive') {
  fs.writeFileSync(fileOf(chain, 'board'), JSON.stringify({ updatedAt: new Date().toISOString(), entries }, null, 1));
}

// Every valid submission is appended here (unlike leaderboard.json, which only keeps each player's
// personal best). This is what lets 'daily'/'weekly' leaderboards reflect runs from that window, not just
// an all-time best that may be weeks old. Capped at MAX_HISTORY, oldest dropped first.
function loadHistory(chain = 'hive') {
  try {
    const data = JSON.parse(fs.readFileSync(fileOf(chain, 'history'), 'utf8'));
    return Array.isArray(data.entries) ? data.entries : [];
  } catch (e) { return []; }
}
function saveHistory(entries, chain = 'hive') {
  fs.writeFileSync(fileOf(chain, 'history'), JSON.stringify({ updatedAt: new Date().toISOString(), entries: entries.slice(-MAX_HISTORY) }, null, 1));
}

const PERIOD_MS = { daily: 24 * 3600e3, weekly: 7 * 24 * 3600e3 };
function periodCutoffISO(period) {
  const ms = PERIOD_MS[period];
  return ms ? new Date(Date.now() - ms).toISOString() : null; // null = no cutoff (alltime)
}

// Reduces a list of (possibly repeated) submissions down to each player's best score within that list.
function bestPerUser(list) {
  const best = new Map();
  for (const e of list) {
    const cur = best.get(e.username);
    if (!cur || cur.score < e.score) best.set(e.username, e);
  }
  return Array.from(best.values()).sort((a, b) => b.score - a.score);
}

// Verifies a transaction id actually exists on chain, was signed by `username`, and contains the chain's
// score custom_json whose payload matches the claimed stats (so a player can't just make up a txId or inflate
// the score they report alongside a real-but-different transaction).
// On Blurt the wallet (WhaleVault) does not always hand back a transaction id, so without txId the server
// looks for the matching custom_json itself in the player's most recent account history.
async function verifyOnChainScore({ username, txId, score }, client, chain = 'hive') {
  const c = CHAINS[chainOf(chain)];
  if (!username || typeof score !== 'number' || (!txId && c.id !== 'blurt')) return { ok: false, reason: 'missing-fields' };
  client = client || defaultClient(c.id);
  const matches = data => data && data.id === c.appId &&
    Array.isArray(data.required_posting_auths) && data.required_posting_auths.includes(username);
  const scoreOk = data => {
    let payload; try { payload = JSON.parse(data.json); } catch (e) { return null; }
    // the client rounds score to 3dp when it builds postScore()'s payload (see net/hive-auth.js) — match that
    return Math.abs(Number(payload.score) - score) > 0.0005 ? false : payload;
  };

  const fromHistory = async () => { // Blurt: search the last 100 operations of the account
    let hist;
    try { hist = await client.call('condenser_api', 'get_account_history', [username, -1, 100]); }
    catch (e) { return { ok: false, reason: 'node-error' }; }
    for (const [, h] of (Array.isArray(hist) ? hist.slice() : []).reverse()) {
      if (!h || !h.op || h.op[0] !== 'custom_json' || !matches(h.op[1])) continue;
      const payload = scoreOk(h.op[1]);
      if (payload) return { ok: true, payload, txId: h.trx_id };
    }
    return { ok: false, reason: 'no-matching-custom-json' };
  };
  if (!txId) return fromHistory();

  let tx;
  try { tx = await client.call('condenser_api', 'get_transaction', [txId]); }
  catch (e) { tx = null; }
  // a Blurt node may not have indexed the transaction yet: look in the account history instead
  if ((!tx || !Array.isArray(tx.operations)) && c.id === 'blurt') return fromHistory();
  if (!tx || !Array.isArray(tx.operations)) return { ok: false, reason: 'tx-not-found' };

  const op = tx.operations.find(([type, data]) => type === 'custom_json' && matches(data));
  if (!op) return { ok: false, reason: 'no-matching-custom-json' };
  const payload = scoreOk(op[1]);
  if (payload === null) return { ok: false, reason: 'bad-payload' };
  if (payload === false) return { ok: false, reason: 'score-mismatch' };
  return { ok: true, payload };
}

async function submitScore({ username, txId, score }, client, chain = 'hive') {
  chain = chainOf(chain);
  const v = await verifyOnChainScore({ username, txId, score }, client, chain).catch(() => ({ ok: false, reason: 'node-error' }));
  if (!v.ok) return v;
  txId = txId || v.txId;

  const hist = loadHistory(chain);
  // Blurt board is new, so it starts strict: one on-chain record counts once
  if (chain === 'blurt' && hist.some(e => e.txId === txId)) return { ok: true, replaced: false, duplicate: true };
  const entry = { username, score, txId, at: new Date().toISOString() };

  // every valid submission counts toward period leaderboards, regardless of whether it's an all-time best
  hist.push(entry);
  saveHistory(hist, chain);

  const entries = load(chain);
  const existingIdx = entries.findIndex(e => e.username === username);
  if (existingIdx === -1) entries.push(entry);
  else if (entries[existingIdx].score < score) entries[existingIdx] = entry; // only replace with a better run
  else return { ok: true, replaced: false }; // valid submission, just not a personal best — nothing to change

  entries.sort((a, b) => b.score - a.score);
  save(entries.slice(0, MAX_ENTRIES), chain);
  return { ok: true, replaced: true };
}

// Unchanged on purpose: existing callers (relay.js's plain GET /leaderboard, the original test suite) use
// this for the all-time personal-best board exactly as before.
function getLeaderboard(limit = 20, chain = 'hive') {
  return load(chain).slice(0, limit).map(({ username, score, at }) => ({ username, score, at }));
}

// New: a period-aware board ('daily' | 'weekly' | 'alltime', default 'alltime'), with pagination.
// 'alltime' reuses the same personal-best entries as getLeaderboard() above, just paginated differently;
// 'daily'/'weekly' recompute each player's best *within that window* from the full submission history.
function getLeaderboardPeriod({ period = 'alltime', limit = 20, offset = 0, chain = 'hive' } = {}) {
  const list = period === 'alltime' ? load(chain) : bestPerUser(filterSince(loadHistory(chain), periodCutoffISO(period)));
  return {
    period,
    total: list.length,
    entries: list.slice(offset, offset + limit).map(({ username, score, at }) => ({ username, score, at })),
  };
}
function filterSince(list, cutoffISO) {
  return cutoffISO ? list.filter(e => e.at >= cutoffISO) : list;
}

// A specific player's rank within a period, even if they're outside the page a client happened to fetch.
// Returns null if that player has no qualifying submission in that window.
function getRank(username, period = 'alltime', chain = 'hive') {
  const list = period === 'alltime' ? load(chain) : bestPerUser(filterSince(loadHistory(chain), periodCutoffISO(period)));
  const idx = list.findIndex(e => e.username === username);
  if (idx === -1) return null;
  return { rank: idx + 1, score: list[idx].score, total: list.length };
}

module.exports = { submitScore, getLeaderboard, getLeaderboardPeriod, getRank, verifyOnChainScore, APP_ID };
