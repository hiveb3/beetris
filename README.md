# BeeTris

A free browser block puzzle game with a Hive blockchain theme. Stack transactions, survive hardforks, dodge downvotes.

**Play on Hive:** https://hiveb3.github.io/beetris/
**Play on Blurt:** https://hiveb3.github.io/beetris/blurt/

## Credits

BeeTris is a fork of **Hive Block Producer**, the original game created by [@deanliu](https://peakd.com/@deanliu). Thank you for the idea and the code this game grew from. 🐝

- No login, no install, works on desktop and mobile, 8 languages.
- All HIVE, HBD, HP and RC in the game are game points only. They are not real cryptocurrency, have no value and cannot be withdrawn. The game does not connect to any wallet or blockchain.
- Unofficial fan project, not affiliated with Hive.

Feedback and bug reports: [Issues](https://github.com/hiveb3/beetris/issues).

## Versions

The current version and release notes live in `version.js` (shown in the game footer). After adding a release there, run `node scripts/changelog.js` to regenerate [CHANGELOG.md](CHANGELOG.md).

## Versus play and Hive login (in progress)

`net/` holds the browser modules and `server/` a small reference server. They are built and tested but not switched on yet. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for how they fit and the planned order.

## Hive and Blurt

One game, two chains. `chain.js` picks the chain from the address (`/beetris/blurt/`, or `?chain=blurt` for testing)
and holds everything chain-specific: token names (BLURT, BP, BW), wallet (Hive Keychain or WhaleVault), links,
and the "Downvote 404" event (Blurt has no downvotes). The Blurt page is built at deploy time by
`scripts/build-blurt.sh` from the same `index.html`, so every change to the game reaches both chains.
The server (`server/`) takes an optional `chain` on every endpoint and keeps a separate leaderboard per chain.
