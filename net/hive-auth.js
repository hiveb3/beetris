/* BeeTris: Hive login module (not wired into the UI yet).
 *
 * What it does: proves a player controls a Hive account by having their wallet sign a one-time challenge
 * with the account's posting key. The game never sees a private key.
 *
 * Hive:  Hive Keychain (browser extension, and the Keychain mobile app's in-app browser).
 * Blurt: WhaleVault (browser extension), chosen automatically when window.BT.id is 'blurt' (see chain.js).
 * Next:  HiveSigner and HiveAuth through the Aioha library, behind the same login() call.
 *
 * Trust model: the signature only counts once a server has checked it (server/hive-verify.js). Without a
 * server the session is marked verified:false and must be treated like a self-chosen nickname.
 *
 * Usage:
 *   await HBPAuth.login('alice', { server: 'https://api.example.com' });
 *   HBPAuth.current();   // { username, method, verified, token, at } or null
 *   HBPAuth.logout();
 *   await HBPAuth.postScore({ total, lines, hf, seconds, seed });   // optional on-chain record, see docs/ARCHITECTURE.md
 */
(function () {
  'use strict';
  const BT = window.BT || { id: 'hive', sessionKey: 'hbp-session' };
  const BLURT = BT.id === 'blurt';
  const SESSION_KEY = BT.sessionKey || 'hbp-session'; // separate per chain: a Blurt login is not a Hive login
  // custom_json id for on-chain score records (must match server/chains.js)
  const APP_ID = BLURT ? 'beetris' : 'hive_block_producer';
  // Hive account names: 3 to 16 chars, lowercase, dot-separated segments that start with a letter
  const NAME_RE = /^(?=.{3,16}$)[a-z][a-z0-9-]*[a-z0-9](\.[a-z][a-z0-9-]*[a-z0-9])*$/;
  const listeners = [];

  const store = {
    get() { try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch (e) { return null; } },
    set(v) { try { if (v) localStorage.setItem(SESSION_KEY, JSON.stringify(v)); else localStorage.removeItem(SESSION_KEY); } catch (e) { /* storage unavailable */ } },
  };
  const changed = s => listeners.forEach(fn => { try { fn(s); } catch (e) { /* ignore */ } });
  const isValidName = name => NAME_RE.test(String(name || '').trim().toLowerCase());
  // anonymous event counts through the game's analytics (event name only, never the account name)
  const report = name => { try { if (window.HBP && window.HBP.track) window.HBP.track(name); } catch (e) { /* ignore */ } };
  const hasWhaleVault = () => typeof window !== 'undefined' && !!window.whalevault;
  // name kept for old callers: "is the wallet of this chain installed?"
  const hasKeychain = () => (BLURT ? hasWhaleVault() : (typeof window !== 'undefined' && !!window.hive_keychain));
  const hasWallet = hasKeychain;
  const walletErr = msg => new Error(msg || (BLURT ? 'whalevault-missing' : 'keychain-missing'));

  // WhaleVault: Blurt accounts are written "blt:name"; the answer is { success, result, data, message, error }
  function whaleVault(account, message, key, reason, format) {
    return new Promise((resolve, reject) => {
      if (!hasWhaleVault()) { reject(walletErr()); return; }
      window.whalevault.requestSignBuffer('beetris', 'blt:' + account, message, key, reason, format, res => {
        if (res && res.success) resolve(res);
        else reject(new Error((res && (res.error || (res.message && res.message.message) || res.message)) || 'sign-rejected'));
      });
    });
  }

  // Blurt RPC with failover over the nodes listed in chain.js
  async function blurtRpc(method, params) {
    let last;
    for (const n of (BT.nodes || ['https://rpc.blurt.blog'])) {
      try {
        const r = await (await fetch(n, { method: 'POST', body: JSON.stringify({ jsonrpc: '2.0', method, params, id: 1 }) })).json();
        if (r.result !== undefined) return r.result;
        last = new Error((r.error && r.error.message) || 'rpc-error');
        if (r.error) throw last; // a real chain error is the same on every node
      } catch (e) { last = e; if (/assert|missing|exception/i.test(e.message)) throw e; }
    }
    throw last || new Error('no-blurt-node');
  }

  // Blurt broadcast: WhaleVault signs the transaction (format 'tx', like blurtjs does), we send it ourselves,
  // so we get the transaction id back for the leaderboard.
  async function blurtBroadcast(username, operations, key, reason) {
    const g = await blurtRpc('condenser_api.get_dynamic_global_properties', []);
    const refBlockNum = g.head_block_number & 0xffff;
    const refBlockPrefix = parseInt(g.head_block_id.substr(8, 8).match(/../g).reverse().join(''), 16);
    const res = await whaleVault(username, { ref_block_num: refBlockNum, ref_block_prefix: refBlockPrefix, operations, chainId: BT.chainId }, key, reason, 'tx');
    const exp = res.data && res.data.message && res.data.message.expiration;
    const expiration = new Date(exp ? exp * 1000 : Date.now() + 60e3).toISOString().slice(0, 19);
    const tx = { ref_block_num: refBlockNum, ref_block_prefix: refBlockPrefix, expiration, operations, extensions: [], signatures: [res.result] };
    const out = await blurtRpc('condenser_api.broadcast_transaction_synchronous', [tx]);
    return { txId: out && out.id, result: out };
  }

  function keychainSign(username, message) {
    if (BLURT) return whaleVault(username, message, 'Posting', 'BeeTris login', 'hex')
      .then(res => ({ signature: res.result, publicKey: res.publicKey || (res.data && res.data.publicKey) || null }));
    return new Promise((resolve, reject) => {
      if (!hasKeychain()) { reject(walletErr()); return; }
      window.hive_keychain.requestSignBuffer(username, message, 'Posting', res => {
        if (res && res.success) resolve({ signature: res.result, publicKey: res.publicKey || (res.data && res.data.publicKey) || null });
        else reject(new Error((res && (res.error || res.message)) || 'sign-rejected'));
      });
    });
  }

  async function getChallenge(username, server) {
    if (server) {
      const r = await fetch(`${server}/auth/challenge?user=${encodeURIComponent(username)}${BLURT ? '&chain=blurt' : ''}`, { credentials: 'omit' });
      if (!r.ok) throw new Error('challenge-failed');
      return (await r.json()).challenge;
    }
    // offline fallback: still signed by the wallet, but nobody checks it, so the session stays unverified
    const nonce = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join('');
    return `${BLURT ? 'beetris login\nchain: blurt' : 'hive-block-producer login'}\naccount: ${username}\ntime: ${new Date().toISOString()}\nnonce: ${nonce}`;
  }

  async function login(username, opts = {}) {
    try { const session = await doLogin(username, opts); report('hive-login'); return session; } catch (e) { report('hive-login-fail'); throw e; }
  }
  async function doLogin(username, opts) {
    const name = String(username || '').trim().toLowerCase().replace(/^@/, '');
    if (!isValidName(name)) throw new Error('invalid-name');
    const method = opts.method || (BLURT ? 'whalevault' : 'keychain');
    if (method !== 'keychain' && method !== 'whalevault') throw new Error('method-not-ready'); // HiveSigner / HiveAuth arrive with Aioha
    const challenge = await getChallenge(name, opts.server);
    const { signature, publicKey } = await keychainSign(name, challenge);
    let session = { username: name, method, chain: BT.id, verified: false, token: null, at: Date.now() };
    if (opts.server) {
      const r = await fetch(`${opts.server}/auth/verify`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'omit',
        body: JSON.stringify({ username: name, challenge, signature, publicKey }),
      });
      let v; try { v = await r.json(); } catch (e) { v = {}; }
      if (!r.ok || !v.ok) throw new Error(`verify-failed: ${v.reason || r.status}`);
      session = { ...session, verified: true, token: v.token || null };
    }
    store.set(session); changed(session);
    return session;
  }

  function logout() { store.set(null); changed(null); }
  function current() { return store.get(); }
  function onChange(fn) { listeners.push(fn); return () => { const i = listeners.indexOf(fn); if (i >= 0) listeners.splice(i, 1); }; }

  // Optional on-chain score record. Posting authority only. On Hive it costs Resource Credits, not HIVE;
  // on Blurt every operation pays a tiny BLURT fee. Always ask the player first: chain data is public and permanent.
  function postScore(stats) {
    const s = current();
    const payload = {
      app: `${BLURT ? 'beetris' : 'hive-block-producer'}/${(window.HBP && window.HBP.version()) || 'dev'}`,
      score: Number((stats.total / 1000).toFixed(3)), lines: stats.lines | 0, hf: stats.hf | 0,
      seconds: stats.seconds | 0, seed: stats.seed >>> 0,
    };
    if (BLURT) {
      if (!s) return Promise.reject(new Error('not-logged-in'));
      if (!hasWhaleVault()) return Promise.reject(walletErr());
      const op = ['custom_json', { required_auths: [], required_posting_auths: [s.username], id: APP_ID, json: JSON.stringify(payload) }];
      return blurtBroadcast(s.username, [op], 'Posting', 'BeeTris score').then(r => { report('hive-score-post'); return { txId: r.txId, payload }; });
    }
    return new Promise((resolve, reject) => {
      if (!s) { reject(new Error('not-logged-in')); return; }
      if (!hasKeychain()) { reject(walletErr()); return; }
      window.hive_keychain.requestCustomJson(s.username, APP_ID, 'Posting', JSON.stringify(payload), 'BeeTris score', res => {
        if (res && res.success) report('hive-score-post');
        if (res && res.success) resolve({ txId: res.result && (res.result.id || res.result.tx_id), payload });
        else reject(new Error((res && (res.error || res.message)) || 'broadcast-rejected'));
      });
    });
  }

  // transfer for the voluntary tip (active key). Blurt: WhaleVault; Hive: Keychain, as before.
  function transfer(from, to, amount, memo) {
    if (BLURT) return blurtBroadcast(from, [['transfer', { from, to, amount: Number(amount).toFixed(3) + ' BLURT', memo }]], 'Active', 'BeeTris tip');
    return new Promise((resolve, reject) => {
      if (!window.hive_keychain) { reject(walletErr()); return; }
      window.hive_keychain.requestTransfer(from, to, Number(amount).toFixed(3), memo, 'HIVE', res => {
        if (res && res.success) resolve(res); else reject(new Error((res && (res.error || res.message)) || 'cancelled'));
      }, true);
    });
  }

  window.HBPAuth = { APP_ID, chain: BT.id, isValidName, hasKeychain, hasWallet, login, logout, current, onChange, postScore, transfer };
})();
