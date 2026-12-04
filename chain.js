/* BeeTris chain switch: one game, two chains.
   Hive is the default. Blurt is chosen by the address (/beetris/blurt/) or by ?chain=blurt for testing.
   Everything chain-specific lives here: names, wallet, links, nodes and the text swaps that turn the Hive
   wording of the game into Blurt wording. The game code reads window.BT and calls BT.fix() on its text.
   Load this file before i18n.js and the game. */
(function () {
  'use strict';
  const q = new URLSearchParams(location.search);
  const asked = (q.get('chain') || '').toLowerCase();
  const id = asked ? (asked === 'blurt' ? 'blurt' : 'hive') : (/\/blurt(\/|\/index\.html)?$/i.test(location.pathname) ? 'blurt' : 'hive');
  const SITE = 'https://hiveb3.github.io/beetris/';

  const HIVE = {
    id: 'hive', name: 'Hive', coin: 'HIVE', save: 'HBD', power: 'HP', rc: 'RC',
    wallet: 'Hive Keychain', walletUrl: 'https://hive-keychain.com/',
    site: SITE,
    witness: 'hive3',
    voteUrl: 'https://wallet.hive.blog/~witnesses?highlight=hive3',
    signupUrl: 'https://ecency.com/signup/free?referral=hive3',
    tipTo: 'hive3',
    tags: '#beetris #hivegaming',
    // ready-made post composer for congratulations and score sharing
    shareUrl: text => 'https://ecency.com/waves?text=' + encodeURIComponent(text),
    shareWhere: '<a href="https://ecency.com/waves" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline">Ecency Waves</a> or <a href="https://peakd.com" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline">PeakD</a>',
    shareTitle: 'a Wave on Ecency',
    sessionKey: 'hbp-session',
    feeNote: 'uses Resource Credits, not HIVE',
  };

  const BLURT = {
    id: 'blurt', name: 'Blurt', coin: 'BLURT', save: 'BP', power: 'BP', rc: 'BW',
    wallet: 'WhaleVault', walletUrl: 'https://github.com/alexpmorris/whalevault',
    site: SITE + 'blurt/',
    witness: 'blurtbee',
    voteUrl: 'https://blurtwallet.com/~witnesses?highlight=blurtbee',
    signupUrl: 'https://signup.blurtwallet.com',
    tipTo: 'blurtbee',
    tags: '#beetris #blurt',
    // BeeBlurt (our light Blurt front-end, in this same site) opens a new post with the text filled in
    shareUrl: text => SITE + 'beeblurt/#/submit?title=' + encodeURIComponent('BeeTris on Blurt 🐝🧱') +
      '&tags=' + encodeURIComponent('beetris gaming blurt') + '&body=' + encodeURIComponent(text),
    shareWhere: '<a href="' + SITE + 'beeblurt/#/submit" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline">BeeBlurt</a> or <a href="https://blurt.blog" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline">blurt.blog</a>',
    shareTitle: 'a post on Blurt',
    sessionKey: 'hbp-session-blurt',
    feeNote: 'Blurt charges a tiny BLURT fee for it',
    chainId: 'cd8d90f29ae273abec3eaa7731e25934c63eb654d55080caff2ebb7f5df6381f',
    nodes: ['https://rpc.blurt.blog', 'https://blurt-rpc.saboin.com', 'https://rpc.blurt.world'],
  };

  const BT = id === 'blurt' ? BLURT : HIVE;

  /* Text swaps for Blurt, applied to every translated string and to the page's own text.
     Order matters: wallet names first, then tokens, then the chain name. "Hive Block Producer" (the original
     game by @deanliu) and account names like @hive3 are never touched. */
  const SWAPS = [
    [/Hive Keychain/g, 'WhaleVault'],
    [/\bKeychain\b/g, 'WhaleVault'],
    [/Resource Credits/g, 'Bandwidth'],
    [/\bHBD\b\s*[,、・]\s*\bHP\b/g, 'BP'], // "HBD, HP" would read "BP, BP": Blurt has one BP for both
    [/\bHIVE\b/g, 'BLURT'],
    [/\bHBD\b/g, 'BP'],
    [/\bHP\b/g, 'BP'],
    [/\bRC\b/g, 'BW'],
    [/\bEcency\b/g, 'Blurt'],
    [/\bHive\b(?! Block Producer)/g, 'Blurt'],
  ];
  BT.fix = id === 'blurt'
    ? s => { if (typeof s !== 'string' || !s) return s; for (const [re, to] of SWAPS) s = s.replace(re, to); return s; }
    : s => s;

  // native dialogs say the chain's words too ("Hive Keychain" → "WhaleVault", "Hive username" → "Blurt username")
  BT.alert = msg => window.alert(BT.fix(String(msg)));
  BT.prompt = (msg, def) => window.prompt(BT.fix(String(msg)), def);

  /* Blurt has no downvotes. The downvote event becomes "Downvote 404": a spammer looks for the downvote
     button, does not find it, and burns fees out of spite; the burned fees leave a row of ash.
     Same effect on the board (one row with a gap rises from the bottom), new story, in all 8 languages. */
  BT.i18n = id !== 'blurt' ? {} : {
    en: {
      downT: 'Downvote 404', downD: 'No downvotes on Blurt… but burned fees left a row of ash',
      downLog: '{who} searched everywhere for the downvote button. Not found on Blurt! Out of spite they burned some fees, and a row of ash rose from the bottom.',
      lead: 'A new block every 3 seconds. Stack transactions, clear full rows and earn BLURT for your wallet. There are no downvotes on Blurt, but watch out for the ash of burned fees, and keep an eye on the whales.',
      'rule.event.d': 'Small notices at the top of the board. Whale upvote: bonus BLURT. Downvote 404: Blurt has no downvote button, so an angry spammer burns fees and a row of ash rises from the bottom. Airdrop: tokens appear in your stack. Missed block: the board freezes for a moment. Swarm: bees fill gaps. Spam: you lose some BW.',
      newToHive: 'New to Blurt?', createAccount: 'Create a Blurt account', rc: 'Bandwidth BW',
    },
    es: {
      downT: 'Voto negativo 404', downD: 'En Blurt no hay votos negativos… pero las comisiones quemadas dejaron una fila de ceniza',
      downLog: '{who} buscó por todas partes el botón de voto negativo. ¡En Blurt no existe! Por despecho quemó comisiones y subió una fila de ceniza desde abajo.',
      lead: 'Un bloque nuevo cada 3 segundos. Apila transacciones, limpia filas completas y gana BLURT para tu billetera. En Blurt no hay votos negativos, pero cuidado con la ceniza de las comisiones quemadas y atento a las ballenas.',
      'rule.event.d': 'Avisos pequeños arriba del tablero. Voto de ballena: BLURT extra. Voto negativo 404: Blurt no tiene botón de voto negativo, así que un spammer enfadado quema comisiones y sube una fila de ceniza desde abajo. Airdrop: aparecen tokens en tu pila. Bloque perdido: el tablero se congela un momento. Enjambre: las abejas tapan huecos. Spam: pierdes algo de BW.',
      newToHive: '¿Nuevo en Blurt?', createAccount: 'Crea una cuenta en Blurt', rc: 'Ancho de banda BW',
    },
    fr: {
      downT: 'Vote négatif 404', downD: 'Pas de votes négatifs sur Blurt… mais les frais brûlés ont laissé une ligne de cendres',
      downLog: '{who} a cherché partout le bouton de vote négatif. Introuvable sur Blurt ! Par dépit, il a brûlé des frais et une ligne de cendres est montée par le bas.',
      lead: 'Un nouveau bloc toutes les 3 secondes. Empile les transactions, efface les lignes complètes et gagne des BLURT. Pas de votes négatifs sur Blurt, mais méfie-toi des cendres des frais brûlés et garde un œil sur les baleines.',
      'rule.event.d': 'Petits avis en haut du plateau. Vote de baleine : BLURT en bonus. Vote négatif 404 : Blurt n’a pas de bouton de vote négatif, alors un spammeur fâché brûle des frais et une ligne de cendres monte par le bas. Airdrop : des jetons apparaissent dans ta pile. Bloc manqué : le plateau se fige un instant. Essaim : les abeilles bouchent les trous. Spam : tu perds un peu de BW.',
      newToHive: 'Nouveau sur Blurt ?', createAccount: 'Crée un compte Blurt', rc: 'Bande passante BW',
    },
    'zh-Hant': {
      downT: '反對票 404', downD: 'Blurt 沒有反對票……但燒掉的手續費留下一列灰燼',
      downLog: '{who} 到處找反對票按鈕，在 Blurt 上根本找不到！一氣之下燒掉手續費，底部升起一列灰燼。',
      lead: '每 3 秒產出一個區塊。把交易疊整齊、清除整列，就能把 BLURT 賺進錢包。Blurt 沒有反對票，但要小心燒掉的手續費留下的灰燼，也別忘了鯨魚。',
      'rule.event.d': '棋盤上方的小提示。鯨魚點讚：額外 BLURT。反對票 404：Blurt 沒有反對票按鈕，生氣的垃圾帳號只好燒掉手續費，底部升起一列灰燼。空投：堆疊中出現代幣。漏塊：棋盤短暫凍結。蜂群：蜜蜂填補空洞。垃圾訊息：損失一些 BW。',
      newToHive: '第一次用 Blurt？', createAccount: '建立 Blurt 帳號', rc: '頻寬 BW',
    },
    'zh-Hans': {
      downT: '反对票 404', downD: 'Blurt 没有反对票……但烧掉的手续费留下一行灰烬',
      downLog: '{who} 到处找反对票按钮，在 Blurt 上根本找不到！一气之下烧掉手续费，底部升起一行灰烬。',
      lead: '每 3 秒产出一个区块。把交易叠整齐、消除整行，就能把 BLURT 赚进钱包。Blurt 没有反对票，但要小心烧掉的手续费留下的灰烬，也别忘了鲸鱼。',
      'rule.event.d': '棋盘上方的小提示。鲸鱼点赞：额外 BLURT。反对票 404：Blurt 没有反对票按钮，生气的垃圾账号只好烧掉手续费，底部升起一行灰烬。空投：堆叠中出现代币。漏块：棋盘短暂冻结。蜂群：蜜蜂填补空洞。垃圾信息：损失一些 BW。',
      newToHive: '第一次用 Blurt？', createAccount: '创建 Blurt 账号', rc: '带宽 BW',
    },
    ja: {
      downT: 'ダウンボート 404', downD: 'Blurt にダウンボートはありません…でも燃やされた手数料が灰の列を残しました',
      downLog: '{who} はダウンボートのボタンを探し回りましたが、Blurt にはありません！腹いせに手数料を燃やし、下から灰の列がせり上がりました。',
      lead: '3 秒ごとに新しいブロック。トランザクションを積んで列をそろえて消し、BLURT を稼ぎましょう。Blurt にダウンボートはありませんが、燃やされた手数料の灰に注意して、クジラも見逃さないで。',
      'rule.event.d': '盤面上部の小さなお知らせ。クジラのアップボート：BLURT ボーナス。ダウンボート 404：Blurt にはダウンボートのボタンがないので、怒ったスパマーが手数料を燃やし、下から灰の列がせり上がる。エアドロップ：スタックにトークンが出現。ブロック欠損：盤面が一瞬止まる。スウォーム：ハチが隙間を埋める。スパム：BW が少し減る。',
      newToHive: 'Blurt は初めて？', createAccount: 'Blurt アカウントを作成', rc: '帯域 BW',
    },
    ko: {
      downT: '다운보트 404', downD: 'Blurt에는 다운보트가 없어요… 하지만 태운 수수료가 재 한 줄을 남겼어요',
      downLog: '{who}님이 다운보트 버튼을 여기저기 찾았지만 Blurt에는 없어요! 홧김에 수수료를 태웠고, 아래에서 재 한 줄이 올라왔어요.',
      lead: '3초마다 새 블록이 생겨요. 트랜잭션을 쌓고 꽉 찬 줄을 지워서 BLURT를 지갑에 모으세요. Blurt에는 다운보트가 없지만 태운 수수료의 재를 조심하고 고래도 눈여겨보세요.',
      'rule.event.d': '보드 위쪽의 작은 알림이에요. 고래 업보트: 보너스 BLURT. 다운보트 404: Blurt에는 다운보트 버튼이 없어서 화난 스패머가 수수료를 태우고, 아래에서 재 한 줄이 올라와요. 에어드롭: 스택에 토큰이 생겨요. 블록 누락: 보드가 잠깐 멈춰요. 벌떼: 벌이 빈칸을 메워요. 스팸: BW가 조금 줄어요.',
      newToHive: 'Blurt가 처음이세요?', createAccount: 'Blurt 계정 만들기', rc: '대역폭 BW',
    },
    hi: {
      downT: 'डाउनवोट 404', downD: 'Blurt पर डाउनवोट नहीं होते… पर जली हुई फ़ीस ने राख की एक लाइन छोड़ दी',
      downLog: '{who} ने डाउनवोट का बटन हर जगह ढूँढा। Blurt पर वह है ही नहीं! चिढ़कर उसने फ़ीस जला दी और नीचे से राख की एक लाइन उठ आई।',
      lead: 'हर 3 सेकंड में नया ब्लॉक। ट्रांज़ैक्शन जमाइए, पूरी लाइनें साफ़ कीजिए और वॉलेट में BLURT कमाइए। Blurt पर डाउनवोट नहीं होते, पर जली हुई फ़ीस की राख से बचें और व्हेल पर नज़र रखें।',
      'rule.event.d': 'बोर्ड के ऊपर छोटी सूचनाएँ। व्हेल अपवोट: बोनस BLURT। डाउनवोट 404: Blurt पर डाउनवोट का बटन नहीं है, इसलिए नाराज़ स्पैमर फ़ीस जला देता है और नीचे से राख की एक पंक्ति उठती है। एयरड्रॉप: आपके ढेर में टोकन आते हैं। मिस्ड ब्लॉक: बोर्ड पल भर रुकता है। झुंड: मधुमक्खियाँ खाली जगह भरती हैं। स्पैम: कुछ BW घटते हैं।',
      newToHive: 'Blurt पर नए हैं?', createAccount: 'Blurt खाता बनाएँ', rc: 'बैंडविड्थ BW',
    },
  };

  /* On Blurt, keep fixing the page's own text (static HTML and anything the game adds later), so English
     labels written straight into the markup say BLURT, BP, BW and WhaleVault too. Inputs are left alone. */
  BT.watchDom = function () {
    if (id !== 'blurt' || !window.MutationObserver) return;
    const SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, CANVAS: 1 };
    // text inside [data-bt-keep] (release notes, credits to the original Hive game) stays as written
    const kept = n => { const e = n.nodeType === 1 ? n : n.parentNode; return !!(e && e.closest && e.closest('[data-bt-keep]')); };
    const fixNode = n => {
      if (kept(n)) return;
      if (n.nodeType === 3) { const v = BT.fix(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; return; }
      if (n.nodeType !== 1 || SKIP[n.nodeName]) return;
      for (const a of ['title', 'aria-label', 'placeholder', 'alt']) {
        const v = n.getAttribute && n.getAttribute(a);
        if (v) { const f = BT.fix(v); if (f !== v) n.setAttribute(a, f); }
      }
      const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
      let c = w.nextNode();
      while (c) {
        if (c.nodeType === 3) { if (!SKIP[c.parentNode && c.parentNode.nodeName] && !kept(c)) { const v = BT.fix(c.nodeValue); if (v !== c.nodeValue) c.nodeValue = v; } }
        else for (const a of ['title', 'aria-label', 'placeholder', 'alt']) { const v = c.getAttribute(a); if (v) { const f = BT.fix(v); if (f !== v) c.setAttribute(a, f); } }
        c = w.nextNode();
      }
    };
    fixNode(document.body);
    new MutationObserver(list => {
      for (const m of list) {
        if (m.type === 'characterData') fixNode(m.target);
        else m.addedNodes.forEach(fixNode);
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
    if (!/Blurt/.test(document.title)) document.title = document.title.replace(/^BeeTris\b/, 'BeeTris on Blurt');
  };

  window.BT = BT;
})();
