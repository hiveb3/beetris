/* BeeTris releases, newest first.
   The first entry is the current version shown in the game. To ship a new version, add an entry at the top,
   then run `node scripts/changelog.js` to regenerate CHANGELOG.md.
   Versioning: vMAJOR.MINOR.PATCH. New features bump MINOR, bug fixes bump PATCH; v1.0.0 marks the end of beta. */
window.HBP_RELEASES = [
  {
    version: '0.15.0',
    date: '2026-12-04',
    notes: [
      'BeeTris now runs on Blurt too: hiveb3.github.io/beetris/blurt/ is the same game with BLURT, BP and Bandwidth, login with WhaleVault and its own on-chain leaderboard.',
      'Blurt has no downvotes, so on Blurt the downvote event becomes "Downvote 404": a spammer cannot find the button, burns fees out of spite, and a row of ash rises.',
      'Versus rooms are shared: Hive and Blurt players can meet in the same room.',
      'Witness vote links now open a working voting page.',
      'Home screen fits short windows (laptops at 100% zoom): nothing is cut off at the top any more, and it scrolls if it still does not fit.',
      'Game over as a guest: the "Log in to post this score" button is now clearly visible, so you can log in after the run and still put that score on-chain.',
    ],
  },
  {
    version: '0.14.0',
    date: '2026-10-30',
    notes: [
      'My playlist: in Controls, choose which tracks play. Logged in with Hive, your playlist is saved to your account and follows you to any device.',
      'New to Hive? The home screen now links to a free Ecency signup (ecency.com/signup/free), invited by @hive3.',
    ],
  },
  {
    version: '0.13.0',
    date: '2026-10-29',
    notes: [
      'Classical soundtrack: famous public-domain pieces (Liszt, Rimsky-Korsakov, Grieg, Beethoven, Vivaldi and more) play shuffled during the game, with a credit for each track.',
      'Press T for the next track. If the music can\'t load, the original 8-bit loop plays instead.',
    ],
  },
  {
    version: '0.12.1',
    date: '2026-10-29',
    notes: [
      'Global leaderboard: tap a player to congratulate them with a ready-made Wave on Ecency.',
    ],
  },
  {
    version: '0.12.0',
    date: '2026-10-29',
    notes: [
      'Gentler soft drop: holding down starts slow and speeds up with each hardfork, instead of racing from the first piece.',
      'Chain events are calmer: they come less often and show as a small notice at the top of the board instead of a big banner in the middle.',
      'The Rules page now explains what each chain event does (whale upvote, downvote, airdrop, missed block, swarm, spam), in all 8 languages.',
      'Home screen note updated: Hive login and on-chain records are live.',
    ],
  },
  {
    version: '0.11.1',
    date: '2026-10-26',
    notes: [
      'Rotation kicks now also try moving the piece down a row, fixing cases where a rotate felt completely dead once the stack got tall and cluttered at high speed.',
      'When a rotation truly has no room (every kick position is blocked), you now hear a clear error sound instead of silence, so it reads as "blocked" rather than "broken".',
    ],
  },
  {
    version: '0.11.0',
    date: '2026-10-20',
    notes: [
      'Phone controls redesigned as one symmetric deck: two thumb clusters of the same size, set in from the edges.',
      'Left thumb: a wide hard-drop bar above two big Left and Right keys. Right thumb: a big clockwise rotate, with counter-clockwise above and soft drop below on the inner side.',
      'Spare screen height now goes to bigger keys instead of an empty band under the board.',
    ],
  },
  {
    version: '0.10.0',
    date: '2026-10-20',
    notes: [
      'Phone controls rearranged: the left thumb moves and drops (Left and Right side by side, the hard drop centered above them with a clear gap), the right thumb rotates (big clockwise, small counter-clockwise at its upper left, a slim soft drop below).',
      'Every phone button now has a touch area of at least 44 by 44 pixels.',
      'Visit counts now group game overs by lines cleared and are ready for versus and Hive login events.',
    ],
  },
  {
    version: '0.9.0',
    date: '2026-10-20',
    notes: [
      'Consensus Seal reworked: when it lands it is used up and clears the top three rows of your stack, wherever you put it.',
      'Stronger flag bomb: it blasts the 3×3 area where it lands and clears those three columns all the way to the top.',
      'Records now show the game version of each run.',
    ],
  },
  {
    version: '0.8.0',
    date: '2026-10-20',
    notes: [
      'Phone controls rebuilt for the thumbs: a big clockwise rotate in the middle of a left-hand cross (move beside it, soft drop below, small counter-clockwise above), and only the hard drop on the right.',
      'Clearer specials: the flag bomb now clears its whole column, the Consensus Seal shows x/10 counters on every row it would touch, each special explains itself the first time, and the bee button lights up when you can afford one.',
      'On-screen goals (lines to the next hardfork, your best), no accidental restart right after a game over, a turn-your-phone notice, and groundwork for versus play and Hive login.',
    ],
  },
  {
    version: '0.7.0',
    date: '2026-10-14',
    notes: [
      'Phone controls regrouped by hand: rotate and move on the left, soft and hard drop on the right.',
      'Everything fits one screen: the home page switches between Play, Rules, Controls, Records and Version tabs, and long lists swipe sideways instead of scrolling.',
    ],
  },
  {
    version: '0.6.0',
    date: '2026-10-13',
    notes: [
      'New rare piece: the Consensus Seal, an H-shaped block from HF26 that fills and clears rows that are at least 70% full.',
      'Original 8-bit background music that speeds up with each hardfork, with its own on/off switch (N key) separate from sound effects (M key).',
      'Version number and this changelog in the home page footer.',
    ],
  },
  {
    version: '0.5.0',
    date: '2026-10-10',
    notes: [
      'Moved to its own repository and a new address: d-bot-2026.github.io/hive-block-producer.',
      'Search engine verification and updated share links for the new address.',
    ],
  },
  {
    version: '0.4.0',
    date: '2026-10-09',
    notes: [
      'Public launch: search engines may index the site, with share previews for LINE, Threads and Hive.',
      'New-player warm-up (slower pieces until the first clear) and a 10-second controls hint.',
      'Unofficial fan project notice.',
    ],
  },
  {
    version: '0.3.0',
    date: '2026-10-08',
    notes: [
      'Renamed to Hive Block Producer, with a home page, guest nickname and top-10 records on this device.',
      'Eight languages, English by default, and a notice that in-game HIVE, HBD and RC have no real value.',
      'Cookie-free visit counting with GoatCounter.',
    ],
  },
  {
    version: '0.2.0',
    date: '2026-10-07',
    notes: [
      'Phone controls split into a square move pad and round rotate keys to avoid mis-taps.',
      'Chinese and English interface.',
    ],
  },
  {
    version: '0.1.0',
    date: '2026-10-07',
    notes: [
      'First playable build: a Hive-themed block puzzle with HIVE and HBD tokens, Resource Credits, worker bees and flag bombs.',
      'Hardfork eras every 10 lines and random chain events such as whale upvotes, downvotes and airdrops.',
    ],
  },
];

