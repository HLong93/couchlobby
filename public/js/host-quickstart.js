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

  // Verified multi-device live-synced games (host broadcastStage + guest stage_sync/controller_input)
  var VERIFIED_LIVE_SYNC_SLUGS = [
    'word-mole', 'place-sleuth', 'night-village', 'odd-question-out', 'clockwork-spy',
    'wit-duel', 'bluffopedia', 'most-likely-deck', 'split-dilemma', 'hot-take-court',
    'quick-sketch', 'fake-stroke', 'sketch-relay', 'blind-canvas', 'five-sec-doodle', 'pixel-sketch', 'emoji-act',
    'mind-dial', 'majority-mind', 'closer-year', 'blind-top-ten',
    'relay-trivia', 'flash-buzzer',
    'agent-grid', 'single-clue-coop', 'forbidden-words', 'forehead-act',
    'last-card', 'four-drop', 'fleet-radar', 'five-row', 'flip-grid',
    'choice-wheel'
  ];

  // Curated 2-3 verified live-synced CouchLobby games per (Size x Vibe), ranked best-fit first.
  var CURATED_PICKS = {
    '2-4': {
      laughs: [
        {
          slug: 'split-dilemma',
          whyEn: 'Instant either-or polls with zero prep — synced live even for 2 players.',
          whyZh: '零门槛实时二选一拉锯投票，2 人也能秒开同步爆笑局。'
        },
        {
          slug: 'quick-sketch',
          whyEn: 'Live synced canvas & phone guesses where bad art wins from 2 players up.',
          whyZh: '实时同步画布与手机抢答猜词，2 人起即可开画互坑。'
        },
        {
          slug: 'wit-duel',
          whyEn: 'Punchy head-to-head comebacks with anonymous phone voting (best for 3–4).',
          whyZh: '手机匿名互飙神回复与投票，3–4 人局笑果最佳。'
        }
      ],
      words: [
        {
          slug: 'forehead-act',
          whyEn: 'Synced 60-second word cards & phone Got It / Pass controls — ready for 2–4.',
          whyZh: '同步 60 秒词语卡与手机端猜中/跳过控制，2–4 人即刻热场。'
        },
        {
          slug: 'mind-dial',
          whyEn: 'Give one sharp word clue on a two-pole spectrum while friends tune the live dial.',
          whyZh: '给出一词联想线索，队友手机实时联动调表盘，2 人也能玩。'
        },
        {
          slug: 'single-clue-coop',
          whyEn: 'Co-op one-word clues where duplicate hints cancel out (3–4 players).',
          whyZh: '协作提交单字线索，撞词自动划除，3–4 人配合最带感。'
        }
      ],
      bluffing: [
        {
          slug: 'word-mole',
          whyEn: 'Everyone gets one secret word except the mole holding a decoy (3+ players).',
          whyZh: '全员手机私密发牌，唯独卧底拿干扰词（3 人起开局）。'
        },
        {
          slug: 'bluffopedia',
          whyEn: 'Write fake trivia definitions on your phone and score for every friend you fool.',
          whyZh: '手机私密编造冷知识假释义，骗票与识破双倍拿分（3 人起）。'
        },
        {
          slug: 'place-sleuth',
          whyEn: 'Ask sharp questions to expose the spy who has no clue where the table is (3+ players).',
          whyZh: '手机私密派发场景身份，互问试探揪出潜伏间谍（3 人起）。'
        }
      ]
    },
    '5-8': {
      laughs: [
        {
          slug: 'wit-duel',
          whyEn: 'Anonymous phone quip battles that scale effortlessly to a full sofa.',
          whyZh: '全场手机匿名妙语对决，沙发满座时笑果拉满。'
        },
        {
          slug: 'most-likely-deck',
          whyEn: 'Secretly vote on which friend fits each outrageous scenario with live tallies.',
          whyZh: '手机匿名票选“谁最可能”，大屏实时揭晓柱状图。'
        },
        {
          slug: 'sketch-relay',
          whyEn: 'Synced draw-and-guess telephone chains that derail by turn three.',
          whyZh: '实时画画传话筒接力，传到第三棒画风彻底跑偏。'
        }
      ],
      words: [
        {
          slug: 'agent-grid',
          whyEn: 'Two teams, 25 words, and private spymaster keys isolated on phones.',
          whyZh: '红蓝双队 25 格密探词网，手机端自动隔离队长密钥。'
        },
        {
          slug: 'forbidden-words',
          whyEn: 'Race the synced clock to describe target words while phones guard the taboo buzzer.',
          whyZh: '同步倒计时禁词抢答，手机端持牌与实时按铃抓犯规。'
        },
        {
          slug: 'single-clue-coop',
          whyEn: 'Private phone one-word hints where overlapping clues vanish automatically.',
          whyZh: '每人手机秘密交一词，撞车自动划除考验团队默契。'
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
          whyEn: 'Write fake trivia definitions on phones and score for every friend you fool.',
          whyZh: '手机提交假词条释义，骗票与识破双倍拿分。'
        },
        {
          slug: 'night-village',
          whyEn: 'Guided dawn-and-dusk village votes with private phone roles — no moderator needed.',
          whyZh: '系统自动主持天黑闭眼与天亮公投，手机私密发身份。'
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
          whyEn: 'Everyone votes at once, then guesses how the room will split.',
          whyZh: '全场同步二选一拉锯，大群人零等待一秒出结果。'
        },
        {
          slug: 'hot-take-court',
          whyEn: 'Split up to 16 players into debaters and a live jury for big-screen verdicts.',
          whyZh: '最多 16 人同局，正反辩论配全场陪审团实时裁决。'
        }
      ],
      words: [
        {
          slug: 'majority-mind',
          whyEn: 'Up to 16 phones lock matching word answers at once — ride the crowd consensus.',
          whyZh: '最多 16 台手机同时锁定联想词，踩中全场共识即得分。'
        },
        {
          slug: 'mind-dial',
          whyEn: 'Up to 16 players decode one-word spectrum clues together on the live brass dial.',
          whyZh: '支持最多 16 人共读单字线索，实时调表盘冲击红心。'
        },
        {
          slug: 'agent-grid',
          whyEn: 'Split into two teams on one shared 25-word board (up to 12 players).',
          whyZh: '双阵营共看大屏 25 格词网与队长密钥（最多 12 人）。'
        }
      ],
      bluffing: [
        {
          slug: 'word-mole',
          whyEn: 'Scales cleanly up to 12 seated players with private phone decoy cards.',
          whyZh: '轻松容纳 12 人同局手机私密发牌，大桌抓卧底更刺激。'
        },
        {
          slug: 'odd-question-out',
          whyEn: 'Everyone gets a phone prompt — then spots who received the twisted question (up to 12).',
          whyZh: '全员手机私密收题作答，瞬间揪出拿到偏差问题的玩家（最多 12 人）。'
        },
        {
          slug: 'night-village',
          whyEn: 'Full 9–12 player social deduction with automated night phases and live phone votes.',
          whyZh: '专为 9–12 人大桌打造的自动主持夜幕推理与实时公投局。'
        }
      ]
    }
  };

  var BOUNDARY_NOTES = {
    '2-4:bluffing': {
      en: 'Bluffing live rooms need 3+ players (for 2 players, try Quick Laughs or Word Challenge).',
      zh: '卧底欺诈实时联机至少需 3 人（2 人局推荐切换「爆笑暖场」或「词汇挑战」）。'
    },
    '9+:bluffing': {
      en: 'Bluffing games seat up to 12 people, including the host. Larger groups get other games that fit.',
      zh: '卧底推理游戏含主持人最多 12 人。人数更多时会推荐全员都能玩的其他游戏。'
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

  var VERIFIED_LIVE_SYNC_SET = {};
  for (var vIdx = 0; vIdx < VERIFIED_LIVE_SYNC_SLUGS.length; vIdx++) {
    VERIFIED_LIVE_SYNC_SET[VERIFIED_LIVE_SYNC_SLUGS[vIdx]] = true;
  }

  function isVerifiedLiveSyncSlug(slug) {
    return Boolean(slug && VERIFIED_LIVE_SYNC_SET[String(slug).trim().toLowerCase()]);
  }

  function getBoundaryNote(size, vibe) {
    var s = normalizeSize(size);
    var v = normalizeVibe(vibe);
    return BOUNDARY_NOTES[s + ':' + v] || null;
  }

  function getFitNote(game, size) {
    if (!game) return { fitNoteEn: '', fitNoteZh: '' };
    var minP = Number(game.minPlayers) || 1;
    var maxP = Number(game.maxPlayers) || 16;
    if (size === '2-4' && minP > 2) {
      return {
        fitNoteEn: 'Min ' + minP + ' players',
        fitNoteZh: '至少 ' + minP + ' 人起'
      };
    }
    if (size === '9+' && maxP < 16) {
      return {
        fitNoteEn: 'Up to ' + maxP + ' incl. host',
        fitNoteZh: '含主持人最多 ' + maxP + ' 人'
      };
    }
    return { fitNoteEn: '', fitNoteZh: '' };
  }

  // Both room limits count the host as a player, just like the game limits.
  var ROOM_LIMITS = Object.freeze({ free: 16, pass: 32 });
  function getCrowdTier(total) {
    if (!Number.isInteger(total) || total < 9) return null;
    if (total <= ROOM_LIMITS.free) return 'free';
    return total <= ROOM_LIMITS.pass ? 'pass' : 'split';
  }

  function pickRecommendedGames(games, size, vibe, total) {
    var list = Array.isArray(games) ? games : [];
    var s = normalizeSize(size);
    var v = normalizeVibe(vibe);
    // Legacy three-argument calls use the bottom of the 9+ band. The picker
    // passes null until the host explicitly chooses a headcount.
    if (s === '9+') {
      if (total === undefined) total = 9;
      var tier = getCrowdTier(total);
      if (!tier || tier === 'split') return [];
    }
    function fits(game) {
      if (!game || !isVerifiedLiveSyncSlug(game.slug)) return false;
      if (s === '9+') return game.minPlayers <= total && total <= game.maxPlayers;
      if (s === '5-8') return game.minPlayers <= 5 && game.maxPlayers >= 8;
      return game.minPlayers <= 4 && game.maxPlayers >= 4;
    }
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
      if (fits(g) && !used[g.slug]) {
        used[g.slug] = true;
        var fit = getFitNote(g, s);
        picks.push({
          game: g,
          whyEn: entry.whyEn,
          whyZh: entry.whyZh,
          fitNoteEn: fit.fitNoteEn,
          fitNoteZh: fit.fitNoteZh,
          isTopPick: picks.length === 0
        });
      }
    }

    // Defensive fallback if registry is ever subsetted — always prefer verified live-synced games
    if (picks.length < 2) {
      for (var k = 0; k < list.length && picks.length < 3; k++) {
        var cand = list[k];
        if (fits(cand) && !used[cand.slug]) {
          used[cand.slug] = true;
          var candFit = getFitNote(cand, s);
          picks.push({
            game: cand,
            isAlternative: true,
            whyEn: cand.tagline || 'Ready to host in one tap.',
            whyZh: cand.zhSummary || cand.tagline || '一键即可开房畅玩。',
            fitNoteEn: candFit.fitNoteEn,
            fitNoteZh: candFit.fitNoteZh,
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
    ROOM_LIMITS: ROOM_LIMITS,
    SIZE_OPTIONS: SIZE_OPTIONS,
    VIBE_OPTIONS: VIBE_OPTIONS,
    VERIFIED_LIVE_SYNC_SLUGS: VERIFIED_LIVE_SYNC_SLUGS,
    CURATED_PICKS: CURATED_PICKS,
    BOUNDARY_NOTES: BOUNDARY_NOTES,
    WEEKEND_PASS_SUMMARY: WEEKEND_PASS_SUMMARY,
    normalizeSize: normalizeSize,
    normalizeVibe: normalizeVibe,
    cleanCode: cleanCode,
    isVerifiedLiveSyncSlug: isVerifiedLiveSyncSlug,
    getBoundaryNote: getBoundaryNote,
    getFitNote: getFitNote,
    getCrowdTier: getCrowdTier,
    pickRecommendedGames: pickRecommendedGames,
    buildShortJoinUrl: buildShortJoinUrl,
    buildPartyInviteCopy: buildPartyInviteCopy
  });
})(typeof window !== 'undefined' ? window : globalThis);
