/* CouchLobby 15.0 — 100-Game Playthrough Overhaul, 44 Live-Sync Games, Real Dictionary Validation & Live Drawing/Cards/Boards */
(function () {
  'use strict';

  const DATA = JSON.parse(document.getElementById('cl-data').textContent);
  const GAMES = Array.isArray(DATA.games) ? DATA.games : [];
  const DECKS = DATA.decks || {};
  if (Array.isArray(window.__CL_PENDING_DECKS__)) {
    window.__CL_PENDING_DECKS__.forEach(ch => { if (ch && typeof ch === 'object') Object.assign(DECKS, ch); });
    window.__CL_PENDING_DECKS__ = [];
  }
  window.__CL_MERGE_DECKS__ = function (chunk) {
    if (chunk && typeof chunk === 'object') Object.assign(DECKS, chunk);
    else if (window.CL_BOOT_DATA && window.CL_BOOT_DATA.decks && typeof window.CL_BOOT_DATA.decks === 'object') {
      Object.assign(DECKS, window.CL_BOOT_DATA.decks);
    }
  };
  const VOICE = window.CL_VOICE || null;
  const ART = window.CL_ART || {};
  window.CL_ENGINES = window.CL_ENGINES || {};
  const ENGINES = window.CL_ENGINES;

  const ROOM_ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const SLUG_ALIASES = { 'quiz-showdown': 'relay-trivia' };
  const resolveSlug = s => (s && SLUG_ALIASES[String(s)]) ? SLUG_ALIASES[String(s)] : s;
  const SOUNDBOARD_FALLBACK = [
    { id: 'rimshot', emoji: '🥁', labelEn: 'Rimshot', labelZh: '捧哏鼓', stampEn: 'BA-DUM-TSS!', stampZh: '咚哒呲！', mood: 'roast' },
    { id: 'crickets', emoji: '🦗', labelEn: 'Crickets', labelZh: '冷场蟋蟀', stampEn: 'CRICKETS...', stampZh: '一阵冷场…', mood: 'roast' },
    { id: 'gavel', emoji: '🔨', labelEn: 'Gavel', labelZh: '法槌', stampEn: 'OVERRULED!', stampZh: '驳回！', mood: 'suspense' },
    { id: 'gasp', emoji: '😱', labelEn: 'Gasp', labelZh: '倒吸气', stampEn: 'OH NO!', stampZh: '天哪！', mood: 'shock' },
    { id: 'airhorn', emoji: '📣', labelEn: 'Airhorn', labelZh: '汽笛', stampEn: 'BWAAAMP!', stampZh: '高能！', mood: 'hype' },
    { id: 'tada', emoji: '🎺', labelEn: 'Ta-Da', labelZh: '庆典', stampEn: 'TA-DA!', stampZh: '咚咚锵！', mood: 'celebrate' }
  ];
  const BARNABY_FALLBACK_QUIPS = {
    idle: [
      ['Take your time. The brass keeps polish.', '慢慢来，黄铜越擦越亮。'],
      ['Someone at this table is bluffing. Statistically.', '这桌肯定有人在装。统计学说的。']
    ],
    hype: [
      ['Now THIS is a table worth keeping open!', '这才叫值得通宵的牌桌！'],
      ['Look at those numbers climb — glorious!', '分数一路飙升，漂亮！']
    ],
    suspense: [
      ['Hold your breath... steady hands, folks.', '屏住呼吸……各位手稳着点。'],
      ['Quiet in the parlor. This next move counts.', '全场安静，这一步决定胜负。']
    ],
    roast: [
      ['Bold strategy. Questionable outcome.', '很大胆的策略，很堪忧的结果。'],
      ['Well, at least you played with confidence.', '至少你刚才自信得像赢了一样。']
    ],
    shock: [
      ['My monocle nearly hit the carpet!', '我的单片眼镜差点掉地毯上！'],
      ['Did ANYONE see that coming?!', '刚才这波谁能想到？！']
    ],
    celebrate: [
      ['Bravissimo! Ring the parlor bell!', '太精彩了！快敲响沙龙铜铃！'],
      ['Print the front page — we have a champion!', '快印头版头条，冠军诞生了！']
    ]
  };
  const BLOCKED_CODES = new Set([
    'FUCK', 'SHIT', 'DAMN', 'HELL', 'ARSE', 'BASS', 'CUNT', 'DICK', 'PISS', 'SLUT',
    'TWAT', 'WANK', 'POOP', 'FART', 'JERK', 'SEXY', 'BOOB', 'TITS', 'PORN', 'NAZI',
    'KILL', 'DEAD', 'HATE', 'UGLY', 'DUMB', 'RUDE', 'CRAP', 'SUCK', 'BLOW', 'BUTT'
  ]);

  const STORAGE_KEY = 'couchlobby_v7_state';
  const THEME_KEY_V11 = 'cl_theme_v11';
  const FAVS_KEY = 'couchlobby_favorites_v1';
  const RECENT_KEY = 'couchlobby_recent_v1';
  const DAILY_KEY = 'couchlobby_daily_solved_v2';

  const DEFAULT_PLAYERS = ['Maya', 'Leo', 'Sam', 'Zoe'];
  const BOT_NAMES = ['Ada', 'Otto', 'Milo'];
  const AVATAR_KEYS = ['av_fox', 'av_owl', 'av_cat', 'av_panda', 'av_bot', 'av_shiba'];
  const WEEK_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
  const SWATCHES = [
    '#E86B4F', '#D9485F', '#B65CA8', '#7A63D9', '#4A7FE0', '#2E9FA0',
    '#2E9E68', '#6B9B3E', '#C98A2E', '#C96336', '#8C624A', '#5C6784'
  ];

  const HEADLINER_SLUGS = ['word-mole', 'wit-duel', 'mind-dial', 'agent-grid', 'daily-stars'];
  const PILLAR_ENGINES = new Set(['E01', 'E02', 'E04', 'E06', 'E09']);
  const LIVE_SYNC_FALLBACK = new Set([
    'word-mole', 'place-sleuth', 'night-village', 'odd-question-out', 'clockwork-spy',
    'wit-duel', 'bluffopedia', 'most-likely-deck', 'split-dilemma', 'hot-take-court',
    'quick-sketch', 'fake-stroke', 'sketch-relay', 'blind-canvas', 'five-sec-doodle', 'pixel-sketch', 'emoji-act',
    'mind-dial', 'majority-mind', 'closer-year', 'blind-top-ten',
    'relay-trivia', 'flash-buzzer',
    'agent-grid', 'single-clue-coop', 'forbidden-words', 'forehead-act',
    'last-card', 'liar-dice-table', 'bluff-deck', 'climb-rank',
    'four-drop', 'fleet-radar', 'five-row', 'flip-grid',
    'daily-five', 'daily-groups', 'daily-stars', 'daily-path', 'daily-target', 'daily-hive', 'daily-rarity', 'daily-mini',
    'choice-wheel'
  ]);
  const getLiveSyncCount = () => {
    const live = LIVE();
    if (live && Array.isArray(live.LIVE_SYNC_SLUGS) && live.LIVE_SYNC_SLUGS.length) return live.LIVE_SYNC_SLUGS.length;
    return LIVE_SYNC_FALLBACK.size;
  };
  const isLiveSyncedSlug = slug => {
    if (!slug) return false;
    const live = LIVE();
    if (live && typeof live.isSlugLiveSynced === 'function') {
      try { return Boolean(live.isSlugLiveSynced(slug)); } catch (_) { /* fallback */ }
    }
    return LIVE_SYNC_FALLBACK.has(slug);
  };
  const FIVE_PILLARS = [
    {
      engine: 'E01', accent: '#1E4C7A', badgeEn: 'LIVE SYNC', badgeZh: '实时联机',
      kickerEn: 'PILLAR 01 · E01', kickerZh: '支柱 01 · E01',
      titleEn: 'Secret Identity & Bluff', titleZh: '秘密身份与欺诈',
      subEn: 'Private roles, dawn village reveals & tense vote-outs.', subZh: '私密发牌、黎明晨报揭晓与紧张票选。',
      ctaEn: 'Explore E01', ctaZh: '查看 E01',
      chips: [
        { slug: 'word-mole', labelEn: 'Word Mole', labelZh: '词海卧底' },
        { slug: 'place-sleuth', labelEn: 'Place Sleuth', labelZh: '场景侦探' },
        { slug: 'night-village', labelEn: 'Night Village', labelZh: '夜色村庄' },
        { slug: 'odd-question-out', labelEn: 'Odd Question', labelZh: '异题潜伏' }
      ]
    },
    {
      engine: 'E02', accent: '#BE3325', badgeEn: 'LIVE SYNC', badgeZh: '实时联机',
      kickerEn: 'PILLAR 02 · E02', kickerZh: '支柱 02 · E02',
      titleEn: 'Comedy Quip & Crowd Vote', titleZh: '爆笑造梗与投票',
      subEn: '2x Grand Roast finales, tug-of-war polls & courtroom gavels.', subZh: '双倍压轴梗战、拉锯民意与法庭裁决。',
      ctaEn: 'Explore E02', ctaZh: '查看 E02',
      chips: [
        { slug: 'wit-duel', labelEn: 'Wit Duel', labelZh: '妙语对决' },
        { slug: 'bluffopedia', labelEn: 'Bluffopedia', labelZh: '瞎编百科' },
        { slug: 'most-likely-deck', labelEn: 'Most Likely', labelZh: '谁最可能' },
        { slug: 'split-dilemma', labelEn: 'Split Dilemma', labelZh: '二选一拉锯' },
        { slug: 'hot-take-court', labelEn: 'Hot Take Court', labelZh: '暴论法庭' }
      ]
    },
    {
      engine: 'E04', accent: '#C89B42', badgeEn: 'LIVE SYNC', badgeZh: '实时联机',
      kickerEn: 'PILLAR 03 · E04', kickerZh: '支柱 03 · E04',
      titleEn: 'Spectrum & Herd Mind', titleZh: '心电光谱与从众',
      subEn: 'Ghost dial needles, herd clusters & blind consensus ranks.', subZh: '多端鬼影指针、多数派羊群与盲排共识。',
      ctaEn: 'Explore E04', ctaZh: '查看 E04',
      chips: [
        { slug: 'mind-dial', labelEn: 'Mind Dial', labelZh: '心电拨盘' },
        { slug: 'majority-mind', labelEn: 'Majority Mind', labelZh: '多数派' },
        { slug: 'closer-year', labelEn: 'Closer Year', labelZh: '年份迫近' },
        { slug: 'blind-top-ten', labelEn: 'Blind Top Ten', labelZh: '盲排十强' }
      ]
    },
    {
      engine: 'E06', accent: '#124D3A', badgeEn: 'LIVE SYNC', badgeZh: '实时联机',
      kickerEn: 'PILLAR 04 · E06', kickerZh: '支柱 04 · E06',
      titleEn: 'Spymaster Word Grids', titleZh: '密探词网与协作',
      subEn: 'Private keycards, duplicate clue clashes & giant buzzer domes.', subZh: '私密密钥卡、撞词红线划除与禁词抢拍。',
      ctaEn: 'Explore E06', ctaZh: '查看 E06',
      chips: [
        { slug: 'agent-grid', labelEn: 'Agent Grid', labelZh: '密探词网' },
        { slug: 'single-clue-coop', labelEn: 'Single Clue', labelZh: '一词协作' },
        { slug: 'forbidden-words', labelEn: 'Forbidden Words', labelZh: '禁词对决' },
        { slug: 'forehead-act', labelEn: 'Forehead Act', labelZh: '额头猜词' }
      ]
    },
    {
      engine: 'E09', accent: '#5A3482', badgeEn: '8 DAILY + RACE', badgeZh: '8题+实时竞速',
      kickerEn: 'PILLAR 05 · E09', kickerZh: '支柱 05 · E09',
      titleEn: 'Morning Chronicle Dailies', titleZh: '晨报每日谜题',
      subEn: 'Cotton-stock puzzles, 3D flips & spoiler-free live races.', subZh: '棉纸质感谜题、3D 翻牌与无剧透竞速。',
      ctaEn: 'Explore E09', ctaZh: '查看 E09',
      chips: [
        { slug: 'daily-five', labelEn: 'Daily Five', labelZh: '每日五字' },
        { slug: 'daily-groups', labelEn: 'Daily Groups', labelZh: '每日四组' },
        { slug: 'daily-stars', labelEn: 'Daily Stars', labelZh: '每日星阵' },
        { slug: 'daily-mini', labelEn: 'Daily Mini', labelZh: '每日小填' }
      ]
    }
  ];
  const DAILY_GAMES = GAMES.filter(g => g.engine === 'E09');
  const DAILY_MOTIFS = {
    'daily-five': 'five',
    'daily-groups': 'groups',
    'daily-path': 'path',
    'daily-stars': 'stars',
    'daily-target': 'target',
    'daily-hive': 'hive',
    'daily-rarity': 'rarity',
    'daily-mini': 'mini'
  };
  const DAILY_DIFFICULTY = {
    'daily-five': ['Word', '词谜', '#2E9E68', true],
    'daily-groups': ['Clever', '巧思', '#E86B4F', true],
    'daily-path': ['Flow', '路径', '#4A7FE0', false],
    'daily-stars': ['Logic', '逻辑', '#C4B5FD', false],
    'daily-target': ['Math', '速算', '#F4C35C', false],
    'daily-hive': ['Spell', '蜂巢', '#C98A2E', true],
    'daily-rarity': ['Trivia', '冷门', '#D9485F', false],
    'daily-mini': ['Cross', '填字', '#2E9FA0', true]
  };
  const gameTitle = g => (!g ? '' : (state.lang === 'zh' && g.nameZh ? g.nameZh : g.name));

  const ENGINE_VIBES = {
    E01: [4, 5, 3], E02: [5, 2, 4], E03: [5, 2, 4], E04: [4, 4, 3], E05: [4, 2, 5],
    E06: [3, 5, 3], E07: [4, 4, 4], E08: [2, 5, 3], E09: [2, 5, 3], E10: [5, 1, 5]
  };

  const EDITION_STRIPES = {
    'wit-duel': '#BE3325',
    'bluffopedia': '#BE3325',
    'mind-dial': '#C89B42',
    'daily-stars': '#432563',
    'agent-grid': '#124D3A'
  };

  const MIXTAPES = [
    {
      id: 'friday', sideEn: 'ACT 1–3 · 01', sideZh: '三幕夜 · 01', durEn: '18 min', durZh: '18 分钟',
      titleKey: 'salon.mixtape1Title', titleEn: 'Friday Living-Room Showdown', titleZh: '周五客厅巅峰夜',
      subKey: 'salon.mixtape1Sub', subEn: 'Start with secret word reads, escalate with sharp quips, peak on the dial.', subZh: '暗语卧底开场、妙语造梗升温、心电拨盘压轴。',
      slugs: ['word-mole', 'wit-duel', 'mind-dial'], botMode: false
    },
    {
      id: 'spy', sideEn: 'ACT 1–3 · 02', sideZh: '三幕夜 · 02', durEn: '22 min', durZh: '22 分钟',
      titleKey: 'salon.mixtape2Title', titleEn: 'Spy & Bluff Marathon', titleZh: '密探与欺诈马拉松',
      subKey: 'salon.mixtape2Sub', subEn: 'Hunt the location spy, sell fake encyclopedia entries, crack the 25-card grid.', subZh: '追查场景密探、瞎编词条误导、破解 25 格情报网。',
      slugs: ['place-sleuth', 'bluffopedia', 'agent-grid'], botMode: false
    },
    {
      id: 'mindread', sideEn: 'ACT 1–3 · 03', sideZh: '三幕夜 · 03', durEn: '16 min', durZh: '16 分钟',
      titleKey: 'salon.mixtape3Title', titleEn: 'Coffee to Midnight Mind-Read', titleZh: '晨报到午夜读心局',
      subKey: 'salon.mixtape3Sub', subEn: 'Warm up on clever word groups, sync with the herd, survive the clue clash.', subZh: '四组词谜热身、多数派同频、协作避开撞词。',
      slugs: ['daily-groups', 'majority-mind', 'single-clue-coop'], botMode: false
    }
  ];

  const MINI_DIAL_SCALES = [
    { clueEn: 'Sunday afternoon hammock', clueZh: '周日下午的吊床', leftEn: 'Predictable', leftZh: '意料之中', rightEn: 'Surprising', rightZh: '出其不意', target: 28 },
    { clueEn: 'Pineapple on warm pizza', clueZh: '热披萨上的菠萝', leftEn: 'Underrated', leftZh: '被低估', rightEn: 'Overrated', rightZh: '被高估', target: 64 },
    { clueEn: 'Game night with snacks', clueZh: '配零食的桌游夜', leftEn: 'Forgettable', leftZh: '平平无奇', rightEn: 'Unforgettable', rightZh: '难忘之夜', target: 82 }
  ];

  const MINI_MOLE_WORDS = [
    { wordEn: 'Curator', wordZh: '策展人', catEn: 'Museum', catZh: '博物馆' },
    { wordEn: 'Espresso', wordZh: '浓缩咖啡', catEn: 'Café', catZh: '咖啡馆' },
    { wordEn: 'Lighthouse', wordZh: '海岸灯塔', catEn: 'Coast', catZh: '海岸线' }
  ];

  const MINI_GROUP_SETS = [
    { id: 'cafe', labelEn: 'Café Drinks', labelZh: '咖啡馆饮品', tier: 1, wordsEn: ['LATTE', 'MOCHA', 'CHAI', 'MATCHA'], wordsZh: ['拿铁', '摩卡', '香料茶', '抹茶'] },
    { id: 'greens', labelEn: 'Shades of Green', labelZh: '绿色系', tier: 2, wordsEn: ['MINT', 'SAGE', 'OLIVE', 'MOSS'], wordsZh: ['薄荷绿', '鼠尾草', '橄榄绿', '苔藓绿'] }
  ];

  const MOODS = [
    { id: 'bluff', mediaKey: 'mood_bluff', voiceKey: 'moods.bluff', titleEn: 'Identity & Bluff', titleZh: '身份与欺诈', subEn: 'Hidden moles, night villages & spy reads', subZh: '秘密身份、夜色村庄与审讯', accent: '#173256', match: g => g.engine === 'E01' || g.slug === 'liar-dice-table' },
    { id: 'laughs', mediaKey: 'mood_laughs', voiceKey: 'moods.laughs', titleEn: 'Comedy & Crowd Vote', titleZh: '爆笑造梗局', subEn: 'Wild quips, court verdicts & bad drawings', subZh: '妙语造梗、暴论法庭与涂鸦', accent: '#BE3325', match: g => g.engine === 'E02' || g.engine === 'E03' },
    { id: 'quick', mediaKey: 'mood_quick', voiceKey: 'moods.quick', titleEn: 'Spectrum & Herd Mind', titleZh: '光谱与从众', subEn: 'Mind dials, herd matches & fast buzzers', subZh: '心电拨盘、多数派与抢答', accent: '#AE6A10', match: g => g.engine === 'E04' || g.engine === 'E05' },
    { id: 'brain', mediaKey: 'mood_brain', voiceKey: 'moods.brain', titleEn: 'Word Grids & Dailies', titleZh: '词网与晨报', subEn: 'Spymaster grids, clashes & 8 daily puzzles', subZh: '密探词网、撞词与每日精解', accent: '#432563', match: g => g.engine === 'E06' || g.engine === 'E09' },
    { id: 'boards', mediaKey: 'mood_boards', voiceKey: 'moods.boards', titleEn: 'Velvet Table Classics', titleZh: '丝绒桌面经典', subEn: 'Sharp duels, cards & rolling dice', subZh: '棋盘对决与纸牌骰子', accent: '#124D3A', match: g => g.engine === 'E07' || g.engine === 'E08' },
    { id: 'host', mediaKey: 'mood_host', voiceKey: 'moods.host', titleEn: "The Showrunner's Kit", titleZh: '主持神器箱', subEn: 'Wheels, brackets, timers & icebreakers', subZh: '转盘对阵与聚会工具', accent: '#9C3F23', match: g => g.engine === 'E10' }
  ];

  const SLIDE_MS = 9000;
  const reducedMotion = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function todayWeekKey() {
    // JS getDay(): 0=sun..6=sat -> map to 'mon'..'sun'
    const map = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
    return map[new Date().getDay()];
  }
  function generateRoomCode() {
    for (let i = 0; i < 24; i++) {
      let c = '';
      for (let j = 0; j < 4; j++) c += ROOM_ALPHA[Math.floor(Math.random() * ROOM_ALPHA.length)];
      if (!BLOCKED_CODES.has(c)) return c;
    }
    return 'PLAY';
  }
  function loadJson(key) {
    try { const raw = window.localStorage && window.localStorage.getItem(key); return raw ? JSON.parse(raw) : null; }
    catch (_) { return null; }
  }
  function saveJson(key, val) {
    try { if (window.localStorage) window.localStorage.setItem(key, JSON.stringify(val)); } catch (_) { /* ignore */ }
  }
  function getInitials(name) {
    const clean = String(name || 'CL').trim();
    if (!clean) return 'CL';
    const parts = clean.split(/\s+/);
    return parts.length >= 2 ? (parts[0][0] + parts[1][0]).toUpperCase() : clean.slice(0, 2).toUpperCase();
  }
  function fmtSec(sec) {
    const s = Math.max(0, Math.round(Number(sec) || 0));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }

  const validSlugs = new Set(GAMES.map(g => g.slug));
  const saved = loadJson(STORAGE_KEY) || {};
  const savedFavs = loadJson(FAVS_KEY);
  const savedRecent = loadJson(RECENT_KEY);
  const savedDaily = loadJson(DAILY_KEY) || {};

  const initialPlayers = Array.isArray(saved.players) && saved.players.length >= 2
    ? saved.players.slice(0, 12).map((p, i) => String(p || `Player ${i + 1}`).trim().slice(0, 20) || `Player ${i + 1}`)
    : DEFAULT_PLAYERS.slice();
  const initialScores = initialPlayers.map((_, i) => {
    const n = Array.isArray(saved.scores) ? Number(saved.scores[i]) : 0;
    return Number.isFinite(n) ? Math.round(n) : 0;
  });

  const savedThemeV11 = (() => {
    try { return window.localStorage && window.localStorage.getItem(THEME_KEY_V11); } catch (_) { return null; }
  })();
  const initialTheme = savedThemeV11 === 'paper' ? 'paper' : 'plum';

  const state = {
    lang: saved.lang === 'zh' ? 'zh' : 'en',
    theme: initialTheme,
    muted: Boolean(saved.muted),
    bgmEnabled: saved.bgmEnabled !== false,
    bgmVolume: typeof saved.bgmVolume === 'number' && Number.isFinite(saved.bgmVolume) ? Math.max(0, Math.min(1, saved.bgmVolume)) : 0.28,
    sfxVolume: typeof saved.sfxVolume === 'number' && Number.isFinite(saved.sfxVolume) ? Math.max(0, Math.min(1, saved.sfxVolume)) : 0.8,
    tensionAudio: saved.tensionAudio !== false,
    hostVoice: saved.hostVoice !== false,
    colorblind: Boolean(saved.colorblind),
    playMode: ['bots', 'pass', 'tv'].includes(saved.playMode) ? saved.playMode : 'pass',
    houseRulesBySlug: (saved.houseRulesBySlug && typeof saved.houseRulesBySlug === 'object') ? saved.houseRulesBySlug : {},
    dailyStreakDays: (saved.dailyStreakDays && typeof saved.dailyStreakDays === 'object') ? saved.dailyStreakDays : {},
    personalBests: (saved.personalBests && typeof saved.personalBests === 'object') ? saved.personalBests : {},
    roomCode: typeof saved.roomCode === 'string' && /^[A-Z2-9]{4}$/.test(saved.roomCode) && !BLOCKED_CODES.has(saved.roomCode) ? saved.roomCode : generateRoomCode(),
    players: initialPlayers,
    scores: initialScores,
    profileName: typeof saved.profileName === 'string' && saved.profileName.trim() ? saved.profileName.trim().slice(0, 20) : initialPlayers[0],
    profileAvatarIdx: Number.isInteger(saved.profileAvatarIdx) ? saved.profileAvatarIdx : 0,
    favorites: Array.isArray(savedFavs) ? Array.from(new Set(savedFavs.filter(s => validSlugs.has(s)))) : [],
    recent: Array.isArray(savedRecent) && savedRecent.length ? Array.from(new Set(savedRecent.filter(s => validSlugs.has(s)))).slice(0, 8) : ['word-mole', 'daily-stars'],
    dailyBySlug: (savedDaily && typeof savedDaily.bySlug === 'object' && savedDaily.bySlug) ? savedDaily.bySlug : {},
    dailyTodayDate: savedDaily && savedDaily.todayDate === todayKey() ? savedDaily.todayDate : todayKey(),
    dailyTodaySlugs: savedDaily && savedDaily.todayDate === todayKey() && Array.isArray(savedDaily.todaySlugs) ? savedDaily.todaySlugs.filter(s => validSlugs.has(s)) : []
  };
  window.CL_STATE = state;
  document.documentElement.dataset.theme = state.theme;
  document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
  document.body.classList.toggle('is-colorblind-mode', Boolean(state.colorblind));

  const ATMO = () => window.CL_ATMO || null;
  const WORLD_ART_MAP = {
    'noir-felt': () => heroUri('hero_word_mole') || moodUri('mood_bluff'),
    'moonlit-village': () => heroUri('hero_word_mole') || moodUri('mood_bluff'),
    'comedy-club': () => moodUri('mood_laughs') || heroUri('hero_lounge'),
    'atelier-wood': () => moodUri('mood_laughs') || heroUri('hero_lounge'),
    'brass-studio': () => heroUri('hero_mind_dial') || moodUri('mood_quick'),
    'broadcast-neon': () => moodUri('mood_quick') || heroUri('hero_choice_wheel'),
    'letterpress-oak': () => moodUri('mood_brain') || heroUri('hero_daily_stars'),
    'salon-felt': () => moodUri('mood_boards') || heroUri('hero_lounge'),
    'heirloom-wood': () => moodUri('mood_boards') || heroUri('hero_lounge'),
    'morning-paper': () => heroUri('hero_daily_stars') || moodUri('mood_brain'),
    'carnival-stage': () => heroUri('hero_choice_wheel') || moodUri('mood_host')
  };
  const worldArtUrl = world => {
    const fn = WORLD_ART_MAP[world] || (() => heroUri('hero_lounge'));
    return fn() || '';
  };
  function greetingByHour() {
    const h = new Date().getHours();
    if (h >= 5 && h < 12) return v('v11.greeting.morning', 'Good Morning', '早安');
    if (h >= 12 && h < 18) return v('v11.greeting.afternoon', 'Good Afternoon', '午安');
    if (h >= 18 && h < 23) return v('v11.greeting.evening', 'Good Evening', '晚上好');
    return v('v11.greeting.lateNight', 'Late-Night Salon', '深夜沙龙');
  }
  function saveTheme() {
    try { if (window.localStorage) window.localStorage.setItem(THEME_KEY_V11, state.theme); } catch (_) { /* ignore */ }
  }
  function applyHubTheme(nextTheme) {
    state.theme = nextTheme === 'paper' ? 'paper' : 'plum';
    document.documentElement.dataset.theme = state.theme;
    saveTheme();
    saveState();
    const heroImg = document.querySelector('#clCinemaHeroMount .cl-hero-backdrop-art img');
    if (heroImg) {
      const nextArt = state.theme === 'paper' ? (heroUri('hero_daily_stars') || heroUri('hero_lounge')) : heroUri('hero_lounge');
      if (nextArt) heroImg.src = nextArt;
    }
    const atmo = ATMO();
    if (atmo && typeof atmo.setTheme === 'function') {
      try { atmo.setTheme(state.theme); } catch (_) { /* optional */ }
    }
  }
  function saveState() {
    saveTheme();
    saveJson(STORAGE_KEY, {
      lang: state.lang, theme: state.theme, muted: state.muted,
      bgmEnabled: state.bgmEnabled, bgmVolume: state.bgmVolume,
      sfxVolume: state.sfxVolume, tensionAudio: state.tensionAudio, hostVoice: state.hostVoice, colorblind: Boolean(state.colorblind),
      playMode: state.playMode, houseRulesBySlug: state.houseRulesBySlug,
      dailyStreakDays: state.dailyStreakDays, personalBests: state.personalBests,
      roomCode: state.roomCode, players: state.players, scores: state.scores,
      profileName: state.profileName, profileAvatarIdx: state.profileAvatarIdx
    });
  }
  function saveFavs() { saveJson(FAVS_KEY, state.favorites); }
  function saveRecent() { saveJson(RECENT_KEY, state.recent); }
  function saveDaily() { saveJson(DAILY_KEY, { bySlug: state.dailyBySlug, todayDate: state.dailyTodayDate, todaySlugs: state.dailyTodaySlugs }); }

  // Sync audio & ambient BGM rack on boot
  if (ART.SFX) {
    if (typeof ART.SFX.setMuted === 'function') ART.SFX.setMuted(state.muted);
    if (typeof ART.SFX.setSfxVolume === 'function') ART.SFX.setSfxVolume(state.sfxVolume);
    if (typeof ART.SFX.setTensionAudio === 'function') ART.SFX.setTensionAudio(state.tensionAudio);
  }
  if (ART.BGM) {
    try {
      if (typeof ART.BGM.setVolume === 'function') ART.BGM.setVolume(state.bgmVolume);
      if (typeof ART.BGM.setEnabled === 'function') ART.BGM.setEnabled(state.bgmEnabled && !state.muted);
      if (typeof ART.BGM.setWorld === 'function') ART.BGM.setWorld('hub');
    } catch (_) { /* optional */ }
  }

  function isFav(slug) { return state.favorites.includes(slug); }
  function toggleFav(slug) {
    if (!validSlugs.has(slug)) return false;
    const i = state.favorites.indexOf(slug);
    if (i >= 0) { state.favorites.splice(i, 1); saveFavs(); return false; }
    state.favorites.unshift(slug); saveFavs(); return true;
  }
  function recordRecent(slug) {
    if (!validSlugs.has(slug)) return;
    state.recent = [slug, ...state.recent.filter(s => s !== slug)].slice(0, 8);
    saveRecent();
  }
  function streakCount() {
    return Object.keys(state.dailyStreakDays || {}).filter(k => state.dailyStreakDays[k]).length;
  }
  const V10 = () => window.CL_V10 || null;
  const LIVE = () => window.CL_LIVE || null;

  function getPassport() {
    const api = V10();
    if (api && api.passport && typeof api.passport.get === 'function') {
      try { return api.passport.get(); } catch (_) { /* ignore */ }
    }
    return {
      xp: 0, level: 1, titleEn: 'Guest', titleZh: '桌边新客',
      gamesPlayed: 0, wins: 0, uniqueSlugs: [], dailySolvedTotal: state.dailyTodaySlugs.length,
      streak: streakCount(), longestStreak: streakCount(), freezeShields: 0,
      speedHistograms: {}, unlockedBadges: [], equippedFrame: 'classic',
      unlockedFrames: ['classic'], recentHighlights: []
    };
  }
  function getEquippedFrame() {
    const pp = getPassport();
    return pp && pp.equippedFrame ? String(pp.equippedFrame) : 'classic';
  }
  function recordMatchPassport(payload) {
    const api = V10();
    if (!api || !api.passport || typeof api.passport.recordMatch !== 'function') return null;
    try {
      const res = api.passport.recordMatch(payload || {});
      if (res && Array.isArray(res.newlyUnlocked) && res.newlyUnlocked.length) {
        const b = res.newlyUnlocked[0];
        const bTitle = b && (state.lang === 'zh' ? b.titleZh : b.titleEn);
        if (bTitle) showToast(t(`Badge unlocked: ${bTitle}`, `解锁徽章：${bTitle}`));
      }
      renderTopbar();
      return res;
    } catch (_) { return null; }
  }
  function recordDailyPassport(slug, day, seconds) {
    const api = V10();
    if (!api || !api.passport || typeof api.passport.recordDaily !== 'function') return null;
    try {
      const res = api.passport.recordDaily({ slug, day, seconds });
      if (res && res.shieldUsed) {
        showToast(t('Streak Freeze Shield saved your streak!', '连胜保护盾已保住你的连胜！'));
      } else if (res && Array.isArray(res.newlyUnlocked) && res.newlyUnlocked.length) {
        const b = res.newlyUnlocked[0];
        const bTitle = b && (state.lang === 'zh' ? b.titleZh : b.titleEn);
        if (bTitle) showToast(t(`Badge unlocked: ${bTitle}`, `解锁徽章：${bTitle}`));
      }
      return res;
    } catch (_) { return null; }
  }
  function getLiveStatus() {
    const api = LIVE();
    if (api && typeof api.getStatus === 'function') {
      try { return api.getStatus(); } catch (_) { /* ignore */ }
    }
    return {
      connected: false, transport: 'local', roomCode: state.roomCode,
      role: 'host', selfId: '', players: [], audience: [], tvCount: 0,
      activeGameSlug: ui.currentGame ? ui.currentGame.slug : null, voteState: null
    };
  }
  function getMergedDecks() {
    const api = V10();
    let merged = DECKS;
    if (api && api.decks && typeof api.decks.getActiveMerged === 'function') {
      try { merged = api.decks.getActiveMerged(DECKS); } catch (_) { /* ignore */ }
    }
    const live = LIVE();
    const injected = live && typeof live.getCustomDeck === 'function' ? live.getCustomDeck() : null;
    if (injected && typeof injected === 'object') {
      const out = Object.assign({}, merged);
      const prio = Object.assign({}, merged._customPriority || {});
      const keys = ['witPrompts', 'dilemmas', 'hotTakes', 'mostLikely', 'wordPairs', 'drawWords', 'categories'];
      keys.forEach(k => {
        if (Array.isArray(injected[k]) && injected[k].length > 0) {
          prio[k] = injected[k].concat(Array.isArray(prio[k]) ? prio[k] : []);
          out[k] = injected[k].concat(Array.isArray(out[k]) ? out[k] : []);
        }
      });
      out._customPriority = prio;
      out._liveInjectedDeckName = injected.deckName || '';
      return out;
    }
    return merged;
  }

  function markDailySolved(slug, day, seconds, shareText) {
    const dKey = String(day != null ? day : 1);
    const secNum = Number.isFinite(Number(seconds)) ? Math.round(Number(seconds)) : 0;
    if (!state.dailyBySlug[slug]) state.dailyBySlug[slug] = {};
    state.dailyBySlug[slug][dKey] = { seconds: secNum, shareText: String(shareText || ''), date: todayKey() };
    const today = todayKey();
    if (state.dailyTodayDate !== today) { state.dailyTodayDate = today; state.dailyTodaySlugs = []; }
    if (!state.dailyTodaySlugs.includes(slug)) state.dailyTodaySlugs.push(slug);
    state.dailyStreakDays[todayWeekKey()] = true;
    if (secNum > 0) {
      const prev = state.personalBests[slug];
      if (!prev || secNum < prev.bestSeconds) {
        state.personalBests[slug] = { bestSeconds: secNum, date: today };
      }
    }
    saveDaily();
    saveState();
    recordDailyPassport(slug, Number(day != null ? day : 1), secNum);
    renderTopbar();
    renderDock();
    if (!ui.currentGame && ui.activeTab === 'daily') renderDailyView();
  }
  function getDailySolved(slug) {
    const rec = state.dailyBySlug[slug] || {};
    return Object.keys(rec).map(k => Number(k)).filter(n => Number.isFinite(n));
  }

  function getHouseRuleSchema(g) {
    return (ART.getHouseRuleSchema && typeof ART.getHouseRuleSchema === 'function') ? (ART.getHouseRuleSchema(g) || []) : [];
  }
  function getHouseRulesForGame(g) {
    const defaults = (ART.getDefaultHouseRules && typeof ART.getDefaultHouseRules === 'function') ? (ART.getDefaultHouseRules(g) || {}) : {};
    const custom = (state.houseRulesBySlug && state.houseRulesBySlug[g.slug]) || {};
    return Object.assign({}, defaults, custom);
  }
  function setHouseRule(slug, key, val) {
    if (!state.houseRulesBySlug[slug]) state.houseRulesBySlug[slug] = {};
    state.houseRulesBySlug[slug][key] = val;
    saveState();
  }

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pick = arr => Array.isArray(arr) && arr.length ? arr[Math.floor(Math.random() * arr.length)] : undefined;
  const shuffle = arr => {
    const a = Array.isArray(arr) ? arr.slice() : [];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const t = (en, zh) => (state.lang === 'zh' ? zh : en);
  const v = (path, fallbackEn, fallbackZh, vars) => {
    if (VOICE && typeof VOICE.get === 'function') {
      const val = VOICE.get(path, state.lang, vars);
      if (val && typeof val === 'string') return val;
    }
    return t(fallbackEn, fallbackZh);
  };
  const icon = (name, fb) => (ART.UI_ICONS && ART.UI_ICONS[name]) ? ART.UI_ICONS[name] : (fb || '');
  const formatPlayers = g => ART.formatPlayers ? ART.formatPlayers(g) : (state.lang === 'zh' ? g.playersLabel : String(g.playersLabel || '').replace(/人/g, ' players').trim());
  const formatDuration = g => ART.formatDuration ? ART.formatDuration(g) : (state.lang === 'zh' ? g.durationLabel : String(g.durationLabel || '').replace(/分钟|分/g, ' min').trim());
  const iconKeyOf = g => (ART.iconKeyForGame ? ART.iconKeyForGame(g) : g.slug);
  const gameIconSrc = g => (g && window.CL_ICON_MAP && window.CL_ICON_MAP[iconKeyOf(g)]) || '';
  const conciergeUri = () => (ART.conciergeIconUri ? ART.conciergeIconUri() : ((window.CL_ICON_MAP && window.CL_ICON_MAP.ic_42_concierge) || ''));
  const heroUri = key => (ART.heroBannerUri ? ART.heroBannerUri(key) : ((window.CL_MEDIA_MAP && window.CL_MEDIA_MAP.heroes && window.CL_MEDIA_MAP.heroes[key]) || ''));
  const moodUri = key => (ART.moodBannerUri ? ART.moodBannerUri(key) : ((window.CL_MEDIA_MAP && window.CL_MEDIA_MAP.moods && window.CL_MEDIA_MAP.moods[key]) || ''));
  const worldFor = g => (ART.worldForGame ? ART.worldForGame(g) : (gameTheme(g).world || 'noir-felt'));

  function avatarHtml(player, idx, size) {
    if (ART.avatarHtml) return ART.avatarHtml(player, idx, size || 30);
    const sz = size || 30;
    const key = AVATAR_KEYS[Math.abs(Number(idx) || 0) % AVATAR_KEYS.length];
    const uri = window.CL_MEDIA_MAP && window.CL_MEDIA_MAP.avatars && window.CL_MEDIA_MAP.avatars[key];
    if (uri) return `<img class="cl-clay-avatar" src="${uri}" alt="${esc(player || '')}" width="${sz}" height="${sz}" style="width:${sz}px;height:${sz}px;border-radius:50%;object-fit:cover;display:inline-block;flex-shrink:0;" decoding="async">`;
    return `<span class="cl-avatar-circle" style="width:${sz}px;height:${sz}px;background:${SWATCHES[Math.abs(Number(idx) || 0) % SWATCHES.length]};">${esc(getInitials(player))}</span>`;
  }

  function pickUniqueShelf(list, limit, excludeSlugs) {
    if (ART.pickDistinctShelf) {
      const res = ART.pickDistinctShelf(list, limit, excludeSlugs);
      res.forEach(g => excludeSlugs && excludeSlugs.add(g.slug));
      return res;
    }
    const out = [], seenIcons = new Set();
    for (const g of list) {
      if (excludeSlugs && excludeSlugs.has(g.slug)) continue;
      const k = iconKeyOf(g);
      if (seenIcons.has(k)) continue;
      seenIcons.add(k); out.push(g);
      if (excludeSlugs) excludeSlugs.add(g.slug);
      if (out.length >= limit) break;
    }
    return out;
  }

  function gameTheme(g) {
    const base = ART.getGameTheme ? Object.assign({}, ART.getGameTheme(g)) : null;
    const defaults = {
      E01: { accent: '#F4C35C', soft: 'rgba(244,195,92,0.16)', card: '#143A28', cardHi: '#1E523A', stageTheme: 'noir', world: 'noir-felt' },
      E02: { accent: '#F4C35C', soft: 'rgba(217,65,54,0.18)', card: '#4A1C3A', cardHi: '#63284F', stageTheme: 'velvet', world: 'comedy-club' },
      E03: { accent: '#F4C35C', soft: 'rgba(74,127,224,0.18)', card: '#163663', cardHi: '#214A84', stageTheme: 'paper', world: 'atelier-wood' },
      E04: { accent: '#F4C35C', soft: 'rgba(244,195,92,0.18)', card: '#0E3D39', cardHi: '#165752', stageTheme: 'velvet', world: 'brass-studio' },
      E05: { accent: '#F4C35C', soft: 'rgba(255,112,122,0.18)', card: '#4A171F', cardHi: '#6B212C', stageTheme: 'velvet', world: 'broadcast-neon' },
      E06: { accent: '#F4C35C', soft: 'rgba(244,195,92,0.18)', card: '#173A2C', cardHi: '#22523E', stageTheme: 'noir', world: 'letterpress-oak' },
      E07: { accent: '#F4C35C', soft: 'rgba(251,113,133,0.18)', card: '#143A28', cardHi: '#1E523A', stageTheme: 'velvet', world: 'salon-felt' },
      E08: { accent: '#F4C35C', soft: 'rgba(74,222,128,0.18)', card: '#3E2318', cardHi: '#593323', stageTheme: 'velvet', world: 'heirloom-wood' },
      E09: { accent: '#F4C35C', soft: 'rgba(196,181,253,0.18)', card: '#28235C', cardHi: '#393280', stageTheme: 'paper', world: 'morning-paper' },
      E10: { accent: '#F4C35C', soft: 'rgba(245,158,11,0.18)', card: '#542B16', cardHi: '#733B1F', stageTheme: 'velvet', world: 'carnival-stage' }
    };
    const th = base || defaults[g.engine] || defaults.E02;
    if (th.world === 'brass-studio' || g.engine === 'E04') th.stageTheme = 'velvet';
    if (th.world === 'letterpress-oak' || g.engine === 'E06') th.stageTheme = 'noir';
    return th;
  }

  const cueText = g => ART.mechanicCue ? ART.mechanicCue(g) : t('Party game', '聚会游戏');
  const cardArt = g => ART.cardArtSvg ? ART.cardArtSvg(g) : `<svg viewBox="0 0 120 120" width="100%" height="100%" aria-hidden="true"><rect width="120" height="120" rx="24" fill="${gameTheme(g).card}"/></svg>`;
  function tutorialSteps(g) {
    if (ART.getTutorialSteps) {
      const s = ART.getTutorialSteps(g);
      if (Array.isArray(s) && s.length) return s;
    }
    return [
      { title: t('Set up the table', '开局准备'), body: t('Gather around one screen or invite friends with your 4-letter room code.', '围坐一桌或用 4 位房间码邀请好友入座。'), svg: '' },
      { title: t('Take your turn', '轮流行动'), body: t('Follow the quick prompt, clue, or move shown on your turn.', '根据屏幕上的简短提示完成线索、答题或落子。'), svg: '' },
      { title: t('React & score', '互动计分'), body: t('Points tally automatically across the session as rounds wrap up.', '每回合结束后自动计分，贯穿整场聚会。'), svg: '' },
      { title: t('Play again fast', '快速重开'), body: t('Tap New Round anytime for fresh prompts and setups.', '随时点击新开一局，立刻换上全新题目。'), svg: '' }
    ];
  }

  const safeSFX = new Proxy({}, {
    get(_, prop) {
      if (prop === 'setMuted') return m => {
        state.muted = Boolean(m);
        if (ART.SFX && ART.SFX.setMuted) ART.SFX.setMuted(state.muted);
        if (ART.BGM && typeof ART.BGM.setEnabled === 'function') {
          try { ART.BGM.setEnabled(state.bgmEnabled && !state.muted); } catch (_) { /* optional */ }
        }
        saveState();
      };
      if (prop === 'isMuted') return () => Boolean(state.muted);
      if (prop === 'setSfxVolume') return val => { state.sfxVolume = Math.max(0, Math.min(1, Number(val) || 0)); if (ART.SFX && ART.SFX.setSfxVolume) ART.SFX.setSfxVolume(state.sfxVolume); saveState(); };
      if (prop === 'getSfxVolume') return () => (ART.SFX && ART.SFX.getSfxVolume) ? ART.SFX.getSfxVolume() : state.sfxVolume;
      if (prop === 'setTensionAudio') return b => { state.tensionAudio = Boolean(b); if (ART.SFX && ART.SFX.setTensionAudio) ART.SFX.setTensionAudio(state.tensionAudio); saveState(); };
      if (prop === 'getTensionAudio') return () => (ART.SFX && ART.SFX.getTensionAudio) ? ART.SFX.getTensionAudio() : state.tensionAudio;
      return (...args) => {
        try { if (ART.SFX && typeof ART.SFX[prop] === 'function') return ART.SFX[prop](...args); } catch (_) { /* optional */ }
      };
    }
  });
  const safeBGM = {
    setWorld(world) { try { if (ART.BGM && ART.BGM.setWorld) ART.BGM.setWorld(world || 'hub'); } catch (_) { /* optional */ } },
    start() { try { if (ART.BGM && ART.BGM.start && state.bgmEnabled && !state.muted) ART.BGM.start(); } catch (_) { /* optional */ } },
    stop() { try { if (ART.BGM && ART.BGM.stop) ART.BGM.stop(); } catch (_) { /* optional */ } },
    setEnabled(on) {
      state.bgmEnabled = Boolean(on);
      try { if (ART.BGM && ART.BGM.setEnabled) ART.BGM.setEnabled(state.bgmEnabled && !state.muted); } catch (_) { /* optional */ }
      saveState();
      syncBgmPillUi();
    },
    setVolume(val) {
      state.bgmVolume = Math.max(0, Math.min(1, Number(val) || 0));
      try { if (ART.BGM && ART.BGM.setVolume) ART.BGM.setVolume(state.bgmVolume); } catch (_) { /* optional */ }
      saveState();
    },
    getTrackMeta(world) {
      try {
        if (ART.BGM && ART.BGM.getTrackMeta) {
          const meta = ART.BGM.getTrackMeta(world || 'hub');
          if (meta && meta.en) return meta;
        }
      } catch (_) { /* optional */ }
      return { en: 'Velvet Parlor', zh: '丝绒客厅', bpm: 82, key: 'Cmaj9' };
    },
    isPlaying() { return Boolean(state.bgmEnabled && !state.muted); },
    isRunning() {
      try {
        if (ART.BGM && typeof ART.BGM.isRunning === 'function') return Boolean(ART.BGM.isRunning());
      } catch (_) { /* optional */ }
      return false;
    }
  };
  function syncBgmPillUi() {
    const btn = document.getElementById('btnBgmTop');
    if (!btn) return;
    const running = safeBGM.isRunning();
    const enabled = safeBGM.isPlaying();
    btn.classList.toggle('is-playing', running);
    btn.setAttribute('aria-pressed', running ? 'true' : 'false');
    const lbl = btn.querySelector('.cl-bgm-label');
    if (lbl) lbl.textContent = !enabled ? t('Muted','静音') : t('Music','音乐');
  }
  const safeConfetti = el => { try { if (ART.confetti) ART.confetti(el || document.getElementById('playArea')); } catch (_) { /* optional */ } };

  const ui = {
    activeTab: 'games',
    slideIdx: 0,
    slidePaused: false,
    slideTimer: null,
    bokehRaf: null,
    filters: { q: '', who: 'ALL', eng: 'ALL', sort: 'popular', mood: 'ALL' },
    openDropdown: null,
    audioPopoverOpen: false,
    rulesDrawerOpen: false,
    currentGame: null,
    currentCleanup: null,
    launchToken: 0,
    botMode: false,
    focusMode: false,
    tvMode: false,
    stageInteracted: false,
    dailyGauntlet: false,
    playlist: null,
    conciergePrefs: { size: '3-4', vibe: 'laughs', setting: 'phone' },
    toastTimer: null,
    dailyClockTimer: null,
    bgmArmed: false,
    joinInput: '',
    overlay: null,
    miniTab: 'dial',
    miniDialIdx: 0,
    miniDialVal: 50,
    miniDialRevealed: false,
    miniMoleIdx: 0,
    miniMoleRevealed: false,
    miniMoleTimer: null,
    miniGroupOrder: shuffle([0, 1, 2, 3, 4, 5, 6, 7]),
    miniGroupSelected: [],
    miniGroupSolved: [],
    miniGroupWrong: false,
    conciergeBar: { crew: '3-5', vibe: 'laughs', time: '15m' },
    quickstart: { size: '2-4', total: null, vibe: 'laughs', pulse: false },
    hostedGameSlug: null,
    pendingHostBroadcastSlug: null,
    inviteCopiedKind: null,
    inviteCopyTimer: null,
    inviteCopyFallback: null,
    activeChallenge: null,
    activeAsync: null,
    passportTab: 'identity',
    deckStudioType: 'wordPairs',
    deckStudioEditingId: null,
    deckStudioDraft: { name: '', itemsText: '' },
    liveVoteState: null,
    liveBound: false,
    eyesUpTimer: null,
    tableMenuOpen: false,
    soundboardOpen: false,
    sbCooldownUntil: 0,
    hostMood: 'idle',
    hostTimer: null,
    hostLastSayAt: 0,
    hostQuipOpen: false,
    postRound1UpgradeShown: false
  };

  function injectLayoutCss() {
    if (document.getElementById('cl-v9-lobby-css')) return;
    const style = document.createElement('style');
    style.id = 'cl-v9-lobby-css';
    style.textContent = `
      .cl-icon-s { display:inline-flex; align-items:center; justify-content:center; width:16px; height:16px; flex-shrink:0; }
      .cl-icon-s svg { width:100%; height:100%; display:block; }

      body.is-in-stage .cl-shell { padding-top:10px !important; }
      body.is-in-stage .cl-topbar, body.is-in-stage .cl-cinema-hero-mount, body.is-in-stage .cl-bottom-dock { display:none !important; }
      @media (min-width: 960px) { .cl-bottom-dock { display:none !important; } }

      .cl-clay-avatar { border-radius:50%; object-fit:cover; display:inline-block; flex-shrink:0; border:1.5px solid rgba(247,240,228,0.26); }
      .cl-avatar-circle { border-radius:50%; display:inline-flex; align-items:center; justify-content:center; font-size:11px; font-weight:800; color:#FFF; flex-shrink:0; }
      .cl-crew-stack { display:inline-flex; align-items:center; }
      .cl-crew-stack .cl-clay-avatar, .cl-crew-stack .cl-avatar-circle { margin-left:-8px; border:2px solid #160F20; }
      .cl-crew-stack > *:first-child { margin-left:0; }

      .cl-room-amp { font-family:var(--font-body, 'Plus Jakarta Sans', sans-serif); font-weight:600; color:#9E2119; font-style:normal; margin:0 3px; }
      html[data-theme="plum"] .cl-room-amp { color:#F4C35C; }
      .cl-bgm-track-badge { display:flex; align-items:center; justify-content:space-between; gap:8px; padding:8px 12px; border-radius:12px; background:rgba(244,195,92,0.12); border:1px solid rgba(244,195,92,0.28); color:#FBE4A2; font-size:12px; font-weight:700; }
      .cl-bgm-track-badge small { color:rgba(247,240,228,0.72); font-size:11px; font-variant-numeric:tabular-nums; }
      .cl-bento-cta-pill { display:inline-flex; align-items:center; gap:8px; margin-top:6px; padding:11px 22px; border-radius:999px; background-color:#F4C35C; background-image:linear-gradient(135deg, #FCE08B 0%, #F4C35C 55%, #E3A63A 100%); color:#181123; font-family:var(--font-display, 'Fraunces', Georgia, serif); font-size:14.5px; font-weight:700; box-shadow:0 4px 0 #9E6812, 0 12px 24px -8px rgba(0,0,0,0.5); }

      /* Mini-tabletop subtle shake on wrong group */
      @keyframes clMiniShake { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-6px)} 45%{transform:translateX(6px)} 70%{transform:translateX(-4px)} 88%{transform:translateX(4px)} }
      .cl-mini-groups-grid.is-shaking { animation:clMiniShake 0.42s ease; }

      /* Stage Chrome & Popover */
      .cl-playlist-bar { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:8px 14px; margin:4px 0 8px; border-radius:999px; background:rgba(244,195,92,0.16); border:1px solid rgba(244,195,92,0.38); color:var(--cl-ink); font-size:12.5px; font-weight:700; }
      .cl-playlist-next { border:0; border-radius:999px; padding:5px 12px; background:#F4C35C; color:#181123; font-size:12px; font-weight:800; cursor:pointer; }
      .cl-chrome-btn { width:38px; height:38px; border-radius:50%; border:1px solid var(--cl-border, rgba(247,240,228,0.18)); background:var(--cl-glass, rgba(247,240,228,0.08)); color:var(--cl-ink); display:inline-flex; align-items:center; justify-content:center; cursor:pointer; flex-shrink:0; white-space:nowrap; }
      .cl-chrome-btn-pill { width:auto; border-radius:999px; padding:0 12px; gap:6px; font-size:12.5px; font-weight:700; }
      .cl-stage-title-wrap { min-width:0; }
      .cl-stage-title-wrap #gameTitle { margin:0; font-family:var(--font-display, 'Fraunces', Georgia, serif); font-size:clamp(20px,2.3vw,26px); font-weight:700; line-height:1.15; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .cl-stage-title-wrap #gameMeta { font-size:12.5px; color:var(--cl-muted); }
      .cl-sb-stamp { position:fixed; left:50%; top:24%; transform:translate(-50%,-50%) rotate(-6deg); z-index:940; pointer-events:none; padding:10px 22px; border-radius:12px; border:3px solid #F4C35C; background:rgba(20,13,30,0.92); color:#FCE08B; font-family:var(--font-display,'Fraunces',Georgia,serif); font-size:clamp(20px,3.2vw,34px); font-weight:800; letter-spacing:0.08em; text-transform:uppercase; box-shadow:0 14px 34px rgba(0,0,0,0.45); animation:clSbStampPop 1.35s cubic-bezier(.16,.84,.44,1) forwards; }
      .cl-sb-stamp small { display:block; font-family:var(--font-body,'Plus Jakarta Sans',sans-serif); font-size:11px; letter-spacing:0.12em; text-align:center; color:rgba(247,240,228,0.82); margin-top:2px; }
      @keyframes clSbStampPop { 0%{opacity:0;transform:translate(-50%,-50%) scale(1.6) rotate(-14deg);} 16%{opacity:1;transform:translate(-50%,-50%) scale(0.96) rotate(-6deg);} 75%{opacity:1;transform:translate(-50%,-50%) scale(1) rotate(-6deg);} 100%{opacity:0;transform:translate(-50%,-62%) scale(0.92) rotate(-4deg);} }

      .cl-tv-badge { position:fixed; top:14px; right:18px; z-index:880; padding:7px 14px; border-radius:999px; background:rgba(18,12,27,0.84); border:1px solid rgba(244,195,92,0.42); color:#F7F0E4; font-size:13px; font-weight:800; letter-spacing:0.12em; backdrop-filter:blur(10px); }
      .cl-react-float { position:fixed; left:24px; bottom:66px; z-index:770; font-size:28px; pointer-events:none; animation:clReactRise 1.35s cubic-bezier(.16,.84,.44,1) forwards; }
      @keyframes clReactRise { 0% { opacity:0; transform:translateY(0) scale(0.6); } 18% { opacity:1; transform:translateY(-28px) scale(1.18); } 100% { opacity:0; transform:translateY(-190px) scale(0.95) rotate(-8deg); } }

      .cl-daily-seal { display:flex; align-items:center; gap:12px; padding:4px 0; }
      .cl-daily-seal-badge { width:40px; height:40px; border-radius:50%; background:radial-gradient(circle at 32% 30%, #FCE08B, #E3A63A 70%, #9E6812); display:inline-flex; align-items:center; justify-content:center; flex-shrink:0; color:#1B1525; font-size:18px; }
      .cl-daily-seal > div > strong { display:block; font-family:var(--font-display, 'Fraunces', Georgia, serif); font-size:15px; color:var(--cl-ink); }
      .cl-daily-seal > div > span { display:block; font-size:12px; color:var(--cl-muted); }

      /* Overlays & Preview Sheet utilities */
      .cl-rules-backdrop { position:fixed; inset:0; background:rgba(8,5,14,0.56); backdrop-filter:blur(4px); -webkit-backdrop-filter:blur(4px); z-index:925; }
      .cl-preview-glow { position:absolute; top:0; left:0; right:0; height:124px; background:radial-gradient(circle at 20% 0%, rgba(244,195,92,0.22), transparent 72%); pointer-events:none; border-radius:28px 28px 0 0; }
      .cl-preview-top { display:flex; gap:16px; align-items:center; margin-bottom:14px; position:relative; }
      .cl-preview-art { width:92px; height:92px; border-radius:22px; overflow:hidden; flex-shrink:0; border:1px solid rgba(247,240,228,0.16); }
      .cl-preview-art img { width:100%; height:100%; object-fit:cover; display:block; }
      .cl-preview-pills { display:flex; flex-wrap:wrap; gap:6px; margin-top:8px; }
      .cl-mini-pill { padding:3px 10px; border-radius:999px; font-size:11.5px; font-weight:600; background:var(--cl-glass, rgba(24,19,31,0.06)); color:var(--cl-ink); }
      .cl-vibe-meters { display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; margin:12px 0 14px; }
      .cl-vibe-row { background:var(--cl-glass, rgba(24,19,31,0.04)); border-radius:12px; padding:8px 10px; display:flex; flex-direction:column; gap:5px; }
      .cl-vibe-row small { font-size:10.5px; font-weight:700; text-transform:uppercase; letter-spacing:0.06em; color:var(--cl-muted); }
      .cl-vibe-dots { display:flex; gap:4px; }
      .cl-vibe-dot { width:8px; height:8px; border-radius:50%; background:var(--cl-border, rgba(24,19,31,0.16)); }
      .cl-vibe-dot.is-on { background:#F4C35C; }
      .cl-cta-stack { display:flex; flex-direction:column; gap:10px; }
      .cl-cta-gold { width:100%; min-height:50px; border-radius:999px; border:0; background-color:#F4C35C; background-image:linear-gradient(135deg, #FCE08B 0%, #F4C35C 55%, #E3A63A 100%); color:#181123; font-family:var(--font-display, 'Fraunces', Georgia, serif); font-size:17px; font-weight:700; cursor:pointer; box-shadow:0 4px 0 #9E6812; transition:transform .12s, box-shadow .12s; }
      .cl-cta-gold:active { transform:translateY(3px); box-shadow:0 1px 0 #9E6812; }
      .cl-cta-secondary { width:100%; min-height:44px; border-radius:999px; border:1px solid var(--cl-border-strong, rgba(24,19,31,0.18)); background:var(--cl-glass, rgba(24,19,31,0.05)); color:var(--cl-ink); font-size:14px; font-weight:700; cursor:pointer; }
      .cl-preview-actions { display:flex; justify-content:center; gap:10px; margin-top:10px; padding-top:12px; border-top:1px solid var(--cl-border, rgba(24,19,31,0.1)); }

      /* Room, Concierge, Tutorial, Profile utilities */
      .cl-room-shell { max-width:680px; margin:0 auto; display:flex; flex-direction:column; gap:16px; }
      .cl-room-card { background:var(--cl-card, #FFFDF9); border:1px solid var(--cl-border, rgba(24,19,31,0.12)); border-radius:24px; padding:24px; display:flex; flex-direction:column; gap:14px; color:var(--cl-ink); }
      .cl-code-slots { display:grid; grid-template-columns:repeat(4, 1fr); gap:12px; max-width:340px; margin:8px auto 0; position:relative; cursor:text; }
      .cl-code-slot { aspect-ratio:1/1.12; border-radius:16px; background:var(--cl-card-alt, #EFE8DC); border:1.5px solid var(--cl-border-strong, rgba(24,19,31,0.22)); box-shadow:inset 0 2px 6px rgba(24,19,31,0.08); display:flex; align-items:center; justify-content:center; font-family:var(--font-display, 'Fraunces', Georgia, serif); font-size:32px; font-weight:700; color:var(--cl-ink); transition:border-color .15s ease, transform .15s ease; }
      html[data-theme="plum"] .cl-code-slot { background:linear-gradient(180deg, rgba(16,11,26,0.92), var(--cl-card-alt, #211830)); box-shadow:inset 0 3px 8px rgba(0,0,0,0.38), 0 1px 0 rgba(247,240,228,0.12); color:#F7F0E4; }
      .cl-code-slots:focus-within .cl-code-slot { border-color:#9E2119; }
      html[data-theme="plum"] .cl-code-slots:focus-within .cl-code-slot { border-color:rgba(244,195,92,0.72); }
      .cl-code-slot.is-filled { color:#9E2119; transform:translateY(-1px); }
      html[data-theme="plum"] .cl-code-slot.is-filled { color:#F4C35C; }
      .cl-code-real-input { position:absolute; inset:0; opacity:0; width:100%; height:100%; cursor:text; }
      .cl-roster-row { display:grid; grid-template-columns:30px 1fr auto auto auto; gap:10px; align-items:center; padding:8px 10px; border-radius:14px; background:var(--cl-glass, rgba(24,19,31,0.04)); border:1px solid var(--cl-border, rgba(24,19,31,0.1)); }
      .cl-conc-group { display:flex; flex-wrap:wrap; gap:6px; margin:6px 0 12px; }
      .cl-who-pill { background:var(--cl-glass, rgba(247,240,228,0.08)); border:1px solid var(--cl-border, rgba(247,240,228,0.16)); color:inherit; border-radius:999px; padding:7px 14px; font-size:12.5px; font-weight:600; cursor:pointer; }
      .cl-who-pill.is-active { background:#F4C35C; color:#181123; border-color:#F4C35C; }
      .cl-playlist-card { display:grid; grid-template-columns:48px 1fr; gap:12px; align-items:center; padding:10px 12px; border-radius:16px; background:var(--cl-glass, rgba(247,240,228,0.06)); border:1px solid var(--cl-border, rgba(247,240,228,0.12)); }
      .cl-playlist-card-art { width:48px; height:48px; border-radius:13px; overflow:hidden; }
      .cl-playlist-card-art img { width:100%; height:100%; object-fit:cover; display:block; }
      .cl-tut-dashes { display:grid; grid-template-columns:repeat(4, 1fr); gap:6px; margin-bottom:16px; margin-right:36px; }
      .cl-tut-dash { height:4px; border-radius:999px; background:var(--cl-border, rgba(247,240,228,0.16)); }
      .cl-tut-dash.is-active { background:#F4C35C; }
      .cl-tut-svg { background:var(--cl-card-alt, #211830); border-radius:20px; padding:18px; display:flex; align-items:center; justify-content:center; min-height:168px; margin-bottom:16px; }
      .cl-tut-svg svg { max-width:100%; height:auto; max-height:148px; }
      .cl-avatar-pick-grid { display:grid; grid-template-columns:repeat(6, 1fr); gap:8px; margin:10px 0 14px; justify-items:center; }
      .cl-av-pick-btn { width:58px; height:58px; margin:0 auto; display:inline-flex; align-items:center; justify-content:center; padding:2px; border-radius:50%; border:2px solid transparent; background:transparent; cursor:pointer; overflow:hidden; }
      .cl-av-pick-btn.is-active { border-color:var(--cl-ink); }
      .cl-av-pick-btn img { width:100%; height:100%; border-radius:50%; object-fit:cover; display:block; }
      .cl-empty-box { grid-column:1/-1; text-align:center; padding:36px 20px; border-radius:22px; background:var(--cl-glass, rgba(24,19,31,0.04)); border:1px dashed var(--cl-border-strong, rgba(24,19,31,0.2)); color:var(--cl-muted); }
    `;
    document.head.appendChild(style);
  }

  function showToast(msg) {
    const el = document.getElementById('clToast'); if (!el) return;
    el.textContent = msg; el.classList.add('is-visible');
    clearTimeout(ui.toastTimer); ui.toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2000);
  }
  function selectManualCopyEl(id) {
    const el = document.getElementById(id || 'clManualCopyText');
    if (!el) return;
    try {
      el.focus({ preventScroll: true });
      el.select();
      if (typeof el.setSelectionRange === 'function') el.setSelectionRange(0, el.value.length);
    } catch (_) { /* ignore */ }
  }
  function showInviteCopyFallback(text, kind) {
    ui.inviteCopiedKind = null;
    clearTimeout(ui.inviteCopyTimer);
    ui.inviteCopyFallback = { text: String(text || ''), kind: kind || 'invite' };
    showToast(t('Clipboard blocked — copy the selected text below.', '剪贴板权限受限，请直接复制下方已选中内容。'));
    if (ui.overlay && ui.overlay.type === 'inviteCard') {
      renderOverlay();
      selectManualCopyEl('clManualCopyText');
      return;
    }
    if (ui.activeTab === 'room' && !ui.currentGame) {
      renderRoomView();
      selectManualCopyEl('clManualCopyText');
      return;
    }
    openOverlay({ type: 'manualCopy', text: String(text || '') });
  }
  function copyText(text, toastMsg, onDone, onFail) {
    const raw = String(text || '');
    const handleSuccess = () => {
      if (toastMsg) showToast(toastMsg);
      if (typeof onDone === 'function') onDone();
    };
    const handleFailure = () => {
      if (typeof onFail === 'function') onFail(raw);
      else openOverlay({ type: 'manualCopy', text: raw });
    };
    const fallbackCopy = () => {
      let ok = false;
      let ta = null;
      try {
        ta = document.createElement('textarea');
        ta.value = raw;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '0';
        ta.style.left = '-9999px';
        ta.style.opacity = '0';
        ta.style.pointerEvents = 'none';
        document.body.appendChild(ta);
        ta.focus({ preventScroll: true });
        ta.select();
        if (typeof ta.setSelectionRange === 'function') ta.setSelectionRange(0, raw.length);
        ok = Boolean(document.execCommand && document.execCommand('copy'));
      } catch (_) {
        ok = false;
      } finally {
        if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
      }
      if (ok) handleSuccess();
      else handleFailure();
    };
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(raw).then(handleSuccess).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
  }
  const QS = () => window.CL_QUICKSTART || null;
  function getInviteBundle(codeOverride, gameOverride) {
    const code = codeOverride || getActiveRoomCode();
    const g = gameOverride !== undefined ? gameOverride : (ui.hostedGameSlug ? GAMES.find(x => x.slug === ui.hostedGameSlug) : ui.currentGame);
    const qs = QS();
    const origin = (location.protocol === 'http:' || location.protocol === 'https:') ? location.origin : 'https://couchlobby.com';
    if (qs && typeof qs.buildPartyInviteCopy === 'function') {
      return qs.buildPartyInviteCopy({
        roomCode: code,
        gameName: g ? g.name : '',
        gameNameZh: g ? (g.nameZh || g.name) : '',
        lang: state.lang,
        origin
      });
    }
    const clean = String(code || 'PLAY').toUpperCase().replace(/[^A-Z2-9]/g, '').slice(0, 4) || 'PLAY';
    const shortUrl = `https://couchlobby.com/join/${clean}`;
    return {
      code: clean,
      shortUrl,
      localJoinUrl: `${origin}/join/${clean}`,
      displayUrl: `couchlobby.com/join/${clean}`,
      title: `CouchLobby Room ${clean}`,
      text: state.lang === 'zh'
        ? `今晚聚会开局啦！快来加入我的 CouchLobby 房间：\n房间码：${clean}\n免下载免费直入：${shortUrl}`
        : `Game night is on! Join my CouchLobby party room:\nRoom Code: ${clean}\nJoin free (no app): ${shortUrl}`
    };
  }
  function markInviteCopied(kind) {
    ui.inviteCopyFallback = null;
    ui.inviteCopiedKind = kind;
    clearTimeout(ui.inviteCopyTimer);
    ui.inviteCopyTimer = setTimeout(() => {
      ui.inviteCopiedKind = null;
      if (ui.activeTab === 'room' && !ui.currentGame) renderRoomView();
      if (ui.overlay && ui.overlay.type === 'inviteCard') renderOverlay();
    }, 2200);
    if (ui.activeTab === 'room' && !ui.currentGame) renderRoomView();
    if (ui.overlay && ui.overlay.type === 'inviteCard') renderOverlay();
  }
  function sharePartyInvite(invite) {
    const onFail = raw => showInviteCopyFallback(raw, 'invite');
    if (navigator.share && typeof navigator.share === 'function') {
      navigator.share({ title: invite.title, text: invite.text, url: invite.shortUrl })
        .then(() => {
          showToast(t('Invite shared!', '邀请已分享！'));
          markInviteCopied('share');
        })
        .catch(err => {
          if (err && err.name === 'AbortError') return;
          copyText(invite.text, t('Invite message copied!', '邀请文案已复制！'), () => markInviteCopied('invite'), onFail);
        });
      return;
    }
    copyText(invite.text, t('Invite message copied!', '邀请文案已复制！'), () => markInviteCopied('invite'), onFail);
  }
  function pickDistinctRoomCode(excludeCode) {
    const avoid = String(excludeCode || '').toUpperCase();
    let next = generateRoomCode();
    let tries = 0;
    while ((next === avoid || BLOCKED_CODES.has(next)) && tries < 24) {
      next = generateRoomCode();
      tries += 1;
    }
    return next;
  }
  function leaveAndHostNewRoom(game) {
    const live = LIVE();
    const st = getLiveStatus();
    const oldCode = st.roomCode || state.roomCode;
    if (live && typeof live.disconnect === 'function') live.disconnect();
    const nextCode = pickDistinctRoomCode(oldCode);
    state.roomCode = nextCode;
    saveState();
    ui.hostedGameSlug = game ? game.slug : null;
    ui.inviteCopyFallback = null;
    ui.inviteCopiedKind = null;
    if (live && typeof live.connect === 'function') {
      bindLiveEvents();
      live.connect({ roomCode: nextCode, name: state.profileName, avatarIdx: state.profileAvatarIdx, role: 'host' });
    }
    closeOverlay();
    safeSFX.fanfare();
    switchTab('room');
    showToast(game
      ? t(`New host room ${nextCode} ready for ${game.name}!`, `已新建房主房间 ${nextCode}：${gameTitle(game)}`)
      : t(`New host room ${nextCode} opened!`, `已新建房主房间 ${nextCode}！`));
  }
  function hostGameInRoom(game) {
    if (!game) return;
    const live = LIVE();
    const st = getLiveStatus();
    if (st.connected && st.role !== 'host') {
      safeSFX.tap();
      openOverlay({
        type: 'hostLeaveConfirm',
        game,
        currentCode: st.roomCode || state.roomCode,
        currentRole: st.role || 'player'
      });
      return;
    }
    ui.hostedGameSlug = game.slug;
    ui.inviteCopyFallback = null;
    if (!st.connected) {
      if (!/^[A-Z2-9]{4}$/.test(state.roomCode) || BLOCKED_CODES.has(state.roomCode)) {
        state.roomCode = generateRoomCode();
        saveState();
      }
      if (live && typeof live.connect === 'function') {
        bindLiveEvents();
        live.connect({ roomCode: state.roomCode, name: state.profileName, avatarIdx: state.profileAvatarIdx, role: 'host' });
      }
    }
    safeSFX.fanfare();
    switchTab('room');
    showToast(t(`Room ${getActiveRoomCode()} ready for ${game.name}!`, `房间 ${getActiveRoomCode()} 已就绪：${gameTitle(game)}`));
  }
  function openHostPassSafe() {
    safeSFX.tap();
    const api = V10();
    if (api && typeof api.openHostPassModal === 'function') api.openHostPassModal();
    else if (location.protocol === 'http:' || location.protocol === 'https:') location.href = '/pricing';
    else showToast(t('Host Pass ready online at /pricing', '主持通行证详情请访问 /pricing'));
  }
  function addScore(playerIdx, pts) {
    const idx = Number(playerIdx), delta = Number(pts);
    const maxLen = ui.currentGame && ui.botMode && ui.currentGame.engine !== 'E09' && ui.currentGame.engine !== 'E10'
      ? Math.max(state.players.length, 1 + BOT_NAMES.length)
      : state.players.length;
    if (!Number.isInteger(idx) || idx < 0 || idx >= maxLen || !Number.isFinite(delta)) return;
    while (state.scores.length <= idx) state.scores.push(0);
    state.scores[idx] = Math.round((state.scores[idx] || 0) + delta);
    saveState();
  }
  function getScores() { return state.scores.slice(); }
  function scrollTopInstant() {
    try { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); } catch (_) { window.scrollTo(0, 0); }
    document.documentElement.scrollTop = 0; document.body.scrollTop = 0;
  }

  function getActiveRoomCode() {
    const st = getLiveStatus();
    return (st.connected && st.roomCode) ? st.roomCode : state.roomCode;
  }
  function getLiveMode() {
    const st = getLiveStatus();
    if (!st.connected) return 'local';
    if (st.role === 'tv') return 'tv';
    if (st.role === 'audience') return 'audience';
    if (st.role === 'host') return 'host';
    return 'controller';
  }
  function getSoundboardClips() {
    if (ART.SOUNDBOARD && Array.isArray(ART.SOUNDBOARD.CLIPS) && ART.SOUNDBOARD.CLIPS.length) {
      return ART.SOUNDBOARD.CLIPS;
    }
    return SOUNDBOARD_FALLBACK;
  }
  function hostOwlSvg(mood, size) {
    const m = mood || 'idle';
    const sz = size || 64;
    if (ART.hostMascotSvg && typeof ART.hostMascotSvg === 'function') {
      try { return ART.hostMascotSvg(m, { size: sz }); } catch (_) { /* fallback */ }
    }
    return `<svg viewBox="0 0 88 88" width="${sz}" height="${sz}" aria-hidden="true"><defs><linearGradient id="clOwlFb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F9D77F"/><stop offset="1" stop-color="#C88A24"/></linearGradient></defs><circle cx="44" cy="46" r="30" fill="url(#clOwlFb)" stroke="#1B1226" stroke-width="3"/><polygon points="22,22 30,10 35,24" fill="#C88A24" stroke="#1B1226" stroke-width="2.5"/><polygon points="66,22 58,10 53,24" fill="#C88A24" stroke="#1B1226" stroke-width="2.5"/><circle cx="34" cy="41" r="9" fill="#FAF5EC" stroke="#1B1226" stroke-width="2.5"/><circle cx="54" cy="41" r="9" fill="#FAF5EC" stroke="#1B1226" stroke-width="2.5"/><circle cx="34" cy="41" r="3.5" fill="#1B1226"/><circle cx="54" cy="41" r="3.5" fill="#1B1226"/><polygon points="44,46 39,53 49,53" fill="#B6721A" stroke="#1B1226" stroke-width="2"/><polygon points="34,63 44,68 54,63 54,73 44,69 34,73" fill="#A82127" stroke="#1B1226" stroke-width="2"/></svg>`;
  }
  function pickHostQuipPair(mood) {
    const m = BARNABY_FALLBACK_QUIPS[mood] ? mood : 'idle';
    if (VOICE && typeof VOICE.get === 'function') {
      const enVal = VOICE.get(`v12.quips.${m}`, 'en');
      const zhVal = VOICE.get(`v12.quips.${m}`, 'zh');
      if (Array.isArray(enVal) && enVal.length) {
        const idx = Math.floor(Math.random() * enVal.length);
        const en = String(enVal[idx] || '');
        const zh = (Array.isArray(zhVal) && zhVal[idx]) ? String(zhVal[idx]) : en;
        if (en) return [en, zh];
      } else if (typeof enVal === 'string' && enVal) {
        return [enVal, typeof zhVal === 'string' && zhVal ? zhVal : enVal];
      }
    }
    const list = BARNABY_FALLBACK_QUIPS[m] || BARNABY_FALLBACK_QUIPS.idle;
    return list[Math.floor(Math.random() * list.length)];
  }
  function ensureHostCorner() {
    let el = document.getElementById('clHostCorner');
    if (!el) {
      el = document.createElement('div');
      el.id = 'clHostCorner';
      el.className = 'cl-host-corner';
      el.setAttribute('data-mood', ui.hostMood || 'idle');
      el.innerHTML = `
        <button type="button" class="cl-host-mascot-btn" id="btnHostMascot" aria-label="${esc(t('Tap Barnaby for a table quip','点按猫头鹰巴纳比听一句'))}">${hostOwlSvg(ui.hostMood, 64)}</button>
        <div class="cl-host-quip" id="clHostQuip" role="status" aria-live="polite"></div>
      `;
      const btn = el.querySelector('#btnHostMascot');
      if (btn) btn.onclick = () => {
        const [en, zh] = pickHostQuipPair(ui.hostMood || 'idle');
        window.CL_HOST.say(ui.hostMood || 'idle', en, zh, { force: true });
      };
      document.body.appendChild(el);
    }
    el.style.display = ui.currentGame ? '' : 'none';
    const mb = el.querySelector('#btnHostMascot');
    if (mb) mb.setAttribute('aria-label', t('Tap Barnaby for a table quip','点按猫头鹰巴纳比听一句'));
    return el;
  }
  function hideHostCorner() {
    const el = document.getElementById('clHostCorner');
    if (el) {
      el.classList.remove('is-speaking');
      el.style.display = 'none';
    }
    clearTimeout(ui.hostTimer);
  }
  window.CL_HOST = {
    say(mood, en, zh, opts) {
      const m = BARNABY_FALLBACK_QUIPS[mood] ? mood : 'idle';
      const now = Date.now();
      const force = Boolean(opts && opts.force);
      if (!force && ui.hostLastSayAt && (now - ui.hostLastSayAt) < 2500) return false;
      ui.hostLastSayAt = now;
      ui.hostMood = m;
      const el = ensureHostCorner();
      el.setAttribute('data-mood', m);
      el.classList.add('is-speaking');
      const mb = el.querySelector('#btnHostMascot');
      if (mb) mb.innerHTML = hostOwlSvg(m, 64);
      const q = el.querySelector('#clHostQuip');
      const text = state.lang === 'zh' ? (zh || en || '') : (en || zh || '');
      if (q) {
        if (!text) {
          const [fbEn, fbZh] = pickHostQuipPair(m);
          q.textContent = state.lang === 'zh' ? fbZh : fbEn;
        } else {
          q.textContent = text;
        }
      }
      if (state.hostVoice && !state.muted && !(opts && opts.silent)) {
        try { if (ART.SFX && typeof ART.SFX.hostChatter === 'function') ART.SFX.hostChatter(m); } catch (_) { /* optional */ }
      }
      clearTimeout(ui.hostTimer);
      const isNarrow = window.innerWidth <= 640;
      const dur = (opts && Number(opts.durationMs)) || (isNarrow ? 3500 : 4200);
      ui.hostTimer = setTimeout(() => {
        const cur = document.getElementById('clHostCorner');
        if (cur) cur.classList.remove('is-speaking');
        ui.hostQuipOpen = false;
      }, dur);
      ui.hostQuipOpen = true;
      return true;
    },
    react(mood) {
      const m = BARNABY_FALLBACK_QUIPS[mood] ? mood : 'idle';
      ui.hostMood = m;
      const el = ensureHostCorner();
      el.setAttribute('data-mood', m);
      const mb = el.querySelector('#btnHostMascot');
      if (mb) mb.innerHTML = hostOwlSvg(m, 64);
      if (state.hostVoice && !state.muted) {
        try { if (ART.SFX && typeof ART.SFX.hostChatter === 'function') ART.SFX.hostChatter(m); } catch (_) { /* optional */ }
      }
    },
    setVoiceEnabled(b) {
      state.hostVoice = Boolean(b);
      saveState();
      const hv = document.getElementById('btnHostVoiceToggle');
      if (hv) {
        hv.setAttribute('aria-pressed', state.hostVoice ? 'true' : 'false');
        const stLbl = hv.querySelector('.cl-tm-val');
        if (stLbl) stLbl.textContent = state.hostVoice ? t('On','开') : t('Off','关');
      }
      return state.hostVoice;
    },
    isVoiceEnabled() { return Boolean(state.hostVoice); },
    getMood() { return ui.hostMood || 'idle'; }
  };

  function syncTvCornerBadge() {
    const badge = document.getElementById('clTvCornerBadge');
    if (!badge) return;
    badge.className = 'cl-tv-corner-badge';
    if (ui.tvMode && ui.currentGame) {
      const live = LIVE();
      const activeCode = getActiveRoomCode();
      const invite = getInviteBundle(activeCode);
      const joinUrl = (live && live.buildJoinUrl) ? live.buildJoinUrl(activeCode, 'player') : invite.localJoinUrl;
      const qrSvg = (live && live.renderQrSvg) ? live.renderQrSvg(joinUrl, 64) : '';
      const ctrl = live && typeof live.getHostControls === 'function' ? live.getHostControls() : null;
      const crest = (ctrl && ctrl.gazetteCrest) ? `${ctrl.gazetteCrest} ` : '';
      badge.innerHTML = `${qrSvg ? `<span class="cl-tv-qr-wrap" aria-hidden="true">${qrSvg}</span>` : ''}<span class="cl-tv-badge-meta"><small>${esc(crest + invite.displayUrl)}</small><strong>${esc(t('ROOM','房间'))} ${esc(activeCode)}</strong></span>`;
      badge.style.display = 'inline-flex';
    } else {
      badge.style.display = 'none';
    }
  }

  function toggleTvMode(forceOn, opts) {
    ui.tvMode = typeof forceOn === 'boolean' ? forceOn : !ui.tvMode;
    document.body.classList.toggle('is-tv-mode', ui.tvMode);
    syncTvCornerBadge();
    if (!ui.currentGame && ui.activeTab === 'room') renderRoomView();
    if (opts && opts.skipFullscreen) return;
    try {
      if (ui.tvMode && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
      else if (!ui.tvMode && document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
    } catch (_) { /* ignore */ }
  }

  function updateTopbarScroll() {
    const top = document.getElementById('clTopbar'); if (!top) return;
    top.classList.toggle('is-scrolled', window.scrollY > 36);
    top.classList.remove('over-cinema');
  }

  function renderTopbar() {
    const top = document.getElementById('clTopbar'); if (!top) return;
    const brandSvg = ART.BRAND_LOGO_SVG || `<span style="font-family:var(--font-display,'Fraunces',Georgia,serif);font-size:22px;font-weight:700;">CouchLobby</span>`;
    const remaining = Math.max(0, DAILY_GAMES.length - state.dailyTodaySlugs.length);
    const navItems = [
      ['games', v('nav.games', 'Games', '游戏'), 0],
      ['daily', v('nav.daily', 'Daily', '每日'), remaining],
      ['room', v('nav.room', 'Room', '房间'), 0],
      ['saved', v('nav.saved', 'Saved', '收藏'), 0]
    ];
    const bgmRunning = safeBGM.isRunning();
    const bgmEnabled = safeBGM.isPlaying();
    const isPaper = state.theme === 'paper';
    const pp = getPassport();
    const eqFrame = getEquippedFrame();
    top.innerHTML = `
      <div class="cl-topbar-left">
        <button type="button" class="cl-brand" id="btnHome" aria-label="${esc(t('CouchLobby Home','CouchLobby 大厅'))}">${brandSvg}</button>
      </div>
      <nav class="cl-topbar-nav" aria-label="${esc(t('Main navigation','主导航'))}">
        ${navItems.map(([id, lbl, badge]) => `<button type="button" class="cl-nav-link ${ui.activeTab === id ? 'is-active' : ''}" data-top-tab="${id}"><span>${esc(lbl)}</span>${badge > 0 ? `<span class="cl-nav-badge">${badge}</span>` : ''}</button>`).join('')}
      </nav>
      <div class="cl-topbar-right">
        <button type="button" class="cl-theme-btn" id="btnThemeToggle" aria-pressed="${isPaper ? 'false' : 'true'}" aria-label="${esc(t('Switch hub theme','切换大厅主题'))}"><span>${isPaper ? '☾' : '☀'}</span><span class="cl-hide-xs">${esc(isPaper ? v('salon.themeToVelvet','Velvet','暗夜') : v('salon.themeToSalon','Salon','晴昼'))}</span></button>
        <button type="button" class="cl-bgm-pill ${bgmRunning ? 'is-playing' : ''}" id="btnBgmTop" aria-pressed="${bgmRunning ? 'true' : 'false'}" aria-label="${esc(t('Toggle ambient music','切换背景音乐'))}"><span class="cl-eq-bars" aria-hidden="true"><i></i><i></i><i></i></span><span class="cl-bgm-label cl-hide-xs">${esc(!bgmEnabled ? t('Muted','静音') : t('Music','音乐'))}</span></button>
        <button type="button" class="cl-theme-btn" id="btnLang">${state.lang === 'en' ? 'EN / ZH' : '中文 / EN'}</button>
        <button type="button" class="cl-avatar-pill" id="btnProfile" aria-label="${esc(t('Party Passport and settings','派对护照与设置'))}"><span class="cl-avatar-frame cl-avatar-frame--${esc(eqFrame)}" style="display:inline-flex;border-radius:50%;padding:2px;">${avatarHtml(state.profileName, state.profileAvatarIdx, 28)}</span><span class="cl-hide-xs">${esc(state.profileName)}</span><span class="cl-hide-xs" style="font-size:11px;font-weight:800;opacity:0.78;">Lv.${pp.level || 1}</span></button>
      </div>
    `;
    updateTopbarScroll();
    document.getElementById('btnHome').onclick = () => { safeSFX.tap(); if (ui.currentGame) requestLeaveGame(); else switchTab('games'); };
    top.querySelectorAll('[data-top-tab]').forEach(btn => { btn.onclick = () => { safeSFX.tap(); switchTab(btn.dataset.topTab); }; });
    document.getElementById('btnThemeToggle').onclick = () => {
      safeSFX.tap();
      applyHubTheme(state.theme === 'paper' ? 'plum' : 'paper');
      renderTopbar();
      showToast(state.theme === 'paper' ? t('Sunlit Salon', '晴昼沙龙') : t('Midnight Velvet', '午夜丝绒'));
    };
    document.getElementById('btnBgmTop').onclick = () => {
      safeSFX.tap();
      if (safeBGM.isRunning()) {
        safeBGM.setEnabled(false);
        showToast(t('Music paused','音乐已暂停'));
      } else {
        ui.bgmArmed = true;
        if (state.muted) safeSFX.setMuted(false);
        safeBGM.setEnabled(true);
        safeBGM.setWorld(ui.currentGame ? worldFor(ui.currentGame) : 'hub');
        safeBGM.start();
        const meta = safeBGM.getTrackMeta(ui.currentGame ? worldFor(ui.currentGame) : 'hub');
        showToast(`♪ ${t(meta.en, meta.zh)}`);
        setTimeout(syncBgmPillUi, 90);
      }
      renderTopbar();
    };
    document.getElementById('btnLang').onclick = () => {
      safeSFX.tap();
      state.lang = state.lang === 'en' ? 'zh' : 'en';
      document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
      saveState(); renderAll();
    };
    document.getElementById('btnProfile').onclick = () => { safeSFX.tap(); openOverlay({ type: 'profile' }); };
  }

  function stopBokeh() { if (ui.bokehRaf) { cancelAnimationFrame(ui.bokehRaf); ui.bokehRaf = null; } }
  function stopSlideAuto() { clearInterval(ui.slideTimer); ui.slideTimer = null; }

  function miniDialScore(guess, target) {
    const d = Math.abs(guess - target);
    if (d <= 6) return 4;
    if (d <= 12) return 3;
    if (d <= 20) return 2;
    if (d <= 28) return 1;
    return 0;
  }

  function miniDemoDialSvg(val, target, revealed) {
    const pctToXY = (p, r) => {
      const ang = Math.PI - (p / 100) * Math.PI;
      return [140 + r * Math.cos(ang), 132 - r * Math.sin(ang)];
    };
    const arcPath = (p0, p1, rIn, rOut) => {
      const a0 = Math.max(0, p0), a1 = Math.min(100, p1);
      const [x1, y1] = pctToXY(a0, rOut), [x2, y2] = pctToXY(a1, rOut);
      const [x3, y3] = pctToXY(a1, rIn), [x4, y4] = pctToXY(a0, rIn);
      return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${rOut} ${rOut} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x3.toFixed(1)} ${y3.toFixed(1)} A ${rIn} ${rIn} 0 0 0 ${x4.toFixed(1)} ${y4.toFixed(1)} Z`;
    };
    const needleDeg = (val - 50) * 1.8;
    const wedges = revealed ? `
      <path d="${arcPath(target - 28, target + 28, 36, 108)}" fill="rgba(226,184,90,0.42)"/>
      <path d="${arcPath(target - 18, target + 18, 36, 108)}" fill="rgba(218,123,54,0.68)"/>
      <path d="${arcPath(target - 8, target + 8, 36, 108)}" fill="#E0503D"/>
    ` : `<path d="${arcPath(0, 100, 36, 108)}" fill="rgba(244,195,92,0.10)"/>`;
    return `
      <svg class="cl-mini-dial-svg" viewBox="0 0 280 152" width="280" height="152" aria-hidden="true">
        <defs>
          <linearGradient id="clMiniRim" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FCE39D"/><stop offset="50%" stop-color="#C89B42"/><stop offset="100%" stop-color="#7D5A1B"/>
          </linearGradient>
        </defs>
        <path d="M 24 132 A 116 116 0 0 1 256 132 Z" fill="#172A24" stroke="url(#clMiniRim)" stroke-width="5"/>
        ${wedges}
        <g id="miniDialNeedle" transform="rotate(${needleDeg.toFixed(1)} 140 132)">
          <line x1="140" y1="132" x2="140" y2="30" stroke="#FAF5EC" stroke-width="4" stroke-linecap="round"/>
          <circle cx="140" cy="30" r="5" fill="#F4C35C"/>
        </g>
        <circle cx="140" cy="132" r="14" fill="url(#clMiniRim)" stroke="#24160F" stroke-width="2.5"/>
        <circle cx="140" cy="132" r="5" fill="#24160F"/>
      </svg>
    `;
  }

  function renderMiniTabletopBody(felt) {
    if (!felt) return;
    if (ui.miniTab === 'dial') {
      const sc = MINI_DIAL_SCALES[ui.miniDialIdx % MINI_DIAL_SCALES.length];
      const pts = miniDialScore(ui.miniDialVal, sc.target);
      const scoreLabel = pts === 4 ? t('Bullseye! +4', '正中红心！+4')
        : pts > 0 ? t(`Close read! +${pts}`, `很准！+${pts}`)
        : t('Missed it — try next!', '差一点，再来一局！');
      felt.innerHTML = `
        <div class="cl-mini-dial-wrap">
          <div class="cl-mini-clue-pill">${esc(t(sc.clueEn, sc.clueZh))}</div>
          ${miniDemoDialSvg(ui.miniDialVal, sc.target, ui.miniDialRevealed)}
          <div class="cl-mini-poles">
            <span class="cl-mini-pole">${esc(t(sc.leftEn, sc.leftZh))}</span>
            <span class="cl-mini-pole">${esc(t(sc.rightEn, sc.rightZh))}</span>
          </div>
          <input type="range" class="cl-mini-slider" id="miniDialSlider" min="0" max="100" value="${ui.miniDialVal}" aria-label="${esc(t('Dial position','刻度位置'))}" ${ui.miniDialRevealed ? 'disabled' : ''}>
          <div style="display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;">
            ${ui.miniDialRevealed
              ? `<span class="cl-mini-score-pill">${esc(scoreLabel)}</span><button type="button" class="cl-btn cl-btn-gold cl-btn-3d cl-btn-sm" id="miniDialNext">${esc(t('Next Round','下一题'))}</button>`
              : `<button type="button" class="cl-btn cl-btn-gold cl-btn-3d cl-btn-sm" id="miniDialDrop">${esc(t('Drop Shutter','揭开刻度'))}</button>`
            }
          </div>
        </div>
      `;
      const slider = document.getElementById('miniDialSlider');
      if (slider) slider.addEventListener('input', e => {
        ui.miniDialVal = Number(e.target.value) || 0;
        const n = document.getElementById('miniDialNeedle');
        if (n) n.setAttribute('transform', `rotate(${((ui.miniDialVal - 50) * 1.8).toFixed(1)} 140 132)`);
        if (ui.miniDialVal % 5 === 0) safeSFX.pegTick();
      });
      const dropBtn = document.getElementById('miniDialDrop');
      if (dropBtn) dropBtn.onclick = () => {
        ui.miniDialRevealed = true;
        safeSFX.drumroll();
        const s = miniDialScore(ui.miniDialVal, sc.target);
        const atmo = ATMO();
        if (s >= 3) {
          safeSFX.correct(); safeConfetti(felt);
          if (atmo && atmo.burstFromEl) atmo.burstFromEl(dropBtn, 'gold');
        } else {
          safeSFX.flip();
          if (atmo && atmo.burstFromEl) atmo.burstFromEl(dropBtn, 'spark');
        }
        renderMiniTabletopBody(felt);
      };
      const nextBtn = document.getElementById('miniDialNext');
      if (nextBtn) nextBtn.onclick = () => {
        ui.miniDialIdx = (ui.miniDialIdx + 1) % MINI_DIAL_SCALES.length;
        ui.miniDialVal = 50;
        ui.miniDialRevealed = false;
        safeSFX.tap();
        renderMiniTabletopBody(felt);
      };
      return;
    }

    if (ui.miniTab === 'mole') {
      const moleNum = (ui.miniMoleIdx % MINI_MOLE_WORDS.length) + 1;
      const card = MINI_MOLE_WORDS[moleNum - 1];
      felt.innerHTML = `
        <div class="cl-mini-dossier ${ui.miniMoleRevealed ? 'is-revealed' : ''}" id="miniDossier">
          <div class="cl-mini-dossier-head">
            <span>${esc(t(`CASE FILE · NO. 0${moleNum} · ${card.catEn}`, `绝密卷宗 · 0${moleNum} · ${card.catZh}`))}</span>
          </div>
          ${ui.miniMoleRevealed ? `
            <div class="cl-mini-secret-word">${esc(t(card.wordEn, card.wordZh))}</div>
            <div class="cl-mini-dossier-hint">${esc(t('Tap Seal File to re-close & deal next word','轻点“封存档案”合上并换下一词'))}</div>
            <button type="button" class="cl-btn cl-btn-gold cl-btn-3d cl-btn-sm" id="miniMoleClose">${esc(t('Seal File','封存档案'))}</button>
          ` : `
            <button type="button" class="cl-mini-wax" id="miniWaxBtn" aria-label="${esc(t('Hold or tap to peek secret word','按住或轻点查看密词'))}">
              <svg class="cl-mini-wax-ring" viewBox="0 0 92 92" aria-hidden="true">
                <circle cx="46" cy="46" r="42" fill="none" stroke="rgba(255,235,190,0.88)" stroke-width="4" stroke-dasharray="264" stroke-dashoffset="264" id="miniWaxArc"/>
              </svg>
              <span>${esc(t('HOLD TO PEEK','按住拆封'))}</span>
            </button>
            <div class="cl-mini-dossier-hint">${esc(t('Press & hold the wax seal (or tap) to peek inside','按住或轻点火漆印章，偷看本局密词'))}</div>
          `}
        </div>
      `;
      const reveal = () => {
        if (ui.miniMoleRevealed) return;
        ui.miniMoleRevealed = true;
        safeSFX.waxCrack();
        const atmo = ATMO();
        if (atmo && atmo.burstFromEl) atmo.burstFromEl(document.getElementById('miniWaxBtn') || felt, 'wax');
        renderMiniTabletopBody(felt);
      };
      const waxBtn = document.getElementById('miniWaxBtn');
      if (waxBtn) {
        let held = false;
        waxBtn.addEventListener('pointerdown', () => {
          waxBtn.classList.add('is-holding');
          const arc = document.getElementById('miniWaxArc');
          if (arc) { arc.style.transition = 'stroke-dashoffset 240ms linear'; arc.style.strokeDashoffset = '0'; }
          clearTimeout(ui.miniMoleTimer);
          ui.miniMoleTimer = setTimeout(() => { held = true; reveal(); }, 240);
        });
        const cancelHold = () => {
          clearTimeout(ui.miniMoleTimer);
          waxBtn.classList.remove('is-holding');
          const arc = document.getElementById('miniWaxArc');
          if (arc) { arc.style.transition = 'stroke-dashoffset 120ms ease'; arc.style.strokeDashoffset = '264'; }
        };
        waxBtn.addEventListener('pointerup', cancelHold);
        waxBtn.addEventListener('pointerleave', cancelHold);
        waxBtn.addEventListener('click', () => { if (!held) reveal(); });
      }
      const closeBtn = document.getElementById('miniMoleClose');
      if (closeBtn) closeBtn.onclick = () => {
        ui.miniMoleRevealed = false;
        ui.miniMoleIdx = (ui.miniMoleIdx + 1) % MINI_MOLE_WORDS.length;
        safeSFX.flip();
        renderMiniTabletopBody(felt);
      };
      return;
    }

    // Groups demo (4x2 ceramic tiles)
    const allItems = [];
    MINI_GROUP_SETS.forEach((grp, gIdx) => {
      const words = state.lang === 'zh' ? grp.wordsZh : grp.wordsEn;
      words.forEach((w, wIdx) => allItems.push({ flatIdx: gIdx * 4 + wIdx, gIdx, word: w }));
    });
    const solvedIds = new Set(ui.miniGroupSolved);
    const solvedHtml = ui.miniGroupSolved.map(id => {
      const grp = MINI_GROUP_SETS.find(x => x.id === id);
      const ws = state.lang === 'zh' ? grp.wordsZh : grp.wordsEn;
      return `<div class="cl-mini-solved-banner ${grp.tier === 2 ? 'is-tier-2' : ''}"><strong>${esc(t(grp.labelEn, grp.labelZh))}</strong><span>${esc(ws.join(' · '))}</span></div>`;
    }).join('');
    const remainingTiles = ui.miniGroupOrder
      .map(i => allItems[i])
      .filter(it => !solvedIds.has(MINI_GROUP_SETS[it.gIdx].id));
    const allDone = ui.miniGroupSolved.length >= MINI_GROUP_SETS.length;

    felt.innerHTML = `
      <div class="cl-mini-groups-wrap">
        <div class="cl-mini-clue-pill">${allDone ? esc(t('All sets found!','全部找到啦！')) : esc(t('Pick 4 that share a theme','选出 4 个同主题词'))}</div>
        ${solvedHtml}
        ${remainingTiles.length ? `
          <div class="cl-mini-groups-grid ${ui.miniGroupWrong ? 'is-shaking' : ''}">
            ${remainingTiles.map(it => `<button type="button" class="cl-mini-tile ${ui.miniGroupSelected.includes(it.flatIdx) ? 'is-selected' : ''}" data-mini-gidx="${it.flatIdx}">${esc(it.word)}</button>`).join('')}
          </div>
        ` : ''}
        <div style="display:flex;align-items:center;justify-content:center;gap:10px;margin-top:4px;">
          ${allDone
            ? `<button type="button" class="cl-btn cl-btn-gold cl-btn-3d cl-btn-sm" id="miniGrpReset">${esc(t('Play Again','再玩一次'))}</button>`
            : `<button type="button" class="cl-btn cl-btn-gold cl-btn-3d cl-btn-sm" id="miniGrpCheck" ${ui.miniGroupSelected.length !== 4 ? 'disabled' : ''}>${esc(ui.miniGroupSelected.length === 4 ? t('Lock 4 Tiles','锁定这 4 个') : t(`Pick ${4 - ui.miniGroupSelected.length} more`, `再选 ${4 - ui.miniGroupSelected.length} 个`))}</button>`
          }
        </div>
      </div>
    `;
    felt.querySelectorAll('[data-mini-gidx]').forEach(btn => {
      btn.onclick = () => {
        const id = Number(btn.dataset.miniGidx);
        const pos = ui.miniGroupSelected.indexOf(id);
        if (pos >= 0) ui.miniGroupSelected.splice(pos, 1);
        else if (ui.miniGroupSelected.length < 4) ui.miniGroupSelected.push(id);
        safeSFX.cardSnap();
        const atmo = ATMO();
        if (atmo && atmo.burstFromEl) atmo.burstFromEl(btn, 'spark');
        renderMiniTabletopBody(felt);
      };
    });
    const checkBtn = document.getElementById('miniGrpCheck');
    if (checkBtn) checkBtn.onclick = () => {
      if (ui.miniGroupSelected.length !== 4) return;
      const gIdxs = new Set(ui.miniGroupSelected.map(fi => Math.floor(fi / 4)));
      if (gIdxs.size === 1) {
        const hitSet = MINI_GROUP_SETS[[...gIdxs][0]];
        ui.miniGroupSolved.push(hitSet.id);
        ui.miniGroupSelected = [];
        safeSFX.correct();
        safeConfetti(felt);
        renderMiniTabletopBody(felt);
      } else {
        ui.miniGroupWrong = true;
        safeSFX.wrong();
        renderMiniTabletopBody(felt);
        setTimeout(() => { ui.miniGroupWrong = false; ui.miniGroupSelected = []; renderMiniTabletopBody(document.getElementById('miniFelt')); }, 460);
      }
    };
    const resetBtn = document.getElementById('miniGrpReset');
    if (resetBtn) resetBtn.onclick = () => {
      ui.miniGroupSolved = [];
      ui.miniGroupSelected = [];
      ui.miniGroupOrder = shuffle([0, 1, 2, 3, 4, 5, 6, 7]);
      safeSFX.flip();
      renderMiniTabletopBody(felt);
    };
  }

  function renderCinemaHero() {
    const mount = document.getElementById('clCinemaHeroMount'); if (!mount) return;
    if (ui.currentGame || ui.activeTab !== 'games') { stopBokeh(); stopSlideAuto(); mount.style.display = 'none'; mount.innerHTML = ''; return; }
    mount.style.display = 'block';
    const activeSlug = ui.miniTab === 'mole' ? 'word-mole' : ui.miniTab === 'groups' ? 'daily-groups' : 'mind-dial';
    const heroBg = state.theme === 'paper' ? (heroUri('hero_daily_stars') || heroUri('hero_lounge')) : heroUri('hero_lounge');
    mount.innerHTML = `
      ${heroBg ? `<div class="cl-hero-backdrop-art" aria-hidden="true"><img src="${heroBg}" alt="" decoding="async"></div>` : ''}
      <section class="cl-salon-hero" id="salonHero">
        <div class="cl-salon-masthead">
          <div class="cl-salon-kicker"><span class="cl-hero-owl-crest" aria-hidden="true" style="display:inline-flex;vertical-align:middle;margin-right:6px;">${hostOwlSvg('idle', 24)}</span>${esc(greetingByHour())} · ${esc(v('v11.parlor.status','Lamps Lit · 100 Tables Open','暖灯已亮 · 100 桌待开'))}</div>
          <h1 class="cl-salon-h1">${esc(v('salon.h1Line1','The table is set.','牌桌已备好，'))}<br><span class="cl-salon-h1-accent">${esc(v('salon.h1Line2','Pick a game.','选一局开场。'))}</span></h1>
          <p class="cl-salon-sub">${esc(v('salon.sub','Pass one phone around the sofa or throw it on the living-room TV. Zero installs, zero sign-in walls, instant laughs.','一部手机传着玩，或投屏到客厅电视。零下载、零登录墙，开局即开演。'))}</p>
          <div class="cl-salon-cta-row">
            <button type="button" class="cl-salon-cta-primary" data-open-concierge="1">${esc(v('salon.ctaPrimary',"Open Tonight's Table",'开启今晚牌局'))}</button>
            <button type="button" class="cl-salon-join-pill" id="salonJoinBtn"><span>${esc(v('salon.joinCode','Join Code','房号'))}</span><span class="cl-salon-join-code">${esc(state.roomCode)}</span><span aria-hidden="true">↗</span></button>
          </div>
          <div class="cl-salon-ledger">
            <div class="cl-salon-ledger-item"><span class="cl-salon-ledger-val">100</span><span class="cl-salon-ledger-lbl">${esc(v('salon.ledgerGames','Original Games','原创游戏'))}</span></div>
            <div class="cl-salon-ledger-item"><span class="cl-salon-ledger-val">${state.dailyTodaySlugs.length}/${DAILY_GAMES.length || 8}</span><span class="cl-salon-ledger-lbl">${esc(v('salon.ledgerDaily','Free Daily Puzzles','免费每日题'))}</span></div>
            <div class="cl-salon-ledger-item"><span class="cl-salon-ledger-val">11</span><span class="cl-salon-ledger-lbl">${esc(v('salon.ledgerWorlds','Tactile Worlds','独立质感舞台'))}</span></div>
          </div>
        </div>
        <div class="cl-mini-tabletop">
          <div class="cl-mini-top">
            <span class="cl-mini-live-pill"><span class="cl-live-dot" aria-hidden="true"></span><span>${esc(v('salon.liveBadge','LIVE PREVIEW','实机试玩'))}</span></span>
            <div class="cl-mini-tabs" role="tablist">
              <button type="button" class="cl-mini-tab ${ui.miniTab==='dial'?'is-active':''}" data-mini-tab="dial" role="tab" aria-selected="${ui.miniTab==='dial'?'true':'false'}">${esc(v('salon.demoDial','Mind Dial','心电拨盘'))}</button>
              <button type="button" class="cl-mini-tab ${ui.miniTab==='mole'?'is-active':''}" data-mini-tab="mole" role="tab" aria-selected="${ui.miniTab==='mole'?'true':'false'}">${esc(v('salon.demoMole','Word Mole','词海卧底'))}</button>
              <button type="button" class="cl-mini-tab ${ui.miniTab==='groups'?'is-active':''}" data-mini-tab="groups" role="tab" aria-selected="${ui.miniTab==='groups'?'true':'false'}">${esc(v('salon.demoGroups','Daily Groups','每日四组'))}</button>
            </div>
            <button type="button" class="cl-mini-open-link" id="miniOpenFull" data-slug="${activeSlug}">${esc(v('salon.openFull','Open Full Stage','进入完整舞台'))} →</button>
          </div>
          <div class="cl-mini-felt" id="miniFelt"></div>
        </div>
      </section>
    `;
    const concBtn = mount.querySelector('[data-open-concierge]');
    if (concBtn) concBtn.onclick = () => {
      safeSFX.tap();
      const wiz = document.getElementById('quickGameWizard');
      if (wiz) {
        wiz.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
        const firstStepBtn = wiz.querySelector('[data-qs-size]');
        if (firstStepBtn) firstStepBtn.focus({ preventScroll: true });
      } else {
        openOverlay({ type: 'concierge' });
      }
    };
    document.getElementById('salonJoinBtn').onclick = () => { safeSFX.tap(); switchTab('room'); };
    mount.querySelectorAll('[data-mini-tab]').forEach(btn => {
      btn.onclick = () => {
        ui.miniTab = btn.dataset.miniTab;
        safeSFX.tap();
        renderCinemaHero();
      };
    });
    document.getElementById('miniOpenFull').onclick = () => {
      const g = GAMES.find(x => x.slug === activeSlug) || GAMES[0];
      if (g) { safeSFX.press(); launchGame(g, state.playMode === 'bots'); }
    };
    const heroSec = document.getElementById('salonHero');
    if (heroSec && !reducedMotion) {
      heroSec.addEventListener('pointermove', e => {
        const bg = mount.querySelector('.cl-hero-backdrop-art img');
        if (!bg) return;
        const r = heroSec.getBoundingClientRect();
        const px = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * -14;
        const py = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * -10;
        bg.style.transform = `scale(1.05) translate(${px.toFixed(1)}px, ${py.toFixed(1)}px)`;
      });
    }
    renderMiniTabletopBody(document.getElementById('miniFelt'));
  }

  function tileHtml(g, extraClass, showPlayPill) {
    const th = gameTheme(g);
    const liveSynced = isLiveSyncedSlug(g.slug);
    return `
      <button type="button" class="cl-game-card cl-tile cl-tilt-card ${extraClass || ''}" data-slug="${esc(g.slug)}" data-engine="${esc(g.engine)}" data-icon="${esc(iconKeyOf(g))}" style="--accent:${th.accent};--accent-soft:${th.soft};--accent-card:${th.card};--accent-card-hi:${th.cardHi};">
        <div class="cl-tile-art">${cardArt(g)}${showPlayPill ? `<span class="cl-bento-play-pill">${esc(t('Play','开玩'))}</span>` : ''}</div>
        <div class="cl-tile-meta">
          <div class="cl-tile-title">${esc(gameTitle(g))}</div>
          <div class="cl-tile-cue">${esc(cueText(g))}</div>
          <div class="cl-tile-players" style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;"><span>${esc(formatPlayers(g))}</span>${liveSynced ? `<span class="cl-live-sync-badge">${esc(g.engine === 'E09' ? t('DAILY','晨报') : v('v13.pillars.liveBadge','LIVE SYNC','实时联机'))}</span>` : ''}</div>
        </div>
      </button>
    `;
  }
  function bindTiles(container) {
    if (!container) return;
    container.querySelectorAll('[data-slug]').forEach(btn => {
      btn.addEventListener('pointerenter', () => {
        const g = GAMES.find(x => x.slug === btn.dataset.slug);
        if (g && window.CL_LOADER && typeof window.CL_LOADER.ensureForGame === 'function') {
          try { window.CL_LOADER.ensureForGame(g); } catch (_) { /* prefetch optional */ }
        }
      }, { passive: true });
      btn.addEventListener('click', () => { const g = GAMES.find(x => x.slug === btn.dataset.slug); if (g) { safeSFX.tap(); openOverlay({ type: 'preview', game: g }); } });
    });
  }

  function filterMatchesWho(g, who) {
    if (who === 'ALL') return true;
    if (who === '1') return g.minPlayers === 1;
    if (who === '2') return g.minPlayers <= 2 && g.maxPlayers >= 2;
    if (who === '3') return g.minPlayers <= 3 && g.maxPlayers >= 3;
    if (who === '4') return g.minPlayers <= 4 && g.maxPlayers >= 4;
    if (who === '5-6') return g.minPlayers <= 6 && g.maxPlayers >= 5;
    if (who === '7-8') return g.minPlayers <= 8 && g.maxPlayers >= 7;
    if (who === '9+') return g.maxPlayers >= 9;
    return true;
  }
  function getCatalogGames() {
    const f = ui.filters, q = f.q.trim().toLowerCase(), moodObj = MOODS.find(m => m.id === f.mood);
    let rows = GAMES.filter(g => {
      if (!filterMatchesWho(g, f.who)) return false;
      if (f.eng !== 'ALL' && g.engine !== f.eng) return false;
      if (moodObj && !moodObj.match(g)) return false;
      if (q && !`${g.name} ${g.nameZh || ''} ${g.slug} ${g.tagline || ''} ${g.zhSummary || ''} ${cueText(g)} ${g.engine}`.toLowerCase().includes(q)) return false;
      return true;
    });
    if (f.sort === 'alpha') rows = rows.slice().sort((a, b) => a.name.localeCompare(b.name));
    else if (f.sort === 'quick') rows = rows.slice().sort((a, b) => (a.minPlayers - b.minPlayers) || a.name.localeCompare(b.name));
    else {
      const rank = g => (isLiveSyncedSlug(g.slug) ? 0 : PILLAR_ENGINES.has(g.engine) ? 1 : g.batch === 'P0' ? 2 : 3);
      rows = rows.slice().sort((a, b) => (rank(a) - rank(b)) || ((a.batch === 'P0' ? 0 : 1) - (b.batch === 'P0' ? 0 : 1)));
    }
    return rows;
  }
  const isHubFiltered = () => Boolean(ui.filters.q.trim() || ui.filters.who !== 'ALL' || ui.filters.eng !== 'ALL' || ui.filters.mood !== 'ALL');

  function rankActCandidate(g) {
    return (isLiveSyncedSlug(g.slug) ? 0 : 2) + (PILLAR_ENGINES.has(g.engine) ? 0 : 2) + (g.batch === 'P0' ? 0 : 1);
  }
  function buildPlaylist(prefs) {
    let pool = GAMES.slice();
    if (prefs.size === '2') pool = pool.filter(g => g.minPlayers <= 2 && g.maxPlayers >= 2);
    else if (prefs.size === '3-4') pool = pool.filter(g => g.minPlayers <= 4 && g.maxPlayers >= 3);
    else pool = pool.filter(g => g.maxPlayers >= 5);
    if (prefs.setting === 'phone') { const pp = pool.filter(g => Array.isArray(g.modes) && g.modes.includes('pass_and_play')); if (pp.length >= 3) pool = pp; }
    const byEng = engs => pool.filter(g => engs.includes(g.engine)).sort((a, b) => rankActCandidate(a) - rankActCandidate(b));
    const sets = prefs.vibe === 'laughs' ? [byEng(['E01','E04']), byEng(['E02']), byEng(['E04','E06'])]
      : prefs.vibe === 'deduction' ? [byEng(['E06','E04']), byEng(['E01']), byEng(['E02','E09'])]
      : prefs.vibe === 'chill' ? [byEng(['E09','E06']), byEng(['E04','E02']), byEng(['E06','E01'])]
      : [byEng(['E01','E04']), byEng(['E02','E06']), byEng(['E04','E09'])];
    const usedIcons = new Set(), usedSlugs = new Set();
    return sets.map(arr => {
      const filtered = arr.filter(g => !usedSlugs.has(g.slug) && !usedIcons.has(iconKeyOf(g)));
      const choice = filtered[0] || GAMES.find(g => !usedSlugs.has(g.slug) && isLiveSyncedSlug(g.slug)) || GAMES.find(g => !usedSlugs.has(g.slug)) || GAMES[0];
      usedSlugs.add(choice.slug); usedIcons.add(iconKeyOf(choice));
      return choice;
    });
  }

  function startMidnightClock() {
    clearInterval(ui.dailyClockTimer);
    ui.dailyClockTimer = setInterval(() => {
      if (ui.currentGame || (ui.activeTab !== 'daily' && ui.activeTab !== 'games')) return;
      const val = midnightCountdown();
      document.querySelectorAll('[data-midnight-clock]').forEach(node => { node.textContent = val; });
    }, 1000);
  }
  function fmtAmpHtml(text) {
    return esc(text).replace(/&amp;/g, '<span class="cl-amp">&amp;</span>');
  }

  function buildConcierge3Act(prefs) {
    const p = prefs || ui.conciergeBar;
    let pool = GAMES.slice();
    if (p.crew === '1') pool = pool.filter(g => g.minPlayers === 1);
    else if (p.crew === '2') pool = pool.filter(g => g.minPlayers <= 2 && g.maxPlayers >= 2);
    else if (p.crew === '3-5') pool = pool.filter(g => g.minPlayers <= 5 && g.maxPlayers >= 3);
    else pool = pool.filter(g => g.maxPlayers >= 6);
    if (pool.length < 3) pool = GAMES.slice();
    const byEng = engs => pool.filter(g => engs.includes(g.engine)).sort((a, b) => rankActCandidate(a) - rankActCandidate(b));
    const acts = p.vibe === 'icebreaker' ? [byEng(['E09','E06']), byEng(['E02','E01']), byEng(['E04'])]
      : p.vibe === 'brainy' ? [byEng(['E06','E09']), byEng(['E04']), byEng(['E01','E02'])]
      : p.vibe === 'chill' ? [byEng(['E09']), byEng(['E04','E06']), byEng(['E01','E02'])]
      : [byEng(['E01','E06']), byEng(['E02']), byEng(['E04'])];
    const used = new Set(), usedIcons = new Set();
    return acts.map(arr => {
      const cands = arr.filter(g => !used.has(g.slug) && !usedIcons.has(iconKeyOf(g)));
      const pickG = cands[0] || pool.find(g => !used.has(g.slug) && isLiveSyncedSlug(g.slug)) || pool.find(g => !used.has(g.slug)) || GAMES[0];
      used.add(pickG.slug); usedIcons.add(iconKeyOf(pickG));
      return pickG;
    });
  }

  function histogramHtml(slugOpt) {
    const pp = getPassport();
    const histMap = pp.speedHistograms || {};
    let buckets = [0, 0, 0, 0, 0];
    if (slugOpt && Array.isArray(histMap[slugOpt])) {
      buckets = histMap[slugOpt].slice(0, 5);
    } else {
      Object.values(histMap).forEach(arr => {
        if (Array.isArray(arr)) arr.forEach((n, i) => { if (i < 5) buckets[i] += (Number(n) || 0); });
      });
    }
    const maxV = Math.max(1, ...buckets);
    const labels = ['<30s', '30-60s', '1-2m', '2-4m', '4m+'];
    return `
      <div class="cl-histogram" role="img" aria-label="${esc(t('Solve speed distribution','解题速度分布'))}">
        ${buckets.map((n, i) => `<div class="cl-hist-col"><span class="cl-hist-val">${n}</span><div class="cl-hist-bar" style="height:${Math.max(8, Math.round((n / maxV) * 48))}px;opacity:${n > 0 ? 1 : 0.22};"></div><span class="cl-hist-lbl">${labels[i]}</span></div>`).join('')}
      </div>
    `;
  }

  function renderLobby() {
    const lobby = document.getElementById('lobbyView'); if (!lobby) return;
    let lobbyBody = document.getElementById('lobbyBody');
    if (!lobbyBody) {
      // Keep the Worker’s real links outside the catalog that filters redraw.
      const links = lobby.querySelector('.cl-game-index .cl-lobby-links');
      lobby.innerHTML = '<section id="clCinemaHeroMount" class="cl-cinema-hero-mount"></section><div id="lobbyBody"></div>';
      if (links) lobby.append(links);
      lobbyBody = document.getElementById('lobbyBody');
    }
    const f = ui.filters;
    const appShell = document.getElementById('clApp');
    if (appShell) { appShell.classList.toggle('has-cinema', !ui.currentGame && ui.activeTab === 'games'); appShell.classList.remove('sub-page'); }

    const usedSlugs = new Set();
    const headliners = pickUniqueShelf(HEADLINER_SLUGS.map(s => GAMES.find(g => g.slug === s)).filter(Boolean), 5, usedSlugs);
    const featHead = headliners[0], quadHeads = headliners.slice(1, 5);
    const recentGames = state.recent.map(s => GAMES.find(g => g.slug === s)).filter(Boolean);
    const filtered = isHubFiltered(), catalogRows = getCatalogGames();
    const whoOptions = [['ALL', t('All','全部')], ['1',t('Solo','单人')], ['2','2'], ['3','3'], ['4','4'], ['5-6','5–6'], ['7-8','7–8'], ['9+','9+']];
    const typeItems = ['ALL','E01','E02','E03','E04','E05','E06','E07','E08','E09','E10'];
    const sortItems = [['popular',t('Popular','热门')], ['alpha',t('A–Z','名称')], ['quick',t('Smallest group','人数少优先')]];

    // Daily broadsheet metrics
    const solvedCount = state.dailyTodaySlugs.length;
    const dailyTotal = DAILY_GAMES.length || 8;
    const circ = 2 * Math.PI * 36;
    const offset = circ * (1 - solvedCount / dailyTotal);
    const curDayKey = todayWeekKey();
    const wkLabels = state.lang === 'zh' ? ['一','二','三','四','五','六','日'] : ['M','T','W','T','F','S','S'];
    const firstUnsolved = DAILY_GAMES.find(g => !state.dailyTodaySlugs.includes(g.slug)) || DAILY_GAMES[0];

    const iconForPostcard = g => (window.CL_ICON_MAP && window.CL_ICON_MAP[iconKeyOf(g)]) || '';
    const usedPostcardIcons = new Set();
    const pickThreeIcons = m => {
      const out = [];
      for (const g of GAMES.filter(m.match)) {
        const k = iconKeyOf(g);
        if (usedPostcardIcons.has(k)) continue;
        const src = iconForPostcard(g);
        if (!src) continue;
        usedPostcardIcons.add(k); out.push({ src, name: gameTitle(g) });
        if (out.length >= 3) break;
      }
      if (out.length < 3) {
        const localSeen = new Set(out.map(x => x.src));
        for (const g of GAMES.filter(m.match)) {
          const src = iconForPostcard(g);
          if (!src || localSeen.has(src)) continue;
          localSeen.add(src); out.push({ src, name: gameTitle(g) });
          if (out.length >= 3) break;
        }
      }
      return out;
    };

    const quadEditionHtml = (g, idx) => {
      const th = gameTheme(g);
      const stripe = EDITION_STRIPES[g.slug] || '#C89B42';
      const num = `NO. 0${idx + 2}`;
      const liveSynced = isLiveSyncedSlug(g.slug);
      return `
        <button type="button" class="cl-game-card cl-tile cl-tilt-card" data-slug="${esc(g.slug)}" data-engine="${esc(g.engine)}" data-icon="${esc(iconKeyOf(g))}" style="--accent:${th.accent};--accent-soft:${th.soft};--accent-card:${th.card};--accent-card-hi:${th.cardHi};">
          <span class="cl-edition-stripe" style="background:${stripe};" aria-hidden="true"></span>
          <span class="cl-edition-num">${num}</span>
          <div class="cl-tile-art">${cardArt(g)}<span class="cl-bento-play-pill">${esc(t('Play →','开玩 →'))}</span></div>
          <div class="cl-tile-meta">
            <div class="cl-tile-title">${esc(gameTitle(g))}</div>
            <div class="cl-tile-cue">${esc(cueText(g))}</div>
            <div class="cl-tile-players" style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;"><span>${esc(formatPlayers(g))}</span>${liveSynced ? `<span class="cl-live-sync-badge">${esc(g.engine === 'E09' ? t('DAILY','晨报') : v('v13.pillars.liveBadge','LIVE SYNC','实时联机'))}</span>` : ''}</div>
          </div>
        </button>
      `;
    };

    const hasHostPassPreview = Boolean(V10() && typeof V10().isHostPassPreview === 'function' && V10().isHostPassPreview());
    const weekendOwned = Boolean(V10() && typeof V10().weekendActive === 'function' && V10().weekendActive());
    const lastPlayedGame = recentGames[0] || null;
    const showWelcomeBack = !filtered && (recentGames.length > 0 || solvedCount > 0);
    const qsApi = QS();
    const qsSizes = (qsApi && qsApi.SIZE_OPTIONS) || [
      { id: '2-4', labelEn: '2–4', labelZh: '2–4 人', subEn: 'Small table', subZh: '小桌聚会' },
      { id: '5-8', labelEn: '5–8', labelZh: '5–8 人', subEn: 'Living room', subZh: '客厅标准局' },
      { id: '9+', labelEn: '9+', labelZh: '9 人+', subEn: 'Big crowd', subZh: '大聚会全场' }
    ];
    const qsVibes = (qsApi && qsApi.VIBE_OPTIONS) || [
      { id: 'laughs', labelEn: 'Quick Laughs', labelZh: '爆笑暖场', hintEn: 'Fast prompts & votes', hintZh: '快节奏造梗与投票' },
      { id: 'words', labelEn: 'Word Challenge', labelZh: '词汇挑战', hintEn: 'Clever word clues', hintZh: '精妙词网与抢词' },
      { id: 'bluffing', labelEn: 'Bluffing', labelZh: '卧底欺诈', hintEn: 'Secret cards & reads', hintZh: '暗牌卧底与公投' }
    ];
    const qsCrowd = ui.quickstart.size === '9+';
    const qsTotal = ui.quickstart.total;
    const qsTier = qsCrowd ? qsApi?.getCrowdTier?.(qsTotal) : null;
    const qsRoomLimit = qsApi?.ROOM_LIMITS?.[qsTier];
    const qsPicks = qsCrowd && !qsRoomLimit ? [] :
      (qsApi?.pickRecommendedGames?.(GAMES, ui.quickstart.size, ui.quickstart.vibe, qsTotal) || []);
    const qsLive = getLiveStatus();
    const qsGuest = qsLive.connected && qsLive.role !== 'host';
    const qsNeedsPass = qsTier === 'pass' && !weekendOwned;
    const qsShowPass = !qsGuest && (!qsCrowd || (qsNeedsPass && qsPicks.length > 0));
    const passInfo = (qsApi && qsApi.WEEKEND_PASS_SUMMARY) || {
      priceLabel: '$4.99',
      freeHeadlineEn: '100% free core party play & daily puzzles',
      freeHeadlineZh: '全部 100 款核心聚会游戏与每日谜题 100% 免费',
      freeDetailEn: 'All 100 games, 8 daily puzzles, and live rooms up to 16 players stay free — no paywall to host.',
      freeDetailZh: '100 款游戏、8 道每日谜题与 16 人以内实时房间永久免费，绝不设付费墙阻断开局。',
      passHeadlineEn: 'Optional Weekend Party Pass · $4.99 / 72h',
      passHeadlineZh: '可选周末派对通行证 · $4.99 / 72 小时',
      passPerksEn: ['Ad-free lobby & living-room TV party stage', 'Seasonal prompt packs & custom Gazette host crest', 'Up to 32 active players in a new live room'],
      passPerksZh: ['大厅与客厅 TV 投屏无广告派对模式', '解锁四季扩展题库与号外专属主理人印章', '新建实时房间扩容至最多 32 位活跃玩家']
    };
    const qsBoundaryNote = qsPicks.length && qsApi?.getBoundaryNote?.(ui.quickstart.size, ui.quickstart.vibe);
    const qsActiveSizeObj = qsCrowd ? { labelEn: String(qsTotal), labelZh: `${qsTotal} 人` }
      : qsSizes.find(s => s.id === ui.quickstart.size) || qsSizes[0];
    const qsActiveVibeObj = qsPicks.some(p => p.isAlternative)
      ? { labelEn: 'Mixed games', labelZh: '多种玩法' }
      : qsVibes.find(vb => vb.id === ui.quickstart.vibe) || qsVibes[0];
    const qsGuidance = {
      free: t('9–16 people (incl. host) — Free room', '9–16 人（含主持人）— 免费房间'),
      pass: t('17–32 people (incl. host) — Supported games + Weekend Pass', '17–32 人（含主持人）— 支持该人数的游戏 + 周末通行证'),
      split: t('33+ people — Split into 2 free rooms and take turns. To play at once, use 3 or more free rooms (16 per room, including each host).', '33 人及以上 — 分成 2 个免费房轮流玩。同时玩需至少 3 个免费房，每房含主持人最多 16 人。')
    };

    lobbyBody.innerHTML = `
      ${showWelcomeBack ? `
        <div class="cl-welcome-back-bar" data-band="welcome" role="status">
          <div class="cl-wb-left">
            <span aria-hidden="true">✦</span>
            <span>${esc(t(`Welcome back, ${state.profileName}`, `欢迎回来，${state.profileName}`))}</span>
            <span class="cl-wb-pill">${esc(t(`Daily ${solvedCount}/${dailyTotal}`, `今日 ${solvedCount}/${dailyTotal}`))}</span>
          </div>
          ${lastPlayedGame ? `<button type="button" class="cl-btn cl-btn-gold cl-btn-sm" id="btnWbResume">${esc(t(`Resume ${lastPlayedGame.name} ›`, `继续 ${gameTitle(lastPlayedGame)} ›`))}</button>` : ''}
        </div>
      ` : ''}

      ${!filtered ? `
        <section class="cl-concierge-bar cl-maitre-console cl-quickstart-console" id="quickGameWizard" data-band="concierge" aria-labelledby="qsHeading">
          <div class="cl-qs-header">
            <div class="cl-qs-heading-wrap">
              <span class="cl-band-kicker">${esc(t('2-Step Party Picker · Ready in Seconds','2 步快速选局 · 几秒开房'))}</span>
              <h2 class="cl-qs-title" id="qsHeading">${esc(t('Match your crowd and open a room in one tap','选好人数与氛围，瞬间锁定最佳派对游戏并一键开房'))}</h2>
            </div>
            <div class="cl-qs-header-actions">
              <span class="cl-qs-free-pill">${esc(t('100% Free Core Play · No Sign-In','核心游戏 100% 免费 · 免登录开玩'))}</span>
              ${qsPicks.length === 3 && !qsNeedsPass ? `<button type="button" class="cl-qs-mix-btn" id="concBarStartBtn">${esc(t('Deal 3-Game Mixtape','三连局排片'))}</button>` : ''}
            </div>
          </div>

          <div class="cl-qs-steps">
            <div class="cl-qs-step">
              <div class="cl-qs-step-label"><span class="cl-qs-step-num" aria-hidden="true">1</span><span>${esc(t('Group size','选择人数'))}</span></div>
              <div class="cl-qs-seg" role="radiogroup" data-qs-group="size" aria-label="${esc(t('Step 1: Group size','第 1 步：选择人数'))}">
                ${qsSizes.map(sz => {
                  const active = ui.quickstart.size === sz.id;
                  return `<button type="button" class="cl-qs-choice ${active ? 'is-active' : ''}" role="radio" aria-checked="${active ? 'true' : 'false'}" tabindex="${active ? '0' : '-1'}" data-qs-size="${esc(sz.id)}"><strong>${esc(t(sz.labelEn, sz.labelZh))}</strong><small>${esc(t(sz.subEn, sz.subZh))}</small></button>`;
                }).join('')}
              </div>
              ${qsCrowd ? `
                <label class="cl-qs-step-label" for="qsTotal">${esc(t('Total people, including the host','总人数（含主持人）'))}</label>
                <select class="cl-input" id="qsTotal" name="qsTotal" aria-describedby="qsCapacity">
                  <option value="">${esc(t('Choose a headcount…','请选择人数…'))}</option>
                  ${Array.from({ length: 25 }, (_, i) => i + 9).map(n => `<option value="${n}"${qsTotal === n ? ' selected' : ''}>${n === 33 ? '33+' : n}</option>`).join('')}
                </select>` : ''}
            </div>

            <div class="cl-qs-step">
              <div class="cl-qs-step-label"><span class="cl-qs-step-num" aria-hidden="true">2</span><span>${esc(t('Room vibe','选择氛围'))}</span></div>
              <div class="cl-qs-seg" role="radiogroup" data-qs-group="vibe" aria-label="${esc(t('Step 2: Room vibe','第 2 步：选择氛围'))}">
                ${qsVibes.map(vb => {
                  const active = ui.quickstart.vibe === vb.id;
                  return `<button type="button" class="cl-qs-choice ${active ? 'is-active' : ''}" role="radio" aria-checked="${active ? 'true' : 'false'}" tabindex="${active ? '0' : '-1'}" data-qs-vibe="${esc(vb.id)}"><strong>${esc(t(vb.labelEn, vb.labelZh))}</strong><small>${esc(t(vb.hintEn, vb.hintZh))}</small></button>`;
                }).join('')}
              </div>
            </div>
          </div>

          ${qsCrowd ? `<div class="cl-qs-boundary-note" id="qsCapacity" role="status">
            ${qsTier ? esc(qsGuidance[qsTier]) : Object.values(qsGuidance).map(esc).join('<br>')}
            ${qsTier === 'pass' ? `<br>${esc(t('Only the host needs a pass for a new room. Guests join free. You can also split into 2 free rooms.', '仅主持人新建大房需要通行证。其他玩家免费加入，也可分成 2 个免费房。'))}` : ''}
            ${qsTier && qsTier !== 'split' && !qsPicks.length ? `<br>${esc(t('No live game fits everyone. Try smaller groups.', '暂无适合全员的实时游戏，请分成小组。'))}` : ''}
          </div>` : ''}

          ${qsPicks.length ? `
          <div class="cl-qs-results-head" aria-live="polite">
            <span class="cl-qs-results-summary">${esc(t(`Top ${qsPicks.length} picks for ${qsActiveSizeObj.labelEn} players · ${qsActiveVibeObj.labelEn}`, `最适配 ${qsActiveSizeObj.labelZh} · ${qsActiveVibeObj.labelZh} 的 ${qsPicks.length} 款推荐`))}</span>
            ${!qsNeedsPass ? `<span class="cl-qs-results-hint">${esc(t('All picks include live multi-device sync — tap Host Room to open a room code & QR','以下推荐全部支持多端实时同步，点击“一键开房”即刻生成房号与二维码'))}</span>` : ''}
          </div>
          ${qsBoundaryNote ? `<div class="cl-qs-boundary-note" role="note">${esc(t(qsBoundaryNote.en, qsBoundaryNote.zh))}</div>` : ''}

          <div class="cl-qs-picks ${ui.quickstart.pulse ? 'is-refreshed' : ''}" id="qsPicksGrid">
            ${qsPicks.map((item, idx) => {
              const g = item.game;
              const liveSynced = isLiveSyncedSlug(g.slug);
              const fitLabel = t(item.fitNoteEn || '', item.fitNoteZh || '');
              const playerLabel = qsRoomLimit && g.maxPlayers > qsRoomLimit
                ? t(`${g.minPlayers}–${qsRoomLimit} players`, `${g.minPlayers}–${qsRoomLimit} 人`)
                : formatPlayers(g);
              return `
                <article class="cl-qs-card ${item.isTopPick ? 'is-top-match' : ''}" data-qs-card="${esc(g.slug)}">
                  <div class="cl-qs-card-top">
                    <button type="button" class="cl-qs-card-ico" data-slug="${esc(g.slug)}" aria-label="${esc(t(`Preview ${g.name}`,`预览 ${gameTitle(g)}`))}">
                      <img src="${iconForPostcard(g)}" alt="" loading="lazy">
                    </button>
                    <div class="cl-qs-card-head">
                      <div class="cl-qs-badges">
                        ${item.isTopPick ? `<span class="cl-qs-match-badge">✦ ${esc(t('Top Match','首选推荐'))}</span>` : `<span class="cl-qs-rank-badge">#${idx + 1}</span>`}
                        ${liveSynced ? `<span class="cl-live-sync-badge">${esc(t('LIVE SYNC','实时联机'))}</span>` : ''}
                      </div>
                      <h3 class="cl-qs-card-title">${esc(gameTitle(g))}</h3>
                      <div class="cl-qs-card-meta">${esc(playerLabel)} · ${esc(formatDuration(g))}${fitLabel ? ` <span class="cl-qs-fit-pill">${esc(fitLabel)}</span>` : ''}</div>
                    </div>
                  </div>
                  <p class="cl-qs-card-why">${esc(t(item.whyEn, item.whyZh))}</p>
                  <div class="cl-qs-card-actions">
                    ${!qsNeedsPass ? `<button type="button" class="cl-qs-host-btn" data-qs-host="${esc(g.slug)}">${esc(t('Host Room','一键开房'))}</button>` : ''}
                    <button type="button" class="cl-qs-play-btn" data-qs-play="${esc(g.slug)}">${esc(t('Play Now','直接开玩'))}</button>
                  </div>
                </article>
              `;
            }).join('')}
          </div>

          ` : ''}
          ${qsShowPass ? `<div class="cl-qs-pass-note">
            <div class="cl-qs-pass-copy">
              <strong>${esc(t(passInfo.freeHeadlineEn, passInfo.freeHeadlineZh))}</strong>
              <span>${qsCrowd
                ? esc(t('A Weekend Pass lets you host up to 32 people, including you, in a new room. Each game still has its own limit.', '周末通行证可新建含主持人最多 32 人的房间。各款游戏仍有各自的人数上限。'))
                : esc(t('Optional $4.99 72h Weekend Pass unlocks seasonal prompt packs, ad-free TV party mode & 32-player rooms — one-time, never required to play.', '可选 $4.99 72 小时周末票解锁四季扩展题包、无广告派对投屏与 32 人大房——单次付费，不设门槛。'))
              }</span>
            </div>
            <button type="button" class="cl-qs-pass-cta" id="btnQsWeekendPass">
              ${weekendOwned
                ? esc(t('Weekend Pass Active (72h)','周末通行证已生效'))
                : esc(t('Weekend Pass · $4.99 / 72h','周末通行证 · $4.99 / 72h'))}
            </button>
          </div>` : ''}
        </section>
      ` : ''}

      <div class="cl-discovery-bar">
        <div class="cl-discovery-top">
          <div class="cl-seg-track" role="group" aria-label="${esc(t('Who is playing','参与人数'))}">
            ${whoOptions.map(([val, lbl]) => `<button type="button" class="cl-seg-btn ${f.who === val ? 'is-active' : ''}" data-who="${val}">${esc(lbl)}</button>`).join('')}
          </div>
          <div class="cl-disc-right">
            <div class="cl-search-wrap"><span class="cl-search-ico">${icon('search')}</span><input class="cl-input" id="searchInput" type="search" value="${esc(f.q)}" placeholder="${esc(t('Search 100 games…','搜索 100 款游戏…'))}"></div>
            <div class="cl-dropdown" data-dd="type">
              <button type="button" class="cl-dropdown-trigger" id="ddTypeBtn" aria-expanded="${ui.openDropdown==='type'?'true':'false'}"><span>${esc(f.eng==='ALL'?t('Type: All','类型：全部'):((ART.ENGINE_META&&ART.ENGINE_META[f.eng])?(state.lang==='zh'?ART.ENGINE_META[f.eng].shortZh:ART.ENGINE_META[f.eng].shortEn):f.eng))}</span><span class="cl-icon-s" style="width:14px;height:14px;">${icon('chevronDown','▾')}</span></button>
              ${ui.openDropdown==='type'?`<div class="cl-dropdown-menu" role="menu">${typeItems.map(id=>{const m=ART.ENGINE_META&&ART.ENGINE_META[id];const lbl=id==='ALL'?t('All types','全部类型'):(m?(state.lang==='zh'?m.shortZh:m.shortEn):id);return `<button type="button" class="cl-dropdown-item ${f.eng===id?'is-active':''}" data-type-val="${id}"><span>${esc(lbl)}</span>${f.eng===id?'<span>✓</span>':''}</button>`;}).join('')}</div>`:''}
            </div>
            <div class="cl-dropdown" data-dd="sort">
              <button type="button" class="cl-dropdown-trigger" id="ddSortBtn" aria-expanded="${ui.openDropdown==='sort'?'true':'false'}"><span>${esc(f.sort==='alpha'?t('Sort: A–Z','排序：名称'):f.sort==='quick'?t('Sort: Smallest','排序：人数少'):t('Sort: Popular','排序：热门'))}</span><span class="cl-icon-s" style="width:14px;height:14px;">${icon('chevronDown','▾')}</span></button>
              ${ui.openDropdown==='sort'?`<div class="cl-dropdown-menu" role="menu">${sortItems.map(([val,lbl])=>`<button type="button" class="cl-dropdown-item ${f.sort===val?'is-active':''}" data-sort-val="${val}"><span>${esc(lbl)}</span>${f.sort===val?'<span>✓</span>':''}</button>`).join('')}</div>`:''}
            </div>
            <button type="button" class="cl-chrome-btn" id="btnRandom" title="${esc(t('Random game','随机游戏'))}" aria-label="${esc(t('Random game','随机游戏'))}"><span class="cl-icon-s">${icon('dice')}</span></button>
          </div>
        </div>
        ${recentGames.length ? `
          <div class="cl-recent-strip" aria-label="${esc(t('Jump back in','继续上次'))}">
            <span class="cl-recent-label">${esc(t('Jump back in:','继续上次：'))}</span>
            ${recentGames.map(g => `<button type="button" class="cl-recent-chip" data-recent-slug="${esc(g.slug)}"><span class="cl-recent-thumb"><img src="${iconForPostcard(g)}" alt="" loading="lazy"></span><span>${esc(gameTitle(g))}</span></button>`).join('')}
          </div>
        ` : ''}
      </div>

      ${!filtered ? `

        <section class="cl-pillars-band" data-band="pillars" aria-label="${esc(v('v13.pillars.title','Five Pillars of Game Night','聚会五大支柱'))}">
          <div class="cl-band-head">
            <div class="cl-band-head-copy">
              <span class="cl-band-kicker">${esc(v('v13.pillars.kicker','00 · Live Multi-Device Flagships','00 · 多端实时五大支柱'))}</span>
              <h2 class="cl-band-title">${esc(v('v13.pillars.title','Five Pillars of Game Night','聚会五大支柱'))}</h2>
            </div>
          </div>
          <div class="cl-pillars-grid">
            ${FIVE_PILLARS.map(pl => {
              const cnt = GAMES.filter(g => g.engine === pl.engine).length;
              return `
                <article class="cl-pillar-card" style="--pillar-accent:${pl.accent};">
                  <span class="cl-pillar-stripe" style="background:${pl.accent};" aria-hidden="true"></span>
                  <div class="cl-pillar-top" style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                    <span class="cl-pillar-kicker">${esc(t(pl.kickerEn, pl.kickerZh))}</span>
                    <span class="cl-live-sync-badge">${esc(t(pl.badgeEn, pl.badgeZh))}</span>
                  </div>
                  <h3 class="cl-pillar-title">${esc(t(pl.titleEn, pl.titleZh))}</h3>
                  <p class="cl-pillar-sub">${esc(t(pl.subEn, pl.subZh))}</p>
                  <div class="cl-pillar-chips">
                    ${pl.chips.map(ch => `<button type="button" class="cl-pillar-chip" data-pillar-launch="${esc(ch.slug)}">${esc(t(ch.labelEn, ch.labelZh))}</button>`).join('')}
                  </div>
                  <button type="button" class="cl-pillar-cta" data-pillar-filter="${esc(pl.engine)}">${esc(t(`${pl.ctaEn} (${cnt})`, `${pl.ctaZh} (${cnt})`))} →</button>
                </article>
              `;
            }).join('')}
          </div>
        </section>

        <section class="cl-how-it-works-strip" data-band="how-it-works" aria-label="${esc(t('How CouchLobby Works','三步开玩指南'))}">
          <div class="cl-hiw-grid">
            <div class="cl-hiw-step"><span class="cl-hiw-num">1</span><div><strong>${esc(v('v14.hiw.step1Title','Open on TV or Phone','打开电视或手机'))}</strong><small>${esc(v('v14.hiw.step1Sub','No downloads, no accounts, instant browser play.','零下载、免注册，打开浏览器即刻开玩。'))}</small></div></div>
            <div class="cl-hiw-step"><span class="cl-hiw-num">2</span><div><strong>${esc(v('v14.hiw.step2Title','Scan 4-Letter Code','扫码四位房号'))}</strong><small>${esc(v('v14.hiw.step2Sub','Friends join in 2 seconds from any smartphone.','好友用任意手机两秒扫码入座。'))}</small></div></div>
            <div class="cl-hiw-step"><span class="cl-hiw-num">3</span><div><strong>${esc(v('v14.hiw.step3Title','Phones Become Secret Controllers','手机变身私密手柄'))}</strong><small>${esc(v('v14.hiw.step3Sub','Private roles, buzzers & live TV reveal drama.','私密身份、抢答键与大屏揭晓联动。'))}</small></div></div>
          </div>
          ${qsTier !== 'split' && !qsGuest ? `<div class="cl-pass-spotlight" aria-label="${esc(t('Free Core Play and Optional Weekend Party Pass','免费核心玩法与可选周末通行证'))}">
            <div class="cl-pass-col is-free">
              <span class="cl-pass-tag">${esc(t('ALWAYS FREE','永久免费'))}</span>
              <strong>${esc(t(passInfo.freeHeadlineEn, passInfo.freeHeadlineZh))}</strong>
              <p>${esc(t(passInfo.freeDetailEn, passInfo.freeDetailZh))}</p>
              <ul class="cl-pass-perks is-free-list">
                <li>${esc(t('All 100 original browser party games','全部 100 款原创浏览器聚会游戏'))}</li>
                <li>${esc(t('All 8 daily puzzles & live multi-device sync','全部 8 道每日谜题与多端实时联机'))}</li>
                <li>${esc(t('Free rooms up to 16 active players — no paywall to host','免费房间最多 16 位活跃玩家，绝无强制付费墙'))}</li>
              </ul>
            </div>
            <div class="cl-pass-col is-weekend">
              <div class="cl-pass-wk-head">
                <span class="cl-pass-tag is-gold">${esc(t('OPTIONAL · NO AUTO-RENEWAL','可选升级 · 不自动续费'))}</span>
                <span class="cl-pass-price">${esc(passInfo.priceLabel)} <small>${esc(t('/ 72 hours','/ 72 小时'))}</small></span>
              </div>
              <strong>${esc(t('Weekend Party Pass','周末派对通行证'))}</strong>
              <ul class="cl-pass-perks">
                ${(state.lang === 'zh' ? passInfo.passPerksZh : passInfo.passPerksEn).map(pk => `<li>${esc(pk)}</li>`).join('')}
              </ul>
              <div class="cl-pass-actions">
                <button type="button" class="cl-chrome-btn cl-chrome-btn-pill cl-hiw-pass-btn" id="btnHowHostPass">👑 ${esc(weekendOwned ? t('Weekend Pass active','周末通行证已生效') : t('Host Pass · $4.99 / 72h','主持通行证 · $4.99 / 72h'))}</button>
                <a class="cl-pass-learn-link" href="/pricing">${esc(t('Compare details','查看完整说明'))}</a>
              </div>
            </div>
          </div>` : ''}
        </section>

        ${hasHostPassPreview ? '' : '<div class="cl-ad-slot" data-ad-slot="between-bands" aria-hidden="true"></div>'}

        <section class="cl-salon-band" data-shelf="headliners">
          <div class="cl-band-head">
            <div class="cl-band-head-copy">
              <span class="cl-band-kicker">${esc(v('salon.editionsKicker','01 · Collector Editions','01 · 本季精选典藏'))}</span>
              <h2 class="cl-band-title">${esc(v('salon.editionsTitle',"Tonight's Feature Editions",'今晚主打典藏'))}</h2>
            </div>
            <button type="button" class="cl-band-action" id="seeAllBtn">${esc(t('See all 100 →','查看全部 100 款 →'))}</button>
          </div>
          <div class="cl-headliner-bento">
            ${featHead ? (() => {
              const featBg = heroUri(`hero_${featHead.slug.replace(/-/g, '_')}`) || heroUri('hero_word_mole') || heroUri('hero_lounge');
              const ctaLabel = featHead.slug === 'word-mole' ? t('Open Case Desk','打开案卷台') : t(`Play ${featHead.name}`,`开玩 ${gameTitle(featHead)}`);
              return `<button type="button" class="cl-bento-feature cl-tilt-card" data-slug="${esc(featHead.slug)}" data-engine="${esc(featHead.engine)}" data-icon="${esc(iconKeyOf(featHead))}" style="--accent:${gameTheme(featHead).accent};--accent-card:${gameTheme(featHead).card};--accent-card-hi:${gameTheme(featHead).cardHi};">${featBg ? `<img class="cl-bento-feat-bg" src="${featBg}" alt="" loading="lazy" decoding="async">` : ''}<div class="cl-bento-feat-scrim" aria-hidden="true"></div><span class="cl-edition-num">NO. 01</span><div class="cl-bento-mini-ico">${cardArt(featHead)}</div><div class="cl-bento-feat-body"><div style="font-size:11.5px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#F4C35C;display:flex;align-items:center;gap:8px;flex-wrap:wrap;"><span>${esc(cueText(featHead))} · ${esc(formatPlayers(featHead))}</span>${isLiveSyncedSlug(featHead.slug)?`<span class="cl-live-sync-badge">${esc(featHead.engine==='E09'?t('DAILY CHRONICLE','晨报'):v('v13.pillars.liveBadge','LIVE SYNC','实时联机'))}</span>`:''}</div><h3>${esc(gameTitle(featHead))}</h3><p>${esc(state.lang==='zh'?featHead.zhSummary:featHead.tagline)}</p><span class="cl-bento-cta-pill cl-btn-gold cl-btn-3d">${esc(ctaLabel)}</span></div></button>`;
            })() : ''}
            <div class="cl-bento-quad">${quadHeads.map((g, i) => quadEditionHtml(g, i)).join('')}</div>
          </div>
        </section>

        <section class="cl-home-daily-band" data-band="daily">
          <div class="cl-home-daily-inner">
            <div class="cl-broadsheet-sidebar">
              <div class="cl-band-head-copy">
                <span class="cl-band-kicker">${esc(v('salon.dailyBandKicker','02 · Morning Edition','02 · 晨报每日专栏'))}</span>
                <h2 class="cl-band-title">${esc(v('salon.dailyBandTitle','Daily Ritual','每日解谜仪式'))}</h2>
              </div>
              <div class="cl-broadsheet-progress-row">
                <div class="cl-pavilion-ring">
                  <svg viewBox="0 0 88 88"><circle class="cl-ring-track" cx="44" cy="44" r="36" fill="none" stroke-width="7"/><circle class="cl-ring-arc" cx="44" cy="44" r="36" fill="none" stroke-width="7" stroke-linecap="round" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"/></svg>
                  <span style="position:absolute;font-family:var(--font-display,'Fraunces',Georgia,serif);font-size:20px;font-weight:800;font-variant-numeric:tabular-nums;">${solvedCount}/${dailyTotal}</span>
                </div>
                <div style="display:flex;flex-direction:column;gap:8px;">
                  <div class="cl-streak-week" aria-label="${esc(t('Weekly streak','本周连胜'))}">
                    ${WEEK_KEYS.map((wk, i) => {
                      const done = Boolean(state.dailyStreakDays && state.dailyStreakDays[wk]);
                      return `<span class="cl-streak-dot ${done?'is-done':''} ${wk===curDayKey?'is-today':''}" title="${wk.toUpperCase()}">${done?'✓':wkLabels[i]}</span>`;
                    }).join('')}
                  </div>
                  <span style="font-size:12px;color:var(--cl-muted);">${esc(t('Resets in ','距重置 '))}<strong data-midnight-clock style="color:var(--cl-ink);font-variant-numeric:tabular-nums;">${midnightCountdown()}</strong></span>
                </div>
              </div>
              <button type="button" class="cl-salon-cta-primary" id="bandGauntletBtn" style="width:100%;justify-content:center;">${esc(v('pavilion.gauntletCta',"Start Today's Gauntlet",'开启今日连闯'))}</button>
              <button type="button" class="cl-band-action" id="openDailyTabBtn" style="align-self:flex-start;">${esc(v('salon.openPavilion','Open Full Pavilion','打开完整仪式馆'))} →</button>
            </div>
            <div class="cl-broadsheet-grid">
              ${DAILY_GAMES.map(g => {
                const done = state.dailyTodaySlugs.includes(g.slug);
                const [tagEn, tagZh, , isEnWord] = DAILY_DIFFICULTY[g.slug] || ['Daily', '每日', '#C89B42', false];
                const pb = state.personalBests[g.slug];
                return `
                  <button type="button" class="cl-broadsheet-card ${done?'is-solved':''}" data-daily-launch="${esc(g.slug)}">
                    <div class="cl-broadsheet-top">
                      <span class="cl-broadsheet-ico">${cardArt(g)}</span>
                      ${done ? `<span class="cl-solved-seal">✦ ${esc(t('Solved','已解'))}</span>` : `<span class="cl-mini-pill" data-diff="${esc(g.slug)}">${esc(t(tagEn, tagZh))}</span>`}
                    </div>
                    <strong class="cl-broadsheet-title">${esc(gameTitle(g))}</strong>
                    <span class="cl-broadsheet-meta">${esc(state.lang==='zh' && isEnWord ? '英文词谜' : cueText(g))}${pb ? ` · ${fmtSec(pb.bestSeconds)}` : ` · ${esc(formatDuration(g))}`}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        </section>

        <section class="cl-salon-band" data-shelf="moods">
          <div class="cl-band-head">
            <div class="cl-band-head-copy">
              <span class="cl-band-kicker">${esc(v('salon.moodKicker','03 · Curated Postcards','03 · 氛围明信片'))}</span>
              <h2 class="cl-band-title">${esc(v('salon.moodTitle',"Pick your room's vibe",'选一个今晚氛围'))}</h2>
            </div>
          </div>
          <div class="cl-mood-postcards">
            ${MOODS.map(m => {
              const count = GAMES.filter(m.match).length;
              const fan = pickThreeIcons(m);
              const moodBg = moodUri(m.mediaKey);
              return `
                <button type="button" class="cl-mood-postcard cl-tilt-card ${f.mood===m.id?'is-active':''}" data-vibe="${m.id}" data-mood="${m.id}">
                  ${moodBg ? `<img class="cl-mood-art-bg" src="${moodBg}" alt="" loading="lazy" decoding="async" aria-hidden="true">` : ''}
                  <div class="cl-postcard-copy">
                    <span class="cl-postcard-count">${count} ${esc(t('games','款'))}</span>
                    <strong class="cl-postcard-title">${fmtAmpHtml(v(`${m.voiceKey}.title`, m.titleEn, m.titleZh))}</strong>
                    <span class="cl-postcard-sub">${esc(v(`${m.voiceKey}.sub`, m.subEn, m.subZh))}</span>
                  </div>
                  <div class="cl-postcard-fan" aria-hidden="true">
                    ${fan.map(ic => `<span class="cl-postcard-fan-ico"><img src="${ic.src}" alt="" loading="lazy"></span>`).join('')}
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        </section>

        <section class="cl-mixtape-band" data-band="mixtapes">
          <div class="cl-mixtape-inner">
            <div class="cl-band-head">
              <div class="cl-band-head-copy">
                <span class="cl-band-kicker">${esc(v('salon.mixtapeKicker','04 · Midnight Velvet','04 · 午夜丝绒连播'))}</span>
                <h2 class="cl-band-title">${esc(v('salon.mixtapeTitle','Three-Game Party Mixtapes','三连派对歌单'))}</h2>
              </div>
              <button type="button" class="cl-mixtape-custom-btn" id="openCustomMixtapeBtn">${esc(v('salon.mixtapeCustom','Build Custom Mixtape','定制专属歌单'))} ✦</button>
            </div>
            <div class="cl-mixtape-grid">
              ${MIXTAPES.map((mx, mxIdx) => {
                const games = mx.slugs.map(s => GAMES.find(g => g.slug === s)).filter(Boolean);
                return `
                  <article class="cl-mixtape-card">
                    <div class="cl-mixtape-meta-row">
                      <span class="cl-mixtape-side">${esc(t(mx.sideEn, mx.sideZh))}</span>
                      <span class="cl-mixtape-dur">${esc(t(mx.durEn, mx.durZh))}</span>
                    </div>
                    <h3 class="cl-mixtape-title">${esc(v(mx.titleKey, mx.titleEn, mx.titleZh))}</h3>
                    <p class="cl-mixtape-sub">${esc(v(mx.subKey, mx.subEn, mx.subZh))}</p>
                    <div class="cl-mixtape-tracks">
                      ${games.map((g, i) => `<button type="button" class="cl-mixtape-track" data-slug="${esc(g.slug)}"><span class="cl-mixtape-num">0${i + 1}</span><span class="cl-mixtape-track-ico"><img src="${iconForPostcard(g)}" alt="" loading="lazy"></span><span class="cl-mixtape-track-name">${esc(gameTitle(g))}</span></button>`).join('')}
                    </div>
                    <button type="button" class="cl-btn cl-btn-gold cl-btn-3d" data-mixtape-idx="${mxIdx}" style="width:100%;margin-top:auto;">${esc(v('salon.mixtapePlay','Play Mixtape','开启三连'))}</button>
                  </article>
                `;
              }).join('')}
            </div>
          </div>
        </section>
      ` : ''}

      <section class="cl-salon-band" id="allCatalogSec">
        <div class="cl-band-head">
          <div class="cl-band-head-copy">
            <span class="cl-band-kicker">${esc(v('salon.catalogKicker','05 · Complete Index','05 · 完整目录'))}</span>
            <h2 class="cl-band-title">${esc(filtered ? t(`Results (${catalogRows.length})`, `筛选结果 (${catalogRows.length})`) : v('salon.catalogTitle','The Complete 100-Game Catalog','全部 100 款游戏目录'))}</h2>
          </div>
          ${filtered ? `<button type="button" class="cl-band-action" id="clearFiltersBtn">${esc(t('Reset filters','重置筛选'))}</button>` : ''}
        </div>
        <div class="cl-cat-tabs" role="tablist" aria-label="${esc(t('Filter by category','按分类筛选'))}">
          ${typeItems.map(id => {
            const m = ART.ENGINE_META && ART.ENGINE_META[id];
            const lbl = id === 'ALL' ? t('All','全部') : (m ? (state.lang==='zh' ? m.shortZh : m.shortEn) : id);
            const catCount = id === 'ALL' ? GAMES.length : GAMES.filter(g => g.engine === id).length;
            const isPillar = PILLAR_ENGINES.has(id);
            return `<button type="button" class="cl-cat-tab ${f.eng===id?'is-active':''} ${isPillar?'is-pillar':''}" data-cat-tab="${id}" role="tab" aria-selected="${f.eng===id?'true':'false'}">${isPillar?'<span aria-hidden="true" style="color:#F4C35C;margin-right:3px;">★</span>':''}${esc(lbl)} <span class="cl-cat-count" style="opacity:0.65;font-variant-numeric:tabular-nums;">${catCount}</span></button>`;
          }).join('')}
        </div>
        <div class="cl-catalog-grid cl-tile-grid" id="catalogGrid">${catalogRows.length ? catalogRows.map(g => tileHtml(g,'gcard')).join('') : `<div class="cl-empty-box"><p style="margin:0 0 12px;">${esc(t('No matching games found.','没有找到匹配的游戏。'))}</p><button type="button" class="cl-cta-secondary" id="emptyResetBtn" style="width:auto;padding:0 22px;">${esc(t('Show all 100 games','显示全部 100 款'))}</button></div>`}</div>
      </section>

      <footer class="cl-colophon-footer">
        <div class="cl-colophon-brand">
          <div class="cl-colophon-wordmark" style="display:inline-flex;align-items:center;gap:8px;"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5L14.7 9.3L22.5 12L14.7 14.7L12 22.5L9.3 14.7L1.5 12L9.3 9.3Z" fill="#C89B42"/></svg><span>CouchLobby</span></div>
          <p class="cl-colophon-tagline">${esc(v('salon.footerTagline','100 original, family-safe browser party games and free daily puzzles — crafted for living rooms, dinner tables, and screens worth sharing.','100 款原创全年龄浏览器派对游戏与免费每日解谜，为客厅、餐桌与共享屏幕而造。'))}</p>
        </div>
        <nav class="cl-colophon-nav" aria-label="${esc(t('Footer navigation','页脚导航'))}">
          <button type="button" class="cl-colophon-link" data-ft-tab="games">${esc(v('nav.games','Games','游戏'))}</button>
          <button type="button" class="cl-colophon-link" data-ft-tab="daily">${esc(v('nav.daily','Daily','每日'))}</button>
          <button type="button" class="cl-colophon-link" data-ft-tab="room">${esc(v('nav.room','Room','房间'))}</button>
          <button type="button" class="cl-colophon-link" data-ft-tab="saved">${esc(v('nav.saved','Saved','收藏'))}</button>
          <button type="button" class="cl-colophon-link" id="ftPassportBtn">${esc(t('Party Passport','派对护照'))}</button>
          <button type="button" class="cl-colophon-link" id="ftDeckStudioBtn">${esc(t('Deck Studio','创意词库'))}</button>
          <button type="button" class="cl-colophon-link" id="ftSupporterBtn">${esc(t('Supporter Atelier','支持者工坊'))}</button>
          <button type="button" class="cl-colophon-link" id="ftGuidesBtn">${esc(t('Party Guides','派对指南'))}</button>
          <a class="cl-colophon-link" href="/collections">${esc(t('Collections','专题合集'))}</a>
          <a class="cl-colophon-link" href="/bracket-generator/">${esc(t('Bracket Maker','赛程生成器'))}</a>
          <a class="cl-colophon-link" href="/help/">${esc(t('Help center','帮助中心'))}</a>
          <a class="cl-colophon-link" href="/for-remote-teams/">${esc(t('Remote teams','远程团队'))}</a>
          <a class="cl-colophon-link" href="/pricing">${esc(t('Host Pass','主持通行证'))}</a>
          <button type="button" class="cl-colophon-link" id="ftHostPassBtn">${esc(t('Manage Host Pass','管理通行证'))}</button>
          <a class="cl-colophon-link" href="/about">${esc(t('About','关于我们'))}</a>
          <a class="cl-colophon-link" href="/privacy">${esc(t('Privacy','隐私政策'))}</a>
          <a class="cl-colophon-link" href="mailto:hello@couchlobby.com">hello@couchlobby.com</a> <a class="cl-colophon-link" href="/terms">${esc(t('Terms','服务条款'))}</a>
        </nav>
        <div class="cl-colophon-meta">
          <span>${esc(t('Edition No. 09 · Zero Installs · 100% Family-Safe','第九典藏版 · 零下载 · 全年龄友好'))}</span>
          <span>${esc(t('100 Games · 8 Daily Puzzles · 11 Worlds','100 款游戏 · 8 道每日题 · 11 种质感舞台'))}</span>
        </div>
      </footer>
    `;

    bindTiles(lobbyBody);
    lobbyBody.querySelectorAll('[data-recent-slug]').forEach(b => {
      b.onclick = () => { const g = GAMES.find(x => x.slug === b.dataset.recentSlug); if (g) { safeSFX.tap(); launchGame(g, state.playMode === 'bots'); } };
    });
    lobbyBody.querySelectorAll('[data-who]').forEach(btn => {
      btn.onclick = () => {
        safeSFX.tap();
        const val = btn.dataset.who;
        ui.filters.who = (val === 'ALL' || ui.filters.who === val) ? 'ALL' : val;
        renderLobby();
      };
    });
    lobbyBody.querySelectorAll('[data-mood]').forEach(btn => {
      btn.onclick = () => {
        safeSFX.tap();
        ui.filters.mood = ui.filters.mood === btn.dataset.mood ? 'ALL' : btn.dataset.mood;
        renderLobby();
        const el = document.getElementById('allCatalogSec');
        if (el && ui.filters.mood !== 'ALL') el.scrollIntoView({ behavior: 'smooth' });
      };
    });
    lobbyBody.querySelectorAll('[data-cat-tab]').forEach(btn => {
      btn.onclick = () => {
        safeSFX.tap();
        ui.filters.eng = btn.dataset.catTab;
        renderLobby();
        const el = document.getElementById('allCatalogSec');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      };
    });
    lobbyBody.querySelectorAll('[data-daily-launch]').forEach(btn => {
      btn.onclick = () => {
        const g = GAMES.find(x => x.slug === btn.dataset.dailyLaunch);
        if (g) { ui.dailyGauntlet = false; safeSFX.press(); launchGame(g, false); }
      };
    });
    const bandGauntlet = document.getElementById('bandGauntletBtn');
    if (bandGauntlet) bandGauntlet.onclick = () => { ui.dailyGauntlet = true; ui.playlist = null; safeSFX.fanfare(); launchGame(firstUnsolved, false); };
    const openCustomMix = document.getElementById('openCustomMixtapeBtn');
    if (openCustomMix) openCustomMix.onclick = () => { safeSFX.spin(); openOverlay({ type: 'concierge' }); };
    lobbyBody.querySelectorAll('[data-pillar-launch]').forEach(btn => {
      btn.onclick = () => {
        const g = GAMES.find(x => x.slug === btn.dataset.pillarLaunch);
        if (g) { safeSFX.press(); launchGame(g, false); }
      };
    });
    lobbyBody.querySelectorAll('[data-pillar-filter]').forEach(btn => {
      btn.onclick = () => {
        safeSFX.tap();
        ui.filters.eng = btn.dataset.pillarFilter;
        ui.filters.mood = 'ALL';
        ui.filters.who = 'ALL';
        renderLobby();
        const catEl = document.getElementById('allCatalogSec');
        if (catEl) catEl.scrollIntoView({ behavior: 'smooth' });
      };
    });
    lobbyBody.querySelectorAll('[data-mixtape-idx]').forEach(btn => {
      btn.onclick = () => {
        const mx = MIXTAPES[Number(btn.dataset.mixtapeIdx) || 0];
        const list = mx.slugs.map(s => GAMES.find(g => g.slug === s)).filter(Boolean);
        if (!list.length) return;
        startNightPlaylist(list, mx, Boolean(mx.botMode));
      };
    });
    lobbyBody.querySelectorAll('[data-ft-tab]').forEach(btn => {
      btn.onclick = () => { safeSFX.tap(); switchTab(btn.dataset.ftTab); };
    });
    const ftPp = document.getElementById('ftPassportBtn');
    if (ftPp) ftPp.onclick = () => { safeSFX.tap(); ui.passportTab = 'passport'; openOverlay({ type: 'profile' }); };
    const ftDs = document.getElementById('ftDeckStudioBtn');
    if (ftDs) ftDs.onclick = () => { safeSFX.tap(); openOverlay({ type: 'deckStudio' }); };
    const ftSup = document.getElementById('ftSupporterBtn');
    if (ftSup) ftSup.onclick = () => { safeSFX.tap(); ui.passportTab = 'supporter'; openOverlay({ type: 'profile' }); };
    const ftGd = document.getElementById('ftGuidesBtn');
    if (ftGd) ftGd.onclick = () => {
      safeSFX.tap();
      if (location.protocol === 'http:' || location.protocol === 'https:') location.href = '/guides';
      else openOverlay({ type: 'guides' });
    };
    const wbResume = document.getElementById('btnWbResume');
    if (wbResume && lastPlayedGame) wbResume.onclick = () => { safeSFX.press(); launchGame(lastPlayedGame, state.playMode === 'bots'); };
    const openHpModal = openHostPassSafe;
    const hiwHp = document.getElementById('btnHowHostPass');
    if (hiwHp) hiwHp.onclick = openHpModal;
    const qsHp = document.getElementById('btnQsWeekendPass');
    if (qsHp) qsHp.onclick = openHpModal;
    const ftHp = document.getElementById('ftHostPassBtn');
    if (ftHp) ftHp.onclick = openHpModal;
    const selectQsOption = (kind, value, restoreFocus) => {
      if (kind === 'size') ui.quickstart.size = value;
      else ui.quickstart.vibe = value;
      ui.quickstart.pulse = true;
      safeSFX.tap();
      renderLobby();
      ui.quickstart.pulse = false;
      if (restoreFocus) {
        const attr = kind === 'size' ? 'data-qs-size' : 'data-qs-vibe';
        const nextBtn = lobbyBody.querySelector(`[${attr}="${CSS.escape ? CSS.escape(value) : value}"]`);
        if (nextBtn && typeof nextBtn.focus === 'function') nextBtn.focus({ preventScroll: true });
      }
    };
    const bindQsRadioGroup = (kind, selector, getVal) => {
      const buttons = Array.from(lobbyBody.querySelectorAll(selector));
      buttons.forEach((b, idx) => {
        b.onclick = () => selectQsOption(kind, getVal(b), true);
        b.addEventListener('keydown', e => {
          let nextIdx = -1;
          if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextIdx = (idx + 1) % buttons.length;
          else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') nextIdx = (idx - 1 + buttons.length) % buttons.length;
          else if (e.key === 'Home') nextIdx = 0;
          else if (e.key === 'End') nextIdx = buttons.length - 1;
          if (nextIdx >= 0) {
            e.preventDefault();
            selectQsOption(kind, getVal(buttons[nextIdx]), true);
          }
        });
      });
    };
    const totalSelect = document.getElementById('qsTotal');
    if (totalSelect) totalSelect.onchange = () => {
      ui.quickstart.total = Number(totalSelect.value) || null;
      renderLobby();
      document.getElementById('qsTotal')?.focus({ preventScroll: true });
    };
    bindQsRadioGroup('size', '[data-qs-size]', b => b.dataset.qsSize);
    bindQsRadioGroup('vibe', '[data-qs-vibe]', b => b.dataset.qsVibe);
    lobbyBody.querySelectorAll('[data-qs-host]').forEach(b => {
      b.onclick = () => {
        const g = GAMES.find(x => x.slug === b.dataset.qsHost);
        if (g) hostGameInRoom(g);
      };
    });
    lobbyBody.querySelectorAll('[data-qs-play]').forEach(b => {
      b.onclick = () => {
        const g = GAMES.find(x => x.slug === b.dataset.qsPlay);
        if (g) {
          ui.playlist = null;
          ui.dailyGauntlet = false;
          safeSFX.press();
          launchGame(g, state.playMode === 'bots');
        }
      };
    });
    const concStart = document.getElementById('concBarStartBtn');
    if (concStart) concStart.onclick = () => {
      const list = qsPicks.map(p => p.game).filter(Boolean);
      if (!list.length) return;
      startNightPlaylist(list, { id: 'quickstart', titleEn: `${qsActiveSizeObj.labelEn} · ${qsActiveVibeObj.labelEn}`, titleZh: `${qsActiveSizeObj.labelZh} · ${qsActiveVibeObj.labelZh}` }, false);
    };

    const ddTypeBtn = document.getElementById('ddTypeBtn'), ddSortBtn = document.getElementById('ddSortBtn');
    if (ddTypeBtn) ddTypeBtn.onclick = e => { e.stopPropagation(); ui.openDropdown = ui.openDropdown === 'type' ? null : 'type'; renderLobby(); };
    if (ddSortBtn) ddSortBtn.onclick = e => { e.stopPropagation(); ui.openDropdown = ui.openDropdown === 'sort' ? null : 'sort'; renderLobby(); };
    lobbyBody.querySelectorAll('[data-type-val]').forEach(b => { b.onclick = () => { safeSFX.tap(); ui.filters.eng = b.dataset.typeVal; ui.openDropdown = null; renderLobby(); }; });
    lobbyBody.querySelectorAll('[data-sort-val]').forEach(b => { b.onclick = () => { safeSFX.tap(); ui.filters.sort = b.dataset.sortVal; ui.openDropdown = null; renderLobby(); }; });
    document.getElementById('btnRandom').onclick = () => { safeSFX.spin(); const g = pick(GAMES); if (g) openOverlay({ type: 'preview', game: g }); };
    const seeAll = document.getElementById('seeAllBtn'); if (seeAll) seeAll.onclick = () => { const el = document.getElementById('allCatalogSec'); if (el) el.scrollIntoView({ behavior: 'smooth' }); };
    const dailyBtn = document.getElementById('openDailyTabBtn'); if (dailyBtn) dailyBtn.onclick = () => { safeSFX.tap(); switchTab('daily'); };
    const doReset = () => { ui.filters = { q: '', who: 'ALL', eng: 'ALL', sort: ui.filters.sort, mood: 'ALL' }; renderLobby(); };
    const cb = document.getElementById('clearFiltersBtn'), er = document.getElementById('emptyResetBtn');
    if (cb) cb.onclick = doReset; if (er) er.onclick = doReset;

    const searchIn = document.getElementById('searchInput');
    startMidnightClock();
    if (searchIn) searchIn.addEventListener('input', e => {
      ui.filters.q = e.target.value;
      const nowFiltered = isHubFiltered();
      lobby.querySelectorAll('[data-shelf], [data-band]').forEach(sec => { sec.style.display = nowFiltered ? 'none' : ''; });
      const rows = getCatalogGames();
      const headSec = document.querySelector('#allCatalogSec .cl-band-head');
      if (headSec) {
        const h2 = headSec.querySelector('h2');
        if (h2) h2.textContent = nowFiltered ? t(`Results (${rows.length})`, `筛选结果 (${rows.length})`) : v('salon.catalogTitle','The Complete 100-Game Catalog','全部 100 款游戏目录');
        let resetBtn = document.getElementById('clearFiltersBtn');
        if (nowFiltered && !resetBtn) {
          resetBtn = document.createElement('button');
          resetBtn.type = 'button';
          resetBtn.id = 'clearFiltersBtn';
          resetBtn.className = 'cl-band-action';
          resetBtn.textContent = t('Reset filters','重置筛选');
          resetBtn.onclick = doReset;
          headSec.appendChild(resetBtn);
        } else if (!nowFiltered && resetBtn) {
          resetBtn.remove();
        }
      }
      const cat = document.getElementById('catalogGrid');
      if (cat) {
        cat.innerHTML = rows.length
          ? rows.map(g => tileHtml(g,'gcard')).join('')
          : `<div class="cl-empty-box"><p style="margin:0 0 12px;">${esc(t('No matching games found.','没有找到匹配的游戏。'))}</p><button type="button" class="cl-cta-secondary" id="emptyResetBtn" style="width:auto;padding:0 22px;">${esc(t('Show all 100 games','显示全部 100 款'))}</button></div>`;
        bindTiles(cat);
        const er2 = document.getElementById('emptyResetBtn');
        if (er2) er2.onclick = doReset;
      }
    });
  }

  function midnightCountdown() {
    const now = new Date(), end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
    const diff = Math.max(0, Math.floor((end - now) / 1000));
    return `${String(Math.floor(diff/3600)).padStart(2,'0')}:${String(Math.floor((diff%3600)/60)).padStart(2,'0')}:${String(diff%60).padStart(2,'0')}`;
  }

  // Daily Ritual Pavilion
  function renderDailyView() {
    const el = document.getElementById('dailyView'); if (!el) return;
    const solvedCount = state.dailyTodaySlugs.length;
    const total = DAILY_GAMES.length || 8;
    const circ = 2 * Math.PI * 36;
    const offset = circ * (1 - solvedCount / total);
    const curDayKey = todayWeekKey();
    const wkLabels = state.lang === 'zh' ? ['一','二','三','四','五','六','日'] : ['M','T','W','T','F','S','S'];
    const firstUnsolved = DAILY_GAMES.find(g => !state.dailyTodaySlugs.includes(g.slug)) || DAILY_GAMES[0];
    const dateLabel = new Date().toLocaleDateString(state.lang === 'zh' ? 'zh-CN' : 'en-US', { weekday: 'long', month: 'short', day: 'numeric' });
    const pp = getPassport();

    const pavBg = heroUri('hero_daily_stars') || moodUri('mood_brain');
    el.innerHTML = `
      <div class="cl-daily-pavilion">
        <div class="cl-pavilion-hero" style="position:relative;overflow:hidden;">
          ${pavBg ? `<img class="cl-pavilion-art-bg" src="${pavBg}" alt="" decoding="async" aria-hidden="true">` : ''}
          <div style="display:flex;align-items:center;gap:20px;flex-wrap:wrap;">
            <div class="cl-pavilion-ring">
              <svg viewBox="0 0 88 88"><circle class="cl-ring-track" cx="44" cy="44" r="36" fill="none" stroke-width="7"/><circle class="cl-ring-arc" cx="44" cy="44" r="36" fill="none" stroke-width="7" stroke-linecap="round" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"/></svg>
              <span style="position:absolute;font-family:var(--font-display,'Fraunces',Georgia,serif);font-size:20px;font-weight:800;font-variant-numeric:tabular-nums;">${solvedCount}/${total}</span>
            </div>
            <div>
              <div style="font-size:12px;font-weight:700;letter-spacing:0.06em;color:var(--cl-gold-ink, #F4C35C);text-transform:uppercase;">${esc(dateLabel)}</div>
              <h1 style="margin:4px 0 6px;font-family:var(--font-display,'Fraunces',Georgia,serif);font-size:clamp(28px,3.6vw,40px);font-weight:700;">${esc(v('pavilion.title','Daily Ritual Pavilion','每日益智展馆'))}</h1>
              <p style="margin:0;color:var(--cl-muted);font-size:14px;">${esc(t('Resets in ','距明日重置 '))}<strong id="dailyCountdown" data-midnight-clock style="font-variant-numeric:tabular-nums;color:var(--cl-ink);">${midnightCountdown()}</strong></p>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:12px;">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:flex-end;">
              <span class="cl-freeze-pill" title="${esc(t('Streak Freeze Shields auto-protect your streak if you miss a day','漏打卡时自动消耗连胜保护盾'))}">🛡 ${pp.freezeShields || 0} ${esc(t('Freeze','保护盾'))}</span>
              <div class="cl-streak-week" aria-label="${esc(t('Weekly streak','本周连胜'))}">
                ${WEEK_KEYS.map((wk, i) => {
                  const done = Boolean(state.dailyStreakDays && state.dailyStreakDays[wk]);
                  const isToday = wk === curDayKey;
                  return `<span class="cl-streak-dot ${done?'is-done':''} ${isToday?'is-today':''}" title="${wk.toUpperCase()}">${done?'✓':wkLabels[i]}</span>`;
                }).join('')}
              </div>
            </div>
            <button type="button" class="cl-btn cl-btn-gold cl-btn-3d" id="btnStartGauntlet">${esc(v('pavilion.gauntletCta',"Play Today's Daily Gauntlet",'开启今日连闯'))}</button>
          </div>
        </div>

        ${(pp.dailySolvedTotal || 0) === 0 ? `
          <div class="cl-hist-empty-strip" role="status">
            <span>✦ <strong>${esc(t('Personal Speed Distribution','个人解题速度分布'))}</strong></span>
            <span>${esc(t(`0 total solved · Streak ${pp.streak || streakCount()}d · Solve today's puzzle to plot your curve!`, `累计解出 0 题 · 连胜 ${pp.streak || streakCount()} 天 · 解开今日一题即可绘出速度曲线！`))}</span>
          </div>
        ` : `
          <div style="margin:16px 0 22px;padding:16px 20px;border-radius:20px;background:var(--cl-card, #FFFDF9);border:1px solid var(--cl-border, rgba(24,19,31,0.12));">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:8px;flex-wrap:wrap;">
              <strong style="font-family:var(--font-display,'Fraunces',Georgia,serif);font-size:15px;">${esc(t('Personal Speed Distribution','个人解题速度分布'))}</strong>
              <span style="font-size:12px;color:var(--cl-muted);">${esc(t(`${pp.dailySolvedTotal || 0} total solved · Streak ${pp.streak || streakCount()}d`, `累计解出 ${pp.dailySolvedTotal || 0} 题 · 连胜 ${pp.streak || streakCount()} 天`))}</span>
            </div>
            ${histogramHtml(null)}
          </div>
        `}

        <div class="cl-pavilion-grid">
          ${DAILY_GAMES.map(g => {
            const done = state.dailyTodaySlugs.includes(g.slug);
            const [tagEn, tagZh, stripCol, isEnWord] = DAILY_DIFFICULTY[g.slug] || ['Daily', '每日', '#F4C35C', false];
            const pb = state.personalBests[g.slug];
            return `
              <div class="cl-pavilion-card cl-tilt-card ${done?'is-solved':''}" data-daily-slug="${esc(g.slug)}" data-motif="${DAILY_MOTIFS[g.slug] || 'five'}" style="--accent:${stripCol};cursor:pointer;" role="button" tabindex="0">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;">
                  <span style="width:56px;height:56px;border-radius:16px;overflow:hidden;flex-shrink:0;display:block;">${cardArt(g)}</span>
                  ${done ? `<span class="cl-solved-seal">✦ ${esc(t('Solved','已解'))}</span>` : `<span class="cl-mini-pill" data-diff="${esc(g.slug)}">${esc(t(tagEn, tagZh))}</span>`}
                </div>
                <strong style="font-family:var(--font-display,'Fraunces',Georgia,serif);font-size:18px;display:block;margin-top:6px;">${esc(gameTitle(g))}</strong>
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;margin-top:auto;">
                  <span style="font-size:12.5px;color:var(--cl-muted);">${esc(cueText(g))}${state.lang==='zh' && isEnWord ? ' · 英文词谜' : ''}${pb ? ` · ${esc(t('Best','最佳'))} ${fmtSec(pb.bestSeconds)}` : ` · ${esc(formatDuration(g))}`}</span>
                  ${done ? `<button type="button" class="cl-btn cl-btn-gold cl-btn-sm" data-daily-challenge="${esc(g.slug)}" style="padding:4px 10px;font-size:11.5px;min-height:28px;flex-shrink:0;">⚔ ${esc(t('Challenge','下战书'))}</button>` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
    const gBtn = document.getElementById('btnStartGauntlet');
    if (gBtn) gBtn.onclick = () => { ui.dailyGauntlet = true; ui.playlist = null; safeSFX.fanfare(); launchGame(firstUnsolved, false); };
    el.querySelectorAll('[data-daily-challenge]').forEach(btn => {
      btn.onclick = e => {
        e.stopPropagation();
        const g = GAMES.find(x => x.slug === btn.dataset.dailyChallenge);
        const pb = state.personalBests[btn.dataset.dailyChallenge];
        if (g) openChallengeShare({ slug: g.slug, day: 1, seconds: pb ? pb.bestSeconds : 0, sender: state.profileName, labelEn: g.name, labelZh: g.nameZh || g.name });
      };
    });
    el.querySelectorAll('[data-daily-slug]').forEach(btn => {
      btn.onclick = () => { const g = GAMES.find(x => x.slug === btn.dataset.dailySlug); if (g) { ui.dailyGauntlet = false; safeSFX.press(); launchGame(g, false); } };
    });
    startMidnightClock();
  }

  function buildPartyInviteCardHtml(opts) {
    const o = opts || {};
    const live = LIVE();
    const st = getLiveStatus();
    const isGuestConnected = Boolean(st.connected && st.role !== 'host');
    const activeCode = o.code || ((st.connected && st.roomCode) ? st.roomCode : state.roomCode);
    const hostedGame = (!isGuestConnected)
      ? (o.game !== undefined ? o.game : (ui.hostedGameSlug ? GAMES.find(x => x.slug === ui.hostedGameSlug) : null))
      : null;
    const invite = getInviteBundle(activeCode, hostedGame);
    const qrTarget = (location.protocol === 'http:' || location.protocol === 'https:') ? invite.localJoinUrl : invite.shortUrl;
    const qrSize = o.isTv ? 204 : 148;
    const qrSvg = live && live.renderQrSvg ? live.renderQrSvg(qrTarget, qrSize) : '';
    const roleTagEn = st.role === 'audience' ? 'Audience' : st.role === 'tv' ? 'TV Screen' : 'Player';
    const roleTagZh = st.role === 'audience' ? '观众席' : st.role === 'tv' ? '大屏端' : '玩家席';
    const statusLabel = o.isTv
      ? t('TV Big-Screen Display', '客厅电视投屏模式')
      : !st.connected
        ? t('Room Code Ready', '房间码已就绪')
        : st.transport === 'ws'
          ? (isGuestConnected ? t(`Live Multi-Device Sync · ${roleTagEn}`, `多端实时同步 · ${roleTagZh}`) : t('Live Multi-Device Sync', '多端实时同步'))
          : t('Same-Browser Tab Sync', '同浏览器标签页同步');
    const weekendOwned = Boolean(V10() && typeof V10().weekendActive === 'function' && V10().weekendActive());
    const maxSeats = weekendOwned ? 32 : 16;
    const codeLetters = invite.code.split('');
    const copiedKind = ui.inviteCopiedKind;
    const fallbackCopy = ui.inviteCopyFallback;
    const liveCount = Array.isArray(st.players) ? st.players.length : 0;

    return `
      <section class="cl-invite-card ${o.isTv ? 'is-tv-card' : ''} ${o.inModal ? 'is-modal-card' : ''}" id="${o.inModal ? 'modalInviteCard' : 'partyInviteCard'}" aria-label="${esc(t('Party Room Invite Card','聚会房间邀请卡'))}">
        <div class="cl-invite-card-top">
          <div class="cl-invite-status-row">
            <span class="cl-live-status-pill ${st.connected ? 'is-live' : ''}">${st.connected ? '●' : '○'} ${esc(statusLabel)}</span>
            <span class="cl-invite-cap-pill">${esc(t(liveCount > 0 ? `${liveCount}/${maxSeats} joined` : `Free up to ${maxSeats} players`, liveCount > 0 ? `已入座 ${liveCount}/${maxSeats}` : `免费支持最多 ${maxSeats} 人`))}</span>
          </div>
          ${o.isTv ? `<button type="button" class="cl-invite-exit-tv" data-inv-tv="1">${esc(t('Exit TV Mode','退出电视模式'))}</button>` : ''}
        </div>

        ${isGuestConnected && !o.inModal && !o.isTv ? `
          <div class="cl-invite-guest-bar" role="status">
            <div class="cl-invite-guest-copy">
              <strong>${esc(t(`Joined room ${activeCode} as ${roleTagEn}`, `已以${roleTagZh}身份加入房间 ${activeCode}`))}</strong>
              <span>${esc(t('Waiting for the room host to start the next game. Want to host your own table instead?', '等待当前房主发车开局。如果想自己当房主开新局，可离开后新建独立房间。'))}</span>
            </div>
            <button type="button" class="cl-invite-leave-host-btn" data-inv-leave-host="1">${esc(t('Leave & Host Own Room', '离开并自己开房'))}</button>
          </div>
        ` : ''}

        ${hostedGame && !o.inModal ? `
          <div class="cl-invite-game-bar">
            <div class="cl-invite-game-info">
              <span class="cl-invite-game-ico"><img src="${gameIconSrc(hostedGame)}" alt="" loading="lazy"></span>
              <div class="cl-invite-game-text">
                <small>${esc(t('Ready for your room','已选好本局游戏'))}</small>
                <strong>${esc(gameTitle(hostedGame))}</strong>
                <span>${esc(formatPlayers(hostedGame))} · ${esc(formatDuration(hostedGame))}</span>
              </div>
            </div>
            <div class="cl-invite-game-btns">
              <button type="button" class="cl-invite-start-btn" data-inv-start="${esc(hostedGame.slug)}">${esc(t(`Start ${hostedGame.name}`,`开始 ${gameTitle(hostedGame)}`))}</button>
              <button type="button" class="cl-invite-switch-btn" data-inv-pick="1">${esc(t('Change game','换一款'))}</button>
            </div>
          </div>
        ` : ''}

        <div class="cl-invite-body">
          <div class="cl-invite-primary">
            <div class="cl-invite-code-kicker">${esc(t('ROOM CODE · ENTER AT COUCHLOBBY.COM/ROOM','房间码 · 打开 COUCHLOBBY.COM/ROOM 输入'))}</div>
            <div class="cl-invite-code-tiles" aria-label="${esc(t(`Room code ${invite.code}`,`房间码 ${invite.code}`))}">
              ${codeLetters.map(ch => `<span class="cl-invite-tile" aria-hidden="true">${esc(ch)}</span>`).join('')}
            </div>

            <div class="cl-invite-shortlink-row">
              <span class="cl-invite-shortlink-url" title="${esc(invite.shortUrl)}">${esc(invite.displayUrl)}</span>
              <button type="button" class="cl-invite-mini-copy ${copiedKind === 'link' ? 'is-copied' : ''}" data-inv-copy-link="1">${esc(copiedKind === 'link' ? t('✓ Copied','✓ 已复制') : t('Copy link','复制短链'))}</button>
            </div>

            <div class="cl-invite-copy-preview" aria-label="${esc(t('Shareable invite message','一键分享邀请文案'))}">
              <div class="cl-invite-preview-lbl">${esc(t('Ready-to-paste invite','可直接发送给群聊的邀请文案'))}</div>
              <p class="cl-invite-preview-text">${esc(invite.text).replace(/\n/g, '<br>')}</p>
            </div>

            ${fallbackCopy ? `
              <div class="cl-manual-copy-fallback" role="alert">
                <div class="cl-manual-copy-head">
                  <strong>${esc(t('Clipboard unavailable — select & copy manually','剪贴板暂不可用，请手动复制下方内容'))}</strong>
                  <button type="button" class="cl-manual-copy-dismiss" data-inv-dismiss-fallback="1" aria-label="${esc(t('Dismiss','关闭'))}">×</button>
                </div>
                <textarea readonly class="cl-manual-copy-input" id="clManualCopyText" rows="3" aria-label="${esc(t('Selectable invite text','可手动全选复制的邀请文本'))}">${esc(fallbackCopy.text)}</textarea>
                <span class="cl-manual-copy-hint">${esc(t('Press Ctrl+C / ⌘C or long-press the highlighted text to copy.','按 Ctrl+C / ⌘C 或长按选中文本即可复制。'))}</span>
              </div>
            ` : ''}

            <div class="cl-invite-actions">
              <button type="button" class="cl-invite-btn-primary ${copiedKind === 'invite' ? 'is-copied' : ''}" data-inv-copy-msg="1">${esc(copiedKind === 'invite' ? t('✓ Invite Copied!','✓ 邀请文案已复制！') : t('Copy Invite Card','一键复制邀请文案'))}</button>
              <button type="button" class="cl-invite-btn-share ${copiedKind === 'share' ? 'is-copied' : ''}" data-inv-share="1">${esc(copiedKind === 'share' ? t('✓ Shared','✓ 已分享') : t('Share','一键分享'))}</button>
              <button type="button" class="cl-invite-btn-ghost ${copiedKind === 'code' ? 'is-copied' : ''}" data-inv-copy-code="1">${esc(copiedKind === 'code' ? t('✓ Code Copied','✓ 房号已复制') : t('Copy Code','复制房号'))}</button>
              ${!o.isTv && !o.inModal ? `<button type="button" class="cl-invite-btn-ghost" data-inv-tv="1">${esc(t('Big-Screen /tv','大屏 /tv 投屏'))}</button>` : ''}
              ${!o.inModal && !isGuestConnected ? `<button type="button" class="cl-invite-btn-ghost" data-inv-new-code="1">${esc(t('New Code','换新码'))}</button>` : ''}
            </div>
          </div>

          <div class="cl-invite-qr-col">
            ${qrSvg ? `<div class="cl-invite-qr-plate" aria-label="${esc(t('Scan QR to join room','扫码加入房间'))}">${qrSvg}</div>` : ''}
            <div class="cl-invite-qr-caption">
              <strong>${esc(t('Scan to join free','手机扫码免下载加入'))}</strong>
              <span>${esc(t('No app or login needed — works on any phone','无需安装、免登录，任意手机即扫即进'))}</span>
            </div>
          </div>
        </div>

        <div class="cl-invite-foot">
          <span>${esc(t('100% free core party play for up to 16 players.','核心聚会游戏 100% 免费，免费房间最多支持 16 人。'))}</span>
          ${weekendOwned
            ? `<span class="cl-invite-pass-active">✦ ${esc(t('Weekend Pass active (up to 32 players & ad-free TV)','周末通行证已生效（支持 32 人与无广告 TV）'))}</span>`
            : `<button type="button" class="cl-invite-pass-link" data-inv-pass="1">${esc(t('Hosting 17–32 or want ad-free TV? $4.99 72h Weekend Pass ›','需要 17–32 人大房或无广告 TV？查看 $4.99 72h 周末票 ›'))}</button>`
          }
        </div>
      </section>
    `;
  }

  function bindPartyInviteCard(container, opts) {
    if (!container) return;
    const o = opts || {};
    const live = LIVE();
    const st = getLiveStatus();
    const isGuestConnected = Boolean(st.connected && st.role !== 'host');
    const activeCode = o.code || ((st.connected && st.roomCode) ? st.roomCode : state.roomCode);
    const hostedGame = (!isGuestConnected)
      ? (o.game !== undefined ? o.game : (ui.hostedGameSlug ? GAMES.find(x => x.slug === ui.hostedGameSlug) : null))
      : null;
    const invite = getInviteBundle(activeCode, hostedGame);

    const copyMsgBtn = container.querySelector('[data-inv-copy-msg]');
    if (copyMsgBtn) copyMsgBtn.onclick = () => {
      safeSFX.press();
      copyText(invite.text, t('Invite copied with couchlobby.com link!', '已复制邀请文案与 couchlobby.com 短链！'), () => markInviteCopied('invite'), raw => showInviteCopyFallback(raw, 'invite'));
    };
    const shareBtn = container.querySelector('[data-inv-share]');
    if (shareBtn) shareBtn.onclick = () => {
      safeSFX.tap();
      sharePartyInvite(invite);
    };
    const copyLinkBtn = container.querySelector('[data-inv-copy-link]');
    if (copyLinkBtn) copyLinkBtn.onclick = () => {
      safeSFX.tap();
      copyText(invite.shortUrl, t(`Copied ${invite.displayUrl}`, `已复制 ${invite.displayUrl}`), () => markInviteCopied('link'), raw => showInviteCopyFallback(raw, 'link'));
    };
    const copyCodeBtn = container.querySelector('[data-inv-copy-code]');
    if (copyCodeBtn) copyCodeBtn.onclick = () => {
      safeSFX.tap();
      copyText(invite.code, t(`Copied room code ${invite.code}`, `已复制房间码 ${invite.code}`), () => markInviteCopied('code'), raw => showInviteCopyFallback(raw, 'code'));
    };
    const dismissFbBtn = container.querySelector('[data-inv-dismiss-fallback]');
    if (dismissFbBtn) dismissFbBtn.onclick = () => {
      ui.inviteCopyFallback = null;
      if (o.inModal) renderOverlay();
      else renderRoomView();
    };
    const manualInput = container.querySelector('#clManualCopyText');
    if (manualInput) manualInput.onclick = () => selectManualCopyEl('clManualCopyText');
    const tvBtn = container.querySelector('[data-inv-tv]');
    if (tvBtn) tvBtn.onclick = () => {
      safeSFX.tap();
      toggleTvMode(!ui.tvMode);
      showToast(ui.tvMode ? t('TV big-screen view enabled', '已切换至大屏 /tv 投屏视图') : t('Returned to standard room view', '已退出大屏模式'));
    };
    const leaveHostBtn = container.querySelector('[data-inv-leave-host]');
    if (leaveHostBtn) leaveHostBtn.onclick = () => {
      safeSFX.tap();
      openOverlay({
        type: 'hostLeaveConfirm',
        game: null,
        currentCode: st.roomCode || activeCode,
        currentRole: st.role || 'player'
      });
    };
    const newCodeBtn = container.querySelector('[data-inv-new-code]');
    if (newCodeBtn) newCodeBtn.onclick = () => {
      const curSt = getLiveStatus();
      if (curSt.connected && curSt.role !== 'host') {
        openOverlay({ type: 'hostLeaveConfirm', game: null, currentCode: curSt.roomCode || activeCode, currentRole: curSt.role });
        return;
      }
      state.roomCode = pickDistinctRoomCode(curSt.roomCode || state.roomCode);
      ui.inviteCopyFallback = null;
      saveState();
      safeSFX.spin();
      if (curSt.connected && live && typeof live.connect === 'function') {
        live.disconnect();
        bindLiveEvents();
        live.connect({ roomCode: state.roomCode, name: state.profileName, avatarIdx: state.profileAvatarIdx, role: 'host' });
      }
      renderRoomView();
      showToast(t(`New room code: ${state.roomCode}`, `已生成新房间码：${state.roomCode}`));
    };
    const startBtn = container.querySelector('[data-inv-start]');
    if (startBtn) startBtn.onclick = () => {
      const g = GAMES.find(x => x.slug === startBtn.dataset.invStart);
      if (!g) return;
      const curSt = getLiveStatus();
      if (curSt.connected && curSt.role !== 'host') {
        openOverlay({ type: 'hostLeaveConfirm', game: g, currentCode: curSt.roomCode || activeCode, currentRole: curSt.role });
        return;
      }
      safeSFX.press();
      launchGame(g, false);
    };
    const pickBtn = container.querySelector('[data-inv-pick]');
    if (pickBtn) pickBtn.onclick = () => {
      safeSFX.tap();
      switchTab('games');
      setTimeout(() => {
        const wiz = document.getElementById('quickGameWizard');
        if (wiz) wiz.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
      }, 40);
    };
    const passBtn = container.querySelector('[data-inv-pass]');
    if (passBtn) passBtn.onclick = () => {
      if (o.inModal) closeOverlay();
      openHostPassSafe();
    };
  }

  function renderRoomView() {
    const el = document.getElementById('roomView'); if (!el) return;
    const codeChars = ui.joinInput.padEnd(4,' ').slice(0,4).split('');
    const live = LIVE();
    const st = getLiveStatus();
    const activeCode = (st.connected && st.roomCode) ? st.roomCode : state.roomCode;
    const joinUrl = live && live.buildJoinUrl ? live.buildJoinUrl(activeCode, 'player') : `${location.href.split('#')[0].split('?')[0]}?join=${activeCode}`;
    const tvUrl = (location.protocol === 'http:' || location.protocol === 'https:')
      ? `${location.origin}/tv?tv=${encodeURIComponent(activeCode)}`
      : (live && live.buildJoinUrl ? live.buildJoinUrl(activeCode, 'tv') : `?tv=${activeCode}`);
    const audUrl = live && live.buildJoinUrl ? live.buildJoinUrl(activeCode, 'audience') : `${location.href.split('#')[0].split('?')[0]}?join=${activeCode}&role=audience`;
    const qrSvg = live && live.renderQrSvg ? live.renderQrSvg(joinUrl, 160) : '';
    const statusLabel = !st.connected ? t('Local Couch Mode','本地同屏模式')
      : st.transport === 'ws' ? t('Live Multi-Device Sync','多端实时同步')
      : t('Same-Browser Tab Sync','同浏览器标签页同步');
    const customDeckCount = V10() && V10().decks && V10().decks.getActiveCount ? V10().decks.getActiveCount() : 0;
    const liveMembers = Array.isArray(st.players) ? st.players : [];
    const liveAud = Array.isArray(st.audience) ? st.audience : [];
    const tableArt = heroUri('hero_lounge');

    // Build 8 radial seats around the oval roundtable (dedupe self/host by id & name)
    const seenIds = new Set();
    const seenNames = new Set();
    const dedupedLive = [];
    liveMembers.forEach((m, i) => {
      if (!m) return;
      const mid = m.id ? String(m.id) : '';
      const nm = String(m.name || `Player ${i + 1}`).trim();
      const nmKey = nm.toLowerCase();
      if (mid && seenIds.has(mid)) return;
      if (!mid && seenNames.has(nmKey)) return;
      if (mid) seenIds.add(mid);
      seenNames.add(nmKey);
      dedupedLive.push({ name: nm, role: m.role || (i === 0 ? 'host' : 'player'), avatarIdx: m.avatarIdx != null ? m.avatarIdx : i, empty: false, connected: m.connected !== false });
    });
    const seatSource = dedupedLive.length
      ? dedupedLive.slice(0, 8)
      : state.players.slice(0, 8).map((p, i) => ({ name: p, role: i === 0 ? 'host' : 'player', avatarIdx: i === 0 ? state.profileAvatarIdx : i, empty: false, connected: true }));
    const radialSeats = Array.from({ length: 8 }, (_, idx) => seatSource[idx] || { empty: true });

    el.innerHTML = `
      <div class="cl-roundtable-stage ${ui.tvMode ? 'is-tv-room' : ''}">
        ${tableArt ? `<img class="cl-roundtable-bg" src="${tableArt}" alt="" decoding="async" aria-hidden="true">` : ''}
        <div class="cl-room-shell" style="max-width:980px;position:relative;z-index:2;">
          <div class="cl-room-header" style="text-align:center;margin-bottom:4px;">
            <span class="cl-band-kicker">${esc(ui.tvMode ? t('Living-Room TV · Join on Your Phone','客厅大屏投屏 · 手机扫码加入') : v('v11.table.title','The Grand Table','大厅圆桌'))}</span>
            <h1 style="margin:4px 0 6px;font-family:var(--font-display,'Fraunces',Georgia,serif);font-size:clamp(30px,4vw,44px);">${ui.tvMode ? esc(t('Join the Living-Room Table','加入客厅大屏房间')) : (state.lang === 'zh' ? '房间与玩家' : 'Room <span class="cl-room-amp">&amp;</span> Players')}</h1>
            <p style="margin:0;color:var(--cl-muted);">${esc(ui.tvMode ? t('Scan the QR code, or open couchlobby.com/room and enter the 4-character room code below.','用手机扫描下方二维码，或打开 couchlobby.com/room 输入下方 4 位房间码即可入座。') : t('Share the high-contrast room card below, scan the QR on any phone, or cast straight to /tv.','一键分享下方高对比房间邀请卡，手机扫码即进，或直接切入 /tv 客厅大屏。'))}</p>
            ${!ui.tvMode && !st.connected ? `<button type="button" class="cl-room-jump-join" id="btnQuickJumpJoin">${esc(t('Have a 4-character code? Enter room code ↓', '已有 4 位房间码？点此手动输入入房 ↓'))}</button>` : ''}
          </div>

          ${buildPartyInviteCardHtml({ code: activeCode, isTv: ui.tvMode, inModal: false })}

          ${dedupedLive.length ? `
            <section class="cl-live-roster" aria-label="${esc(t('Active players','活跃玩家'))}">
              <strong>${esc(t('Active players','活跃玩家'))} · ${dedupedLive.length}</strong>
              <ol>${dedupedLive.map((m,i) => `<li><span>${i+1}</span> ${esc(m.name)}${m.role==='host'?' 👑':''}</li>`).join('')}</ol>
            </section>` : ''}
          ${(liveAud.length || st.tvCount > 0) ? `
            <div class="cl-balcony-row" aria-label="${esc(v('v11.table.balcony','Balcony Spectators','观战包厢'))}">
              <span style="font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#F4C35C;">${esc(v('v11.table.balcony','Balcony Spectators','观战包厢'))}</span>
              ${st.tvCount > 0 ? `<span class="cl-role-badge cl-role-badge--tv">TV ×${st.tvCount}</span>` : ''}
              ${liveAud.map(m => `<span class="cl-role-badge cl-role-badge--audience">${esc(m.name || 'Guest')}</span>`).join('')}
            </div>
          ` : ''}

          <div class="cl-roundtable-arena cl-tv-secondary">
            <div class="cl-roundtable-felt">
              <div class="cl-table-tent">
                <span class="cl-live-status-pill ${st.connected?'is-live':''}">${st.connected?'●':'○'} ${esc(statusLabel)}</span>
                ${qrSvg ? `<div class="cl-live-qr-box" aria-label="${esc(t('Room join QR code','房间加入二维码'))}">${qrSvg}</div>` : ''}
                <div style="font-size:10.5px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;opacity:0.75;">${esc(t('TABLE CODE','桌台房号'))}</div>
                <div class="cl-marquee-code">${esc(activeCode)}</div>
              </div>
            </div>
            <div class="cl-roundtable-seats">
              ${radialSeats.map((s, idx) => s.empty
                ? `<button type="button" class="cl-seat-slot is-open" style="--seat-idx:${idx};" data-open-seat="${idx}" aria-label="${esc(v('v11.table.pullChair','Pull up a chair','入座'))}"><span style="font-size:18px;opacity:0.65;">+</span><small>${esc(v('v11.table.openSeat','Open Seat','空席'))}</small></button>`
                : `<div class="cl-seat-slot is-occupied ${s.role==='host'?'is-host':''}" style="--seat-idx:${idx};"><span class="cl-avatar-frame cl-avatar-frame--${s.role==='host'?'brass':'classic'}" style="position:relative;display:inline-flex;border-radius:50%;padding:2px;">${s.role==='host'?'<span aria-hidden="true" style="position:absolute;top:-11px;left:50%;transform:translateX(-50%);font-size:12px;color:#F4C35C;">♛</span>':''}${avatarHtml(s.name, s.avatarIdx, 36)}</span><strong style="font-size:12px;max-width:86px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(s.name)}</strong><span class="cl-role-badge cl-role-badge--${esc(s.role)}">${esc(s.role)}</span></div>`
              ).join('')}
            </div>
          </div>

          <div class="cl-room-card cl-tv-secondary" style="display:flex;flex-wrap:wrap;flex-direction:row;align-items:center;justify-content:center;gap:8px;padding:16px;">
            <button type="button" class="cl-cta-gold" id="liveConnectBtn" style="width:auto;min-height:42px;padding:0 18px;font-size:14px;">${esc(st.connected ? t('Disconnect Live Table','断开圆桌联机') : t('Connect Live Table','开启圆桌联机'))}</button>
            <button type="button" class="cl-chrome-btn cl-chrome-btn-pill" id="hostOpenTvBtn">${esc(v('v11.table.castTv','Cast to Living-Room TV','投屏客厅电视'))}</button>
            <button type="button" class="cl-chrome-btn cl-chrome-btn-pill" id="hostCopyJoinBtn">${esc(t('Copy Join Link','复制加入链接'))}</button>
            <button type="button" class="cl-chrome-btn cl-chrome-btn-pill" id="hostCopyAudBtn">${esc(t('Copy Audience Link','复制观众席链接'))}</button>
            <button type="button" class="cl-chrome-btn cl-chrome-btn-pill" id="hostCopyBtn">${esc(t('Copy Code','复制房号'))}</button>
            <button type="button" class="cl-chrome-btn cl-chrome-btn-pill" id="hostNewBtn">${esc(t('New code','换新码'))}</button>
            ${st.connected ? `<button type="button" class="cl-chrome-btn cl-chrome-btn-pill" id="hostEyesUpBtn">👀 ${esc(t('Eyes Up!','抬头看大屏'))}</button>` : ''}
          </div>

          <div class="cl-tv-secondary" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;">
            <div class="cl-room-card" style="text-align:center;">
              <strong style="font-family:var(--font-display,'Fraunces',Georgia,serif);font-size:19px;">${esc(v('v11.table.joinOther','Join Another Table','加入其他牌桌'))}</strong>
              <div class="cl-code-slots">${codeChars.map(ch => `<div class="cl-code-slot ${ch.trim()?'is-filled':''}">${ch.trim()?esc(ch):'—'}</div>`).join('')}<input type="text" maxlength="4" class="cl-code-real-input" id="joinCodeInput" value="${esc(ui.joinInput)}" autocomplete="off" autocapitalize="characters"></div>
              <button type="button" class="cl-cta-gold" id="joinCodeSubmit" style="max-width:220px;margin:6px auto 0;">${esc(t('Enter room','进入房间'))}</button>
            </div>

            <div class="cl-room-card">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
                <div>
                  <strong style="font-family:var(--font-display,'Fraunces',Georgia,serif);font-size:18px;">${esc(t('Inside-Joke Deck Studio','好友专属词库工坊'))}</strong>
                  <div style="font-size:12.5px;color:var(--cl-muted);">${esc(t(`${customDeckCount} active custom deck${customDeckCount===1?'':'s'}`, `已启用 ${customDeckCount} 套自定义词库`))}</div>
                </div>
                <button type="button" class="cl-cta-gold" id="roomOpenStudioBtn" style="width:auto;min-height:40px;padding:0 18px;font-size:14px;">${esc(t('Open Studio','打开工坊'))}</button>
              </div>
              <form id="roomImportDeckForm" style="display:flex;gap:8px;margin-top:auto;flex-wrap:wrap;">
                <input type="text" class="cl-input" id="roomImportDeckInput" placeholder="${esc(t('Paste #deck= link…','粘贴 #deck= 链接…'))}" style="flex:1;min-width:140px;min-height:38px;">
                <button type="submit" class="cl-chrome-btn cl-chrome-btn-pill" style="height:38px;">${esc(t('Import','导入'))}</button>
              </form>
            </div>
          </div>

          <div class="cl-room-card cl-tv-secondary">
            <div style="display:flex;justify-content:space-between;align-items:center;"><strong style="font-size:14px;">${esc(t(`Couch roster (${state.players.length}/12)`,`玩家名单 (${state.players.length}/12)`))}</strong><button type="button" class="cl-sec-link" id="roomResetScores">${esc(t('Reset scores','清零分数'))}</button></div>
            ${state.players.map((p,i)=>`<div class="cl-roster-row" data-pidx="${i}">${avatarHtml(p,i===0?state.profileAvatarIdx:i,28)}<input type="text" class="cl-input cl-rname" maxlength="20" value="${esc(p)}" style="min-height:36px;padding:4px 10px;font-size:13.5px;"><span style="font-variant-numeric:tabular-nums;font-weight:700;min-width:30px;text-align:right;">${state.scores[i]||0}</span><button type="button" class="cl-chrome-btn cl-radd" style="width:30px;height:30px;">+</button><button type="button" class="cl-chrome-btn cl-rdel" style="width:30px;height:30px;" ${state.players.length<=2?'disabled':''}>×</button></div>`).join('')}
            <form id="roomAddForm" style="display:flex;gap:8px;margin-top:4px;"><input type="text" class="cl-input" id="roomAddInput" maxlength="20" placeholder="${esc(t('Add a friend…','添加好友昵称…'))}" style="flex:1;min-height:40px;"><button type="submit" class="cl-chrome-btn cl-chrome-btn-pill" style="height:40px;" ${state.players.length>=12?'disabled':''}>${esc(t('Add','添加'))}</button></form>
          </div>
        </div>
      </div>
    `;
    bindPartyInviteCard(document.getElementById('partyInviteCard'), { code: activeCode, isTv: ui.tvMode, inModal: false });
    el.querySelectorAll('[data-open-seat]').forEach(btn => {
      btn.onclick = () => {
        const inp = document.getElementById('roomAddInput');
        if (inp) { inp.scrollIntoView({ behavior: 'smooth', block: 'center' }); inp.focus(); }
      };
    });
    const jumpJoinBtn = document.getElementById('btnQuickJumpJoin');
    if (jumpJoinBtn) jumpJoinBtn.onclick = () => {
      safeSFX.tap();
      const inp = document.getElementById('joinCodeInput');
      if (inp) { inp.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' }); inp.focus(); }
    };
    const jIn = document.getElementById('joinCodeInput');
    const submitManualJoin = () => {
      if (ui.joinInput.length !== 4) return;
      state.roomCode = ui.joinInput; saveState(); safeSFX.win(); ui.joinInput = '';
      ui.hostedGameSlug = null;
      ui.inviteCopyFallback = null;
      if (live && live.connect) { bindLiveEvents(); live.connect({ roomCode: state.roomCode, name: state.profileName, avatarIdx: state.profileAvatarIdx, role: 'player' }); }
      renderRoomView();
      scrollTopInstant();
    };
    jIn.addEventListener('input', () => { ui.joinInput = jIn.value.toUpperCase().replace(/[^A-Z2-9]/g,'').slice(0,4); jIn.value = ui.joinInput; el.querySelectorAll('.cl-code-slot').forEach((s,i)=>{ const ch = ui.joinInput[i]; s.textContent = ch || '—'; s.classList.toggle('is-filled', Boolean(ch)); }); });
    jIn.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); submitManualJoin(); } });
    document.getElementById('joinCodeSubmit').onclick = submitManualJoin;
    document.getElementById('liveConnectBtn').onclick = () => {
      if (!live) { showToast(t('Live room module unavailable','联机模块暂未加载')); return; }
      bindLiveEvents();
      if (st.connected) { live.disconnect(); showToast(t('Disconnected from live room','已断开联机')); }
      else { live.connect({ roomCode: state.roomCode, name: state.profileName, avatarIdx: state.profileAvatarIdx, role: 'host' }); showToast(t('Connecting live room…','正在开启联机…')); }
      setTimeout(renderRoomView, 80);
    };
    document.getElementById('hostCopyJoinBtn').onclick = () => copyText(getInviteBundle(activeCode).shortUrl, t('Copied short join link','已复制简短加入链接'), null, raw => showInviteCopyFallback(raw, 'link'));
    document.getElementById('hostCopyAudBtn').onclick = () => copyText(audUrl, t('Copied audience link','已复制观众席链接'), null, raw => showInviteCopyFallback(raw, 'audience'));
    document.getElementById('hostOpenTvBtn').onclick = () => {
      if (location.protocol === 'http:' || location.protocol === 'https:') window.open(tvUrl, '_blank', 'noopener');
      else { toggleTvMode(true); showToast(t('TV Mode enabled','已开启电视大屏模式')); }
    };
    const eyesBtn = document.getElementById('hostEyesUpBtn');
    if (eyesBtn) eyesBtn.onclick = () => {
      if (live && live.sendEyesUp) live.sendEyesUp('Eyes on the big screen!', '抬头看客厅大屏！');
      showEyesUpOverlay('Eyes on the big screen!', '抬头看客厅大屏！');
    };
    document.getElementById('hostCopyBtn').onclick = () => copyText(activeCode, t(`Copied room code ${activeCode}`,`已复制房间码 ${activeCode}`), null, raw => showInviteCopyFallback(raw, 'code'));
    document.getElementById('hostNewBtn').onclick = () => {
      const curSt = getLiveStatus();
      if (curSt.connected && curSt.role !== 'host') {
        openOverlay({ type: 'hostLeaveConfirm', game: null, currentCode: curSt.roomCode || activeCode, currentRole: curSt.role });
        return;
      }
      state.roomCode = pickDistinctRoomCode(curSt.roomCode || state.roomCode);
      ui.inviteCopyFallback = null;
      saveState();
      safeSFX.spin();
      if (curSt.connected && live && typeof live.connect === 'function') {
        live.disconnect();
        bindLiveEvents();
        live.connect({ roomCode: state.roomCode, name: state.profileName, avatarIdx: state.profileAvatarIdx, role: 'host' });
      }
      renderRoomView();
    };
    document.getElementById('roomResetScores').onclick = () => { state.scores = state.players.map(() => 0); saveState(); renderRoomView(); };
    document.getElementById('roomOpenStudioBtn').onclick = () => { safeSFX.tap(); openOverlay({ type: 'deckStudio' }); };
    document.getElementById('roomImportDeckForm').onsubmit = e => {
      e.preventDefault();
      const raw = document.getElementById('roomImportDeckInput').value.trim();
      const hashPart = raw.includes('#deck=') ? raw.slice(raw.indexOf('#deck=')) : (raw.startsWith('deck=') ? `#${raw}` : `#deck=${raw}`);
      const imported = V10() && V10().decks && V10().decks.importFromHash ? V10().decks.importFromHash(hashPart) : null;
      if (imported) openOverlay({ type: 'deckImport', deck: imported });
      else showToast(t('Invalid deck link','无效的词库分享链接'));
    };
    el.querySelectorAll('.cl-roster-row').forEach(row => {
      const i = Number(row.dataset.pidx), ni = row.querySelector('.cl-rname');
      ni.onchange = () => { const c = ni.value.trim().slice(0,20); if (c) { state.players[i] = c; saveState(); } else ni.value = state.players[i]; };
      row.querySelector('.cl-radd').onclick = () => { safeSFX.tap(); addScore(i,1); renderRoomView(); };
      row.querySelector('.cl-rdel').onclick = () => { if (state.players.length<=2) return; state.players.splice(i,1); state.scores.splice(i,1); saveState(); renderRoomView(); };
    });
    document.getElementById('roomAddForm').onsubmit = e => { e.preventDefault(); if (state.players.length>=12) return; const val = document.getElementById('roomAddInput').value.trim().slice(0,20); if (!val) return; state.players.push(val); state.scores.push(0); saveState(); renderRoomView(); };
  }

  function renderSavedView() {
    const el = document.getElementById('savedView'); if (!el) return;
    const favGames = state.favorites.map(s => GAMES.find(g => g.slug === s)).filter(Boolean);
    const recentGames = state.recent.map(s => GAMES.find(g => g.slug === s)).filter(Boolean);
    el.innerHTML = `
      <div style="text-align:center;margin-bottom:24px;"><h1 style="margin:0 0 6px;font-family:var(--font-display,'Fraunces',Georgia,serif);font-size:clamp(30px,4vw,44px);">${esc(t('Saved & recent','收藏与最近'))}</h1><p style="margin:0;color:var(--cl-muted);">${esc(t('Bookmark your go-to games for instant table setup.','收藏你的常玩游戏，下次聚会一键开局。'))}</p></div>
      <section class="cl-sec"><div class="cl-sec-head"><h2>${esc(t(`Saved (${favGames.length})`,`我的收藏 (${favGames.length})`))}</h2></div><div class="cl-tile-grid">${favGames.length?favGames.map(g=>tileHtml(g)).join(''):`<div class="cl-empty-box">${esc(t('No favourites yet — tap any game and hit Favourite.','还没有收藏，点击任意游戏即可收藏。'))}</div>`}</div></section>
      <section class="cl-sec"><div class="cl-sec-head"><h2>${esc(t('Played lately','最近玩过'))}</h2></div><div class="cl-tile-grid">${recentGames.map(g=>tileHtml(g)).join('')}</div></section>
    `;
    bindTiles(el);
  }

  function renderDock() {
    const dock = document.getElementById('clBottomDock'); if (!dock) return;
    if (ui.currentGame) { dock.style.display = 'none'; return; }
    dock.style.display = '';
    const remaining = Math.max(0, DAILY_GAMES.length - state.dailyTodaySlugs.length);
    const items = [['games',icon('gamepad','◆'),v('nav.games','Games','游戏'),0], ['daily',icon('calendar','◇'),v('nav.daily','Daily','每日'),remaining], ['room',icon('door','○'),v('nav.room','Room','房间'),0], ['saved',icon('bookmark','★'),v('nav.saved','Saved','收藏'),0]];
    dock.innerHTML = items.map(([id,ico,lbl,badge])=>`<button type="button" class="cl-dock-tab cl-dock-btn ${ui.activeTab===id?'is-active':''}" data-dock-tab="${id}"><span class="cl-icon-s" style="width:18px;height:18px;">${ico}</span><span>${esc(lbl)}</span>${badge>0?`<span class="cl-dock-badge">${badge}</span>`:''}</button>`).join('');
    dock.querySelectorAll('[data-dock-tab]').forEach(btn => { btn.onclick = () => { safeSFX.tap(); switchTab(btn.dataset.dockTab); }; });
  }

  // Inactive views stay mounted, but their headings are rebuilt on entry.
  function showView(activeId) {
    for (const id of ['lobbyView', 'dailyView', 'roomView', 'savedView', 'stageView']) {
      const view = document.getElementById(id);
      if (!view) continue;
      view.style.display = id === activeId ? 'block' : 'none';
      if (id !== activeId) view.querySelector('h1')?.remove();
    }
  }

  function switchTab(tab) {
    ui.activeTab = tab; ui.openDropdown = null; ui.audioPopoverOpen = false; ui.rulesDrawerOpen = false;
    closeAudioPopover(); closeRulesDrawer();
    document.body.classList.remove('is-in-stage', 'is-controller-mode');
    document.body.removeAttribute('data-stage-theme');
    document.body.removeAttribute('data-world');
    closeTableMenu();
    hideHostCorner();
    safeBGM.setWorld('hub');
    const atmo = ATMO();
    if (atmo) {
      try {
        if (atmo.setDanger) atmo.setDanger(0);
        if (atmo.setTheme) atmo.setTheme(state.theme);
      } catch (_) { /* optional */ }
    }
    const appShell = document.getElementById('clApp');
    if (appShell) { appShell.classList.toggle('has-cinema', tab === 'games'); appShell.classList.toggle('sub-page', tab !== 'games'); }
    showView(tab === 'games' ? 'lobbyView' : `${tab}View`);
    if (tab !== 'games' && tab !== 'daily') { clearInterval(ui.dailyClockTimer); ui.dailyClockTimer = null; }
    removeReactionBar();
    syncTvCornerBadge();
    renderTopbar();
    if (tab === 'games') { renderLobby(); renderCinemaHero(); }
    else renderCinemaHero();
    if (tab === 'daily') renderDailyView();
    if (tab === 'room') renderRoomView();
    if (tab === 'saved') renderSavedView();
    renderDock(); scrollTopInstant();
  }

  // Sound Booth Audio Mixer Popover
  function closeAudioPopover() {
    ui.audioPopoverOpen = false;
    const p = document.getElementById('clAudioPopover'); if (p) p.remove();
  }
  function renderAudioPopoverContent(p) {
    if (!p) return;
    const curWorld = ui.currentGame ? worldFor(ui.currentGame) : 'hub';
    const meta = safeBGM.getTrackMeta(curWorld);
    const bgmOn = safeBGM.isPlaying();
    const bgmPct = Math.round(state.bgmVolume * 100);
    const sfxPct = Math.round(state.sfxVolume * 100);
    p.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:2px;">
        <strong style="font-family:var(--font-display,'Fraunces',Georgia,serif);font-size:17px;color:#F7F0E4;">${esc(v('audioMixer.title','Sound Booth','音效混音台'))}</strong>
        <button type="button" class="cl-chrome-btn" id="audClose" aria-label="${esc(t('Close','关闭'))}" style="width:28px;height:28px;color:#F7F0E4;border-color:rgba(247,240,228,0.24);background:rgba(247,240,228,0.10);flex-shrink:0;">${icon('close','×')}</button>
      </div>
      <div class="cl-bgm-track-badge">
        <span>♪ ${esc(t(meta.en, meta.zh))}</span>
        <small>${esc(String(meta.bpm || 82))} BPM</small>
      </div>
      <div class="cl-audio-row" style="flex-direction:column;align-items:stretch;gap:6px;">
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;">
          <span>${esc(t('Music (BGM)','背景音乐'))}</span>
          <div style="display:flex;align-items:center;gap:8px;">
            <strong id="audBgmLbl" style="color:#F7F0E4;font-variant-numeric:tabular-nums;">${bgmPct}%</strong>
            <button type="button" class="cl-chip ${bgmOn?'is-active':''}" id="audBgmBtn" style="padding:3px 10px;font-size:11.5px;">${bgmOn?esc(t('On','开')):esc(t('Off','关'))}</button>
          </div>
        </div>
        <input type="range" id="audBgmRange" min="0" max="100" value="${bgmPct}" style="width:100%;accent-color:#F4C35C;">
      </div>
      <div class="cl-audio-row" style="flex-direction:column;align-items:stretch;gap:6px;">
        <div style="display:flex;justify-content:space-between;font-size:12.5px;"><span>${esc(v('audioMixer.sfxVolume','SFX Volume','音效音量'))}</span><strong id="audVolLbl" style="color:#F7F0E4;font-variant-numeric:tabular-nums;">${sfxPct}%</strong></div>
        <input type="range" id="audVolRange" min="0" max="100" value="${sfxPct}" style="width:100%;accent-color:#F4C35C;">
      </div>
      <div class="cl-audio-row">
        <span style="font-size:13px;">${esc(v('audioMixer.tensionLabel','Tension Heartbeat','倒计时心跳声'))}</span>
        <button type="button" class="cl-chip ${state.tensionAudio?'is-active':''}" id="audTensionBtn" style="padding:4px 12px;font-size:12px;">${state.tensionAudio?esc(t('On','开')):esc(t('Off','关'))}</button>
      </div>
      <div class="cl-audio-row">
        <span style="font-size:13px;">${esc(v('v11.booth.ambience','Room Ambience (Vinyl & Hearth)','环境白噪（黑胶与壁炉）'))}</span>
        <button type="button" class="cl-chip ${(ART.BGM && ART.BGM.isAmbienceEnabled && ART.BGM.isAmbienceEnabled())?'is-active':''}" id="audAmbBtn" style="padding:4px 12px;font-size:12px;">${(ART.BGM && ART.BGM.isAmbienceEnabled && ART.BGM.isAmbienceEnabled())?esc(t('On','开')):esc(t('Off','关'))}</button>
      </div>
      <div class="cl-audio-row">
        <span style="font-size:13px;">${esc(v('v11.booth.particles','Live Lighting & Particles','动态光影与粒子'))}</span>
        <button type="button" class="cl-chip ${(ATMO() && ATMO().isEnabled && ATMO().isEnabled())?'is-active':''}" id="audAtmoBtn" style="padding:4px 12px;font-size:12px;">${(ATMO() && ATMO().isEnabled && ATMO().isEnabled())?esc(t('On','开')):esc(t('Off','关'))}</button>
      </div>
      <div class="cl-audio-row">
        <span style="font-size:13px;">${esc(v('audioMixer.muteAll','Mute All','全局静音'))}</span>
        <button type="button" class="cl-chip ${state.muted?'is-active':''}" id="audMuteBtn" style="padding:4px 12px;font-size:12px;">${state.muted?esc(t('Muted','已静音')):esc(t('Live','开启中'))}</button>
      </div>
    `;
    document.getElementById('audClose').onclick = closeAudioPopover;
    const ambBtn = document.getElementById('audAmbBtn');
    if (ambBtn) ambBtn.onclick = () => {
      if (ART.BGM && ART.BGM.setAmbienceEnabled) {
        const next = !(ART.BGM.isAmbienceEnabled && ART.BGM.isAmbienceEnabled());
        ART.BGM.setAmbienceEnabled(next);
      }
      renderAudioPopoverContent(p);
    };
    const atmoBtn = document.getElementById('audAtmoBtn');
    if (atmoBtn) atmoBtn.onclick = () => {
      const a = ATMO();
      if (a && a.setEnabled) a.setEnabled(!(a.isEnabled && a.isEnabled()));
      renderAudioPopoverContent(p);
    };
    document.getElementById('audBgmBtn').onclick = () => {
      if (safeBGM.isPlaying()) {
        safeBGM.setEnabled(false);
      } else {
        if (state.muted) safeSFX.setMuted(false);
        safeBGM.setEnabled(true);
        safeBGM.setWorld(curWorld);
        safeBGM.start();
      }
      renderTopbar();
      if (ui.currentGame) renderStageChrome(ui.currentGame);
      renderAudioPopoverContent(p);
    };
    document.getElementById('audBgmRange').oninput = e => {
      const pct = Number(e.target.value) || 0;
      safeBGM.setVolume(pct / 100);
      document.getElementById('audBgmLbl').textContent = `${pct}%`;
    };
    document.getElementById('audVolRange').oninput = e => {
      const pct = Number(e.target.value) || 0;
      safeSFX.setSfxVolume(pct / 100);
      document.getElementById('audVolLbl').textContent = `${pct}%`;
    };
    document.getElementById('audTensionBtn').onclick = () => {
      safeSFX.setTensionAudio(!state.tensionAudio);
      renderAudioPopoverContent(p);
    };
    document.getElementById('audMuteBtn').onclick = () => {
      safeSFX.setMuted(!state.muted);
      if (!state.muted && state.bgmEnabled) {
        safeBGM.setWorld(curWorld);
        safeBGM.start();
      }
      renderTopbar();
      if (ui.currentGame) renderStageChrome(ui.currentGame);
      renderAudioPopoverContent(p);
    };
  }
  function toggleAudioPopover() {
    if (ui.audioPopoverOpen) { closeAudioPopover(); return; }
    ui.audioPopoverOpen = true;
    closeRulesDrawer();
    let p = document.getElementById('clAudioPopover');
    if (!p) { p = document.createElement('div'); p.id = 'clAudioPopover'; p.className = 'cl-audio-popover'; document.body.appendChild(p); }
    renderAudioPopoverContent(p);
  }

  // House Rules Drawer
  function closeRulesDrawer() {
    ui.rulesDrawerOpen = false;
    const bg = document.getElementById('clRulesBackdrop'); if (bg) bg.remove();
    const d = document.getElementById('clRulesDrawer'); if (d) d.remove();
  }
  function openRulesDrawer() {
    const g = ui.currentGame; if (!g) return;
    ui.rulesDrawerOpen = true;
    closeAudioPopover();
    const schema = getHouseRuleSchema(g);
    const curRules = getHouseRulesForGame(g);
    let bg = document.getElementById('clRulesBackdrop');
    if (!bg) {
      bg = document.createElement('div');
      bg.id = 'clRulesBackdrop';
      bg.className = 'cl-rules-backdrop';
      bg.onclick = closeRulesDrawer;
      document.body.appendChild(bg);
    }
    let d = document.getElementById('clRulesDrawer');
    if (!d) { d = document.createElement('aside'); d.id = 'clRulesDrawer'; d.className = 'cl-rules-drawer'; document.body.appendChild(d); }
    d.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;padding-bottom:12px;border-bottom:1px solid var(--cl-border,rgba(247,240,228,0.14));gap:12px;">
        <h2 style="margin:0;font-family:var(--font-display,'Fraunces',Georgia,serif);font-size:22px;color:#F7F0E4;">${esc(v('houseRules.title','House Rules','自定义规则'))}</h2>
        <button type="button" class="cl-chrome-btn" id="rulesClose" aria-label="${esc(t('Close','关闭'))}" style="width:32px;height:32px;color:#F7F0E4;border-color:rgba(247,240,228,0.24);background:rgba(247,240,228,0.10);position:static;flex-shrink:0;">${icon('close','×')}</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:14px;">
        ${schema.length ? schema.map(r => `
          <div class="cl-rule-row">
            <div class="cl-rule-label">${esc(t(r.labelEn, r.labelZh))}</div>
            <div class="cl-rule-seg">
              ${r.options.map(opt => `<button type="button" class="cl-rule-opt ${String(curRules[r.key]) === String(opt.val) ? 'is-active' : ''}" data-rk="${esc(r.key)}" data-rv="${esc(JSON.stringify(opt.val))}">${esc(t(opt.en, opt.zh))}</button>`).join('')}
            </div>
          </div>
        `).join('') : `<p style="color:var(--cl-muted);font-size:13.5px;">${esc(t('Default rules tuned for balanced party play.','默认规则已为聚会平衡调校。'))}</p>`}
      </div>
      <button type="button" class="cl-cta-gold" id="rulesApplyBtn" style="margin-top:22px;">${esc(t('Apply & Restart Round','应用并重开本局'))}</button>
    `;
    document.getElementById('rulesClose').onclick = closeRulesDrawer;
    d.querySelectorAll('[data-rk]').forEach(btn => {
      btn.onclick = () => {
        let parsed = btn.dataset.rv;
        try { parsed = JSON.parse(btn.dataset.rv); } catch (_) { /* string fallback */ }
        setHouseRule(g.slug, btn.dataset.rk, parsed);
        safeSFX.press();
        openRulesDrawer();
      };
    });
    document.getElementById('rulesApplyBtn').onclick = () => { closeRulesDrawer(); ui.stageInteracted = false; mountEngine(g); showToast(t('House rules applied','规则已生效')); };
  }

  function showEyesUpOverlay(headlineEn, headlineZh) {
    let ov = document.getElementById('clEyesUpOverlay');
    if (ov) ov.remove();
    ov = document.createElement('div');
    ov.id = 'clEyesUpOverlay';
    ov.className = 'cl-eyes-up-overlay';
    ov.setAttribute('role', 'alert');
    ov.innerHTML = `<div style="text-align:center;padding:24px;"><div style="font-size:46px;margin-bottom:8px;">👀</div><strong style="display:block;font-family:var(--font-display,'Fraunces',Georgia,serif);font-size:clamp(26px,5vw,42px);">${esc(t(headlineEn || 'Eyes on the Big Screen!', headlineZh || '抬头看客厅大屏！'))}</strong></div>`;
    ov.onclick = () => { clearTimeout(ui.eyesUpTimer); ov.remove(); };
    document.body.appendChild(ov);
    safeSFX.fanfare();
    clearTimeout(ui.eyesUpTimer);
    ui.eyesUpTimer = setTimeout(() => { if (ov.parentNode) ov.remove(); }, 3200);
  }

  function showSoundboardStamp(clip, fromName) {
    const meta = getSoundboardClips().find(c => c.id === clip) || SOUNDBOARD_FALLBACK.find(c => c.id === clip) || { emoji: '📣', stampEn: String(clip || '').toUpperCase(), stampZh: String(clip || '') };
    const old = document.querySelector('.cl-sb-stamp');
    if (old) old.remove();
    const el = document.createElement('div');
    el.className = 'cl-sb-stamp';
    el.setAttribute('data-soundboard-stamp', clip);
    el.setAttribute('role', 'status');
    el.innerHTML = `${esc(meta.emoji || '📣')} ${esc(t(meta.stampEn || clip, meta.stampZh || clip))}${fromName ? `<small>${esc(fromName)}</small>` : ''}`;
    document.body.appendChild(el);
    setTimeout(() => { if (el.parentNode) el.remove(); }, 1380);
  }
  function playSoundboardClip(clip, fromName) {
    const meta = getSoundboardClips().find(c => c.id === clip) || SOUNDBOARD_FALLBACK.find(c => c.id === clip);
    const id = meta ? meta.id : String(clip || 'rimshot');
    try {
      if (ART.SFX && typeof ART.SFX.soundboard === 'function') ART.SFX.soundboard(id);
      else if (ART.SOUNDBOARD && typeof ART.SOUNDBOARD.play === 'function') ART.SOUNDBOARD.play(id);
      else safeSFX.tap();
    } catch (_) { /* optional */ }
    const atmo = ATMO();
    if (atmo && typeof atmo.triggerSoundboardFx === 'function') {
      try { atmo.triggerSoundboardFx(id, fromName || ''); } catch (_) { /* optional */ }
    }
    showSoundboardStamp(id, fromName || '');
    if (window.CL_HOST && typeof window.CL_HOST.react === 'function') {
      const moodMap = { rimshot: 'roast', crickets: 'roast', gavel: 'suspense', gasp: 'shock', airhorn: 'hype', tada: 'celebrate' };
      window.CL_HOST.react((meta && meta.mood) || moodMap[id] || 'hype');
    }
  }
  function maybeAutoFollowLiveGame() {
    const live = LIVE();
    const st = getLiveStatus();
    if (!st.connected) return;
    if (live && typeof live.isHost === 'function' && live.isHost()) return;
    if (st.role === 'host') return;
    const rawSlug = st.activeGameSlug;
    if (!rawSlug) return;
    const slug = resolveSlug(rawSlug);
    const g = GAMES.find(x => x.slug === slug);
    if (!g) return;
    if (ui.currentGame && ui.currentGame.slug === g.slug) return;
    launchGame(g, false, { fromLive: true, skipCurtain: true });
  }

  function bindLiveEvents() {
    if (ui.liveBound) return;
    const live = LIVE();
    if (!live || typeof live.on !== 'function') return;
    ui.liveBound = true;
    live.on('react', ev => {
      if (!ev || !ev.emoji) return;
      spawnReaction(ev.emoji, ev.senderName || '');
    });
    live.on('soundboard', ev => {
      if (!ev || !ev.clip) return;
      playSoundboardClip(ev.clip, ev.fromName || ev.senderName || '');
    });
    live.on('game_ended', () => {
      if (getLiveMode() === 'host') return;
      ui.playlist = null;
      ui.activeTab = 'room';
      if (ui.overlay) closeOverlay();
      if (ui.currentGame) exitToHub();
    });
    live.on('game_switch', ev => {
      const slug = resolveSlug(ev && (ev.slug || ev.gameSlug));
      const g = slug && GAMES.find(x => x.slug === slug);
      if (!g) return;
      if (ui.overlay && ui.overlay.type === 'voteNext') closeOverlay();
      if (ui.currentGame && ui.currentGame.slug === g.slug) return;
      showToast(t(`Switching to ${g.name}…`, `正在切换至 ${gameTitle(g)}…`));
      launchGame(g, state.playMode === 'bots', { fromLive: true, skipCurtain: true });
    });
    live.on('custom_deck_sync', ev => {
      const dk = ev && ev.customDeck;
      if (dk && dk.deckName) showToast(t(`Live custom deck loaded: ${dk.deckName}`, `已加载自定义题库：${dk.deckName}`));
      try { window.dispatchEvent(new CustomEvent('cl:custom-deck-sync', { detail: ev || {} })); } catch (_) {}
    });
    live.on('host_queue_sync', ev => {
      try { window.dispatchEvent(new CustomEvent('cl:host-queue-sync', { detail: ev || {} })); } catch (_) {}
    });
    live.on('host_control', ev => {
      const ctrl = (ev && ev.hostControls) || (live.getHostControls && live.getHostControls()) || null;
      if (ctrl && document.body) {
        document.body.classList.toggle('cl-stage-ad-free', Boolean(ctrl.adFreeStage));
        document.body.classList.toggle('cl-pg-locked', Boolean(ctrl.pgLock));
        syncTvCornerBadge();
      }
      try { window.dispatchEvent(new CustomEvent('cl:host-control', { detail: ev || {} })); } catch (_) {}
    });
    live.on('status', st => {
      const ctrl = st && st.hostControls;
      if (ctrl && document.body) {
        document.body.classList.toggle('cl-stage-ad-free', Boolean(ctrl.adFreeStage));
        document.body.classList.toggle('cl-pg-locked', Boolean(ctrl.pgLock));
      }
    });
    live.on('eyes_up', ev => {
      showEyesUpOverlay(ev && ev.headlineEn, ev && ev.headlineZh);
    });
    live.on('vote_update', ev => {
      ui.liveVoteState = ev || null;
      if (ui.overlay && ui.overlay.type === 'voteNext') renderOverlay();
    });
    live.on('error', ev => {
      if (!ev) return;
      if (ev.code === 'soundboard_cooldown') {
        showToast(t('Soundboard cooling down…', '音效按钮冷却中…'));
      } else if (ev.message) {
        showToast(String(ev.message));
      }
    });
    const refreshLiveViews = () => {
      const stNow = getLiveStatus();
      if (ui.pendingHostBroadcastSlug && ui.currentGame && ui.currentGame.slug === ui.pendingHostBroadcastSlug && stNow.connected && stNow.role === 'host') {
        const toSend = ui.pendingHostBroadcastSlug;
        ui.pendingHostBroadcastSlug = null;
        if (live && typeof live.switchGame === 'function') {
          try { live.switchGame(toSend); } catch (_) { /* ignore */ }
        }
      }
      const hadManualFocus = document.activeElement && document.activeElement.id === 'clManualCopyText';
      if (ui.activeTab === 'room' && !ui.currentGame) {
        renderRoomView();
        if (hadManualFocus) selectManualCopyEl('clManualCopyText');
      }
      if (ui.currentGame) {
        document.body.classList.toggle('is-controller-mode', (() => { const m = getLiveMode(); return m === 'controller' || m === 'audience'; })());
        renderStageChrome(ui.currentGame);
      }
      if (ui.tvMode) syncTvCornerBadge();
      maybeAutoFollowLiveGame();
    };
    live.on('sync', refreshLiveViews);
    live.on('roster', refreshLiveViews);
    live.on('status', refreshLiveViews);
  }

  function openChallengeShare(opts) {
    const api = V10();
    const g = GAMES.find(x => x.slug === (opts && opts.slug)) || ui.currentGame || GAMES[0];
    const url = (api && api.challenge && api.challenge.createUrl)
      ? api.challenge.createUrl(Object.assign({ slug: g.slug, sender: state.profileName, avatarIdx: state.profileAvatarIdx, labelEn: g.name, labelZh: g.nameZh || g.name }, opts || {}))
      : `${location.href.split('#')[0]}#challenge=${encodeURIComponent(g.slug)}`;
    openOverlay({ type: 'challengeShare', game: g, url, opts: opts || {} });
  }
  function openAsyncPass(opts) {
    const api = V10();
    const g = GAMES.find(x => x.slug === (opts && opts.slug)) || ui.currentGame || GAMES[0];
    const url = (api && api.asyncTurn && api.asyncTurn.createUrl)
      ? api.asyncTurn.createUrl(Object.assign({ slug: g.slug, sender: state.profileName, avatarIdx: state.profileAvatarIdx }, opts || {}))
      : `${location.href.split('#')[0]}#async=${encodeURIComponent(g.slug)}`;
    openOverlay({ type: 'asyncPass', game: g, url, opts: opts || {} });
  }
  function openVoteNextGame() {
    openOverlay({ type: 'voteNext' });
  }
  function showDuelVerdict(ch, myResult) {
    const api = V10();
    const verdict = (api && api.challenge && api.challenge.evaluateDuel)
      ? api.challenge.evaluateDuel(ch, Object.assign({ sender: state.profileName }, myResult || {}))
      : { won: true, tied: false, margin: 0, headlineEn: 'Challenge Complete!', headlineZh: '挑战完成！', detailEn: '', detailZh: '', counterUrl: '' };
    ui.activeChallenge = null;
    openOverlay({ type: 'duelVerdict', challenge: ch, verdict });
  }

  function spawnReaction(emoji, senderName) {
    const b = document.createElement('div');
    b.className = senderName ? 'cl-react-float cl-react-float-tagged' : 'cl-react-float';
    b.textContent = senderName ? `${emoji} ${senderName}` : emoji;
    const bar = document.getElementById('clReactBar');
    let baseLeft = 24;
    if (bar) {
      const r = bar.getBoundingClientRect();
      if (r.width > 0) baseLeft = r.left + Math.max(0, (r.width - 36) / 2);
    }
    const jitter = Math.floor(Math.random() * 36) - 18;
    const clamped = Math.max(8, Math.min(window.innerWidth - (senderName ? 130 : 44), Math.round(baseLeft + jitter)));
    b.style.left = `${clamped}px`;
    document.body.appendChild(b);
    try {
      if (ART.SFX && typeof ART.SFX.reactPop === 'function') ART.SFX.reactPop(emoji);
      else safeSFX.tap();
    } catch (_) { safeSFX.tap(); }
    const atmo = ATMO();
    if (atmo) {
      try {
        if (ui.activeTab === 'room' && !ui.currentGame) {
          const tent = document.querySelector('.cl-table-tent');
          if (tent && atmo.burstFromEl) atmo.burstFromEl(tent, 'spark');
        } else if (bar && atmo.burstFromEl) {
          atmo.burstFromEl(bar, 'spark');
        }
        if (atmo.screenShake) atmo.screenShake(3, 140);
      } catch (_) { /* optional */ }
    }
    setTimeout(() => b.remove(), 1450);
  }
  function triggerSoundboardPad(clip, containerEl) {
    if (!clip) return;
    const live = LIVE();
    const st = getLiveStatus();
    const now = Date.now();
    const isCooling = now < ui.sbCooldownUntil;
    if (st.connected && live && typeof live.sendSoundboard === 'function') {
      if (!isCooling) {
        ui.sbCooldownUntil = now + 1200;
        if (containerEl) {
          containerEl.classList.add('is-cooling');
          setTimeout(() => { if (Date.now() >= ui.sbCooldownUntil) containerEl.classList.remove('is-cooling'); }, 1220);
        }
      }
      live.sendSoundboard(clip);
      return;
    }
    if (isCooling) {
      showToast(t('Soundboard cooling down…', '音效按钮冷却中…'));
      return;
    }
    ui.sbCooldownUntil = now + 1200;
    if (containerEl) {
      containerEl.classList.add('is-cooling');
      setTimeout(() => { if (Date.now() >= ui.sbCooldownUntil) containerEl.classList.remove('is-cooling'); }, 1220);
    }
    playSoundboardClip(clip, '');
  }

  function ensureReactionBar() {
    if (ui.currentGame && ui.currentGame.engine === 'E09') { removeReactionBar(); return; }
    let bar = document.getElementById('clReactBar');
    if (!bar) {
      const clips = getSoundboardClips();
      bar = document.createElement('div'); bar.id = 'clReactBar'; bar.className = 'cl-react-bar';
      const tray = `<div class="cl-react-tray">${['🔥','😂','🤯','👏','🍅','🎉'].map(em => `<button type="button" class="cl-react-btn" data-react="${em}">${em}</button>`).join('')}</div>`;
      const sbToggle = `<button type="button" class="cl-sb-toggle" id="btnSoundboardToggle" aria-expanded="false" aria-controls="clSoundboardTray" aria-label="${esc(t('Toggle party soundboard','展开音效台'))}">SFX</button>`;
      const sbTray = `<div class="cl-soundboard-tray" id="clSoundboardTray" role="group" aria-label="${esc(t('Party soundboard','派对音效台'))}">${clips.map(c => `<button type="button" class="cl-sb-pad" data-soundboard-clip="${esc(c.id)}" aria-label="${esc(t(c.labelEn, c.labelZh))}"><span class="cl-sb-ico" aria-hidden="true">${esc(c.emoji)}</span><span class="cl-sb-lbl">${esc(t(c.labelEn, c.labelZh))}</span></button>`).join('')}</div>`;
      const toggle = `<button type="button" class="cl-react-toggle" aria-expanded="false" aria-label="${esc(t('Toggle live reactions','展开互动表情'))}">🔥</button>`;
      bar.innerHTML = toggle + tray + sbToggle + sbTray;
      const tgl = bar.querySelector('.cl-react-toggle');
      const sbBtn = bar.querySelector('#btnSoundboardToggle');
      const sbEl = bar.querySelector('#clSoundboardTray');
      tgl.onclick = e => {
        e.stopPropagation();
        const open = bar.classList.toggle('is-open');
        tgl.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open && sbEl) {
          ui.soundboardOpen = false;
          sbEl.classList.remove('is-open');
          if (sbBtn) sbBtn.setAttribute('aria-expanded', 'false');
        }
        safeSFX.tap();
      };
      if (sbBtn && sbEl) {
        sbBtn.onclick = e => {
          e.stopPropagation();
          ui.soundboardOpen = !ui.soundboardOpen;
          sbEl.classList.toggle('is-open', ui.soundboardOpen);
          sbBtn.setAttribute('aria-expanded', ui.soundboardOpen ? 'true' : 'false');
          if (ui.soundboardOpen) {
            bar.classList.remove('is-open');
            tgl.setAttribute('aria-expanded', 'false');
          }
          safeSFX.tap();
        };
      }
      bar.querySelectorAll('[data-react]').forEach(btn => {
        btn.onclick = () => {
          const em = btn.dataset.react;
          const live = LIVE();
          if (live && live.getStatus && live.getStatus().connected && live.sendReaction) {
            live.sendReaction(em, 'tap');
          } else {
            spawnReaction(em, '');
          }
          if (bar.classList.contains('is-open')) {
            bar.classList.remove('is-open');
            tgl.setAttribute('aria-expanded', 'false');
          }
        };
      });
      bar.querySelectorAll('[data-soundboard-clip]').forEach(btn => {
        btn.onclick = () => triggerSoundboardPad(btn.dataset.soundboardClip, sbEl);
      });
      document.body.appendChild(bar);
    }
    const label = t('Live reactions','实时互动表情');
    bar.setAttribute('aria-label', label);
    const tgl = bar.querySelector('.cl-react-toggle');
    if (tgl) tgl.setAttribute('aria-label', t('Toggle live reactions','展开互动表情'));
    const sbBtn = bar.querySelector('#btnSoundboardToggle');
    if (sbBtn) sbBtn.setAttribute('aria-label', t('Toggle party soundboard','展开音效台'));
    const clips = getSoundboardClips();
    bar.querySelectorAll('[data-soundboard-clip]').forEach(btn => {
      const c = clips.find(x => x.id === btn.dataset.soundboardClip);
      if (c) {
        btn.setAttribute('aria-label', t(c.labelEn, c.labelZh));
        const lbl = btn.querySelector('.cl-sb-lbl');
        if (lbl) lbl.textContent = t(c.labelEn, c.labelZh);
      }
    });
    bar.style.display = 'inline-flex';
  }
  function removeReactionBar() {
    const bar = document.getElementById('clReactBar');
    if (bar) {
      ui.soundboardOpen = false;
      bar.classList.remove('is-open');
      const sbEl = bar.querySelector('#clSoundboardTray');
      if (sbEl) sbEl.classList.remove('is-open');
      const tgl = bar.querySelector('.cl-react-toggle');
      if (tgl) tgl.setAttribute('aria-expanded', 'false');
      const sbBtn = bar.querySelector('#btnSoundboardToggle');
      if (sbBtn) sbBtn.setAttribute('aria-expanded', 'false');
      bar.style.display = 'none';
    }
  }

  function closeOverlay() { ui.overlay = null; const r = document.getElementById('clOverlayRoot'); if (r) r.innerHTML = ''; }
  function openOverlay(spec) { ui.overlay = spec; renderOverlay(); }
  const vibeDots = n => Array.from({ length: 5 }, (_, i) => `<span class="cl-vibe-dot ${i < n ? 'is-on' : ''}"></span>`).join('');

  function renderOverlay() {
    const root = document.getElementById('clOverlayRoot'); if (!root || !ui.overlay) { if (root) root.innerHTML = ''; return; }
    const ov = ui.overlay;
    if (ov.type === 'preview') {
      const g = ov.game, th = gameTheme(g), favOn = isFav(g.slug), [vL, vS, vSp] = ENGINE_VIBES[g.engine] || [4,3,4];
      const schema = getHouseRuleSchema(g).slice(0, 3);
      const curRules = getHouseRulesForGame(g);
      root.innerHTML = `
        <div class="cl-sheet-backdrop" id="ovBackdrop">
          <div class="cl-preview-card cl-preview-sheet" role="dialog" aria-modal="true" style="--accent:#F4C35C;--accent-soft:${th.soft};--accent-card:${th.card};">
            <div class="cl-preview-glow"></div>
            <button type="button" class="cl-chrome-btn" id="ovClose" style="position:absolute;top:16px;right:16px;width:32px;height:32px;z-index:2;">${icon('close','×')}</button>
            <div class="cl-preview-top">
              <div class="cl-preview-art">${cardArt(g)}</div>
              <div style="min-width:0;padding-right:28px;">
                <h2 style="margin:0;font-family:var(--font-display,'Fraunces',Georgia,serif);font-size:24px;">${esc(gameTitle(g))}</h2>
                <div class="cl-preview-pills"><span class="cl-mini-pill" style="color:var(--cl-gold-ink, #F4C35C);">${esc(cueText(g))}</span><span class="cl-mini-pill">${esc(formatPlayers(g))}</span><span class="cl-mini-pill">${esc(formatDuration(g))}</span></div>
              </div>
            </div>
            <p style="margin:0;font-size:14.5px;line-height:1.5;color:var(--cl-muted);">${esc(state.lang==='zh'?g.zhSummary:g.tagline)}</p>
            <div class="cl-vibe-meters">
              <div class="cl-vibe-row"><small>${esc(t('Laughs','欢乐'))}</small><div class="cl-vibe-dots">${vibeDots(vL)}</div></div>
              <div class="cl-vibe-row"><small>${esc(t('Strategy','策略'))}</small><div class="cl-vibe-dots">${vibeDots(vS)}</div></div>
              <div class="cl-vibe-row"><small>${esc(t('Speed','节奏'))}</small><div class="cl-vibe-dots">${vibeDots(vSp)}</div></div>
            </div>
            <div class="cl-preview-rules">
              <div class="cl-rule-row">
                <span class="cl-rule-label">${esc(t('Mode','模式'))}</span>
                <div class="cl-rule-seg">
                  ${[['bots',t('Solo vs Bots','单人打电脑')],['pass',t('Pass & Play','传阅同屏')],['tv',t('TV Host','客厅投屏')]].map(([m,l])=>`<button type="button" class="cl-rule-opt ${state.playMode===m?'is-active':''}" data-pm="${m}">${esc(l)}</button>`).join('')}
                </div>
              </div>
              ${schema.map(r => `
                <div class="cl-rule-row">
                  <span class="cl-rule-label">${esc(t(r.labelEn, r.labelZh))}</span>
                  <div class="cl-rule-seg">
                    ${r.options.map(opt => `<button type="button" class="cl-rule-opt ${String(curRules[r.key])===String(opt.val)?'is-active':''}" data-prk="${esc(r.key)}" data-prv="${esc(JSON.stringify(opt.val))}">${esc(t(opt.en, opt.zh))}</button>`).join('')}
                  </div>
                </div>
              `).join('')}
            </div>
            <div class="cl-cta-stack">
              <button type="button" class="cl-cta-gold cl-btn-gold cl-btn-3d" id="pvPlayBtn">${esc(t('Play Now','立即开玩'))}</button>
              <button type="button" class="cl-cta-secondary" id="pvTutBtn">${esc(t('4-Step Visual Tour','4 步视觉图解'))}</button>
            </div>
            <div class="cl-preview-actions">
              <button type="button" class="cl-chrome-btn cl-chrome-btn-pill" id="pvFavBtn" style="height:36px;"><span class="cl-icon-s" style="color:${favOn?'#F4C35C':'inherit'};">${icon('star',favOn?'★':'☆')}</span><span>${esc(favOn?t('Saved','已收藏'):t('Favourite','收藏'))}</span></button>
              <button type="button" class="cl-chrome-btn cl-chrome-btn-pill" id="pvShareBtn" style="height:36px;"><span class="cl-icon-s">${icon('share')}</span><span>${esc(t('Share','分享'))}</span></button>
            </div>
          </div>
        </div>
      `;
      document.getElementById('ovBackdrop').onclick = e => { if (e.target.id === 'ovBackdrop') closeOverlay(); };
      document.getElementById('ovClose').onclick = closeOverlay;
      root.querySelectorAll('[data-pm]').forEach(btn => { btn.onclick = () => { state.playMode = btn.dataset.pm; saveState(); safeSFX.press(); renderOverlay(); }; });
      root.querySelectorAll('[data-prk]').forEach(btn => { btn.onclick = () => { let val = btn.dataset.prv; try { val = JSON.parse(val); } catch (_) {} setHouseRule(g.slug, btn.dataset.prk, val); safeSFX.press(); renderOverlay(); }; });
      document.getElementById('pvPlayBtn').onclick = () => {
        ui.playlist = null; ui.dailyGauntlet = false; safeSFX.press(); closeOverlay();
        if (state.playMode === 'tv') toggleTvMode(true);
        launchGame(g, state.playMode === 'bots');
      };
      document.getElementById('pvTutBtn').onclick = () => { safeSFX.flip(); openOverlay({ type: 'tutorial', game: g, step: 0, returnToStage: false }); };
      document.getElementById('pvFavBtn').onclick = () => { toggleFav(g.slug); safeSFX.tap(); renderOverlay(); };
      document.getElementById('pvShareBtn').onclick = () => copyText(`CouchLobby — ${gameTitle(g)} (Room ${state.roomCode})`, t(`Copied invite for ${g.name}`,`已复制 ${gameTitle(g)} 邀请`));
      return;
    }
    if (ov.type === 'concierge') {
      const p = ui.conciergePrefs, list = buildPlaylist(p), roles = [t('Warmup','热身'), t('Main Event','重头戏'), t('Finale','压轴')];
      root.innerHTML = `<div class="cl-sheet-backdrop" id="ovBackdrop"><div class="cl-modal-card cl-concierge-modal" role="dialog" aria-modal="true"><button type="button" class="cl-chrome-btn" id="ovClose" style="position:absolute;top:16px;right:16px;width:32px;height:32px;">${icon('close','×')}</button><h2 style="margin:0 0 4px;font-family:var(--font-display,'Fraunces',Georgia,serif);font-size:24px;">${esc(t("Tonight's Game Night",'今晚聚会推荐清单'))}</h2><p style="margin:0 0 14px;font-size:13.5px;color:var(--cl-muted);">${esc(t('Pick your crew & vibe for an instant 3-game playlist.','选好人数与氛围，立刻生成 3 局连玩歌单。'))}</p><div class="cl-conc-group">${[['2','2'],['3-4','3–4'],['5+','5+']].map(([val,l])=>`<button type="button" class="cl-who-pill ${p.size===val?'is-active':''}" data-cs="size" data-cv="${val}">${esc(l)}</button>`).join('')}</div><div class="cl-conc-group">${[['laughs',t('Big Laughs','爆笑')],['deduction',t('Clever Deduction','烧脑推理')],['chill',t('Chill Brainy','轻松益智')],['quick',t('Quick 3-Min','极速3分钟')]].map(([val,l])=>`<button type="button" class="cl-who-pill ${p.vibe===val?'is-active':''}" data-cs="vibe" data-cv="${val}">${esc(l)}</button>`).join('')}</div><div class="cl-conc-group">${[['phone',t('One Phone','一部手机')],['tv',t('Living Room TV','客厅投屏')],['call',t('Video Call','视频连麦')]].map(([val,l])=>`<button type="button" class="cl-who-pill ${p.setting===val?'is-active':''}" data-cs="setting" data-cv="${val}">${esc(l)}</button>`).join('')}</div><div style="display:flex;flex-direction:column;gap:8px;margin:14px 0 18px;">${list.map((g,i)=>`<div class="cl-playlist-card"><div class="cl-playlist-card-art">${cardArt(g)}</div><div><div style="font-size:10.5px;font-weight:800;text-transform:uppercase;color:var(--cl-gold-ink, #F4C35C);">${i+1}. ${esc(roles[i])}</div><strong style="font-family:var(--font-display,'Fraunces',Georgia,serif);font-size:15.5px;">${esc(gameTitle(g))}</strong><div style="font-size:12px;color:var(--cl-muted);">${esc(cueText(g))} · ${esc(formatDuration(g))}</div></div></div>`).join('')}</div><button type="button" class="cl-cta-gold" id="startPlaylistBtn">${esc(t('Start Game Night','开始今晚 3 局连玩'))}</button></div></div>`;
      document.getElementById('ovBackdrop').onclick = e => { if (e.target.id === 'ovBackdrop') closeOverlay(); };
      document.getElementById('ovClose').onclick = closeOverlay;
      root.querySelectorAll('[data-cs]').forEach(btn => { btn.onclick = () => { ui.conciergePrefs[btn.dataset.cs] = btn.dataset.cv; safeSFX.tap(); renderOverlay(); }; });
      document.getElementById('startPlaylistBtn').onclick = () => {
        safeSFX.fanfare();
        closeOverlay();
        if (p.setting === 'tv') toggleTvMode(true);
        startNightPlaylist(list, { id: 'concierge-modal', titleEn: "Tonight's Game Night", titleZh: '今晚聚会三幕局' }, p.size === '2');
      };
      return;
    }
    if (ov.type === 'tutorial') {
      const g = ov.game, steps = tutorialSteps(g), idx = Math.max(0, Math.min(steps.length - 1, ov.step || 0)), cur = steps[idx];
      root.innerHTML = `<div class="cl-sheet-backdrop" id="ovBackdrop"><div class="cl-modal-card cl-tutorial-modal" role="dialog" aria-modal="true"><div class="cl-tut-dashes">${steps.map((_,i)=>`<div class="cl-tut-dash ${i<=idx?'is-active':''}"></div>`).join('')}</div><button type="button" class="cl-chrome-btn" id="ovClose" style="position:absolute;top:16px;right:16px;width:30px;height:30px;">${icon('close','×')}</button><div class="cl-tut-svg">${cur.svg || cardArt(g)}</div><h2 style="margin:0 0 6px;font-family:var(--font-display,'Fraunces',Georgia,serif);font-size:22px;">${esc(cur.title)}</h2><p style="margin:0 0 18px;font-size:14px;line-height:1.5;color:var(--cl-muted);">${esc(cur.body)}</p><div style="display:flex;gap:10px;justify-content:space-between;"><button type="button" class="cl-cta-secondary" id="tutBack" style="width:auto;padding:0 20px;" ${idx===0?'disabled':''}>${esc(t('Back','上一步'))}</button><button type="button" class="cl-cta-gold" id="tutNext" style="width:auto;padding:0 24px;">${idx===steps.length-1?esc(ov.returnToStage?t('Got it','知道了'):t("Let's play!",'开始玩！')):esc(t('Next','下一步'))}</button></div></div></div>`;
      document.getElementById('ovBackdrop').onclick = e => { if (e.target.id === 'ovBackdrop') closeOverlay(); };
      document.getElementById('ovClose').onclick = closeOverlay;
      document.getElementById('tutBack').onclick = () => { if (idx > 0) openOverlay({ ...ov, step: idx - 1 }); };
      document.getElementById('tutNext').onclick = () => { if (idx < steps.length - 1) openOverlay({ ...ov, step: idx + 1 }); else { closeOverlay(); if (!ov.returnToStage) launchGame(g, state.playMode === 'bots'); } };
      return;
    }
    if (ov.type === 'profile') {
      const api = V10();
      const pp = getPassport();
      const badges = (api && api.passport && api.passport.BADGES) || [];
      const frames = (api && api.passport && api.passport.FRAMES) || [
        { id: 'classic', labelEn: 'Classic', labelZh: '经典' },
        { id: 'brass', labelEn: 'Brass', labelZh: '黄铜' },
        { id: 'vermilion', labelEn: 'Vermilion', labelZh: '朱砂' },
        { id: 'emerald', labelEn: 'Emerald', labelZh: '祖母绿' },
        { id: 'starlight', labelEn: 'Starlight', labelZh: '星辉' }
      ];
      const unlockedFrames = new Set(pp.unlockedFrames || ['classic']);
      const unlockedBadges = new Set(pp.unlockedBadges || []);
      const freePerks = (api && api.supporter && api.supporter.FREE_PERKS) || [
        { en: 'All 100 original browser games', zh: '全部 100 款原创游戏永久免费' },
        { en: 'All 8 daily puzzles + 10-day archive', zh: '全部 8 道每日题与 10 天题库' },
        { en: 'Live rooms, QR join & challenge links', zh: '实时联机、扫码加入与挑战战书' }
      ];
      const passPerks = (api && api.supporter && api.supporter.PASS_PERKS) || [
        { en: 'Extra heirloom avatar frames & themes', zh: '更多典藏头像框与桌面主题' },
        { en: 'Priority supporter badge in live rooms', zh: '联机房间专属支持者徽章' },
        { en: 'Helps keep CouchLobby ad-free', zh: '支持 CouchLobby 保持零广告' }
      ];
      const tab = ui.passportTab || 'identity';
      const explored = Array.isArray(pp.uniqueSlugs) ? pp.uniqueSlugs.length : 0;
      const xpPct = Math.min(100, Math.round(((pp.xp || 0) % 200) / 2));

      root.innerHTML = `
        <div class="cl-sheet-backdrop" id="ovBackdrop">
          <div class="cl-modal-card cl-passport-modal cl-profile-sheet" role="dialog" aria-modal="true">
            <button type="button" class="cl-chrome-btn" id="ovClose" style="position:absolute;top:16px;right:16px;width:32px;height:32px;">${icon('close','×')}</button>
            <h2 style="margin:0 0 10px;font-family:var(--font-display,'Fraunces',Georgia,serif);font-size:24px;">${esc(t('Party Passport','派对护照'))}</h2>
            <div class="cl-passport-tabs" role="tablist">
              <button type="button" class="cl-passport-tab ${tab==='identity'?'is-active':''}" data-pp-tab="identity">${esc(t('Identity & Frames','身份与头像框'))}</button>
              <button type="button" class="cl-passport-tab ${tab==='passport'?'is-active':''}" data-pp-tab="passport">${esc(t('Passport & Badges','成就与数据'))}</button>
              <button type="button" class="cl-passport-tab ${tab==='supporter'?'is-active':''}" data-pp-tab="supporter">${esc(t('Supporter Atelier','支持者工坊'))}</button>
            </div>
            ${tab === 'identity' ? `
              <div style="display:flex;align-items:center;gap:14px;margin:14px 0;">
                <span id="profPreviewAvatar" class="cl-avatar-frame cl-avatar-frame--${esc(pp.equippedFrame || 'classic')}" style="display:inline-flex;border-radius:50%;padding:3px;">${avatarHtml(state.profileName,state.profileAvatarIdx,54)}</span>
                <input type="text" class="cl-input" id="profNameInput" maxlength="20" value="${esc(state.profileName)}" style="flex:1;min-height:44px;font-size:15px;">
              </div>
              <div class="cl-avatar-pick-grid">${AVATAR_KEYS.map((k,i)=>`<button type="button" class="cl-av-pick-btn ${state.profileAvatarIdx%AVATAR_KEYS.length===i?'is-active':''}" data-av-idx="${i}">${avatarHtml(state.profileName,i,52)}</button>`).join('')}</div>
              <div style="margin:12px 0;">
                <strong style="font-size:12.5px;display:block;margin-bottom:8px;color:var(--cl-muted);">${esc(t('Heirloom Avatar Frames','典藏头像框'))}</strong>
                <div style="display:flex;flex-wrap:wrap;gap:8px;">
                  ${frames.map(fr => {
                    const locked = !unlockedFrames.has(fr.id);
                    const active = (pp.equippedFrame || 'classic') === fr.id;
                    return `<button type="button" class="cl-chip ${active?'is-active':''}" data-frame-id="${esc(fr.id)}" ${locked?'disabled':''} style="opacity:${locked?0.45:1};">${locked?'🔒 ':''}${esc(t(fr.labelEn || fr.nameEn || fr.id, fr.labelZh || fr.nameZh || fr.id))}</button>`;
                  }).join('')}
                </div>
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;">
                <button type="button" class="cl-cta-secondary" id="profThemeBtn">${esc(state.theme==='plum'?t('Sunlit Salon','晴昼沙龙'):t('Midnight Velvet','午夜丝绒'))}</button>
                <button type="button" class="cl-cta-secondary" id="profMuteBtn">${esc(state.muted?t('Sound: Off','音效：关'):t('Sound: On','音效：开'))}</button>
              </div>
              <button type="button" class="cl-cta-gold" id="profDoneBtn" style="margin-top:14px;">${esc(t('Save & close','保存并关闭'))}</button>
            ` : tab === 'passport' ? `
              <div style="margin-top:14px;padding:12px 14px;border-radius:16px;background:var(--cl-glass,rgba(24,19,31,0.05));border:1px solid var(--cl-border,rgba(24,19,31,0.12));">
                <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px;">
                  <strong style="font-family:var(--font-display,'Fraunces',Georgia,serif);font-size:18px;">Lv.${pp.level || 1} · ${esc(t(pp.titleEn || 'Guest', pp.titleZh || '桌边新客'))}</strong>
                  <span style="font-size:12px;color:var(--cl-muted);font-variant-numeric:tabular-nums;">${pp.xp || 0} XP</span>
                </div>
                <div style="height:7px;border-radius:999px;background:var(--cl-border,rgba(24,19,31,0.12));overflow:hidden;"><div style="width:${xpPct}%;height:100%;background:#C89B42;"></div></div>
                <div style="display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin-top:10px;font-size:12px;color:var(--cl-muted);">
                  <span>${explored}/100 ${esc(t('explored','已探索'))}</span>
                  <span>${pp.gamesPlayed || 0} ${esc(t('matches','场次'))}</span>
                  <span class="cl-freeze-pill">🛡 ${pp.freezeShields || 0} ${esc(t('Freeze Shields','连胜保护盾'))}</span>
                  <span>${esc(t(`Streak ${pp.streak || 0}d`, `连胜 ${pp.streak || 0}天`))}</span>
                </div>
              </div>
              <div style="margin:12px 0;">${histogramHtml(null)}</div>
              <strong style="font-size:12.5px;display:block;margin:10px 0 8px;">${esc(t(`Badges (${unlockedBadges.size}/${badges.length || 24})`, `成就徽章 (${unlockedBadges.size}/${badges.length || 24})`))}</strong>
              <div class="cl-badge-grid">
                ${badges.map(b => {
                  const has = unlockedBadges.has(b.id);
                  return `<div class="cl-badge-tile ${has?'is-unlocked':'is-locked'}" title="${esc(t(b.descEn, b.descZh))}"><span class="cl-badge-glyph">${esc(b.glyph || '✦')}</span><span class="cl-badge-title">${esc(t(b.titleEn, b.titleZh))}</span></div>`;
                }).join('')}
              </div>
              <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--cl-border,rgba(24,19,31,0.12));display:flex;flex-direction:column;gap:8px;">
                <strong style="font-size:12.5px;">${esc(t('Cross-Device Transfer Code (No Login)','跨设备转移码（免登录）'))}</strong>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  <button type="button" class="cl-chrome-btn cl-chrome-btn-pill" id="ppExportCodeBtn">${esc(t('Copy CL1- Code','复制转移码'))}</button>
                  <input type="text" class="cl-input" id="ppImportCodeIn" placeholder="CL1-..." style="flex:1;min-width:140px;min-height:36px;">
                  <button type="button" class="cl-chrome-btn cl-chrome-btn-pill" id="ppImportCodeBtn">${esc(t('Restore','恢复'))}</button>
                </div>
              </div>
            ` : `
              <p style="margin:12px 0;font-size:13.5px;color:var(--cl-muted);">${esc(t('All 100 games, daily puzzles, and live rooms are free forever. Weekend Party Pass costs $4.99 once for 72 hours in this browser. Annual plans are coming soon.','全部 100 款游戏、每日题库与实时联机永久免费。周末派对通行证单次支付 4.99 美元，在当前浏览器生效 72 小时。年付方案暂未开售。'))}</p>
              <div class="cl-supporter-grid">
                <div class="cl-supporter-col">
                  <strong>${esc(t('Forever Free','永久免费'))}</strong>
                  <ul>${freePerks.map(pk => `<li>${esc(typeof pk === 'string' ? pk : t(pk.en, pk.zh))}</li>`).join('')}</ul>
                </div>
                <div class="cl-supporter-col">
                  <strong>${esc(t('Host Pass','房主礼遇'))}</strong>
                  <ul>${passPerks.map(pk => `<li>${esc(typeof pk === 'string' ? pk : t(pk.en, pk.zh))}</li>`).join('')}</ul>
                </div>
              </div>
            `}
          </div>
        </div>
      `;
      document.getElementById('ovBackdrop').onclick = e => { if (e.target.id === 'ovBackdrop') closeOverlay(); };
      document.getElementById('ovClose').onclick = closeOverlay;
      root.querySelectorAll('[data-pp-tab]').forEach(b => { b.onclick = () => { ui.passportTab = b.dataset.ppTab; safeSFX.tap(); renderOverlay(); }; });
      if (tab === 'identity') {
        root.querySelectorAll('[data-av-idx]').forEach(btn => { btn.onclick = () => { state.profileAvatarIdx = Number(btn.dataset.avIdx) || 0; document.getElementById('profPreviewAvatar').innerHTML = avatarHtml(state.profileName,state.profileAvatarIdx,54); root.querySelectorAll('[data-av-idx]').forEach(b=>b.classList.toggle('is-active',b===btn)); }; });
        root.querySelectorAll('[data-frame-id]').forEach(btn => { btn.onclick = () => { if (api && api.passport && api.passport.setFrame) { api.passport.setFrame(btn.dataset.frameId); safeSFX.press(); renderOverlay(); renderTopbar(); } }; });
        document.getElementById('profThemeBtn').onclick = () => { applyHubTheme(state.theme === 'plum' ? 'paper' : 'plum'); renderOverlay(); renderTopbar(); };
        document.getElementById('profMuteBtn').onclick = () => { safeSFX.setMuted(!state.muted); if (!state.muted && state.bgmEnabled) { safeBGM.setWorld(ui.currentGame ? worldFor(ui.currentGame) : 'hub'); safeBGM.start(); } syncBgmPillUi(); renderOverlay(); };
        document.getElementById('profDoneBtn').onclick = () => { const c = document.getElementById('profNameInput').value.trim().slice(0,20); if (c) { state.profileName = c; state.players[0] = c; } saveState(); renderTopbar(); closeOverlay(); };
      } else if (tab === 'passport') {
        const expBtn = document.getElementById('ppExportCodeBtn');
        if (expBtn) expBtn.onclick = () => {
          const code = api && api.passport && api.passport.exportSyncCode ? api.passport.exportSyncCode() : '';
          if (code) copyText(code, t('Copied CL1- transfer code','已复制跨设备转移码'));
          else showToast(t('Passport unavailable','护照模块未加载'));
        };
        const impBtn = document.getElementById('ppImportCodeBtn');
        if (impBtn) impBtn.onclick = () => {
          const code = document.getElementById('ppImportCodeIn').value.trim();
          const res = api && api.passport && api.passport.importSyncCode ? api.passport.importSyncCode(code) : { ok: false };
          if (res && res.ok) { showToast(t('Passport restored!','护照数据已恢复！')); renderOverlay(); renderTopbar(); }
          else showToast(t('Invalid transfer code','无效的转移码'));
        };
      }
      return;
    }

    if (ov.type === 'deckStudio') {
      const api = V10();
      const dApi = api && api.decks;
      const list = dApi && dApi.list ? dApi.list() : [];
      const templates = (dApi && dApi.TEMPLATES) || [];
      const deckTypes = [
        ['wordPairs', t('Word Pairs','卧底词对')],
        ['witPrompts', t('Wit Prompts','机智造梗')],
        ['agentWords', t('Grid Words','词网暗语')],
        ['drawWords', t('Draw Words','你画我猜')],
        ['categories', t('Categories','分类抢答')]
      ];
      root.innerHTML = `
        <div class="cl-sheet-backdrop" id="ovBackdrop">
          <div class="cl-modal-card cl-deck-studio" role="dialog" aria-modal="true" style="max-width:620px;">
            <button type="button" class="cl-chrome-btn" id="ovClose" style="position:absolute;top:16px;right:16px;width:32px;height:32px;">${icon('close','×')}</button>
            <h2 style="margin:0 0 6px;font-family:var(--font-display,'Fraunces',Georgia,serif);font-size:24px;">${esc(t('Inside-Joke Deck Studio','好友专属词库工坊'))}</h2>
            <p style="margin:0 0 12px;font-size:13px;color:var(--cl-muted);">${esc(t('Active custom decks automatically blend into Word Mole, Wit Duel, Agent Grid, Fake Stroke & Category Sprint.','启用的自定义词库会自动混入词海卧底、机智擂台、词网特工、画中内鬼与分类抢答。'))}</p>
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;">
              ${deckTypes.map(([k, l]) => `<button type="button" class="cl-deck-chip ${ui.deckStudioType===k?'is-active':''}" data-ds-type="${k}">${esc(l)}</button>`).join('')}
            </div>
            <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:14px;">
              <input type="text" class="cl-input" id="dsNameIn" maxlength="40" value="${esc(ui.deckStudioDraft.name)}" placeholder="${esc(t('Deck name (e.g. Friday Crew)','词库名称（如：周五老友局）'))}">
              <textarea class="cl-input" id="dsItemsIn" rows="4" placeholder="${esc(t('One item per line (for Word Pairs: cat | wordA | wordB)','每行一条（卧底词对格式：分类 | 多数词 | 卧底词）'))}" style="resize:vertical;padding:10px;">${esc(ui.deckStudioDraft.itemsText)}</textarea>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button type="button" class="cl-cta-gold" id="dsSaveBtn" style="width:auto;min-height:40px;padding:0 18px;font-size:14px;">${esc(t('Save Deck','保存词库'))}</button>
                <input type="text" class="cl-input" id="dsNamesIn" placeholder="${esc(t('Friend names: Maya, Leo, Sam…','朋友昵称：小美, 阿杰…'))}" style="flex:1;min-width:150px;min-height:40px;">
                <button type="button" class="cl-chrome-btn cl-chrome-btn-pill" id="dsGenBtn" style="height:40px;">✦ ${esc(t('Generate 12 Prompts','生成 12 条'))}</button>
              </div>
            </div>
            ${templates.length ? `
              <div style="margin-bottom:14px;">
                <strong style="font-size:12px;color:var(--cl-muted);display:block;margin-bottom:6px;">${esc(t('Starter Templates','一键模板'))}</strong>
                <div class="cl-deck-template-grid">
                  ${templates.map(tp => `<button type="button" class="cl-deck-chip" data-ds-tpl="${esc(tp.id)}">+ ${esc(t(tp.nameEn || tp.id, tp.nameZh || tp.id))}</button>`).join('')}
                </div>
              </div>
            ` : ''}
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${list.length ? list.map(dk => `
                <div class="cl-deck-item">
                  <div style="min-width:0;flex:1;">
                    <strong>${esc(dk.name)}</strong>
                    <div style="font-size:11.5px;color:var(--cl-muted);">${esc(dk.type)} · ${(dk.items || []).length} ${esc(t('items','条'))}</div>
                  </div>
                  <div style="display:flex;gap:6px;flex-shrink:0;">
                    <button type="button" class="cl-chip ${dk.active?'is-active':''}" data-dk-toggle="${esc(dk.id)}">${esc(dk.active?t('On','启用'):t('Off','停用'))}</button>
                    <button type="button" class="cl-chrome-btn cl-chrome-btn-pill" data-dk-share="${esc(dk.id)}" style="height:32px;">${esc(t('Share','分享'))}</button>
                    <button type="button" class="cl-chrome-btn" data-dk-del="${esc(dk.id)}" style="width:32px;height:32px;">×</button>
                  </div>
                </div>
              `).join('') : `<p style="font-size:13px;color:var(--cl-muted);margin:4px 0;">${esc(t('No custom decks yet — load a template or create one above.','暂无自定义词库，可直接加载模板或新建。'))}</p>`}
            </div>
          </div>
        </div>
      `;
      document.getElementById('ovBackdrop').onclick = e => { if (e.target.id === 'ovBackdrop') closeOverlay(); };
      document.getElementById('ovClose').onclick = closeOverlay;
      root.querySelectorAll('[data-ds-type]').forEach(b => { b.onclick = () => { ui.deckStudioType = b.dataset.dsType; renderOverlay(); }; });
      document.getElementById('dsGenBtn').onclick = () => {
        const names = document.getElementById('dsNamesIn').value.split(/[,，、\s]+/).filter(Boolean);
        if (!names.length || !dApi || !dApi.generateFriendPrompts) { showToast(t('Enter 1+ friend names','请至少输入 1 个昵称')); return; }
        ui.deckStudioType = 'witPrompts';
        const prompts = dApi.generateFriendPrompts(names, state.lang);
        ui.deckStudioDraft = { name: t(`${names[0]}'s Crew Prompts`, `${names[0]} 好友造梗`), itemsText: prompts.join('\n') };
        safeSFX.spin(); renderOverlay();
      };
      document.getElementById('dsSaveBtn').onclick = () => {
        if (!dApi || !dApi.save) return;
        const name = document.getElementById('dsNameIn').value.trim();
        const rawLines = document.getElementById('dsItemsIn').value.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
        if (!name || !rawLines.length) { showToast(t('Add a name and at least 1 line','请填写名称和至少一行内容')); return; }
        const items = ui.deckStudioType === 'wordPairs'
          ? rawLines.map(line => { const p = line.split('|').map(x => x.trim()); return p.length >= 3 ? { category: p[0], majority: p[1], decoy: p[2] } : { category: 'Custom', majority: p[0], decoy: p[1] || p[0] }; })
          : rawLines;
        dApi.save({ name, type: ui.deckStudioType, items, active: true });
        ui.deckStudioDraft = { name: '', itemsText: '' };
        safeSFX.win(); showToast(t('Deck saved & active!','词库已保存并启用！')); renderOverlay();
      };
      root.querySelectorAll('[data-ds-tpl]').forEach(b => {
        b.onclick = () => {
          const tpl = templates.find(x => x.id === b.dataset.dsTpl);
          if (!tpl || !dApi || !dApi.save) return;
          dApi.save({ name: t(tpl.nameEn || tpl.id, tpl.nameZh || tpl.id), type: tpl.type || 'witPrompts', items: (state.lang === 'zh' && tpl.itemsZh) ? tpl.itemsZh : (tpl.items || tpl.itemsEn || []), active: true });
          safeSFX.press(); showToast(t('Template added!','已加载模板！')); renderOverlay();
        };
      });
      root.querySelectorAll('[data-dk-toggle]').forEach(b => { b.onclick = () => { if (dApi && dApi.toggleActive) { dApi.toggleActive(b.dataset.dkToggle); renderOverlay(); } }; });
      root.querySelectorAll('[data-dk-del]').forEach(b => { b.onclick = () => { if (dApi && dApi.remove) { dApi.remove(b.dataset.dkDel); renderOverlay(); } }; });
      root.querySelectorAll('[data-dk-share]').forEach(b => {
        b.onclick = () => {
          const dk = list.find(x => x.id === b.dataset.dkShare);
          const url = dk && dApi && dApi.exportShareUrl ? dApi.exportShareUrl(dk) : '';
          if (url) copyText(url, t('Copied deck share link!','已复制词库分享链接！'));
        };
      });
      return;
    }

    if (ov.type === 'deckImport') {
      const dk = ov.deck;
      root.innerHTML = `<div class="cl-sheet-backdrop" id="ovBackdrop"><div class="cl-modal-card" role="dialog" aria-modal="true" style="max-width:440px;"><button type="button" class="cl-chrome-btn" id="ovClose" style="position:absolute;top:16px;right:16px;width:32px;height:32px;">${icon('close','×')}</button><h2 style="margin:0 0 6px;font-family:var(--font-display,'Fraunces',Georgia,serif);font-size:22px;">${esc(t('Import Shared Deck','导入好友词库'))}</h2><p style="margin:0 0 12px;font-size:13.5px;color:var(--cl-muted);"><strong>${esc(dk.name || 'Custom Deck')}</strong> · ${(dk.items || []).length} ${esc(t('items','条'))}</p><button type="button" class="cl-cta-gold" id="dkImpSaveBtn">${esc(t('Import & Activate','导入并立即启用'))}</button></div></div>`;
      document.getElementById('ovBackdrop').onclick = e => { if (e.target.id === 'ovBackdrop') closeOverlay(); };
      document.getElementById('ovClose').onclick = closeOverlay;
      document.getElementById('dkImpSaveBtn').onclick = () => {
        if (V10() && V10().decks && V10().decks.saveImported) V10().decks.saveImported(dk);
        safeSFX.win(); closeOverlay(); showToast(t('Deck imported & active!','词库已导入并启用！'));
      };
      return;
    }

    if (ov.type === 'voteNext') {
      const live = LIVE();
      const st = getLiveStatus();
      const vs = ui.liveVoteState || st.voteState;
      const pool = shuffle(GAMES.filter(x => !ui.currentGame || x.slug !== ui.currentGame.slug)).slice(0, 3);
      const candidates = (vs && Array.isArray(vs.candidates) && vs.candidates.length)
        ? vs.candidates
        : pool.map(g => ({ slug: g.slug, name: g.name, nameZh: g.nameZh || g.name }));
      const tally = {};
      if (vs && vs.votes) Object.values(vs.votes).forEach(sl => { tally[sl] = (tally[sl] || 0) + 1; });
      root.innerHTML = `<div class="cl-sheet-backdrop" id="ovBackdrop"><div class="cl-modal-card" role="dialog" aria-modal="true" style="max-width:520px;"><button type="button" class="cl-chrome-btn" id="ovClose" style="position:absolute;top:16px;right:16px;width:32px;height:32px;">${icon('close','×')}</button><h2 style="margin:0 0 6px;font-family:var(--font-display,'Fraunces',Georgia,serif);font-size:24px;">${esc(t('Vote Next Game','投票选下一款'))}</h2><p style="margin:0 0 14px;font-size:13px;color:var(--cl-muted);">${esc(st.connected ? t('Pick your favorite — switches every connected screen together.','投给想玩的游戏，房主可一键同步切屏。') : t('Pick a game to jump straight into a new round.','点击任意推荐立刻开局。'))}</p><div class="cl-vote-next-grid">${candidates.map(c => {
        const g = GAMES.find(x => x.slug === c.slug);
        const votes = tally[c.slug] || 0;
        return `<button type="button" class="cl-vote-next-card" data-vn-slug="${esc(c.slug)}">${g ? `<span style="width:44px;height:44px;border-radius:12px;overflow:hidden;flex-shrink:0;display:block;">${cardArt(g)}</span>` : ''}<strong style="display:block;margin-top:6px;">${esc(state.lang==='zh' ? (c.nameZh || c.name) : c.name)}</strong><span style="font-size:11.5px;color:var(--cl-muted);">${votes} ${esc(t('votes','票'))}</span></button>`;
      }).join('')}</div>${st.connected ? `<button type="button" class="cl-chrome-btn cl-chrome-btn-pill" id="vnProposeBtn" style="margin-top:12px;">${esc(t('Shuffle & Propose 3','换一批并发起投票'))}</button>` : ''}</div></div>`;
      document.getElementById('ovBackdrop').onclick = e => { if (e.target.id === 'ovBackdrop') closeOverlay(); };
      document.getElementById('ovClose').onclick = closeOverlay;
      const propBtn = document.getElementById('vnProposeBtn');
      if (propBtn && live && live.proposeNextGame) {
        propBtn.onclick = () => {
          const next3 = shuffle(GAMES).slice(0, 3).map(g => ({ slug: g.slug, name: g.name, nameZh: g.nameZh || g.name }));
          live.proposeNextGame(next3);
          ui.liveVoteState = { candidates: next3, votes: {} };
          renderOverlay();
        };
      }
      root.querySelectorAll('[data-vn-slug]').forEach(btn => {
        btn.onclick = () => {
          const sl = btn.dataset.vnSlug;
          if (st.connected && live) {
            if (live.castGameVote) live.castGameVote(sl);
            if (st.role === 'host' && live.switchGame) live.switchGame(sl);
            else showToast(t('Vote cast!','已投票！'));
          } else {
            const g = GAMES.find(x => x.slug === sl);
            closeOverlay();
            if (g) launchGame(g, state.playMode === 'bots');
          }
        };
      });
      return;
    }

    if (ov.type === 'challengeShare' || ov.type === 'asyncPass') {
      const isCh = ov.type === 'challengeShare';
      root.innerHTML = `<div class="cl-sheet-backdrop" id="ovBackdrop"><div class="cl-modal-card" role="dialog" aria-modal="true" style="max-width:440px;text-align:center;"><button type="button" class="cl-chrome-btn" id="ovClose" style="position:absolute;top:16px;right:16px;width:32px;height:32px;">${icon('close','×')}</button><h2 style="margin:0 0 8px;font-family:var(--font-display,'Fraunces',Georgia,serif);font-size:23px;">${esc(isCh ? t('⚔ Send Challenge Link','⚔ 一键下战书') : t('Pass Turn via Link','异步接力链接'))}</h2><p style="margin:0 0 14px;font-size:13.5px;color:var(--cl-muted);">${esc(isCh ? t(`Dare a friend to beat your run in ${ov.game.name}.`, `发给好友挑战你在 ${gameTitle(ov.game)} 的成绩。`) : t(`Send this link so a friend can take the next turn in ${ov.game.name}.`, `发送给好友，对方点开即可无缝接力 ${gameTitle(ov.game)}。`))}</p><input type="text" class="cl-input" id="shareUrlBox" readonly value="${esc(ov.url)}" style="width:100%;margin-bottom:12px;font-size:12px;"><button type="button" class="cl-cta-gold" id="shareCopyGoBtn">${esc(t('Copy Link','复制链接'))}</button></div></div>`;
      document.getElementById('ovBackdrop').onclick = e => { if (e.target.id === 'ovBackdrop') closeOverlay(); };
      document.getElementById('ovClose').onclick = closeOverlay;
      document.getElementById('shareCopyGoBtn').onclick = () => { copyText(ov.url, t('Link copied!','链接已复制！')); closeOverlay(); };
      return;
    }

    if (ov.type === 'challengeIncoming') {
      const ch = ov.challenge, g = GAMES.find(x => x.slug === ch.slug) || GAMES[0];
      const metric = ch.score != null ? t(`${ch.score} pts`, `${ch.score} 分`) : fmtSec(ch.seconds || 0);
      root.innerHTML = `<div class="cl-sheet-backdrop" id="ovBackdrop"><div class="cl-modal-card" role="dialog" aria-modal="true" style="max-width:440px;text-align:center;"><button type="button" class="cl-chrome-btn" id="ovClose" style="position:absolute;top:16px;right:16px;width:32px;height:32px;">${icon('close','×')}</button><h2 style="margin:0 0 8px;font-family:var(--font-display,'Fraunces',Georgia,serif);font-size:24px;">⚔ ${esc(t(`${ch.sender || 'A friend'} challenged you!`, `${ch.sender || '好友'} 向你发起挑战！`))}</h2><p style="margin:0 0 18px;font-size:14px;color:var(--cl-muted);">${esc(t(`Beat ${metric} in ${g.name}`, `在 ${gameTitle(g)} 中击败 ${metric}`))}</p><button type="button" class="cl-cta-gold" id="acceptChBtn">${esc(t('Accept Challenge','接受挑战'))}</button></div></div>`;
      document.getElementById('ovBackdrop').onclick = e => { if (e.target.id === 'ovBackdrop') closeOverlay(); };
      document.getElementById('ovClose').onclick = closeOverlay;
      document.getElementById('acceptChBtn').onclick = () => { ui.activeChallenge = ch; closeOverlay(); launchGame(g, g.engine !== 'E09'); };
      return;
    }

    if (ov.type === 'asyncIncoming') {
      const as = ov.asyncState, g = GAMES.find(x => x.slug === as.slug) || GAMES[0];
      root.innerHTML = `<div class="cl-sheet-backdrop" id="ovBackdrop"><div class="cl-modal-card" role="dialog" aria-modal="true" style="max-width:440px;text-align:center;"><button type="button" class="cl-chrome-btn" id="ovClose" style="position:absolute;top:16px;right:16px;width:32px;height:32px;">${icon('close','×')}</button><h2 style="margin:0 0 8px;font-family:var(--font-display,'Fraunces',Georgia,serif);font-size:24px;">${esc(t(`${as.sender || 'A friend'} passed the turn!`, `${as.sender || '好友'} 把回合传给你了！`))}</h2><p style="margin:0 0 18px;font-size:14px;color:var(--cl-muted);">${esc(t(as.summaryEn || `Jump straight into ${g.name}`, as.summaryZh || `立刻继续 ${gameTitle(g)}`))}</p><button type="button" class="cl-cta-gold" id="acceptAsyncBtn">${esc(t('Take Your Turn','开始我的回合'))}</button></div></div>`;
      document.getElementById('ovBackdrop').onclick = e => { if (e.target.id === 'ovBackdrop') closeOverlay(); };
      document.getElementById('ovClose').onclick = closeOverlay;
      document.getElementById('acceptAsyncBtn').onclick = () => { ui.activeAsync = as; closeOverlay(); launchGame(g, false); };
      return;
    }

    if (ov.type === 'duelVerdict') {
      const vd = ov.verdict;
      root.innerHTML = `<div class="cl-sheet-backdrop" id="ovBackdrop"><div class="cl-modal-card cl-duel-verdict" role="dialog" aria-modal="true" style="max-width:440px;text-align:center;"><button type="button" class="cl-chrome-btn" id="ovClose" style="position:absolute;top:16px;right:16px;width:32px;height:32px;">${icon('close','×')}</button><h2 style="margin:0 0 8px;font-family:var(--font-display,'Fraunces',Georgia,serif);font-size:26px;">${esc(t(vd.headlineEn, vd.headlineZh))}</h2><p style="margin:0 0 18px;font-size:14px;color:var(--cl-muted);">${esc(t(vd.detailEn || '', vd.detailZh || ''))}</p><div class="cl-cta-stack">${vd.counterUrl ? `<button type="button" class="cl-cta-gold" id="duelCounterBtn">${esc(t('⚔ Send Counter-Challenge','⚔ 反击下战书'))}</button>` : ''}<button type="button" class="cl-cta-secondary" id="duelDoneBtn">${esc(t('Done','完成'))}</button></div></div></div>`;
      document.getElementById('ovBackdrop').onclick = e => { if (e.target.id === 'ovBackdrop') closeOverlay(); };
      document.getElementById('ovClose').onclick = closeOverlay;
      document.getElementById('duelDoneBtn').onclick = closeOverlay;
      const cb = document.getElementById('duelCounterBtn');
      if (cb) cb.onclick = () => { copyText(vd.counterUrl, t('Copied counter-challenge link!','已复制反击战书链接！')); closeOverlay(); };
      return;
    }

    if (ov.type === 'guides') {
      root.innerHTML = `<div class="cl-sheet-backdrop" id="ovBackdrop"><div class="cl-modal-card" role="dialog" aria-modal="true" style="max-width:500px;"><button type="button" class="cl-chrome-btn" id="ovClose" style="position:absolute;top:16px;right:16px;width:32px;height:32px;">${icon('close','×')}</button><h2 style="margin:0 0 8px;font-family:var(--font-display,'Fraunces',Georgia,serif);font-size:24px;">${esc(t('Party Guides','派对主持指南'))}</h2><p style="margin:0 0 14px;font-size:13.5px;color:var(--cl-muted);">${esc(t('Start local-dev-server.mjs for full SSR guide pages, or use the 3-Second Concierge in the lobby to launch tailored game nights offline.','启动本地服务可浏览完整指南页；离线时也可直接用大厅 3 秒推荐开启派对。'))}</p><button type="button" class="cl-cta-gold" id="guidesCloseBtn">${esc(t('Back to Salon','返回大厅'))}</button></div></div>`;
      document.getElementById('ovBackdrop').onclick = e => { if (e.target.id === 'ovBackdrop') closeOverlay(); };
      document.getElementById('ovClose').onclick = closeOverlay;
      document.getElementById('guidesCloseBtn').onclick = closeOverlay;
      return;
    }
    if (ov.type === 'inviteCard') {
      const code = getActiveRoomCode();
      root.innerHTML = `<div class="cl-sheet-backdrop" id="ovBackdrop"><div class="cl-modal-card cl-invite-modal-shell" role="dialog" aria-modal="true" aria-label="${esc(t('Party Room Invite Card','聚会房间邀请卡'))}"><button type="button" class="cl-chrome-btn" id="ovClose" aria-label="${esc(t('Close','关闭'))}" style="position:absolute;top:14px;right:14px;width:32px;height:32px;z-index:5;">${icon('close','×')}</button>${buildPartyInviteCardHtml({ code, game: ov.game || ui.currentGame || null, isTv: false, inModal: true })}</div></div>`;
      const closeInvite = () => { ui.inviteCopyFallback = null; closeOverlay(); };
      document.getElementById('ovBackdrop').onclick = e => { if (e.target.id === 'ovBackdrop') closeInvite(); };
      document.getElementById('ovClose').onclick = closeInvite;
      bindPartyInviteCard(document.getElementById('modalInviteCard'), { code, game: ov.game || ui.currentGame || null, isTv: false, inModal: true });
      return;
    }
    if (ov.type === 'hostLeaveConfirm') {
      const g = ov.game || null;
      const curCode = ov.currentCode || getActiveRoomCode();
      const roleEn = ov.currentRole === 'audience' ? 'audience member' : ov.currentRole === 'tv' ? 'TV display' : 'player';
      const roleZh = ov.currentRole === 'audience' ? '观众' : ov.currentRole === 'tv' ? '大屏端' : '玩家';
      const titleText = g
        ? t(`Leave room ${curCode} to host ${g.name}?`, `离开房间 ${curCode} 并新建房主房间？`)
        : t(`Leave room ${curCode} and open your own room?`, `离开房间 ${curCode} 并自己开新房？`);
      const bodyText = g
        ? t(`You are currently connected to room ${curCode} as a ${roleEn}. Only the host of ${curCode} can launch games for that room. To host ${g.name}, leave ${curCode} and open a brand-new room as host — room ${curCode} will stay untouched.`, `你当前以${roleZh}身份连接在房间 ${curCode} 中，只有原房主可以在该房间发车开局。如需主持「${gameTitle(g)}」，可离开 ${curCode} 并以房主身份新建独立房间，原房间 ${curCode} 不会受任何影响。`)
        : t(`You are currently connected to room ${curCode} as a ${roleEn}. Leave ${curCode} to open a fresh room as host with a brand-new room code — room ${curCode} will stay untouched.`, `你当前以${roleZh}身份连接在房间 ${curCode} 中。离开后将以房主身份生成全新房号开启独立房间，原房间 ${curCode} 不会受任何影响。`);
      root.innerHTML = `<div class="cl-sheet-backdrop" id="ovBackdrop"><div class="cl-modal-card cl-leave-sheet" role="dialog" aria-modal="true" aria-labelledby="hostLeaveTitle" style="max-width:440px;text-align:center;"><button type="button" class="cl-chrome-btn" id="ovClose" aria-label="${esc(t('Close','关闭'))}" style="position:absolute;top:16px;right:16px;width:32px;height:32px;">${icon('close','×')}</button><h2 id="hostLeaveTitle" style="margin:0 0 8px;font-family:var(--font-display,'Fraunces',Georgia,serif);font-size:23px;">${esc(titleText)}</h2><p style="margin:0 0 18px;font-size:13.5px;line-height:1.55;color:var(--cl-muted);">${esc(bodyText)}</p><div class="cl-cta-stack"><button type="button" class="cl-cta-gold" id="btnConfirmHostNewRoom">${esc(t(`Leave ${curCode} & Host New Room`, `离开 ${curCode} 并新建房主房`))}</button><button type="button" class="cl-cta-secondary" id="btnCancelHostNewRoom">${esc(t(`Stay in room ${curCode}`, `留在房间 ${curCode}`))}</button></div></div></div>`;
      document.getElementById('ovBackdrop').onclick = e => { if (e.target.id === 'ovBackdrop') closeOverlay(); };
      document.getElementById('ovClose').onclick = closeOverlay;
      document.getElementById('btnCancelHostNewRoom').onclick = () => { safeSFX.tap(); closeOverlay(); };
      document.getElementById('btnConfirmHostNewRoom').onclick = () => leaveAndHostNewRoom(g);
      return;
    }
    if (ov.type === 'manualCopy') {
      root.innerHTML = `<div class="cl-sheet-backdrop" id="ovBackdrop"><div class="cl-modal-card" role="dialog" aria-modal="true" style="max-width:460px;text-align:center;"><button type="button" class="cl-chrome-btn" id="ovClose" aria-label="${esc(t('Close','关闭'))}" style="position:absolute;top:16px;right:16px;width:32px;height:32px;">${icon('close','×')}</button><h2 style="margin:0 0 8px;font-family:var(--font-display,'Fraunces',Georgia,serif);font-size:22px;">${esc(t('Copy Manually','请手动复制'))}</h2><p style="margin:0 0 12px;font-size:13px;color:var(--cl-muted);">${esc(t('Clipboard access was blocked by the browser. Press Ctrl+C / ⌘C or long-press the text below.','浏览器阻止了自动写入剪贴板，请直接复制下方已选中的文本。'))}</p><textarea readonly class="cl-manual-copy-input" id="clManualCopyModalText" rows="4" style="width:100%;margin-bottom:12px;">${esc(ov.text || '')}</textarea><button type="button" class="cl-cta-secondary" id="manualCopyCloseBtn">${esc(t('Done','完成'))}</button></div></div>`;
      document.getElementById('ovBackdrop').onclick = e => { if (e.target.id === 'ovBackdrop') closeOverlay(); };
      document.getElementById('ovClose').onclick = closeOverlay;
      document.getElementById('manualCopyCloseBtn').onclick = closeOverlay;
      selectManualCopyEl('clManualCopyModalText');
      return;
    }
    if (ov.type === 'leave') {
      root.innerHTML = `<div class="cl-sheet-backdrop" id="ovBackdrop"><div class="cl-modal-card cl-leave-sheet" role="dialog" aria-modal="true" style="max-width:380px;text-align:center;"><h2 style="margin:0 0 8px;font-family:var(--font-display,'Fraunces',Georgia,serif);font-size:24px;">${esc(t('Leave this game?','要退出本局吗？'))}</h2><p style="margin:0 0 18px;font-size:14px;color:var(--cl-muted);">${esc(t('Your current round progress will reset if you head back.','返回大厅将重置当前回合进度。'))}</p><div class="cl-cta-stack"><button type="button" class="cl-cta-gold" id="leaveKeepBtn">${esc(t('Keep playing','继续游戏'))}</button><button type="button" class="cl-cta-secondary" id="leaveExitBtn">${esc(t('Leave game','返回大厅'))}</button></div></div></div>`;
      document.getElementById('ovBackdrop').onclick = e => { if (e.target.id === 'ovBackdrop') closeOverlay(); };
      document.getElementById('leaveKeepBtn').onclick = () => { safeSFX.tap(); closeOverlay(); };
      document.getElementById('leaveExitBtn').onclick = () => { safeSFX.tap(); ui.playlist = null; ui.dailyGauntlet = false; clearNightSessionSafe(); closeOverlay(); exitToHub(); };
    }
  }

  // Each mounted round owns its outcome callbacks. A replaced engine cannot
  // finish a newer round, and multiple settlement hooks count only once.
  let measuredRound = null;
  let previousAttemptSlug = null;
  function beginMeasuredRound(round) {
    if (!round || round !== measuredRound || round.started || round.finished) return;
    round.started = true;
    const retry = previousAttemptSlug === round.slug;
    previousAttemptSlug = round.slug;
    window.CL_MEASUREMENT?.track('task_start', { retry });
  }
  function finishMeasuredRound(round, reason) {
    if (!round || round !== measuredRound || !round.started || round.finished || !round.mounted) return;
    round.finished = true;
    if (reason) window.CL_MEASUREMENT?.track('task_error', { reason });
    else window.CL_MEASUREMENT?.track('task_complete');
  }

  function runCleanup() {
    measuredRound = null;
    if (typeof ui.currentCleanup === 'function') { try { ui.currentCleanup(); } catch (err) { console.warn('Cleanup error:', err); } }
    ui.currentCleanup = null;
  }

  function applyStageTheme(g) {
    const stage = document.getElementById('stageView'); if (!stage) return;
    const th = gameTheme(g);
    const world = worldFor(g);
    stage.setAttribute('data-engine', g.engine);
    stage.setAttribute('data-stage-theme', th.stageTheme);
    stage.setAttribute('data-world', world);
    document.body.setAttribute('data-stage-theme', th.stageTheme);
    document.body.setAttribute('data-world', world);
    stage.classList.toggle('is-focus-mode', ui.focusMode);
    stage.style.setProperty('--accent', th.accent);
    stage.style.setProperty('--accent-soft', th.soft);
    stage.style.setProperty('--accent-card', th.card);
    stage.style.setProperty('--accent-card-hi', th.cardHi);
    stage.style.setProperty('--eng-accent', th.accent);
    stage.style.setProperty('--eng-soft', th.soft);
    stage.style.setProperty('--eng-ink', th.stageTheme === 'paper' ? '#1B1525' : '#F7F0E4');
    // Mount full-bleed painted ambient world backdrop behind #stageSurface
    let artEl = document.getElementById('clStageWorldArt');
    const artUrl = worldArtUrl(world);
    if (artUrl) {
      if (!artEl) {
        artEl = document.createElement('img');
        artEl.id = 'clStageWorldArt';
        artEl.className = 'cl-stage-world-art';
        artEl.alt = '';
        artEl.setAttribute('aria-hidden', 'true');
        stage.prepend(artEl);
      }
      if (artEl.getAttribute('src') !== artUrl) artEl.src = artUrl;
    } else if (artEl) {
      artEl.remove();
    }
    const atmo = ATMO();
    if (atmo && typeof atmo.setWorld === 'function') {
      try { atmo.setWorld(world); } catch (_) { /* optional */ }
    }
  }

  function renderHostMiniHtml(gameArg) {
    const g = gameArg || ui.currentGame;
    if (g && g.engine === 'E09') {
      const todayCount = state.dailyTodaySlugs.length;
      return `<div class="cl-daily-seal" data-role="daily-gold-seal"><span class="cl-daily-seal-badge" aria-hidden="true">✦</span><div><strong>${esc(t(`Daily Streak · ${todayCount}/${DAILY_GAMES.length} Today`,`每日连胜 · 今日 ${todayCount}/${DAILY_GAMES.length}`))}</strong><span>${esc(t('Free 10-Day Archive','免费 10 天题库'))}</span></div></div>`;
    }
    const st = getLiveStatus();
    const crew = st.connected && st.players?.length ? st.players
      : state.players.map((name, i) => ({name, avatarIdx: i === 0 ? state.profileAvatarIdx : i}));
    const crewHtml = crew.slice(0, 4).map((p, i) => avatarHtml(p.name, p.avatarIdx ?? i, 24)).join('');
    const nextPl = ui.playlist && ui.playlist.games[ui.playlist.index + 1];
    return `<div class="cl-host-mini" style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;"><div style="display:flex;align-items:center;gap:8px;min-width:0;"><span class="cl-crew-stack">${crewHtml}</span><span style="font-weight:700;letter-spacing:0.1em;font-variant-numeric:tabular-nums;">${esc(state.roomCode)}</span></div><span style="color:var(--cl-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${nextPl?esc(t(`Next: ${nextPl.name}`,`下局：${gameTitle(nextPl)}`)):esc(t(`${crew.length} players`,`${crew.length} 位玩家`))}</span></div>`;
  }

  function scoresByNameFrom(roster, scoresArr) {
    const out = {};
    (roster || []).forEach((name, idx) => {
      const base = String(name || 'Player ' + (idx + 1)).trim();
      let key = base, copy = 1;
      while (Object.prototype.hasOwnProperty.call(out, key)) key = base + ' #' + (++copy);
      if (!key) return;
      const val = Number(scoresArr && scoresArr[Array.isArray(scoresArr) ? idx : base]);
      out[key] = Number.isFinite(val) ? Math.round(val) : 0;
    });
    return out;
  }
  function clearNightSessionSafe() {
    const api = V10();
    if (api && typeof api.clearNightSession === 'function') {
      try { api.clearNightSession(); } catch (_) { /* optional */ }
    }
  }
  function startNightPlaylist(list, mixtapeMeta, botMode) {
    const mx = mixtapeMeta || { id: 'night', titleEn: "Tonight's Playbill", titleZh: '今晚三幕剧目' };
    ui.playlist = { games: list.slice(), index: 0, mixtape: mx };
    ui.dailyGauntlet = false;
    const api = V10();
    if (api && typeof api.startNightSession === 'function') {
      try {
        api.startNightSession({
          id: mx.id || 'night',
          titleEn: mx.titleEn || "Tonight's Playbill",
          titleZh: mx.titleZh || '今晚三幕剧目',
          slugs: list.map(g => g.slug),
          titles: list.map(g => gameTitle(g)),
          totalActs: list.length
        });
      } catch (_) { /* optional */ }
    }
    safeSFX.fanfare();
    launchGame(list[0], Boolean(botMode));
  }
  function recordAndGetNightSummary(g, roster, scoresArr) {
    if (!ui.playlist || !Array.isArray(ui.playlist.games) || !ui.playlist.games.length) return null;
    const api = V10();
    const sMap = scoresByNameFrom(roster, scoresArr);
    if (api && typeof api.recordNightAct === 'function') {
      try { api.recordNightAct(g.slug, sMap); } catch (_) { /* optional */ }
    }
    if (api && typeof api.getNightSummary === 'function') {
      try {
        const sum = api.getNightSummary();
        if (sum && typeof sum === 'object') return sum;
      } catch (_) { /* optional */ }
    }
    const standings = Object.entries(sMap).map(([name, total]) => ({ name, total })).sort((a, b) => b.total - a.total);
    return {
      titleEn: (ui.playlist.mixtape && ui.playlist.mixtape.titleEn) || "Tonight's Playbill",
      titleZh: (ui.playlist.mixtape && ui.playlist.mixtape.titleZh) || '今晚三幕剧目',
      actsCompleted: ui.playlist.index + 1,
      totalActs: ui.playlist.games.length,
      standings,
      mvp: standings[0] ? standings[0].name : ''
    };
  }
  const POST_R1_SEEN_KEY = 'cl_post_r1_host_upgrade_seen_v1';
  function hasSeenPostRound1Upgrade() {
    if (ui.postRound1UpgradeShown) return true;
    try {
      return Boolean(window.sessionStorage && window.sessionStorage.getItem(POST_R1_SEEN_KEY) === '1');
    } catch (_) { return false; }
  }
  function markPostRound1UpgradeSeen() {
    ui.postRound1UpgradeShown = true;
    try {
      if (window.sessionStorage) window.sessionStorage.setItem(POST_R1_SEEN_KEY, '1');
    } catch (_) { /* ignore */ }
  }
  function sanitizePreviewJoke(raw) {
    return String(raw == null ? '' : raw)
      .replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ')
      .replace(/<[^>]*>/g, ' ')
      .replace(/[`{}<>]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 60);
  }
  function resolvePostRound1Eligibility(g, opts) {
    const o = opts || {};
    const live = LIVE();
    const st = getLiveStatus();
    const liveMode = getLiveMode();
    let urlIsGuest = false;
    let urlIsAudience = false;
    let urlIsTv = false;
    try {
      const params = new URLSearchParams(location.search || '');
      const pathname = String(location.pathname || '/');
      urlIsAudience = params.get('role') === 'audience';
      urlIsGuest = /^\/join\//i.test(pathname) || (Boolean(params.get('join')) && !urlIsAudience);
      urlIsTv = Boolean(params.get('tv'));
    } catch (_) { /* ignore */ }
    const isGuest = o.isGuest === true || liveMode === 'controller' || (st.connected && st.role === 'player') || (!st.connected && urlIsGuest);
    const isAudience = o.isAudience === true || liveMode === 'audience' || (st.connected && st.role === 'audience') || urlIsAudience;
    const isTv = o.isTv === true || liveMode === 'tv' || (st.connected && st.role === 'tv') || (!st.connected && urlIsTv);
    const computedHost = !isGuest && !isAudience && !isTv && (
      liveMode === 'host' ||
      (st.connected && st.role === 'host') ||
      (!st.connected && liveMode === 'local')
    );
    const isHost = typeof o.isHost === 'boolean' ? (o.isHost && !isGuest && !isAudience && !isTv) : computedHost;
    const hasWeekendPass = typeof o.hasWeekendPass === 'boolean' ? o.hasWeekendPass : Boolean(
      (live && typeof live.hasWeekendPass === 'function' && live.hasWeekendPass()) ||
      (st && st.weekendActive) ||
      (V10() && typeof V10().weekendActive === 'function' && V10().weekendActive())
    );
    const isDaily = Boolean((g && g.engine === 'E09') || o.isDaily);
    const isPodium = o.isPodium !== false;
    const isMidGame = o.isMidGame === true;
    const alreadyShown = typeof o.alreadyShown === 'boolean' ? o.alreadyShown : hasSeenPostRound1Upgrade();
    return {
      eligible: Boolean(isPodium && !isMidGame && !isDaily && isHost && !isGuest && !isAudience && !isTv && !hasWeekendPass && !alreadyShown),
      isHost, isGuest, isAudience, isTv, hasWeekendPass, isDaily, isPodium, isMidGame, alreadyShown
    };
  }
  function buildPostRound1DualPreviewHtml(jokeText, roomCode) {
    const clean = sanitizePreviewJoke(jokeText) || '4:58pm Friday call';
    const quoted = `"${clean}"`;
    const code = esc(roomCode || getActiveRoomCode() || 'PLAY');
    return `
      <div class="cl-r1-screen-tv" aria-label="TV screen live card preview">
        <div class="cl-r1-screen-bar">
          <span>TV STAGE · ROUND 2 CUSTOM DECK</span>
          <span class="cl-r1-screen-code">${code}</span>
        </div>
        <p class="cl-r1-tv-prompt" data-r1-tv-joke="1">Order in the parlor: ${esc(quoted)} is officially on trial.</p>
        <div class="cl-r1-tv-foot">Synced live to every phone · PG Lock ready</div>
      </div>
      <div class="cl-r1-screen-phone" aria-label="Guest phone live vote preview">
        <div class="cl-r1-screen-bar">
          <span>GUEST PHONE</span>
          <span>0ms</span>
        </div>
        <p class="cl-r1-phone-q" data-r1-phone-joke="1">Who caused ${esc(quoted)}?</p>
        <div class="cl-r1-phone-votes">
          <span class="cl-r1-phone-pill">Guilty — pour the next round</span>
          <span class="cl-r1-phone-pill is-alt">Innocent — blame the Wi-Fi</span>
        </div>
      </div>
    `;
  }
  function mountPostRound1HostUpgradeCard(opts) {
    const o = opts || {};
    const g = o.game || ui.currentGame;
    const check = resolvePostRound1Eligibility(g, o);
    if (!check.eligible) return null;
    const container = o.container;
    if (!container || container.querySelector('.cl-r1-upgrade-card')) return null;

    markPostRound1UpgradeSeen();
    const roomCode = getActiveRoomCode();
    let activeTab = 'jokes';
    let collapsed = false;
    let typedTracked = false;
    let currentJoke = '4:58pm Friday call';

    const card = document.createElement('section');
    card.id = 'clPostRound1UpgradeCard';
    card.className = 'cl-r1-upgrade-card';
    card.setAttribute('data-surface', 'post_round1');
    card.setAttribute('aria-labelledby', 'clR1UpgradeTitle');
    card.innerHTML = `
      <div class="cl-r1-head">
        <div class="cl-r1-head-copy">
          <div class="cl-r1-kicker"><span aria-hidden="true">✦</span><span>Host Round 2 Upgrade · Optional</span></div>
          <h3 id="clR1UpgradeTitle" class="cl-r1-title">Round 1 landed — make Round 2 about YOUR crew.</h3>
        </div>
        <button type="button" class="cl-r1-collapse-btn" data-r1-collapse="1" aria-expanded="true" aria-controls="clR1UpgradeBody">Hide</button>
      </div>
      <div id="clR1UpgradeBody" class="cl-r1-body">
        <div class="cl-r1-tabs" role="tablist" aria-label="Weekend Host Pass previews">
          <button type="button" class="cl-r1-tab is-active" role="tab" aria-selected="true" data-r1-tab="jokes">1. Push Custom / AI Jokes to Phones</button>
          <button type="button" class="cl-r1-tab" role="tab" aria-selected="false" data-r1-tab="deck">2. Host Control Deck</button>
          <button type="button" class="cl-r1-tab" role="tab" aria-selected="false" data-r1-tab="crowd">3. 17–32 Crowd &amp; PG Lock</button>
        </div>

        <div class="cl-r1-pane" data-r1-pane="jokes" role="tabpanel">
          <div class="cl-r1-joke-input-row">
            <label class="cl-r1-joke-label" for="clR1JokeInput">Type 1 inside joke (e.g. '4:58pm Friday call') &rarr; Preview how it appears on every player's phone</label>
            <input id="clR1JokeInput" class="cl-r1-joke-input" type="text" maxlength="60" value="" placeholder="4:58pm Friday call" autocomplete="off">
            <div class="cl-r1-chips" role="group" aria-label="Sample inside jokes">
              <button type="button" class="cl-r1-chip" data-r1-sample="4:58pm Friday call">4:58pm Friday call</button>
              <button type="button" class="cl-r1-chip" data-r1-sample="burned lasagna">burned lasagna</button>
              <button type="button" class="cl-r1-chip" data-r1-sample="Slack mute fail">Slack mute fail</button>
            </div>
          </div>
          <div class="cl-r1-screens" data-r1-screens="1">
            ${buildPostRound1DualPreviewHtml(currentJoke, roomCode)}
          </div>
        </div>

        <div class="cl-r1-pane" data-r1-pane="deck" role="tabpanel" hidden>
          <div class="cl-r1-feature-grid">
            <div class="cl-r1-feature-tile">
              <strong>3-Act Night Queue</strong>
              <span>Line up Act 1 &rarr; Act 2 &rarr; Act 3 and switch games while keeping one 4-character room code.</span>
            </div>
            <div class="cl-r1-feature-tile">
              <strong>Eyes-Up Bell &amp; Timer Boost</strong>
              <span>Ring every phone back to the big screen, add +30s, pause, or skip rounds on cue.</span>
            </div>
            <div class="cl-r1-feature-tile">
              <strong>1-Click Team Shuffler</strong>
              <span>Split 6–32 players into 2–4 balanced teams with synced Gazette crests.</span>
            </div>
            <div class="cl-r1-feature-tile">
              <strong>Ad-Free TV Stage</strong>
              <span>Keep the living-room TV or Zoom share crisp with your custom host crest.</span>
            </div>
          </div>
        </div>

        <div class="cl-r1-pane" data-r1-pane="crowd" role="tabpanel" hidden>
          <div class="cl-r1-feature-grid">
            <div class="cl-r1-feature-tile">
              <strong>17–32 Active Players</strong>
              <span>Start a Weekend room for up to 32 active players (including host) on supported games.</span>
            </div>
            <div class="cl-r1-feature-tile">
              <strong>Office-Safe PG Lock</strong>
              <span>Enforce PG-safe prompts and filtering across Zoom Fridays, classrooms, and family nights.</span>
            </div>
          </div>
        </div>

        <ul class="cl-r1-trust-list" aria-label="Honest pass terms">
          <li><strong>Preview first:</strong> <a href="/#clAiPartyPackStudio">Try a free 15-card custom pack preview first</a>.</li>
          <li><strong>Delivery:</strong> After payment confirms, Weekend Pass unlocks in this browser for 72 hours. Start a Weekend room to push custom decks live and open the Host Control Deck (up to 32 players on supported games).</li>
          <li><strong>One-time buyout:</strong> One payment — $4.99 USD before tax for 72 hours. Only the host pays. No subscription or auto-renewal.</li>
          <li><strong>Privacy:</strong> Use playful non-PII inside jokes. Keep host links private. Guests join with a 4-character code, zero signup.</li>
        </ul>

        <div class="cl-r1-actions">
          <button type="button" class="cl-r1-cta-primary" data-r1-unlock="1">Unlock Weekend Host Pass — $4.99 once (72h)</button>
          <button type="button" class="cl-r1-cta-free" data-r1-free="1">Next free game (up to 16 players)</button>
        </div>
      </div>
    `;

    if (o.insertAfter && o.insertAfter.parentNode === container) {
      o.insertAfter.insertAdjacentElement('afterend', card);
    } else {
      container.appendChild(card);
    }

    window.CL_WEEKEND_FUNNEL?.track?.('post_round1_host_card_impression', 'post_round1');
    window.CL_MEASUREMENT?.track?.('pricing_view', { sku: 'weekend', surface: 'post_round1' });
    window.CL_PRICING_SURVEY?.armSurface?.('post_round1');
    let sampleTracked = false;
    const trackSampleOnce = () => {
      if (sampleTracked) return;
      sampleTracked = true;
      window.CL_MEASUREMENT?.track?.('sample_open', { sku: 'weekend', surface: 'post_round1' });
    };

    const updateDualPreview = nextVal => {
      currentJoke = nextVal;
      const screens = card.querySelector('[data-r1-screens]');
      if (screens) screens.innerHTML = buildPostRound1DualPreviewHtml(currentJoke, roomCode);
    };

    const jokeInput = card.querySelector('#clR1JokeInput');
    if (jokeInput) {
      jokeInput.addEventListener('keydown', ev => {
        if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') ev.stopPropagation();
      });
      jokeInput.addEventListener('input', () => {
        updateDualPreview(jokeInput.value);
        if (!typedTracked && sanitizePreviewJoke(jokeInput.value).length >= 2) {
          typedTracked = true;
          window.CL_WEEKEND_FUNNEL?.track?.('joke_live_preview_typed', 'post_round1');
        }
      });
    }

    card.addEventListener('click', ev => {
      const sampleLink = ev.target && ev.target.closest ? ev.target.closest('a[href="/#clAiPartyPackStudio"]') : null;
      if (sampleLink && card.contains(sampleLink)) {
        trackSampleOnce();
        return;
      }
      const btn = ev.target && ev.target.closest ? ev.target.closest('button') : null;
      if (!btn || !card.contains(btn)) return;
      if (btn.hasAttribute('data-r1-collapse')) {
        ev.stopPropagation();
        collapsed = !collapsed;
        card.classList.toggle('is-collapsed', collapsed);
        btn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
        btn.textContent = collapsed ? 'Expand' : 'Hide';
        return;
      }
      if (btn.hasAttribute('data-r1-tab')) {
        ev.stopPropagation();
        activeTab = btn.getAttribute('data-r1-tab') || 'jokes';
        card.querySelectorAll('[data-r1-tab]').forEach(tabEl => {
          const isMatch = tabEl.getAttribute('data-r1-tab') === activeTab;
          tabEl.classList.toggle('is-active', isMatch);
          tabEl.setAttribute('aria-selected', isMatch ? 'true' : 'false');
        });
        card.querySelectorAll('[data-r1-pane]').forEach(paneEl => {
          paneEl.hidden = paneEl.getAttribute('data-r1-pane') !== activeTab;
        });
        return;
      }
      if (btn.hasAttribute('data-r1-sample')) {
        ev.stopPropagation();
        const sample = btn.getAttribute('data-r1-sample') || '4:58pm Friday call';
        if (jokeInput) jokeInput.value = sample;
        updateDualPreview(sample);
        trackSampleOnce();
        if (!typedTracked) {
          typedTracked = true;
          window.CL_WEEKEND_FUNNEL?.track?.('joke_live_preview_typed', 'post_round1');
        }
        return;
      }
      if (btn.hasAttribute('data-r1-unlock')) {
        ev.stopPropagation();
        window.CL_WEEKEND_FUNNEL?.trackClick?.(ev, 'post_round1', 'buy_cta_click');
        window.CL_PRICING_SURVEY?.markCheckoutClicked?.();
        window.CL_MEASUREMENT?.track?.('checkout_click', { sku: 'weekend', surface: 'post_round1' });
        openHostPassSafe();
        return;
      }
      if (btn.hasAttribute('data-r1-free')) {
        ev.stopPropagation();
        window.CL_WEEKEND_FUNNEL?.trackClick?.(ev, 'post_round1', 'free_continue');
        const backdrop = card.closest('.cl-story-backdrop, .cl-modal-backdrop');
        if (backdrop) backdrop.remove();
        if (typeof o.onNextFreeGame === 'function') o.onNextFreeGame();
        else openVoteNextGame();
      }
    });

    return card;
  }

  function mountPlaybillCeremonyBar(g, nightSummary, nextGame, finalPlayers, finalScores) {
    setTimeout(() => {
      const card = document.querySelector('.cl-story-modal, .cl-victory-card, .cl-ceremony-card, [data-role="victory-ceremony"], .cl-modal-card');
      if (!card || card.querySelector('.cl-playbill-next-bar')) return;
      const bar = document.createElement('div');
      bar.className = 'cl-playbill-next-bar';
      const standings = (nightSummary && Array.isArray(nightSummary.standings)) ? nightSummary.standings.slice(0, 4) : [];
      const actNum = ui.playlist ? ui.playlist.index + 1 : 1;
      const totalActs = ui.playlist ? ui.playlist.games.length : 3;
      const standingsHtml = standings.length
        ? `<div class="cl-playbill-standings" style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;font-size:12px;">${standings.map((r, i) => `<span>${i === 0 ? '👑 ' : ''}${esc(r.name)} <strong>${esc(String(r.total != null ? r.total : r.score || 0))}</strong></span>`).join(' · ')}</div>`
        : '';
      bar.innerHTML = `
        <div style="font-size:11px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#F4C35C;">${esc(t(`Act ${actNum} of ${totalActs} · Cumulative Night Standings`, `第 ${actNum}/${totalActs} 幕 · 整夜累计总榜`))}</div>
        ${standingsHtml}
        ${nextGame
          ? `<button type="button" class="cl-btn cl-btn-gold cl-btn-3d cl-btn-sm" id="clPlaybillNextBtn">${esc(t(`Next on Tonight's Playbill: ${nextGame.name}`, `下一幕剧目：${gameTitle(nextGame)}`))} ›</button>`
          : `<button type="button" class="cl-btn cl-btn-gold cl-btn-3d cl-btn-sm" id="clGrandGazetteBtn">📰 ${esc(t('Print Grand Night Gazette', '打印整夜特别号外'))}</button>`}
      `;
      card.appendChild(bar);
      const nb = bar.querySelector('#clPlaybillNextBtn');
      if (nb && nextGame) nb.onclick = () => {
        const backdrop = card.closest('.cl-story-backdrop, .cl-modal-backdrop, .cl-sheet-backdrop, .cl-victory-backdrop');
        if (backdrop) backdrop.remove();
        ui.playlist.index += 1;
        safeSFX.fanfare();
        launchGame(nextGame, Boolean(ui.botMode));
      };
      const gb = bar.querySelector('#clGrandGazetteBtn');
      if (gb) gb.onclick = () => {
        if (ART.downloadBragCard && typeof ART.downloadBragCard === 'function') {
          ART.downloadBragCard({
            gameName: (nightSummary && (state.lang === 'zh' ? nightSummary.titleZh : nightSummary.titleEn)) || gameTitle(g),
            players: finalPlayers,
            scores: finalScores,
            roomCode: getActiveRoomCode(),
            nightSummary,
            superlatives: computeGameSuperlatives(g, finalPlayers, finalScores),
            lang: state.lang,
            world: worldFor(g)
          });
          window.CL_MEASUREMENT?.track('export');
        }
      };
    }, 30);
  }

  function renderPlaylistBar() {
    const stage = document.getElementById('stageView'); if (!stage) return;
    const existing = document.getElementById('clPlaylistBar');
    if (!ui.playlist || !Array.isArray(ui.playlist.games) || !ui.playlist.games.length) { if (existing) existing.remove(); return; }
    const { games, index } = ui.playlist, nextGame = games[index + 1];
    const bar = existing || document.createElement('div'); bar.id = 'clPlaylistBar'; bar.className = 'cl-playlist-bar';
    bar.innerHTML = `<span>${esc(t(`Act ${index+1} of ${games.length} · Tonight's Playbill`,`第 ${index+1}/${games.length} 幕 · 今晚剧目`))}</span>${nextGame?`<button type="button" class="cl-playlist-next" id="plNextBtn">${esc(t(`Next: ${nextGame.name} ›`,`下一幕：${gameTitle(nextGame)} ›`))}</button>`:`<button type="button" class="cl-playlist-next" id="plDoneBtn">${esc(t('Finish Night ✓','结束聚会 ✓'))}</button>`}`;
    if (!existing) stage.prepend(bar);
    const nb = document.getElementById('plNextBtn'), db = document.getElementById('plDoneBtn');
    if (nb) nb.onclick = () => { ui.playlist.index += 1; safeSFX.fanfare(); launchGame(nextGame, Boolean(ui.botMode)); };
    if (db) db.onclick = () => { ui.playlist = null; clearNightSessionSafe(); safeSFX.win(); exitToHub(); };
  }

  function closeTableMenu() {
    ui.tableMenuOpen = false;
    const pop = document.getElementById('clTableMenuPopover');
    if (pop) pop.classList.remove('is-open');
    const btn = document.getElementById('btnTableMenu');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }
  function toggleTableMenu(forceOpen) {
    const next = typeof forceOpen === 'boolean' ? forceOpen : !ui.tableMenuOpen;
    ui.tableMenuOpen = next;
    if (next) closeAudioPopover();
    const pop = document.getElementById('clTableMenuPopover');
    if (pop) pop.classList.toggle('is-open', next);
    const btn = document.getElementById('btnTableMenu');
    if (btn) btn.setAttribute('aria-expanded', next ? 'true' : 'false');
  }
  function ensureTableMenuPopover(g) {
    const head = document.getElementById('stageHead');
    if (!head) return null;
    head.style.position = head.style.position || 'relative';
    let pop = document.getElementById('clTableMenuPopover');
    if (!pop) {
      pop = document.createElement('div');
      pop.id = 'clTableMenuPopover';
      pop.className = 'cl-table-menu-popover';
      pop.setAttribute('role', 'menu');
      head.appendChild(pop);
    }
    pop.classList.toggle('is-open', Boolean(ui.tableMenuOpen));
    pop.innerHTML = `
      <button type="button" class="cl-tm-item" id="btnRules" data-action="open-rules" role="menuitem" aria-label="${esc(t('House Rules','自定义规则'))}">
        <span class="cl-icon-s">${icon('sliders','⚙')}</span>
        <span class="cl-tm-lbl">${esc(t('House Rules','自定义规则'))}</span>
        <kbd class="cl-tm-kbd">H</kbd>
      </button>
      <button type="button" class="cl-tm-item" id="btnFocusRail" role="menuitem" aria-pressed="${ui.focusMode?'true':'false'}">
        <span class="cl-icon-s">${icon('layoutFocus','◫')}</span>
        <span class="cl-tm-lbl">${esc(ui.focusMode?t('Show Side Rail','显示边栏'):t('Focus Mode','专注模式'))}</span>
        <kbd class="cl-tm-kbd">F</kbd>
      </button>
      <button type="button" class="cl-tm-item" id="btnTvMode" role="menuitem" aria-pressed="${ui.tvMode?'true':'false'}">
        <span class="cl-icon-s">${icon('tv','▣')}</span>
        <span class="cl-tm-lbl">${esc(ui.tvMode?t('Exit TV Mode','退出电视模式'):v('nav.tvMode','TV Mode','电视模式'))}</span>
        <kbd class="cl-tm-kbd">T</kbd>
      </button>
      <button type="button" class="cl-tm-item" id="stHelpBtn" role="menuitem" aria-label="${esc(t('How to play','玩法说明'))}">
        <span class="cl-icon-s">${icon('help','?')}</span>
        <span class="cl-tm-lbl">${esc(t('How to Play','玩法说明'))}</span>
        <kbd class="cl-tm-kbd">?</kbd>
      </button>
      <div class="cl-tm-sep" role="separator"></div>
      <button type="button" class="cl-tm-item" id="btnHostVoiceToggle" role="menuitemcheckbox" aria-checked="${state.hostVoice?'true':'false'}" aria-pressed="${state.hostVoice?'true':'false'}">
        <span class="cl-icon-s" aria-hidden="true">🦉</span>
        <span class="cl-tm-lbl">${esc(v('v12.tableMenu.hostVoice','Barnaby Voice','巴纳比语音'))}</span>
        <span class="cl-tm-val">${esc(state.hostVoice?t('On','开'):t('Off','关'))}</span>
      </button>
      <button type="button" class="cl-tm-item" id="btnColorblindToggle" role="menuitemcheckbox" aria-checked="${state.colorblind?'true':'false'}" aria-pressed="${state.colorblind?'true':'false'}">
        <span class="cl-icon-s" aria-hidden="true">◈</span>
        <span class="cl-tm-lbl">${esc(v('v14.a11y.colorblind','Colorblind Symbols','色觉辅助符号'))}</span>
        <span class="cl-tm-val">${esc(state.colorblind?t('On','开'):t('Off','关'))}</span>
      </button>
      <button type="button" class="cl-tm-item" id="btnPrintKitMenu" role="menuitem">
        <span class="cl-icon-s" aria-hidden="true">🖨</span>
        <span class="cl-tm-lbl">${esc(v('v14.print.menuItem','Print Tabletop Kit','打印桌面版'))}</span>
        <kbd class="cl-tm-kbd">P</kbd>
      </button>
    `;
    const rBtn = pop.querySelector('#btnRules');
    if (rBtn) rBtn.onclick = () => { closeTableMenu(); safeSFX.tap(); openRulesDrawer(); };
    const fBtn = pop.querySelector('#btnFocusRail');
    if (fBtn) fBtn.onclick = () => {
      closeTableMenu();
      ui.focusMode = !ui.focusMode;
      const st = document.getElementById('stageView');
      if (st) st.classList.toggle('is-focus-mode', ui.focusMode);
      renderStageChrome(g);
    };
    const tBtn = pop.querySelector('#btnTvMode');
    if (tBtn) tBtn.onclick = () => { closeTableMenu(); toggleTvMode(); renderStageChrome(g); };
    const hBtn = pop.querySelector('#stHelpBtn');
    if (hBtn) hBtn.onclick = () => { closeTableMenu(); safeSFX.tap(); openOverlay({ type: 'tutorial', game: g, step: 0, returnToStage: true }); };
    const hvBtn = pop.querySelector('#btnHostVoiceToggle');
    if (hvBtn) hvBtn.onclick = () => {
      safeSFX.tap();
      window.CL_HOST.setVoiceEnabled(!state.hostVoice);
      hvBtn.setAttribute('aria-checked', state.hostVoice ? 'true' : 'false');
    };
    const cbBtn = pop.querySelector('#btnColorblindToggle');
    if (cbBtn) cbBtn.onclick = () => {
      safeSFX.tap();
      state.colorblind = !state.colorblind;
      document.body.classList.toggle('is-colorblind-mode', state.colorblind);
      saveState();
      cbBtn.setAttribute('aria-checked', state.colorblind ? 'true' : 'false');
      cbBtn.setAttribute('aria-pressed', state.colorblind ? 'true' : 'false');
      const valEl = cbBtn.querySelector('.cl-tm-val');
      if (valEl) valEl.textContent = state.colorblind ? t('On', '开') : t('Off', '关');
      const msg = state.colorblind ? t('Colorblind symbols enabled', '已开启色觉辅助符号') : t('Colorblind symbols disabled', '已关闭色觉辅助符号');
      announceSr(msg);
      showToast(msg);
    };
    const pkBtn = pop.querySelector('#btnPrintKitMenu');
    if (pkBtn) pkBtn.onclick = () => {
      closeTableMenu();
      safeSFX.tap();
      if (ART.printTabletopKit && typeof ART.printTabletopKit === 'function') {
        ART.printTabletopKit(ui.currentGame || g, window.__CL_ACTIVE_PRINT_PAYLOAD__ || null);
      } else {
        showToast(t('Printable kit unavailable', '打印组件暂未加载'));
      }
    };
    return pop;
  }

  function renderStageChrome(g) {
    renderPlaylistBar();
    const back = document.getElementById('btnBack');
    if (back) { back.innerHTML = `<span class="cl-icon-s">${icon('chevronLeft','‹')}</span>`; back.setAttribute('aria-label', t('Back','返回')); back.onclick = () => { safeSFX.tap(); requestLeaveGame(); }; }
    let titleEl = document.getElementById('gameTitle');
    if (!titleEl) {
      titleEl = document.createElement('h1');
      titleEl.id = 'gameTitle';
      document.querySelector('#stageHead .cl-stage-title-wrap').prepend(titleEl);
    }
    titleEl.textContent = gameTitle(g);
    const metaEl = document.getElementById('gameMeta'); if (metaEl) metaEl.textContent = `${cueText(g)} · ${formatPlayers(g)}`;
    const actions = document.getElementById('stageActions');
    if (actions) {
      actions.innerHTML = `
        ${g.engine !== 'E09' ? `<button type="button" class="cl-chrome-btn cl-chrome-btn-pill cl-stage-invite-btn" id="btnStageInvite" aria-label="${esc(t('Invite friends to room','邀请好友加入房间'))}"><span class="cl-icon-s">${icon('share','↗')}</span><span>${esc(getActiveRoomCode())}</span></button>` : ''}
        ${g.engine !== 'E09' ? `<button type="button" class="cl-chrome-btn cl-chrome-btn-pill" id="btnVoteNext" aria-label="${esc(t('Vote Next Game','投票切下款'))}"><span class="cl-icon-s">${icon('sparkles','✦')}</span><span>${esc(t('Vote Next','切下款'))}</span></button>` : ''}
        <button type="button" class="cl-chrome-btn" id="stMuteBtn" aria-label="${esc(t('Audio Mixer','音效混音台'))}"><span class="cl-icon-s">${state.muted?icon('soundOff'):icon('soundOn')}</span></button>
        <button type="button" class="cl-chrome-btn cl-chrome-btn-pill" id="btnNewRound"><span class="cl-icon-s">${icon('refresh')}</span><span>${esc(t('New','重开'))}</span></button>
        <button type="button" class="cl-chrome-btn cl-chrome-btn-pill cl-btn-table-menu" id="btnTableMenu" aria-haspopup="menu" aria-expanded="${ui.tableMenuOpen?'true':'false'}" aria-controls="clTableMenuPopover" aria-label="${esc(v('v12.tableMenu.label','Table Menu','桌台菜单'))}"><span class="cl-icon-s">${icon('sliders','⚙')}</span><span>${esc(v('v12.tableMenu.short','Table','桌台'))}</span></button>
      `;
      const invBtn = document.getElementById('btnStageInvite');
      if (invBtn) invBtn.onclick = () => { closeTableMenu(); safeSFX.tap(); openOverlay({ type: 'inviteCard', game: g }); };
      const vnBtn = document.getElementById('btnVoteNext');
      if (vnBtn) vnBtn.onclick = () => { closeTableMenu(); safeSFX.tap(); openVoteNextGame(); };
      document.getElementById('stMuteBtn').onclick = () => { closeTableMenu(); safeSFX.tap(); toggleAudioPopover(); };
      document.getElementById('btnNewRound').onclick = () => {
        closeTableMenu(); safeSFX.flip(); ui.stageInteracted = false;
        if (typeof ENGINES[g.engine] !== 'function') { launchGame(g, Boolean(ui.botMode), { skipCurtain: true }); return; }
        mountEngine(g);
      };
      const tmBtn = document.getElementById('btnTableMenu');
      if (tmBtn) tmBtn.onclick = e => { e.stopPropagation(); safeSFX.tap(); toggleTableMenu(); };
    }
    ensureTableMenuPopover(g);
  }

  function nextGameForCeremony(g) {
    if (ui.playlist && ui.playlist.games[ui.playlist.index + 1]) {
      return () => { ui.playlist.index += 1; launchGame(ui.playlist.games[ui.playlist.index], Boolean(ui.botMode)); };
    }
    if (ui.dailyGauntlet && g.engine === 'E09') {
      const nextDaily = DAILY_GAMES.find(d => d.slug !== g.slug && !state.dailyTodaySlugs.includes(d.slug));
      if (nextDaily) return () => launchGame(nextDaily, false);
    }
    return null;
  }

  function computeGameSuperlatives(g, roster, scoresArr) {
    const api = V10();
    const fn = (api && typeof api.computeSuperlatives === 'function')
      ? api.computeSuperlatives
      : (api && api.passport && typeof api.passport.computeSuperlatives === 'function')
        ? api.passport.computeSuperlatives
        : null;
    if (fn) {
      try {
        const res = fn({ players: roster, scores: scoresArr, game: g, slug: g.slug, engine: g.engine, lang: state.lang });
        if (Array.isArray(res) && res.length) return res;
      } catch (_) { /* optional */ }
    }
    return undefined;
  }

  function ensureA11yNodes() {
    if (!document.querySelector('.cl-skip-link')) {
      const skip = document.createElement('a');
      skip.className = 'cl-skip-link';
      skip.href = '#clApp';
      skip.textContent = t('Skip to games', '跳转到游戏内容');
      document.body.prepend(skip);
    }
    if (!document.getElementById('clSrAnnouncer')) {
      const ann = document.createElement('div');
      ann.id = 'clSrAnnouncer';
      ann.className = 'cl-sr-only';
      ann.setAttribute('aria-live', 'polite');
      document.body.appendChild(ann);
    }
  }
  function announceSr(text) {
    const el = document.getElementById('clSrAnnouncer');
    if (!el || !text) return;
    el.textContent = '';
    setTimeout(() => { el.textContent = String(text); }, 16);
  }
  function showComebackBanner(kind, labelEn, labelZh) {
    const old = document.querySelector('.cl-comeback-banner');
    if (old) old.remove();
    const el = document.createElement('div');
    el.className = `cl-comeback-banner is-${kind === 'comeback' ? 'comeback' : 'streak'}`;
    el.setAttribute('role', 'status');
    const txt = t(labelEn || (kind === 'comeback' ? 'COMEBACK!' : 'ON FIRE!'), labelZh || (kind === 'comeback' ? '逆风翻盘！' : '手感火热！'));
    el.textContent = txt;
    document.body.appendChild(el);
    announceSr(txt);
    if (window.CL_HOST && typeof window.CL_HOST.say === 'function') {
      window.CL_HOST.say(kind === 'comeback' ? 'shock' : 'hype', labelEn, labelZh, { force: false });
    }
    setTimeout(() => { if (el.parentNode) el.remove(); }, 2200);
  }

  // Keep scores for the current game by player ID across renders and reconnects.
  const livePoints = new Map();
  function makeCtx(g, round) {
    const live = LIVE();
    const st = getLiveStatus();
    const liveMode = getLiveMode();
    const livePlayers = Array.isArray(st.players) ? st.players : [];
    const liveAudience = Array.isArray(st.audience) ? st.audience : [];
    const myId = (live && typeof live.getMyId === 'function') ? live.getMyId() : (st.selfId || '');
    const useLiveRoster = liveMode !== 'local' && livePlayers.length > 0 && g.engine !== 'E09';
    const useBotRoster = !useLiveRoster && ui.botMode && g.engine !== 'E09' && g.engine !== 'E10';
    const roster = useLiveRoster ? livePlayers.map(p => p.name || 'Player') : (useBotRoster ? [state.profileName, ...BOT_NAMES] : state.players);
    const activeCode = getActiveRoomCode();
    const seatKeys = useLiveRoster ? livePlayers.map(p => activeCode + '/' + p.id) : [];
    const roundScores = useLiveRoster ? seatKeys.map(id => livePoints.get(id) || 0) : state.scores;
    function awardSeat(index, points) {
      if (!useLiveRoster) return addScore(index, points);
      const i = Number(index), delta = Number(points);
      if (!Number.isInteger(i) || i < 0 || i >= seatKeys.length || !Number.isFinite(delta)) return;
      roundScores[i] = Math.round(roundScores[i] + delta);
      livePoints.set(seatKeys[i], roundScores[i]);
    }
    const readScores = useLiveRoster ? () => roundScores.slice() : getScores;
    return {
      decks: getMergedDecks(), players: roster, scores: roundScores, botMode: !useLiveRoster && ui.botMode,
      playMode: state.playMode,
      liveMode, livePlayers, liveAudience, myId,
      isHost: liveMode === 'host',
      isController: liveMode === 'controller' || liveMode === 'audience',
      isTv: liveMode === 'tv',
      isAudience: liveMode === 'audience',
      houseRules: getHouseRulesForGame(g),
      v10: V10(), live, atmo: ATMO(), host: window.CL_HOST,
      hostQuip: (mood, en, zh, opts) => {
        if (window.CL_HOST && typeof window.CL_HOST.say === 'function') return window.CL_HOST.say(mood, en, zh, opts);
        return false;
      },
      announceMoment: (kind, labelEn, labelZh) => showComebackBanner(kind, labelEn, labelZh),
      suspenseReveal: (labelEn, labelZh, durationMs, onReveal) => {
        const a = ATMO();
        if (a && typeof a.suspenseReveal === 'function') {
          return a.suspenseReveal({ labelEn, labelZh, durationMs: durationMs || 560, onReveal });
        }
        if (typeof onReveal === 'function') onReveal();
      },
      burstAt: (xOrEl, yOrPreset, maybePreset) => {
        const a = ATMO();
        if (!a) return;
        if (xOrEl && typeof xOrEl === 'object' && xOrEl.nodeType === 1 && a.burstFromEl) {
          a.burstFromEl(xOrEl, yOrPreset || 'gold');
        } else if (a.burstAt) {
          a.burstAt(xOrEl, yOrPreset, maybePreset || 'gold');
        }
      },
      screenShake: (px, ms) => { const a = ATMO(); if (a && a.screenShake) a.screenShake(px, ms); },
      activeChallenge: ui.activeChallenge && ui.activeChallenge.slug === g.slug ? ui.activeChallenge : null,
      activeAsync: ui.activeAsync && ui.activeAsync.slug === g.slug ? ui.activeAsync : null,
      recordMatch: payload => {
        finishMeasuredRound(round);
        return recordMatchPassport(Object.assign({ slug: g.slug, engine: g.engine, players: roster }, payload || {}));
      },
      openChallengeShare: opts => openChallengeShare(Object.assign({ slug: g.slug }, opts || {})),
      openAsyncPass: opts => openAsyncPass(Object.assign({ slug: g.slug }, opts || {})),
      openVoteNextGame,
      showDuelVerdict,
      openDeckStudio: () => openOverlay({ type: 'deckStudio' }),
      addScore: awardSeat, getScores: readScores, roomCode: activeCode, lang: state.lang,
      t, esc, pick, shuffle, SFX: safeSFX, confetti: safeConfetti,
      UI_ICONS: ART.UI_ICONS || {}, voice: VOICE,
      avatarHtml: (player, idx, size) => avatarHtml(player, idx === 0 ? state.profileAvatarIdx : idx, size || 30),
      renderHostMiniHtml: gameArg => renderHostMiniHtml(gameArg || g),
      openRulesDrawer,
      openVictoryCeremony: opts => {
        if (ART.openVictoryCeremony && typeof ART.openVictoryCeremony === 'function') {
          const finalPlayers = (opts && Array.isArray(opts.players)) ? opts.players : roster;
          const finalScores = (opts && Array.isArray(opts.scores)) ? opts.scores : readScores();
          const nightSummary = recordAndGetNightSummary(g, finalPlayers, finalScores);
          const nextPlGame = (ui.playlist && Array.isArray(ui.playlist.games)) ? ui.playlist.games[ui.playlist.index + 1] : null;
          const res = ART.openVictoryCeremony(Object.assign({
            slug: g.slug,
            engine: g.engine,
            title: gameTitle(g),
            gameName: gameTitle(g),
            players: finalPlayers,
            scores: finalScores,
            roomCode: activeCode,
            nightSummary: nightSummary || undefined,
            superlatives: (opts && opts.superlatives) || computeGameSuperlatives(g, finalPlayers, finalScores),
            lang: state.lang,
            world: worldFor(g),
            streakCount: streakCount(),
            onPlayAgain: () => { ui.stageInteracted = false; mountEngine(g); },
            onNextGame: nextGameForCeremony(g),
            onVoteNext: openVoteNextGame
          }, opts || {}));
          finishMeasuredRound(round);
          if (nightSummary) mountPlaybillCeremonyBar(g, nightSummary, nextPlGame, finalPlayers, finalScores);
          setTimeout(() => {
            const modal = document.querySelector('.cl-story-modal');
            if (!modal) return;
            const nextFn = nextGameForCeremony(g);
            mountPostRound1HostUpgradeCard({
              container: modal,
              insertAfter: modal.querySelector('.cl-story-nav'),
              game: g,
              isPodium: true,
              isMidGame: false,
              onNextFreeGame: () => {
                if (typeof nextFn === 'function') nextFn();
                else openVoteNextGame();
              }
            });
          }, 35);
          return res;
        }
        return null;
      },
      markDailySolved: (slug, day, seconds, shareText) => {
        markDailySolved(slug || g.slug, day, seconds, shareText);
        if (!slug || slug === g.slug) finishMeasuredRound(round);
      },
      getDailySolved: slug => getDailySolved(slug || g.slug),
      onRoundEnd: summary => {
        if (g.engine === 'E09') markDailySolved(g.slug, 1, 0, '');
        finishMeasuredRound(round);
        if (summary && typeof summary === 'string') showToast(summary);
        if (g.engine !== 'E09') {
          setTimeout(() => {
            if (document.querySelector('.cl-story-modal')) return;
            const playArea = document.getElementById('playArea');
            if (!playArea) return;
            const target = playArea.querySelector('.cl-arena-main') || playArea;
            const nextFn = nextGameForCeremony(g);
            mountPostRound1HostUpgradeCard({
              container: target,
              game: g,
              isPodium: true,
              isMidGame: false,
              onNextFreeGame: () => {
                if (typeof nextFn === 'function') nextFn();
                else openVoteNextGame();
              }
            });
          }, 45);
        }
      }
    };
  }

  function mountEngine(g, source = 'restart') {
    const previous = measuredRound;
    runCleanup();
    const atmo = ATMO();
    if (atmo && atmo.setDanger) { try { atmo.setDanger(0); } catch (_) { /* optional */ } }
    const area = document.getElementById('playArea'); if (!area) return;
    area.innerHTML = '';
    const fn = ENGINES[g.engine];
    const round = source === 'render' && previous
      ? { ...previous, mounted: false }
      : { slug: g.slug, started: false, finished: false, mounted: false };
    measuredRound = round;
    if (source === 'launch' || source === 'restart') beginMeasuredRound(round);
    if (typeof fn !== 'function') { round.mounted = true; finishMeasuredRound(round, 'engine_unavailable'); area.innerHTML = `<div class="cl-panel" style="text-align:center;padding:32px;">${esc(t(`Engine ${g.engine} unavailable`,`引擎 ${g.engine} 暂未加载`))}</div>`; return; }
    try {
      const cl = fn(area, g, makeCtx(g, round));
      if (typeof cl === 'function') ui.currentCleanup = cl;
      // Initial rendering (including restored daily results) is not a win.
      round.mounted = true;
    }
    catch (err) { round.mounted = true; finishMeasuredRound(round, 'engine_mount_failed'); console.error(`Engine mount failed for ${g.slug}:`, err); area.innerHTML = `<div class="cl-panel" style="text-align:center;padding:28px;"><h3>${esc(t('Round could not start','本局启动失败'))}</h3><p>${esc(String(err && err.message || err))}</p></div>`; }
  }

  function launchGame(gOrSlug, botMode, opts) {
    const g = typeof gOrSlug === 'string' ? GAMES.find(x => x.slug === resolveSlug(gOrSlug)) : gOrSlug;
    if (!g) return;
    const myToken = ++ui.launchToken;
    const fromLive = Boolean(opts && opts.fromLive);
    const skipCurtain = Boolean(opts && opts.skipCurtain);
    const preserveSsr = Boolean(opts && opts.preserveSsr);
    const isSwitchingOrEntering = !ui.currentGame || ui.currentGame.slug !== g.slug;
    const prepareBootStage = () => {
      ui.currentGame = g; ui.botMode = Boolean(botMode); ui.focusMode = false; ui.stageInteracted = false; ui.openDropdown = null;
      closeAudioPopover(); closeRulesDrawer(); closeTableMenu();
      stopBokeh(); stopSlideAuto();
      showView('stageView');
      document.body.classList.add('is-in-stage');
      const liveMode = getLiveMode();
      document.body.classList.toggle('is-controller-mode', liveMode === 'controller' || liveMode === 'audience');
      renderCinemaHero(); applyStageTheme(g);
      renderStageChrome(g); syncTvCornerBadge(); renderDock();
      const area = document.getElementById('playArea');
      if (area && !area.querySelector('.cl-game-index') && !Array.from(area.children).some(el => el.tagName !== 'NOSCRIPT')) {
        area.innerHTML = `<div class="cl-panel" id="clStageLoading" style="text-align:center;padding:28px;" role="status" aria-live="polite"><p style="margin:0;color:var(--cl-muted);">${esc(t(`Loading ${g.name}…`, `正在加载 ${gameTitle(g)}…`))}</p></div>`;
      }
    };
    const renderStageLoadError = () => {
      if (myToken !== ui.launchToken) return;
      prepareBootStage();
      const area = document.getElementById('playArea');
      if (!area) return;
      const existingErr = area.querySelector('#clStageLoadError');
      if (existingErr) existingErr.remove();
      const loadingEl = area.querySelector('#clStageLoading');
      if (loadingEl) loadingEl.remove();
      const box = document.createElement('div');
      box.id = 'clStageLoadError';
      box.className = 'cl-panel';
      box.setAttribute('role', 'alert');
      box.style.cssText = 'text-align:center;padding:24px;margin:0 auto 16px;max-width:560px;';
      box.innerHTML = `
        <h2 style="margin:0 0 8px;">${esc(t(`Could not load ${g.name}`, `无法加载 ${gameTitle(g)}`))}</h2>
        <p style="margin:0 0 16px;color:var(--cl-muted);">${esc(t('Check your connection and retry, or return to the lobby.', '请检查网络后重试，或返回大厅选择其他游戏。'))}</p>
        <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;">
          <button type="button" class="cl-cta-gold" id="btnStageRetry" style="width:auto;padding:0 22px;min-height:42px;">${esc(t('Retry', '重试加载'))}</button>
          <button type="button" class="cl-cta-secondary" id="btnStageBackToLobby" style="width:auto;padding:0 20px;min-height:42px;">${esc(t('Back to Lobby', '返回大厅'))}</button>
        </div>
      `;
      area.prepend(box);
      const retryBtn = box.querySelector('#btnStageRetry');
      if (retryBtn) retryBtn.onclick = () => {
        safeSFX.tap();
        launchGame(g, Boolean(botMode), Object.assign({}, opts, { skipCurtain: true, preserveSsr: Boolean(area.querySelector('.cl-game-index')) }));
      };
      const backBtn = box.querySelector('#btnStageBackToLobby');
      if (backBtn) backBtn.onclick = () => { safeSFX.tap(); exitToHub(); };
    };
    const doSwap = () => {
      if (myToken !== ui.launchToken) return;
      // The night summary adds each act once. Each game starts with its own scores.
      livePoints.clear();
      if (getLiveMode() === 'local' || g.engine === 'E09') {
        state.scores = state.players.map(() => 0);
        saveState();
      }
      ui.currentGame = g; ui.botMode = Boolean(botMode); ui.focusMode = false; ui.stageInteracted = false; ui.openDropdown = null;
      closeAudioPopover(); closeRulesDrawer(); closeTableMenu();
      stopBokeh(); stopSlideAuto();
      recordRecent(g.slug);
      showView('stageView');
      document.body.classList.add('is-in-stage');
      const liveMode = getLiveMode();
      document.body.classList.toggle('is-controller-mode', liveMode === 'controller' || liveMode === 'audience');
      renderCinemaHero(); applyStageTheme(g);
      safeBGM.setWorld(worldFor(g));
      if (ui.bgmArmed && safeBGM.isPlaying()) safeBGM.start();
      if (!fromLive && g.engine !== 'E09') {
        const live = LIVE();
        const st = getLiveStatus();
        if (live && st.connected && ((typeof live.isHost === 'function' && live.isHost()) || st.role === 'host') && typeof live.switchGame === 'function') {
          ui.pendingHostBroadcastSlug = null;
          try { live.switchGame(g.slug); } catch (_) { /* ignore */ }
        } else if (live && !st.connected && st.role === 'host' && ui.hostedGameSlug === g.slug) {
          ui.pendingHostBroadcastSlug = g.slug;
        }
      }
      // The relay clears previous stage data on switch, so select first
      // and only then let the new engine send its initial state.
      renderStageChrome(g); syncTvCornerBadge(); renderDock(); ensureReactionBar(); ensureHostCorner(); mountEngine(g, fromLive || skipCurtain ? 'automatic' : 'launch'); scrollTopInstant();
    };
    const atmo = ATMO();
    const proceedLaunch = () => {
      if (myToken !== ui.launchToken) return;
      if (!skipCurtain && isSwitchingOrEntering && atmo && typeof atmo.enterStage === 'function') {
        safeSFX.curtain();
        try {
          const world = worldFor(g);
          atmo.enterStage({
            title: gameTitle(g),
            kicker: cueText(g),
            world,
            artworkUrl: worldArtUrl(world),
            onMidpoint: doSwap
          });
          return;
        } catch (_) { /* fallback sync */ }
      }
      doSwap();
    };
    const loader = window.CL_LOADER;
    const isLazy = Boolean(loader && typeof loader.isLazyMode === 'function' && loader.isLazyMode());
    const needsDict = isLazy && !(window.CL_DICT && window.CL_DICT.ready);
    if ((!ENGINES[g.engine] || !Object.keys(DECKS).length || needsDict) && loader && typeof loader.ensureForGame === 'function') {
      if (preserveSsr) prepareBootStage();
      let loadToastTimer = setTimeout(() => {
        if (myToken === ui.launchToken) showToast(t(`Loading ${g.name}…`, `正在加载 ${gameTitle(g)}…`));
      }, preserveSsr ? 450 : 100);
      const onLoaded = () => {
        clearTimeout(loadToastTimer);
        loadToastTimer = null;
        if (myToken !== ui.launchToken) return;
        if (typeof window.__CL_MERGE_DECKS__ === 'function') window.__CL_MERGE_DECKS__();
        if (typeof ENGINES[g.engine] !== 'function') {
          renderStageLoadError();
          return;
        }
        proceedLaunch();
      };
      const onFailed = () => {
        clearTimeout(loadToastTimer);
        loadToastTimer = null;
        if (myToken !== ui.launchToken) return;
        renderStageLoadError();
      };
      Promise.resolve(loader.ensureForGame(g)).then(onLoaded, onFailed);
      return;
    }
    if (typeof ENGINES[g.engine] !== 'function') {
      renderStageLoadError();
      return;
    }
    proceedLaunch();
  }

  function requestLeaveGame() { if (ui.stageInteracted) openOverlay({ type: 'leave' }); else { ui.playlist = null; ui.dailyGauntlet = false; exitToHub(); } }
  function exitToHub() {
    ui.launchToken += 1;
    if (ui.currentGame && ui.currentGame.engine !== 'E09' && getLiveMode() === 'host') {
      LIVE()?.returnToRoom?.();
    }
    runCleanup(); closeAudioPopover(); closeRulesDrawer(); closeTableMenu(); hideHostCorner();
    const atmo = ATMO();
    if (atmo) {
      try {
        if (atmo.setDanger) atmo.setDanger(0);
        if (atmo.setTheme) atmo.setTheme(state.theme);
      } catch (_) { /* optional */ }
    }
    ui.currentGame = null; ui.botMode = false; ui.focusMode = false; ui.stageInteracted = false;
    document.body.classList.remove('is-controller-mode');
    document.body.removeAttribute('data-world');
    safeBGM.setWorld('hub');
    const p = document.getElementById('clPlaylistBar'); if (p) p.remove();
    switchTab(ui.activeTab);
  }

  function renderAll() {
    document.documentElement.dataset.theme = state.theme;
    renderTopbar();
    if (ui.currentGame) { applyStageTheme(ui.currentGame); renderStageChrome(ui.currentGame); ensureReactionBar(); mountEngine(ui.currentGame, 'render'); }
    else switchTab(ui.activeTab);
    renderDock();
    if (ui.overlay) renderOverlay();
  }

  if (!reducedMotion) {
    document.addEventListener('pointermove', e => {
      const card = e.target.closest('.cl-tilt-card'); if (!card) return;
      const r = card.getBoundingClientRect(), px = (e.clientX - r.left)/r.width, py = (e.clientY - r.top)/r.height;
      card.style.setProperty('--rx', `${((0.5-py)*7).toFixed(2)}deg`);
      card.style.setProperty('--ry', `${((px-0.5)*7).toFixed(2)}deg`);
      card.style.setProperty('--mx', `${(px*100).toFixed(1)}%`);
      card.style.setProperty('--my', `${(py*100).toFixed(1)}%`);
    });
    document.addEventListener('pointerout', e => {
      const card = e.target.closest('.cl-tilt-card');
      if (card && !card.contains(e.relatedTarget)) { card.style.setProperty('--rx','0deg'); card.style.setProperty('--ry','0deg'); }
    });
  }

  window.addEventListener('scroll', updateTopbarScroll, { passive: true });
  document.addEventListener('click', e => {
    const phoneSbBtn = e.target && e.target.closest && e.target.closest('.cl-phone-soundboard [data-soundboard-clip]');
    if (phoneSbBtn) {
      triggerSoundboardPad(phoneSbBtn.dataset.soundboardClip, phoneSbBtn.closest('.cl-phone-soundboard'));
      return;
    }
    if (ui.openDropdown && !e.target.closest('.cl-dropdown')) { ui.openDropdown = null; if (!ui.currentGame && ui.activeTab === 'games') renderLobby(); }
    if (ui.audioPopoverOpen && e.target.isConnected && !e.target.closest('#clAudioPopover') && !e.target.closest('#stMuteBtn')) closeAudioPopover();
    if (ui.tableMenuOpen && e.target.isConnected && !e.target.closest('#clTableMenuPopover') && !e.target.closest('#btnTableMenu')) closeTableMenu();
    const rb = document.getElementById('clReactBar');
    if (rb && e.target.isConnected && !e.target.closest('#clReactBar')) {
      if (rb.classList.contains('is-open')) {
        rb.classList.remove('is-open');
        const tgl = rb.querySelector('.cl-react-toggle');
        if (tgl) tgl.setAttribute('aria-expanded', 'false');
      }
      if (ui.soundboardOpen) {
        ui.soundboardOpen = false;
        const sb = rb.querySelector('#clSoundboardTray');
        if (sb) sb.classList.remove('is-open');
        const sbBtn = rb.querySelector('#btnSoundboardToggle');
        if (sbBtn) sbBtn.setAttribute('aria-expanded', 'false');
      }
    }
  });
  // Deep links and live synchronization can open a stage without a player
  // action. Wait for an actual game control, never a preload or room echo.
  function observeGameAction(e) {
    if (!e.isTrusted || !ui.currentGame || !measuredRound?.mounted || measuredRound.started) return;
    const area = document.getElementById('playArea');
    if (!area || !area.contains(e.target) || e.target.closest?.('.cl-phone-soundboard, [data-shipsite-export], a[download]')) return;
    const control = e.target.closest?.('button, input, select, textarea, canvas, [role="button"]');
    if (!control || control.matches(':disabled, [aria-disabled="true"]')) return;
    if (e.type === 'pointerdown' && control.tagName !== 'CANVAS') return;
    if (['tv', 'audience'].includes(getLiveMode())) return;
    beginMeasuredRound(measuredRound);
  }
  document.addEventListener('click', observeGameAction, true);
  document.addEventListener('input', observeGameAction, true);
  document.addEventListener('pointerdown', observeGameAction, true);
  document.addEventListener('pointerdown', e => { const a = document.getElementById('playArea'); if (ui.currentGame && a && a.contains(e.target)) ui.stageInteracted = true; });
  window.addEventListener('keydown', e => {
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
    const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable);
    if (e.key === 'Escape') {
      if (document.querySelector('.cl-story-backdrop')) return;
      if (ui.tableMenuOpen) { e.preventDefault(); closeTableMenu(); return; }
      if (ui.openDropdown) { ui.openDropdown = null; renderLobby(); return; }
      if (ui.audioPopoverOpen) { closeAudioPopover(); return; }
      if (ui.rulesDrawerOpen) { closeRulesDrawer(); return; }
      if (ui.overlay) { e.preventDefault(); closeOverlay(); return; }
      if (ui.currentGame && !typing) { e.preventDefault(); requestLeaveGame(); }
      return;
    }
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === '/' && !ui.currentGame && ui.activeTab === 'games') { const s = document.getElementById('searchInput'); if (s) { e.preventDefault(); s.focus(); s.select(); } return; }
    if (ui.currentGame && !ui.overlay) {
      if (e.key === 'r' || e.key === 'R') { e.preventDefault(); safeSFX.flip(); ui.stageInteracted = false; mountEngine(ui.currentGame); showToast(t('New round started','已开始新回合')); return; }
      if (e.key === 'f' || e.key === 'F') { e.preventDefault(); ui.focusMode = !ui.focusMode; const st = document.getElementById('stageView'); if (st) st.classList.toggle('is-focus-mode', ui.focusMode); renderStageChrome(ui.currentGame); return; }
      if (e.key === 't' || e.key === 'T') { e.preventDefault(); toggleTvMode(); renderStageChrome(ui.currentGame); return; }
      if (e.key === 'h' || e.key === 'H') { e.preventDefault(); closeTableMenu(); safeSFX.tap(); openRulesDrawer(); return; }
      if (e.key === 'p' || e.key === 'P') {
        e.preventDefault(); closeTableMenu(); safeSFX.tap();
        if (ART.printTabletopKit && typeof ART.printTabletopKit === 'function') ART.printTabletopKit(ui.currentGame, window.__CL_ACTIVE_PRINT_PAYLOAD__ || null);
        return;
      }
      if (e.key === '?') { e.preventDefault(); closeTableMenu(); safeSFX.tap(); openOverlay({ type: 'tutorial', game: ui.currentGame, step: 0, returnToStage: true }); return; }
    }
  });

  function armBgmOnce(e) {
    if (ui.bgmArmed) return;
    if (e && e.target && e.target.closest && e.target.closest('#btnBgmTop, #stMuteBtn')) return;
    ui.bgmArmed = true;
    document.removeEventListener('pointerdown', armBgmOnce, true);
    document.removeEventListener('keydown', armBgmOnce, true);
    if (safeBGM.isPlaying()) {
      safeBGM.setWorld(ui.currentGame ? worldFor(ui.currentGame) : 'hub');
      safeBGM.start();
      setTimeout(syncBgmPillUi, 90);
    }
  }
  document.addEventListener('pointerdown', armBgmOnce, true);
  document.addEventListener('keydown', armBgmOnce, true);

  function handleDeepLinkHash(hashStr) {
    const h = String(hashStr != null ? hashStr : (location.hash || ''));
    const api = V10();
    if (!h || !api) return false;
    if (h.startsWith('#challenge=') && api.challenge && api.challenge.parseHash) {
      const ch = api.challenge.parseHash(h);
      if (ch && ch.slug) { openOverlay({ type: 'challengeIncoming', challenge: ch }); return true; }
    }
    if (h.startsWith('#async=') && api.asyncTurn && api.asyncTurn.parseHash) {
      const as = api.asyncTurn.parseHash(h);
      if (as && as.slug) { openOverlay({ type: 'asyncIncoming', asyncState: as }); return true; }
    }
    if (h.startsWith('#deck=') && api.decks && api.decks.importFromHash) {
      const dk = api.decks.importFromHash(h);
      if (dk) { openOverlay({ type: 'deckImport', deck: dk }); return true; }
    }
    return false;
  }

  function handleBootDeepLinks() {
    try {
      const params = new URLSearchParams(location.search || '');
      // The Worker validates room paths. Explicit TV, host, join, role and game params
      // ALWAYS take priority over bare /tv or /room path defaults.
      const isTvPath = /^\/tv\/?$/i.test(location.pathname || '');
      const isRoomPath = /^\/room\/?$/i.test(location.pathname || '');
      const roomPath = /^\/(?:room|join)\/([a-z2-9]{4})\/*$/i.exec(location.pathname);
      const joinCode = (params.get('join') || roomPath?.[1] || '').toUpperCase().replace(/[^A-Z2-9]/g, '').slice(0, 4);
      const hostCode = (params.get('host') || '').toUpperCase().replace(/[^A-Z2-9]/g, '').slice(0, 4);
      const tvCode = (params.get('tv') || '').toUpperCase().replace(/[^A-Z2-9]/g, '').slice(0, 4);
      const roleParam = params.get('role') === 'audience' ? 'audience' : 'player';
      const nameParam = (params.get('name') || '').trim().slice(0, 20);
      const avRaw = params.get('avatar');
      const avNum = avRaw != null && avRaw !== '' ? Math.max(0, Math.min(AVATAR_KEYS.length - 1, Number(avRaw) | 0)) : null;
      const gameParam = resolveSlug((params.get('game') || '').trim());
      if (nameParam) state.profileName = nameParam;
      if (avNum !== null && Number.isFinite(avNum)) state.profileAvatarIdx = avNum;
      const live = LIVE();
      if (tvCode.length === 4) {
        state.roomCode = tvCode; saveState();
        ui.hostedGameSlug = null;
        toggleTvMode(true, { skipFullscreen: true });
        if (live && live.connect) { bindLiveEvents(); live.connect({ roomCode: tvCode, name: nameParam || 'TV', avatarIdx: 4, role: 'tv' }); }
        if (gameParam) {
          const g = GAMES.find(x => x.slug === gameParam);
          if (g) { ui.activeTab = 'room'; launchGame(g, false, { fromLive: true, skipCurtain: true, preserveSsr: true }); return true; }
        }
        switchTab('room');
        return true;
      }
      if (hostCode.length === 4) {
        state.roomCode = hostCode; saveState();
        if (isTvPath) toggleTvMode(true, { skipFullscreen: true });
        if (live && live.connect) { bindLiveEvents(); live.connect({ roomCode: hostCode, name: nameParam || state.profileName, avatarIdx: state.profileAvatarIdx, role: 'host' }); }
        if (gameParam) {
          const g = GAMES.find(x => x.slug === gameParam);
          if (g) { ui.activeTab = 'room'; launchGame(g, false, { skipCurtain: true, preserveSsr: true }); return true; }
        }
        switchTab('room');
        return true;
      }
      if (joinCode.length === 4) {
        state.roomCode = joinCode; saveState();
        ui.hostedGameSlug = null;
        if (isTvPath) toggleTvMode(true, { skipFullscreen: true });
        if (live && live.connect) { bindLiveEvents(); live.connect({ roomCode: joinCode, name: nameParam || state.profileName, avatarIdx: state.profileAvatarIdx, role: roleParam }); }
        if (gameParam) {
          const g = GAMES.find(x => x.slug === gameParam);
          if (g) { ui.activeTab = 'room'; launchGame(g, false, { fromLive: true, skipCurtain: true, preserveSsr: true }); return true; }
        }
        switchTab('room');
        return true;
      }
      if (gameParam) {
        const g = GAMES.find(x => x.slug === gameParam);
        if (g) { launchGame(g, false, { skipCurtain: true, preserveSsr: true }); return true; }
      }
      // Bare path defaults apply only when no explicit room/game query params were given.
      if (isTvPath) {
        if (!/^[A-Z2-9]{4}$/.test(state.roomCode) || BLOCKED_CODES.has(state.roomCode)) {
          state.roomCode = generateRoomCode();
          saveState();
        }
        switchTab('room');
        toggleTvMode(true, { skipFullscreen: true });
        if (live && live.connect) { bindLiveEvents(); live.connect({ roomCode: state.roomCode, name: nameParam || state.profileName, avatarIdx: state.profileAvatarIdx, role: 'host' }); }
        return true;
      }
      if (isRoomPath) {
        switchTab('room');
        return true;
      }
      // Open room setup, not a live connection. Existing invite/game links win.
      if (location.pathname === '/' && params.get('tab') === 'room') {
        switchTab('room');
        return true;
      }
      // Recognize direct SEO game pathname routes (e.g. /word-mole, /daily-stars, /quiz-showdown)
      const pathParts = String(location.pathname || '').replace(/^\/+|\/+$/g, '').split('/');
      if (pathParts.length === 1 && pathParts[0] && pathParts[0] !== 'index.html' && pathParts[0] !== 'play-100.html') {
        const seoSlug = resolveSlug(pathParts[0]);
        const g = GAMES.find(x => x.slug === seoSlug);
        if (g) { launchGame(g, false, { skipCurtain: true, preserveSsr: true }); return true; }
      }
    } catch (_) { /* ignore malformed URL */ }
    return false;
  }
  window.addEventListener('hashchange', () => handleDeepLinkHash(location.hash));

  window.CL_HOST_BRIDGE = {
    getGames: () => GAMES.slice(),
    getActiveGame: () => ui.currentGame || null,
    getActiveRoomCode: () => getActiveRoomCode(),
    getLiveMode: () => getLiveMode(),
    isRoomOrStageVisible: () => Boolean(ui.currentGame || ui.activeTab === 'room'),
    openRoomTab: () => switchTab('room'),
    launchGameBySlug: slug => {
      const g = GAMES.find(x => x.slug === resolveSlug(slug));
      if (g) launchGame(g, state.playMode === 'bots');
    },
    showToast: msg => showToast(String(msg || '')),
    triggerEyesUp: () => {
      const live = LIVE();
      if (live && typeof live.sendEyesUp === 'function') live.sendEyesUp('Eyes on the big screen!', '抬头看客厅大屏！');
      showEyesUpOverlay('Eyes on the big screen!', '抬头看客厅大屏！');
    },
    resolvePostRound1Eligibility: (game, opts) => resolvePostRound1Eligibility(game || ui.currentGame, opts),
    mountPostRound1HostUpgradeCard: opts => mountPostRound1HostUpgradeCard(opts),
    resetPostRound1UpgradeSession: () => {
      ui.postRound1UpgradeShown = false;
      try { if (window.sessionStorage) window.sessionStorage.removeItem(POST_R1_SEEN_KEY); } catch (_) { /* ignore */ }
    }
  };
  document.documentElement.dataset.theme = state.theme;
  ensureA11yNodes();
  injectLayoutCss();
  if (ATMO() && ATMO().setTheme) { try { ATMO().setTheme(state.theme); } catch (_) { /* optional */ } }
  bindLiveEvents();
  if (!handleBootDeepLinks()) {
    renderAll();
    handleDeepLinkHash(location.hash);
  }
})();