// Credit to the original author (shown on the home screen and in the info tab).
(function () {
  function addCredit() {
    var html = '🎮 BeeTris is a fork of <b>Hive Block Producer</b>, the original game by ' +
      '<a href="https://peakd.com/@deanliu" target="_blank" rel="noopener" style="color:inherit">@deanliu</a>. Thank you! 🐝';
    var spots = [];
    var disc = document.querySelectorAll('.home .hero-copy .disclaimer');
    // on the home screen the credit shares the last note box (one box less, so the screen fits on short windows)
    if (disc.length && !disc[disc.length - 1].querySelector('.credit-deanliu')) {
      var span = document.createElement('span');
      span.className = 'credit-deanliu';
      span.setAttribute('data-bt-keep', '');
      span.style.display = 'block'; span.style.marginTop = '4px';
      span.innerHTML = html;
      disc[disc.length - 1].appendChild(span);
    }
    var info = document.getElementById('view-info');
    if (info) spots.push(info);
    spots.forEach(function (parent) {
      if (parent.querySelector('.credit-deanliu')) return;
      var p = document.createElement('p');
      p.className = 'disclaimer credit-deanliu';
      p.setAttribute('data-bt-keep', ''); // the original game's name stays "Hive Block Producer" on Blurt too
      p.innerHTML = html;
      parent.appendChild(p);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addCredit);
  else addCredit();
})();
