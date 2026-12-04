// Blurt checks: WhaleVault-style login with a BLT key, Blurt leaderboard kept apart from Hive's,
// score found in account history when the wallet gives no transaction id, one record counts once,
// verified chain stamped on relay messages. Uses a fake chain, never a real node.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const WebSocket = require('ws');
const { PrivateKey, cryptoUtils } = require('@hiveio/dhive');

const files = ['leaderboard-blurt.json', 'leaderboard-history-blurt.json', 'leaderboard.json', 'leaderboard-history.json']
  .map(f => path.join(__dirname, f));
const playlistsFile = path.join(__dirname, 'playlists-test-blurt.json');
process.env.PLAYLISTS_FILE = playlistsFile;
const clean = () => [...files, playlistsFile].forEach(f => { try { fs.unlinkSync(f); } catch (e) { /* not there */ } });
clean();

const { createServer } = require('./relay');

(async () => {
  const key = PrivateKey.fromSeed('beetris-blurt-test-' + Date.now());
  const pubBLT = 'BLT' + key.createPublic().toString().slice(3); // how a Blurt node prints the same key
  const payload = JSON.stringify({ app: 'beetris/test', score: 12.345, lines: 40, hf: 27, seconds: 300, seed: 7 });
  const history = [[0, { trx_id: 'aaa111', op: ['vote', { voter: 'bea' }] }],
    [1, { trx_id: 'bbb222', op: ['custom_json', { id: 'beetris', required_posting_auths: ['bea'], json: payload }] }]];
  const fakeBlurt = {
    database: { getAccounts: async names => names.filter(n => n === 'bea').map(n => ({ name: n, posting: { key_auths: [[pubBLT, 1]] } })) },
    call: async (api, method, params) => {
      if (method === 'get_account_history') return params[0] === 'bea' ? history : [];
      if (method === 'get_transaction') return params[0] === 'bbb222' ? { operations: [history[1][1].op] } : null;
      throw new Error('unexpected ' + method);
    },
  };
  const fakeHive = { database: { getAccounts: async () => [] }, call: async () => { throw new Error('hive must not be asked'); } };
  const { server } = createServer({ allowedOrigin: '*', hiveClient: fakeHive, blurtClient: fakeBlurt });
  await new Promise(r => server.listen(0, r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const post = (p, body) => fetch(base + p, { method: 'POST', body: JSON.stringify(body) });

  // login on Blurt
  const { challenge } = await (await fetch(`${base}/auth/challenge?user=bea&chain=blurt`)).json();
  assert.ok(challenge.includes('chain: blurt'), 'Blurt challenge names its chain');
  const signature = key.sign(cryptoUtils.sha256(challenge)).toString();
  const ok = await (await post('/auth/verify', { username: 'bea', challenge, signature })).json();
  assert.ok(ok.ok && ok.token && ok.chain === 'blurt', 'BLT posting key logs in on Blurt');
  // the same account name asked as Hive must go to the Hive node, not Blurt
  const { challenge: ch } = await (await fetch(`${base}/auth/challenge?user=bea`)).json();
  const onHive = await post('/auth/verify', { username: 'bea', challenge: ch, signature: key.sign(cryptoUtils.sha256(ch)).toString() });
  assert.strictEqual(onHive.status, 401, 'a Blurt key is not a Hive login');

  // leaderboard: no txId (WhaleVault), found in history; a second submit of the same record is ignored
  const s1 = await (await post('/leaderboard/submit', { chain: 'blurt', username: 'bea', score: 12.345 })).json();
  assert.ok(s1.ok && s1.replaced, 'score found in account history');
  const s2 = await (await post('/leaderboard/submit', { chain: 'blurt', username: 'bea', score: 12.345, txId: 'bbb222' })).json();
  assert.ok(s2.ok && s2.duplicate, 'one on-chain record counts once ' + JSON.stringify(s2));
  const fake = await (await post('/leaderboard/submit', { chain: 'blurt', username: 'bea', score: 99 })).json();
  assert.ok(!fake.ok, 'an invented score is refused');
  const bBoard = await (await fetch(`${base}/leaderboard?chain=blurt&username=bea`)).json();
  assert.strictEqual(bBoard.entries.length, 1); assert.strictEqual(bBoard.me.rank, 1); assert.strictEqual(bBoard.chain, 'blurt');
  const hBoard = await (await fetch(`${base}/leaderboard`)).json();
  assert.strictEqual(hBoard.entries.length, 0, 'Hive board untouched');

  // playlist saved under the Blurt name
  await post('/playlist', { token: ok.token, tracks: ['liszt-la-campanella.mp3'] });
  assert.ok(JSON.parse(fs.readFileSync(playlistsFile, 'utf8'))['blurt:bea'], 'Blurt playlists are prefixed');

  // relay stamps the chain
  const open = () => new Promise(r => { const w = new WebSocket(base.replace('http', 'ws')); w.on('open', () => r(w)); });
  const a = await open(), b = await open();
  const got = new Promise(r => b.on('message', m => r(JSON.parse(m))));
  b.send(JSON.stringify({ v: 1, t: 'ready', from: 'b', room: 'rb' }));
  await new Promise(r => setTimeout(r, 50));
  a.send(JSON.stringify({ v: 1, t: 'hello', from: 'a', room: 'rb', name: 'bea', token: ok.token }));
  const msg = await got;
  assert.strictEqual(msg.hive, 'bea'); assert.strictEqual(msg.chain, 'blurt');
  a.close(); b.close(); server.close(); clean();
  console.log('blurt tests passed');
})().catch(e => { console.error(e); clean(); process.exit(1); });
