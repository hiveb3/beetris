// The two chains BeeTris runs on. Hive is the default everywhere, so every old request (no `chain` field)
// keeps working exactly as before; Blurt is opted into with chain=blurt.
// Blurt is a Steem fork like Hive: same account names, same key format with a different prefix (BLT),
// same condenser_api, but no RC (every operation pays a small BLURT fee) and no downvotes.
const CHAINS = {
  hive: {
    id: 'hive',
    prefix: 'STM',
    chainId: 'beeab0de00000000000000000000000000000000000000000000000000000000',
    nodesFile: 'nodes.json',          // kept fresh by update-nodes.js
    staticNodes: [
      'https://api.hive.blog', 'https://api.deathwing.me', 'https://api.syncad.com',
      'https://api.openhive.network', 'https://techcoderx.com', 'https://api.c0ff33a.uk',
    ],
    localEnv: 'LOCAL_HIVE_NODE',
    appId: 'hive_block_producer',     // custom_json id of on-chain score records (unchanged since v0.x)
    files: { board: 'leaderboard.json', history: 'leaderboard-history.json' },
  },
  blurt: {
    id: 'blurt',
    prefix: 'BLT',
    chainId: 'cd8d90f29ae273abec3eaa7731e25934c63eb654d55080caff2ebb7f5df6381f',
    nodesFile: 'nodes-blurt.json',    // optional override, same shape as nodes.json: { "nodes": [...] }
    staticNodes: ['https://rpc.blurt.blog', 'https://blurt-rpc.saboin.com', 'https://rpc.blurt.world'],
    localEnv: 'LOCAL_BLURT_NODE',
    appId: 'beetris',
    files: { board: 'leaderboard-blurt.json', history: 'leaderboard-history-blurt.json' },
  },
};

// Anything that is not exactly "blurt" means Hive, so a typo can never open a third, empty board.
const chainOf = v => (String(v || '').trim().toLowerCase() === 'blurt' ? 'blurt' : 'hive');

module.exports = { CHAINS, chainOf };
