/* ==========================================================================
   CouchLobby — 2-Step Party Game Picker, Room Invite Copy & Pass Metadata
   Zero external dependencies. Exposes window.CL_QUICKSTART.
   ========================================================================== */
(function (global) {
  'use strict';

  var SIZE_OPTIONS = [
    {
      id: '2-4',
      labelEn: '2–4',
      labelZh: '2–4 人',
      subEn: 'Small table',
      subZh: '小桌聚会'
    },
    {
      id: '5-8',
      labelEn: '5–8',
      labelZh: '5–8 人',
      subEn: 'Living room',
      subZh: '客厅标准局'
    },
    {
      id: '9+',
      labelEn: '9+',
      labelZh: '9 人+',
      subEn: 'Big crowd',
      subZh: '大聚会全场'
    }
  ];

  var VIBE_OPTIONS = [
    {
      id: 'laughs',
      labelEn: 'Quick Laughs',
      labelZh: '爆笑暖场',
      hintEn: 'Fast prompts, votes & goofy sketches',
      hintZh: '快节奏造梗、投票与爆笑涂鸦'
    },
    {
      id: 'words',
      labelEn: 'Word Challenge',
      labelZh: '词汇挑战',
      hintEn: 'Clever one-word clues & speed rounds',
      hintZh: '精妙联想词网与限时抢词'
    },
    {
      id: 'bluffing',
      labelEn: 'Bluffing',
      labelZh: '卧底欺诈',
      hintEn: 'Secret cards, bold lies & table reads',
      hintZh: '暗牌卧底、胆大唬人与公投抓人'
    }
  ];

  // Curated 2-3 verified CouchLobby games per (Size x Vibe), ranked best-fit first.
  var CURATED_PICKS = {
    '2-4': {
      laughs: [
        {
          slug: 'split-dilemma',
          whyEn: 'Instant either-or polls with zero prep — great even for 2.',
          whyZh: '零门槛二选一拉锯投票，2 人也能秒开爆笑局。'
        },
        {
          slug: 'wit-duel',
          whyEn: 'Punchy head-to-head comebacks with anonymous voting.',
          whyZh: '匿名互飙神回复，每轮都能笑出名场面。'
        },
        {
          slug: 'quick-sketch',
          whyEn: 'Chaotic timed sketches where bad art wins the room.',
          whyZh: '限时灵魂画手接力猜词，越画越歪越上头。'
        }
      ],
      words: [
        {
          slug: 'category-sprint',
          whyEn: 'One letter, five categories, 90 seconds — duplicate answers cancel.',
          whyZh: '90 秒同字母五类抢词，撞答案直接作废超刺激。'
        },
        {
          slug: 'single-clue-coop',
          whyEn: 'Co-op word clues where matching hints cancel each other out.',
          whyZh: '协作写单字线索，撞词自动划除考验默契。'
        },
        {
          slug: 'forehead-act',
          whyEn: 'Hold up the phone or cast to TV for rapid-fire word clues.',
          whyZh: '举屏或投屏限时比划猜词，热场极快。'
        }
      ],
      bluffing: [
        {
          slug: 'word-mole',
          whyEn: 'Everyone shares one secret word except the mole holding a decoy.',
          whyZh: '全员同词唯独卧底拿干扰词，发言即博弈。'
        },
        {
          slug: 'liar-dice-table',
          whyEn: 'Classic tabletop cup-shaking bluffs built for 2–4 right away.',
          whyZh: '经典摇骰吹牛局，2–4 人即刻开摇抓谎。'
        },
        {
          slug: 'place-sleuth',
          whyEn: 'Ask sharp questions to expose the spy who has no clue where you are.',
          whyZh: '互问试探揪出不知身处何地的神秘间谍。'
        }
      ]
    },
    '5-8': {
      laughs: [
        {
          slug: 'wit-duel',
          whyEn: 'Anonymous quip battles that scale effortlessly to a full sofa.',
          whyZh: '全场匿名妙语对决，沙发满座时笑果拉满。'
        },
        {
          slug: 'most-likely-deck',
          whyEn: 'Secretly vote on which friend fits each outrageous scenario.',
          whyZh: '匿名票选“谁最可能”，柱状图揭晓全场起哄。'
        },
        {
          slug: 'sketch-relay',
          whyEn: 'Draw-and-guess telephone chains that derail by turn three.',
          whyZh: '画画传话筒接力，传到第三棒画风彻底跑偏。'
        }
      ],
      words: [
        {
          slug: 'agent-grid',
          whyEn: 'Two teams, 25 words, and private spymaster keys on phones.',
          whyZh: '红蓝双队 25 格密探词网，手机端自动隔离队长密钥。'
        },
        {
          slug: 'forbidden-words',
          whyEn: 'Race the clock to describe target words without taboo slips.',
          whyZh: '限时禁词抢答，踩雷瞬间大屏拉响警报。'
        },
        {
          slug: 'single-clue-coop',
          whyEn: 'Clever one-word hints where overlapping clues vanish.',
          whyZh: '每人只给一个词，既要准确又要避开队友撞词。'
        }
      ],
      bluffing: [
        {
          slug: 'word-mole',
          whyEn: 'CouchLobby’s flagship imposter word game with sealed phone cards.',
          whyZh: '招牌卧底词局，每人手机私密看牌不串场。'
        },
        {
          slug: 'bluffopedia',
          whyEn: 'Write fake trivia definitions and score for every friend you fool.',
          whyZh: '一本正经瞎编冷知识词条，骗票与识破双倍拿分。'
        },
        {
          slug: 'night-village',
          whyEn: 'Guided dawn-and-dusk village votes — no human moderator needed.',
          whyZh: '系统自动主持天黑闭眼与天亮公投，零门槛开狼。'
        }
      ]
    },
    '9+': {
      laughs: [
        {
          slug: 'most-likely-deck',
          whyEn: 'Handles up to 16 players free — instant crowd polls on every phone.',
          whyZh: '免费房即支持多达 16 人同时在手机端匿名投选。'
        },
        {
          slug: 'split-dilemma',
          whyEn: 'Simultaneous tug-of-war votes keep a big room moving with zero wait.',
          whyZh: '全场同步二选一拉锯，大群人零等待一秒出结果。'
        },
        {
          slug: 'hot-take-court',
          whyEn: 'Split the room into debaters and a live jury for big-screen verdicts.',
          whyZh: '正反辩论配全场陪审团实时裁决，大屏气氛拉满。'
        }
      ],
      words: [
        {
          slug: 'agent-grid',
          whyEn: 'Split into two big teams with one shared TV board and phone keys.',
          whyZh: '分成两大阵营共看大屏词网，队长手机私看密钥。'
        },
        {
          slug: 'forbidden-words',
          whyEn: 'High-energy team relay with live buzzer traps for 9+ players.',
          whyZh: '团队轮番上阵限时禁词挑战，全场一起盯防踩雷。'
        },
        {
          slug: 'category-sprint',
          whyEn: 'Everyone races the same letter at once — unique words score big.',
          whyZh: '全场同字母同时填词，人越多越难撞词越小众越赚。'
        }
      ],
      bluffing: [
        {
          slug: 'word-mole',
          whyEn: 'Scales cleanly up to 12 seated players with private decoy cards.',
          whyZh: '轻松容纳 12 人同局私密发牌，大桌抓卧底更刺激。'
        },
        {
          slug: 'odd-question-out',
          whyEn: 'Everyone answers aloud — then spots who got the twisted question.',
          whyZh: '全员同时作答，瞬间揪出拿到偏差问题的那位玩家。'
        },
        {
          slug: 'two-facts-one-fib',
          whyEn: 'Fast crowd-wide lie detection built for up to 16 active seats.',
          whyZh: '最多 16 人齐聚的极速两真一假投票识谎局。'
        }
      ]
    }
  };

  // Single source of truth aligned with billing/catalog.mjs, worker/room-relay.ts, and /pricing
  var WEEKEND_PASS_SUMMARY = {
    priceLabel: '$4.99',
    durationLabelEn: '72h one-time · no auto-renewal',
    durationLabelZh: '单次 $4.99 · 72 小时 · 不自动续费',
    freeHeadlineEn: '100% free core party play & daily puzzles',
    freeHeadlineZh: '全部 100 款核心聚会游戏与每日谜题 100% 免费',
    freeDetailEn: 'Every game, all 8 daily puzzles, and live rooms up to 16 players stay free — no paywall to host.',
    freeDetailZh: '100 款游戏、8 道每日谜题与 16 人以内实时房间永久免费，绝不设付费墙阻断开局。',
    passHeadlineEn: 'Optional Weekend Party Pass · $4.99 / 72h',
    passHeadlineZh: '可选周末派对通行证 · $4.99 / 72 小时',
    passPerksEn: [
      'Ad-free lobby & living-room TV party stage',
      'Seasonal prompt packs & custom Gazette host crest',
      'Up to 32 active players in a new live room'
    ],
    passPerksZh: [
      '大厅与客厅 TV 投屏无广告派对模式',
      '解锁四季扩展题库与号外专属主理人印章',
      '新建实时房间扩容至最多 32 位活跃玩家'
    ]
  };

  function normalizeSize(size) {
    if (size === '2-4' || size === '5-8' || size === '9+') return size;
    return '2-4';
  }

  function normalizeVibe(vibe) {
    if (vibe === 'laughs' || vibe === 'words' || vibe === 'bluffing') return vibe;
    return 'laughs';
  }

  function cleanCode(code) {
    var cleaned = String(code || '').toUpperCase().replace(/[^A-Z2-9]/g, '').slice(0, 4);
    return cleaned.length === 4 ? cleaned : 'PLAY';
  }

  function pickRecommendedGames(games, size, vibe) {
    var list = Array.isArray(games) ? games : [];
    var s = normalizeSize(size);
    var v = normalizeVibe(vibe);
    var spec = (CURATED_PICKS[s] && CURATED_PICKS[s][v]) || CURATED_PICKS['2-4'].laughs;
    var bySlug = {};
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].slug) bySlug[list[i].slug] = list[i];
    }

    var picks = [];
    var used = {};
    for (var j = 0; j < spec.length; j++) {
      var entry = spec[j];
      var g = bySlug[entry.slug];
      if (g && !used[g.slug]) {
        used[g.slug] = true;
        picks.push({
          game: g,
          whyEn: entry.whyEn,
          whyZh: entry.whyZh,
          isTopPick: picks.length === 0
        });
      }
    }

    // Defensive fallback if registry is ever subsetted
    if (picks.length < 2) {
      var minTarget = s === '9+' ? 9 : s === '5-8' ? 5 : 2;
      for (var k = 0; k < list.length && picks.length < 3; k++) {
        var cand = list[k];
        if (!cand || !cand.slug || used[cand.slug]) continue;
        if (cand.maxPlayers >= minTarget) {
          used[cand.slug] = true;
          picks.push({
            game: cand,
            whyEn: cand.tagline || 'Ready to host in one tap.',
            whyZh: cand.zhSummary || cand.tagline || '一键即可开房畅玩。',
            isTopPick: picks.length === 0
          });
        }
      }
    }

    return picks;
  }

  function buildShortJoinUrl(roomCode, origin) {
    var code = cleanCode(roomCode);
    var base = 'https://couchlobby.com';
    if (typeof origin === 'string' && /^https?:\/\//i.test(origin)) {
      var trimmed = origin.replace(/\/+$/, '');
      if (/^https?:\/\/(?:www\.)?couchlobby\.com$/i.test(trimmed)) {
        base = 'https://couchlobby.com';
      } else {
        base = trimmed;
      }
    }
    var shortUrl = base + '/join/' + code;
    var displayUrl = 'couchlobby.com/join/' + code;
    return {
      code: code,
      shortUrl: shortUrl,
      displayUrl: displayUrl,
      canonicalShortUrl: 'https://couchlobby.com/join/' + code
    };
  }

  function buildPartyInviteCopy(opts) {
    var o = opts || {};
    var linkInfo = buildShortJoinUrl(o.roomCode, o.origin);
    var isZh = o.lang === 'zh';
    var gameLabel = isZh
      ? (o.gameNameZh || o.gameName || '')
      : (o.gameName || '');

    if (isZh) {
      var leadZh = gameLabel
        ? '今晚聚会开局啦！快来加入我的 CouchLobby 房间玩「' + gameLabel + '」：'
        : '今晚聚会开局啦！快来加入我的 CouchLobby 派对房间：';
      return {
        code: linkInfo.code,
        shortUrl: linkInfo.canonicalShortUrl,
        localJoinUrl: linkInfo.shortUrl,
        displayUrl: linkInfo.displayUrl,
        title: gameLabel ? ('CouchLobby · 加入「' + gameLabel + '」房间 ' + linkInfo.code) : ('CouchLobby 房间 ' + linkInfo.code),
        text: leadZh + '\n房间码：' + linkInfo.code + '\n免下载免费直入：' + linkInfo.canonicalShortUrl
      };
    }

    var leadEn = gameLabel
      ? 'Game night is on! Join my CouchLobby room for ' + gameLabel + ':'
      : 'Game night is on! Join my CouchLobby party room:';
    return {
      code: linkInfo.code,
      shortUrl: linkInfo.canonicalShortUrl,
      localJoinUrl: linkInfo.shortUrl,
      displayUrl: linkInfo.displayUrl,
      title: gameLabel ? ('Join ' + gameLabel + ' on CouchLobby (' + linkInfo.code + ')') : ('Join CouchLobby Room ' + linkInfo.code),
      text: leadEn + '\nRoom Code: ' + linkInfo.code + '\nJoin free (no app): ' + linkInfo.canonicalShortUrl
    };
  }

  global.CL_QUICKSTART = Object.freeze({
    SIZE_OPTIONS: SIZE_OPTIONS,
    VIBE_OPTIONS: VIBE_OPTIONS,
    CURATED_PICKS: CURATED_PICKS,
    WEEKEND_PASS_SUMMARY: WEEKEND_PASS_SUMMARY,
    normalizeSize: normalizeSize,
    normalizeVibe: normalizeVibe,
    cleanCode: cleanCode,
    pickRecommendedGames: pickRecommendedGames,
    buildShortJoinUrl: buildShortJoinUrl,
    buildPartyInviteCopy: buildPartyInviteCopy
  });
})(typeof window !== 'undefined' ? window : globalThis);
