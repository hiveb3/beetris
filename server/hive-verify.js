// Verifies a wallet login (Hive Keychain on Hive, WhaleVault on Blurt): the signature over sha256(challenge) must recover to one
// of the account's current posting public keys on chain. No private key ever leaves the player's wallet.
const fs = require('fs');
const path = require('path');
const { Client, Signature, cryptoUtils } = require('@hiveio/dhive');
const { CHAINS, chainOf } = require('./chains');

// Resilience over a single-provider dependency, not a local node (a full/low-mem hived node needs 400-600GB+
// for the block log alone and days to sync — the VPS has 241GB free, so public RPC fallbacks was the
// practical choice; see project_hbp_tetris_deploy memory for the trade-off discussion).
// This list is a last-resort fallback if nodes.json (kept fresh by update-nodes.js from the community
// beacon.peakd.com health service, see its own comments) is missing, empty or unreadable.
// anyx.io dropped 2026-10-22: HTTP 502, destabilized dhive's failover across the timeout window.
// hive-api.arcange.eu and rpc.ausbit.dev tested 2026-10-22 and dropped: timeout / HTTP 521 (origin down).
const STATIC_FALLBACK_NODES = CHAINS.hive.staticNodes;

// Node list for one chain: its nodes file if present and sane, else the static list; a local node
// (LOCAL_HIVE_NODE / LOCAL_BLURT_NODE) is always tried first when set.
function currentNodes(chain = 'hive') {
  const c = CHAINS[chainOf(chain)];
  let nodes;
  try {
    const data = JSON.parse(fs.readFileSync(path.join(__dirname, c.nodesFile), 'utf8'));
    nodes = (Array.isArray(data.nodes) && data.nodes.length >= 2) ? data.nodes : c.staticNodes;
  } catch (e) { nodes = c.staticNodes; } // missing/corrupt file: fall through to the static list
  // Deployment-specific, not part of the generic project: if this particular server happens to be running
  // alongside its own full node (e.g. a witness node on the same host, reachable over localhost with
  // near-zero latency and no external dependency at all), set the env var and it's always tried first.
  if (process.env[c.localEnv]) return [process.env[c.localEnv], ...nodes];
  return nodes;
}

const defaultClient = (chain = 'hive') => {
  const c = CHAINS[chainOf(chain)];
  return new Client(currentNodes(c.id), { timeout: 15000, failoverThreshold: 3, chainId: c.chainId, addressPrefix: c.prefix });
};

// Keys are compared without their 3-letter prefix (STM / BLT): the base58 part is the same key and checksum
// on both chains, so this works whatever prefix a library prints.
const keyBody = k => String(k).replace(/^[A-Z]{3}/, '');

async function verifyLogin({ username, challenge, signature }, client, chain = 'hive') {
  if (!username || !challenge || !signature) return { ok: false, reason: 'missing-fields' };
  const c = CHAINS[chainOf(chain)];
  client = client || defaultClient(c.id);
  let recovered;
  try { recovered = Signature.fromString(String(signature).replace(/^0x/, '')).recover(cryptoUtils.sha256(challenge), c.prefix).toString(); }
  catch (e) { return { ok: false, reason: 'bad-signature' }; }
  const [account] = await client.database.getAccounts([username]);
  if (!account) return { ok: false, reason: 'no-account' };
  const postingKeys = account.posting.key_auths.map(([key]) => keyBody(key));
  return postingKeys.includes(keyBody(recovered)) ? { ok: true, publicKey: recovered } : { ok: false, reason: 'key-mismatch' };
}

module.exports = { verifyLogin, defaultClient, currentNodes, keyBody };
