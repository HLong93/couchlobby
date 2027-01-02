/* CouchLobby — Morning Chronicle Daily Logic Engine (E09, 8 Daily Puzzles)
 * V13 Morning Chronicle + Spoiler-Free Live Multi-Device Daily Race.
 * Zero external CDN dependencies. 100% PG family-safe.
 * Zero third-party trademarks. Every visible label uses ctx.t(en, zh).
 * Attaches window.CL_ENGINES['E09'].
 */
(function () {
  'use strict';

  window.CL_ENGINES = window.CL_ENGINES || {};

  // =========================================================================
  // SHARED UTILITIES & CLEANUP
  // =========================================================================

  function createCleanup() {
    const intervals = new Set();
    const timeouts = new Set();
    const rafs = new Set();
    const listeners = [];
    const unsubs = [];
    return {
      setInterval(fn, ms) {
        const id = window.setInterval(fn, ms);
        intervals.add(id);
        return id;
      },
      clearInterval(id) {
        if (id != null) {
          window.clearInterval(id);
          intervals.delete(id);
        }
      },
      setTimeout(fn, ms) {
        let id = null;
        id = window.setTimeout(() => {
          if (id != null) timeouts.delete(id);
          fn();
        }, ms);
        timeouts.add(id);
        return id;
      },
      clearTimeout(id) {
        if (id != null) {
          window.clearTimeout(id);
          timeouts.delete(id);
        }
      },
      raf(fn) {
        if (typeof requestAnimationFrame !== 'function') return null;
        let id = null;
        id = requestAnimationFrame((ts) => { if (id != null) rafs.delete(id); fn(ts); });
        rafs.add(id);
        return id;
      },
      cancelRaf(id) {
        if (id != null && typeof cancelAnimationFrame === 'function') {
          cancelAnimationFrame(id);
          rafs.delete(id);
        }
      },
      on(target, ev, fn, opts) {
        target.addEventListener(ev, fn, opts);
        listeners.push([target, ev, fn, opts]);
      },
      onLive(evt, fn) {
        try {
          const live = typeof window !== 'undefined' && window.CL_LIVE;
          if (live && typeof live.on === 'function') {
            const off = live.on(evt, fn);
            if (typeof off === 'function') unsubs.push(off);
          }
        } catch (_) {}
      },
      onDispose(fn) {
        if (typeof fn === 'function') unsubs.push(fn);
      },
      dispose() {
        intervals.forEach((id) => window.clearInterval(id));
        intervals.clear();
        timeouts.forEach((id) => window.clearTimeout(id));
        timeouts.clear();
        if (typeof cancelAnimationFrame === 'function') rafs.forEach((id) => cancelAnimationFrame(id));
        rafs.clear();
        while (unsubs.length) { try { unsubs.pop()(); } catch (_) {} }
        while (listeners.length) {
          const [t, ev, fn, opts] = listeners.pop();
          try { t.removeEventListener(ev, fn, opts); } catch (_) {}
        }
      },
    };
  }

  function sfx(ctx, name, fallbackName, arg) {
    try {
      const rack = (ctx && ctx.SFX) || (typeof window !== 'undefined' && window.CL_ART && window.CL_ART.SFX);
      if (rack && typeof rack[name] === 'function') { rack[name](arg); return; }
      if (rack && fallbackName && typeof rack[fallbackName] === 'function') { rack[fallbackName](arg); }
    } catch (_) {}
  }

  function hostQuip(ctx, mood, en, zh, opts) {
    try {
      if (ctx && typeof ctx.hostQuip === 'function') { ctx.hostQuip(mood, en, zh, opts); return; }
      const h = typeof window !== 'undefined' && window.CL_HOST;
      if (h && typeof h.say === 'function') h.say(mood, en, zh, opts);
    } catch (_) {}
  }

  function liveOf(ctx) {
    try {
      const l = typeof window !== 'undefined' && window.CL_LIVE;
      if (!l || !ctx || !ctx.liveMode || ctx.liveMode === 'local') return null;
      return l;
    } catch (_) { return null; }
  }

  function liveRole(ctx) {
    return (ctx && ctx.liveMode) || 'local';
  }

  function liveMyId(ctx) {
    try {
      if (ctx && ctx.myId) return ctx.myId;
      const l = typeof window !== 'undefined' && window.CL_LIVE;
      if (l && typeof l.getMyId === 'function') return l.getMyId();
    } catch (_) {}
    return null;
  }

  function livePlayersList(ctx) {
    try {
      if (ctx && Array.isArray(ctx.livePlayers) && ctx.livePlayers.length) return ctx.livePlayers;
      const l = typeof window !== 'undefined' && window.CL_LIVE;
      if (l && typeof l.getPlayers === 'function') return l.getPlayers() || [];
    } catch (_) {}
    return [];
  }

  function atmoOf(ctx) {
    try {
      return (ctx && ctx.atmo) || (typeof window !== 'undefined' && window.CL_ATMO) || null;
    } catch (_) { return null; }
  }

  function atmoBurst(ctx, el, preset) {
    try {
      const a = atmoOf(ctx);
      if (a && el && typeof a.burstFromEl === 'function') { a.burstFromEl(el, preset || 'gold'); return; }
      if (a && typeof a.burstAt === 'function') { a.burstAt(null, null, preset || 'gold'); return; }
      if (ctx && typeof ctx.burstAt === 'function') { ctx.burstAt(el || null, preset || 'gold'); }
    } catch (_) {}
  }

  function atmoShake(ctx, px, ms) {
    try {
      const a = atmoOf(ctx);
      if (a && typeof a.screenShake === 'function') { a.screenShake(px, ms); return; }
      if (ctx && typeof ctx.screenShake === 'function') { ctx.screenShake(px, ms); }
    } catch (_) {}
  }

  function haptic(ctx, pattern) {
    try {
      const rack = (ctx && ctx.SFX) || (typeof window !== 'undefined' && window.CL_ART && window.CL_ART.SFX);
      if (rack && typeof rack.haptic === 'function') { rack.haptic(pattern); }
    } catch (_) {}
  }

  function hr(ctx, key, fallback) {
    try {
      if (ctx && ctx.houseRules && ctx.houseRules[key] !== undefined && ctx.houseRules[key] !== null) {
        return ctx.houseRules[key];
      }
    } catch (_) {}
    return fallback;
  }

  function playersOf(ctx) {
    return Array.isArray(ctx.players) && ctx.players.length
      ? ctx.players.slice()
      : ['Maya', 'Leo', 'Sam', 'Zoe'];
  }

  function scoresOf(ctx) {
    const ps = playersOf(ctx);
    const sc = typeof ctx.getScores === 'function' ? ctx.getScores() : ctx.scores;
    return ps.map((name, i) => {
      if (Array.isArray(sc)) return Number(sc[i] || 0);
      if (sc && typeof sc === 'object') return Number(sc[i] ?? sc[name] ?? 0);
      return 0;
    });
  }

  function v10Of(ctx) {
    return (ctx && ctx.v10) || (typeof window !== 'undefined' && window.CL_V10) || null;
  }

  function victory(ctx, opts) {
    try {
      const fn = (ctx && typeof ctx.openVictoryCeremony === 'function')
        ? ctx.openVictoryCeremony
        : (typeof window !== 'undefined' && window.CL_ART && typeof window.CL_ART.openVictoryCeremony === 'function'
          ? window.CL_ART.openVictoryCeremony
          : null);
      if (!fn) return null;
      const v10 = v10Of(ctx);
      const ps = playersOf(ctx);
      const sc = scoresOf(ctx);
      let sup = opts && opts.superlatives;
      if (!sup && v10 && typeof v10.computeSuperlatives === 'function') {
        try { sup = v10.computeSuperlatives({ players: ps, scores: sc, lang: ctx.lang || 'en' }); } catch (_) {}
      }
      const onVote = (opts && opts.onVoteNext) || (ctx && typeof ctx.openVoteNextGame === 'function' ? ctx.openVoteNextGame : undefined);
      return fn(Object.assign({
        players: ps,
        scores: sc,
        lang: ctx.lang || 'en',
        superlatives: sup,
        onVoteNext: onVote,
      }, opts || {}));
    } catch (_) {
      return null;
    }
  }

  function chActive(ctx, game) {
    const ch = ctx && ctx.activeChallenge;
    if (!ch || !game || !game.slug) return null;
    return ch.slug === game.slug ? ch : null;
  }

  function buildChallengeUrl(ctx, game, opts) {
    try {
      const v10 = v10Of(ctx);
      const ps = playersOf(ctx);
      const payload = Object.assign({
        slug: (game && game.slug) || '',
        sender: ps[0] || (ctx.lang === 'zh' ? '好友' : 'Friend'),
      }, opts || {});
      if (v10 && typeof v10.encodeChallenge === 'function') {
        const res = v10.encodeChallenge(payload);
        if (res) return String(res).includes('#challenge=') ? res : `#challenge=${res}`;
      }
      if (v10 && v10.challenge && typeof v10.challenge.createUrl === 'function') {
        const url = v10.challenge.createUrl(payload);
        if (url) return url;
      }
      if (v10 && typeof v10.encodePayload === 'function') {
        const b64 = v10.encodePayload(Object.assign({ v: 1, ts: Date.now() }, payload));
        if (b64) {
          const base = (typeof window !== 'undefined' && window.location && window.location.href)
            ? window.location.href.split('#')[0]
            : '';
          return `${base}#challenge=${b64}`;
        }
      }
    } catch (_) {}
    return '';
  }

  function challengeHudHtml(ch, ctx) {
    if (!ch) return '';
    const who = ch.sender || ctx.t('Friend', '好友');
    let targetStr = '';
    if (ch.seconds > 0 && ch.score == null) {
      const m = Math.floor(ch.seconds / 60), s = ch.seconds % 60;
      targetStr = `${m}:${String(s).padStart(2, '0')}`;
    } else if (ch.score != null) {
      targetStr = ctx.t(`${ch.score} pts`, `${ch.score} 分`);
    } else {
      targetStr = ctx.t('score', '成绩');
    }
    const dayTag = ch.day ? ` · ${ctx.t(`Day ${ch.day}`, `第 ${ch.day} 期`)}` : '';
    return `<div class="cl-challenge-hud" role="status" style="margin:0 auto 10px;max-width:560px;padding:7px 14px;border-radius:999px;background:rgba(244,195,92,.18);border:1.5px solid #F4C35C;color:inherit;font-size:12.5px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:8px;">
      <span>⚔ ${ctx.t(`Beat ${who}'s ${targetStr}${dayTag}!`, `挑战 ${who} 的 ${targetStr}${dayTag}！`)}</span>
    </div>`;
  }

  function burst(ctx, el) {
    try { ctx.confetti && ctx.confetti(el || null); } catch (_) {}
  }

  function award(ctx, playerIdx, pts) {
    try { if (typeof ctx.addScore === 'function') ctx.addScore(playerIdx, pts); } catch (_) {}
  }

  function ico(ctx, key, fallback) {
    return (ctx.UI_ICONS && ctx.UI_ICONS[key]) || fallback || '';
  }

  function vCopy(ctx, path, fallbackEn, fallbackZh, vars) {
    const lang = ctx.lang || 'en';
    const src = ctx.voice || (typeof window !== 'undefined' && window.CL_VOICE);
    let text = '';
    try {
      if (src && typeof src.get === 'function') text = src.get(path, lang, vars);
    } catch (_) {}
    if (!text || text === path) {
      text = ctx.t(fallbackEn, fallbackZh);
      if (vars && typeof vars === 'object') {
        Object.keys(vars).forEach((k) => { text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), String(vars[k])); });
      }
    }
    return text;
  }

  function goldStarSvg(ctx) {
    if (ctx && typeof ctx.GOLD_STAR_SVG === 'string' && ctx.GOLD_STAR_SVG.includes('<svg')) return ctx.GOLD_STAR_SVG;
    if (typeof window !== 'undefined' && window.CL_ART && typeof window.CL_ART.GOLD_STAR_SVG === 'string' && window.CL_ART.GOLD_STAR_SVG.includes('<svg')) {
      return window.CL_ART.GOLD_STAR_SVG;
    }
    return '<svg viewBox="0 0 64 64" width="38" height="38" aria-hidden="true"><defs><linearGradient id="clGoldStarGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FEF08A"/><stop offset="42%" stop-color="#F59E0B"/><stop offset="100%" stop-color="#B45309"/></linearGradient></defs><path d="M32 4.5l8.35 16.92 18.68 2.71-13.51 13.17 3.19 18.6L32 47.12l-16.71 8.78 3.19-18.6L4.97 24.13l18.68-2.71z" fill="url(#clGoldStarGrad)" stroke="#78350F" stroke-width="2.4" stroke-linejoin="round"/><path d="M32 10.5l5.9 12 13.2 1.9L32 32z" fill="rgba(255,255,255,0.42)"/></svg>';
  }

  function hostMiniHtml(ctx, game) {
    try {
      if (typeof ctx.renderHostMiniHtml === 'function') return ctx.renderHostMiniHtml(game) || '';
    } catch (_) {}
    return '';
  }

  function arenaHtml(mainHtml, railHtml, ctx, game) {
    return `<div class="cl-arena-layout"><div class="cl-arena-main">${mainHtml}</div><aside class="cl-arena-rail">${railHtml}${hostMiniHtml(ctx, game)}</aside></div>`;
  }

  // Safe arithmetic parser for Daily Target (NO eval / NO new Function)
  function safeEvalExpr(raw) {
    const expr = String(raw || '').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/\s+/g, '');
    if (!expr || !/^[0-9+\-*/()]+$/.test(expr)) return { ok: false };
    let i = 0;
    const nums = [];
    function parseExpr() {
      let val = parseTerm();
      while (i < expr.length && (expr[i] === '+' || expr[i] === '-')) {
        const op = expr[i++];
        const r = parseTerm();
        val = op === '+' ? val + r : val - r;
      }
      return val;
    }
    function parseTerm() {
      let val = parseFactor();
      while (i < expr.length && (expr[i] === '*' || expr[i] === '/')) {
        const op = expr[i++];
        const r = parseFactor();
        if (op === '/') {
          if (r === 0) throw new Error('div0');
          val = val / r;
        } else {
          val = val * r;
        }
      }
      return val;
    }
    function parseFactor() {
      if (expr[i] === '(') {
        i++;
        const v = parseExpr();
        if (expr[i] !== ')') throw new Error('paren');
        i++;
        return v;
      }
      const start = i;
      while (i < expr.length && expr[i] >= '0' && expr[i] <= '9') i++;
      if (start === i) throw new Error('num');
      const n = Number(expr.slice(start, i));
      nums.push(n);
      return n;
    }
    try {
      const val = parseExpr();
      if (i !== expr.length || !Number.isFinite(val)) return { ok: false };
      return { ok: true, value: val, nums };
    } catch (_) {
      return { ok: false };
    }
  }

  // Personal Best storage (synced with window.CL_STATE.personalBests + localStorage fallback)
  const PB_STORE_KEY = 'cl_v13_daily_pb_v1';
  const _pbMem = {};

  function readPbStore() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const raw = window.localStorage.getItem(PB_STORE_KEY);
        if (raw) return JSON.parse(raw) || {};
      }
    } catch (_) {}
    return Object.assign({}, _pbMem);
  }

  function getPersonalBest(slug) {
    let best = null;
    try {
      const st = typeof window !== 'undefined' && window.CL_STATE && window.CL_STATE.personalBests;
      if (st && st[slug] && Number(st[slug].bestSeconds) > 0) {
        best = Number(st[slug].bestSeconds);
      }
    } catch (_) {}
    const loc = readPbStore();
    if (loc && Number(loc[slug]) > 0) {
      best = best == null ? Number(loc[slug]) : Math.min(best, Number(loc[slug]));
    }
    return best;
  }

  function savePersonalBest(slug, sec) {
    const s = Math.max(1, Math.round(Number(sec) || 0));
    if (!slug || !Number.isFinite(s)) return;
    const prev = getPersonalBest(slug);
    if (prev != null && prev <= s) return;
    _pbMem[slug] = s;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const cur = readPbStore();
        cur[slug] = s;
        window.localStorage.setItem(PB_STORE_KEY, JSON.stringify(cur));
      }
    } catch (_) {}
  }

  // Curated family-safe 4+ letter English word bank for Daily Five & Daily Hive validation (no external deps)
  const WGRID_COMMON_WORDS = [
    'ABLE','ACHE','ACID','ACRE','AGES','AHEAD','AIDE','ALLY','ALSO','AMID','AREA','ARMY','ARTS','ATOM','AUNT','AUTO','AWAY',
    'BABY','BACK','BAIL','BAKE','BALL','BAND','BANK','BARE','BARK','BARN','BASE','BATH','BEAD','BEAM','BEAN','BEAR','BEAT','BEEN','BEER','BELL','BELT','BEND','BEST','BIKE','BILL','BIND','BIRD','BITE','BLOW','BLUE','BOAR','BOAT','BODY','BOIL','BOLD','BOLT','BOMB','BOND','BONE','BOOK','BOOM','BOOT','BORE','BORN','BOSS','BOTH','BOWL','BRAG','BRED','BREW','BROW','BULK','BULL','BUMP','BURN','BURY','BUSH','BUSY',
    'CAFE','CAGE','CAKE','CALF','CALL','CALM','CAME','CAMP','CANE','CAPE','CARD','CARE','CARP','CART','CASE','CASH','CAST','CAVE','CELL','CENT','CHAT','CHEF','CHEW','CHIN','CHIP','CHOP','CITY','CLAM','CLAN','CLAP','CLAW','CLAY','CLIP','CLOG','CLUB','CLUE','COAL','COAT','CODE','COIL','COIN','COLD','COLE','COLT','COMB','COME','CONE','COOK','COOL','COPE','COPY','CORD','CORE','CORK','CORN','COST','COZY','CRAB','CREW','CRIB','CROP','CROW','CUBE','CULT','CURB','CURE','CURL','CUTE',
    'DAME','DAMP','DARE','DARK','DARN','DART','DASH','DATA','DATE','DAWN','DAYS','DEAD','DEAF','DEAL','DEAN','DEAR','DEBT','DECK','DEED','DEEM','DEEP','DEER','DEMO','DENT','DENY','DESK','DIAL','DICE','DIET','DIME','DINE','DIRE','DIRT','DISC','DISH','DISK','DIVE','DOCK','DOES','DOLL','DOME','DONE','DOOR','DOSE','DOVE','DOWN','DOZE','DRAB','DRAG','DRAW','DREW','DRIP','DROP','DRUM','DUAL','DUCK','DUEL','DUET','DULL','DUMB','DUMP','DUNE','DUNK','DUSK','DUST','DUTY',
    'EACH','EARL','EARN','EASE','EAST','EASY','ECHO','EDGE','EDIT','ELSE','EMIT','ENDS','ENVY','EPIC','EURO','EVEN','EVER','EVIL','EXAM','EXIT',
    'FACE','FACT','FADE','FAIL','FAIR','FAKE','FALL','FAME','FANG','FARE','FARM','FAST','FATE','FAWN','FEAR','FEAT','FEED','FEEL','FEET','FELL','FELT','FERN','FEST','FILE','FILL','FILM','FIND','FINE','FIRE','FIRM','FISH','FIST','FIVE','FLAG','FLAN','FLAP','FLAT','FLAW','FLEA','FLED','FLEW','FLEX','FLIP','FLOW','FOAM','FOIL','FOLD','FOLK','FOND','FONT','FOOD','FOOL','FOOT','FORD','FORE','FORK','FORM','FORT','FOUL','FOUR','FOWL','FREE','FROG','FROM','FUEL','FULL','FUME','FUND','FURY','FUSE','FUSS',
    'GAIN','GALE','GAME','GANG','GAPE','GARB','GATE','GAVE','GAZE','GEAR','GENE','GERM','GIFT','GILL','GIRL','GIVE','GLAD','GLEE','GLEN','GLOW','GLUE','GNAT','GOAL','GOAT','GOES','GOLD','GOLF','GONE','GOOD','GORE','GOWN','GRAB','GRAD','GRAM','GRAY','GREW','GRID','GRIM','GRIN','GRIP','GRIT','GROW','GRUB','GULF','GULL','GULP','GUST','GUTS',
    'HACK','HAIL','HAIR','HALF','HALL','HALT','HAND','HANG','HARE','HARM','HARP','HART','HASH','HATE','HAUL','HAVE','HAWK','HAZE','HAZY','HEAD','HEAL','HEAP','HEAR','HEAT','HEEL','HEIR','HELD','HELL','HELM','HELP','HEMP','HERB','HERD','HERE','HERO','HERS','HIDE','HIGH','HIKE','HILL','HILT','HIND','HINT','HIRE','HISS','HIVE','HOAX','HOLD','HOLE','HOLY','HOME','HONE','HOOD','HOOF','HOOK','HOOP','HOOT','HOPE','HORN','HOSE','HOST','HOUR','HOWL','HUGE','HULK','HULL','HUMP','HUNG','HUNK','HUNT','HURL','HURT','HUSH','HUSK','HYMN',
    'ICED','ICON','IDEA','IDLE','IDOL','INCH','INFO','INTO','IRIS','IRON','ISLE','ITEM',
    'JACK','JADE','JAIL','JAMB','JAVA','JAZZ','JEEP','JEER','JEST','JOBS','JOIN','JOKE','JOLT','JUMP','JUNE','JUNK','JURY','JUST',
    'KALE','KEEN','KEEP','KELP','KEPT','KEYS','KICK','KILL','KILN','KILT','KIND','KING','KISS','KITE','KNEE','KNEW','KNIT','KNOB','KNOT','KNOW',
    'LACE','LACK','LADY','LAID','LAIR','LAKE','LAMB','LAME','LAMP','LAND','LANE','LARD','LARK','LASH','LASS','LAST','LATE','LATH','LAUD','LAVA','LAWN','LAWS','LAZY','LEAD','LEAF','LEAK','LEAN','LEAP','LEEK','LEFT','LEND','LENS','LENT','LESS','LEST','LIAR','LICE','LICK','LIDS','LIED','LIFE','LIFT','LIKE','LILT','LILY','LIMB','LIME','LIMP','LINE','LINK','LINT','LION','LIST','LIVE','LOAD','LOAF','LOAM','LOAN','LOCK','LODE','LOFT','LONE','LONG','LOOK','LOOM','LOON','LOOP','LOOT','LORD','LORE','LOSE','LOSS','LOST','LOTS','LOUD','LOUT','LOVE','LUCK','LULL','LUMP','LUNG','LURE','LURK','LUSH','LUST','LUTE',
    'MACE','MADE','MAID','MAIL','MAIN','MAKE','MALE','MALL','MALT','MANE','MANY','MARE','MARK','MARS','MASH','MASK','MASS','MAST','MATE','MATH','MAZE','MEAD','MEAL','MEAN','MEAT','MEEK','MEET','MELD','MELT','MEMO','MEND','MENU','MERE','MESH','MESS','MICE','MILD','MILE','MILK','MILL','MIME','MIND','MINE','MINK','MINT','MIRE','MISS','MIST','MITE','MITT','MOAN','MOAT','MOCK','MODE','MOLD','MOLE','MOLT','MONK','MOOD','MOON','MOOR','MOOT','MORE','MORN','MOSS','MOST','MOTH','MOVE','MUCH','MUCK','MULE','MULL','MUSE','MUSH','MUSK','MUST','MUTE','MYTH',
    'NAIL','NAME','NAPE','NAVE','NAVY','NEAR','NEAT','NECK','NEED','NEON','NERD','NEST','NEWS','NEWT','NEXT','NICE','NICK','NIGH','NINE','NODE','NONE','NOOK','NOON','NOPE','NORM','NOSE','NOTE','NOUN','NOVA','NUMB',
    'OATH','OBEY','ODDS','ODOR','OGRE','OILY','OKAY','OMEN','OMIT','ONCE','ONLY','ONTO','OOZE','OPAL','OPEN','OPUS','ORAL','ORBS','ORCA','ORES','OVAL','OVEN','OVER','OWED','OWES','OWLS','OWNS',
    'PACE','PACK','PACT','PAGE','PAID','PAIL','PAIN','PAIR','PALE','PALM','PANE','PANG','PANT','PARE','PARK','PART','PASS','PAST','PATH','PAVE','PAWN','PEAK','PEAL','PEAR','PEAS','PEAT','PECK','PEEK','PEEL','PEEP','PEER','PELT','PEND','PENT','PERK','PERM','PEST','PETS','PICK','PIER','PIKE','PILE','PILL','PINE','PING','PINK','PINT','PIPE','PITH','PITY','PLAN','PLAY','PLEA','PLOD','PLOP','PLOT','PLOW','PLOY','PLUG','PLUM','PLUS','POEM','POET','POKE','POLE','POLL','POLO','POND','PONY','POOL','POOR','POPE','PORK','PORT','POSE','POSH','POST','POUR','POUT','PRAY','PREP','PREY','PROD','PROM','PROP','PROW','PUFF','PULL','PULP','PUMP','PUNK','PURE','PURR','PUSH',
    'QUAD','QUIT','QUIZ','QUOT',
    'RACE','RACK','RAFT','RAGE','RAID','RAIL','RAIN','RAKE','RAMP','RANG','RANK','RANT','RARE','RASH','RASP','RATE','RAVE','RAYS','RAZE','READ','REAL','REAM','REAP','REAR','REED','REEF','REEL','REIN','RELY','REND','RENT','REST','RICE','RICH','RIDE','RIFT','RILL','RIME','RIND','RING','RINK','RIOT','RIPE','RISE','RISK','RITE','ROAD','ROAM','ROAR','ROBE','ROCK','RODE','ROLE','ROLL','ROOF','ROOK','ROOM','ROOT','ROPE','ROSE','ROSY','ROTE','ROUT','ROVE','RUDE','RUFF','RUIN','RULE','RUMP','RUNG','RUNT','RUSE','RUSH','RUST',
    'SACK','SAFE','SAGA','SAGE','SAID','SAIL','SAKE','SALE','SALT','SAME','SAND','SANE','SANG','SANK','SASH','SATE','SAVE','SCAB','SCAM','SCAN','SCAR','SEAL','SEAM','SEAR','SEAT','SECT','SEED','SEEK','SEEM','SEEN','SEEP','SEER','SELF','SELL','SEMI','SEND','SENT','SEPT','SERF','SHED','SHIN','SHIP','SHOD','SHOE','SHOP','SHOT','SHOW','SHUN','SHUT','SICK','SIDE','SIFT','SIGH','SIGN','SILK','SILL','SILO','SILT','SING','SINK','SITE','SIZE','SKEW','SKID','SKIM','SKIN','SKIP','SKIT','SLAB','SLAG','SLAM','SLAP','SLAT','SLAY','SLED','SLEW','SLID','SLIM','SLIP','SLIT','SLOB','SLOG','SLOP','SLOT','SLOW','SLUG','SLUM','SLUR','SMOG','SMUG','SNAG','SNAP','SNIP','SNOB','SNOW','SNUB','SNUG','SOAK','SOAP','SOAR','SOCK','SODA','SOFA','SOFT','SOIL','SOLD','SOLE','SOLO','SOME','SONG','SOON','SOOT','SORE','SORT','SOUL','SOUP','SOUR','SPAN','SPAR','SPAT','SPEC','SPED','SPIN','SPIT','SPOT','SPUN','SPUR','STAB','STAG','STAR','STAY','STEM','STEP','STEW','STIR','STOP','STOW','STUB','STUD','STUN','SUCH','SUDS','SUED','SUIT','SULK','SUMP','SUNG','SUNK','SURE','SURF','SWAB','SWAM','SWAN','SWAP','SWAT','SWAY','SWIG','SWIM',
    'TACK','TACT','TAIL','TAKE','TALC','TALE','TALK','TALL','TAME','TANG','TANK','TAPE','TAPS','TARE','TARN','TARP','TART','TASK','TAUT','TAXI','TEAK','TEAL','TEAM','TEAR','TEAS','TEEM','TEEN','TELL','TEMP','TEND','TENT','TERM','TERN','TEST','TEXT','THAN','THAT','THAW','THEE','THEM','THEN','THEY','THIN','THIS','THUD','TICK','TIDE','TIDY','TIED','TIER','TIES','TILE','TILL','TILT','TIME','TINE','TING','TINT','TINY','TIPS','TIRE','TOAD','TOES','TOFU','TOGA','TOIL','TOLD','TOLL','TOMB','TOME','TONE','TONG','TONS','TOOK','TOOL','TOOT','TOPS','TORE','TORN','TORT','TOSS','TOTE','TOUR','TOUT','TOWN','TOYS','TRAM','TRAP','TRAY','TREE','TREK','TRIM','TRIO','TRIP','TROD','TROT','TRUE','TUBE','TUCK','TUFT','TUNA','TUNE','TURF','TURN','TUSK','TWIN','TWIT','TYPE',
    'UGLY','UNDO','UNIT','UNTO','UPON','URGE','USED','USER','USES',
    'VAIN','VALE','VANE','VARY','VASE','VAST','VEAL','VEER','VEIL','VEIN','VEND','VENT','VERB','VERY','VEST','VETO','VIAL','VICE','VIEW','VILE','VINE','VISA','VISE','VOID','VOLT','VOTE','VOWS',
    'WADE','WAFT','WAGE','WAIL','WAIT','WAKE','WALK','WALL','WAND','WANE','WANT','WARD','WARE','WARM','WARN','WARP','WART','WARY','WASH','WASP','WAVE','WAVY','WAXY','WAYS','WEAK','WEAL','WEAN','WEAR','WEED','WEEK','WEEP','WEFT','WELD','WELL','WELT','WEND','WENT','WEPT','WERE','WEST','WHAM','WHAT','WHEN','WHET','WHEW','WHIM','WHIP','WHIR','WHIT','WHIZ','WHOM','WIDE','WIFE','WILD','WILE','WILL','WILT','WILY','WIMP','WIND','WINE','WING','WINK','WIPE','WIRE','WIRY','WISE','WISH','WISP','WITH','WITS','WOKE','WOLF','WOMB','WOOD','WOOF','WOOL','WORD','WORE','WORK','WORM','WORN','WORT','WOVE','WRAP','WREN','WRIT',
    'YANK','YARD','YARN','YAWL','YAWN','YEAH','YEAR','YELL','YELP','YOGA','YOKE','YOLK','YORE','YOUR','YOWL','YULE',
    'ZEAL','ZERO','ZEST','ZINC','ZONE','ZOOM',
    'ABOUT','ABOVE','ACORN','ACTOR','AFTER','AGAIN','AGENT','AGREE','ALERT','ALICE','ALIVE','ALONE','ALONG','AMBER','ANGEL','ANGER','ANGLE','APPLE','APRON','ARENA','ARGUE','AROSE','ARRAY','ARROW','ASIDE','ASSET','ATLAS','ATTIC','AUDIO','AWAKE','AWARD','AWARE',
    'BADGE','BAKER','BASIC','BASIN','BASIS','BEACH','BEARD','BEAST','BEGIN','BEING','BELOW','BENCH','BERRY','BIRTH','BLACK','BLADE','BLAME','BLANK','BLAST','BLAZE','BLEND','BLESS','BLIND','BLINK','BLOCK','BLOOM','BLOWN','BOARD','BOAST','BONUS','BOOST','BOUND','BRAIN','BRAND','BRASS','BRAVE','BREAD','BREAK','BRICK','BRIDE','BRIEF','BRING','BRISK','BROAD','BROOK','BROWN','BRUSH','BUILD','BUILT','BUNCH','BURST','BUYER',
    'CABIN','CABLE','CAMEL','CANDY','CARGO','CARRY','CARVE','CATCH','CAUSE','CHAIN','CHAIR','CHALK','CHARM','CHART','CHASE','CHEAP','CHECK','CHEEK','CHEER','CHESS','CHEST','CHIEF','CHILD','CHILL','CHIME','CHOIR','CHOSE','CHURN','CIDER','CIGAR','CLAIM','CLASH','CLASS','CLEAN','CLEAR','CLERK','CLICK','CLIFF','CLIMB','CLING','CLOCK','CLOSE','CLOTH','CLOUD','CLOWN','COACH','COAST','COLOR','COMET','CORAL','COUCH','COUNT','COURT','COVER','CRAFT','CRANE','CRASH','CRATE','CRAZE','CREAM','CREEK','CREST','CRISP','CROSS','CROWD','CROWN','CRUSH','CURVE','CYCLE',
    'DAILY','DANCE','DEATH','DECOR','DELAY','DELTA','DEPTH','DIARY','DONOR','DOUBT','DOUGH','DRAFT','DRAIN','DRAMA','DRANK','DRAWN','DREAM','DRESS','DRIFT','DRILL','DRINK','DRIVE','DROVE','EARLY','EARTH','EASEL','ELBOW','ELDER','EMPTY','ENJOY','ENTER','ENTRY','EQUAL','ERROR','EVENT','EVERY','EXACT','EXTRA',
    'FABLE','FAINT','FAITH','FALSE','FANCY','FEAST','FENCE','FERRY','FETCH','FIBER','FIELD','FIFTH','FIGHT','FINAL','FIRST','FLAME','FLARE','FLASH','FLASK','FLESH','FLOAT','FLOCK','FLOOD','FLOOR','FLOUR','FLUTE','FOCUS','FORCE','FORGE','FORTH','FOUND','FRAME','FRANK','FRESH','FRONT','FROST','FRUIT','FUNNY','GHOST','GIANT','GIVEN','GLASS','GLEAM','GLOBE','GLORY','GLOVE','GOING','GRACE','GRADE','GRAIN','GRAND','GRANT','GRAPE','GRAPH','GRASP','GRASS','GRAVE','GREAT','GREEN','GREET','GRIEF','GRILL','GRIND','GROUP','GROVE','GROWN','GUARD','GUESS','GUEST','GUIDE','GUILT',
    'HABIT','HAPPY','HARSH','HASTE','HAVEN','HEART','HEAVY','HEDGE','HELLO','HERON','HINGE','HONEY','HONOR','HORSE','HOTEL','HOUSE','HUMAN','HUMOR','HURRY','IDEAL','IMAGE','INDEX','INNER','INPUT','ISSUE','IVORY','JEWEL','JOINT','JUDGE','JUICE','KNACK','KNIFE','KNOCK','LABEL','LABOR','LANCE','LARGE','LASER','LATER','LAUGH','LAYER','LEARN','LEAST','LEAVE','LEDGE','LEMON','LEVEL','LIGHT','LINEN','LIVER','LOCAL','LODGE','LOGIC','LOOSE','LOVER','LOWER','LOYAL','LUCKY','LUNCH','LYRIC',
    'MAGIC','MAJOR','MAKER','MAPLE','MARCH','MATCH','MAYBE','MEADOW','MEANT','MEDAL','MEDIA','MELON','MERCY','MERIT','METAL','METER','MIGHT','MINOR','MIRTH','MODEL','MONEY','MONTH','MORAL','MOTOR','MOUNT','MOUSE','MOUTH','MOVIE','MUSIC','NAIVE','NERVE','NEVER','NIGHT','NOBLE','NOISE','NORTH','NOTES','NOVEL','NURSE','NYLON','OASIS','OCEAN','OFFER','OFTEN','OLIVE','ONION','OPERA','ORBIT','ORDER','ORGAN','OTHER','OUGHT','OUTER','OWNER',
    'PAINT','PANEL','PANIC','PAPER','PARTY','PATCH','PAUSE','PEACE','PEACH','PEARL','PEDAL','PENNY','PERCH','PHASE','PHONE','PHOTO','PIANO','PIECE','PILOT','PINCH','PITCH','PIVOT','PIZZA','PLACE','PLAIN','PLANE','PLANT','PLATE','PLAZA','PLEAD','PLUCK','PLUMB','PLUME','POINT','POKER','POLAR','PORCH','POUND','POWER','PRANK','PRESS','PRICE','PRIDE','PRIME','PRINT','PRIZE','PROOF','PROUD','PROVE','PULSE','PUNCH','PUPPY','PURSE',
    'QUART','QUEEN','QUERY','QUEST','QUICK','QUIET','QUILT','QUIRK','QUOTA','QUOTE','RADAR','RADIO','RAISE','RANCH','RANGE','RAPID','RATIO','REACH','REACT','READY','REALM','REBEL','REFER','REIGN','RELAX','REPLY','RHYME','RIDER','RIDGE','RIGHT','RINGED','RIVAL','RIVER','ROAST','ROBIN','ROBOT','ROCKET','RODEO','ROUND','ROUTE','ROYAL','RUGBY','RULER','RURAL',
    'SAINT','SALAD','SALON','SALSA','SANDY','SATIN','SAUCE','SCALE','SCARE','SCARF','SCENE','SCENT','SCORE','SCOUT','SCRAP','SCREW','SENSE','SERVE','SETUP','SEVEN','SHADE','SHAFT','SHAKE','SHALL','SHAME','SHAPE','SHARE','SHARK','SHARP','SHELF','SHELL','SHIFT','SHINE','SHIRT','SHOCK','SHORE','SHORT','SHOUT','SHOWN','SHRUB','SIEGE','SIGHT','SILLY','SINCE','SIREN','SIXTH','SKATE','SKILL','SKIRT','SKULL','SLACK','SLATE','SLEEP','SLEPT','SLICE','SLIDE','SLOPE','SMALL','SMART','SMILE','SMOKE','SNACK','SNAKE','SNARE','SNEAK','SOLID','SOLVE','SORRY','SOUND','SOUTH','SPACE','SPADE','SPARE','SPARK','SPEAK','SPEED','SPELL','SPEND','SPICE','SPINE','SPIRE','SPITE','SPLIT','SPOKE','SPOON','SPORT','SPRAY','STACK','STAFF','STAGE','STAIN','STAIR','STAKE','STAMP','STAND','STARE','START','STATE','STEAK','STEAL','STEAM','STEEL','STEEP','STEER','STERN','STICK','STILL','STING','STOCK','STONE','STOOL','STORE','STORM','STORY','STOVE','STRAP','STRAW','STRIP','STUCK','STUDY','STUFF','STYLE','SUGAR','SUITE','SUNNY','SUPER','SURGE','SWAMP','SWEAR','SWEAT','SWEET','SWELL','SWEPT','SWIFT','SWING','SWIRL','SWORD','TABLE','TANGO','TASTE','TEACH','TEMPO','TENSE','TERMS','THANK','THEFT','THEME','THERE','THICK','THIEF','THING','THINK','THIRD','THORN','THOSE','THREE','THREW','THROW','THUMB','TIGER','TIGHT','TIMER','TITLE','TOAST','TODAY','TOKEN','TONIC','TOOTH','TOPIC','TORCH','TOTAL','TOUCH','TOUGH','TOWER','TRACE','TRACK','TRADE','TRAIL','TRAIN','TRAIT','TRAMP','TRASH','TREAT','TREND','TRIAL','TRIBE','TRICK','TROUT','TRUCK','TRULY','TRUMP','TRUNK','TRUST','TRUTH','TULIP','TUNER','TUTOR','TWICE','TWIRL','TWIST',
    'ULTRA','UNCLE','UNDER','UNION','UNITE','UNTIL','UPPER','UPSET','URBAN','USAGE','USUAL','UTTER','VALID','VALUE','VALVE','VAULT','VENUE','VERSE','VIDEO','VIGOR','VINYL','VIOLA','VISIT','VITAL','VIVID','VOCAL','VOICE','VOTER','VOWEL',
    'WAFER','WAGON','WAIST','WALTZ','WATCH','WATER','WEAVE','WEDGE','WHALE','WHEAT','WHEEL','WHERE','WHICH','WHILE','WHISK','WHITE','WHOLE','WHOSE','WIDOW','WIDTH','WITCH','WOMAN','WORLD','WORRY','WORTH','WOULD','WOUND','WRIST','WRITE','WRONG','YACHT','YIELD','YOUNG','YOUTH','ZEBRA',
    'ANCHOR','BRIDGE','CANDLE','CASTLE','CIRCLE','CLOVER','COFFEE','COPPER','COTTON','DESERT','DINNER','DRAGON','EMERALD','ENGINE','FAMILY','FLAVOR','FLOWER','FOREST','GARDEN','GOLDEN','HARBOR','HELMET','ISLAND','JUNGLE','KERNEL','KITTEN','LADDER','LANTERN','LEMON','MAGNET','MARKET','MELODY','MIRROR','MODERN','MONKEY','NAPKIN','NATURE','NEBULA','ORANGE','ORCHID','PADDLE','PALACE','PARADE','PARROT','PENCIL','PEPPER','PLANET','POCKET','PORTAL','POTATO','PUZZLE','QUARTZ','RABBIT','RIBBON','ROCKET','SADDLE','SAFARI','SALMON','SCHOOL','SCREEN','SEASON','SHADOW','SILVER','SKETCH','SMOOTH','SPRING','SQUARE','STABLE','STREET','STRING','SUMMER','SUNSET','TABLET','TEMPLE','THUNDER','TICKET','TIMBER','TRAVEL','TROPHY','TUNNEL','TURTLE','VALLEY','VELVET','VIOLET','VOYAGE','WALLET','WHISPER','WINDOW','WINTER','WONDER','YELLOW','ZENITH',
  ];

  const FALLBACK_WORDS = [
    'ANCHOR', 'BAKERY', 'BEACON', 'BRIDGE', 'CANDLE', 'CASTLE', 'COMPASS', 'COPPER',
    'CORAL', 'CROWN', 'CRYSTAL', 'DESERT', 'DRAGON', 'EAGLE', 'EMBER', 'FALCON',
    'FEATHER', 'FOREST', 'FOSSIL', 'GARDEN', 'GLACIER', 'GLOBE', 'GUITAR', 'HARBOR',
    'ISLAND', 'JUNGLE', 'KETTLE', 'LANTERN', 'LIBRARY', 'MAGNET', 'MAPLE', 'MARKET',
    'MEADOW', 'MIRROR', 'NEBULA', 'OCEAN', 'ORCHARD', 'PADDLE', 'PALACE', 'PARROT',
    'PEBBLE', 'PLANET', 'QUILT', 'RAINBOW', 'RIBBON', 'ROCKET', 'SADDLE', 'SHADOW',
    'SILVER', 'SPRING', 'SUMMIT', 'SUNSET', 'TEMPLE', 'TIMBER', 'TURTLE', 'VALLEY',
    'VELVET', 'VOYAGE', 'WILLOW', 'WINDOW', 'WONDER',
  ];

  const DEFAULT_FIVE_WORDS = [
    'APPLE', 'AUDIO', 'BRAVE', 'BREAD', 'BRICK', 'CHAIR', 'CLEAN', 'CLOUD', 'CORAL', 'CRANE',
    'DANCE', 'DELTA', 'EAGLE', 'EARTH', 'EMBER', 'FLAME', 'FRESH', 'FROST', 'GAMES', 'GRAPE',
    'GRASS', 'HAPPY', 'HEART', 'HORSE', 'HOUSE', 'IVORY', 'JOLLY', 'KOALA', 'LAUGH', 'LEMON',
    'LIGHT', 'MAGIC', 'MAPLE', 'MUSIC', 'NIGHT', 'NOBLE', 'OCEAN', 'OTTER', 'PARTY', 'PEARL',
    'PIANO', 'PLANE', 'PLANT', 'QUILT', 'RIVER', 'ROBIN', 'SHARK', 'SHEEP', 'SLATE', 'SMART',
    'SMILE', 'SOLAR', 'SPACE', 'SPARK', 'STARE', 'STARS', 'STONE', 'SWEET', 'TIGER', 'TRACE',
    'TRAIN', 'TREES', 'TRUCK', 'URBAN', 'VIVID', 'WATER', 'WHALE', 'WORLD', 'YOUTH', 'ZEBRA',
  ];

  const ALL_DAILY_SLUGS = [
    'daily-five', 'daily-groups', 'daily-stars', 'daily-path',
    'daily-target', 'daily-hive', 'daily-mini', 'daily-rarity',
  ];

  const VARIANT_TO_SLUG = {
    daily_five: 'daily-five',
    daily_groups: 'daily-groups',
    daily_stars: 'daily-stars',
    daily_path: 'daily-path',
    daily_target: 'daily-target',
    daily_hive: 'daily-hive',
    daily_mini: 'daily-mini',
    daily_rarity: 'daily-rarity',
  };

  const PAR_SECONDS = {
    daily_five: 120,
    daily_groups: 150,
    daily_stars: 90,
    daily_path: 120,
    daily_target: 90,
    daily_hive: 180,
    daily_mini: 120,
    daily_rarity: 90,
  };

  // =========================================================================
  // E09 — DAILY SOLO LOGIC PUZZLES + LIVE MULTI-DEVICE DAILY RACE (8 variants)
  // =========================================================================

  window.CL_ENGINES['E09'] = function (areaEl, game, ctx) {
    const clean = createCleanup();
    const v = (game.engineConfig && game.engineConfig.variant) || 'daily_five';
    const slugKey = (game && game.slug) || VARIANT_TO_SLUG[v] || 'daily-five';
    const parSec = PAR_SECONDS[v] || 120;
    const t = ctx.t;
    const esc = ctx.esc;

    // Live Multi-Device Daily Race state (strictly spoiler-free!)
    const live = liveOf(ctx);
    const roleMode = liveRole(ctx);
    const isLive = !!live;
    const isLiveHost = isLive && roleMode === 'host';
    const isLiveTv = isLive && roleMode === 'tv';
    const isLiveAudience = isLive && roleMode === 'audience';
    const isLiveCtrl = isLive && roleMode === 'controller';
    const myId = liveMyId(ctx) || (isLiveHost ? 'host' : 'player-self');

    function resolveMyName() {
      const lp = livePlayersList(ctx);
      const me = lp.find((p) => p && String(p.id) === String(myId));
      if (me && me.name) return String(me.name).slice(0, 24);
      try {
        const st = live && typeof live.getStatus === 'function' ? live.getStatus() : null;
        if (st && st.name) return String(st.name).slice(0, 24);
      } catch (_) {}
      const ps = playersOf(ctx);
      return String(ps[0] || (isLiveHost ? t('Host', '房主') : t('Player', '玩家'))).slice(0, 24);
    }

    function sanitizeStepLabel(raw, pctFallback) {
      const cleaned = String(raw || '').replace(/[^0-9/%·.+\- ]/g, '').trim().slice(0, 14);
      return cleaned || `${Math.max(0, Math.min(100, Math.round(Number(pctFallback) || 0)))}%`;
    }

    // Live tabular stopwatch shared across all 8 E09 Daily Puzzles (in-place DOM update)
    const showCurtainInit = hr(ctx, 'preStartCurtain', false) === true && !isLiveTv && !isLiveAudience;
    let curtainOpen = showCurtainInit;
    let clockArmed = false;
    let dailyWon = false;
    let elapsedSec = 0;
    function armClock() { clockArmed = true; }
    function fmtClock(sec) {
      const s0 = Math.max(0, Math.floor(Number(sec) || 0));
      const m = Math.floor(s0 / 60);
      const s = s0 % 60;
      return `${m}:${String(s).padStart(2, '0')}`;
    }
    function resetClock() {
      elapsedSec = 0;
      clockArmed = false;
      dailyWon = false;
      areaEl.querySelectorAll('.cl-daily-timer').forEach((el) => { el.textContent = '0:00'; });
    }
    clean.setInterval(() => {
      if (isLiveTv || isLiveAudience) {
        const liveSec = Math.max(0, Math.floor((Date.now() - raceStartedAt) / 1000));
        const txt = fmtClock(liveSec);
        areaEl.querySelectorAll('.cl-daily-timer').forEach((el) => { el.textContent = txt; });
        return;
      }
      if (curtainOpen || !clockArmed || dailyWon) return;
      elapsedSec++;
      const txt = fmtClock(elapsedSec);
      areaEl.querySelectorAll('.cl-daily-timer').forEach((el) => { el.textContent = txt; });
    }, 1000);

    const CURTAIN_COPY = {
      daily_five: ['Five letters. Six guesses. One morning edition.', '五个字母，六次机会，今日晨报头题。'],
      daily_groups: ['Sixteen words. Four hidden threads.', '十六个单词，四条暗线。'],
      daily_stars: ['Every row, column, and region holds one golden star.', '每行、每列、每色块各藏一颗金星。'],
      daily_path: ['Trace one continuous ink line through every tile.', '一笔连通全部格子。'],
      daily_target: ['Six brass numbers. Hit the exact target.', '六枚数字，精准算出目标值。'],
      daily_hive: ['Seven honey hexes. Find the pangram.', '七枚蜂巢字母，寻找全字母词。'],
      daily_mini: ['Five by five. Crisp clues, symmetric ink.', '五乘五对称字格，简洁晨报提示。'],
      daily_rarity: ['Spot the hidden rarity among everyday picks.', '从日常选项里猜出最稀有的答案。'],
    };

    const activeCh = chActive(ctx, game);
    let currentDayNum = (activeCh && activeCh.day) ? Number(activeCh.day) : 1;
    let duelVerdictSent = false;

    // Live Daily Race coordination state
    let raceDayIdx = Math.max(0, currentDayNum - 1);
    let raceStartedAt = Date.now();
    const standingsMap = new Map();
    let remoteStandings = [];
    let onRemoteDayChange = null;
    let lastBroadcastAt = 0;
    let pendingBroadcastTimer = null;
    let lastCtrlSendAt = 0;
    let pendingCtrlTimer = null;
    let pendingCtrlPayload = null;
    let lastVictoryMeta = { headline: '', dailyGrid: null, score: undefined, mistakes: 0, guesses: 0 };

    function setPrintPayload(dayIdxVal, gridMeta) {
      try {
        if (typeof window !== 'undefined') {
          window.__CL_ACTIVE_PRINT_PAYLOAD__ = {
            type: 'daily',
            slug: slugKey,
            title: (game && game.name) || slugKey,
            dayIdx: Math.max(0, Number(dayIdxVal) || 0),
            gridMeta: gridMeta || {},
          };
        }
      } catch (_) {}
    }
    clean.onDispose(() => {
      try {
        if (typeof window !== 'undefined') window.__CL_ACTIVE_PRINT_PAYLOAD__ = null;
      } catch (_) {}
    });

    function sortStandings(arr) {
      return arr.slice().sort((a, b) => {
        if (Boolean(a.solved) !== Boolean(b.solved)) return a.solved ? -1 : 1;
        if (a.solved && b.solved) {
          if (a.elapsedSec !== b.elapsedSec) return a.elapsedSec - b.elapsedSec;
          if (a.mistakes !== b.mistakes) return a.mistakes - b.mistakes;
          return String(a.name).localeCompare(String(b.name));
        }
        if (b.pct !== a.pct) return b.pct - a.pct;
        if (a.mistakes !== b.mistakes) return a.mistakes - b.mistakes;
        return String(a.name).localeCompare(String(b.name));
      });
    }

    function ensureHostRoster() {
      if (!isLiveHost) return;
      if (!standingsMap.has(String(myId))) {
        standingsMap.set(String(myId), {
          id: String(myId),
          name: resolveMyName(),
          pct: 0,
          stepLabel: '0%',
          solved: false,
          elapsedSec: 0,
          mistakes: 0,
        });
      }
      livePlayersList(ctx).forEach((p) => {
        if (!p || !p.id) return;
        if (p.role === 'tv' || p.role === 'audience') return;
        const pid = String(p.id);
        if (!standingsMap.has(pid)) {
          standingsMap.set(pid, {
            id: pid,
            name: String(p.name || t('Player', '玩家')).slice(0, 24),
            pct: 0,
            stepLabel: '0%',
            solved: false,
            elapsedSec: 0,
            mistakes: 0,
          });
        } else if (p.name) {
          standingsMap.get(pid).name = String(p.name).slice(0, 24);
        }
      });
    }

    function resetHostStandingsForDay(newDayIdx) {
      raceDayIdx = Math.max(0, Number(newDayIdx) || 0);
      currentDayNum = raceDayIdx + 1;
      raceStartedAt = Date.now();
      standingsMap.forEach((entry) => {
        entry.pct = 0;
        entry.stepLabel = '0%';
        entry.solved = false;
        entry.elapsedSec = 0;
        entry.mistakes = 0;
      });
      ensureHostRoster();
    }

    function currentStandingsList() {
      if (isLiveHost) {
        ensureHostRoster();
        return sortStandings(Array.from(standingsMap.values()));
      }
      return sortStandings(Array.isArray(remoteStandings) ? remoteStandings : []);
    }

    function buildPublicRacePayload() {
      const list = currentStandingsList().map((r) => ({
        id: String(r.id),
        name: String(r.name || t('Player', '玩家')).slice(0, 24),
        pct: Math.max(0, Math.min(100, Math.round(Number(r.pct) || 0))),
        stepLabel: sanitizeStepLabel(r.stepLabel, r.pct),
        solved: Boolean(r.solved),
        elapsedSec: Math.max(0, Math.round(Number(r.elapsedSec) || 0)),
        mistakes: Math.max(0, Math.round(Number(r.mistakes) || 0)),
      }));
      return {
        v: 13,
        mode: 'daily_race',
        slug: slugKey,
        dayIdx: raceDayIdx,
        startedAt: raceStartedAt,
        standings: list,
      };
    }

    function broadcastRaceSync(force) {
      if (!isLiveHost || !live || typeof live.broadcastStage !== 'function') return;
      const now = Date.now();
      if (!force && now - lastBroadcastAt < 320) {
        if (!pendingBroadcastTimer) {
          pendingBroadcastTimer = clean.setTimeout(() => {
            pendingBroadcastTimer = null;
            broadcastRaceSync(true);
          }, 340);
        }
        return;
      }
      if (pendingBroadcastTimer) {
        clean.clearTimeout(pendingBroadcastTimer);
        pendingBroadcastTimer = null;
      }
      lastBroadcastAt = now;
      try { live.broadcastStage(slugKey, buildPublicRacePayload()); } catch (_) {}
    }

    function reportRaceProgress(info, force) {
      if (!isLive || isLiveTv || isLiveAudience) return;
      const o = info || {};
      const isSolved = Boolean(o.solved);
      const pct = isSolved ? 100 : Math.max(0, Math.min(100, Math.round(Number(o.pct) || 0)));
      const stepLabel = sanitizeStepLabel(o.stepLabel, pct);
      const mistakes = Math.max(0, Math.round(Number(o.mistakes) || 0));
      const sec = Math.max(0, Math.round(o.elapsedSec != null ? Number(o.elapsedSec) : elapsedSec));

      if (isLiveHost) {
        ensureHostRoster();
        standingsMap.set(String(myId), {
          id: String(myId),
          name: resolveMyName(),
          pct,
          stepLabel,
          solved: isSolved,
          elapsedSec: sec,
          mistakes,
        });
        patchLiveRacePodium();
        broadcastRaceSync(Boolean(force || isSolved));
        return;
      }

      if (isLiveCtrl && live && typeof live.sendControllerInput === 'function') {
        const payload = { pct, stepLabel, solved: isSolved, elapsedSec: sec, mistakes };
        const now = Date.now();
        if (!force && !isSolved && now - lastCtrlSendAt < 360) {
          pendingCtrlPayload = payload;
          if (!pendingCtrlTimer) {
            pendingCtrlTimer = clean.setTimeout(() => {
              pendingCtrlTimer = null;
              if (pendingCtrlPayload) {
                const pl = pendingCtrlPayload;
                pendingCtrlPayload = null;
                lastCtrlSendAt = Date.now();
                try { live.sendControllerInput(slugKey, 'daily_progress', pl); } catch (_) {}
              }
            }, 380);
          }
          return;
        }
        if (pendingCtrlTimer) {
          clean.clearTimeout(pendingCtrlTimer);
          pendingCtrlTimer = null;
        }
        pendingCtrlPayload = null;
        lastCtrlSendAt = now;
        try { live.sendControllerInput(slugKey, 'daily_progress', payload); } catch (_) {}
      }
    }

    function racePodiumRowsHtml(standings, isTvMode) {
      if (!standings.length) {
        return `<div style="font-size:${isTvMode ? '14px' : '12px'};opacity:.72;text-align:center;padding:${isTvMode ? '18px 8px' : '10px 4px'};">${t('Waiting for racers to join this edition…', '等待房间玩家加入本期竞速…')}</div>`;
      }
      const seals = [
        { icon: '🥇', en: 'GOLD SEAL', zh: '金印第一', bg: '#FEF3C7', bd: '#D97706', fg: '#78350F' },
        { icon: '🥈', en: 'SILVER SEAL', zh: '银印第二', bg: '#F1F5F9', bd: '#64748B', fg: '#334155' },
        { icon: '🥉', en: 'BRONZE SEAL', zh: '铜印第三', bg: '#FFEDD5', bd: '#C2410C', fg: '#7C2D12' },
      ];
      let solvedRank = 0;
      return standings.map((r) => {
        const isMe = String(r.id) === String(myId);
        let sealHtml = '';
        if (r.solved) {
          const s = seals[solvedRank] || null;
          solvedRank++;
          sealHtml = s
            ? `<span class="cl-race-seal" style="display:inline-flex;align-items:center;gap:3px;padding:2px 7px;border-radius:999px;background:${s.bg};border:1px solid ${s.bd};color:${s.fg};font-size:10px;font-weight:900;letter-spacing:.04em;">${s.icon} ${isTvMode ? t(s.en, s.zh) : fmtClock(r.elapsedSec)}</span>`
            : `<span class="cl-race-seal" style="display:inline-flex;align-items:center;padding:2px 7px;border-radius:999px;background:#DCFCE7;border:1px solid #15803D;color:#14532D;font-size:10px;font-weight:900;">✓ ${fmtClock(r.elapsedSec)}</span>`;
        }
        const pct = Math.max(0, Math.min(100, Math.round(Number(r.pct) || 0)));
        const rightMeta = r.solved
          ? `${sealHtml}${isTvMode ? ` <span style="font-variant-numeric:tabular-nums;font-weight:900;color:#15803D;">${fmtClock(r.elapsedSec)}</span>` : ''}`
          : `<span style="font-variant-numeric:tabular-nums;font-weight:800;opacity:.82;">${esc(r.stepLabel || (pct + '%'))}</span>`;
        return `<div class="cl-race-row${r.solved ? ' is-solved' : ''}${isMe ? ' is-me' : ''}" style="display:grid;gap:${isTvMode ? '6px' : '4px'};padding:${isTvMode ? '12px 14px' : '8px 10px'};border-radius:10px;background:${r.solved ? 'rgba(22,101,52,.07)' : 'rgba(27,21,37,.04)'};border:1px solid ${isMe ? '#D97706' : 'rgba(27,21,37,.12)'};">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:${isTvMode ? '15px' : '12.5px'};">
            <span style="font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(r.name)}${isMe ? ` <span style="font-size:10px;opacity:.68;">(${t('You', '你')})</span>` : ''}</span>
            <span style="display:inline-flex;align-items:center;gap:6px;flex:0 0 auto;">${rightMeta}</span>
          </div>
          <div class="cl-race-bar-track" style="height:${isTvMode ? '12px' : '8px'};border-radius:999px;background:rgba(27,21,37,.10);overflow:hidden;">
            <div class="cl-race-bar-fill" style="height:100%;width:${pct}%;border-radius:999px;background:${r.solved ? 'linear-gradient(90deg,#16A34A,#15803D)' : 'linear-gradient(90deg,#FDE047,#D97706)'};transition:width .35s cubic-bezier(.22,1,.36,1);"></div>
          </div>
        </div>`;
      }).join('');
    }

    function liveRacePodiumHtml(isTvMode) {
      if (!isLive) return '';
      const standings = currentStandingsList();
      const solvedCount = standings.filter((r) => r.solved).length;
      const title = vCopy(ctx, 'v13.daily.liveRace', 'Live Daily Race', '实时每日竞速');
      return `<div class="cl-daily-race-podium" data-live-race-podium="1" style="display:grid;gap:${isTvMode ? '12px' : '8px'};">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <span style="font-size:${isTvMode ? '13px' : '11px'};font-weight:900;letter-spacing:.1em;text-transform:uppercase;color:#9A6B26;">✦ ${esc(title)}</span>
          <span style="font-size:${isTvMode ? '13px' : '11px'};font-weight:800;opacity:.76;font-variant-numeric:tabular-nums;">${solvedCount}/${standings.length} ${t('Finished', '已完赛')}</span>
        </div>
        <div class="cl-race-rows" style="display:grid;gap:${isTvMode ? '10px' : '6px'};">${racePodiumRowsHtml(standings, isTvMode)}</div>
      </div>`;
    }

    function patchLiveRacePodium() {
      if (!isLive) return;
      const pod = areaEl.querySelector('[data-live-race-podium="1"]');
      if (!pod) return;
      const standings = currentStandingsList();
      const solvedCount = standings.filter((r) => r.solved).length;
      const rowsEl = pod.querySelector('.cl-race-rows');
      if (rowsEl) rowsEl.innerHTML = racePodiumRowsHtml(standings, isLiveTv || isLiveAudience);
      const headSpans = pod.firstElementChild ? pod.firstElementChild.querySelectorAll('span') : [];
      if (headSpans.length >= 2) {
        headSpans[1].textContent = `${solvedCount}/${standings.length} ${t('Finished', '已完赛')}`;
      }
    }

    function renderTvRaceStage() {
      const edNo = Math.max(1, raceDayIdx + 1);
      const liveSec = Math.max(0, Math.floor((Date.now() - raceStartedAt) / 1000));
      const raceTitle = vCopy(ctx, 'v13.daily.liveRace', 'Live Daily Race', '实时每日竞速');
      const mainHtml = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <span class="cl-pill" style="background:#FEF3C7;color:#78350F;border:1.5px solid #D97706;font-weight:900;">✦ ${esc(raceTitle)} · ${esc(game.name || slugKey)}</span>
          <span class="cl-pill cl-daily-timer" style="font-variant-numeric:tabular-nums;font-weight:900;background:#1B1525;color:#F8D67D;">${fmtClock(liveSec)}</span>
        </div>
        <div class="cl-status-banner" style="margin-bottom:16px;background:#FFFBEB;border:1.5px solid rgba(217,119,6,.36);color:#78350F;font-weight:800;">
          ${t(`Phones are racing privately on Edition #${edNo} — zero spoilers on the big screen!`, `各手机正在私密竞速第 ${edNo} 期——大屏全程防剧透！`)}
        </div>
        <div style="max-width:620px;width:100%;margin:0 auto;">
          ${liveRacePodiumHtml(true)}
        </div>
      `;
      const railHtml = `
        <div class="cl-rail-block">
          <div class="cl-rail-title">${t('Race Clock', '竞速计时')}</div>
          <div class="cl-stopwatch-big cl-daily-timer">${fmtClock(liveSec)}</div>
          <div style="font-size:12px;opacity:.74;margin-top:4px;">${t(`Par Time ${fmtClock(parSec)} · Edition #${edNo}`, `标准用时 ${fmtClock(parSec)} · 第 ${edNo} 期`)}</div>
        </div>
        <div class="cl-rail-block">
          <div class="cl-rail-title">${t('Spoiler-Free Broadcast', '防剧透大屏')}</div>
          <div style="font-size:12.5px;line-height:1.5;opacity:.82;">${t('Live progress bars and press seals update in real time without ever showing letters, clues, or solutions.', '大屏实时同步进度条与金银铜印章，绝不泄露字母、线索或答案。')}</div>
        </div>
      `;
      areaEl.innerHTML = dailyArenaHtml(mainHtml, railHtml, true);
    }

    // Hydrate cached live stage_sync on mount (critical for late-joining TV & phones)
    if (isLive && typeof live.getLastStageSync === 'function') {
      try {
        const cached = live.getLastStageSync(slugKey);
        const st = cached && (cached.state || cached.publicPatch);
        if (st && st.mode === 'daily_race') {
          if (typeof st.dayIdx === 'number') {
            raceDayIdx = Math.max(0, st.dayIdx);
            currentDayNum = raceDayIdx + 1;
          }
          if (st.startedAt) raceStartedAt = Number(st.startedAt) || raceStartedAt;
          if (Array.isArray(st.standings)) remoteStandings = st.standings;
        }
      } catch (_) {}
    }

    // Live subscriptions via clean.onLive
    if (isLive) {
      if (isLiveHost) {
        ensureHostRoster();
        clean.onLive('controller_input', (evt) => {
          if (!evt || evt.action !== 'daily_progress') return;
          if (evt.gameId && evt.gameId !== slugKey) return;
          const pid = String(evt.fromId || 'guest');
          const pname = String(evt.fromName || t('Player', '玩家')).slice(0, 24);
          const pl = evt.payload || {};
          const prev = standingsMap.get(pid);
          const solvedNow = Boolean(pl.solved);
          const pct = solvedNow ? 100 : Math.max(0, Math.min(100, Math.round(Number(pl.pct) || 0)));
          standingsMap.set(pid, {
            id: pid,
            name: pname,
            pct,
            stepLabel: sanitizeStepLabel(pl.stepLabel, pct),
            solved: solvedNow,
            elapsedSec: Math.max(0, Math.round(Number(pl.elapsedSec) || 0)),
            mistakes: Math.max(0, Math.round(Number(pl.mistakes) || 0)),
          });
          if (solvedNow && (!prev || !prev.solved)) {
            sfx(ctx, 'correct', 'tap');
            hostQuip(ctx, 'celebrate', `${pname} crossed the Morning Chronicle finish line in ${fmtClock(pl.elapsedSec)}!`, `${pname} 以 ${fmtClock(pl.elapsedSec)} 率先冲线！`);
          }
          patchLiveRacePodium();
          broadcastRaceSync(solvedNow);
        });
        clean.onLive('status', () => {
          ensureHostRoster();
          patchLiveRacePodium();
          broadcastRaceSync(false);
        });
      } else {
        clean.onLive('stage_sync', (pkt) => {
          if (!pkt) return;
          if (pkt.gameId && pkt.gameId !== slugKey) return;
          const st = pkt.state || pkt.publicPatch;
          if (!st || st.mode !== 'daily_race') return;
          if (st.startedAt) raceStartedAt = Number(st.startedAt) || raceStartedAt;
          if (Array.isArray(st.standings)) remoteStandings = st.standings;
          const nextDay = typeof st.dayIdx === 'number' ? Math.max(0, st.dayIdx) : raceDayIdx;
          if (isLiveTv || isLiveAudience) {
            raceDayIdx = nextDay;
            currentDayNum = raceDayIdx + 1;
            renderTvRaceStage();
            return;
          }
          if (isLiveCtrl && nextDay !== raceDayIdx) {
            raceDayIdx = nextDay;
            currentDayNum = raceDayIdx + 1;
            resetClock();
            if (typeof onRemoteDayChange === 'function') onRemoteDayChange(raceDayIdx);
          } else {
            patchLiveRacePodium();
          }
        });
      }
    }

    function initialDayIdx(count) {
      const n = Math.max(1, Number(count) || 1);
      if (isLive && !isLiveHost && raceDayIdx >= 0) return raceDayIdx % n;
      if (activeCh && activeCh.day) return Math.max(0, Math.min(n - 1, Number(activeCh.day) - 1));
      return 0;
    }

    function solvedSetFor(slug) {
      const s = new Set();
      try {
        const raw = typeof ctx.getDailySolved === 'function' ? ctx.getDailySolved(slug) : null;
        if (raw instanceof Set) raw.forEach((x) => s.add(Number(x)));
        else if (Array.isArray(raw)) raw.forEach((x) => s.add(Number(x)));
        else if (raw && typeof raw === 'object') Object.keys(raw).forEach((k) => { if (raw[k]) s.add(Number(k)); });
      } catch (_) {}
      return s;
    }

    function getDailySolvedCount() {
      let count = 0;
      ALL_DAILY_SLUGS.forEach((s) => {
        if (solvedSetFor(s).size > 0) count++;
      });
      try {
        const st = typeof window !== 'undefined' && window.CL_STATE;
        if (st && Array.isArray(st.dailyTodaySlugs)) {
          count = Math.max(count, st.dailyTodaySlugs.length);
        }
      } catch (_) {}
      if (dailyWon) count = Math.max(1, count);
      return Math.max(0, Math.min(8, count));
    }

    function parBadgeHtml() {
      const pb = getPersonalBest(slugKey);
      const underPar = pb != null && pb <= parSec;
      const parLbl = vCopy(ctx, 'v13.daily.parTime', 'Par Time', '标准用时');
      const pbLbl = vCopy(ctx, 'v13.daily.personalBest', 'Personal Best', '个人最佳');
      const dailyCnt = getDailySolvedCount();
      return `<div class="cl-rail-block cl-chronicle-par-badge" style="display:grid;gap:8px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div>
            <div class="cl-rail-title" style="margin-bottom:2px;">${t('Stopwatch', '计时')}</div>
            <div class="cl-stopwatch-big cl-daily-timer" style="font-size:32px;line-height:1.05;">${fmtClock(elapsedSec)}</div>
          </div>
          <span class="cl-pill" style="background:#FEF3C7;border:1px solid #D97706;color:#78350F;font-weight:900;font-size:11px;font-variant-numeric:tabular-nums;">${dailyCnt}/8 ${t('Daily', '晨报')}</span>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;padding-top:6px;border-top:1px dashed rgba(27,21,37,.16);">
          <div style="padding:6px 8px;border-radius:8px;background:rgba(27,21,37,.04);">
            <div style="font-size:10px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;opacity:.68;">${esc(parLbl)}</div>
            <div style="font-size:15px;font-weight:900;font-variant-numeric:tabular-nums;color:#1B1525;">${fmtClock(parSec)}</div>
          </div>
          <div style="padding:6px 8px;border-radius:8px;background:${underPar ? 'rgba(22,101,52,.09)' : 'rgba(27,21,37,.04)'};">
            <div style="font-size:10px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;opacity:.68;">${esc(pbLbl)}</div>
            <div style="font-size:15px;font-weight:900;font-variant-numeric:tabular-nums;color:${underPar ? '#15803D' : '#1B1525'};">${pb != null ? fmtClock(pb) : '—'}${underPar ? ' ★' : ''}</div>
          </div>
        </div>
      </div>`;
    }

    function dailyArenaHtml(mainHtml, railHtml, skipAutoRail) {
      const invite = CURTAIN_COPY[v] || ['Take a breath. Your daily puzzle awaits.', '深呼吸，开启今日谜题。'];
      const edNo = Math.max(1, Number(currentDayNum || 1));
      const masthead = `<header class="cl-chronicle-masthead cl-broadsheet-masthead">
        <div class="cl-chronicle-kicker">
          <span>${t('VOL. XIII · MORNING CHRONICLE', '第 XIII 卷 · 晨报特刊')}</span>
          <span>${t(`EDITION #${edNo}`, `第 ${edNo} 期`)}${isLive ? ` · ${t('LIVE RACE', '实时竞速')}` : ''}</span>
        </div>
        <div class="cl-chronicle-title">${t('THE COUCHLOBBY MORNING CHRONICLE', '客厅沙龙晨报')}</div>
      </header>`;
      const curtain = curtainOpen
        ? `<div class="cl-prestart-curtain" role="dialog" aria-label="${t('Start Daily Puzzle', '开始每日谜题')}" style="display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:14px;padding:32px 24px;">
            <div style="font-size:11px;font-weight:900;letter-spacing:.18em;text-transform:uppercase;color:#9A6B26;">✦ ${vCopy(ctx, 'cues.prestartKicker', 'MORNING EDITION', '晨报头题')}</div>
            <div style="font-family:var(--font-display,Georgia,serif);font-size:clamp(24px,3.2vw,34px);font-weight:800;color:#1B1525;line-height:1.18;max-width:440px;">${t(invite[0], invite[1])}</div>
            <button type="button" class="cl-btn cl-btn-lg cl-btn-gold cl-btn-3d" data-action="start-daily" style="min-width:210px;justify-content:center;font-weight:900;">${vCopy(ctx, 'cues.prestartCta', 'Start the Clock', '开始计时')}</button>
          </div>`
        : '';
      const wrappedMain = `<article class="cl-chronicle-sheet" style="width:100%;">${masthead}${challengeHudHtml(activeCh, ctx)}<div class="cl-puzzle-stage-wrap" style="padding:12px 10px 16px;min-height:340px;">${mainHtml}${curtain}</div></article>`;
      const liveRailBlock = (!skipAutoRail && isLive && !isLiveTv && !isLiveAudience)
        ? `<div class="cl-rail-block">${liveRacePodiumHtml(false)}</div>`
        : '';
      const parBlock = (!skipAutoRail && v !== 'daily_stars') ? parBadgeHtml() : '';
      return arenaHtml(wrappedMain, `${liveRailBlock}${parBlock}${railHtml}`, ctx, game);
    }

    function printDailyGazette(extra) {
      const o = Object.assign({}, lastVictoryMeta, extra || {});
      const art = typeof window !== 'undefined' && window.CL_ART;
      const gridArr = Array.isArray(o.dailyGrid)
        ? o.dailyGrid
        : (typeof o.dailyGrid === 'string' && o.dailyGrid.trim() ? o.dailyGrid.trim().split('\n') : undefined);
      const payload = {
        gameName: (game && game.name) || slugKey,
        subtitle: t(`Edition #${currentDayNum}`, `第 ${currentDayNum} 期`),
        headline: o.headline || t('Morning Chronicle Solved!', '晨报解谜通关！'),
        statLabel: t('Solve Time', '通关用时'),
        statValue: fmtClock(elapsedSec),
        awardTitle: elapsedSec <= parSec ? t('Under-Par Sprinter', '低于标准速通') : t('Morning Solver', '晨报解谜人'),
        world: 'morning-paper',
        theme: 'paper',
        lang: ctx.lang || 'en',
        dailyGrid: gridArr,
        emojiGrid: gridArr ? gridArr.join('\n') : undefined,
        dailyCount: getDailySolvedCount(),
        seconds: elapsedSec,
        score: o.score,
      };
      if (art && typeof art.downloadBragCard === 'function') {
        return art.downloadBragCard(payload);
      }
      return { ok: false };
    }

    function bindCurtainBtn() {
      const btn = areaEl.querySelector('[data-action="start-daily"]');
      if (btn) {
        btn.onclick = () => {
          curtainOpen = false;
          sfx(ctx, 'press', 'tap');
          const curt = areaEl.querySelector('.cl-prestart-curtain');
          if (curt && curt.remove) curt.remove();
        };
      }
      areaEl.querySelectorAll('[data-ch-share]').forEach((cb) => {
        cb.onclick = () => {
          const chUrl = buildChallengeUrl(ctx, game, { day: currentDayNum, seconds: elapsedSec, score: lastVictoryMeta.score });
          if (chUrl) {
            try {
              const p = navigator.clipboard && navigator.clipboard.writeText(chUrl);
              if (p && typeof p.catch === 'function') p.catch(() => {});
            } catch (_) {}
          }
          if (typeof ctx.openChallengeShare === 'function') {
            ctx.openChallengeShare({ slug: slugKey, day: currentDayNum, seconds: elapsedSec, score: lastVictoryMeta.score, challengeUrl: chUrl });
          }
          cb.textContent = t('Link Copied!', '战书已复制！');
          sfx(ctx, 'tap');
        };
      });
      areaEl.querySelectorAll('[data-print-gazette]').forEach((gb) => {
        gb.onclick = () => {
          printDailyGazette();
          gb.textContent = t('Gazette Printed!', '号外已生成！');
          sfx(ctx, 'stamp', 'tap');
        };
      });
    }

    function openDailyVictory(opts) {
      const o = opts || {};
      const gridArr = Array.isArray(o.dailyGrid)
        ? o.dailyGrid
        : (typeof o.emojiGrid === 'string' && o.emojiGrid.trim() ? o.emojiGrid.trim().split('\n') : lastVictoryMeta.dailyGrid || undefined);
      const mistakesNum = Math.max(0, Math.round(Number(o.mistakes != null ? o.mistakes : lastVictoryMeta.mistakes) || 0));
      const guessesNum = Math.max(0, Math.round(Number(o.guesses != null ? o.guesses : lastVictoryMeta.guesses) || 0));
      const dailyCnt = getDailySolvedCount();
      lastVictoryMeta = {
        headline: o.headline || lastVictoryMeta.headline,
        dailyGrid: gridArr || lastVictoryMeta.dailyGrid,
        score: o.score !== undefined ? o.score : lastVictoryMeta.score,
        mistakes: mistakesNum,
        guesses: guessesNum,
      };
      const chUrl = buildChallengeUrl(ctx, game, { day: o.day || currentDayNum, seconds: elapsedSec, score: o.score });
      return victory(ctx, Object.assign({
        slug: slugKey,
        title: (game && game.name) || slugKey,
        gameName: game.name,
        engine: 'E09',
        elapsedSec,
        seconds: elapsedSec,
        parSec,
        mistakes: mistakesNum,
        guesses: guessesNum,
        stats: { seconds: elapsedSec, score: o.score, mistakes: mistakesNum, guesses: guessesNum },
        statLabel: t('Solve Time', '通关用时'),
        statValue: fmtClock(elapsedSec),
        awardTitle: elapsedSec <= parSec ? t('Under-Par Sprinter', '低于标准速通') : t('Morning Solver', '晨报解谜人'),
        challengeUrl: chUrl,
        world: 'morning-paper',
        theme: 'paper',
        dailyGrid: gridArr,
        dailyCount: dailyCnt,
      }, o));
    }

    function markSolved(slug, dayNum, shareText, extraScore, extraMeta) {
      dailyWon = true;
      currentDayNum = Number(dayNum || 1);
      if (elapsedSec > 0) savePersonalBest(slug || slugKey, elapsedSec);
      const metaObj = Object.assign({}, lastVictoryMeta, extraMeta || {}, {
        score: extraScore !== undefined ? extraScore : (extraMeta && extraMeta.score !== undefined ? extraMeta.score : lastVictoryMeta.score),
        slug: slug || slugKey,
        engine: 'E09',
        elapsedSec,
        parSec,
        dailyCount: getDailySolvedCount(),
      });
      lastVictoryMeta = metaObj;
      atmoBurst(ctx, null, 'gold');
      sfx(ctx, 'crowdCheer', 'win');
      if (elapsedSec > 0 && elapsedSec <= parSec) {
        hostQuip(ctx, 'celebrate', `Under-par Morning Chronicle solve! ${fmtClock(elapsedSec)}!`, `低于标准用时通关晨报！${fmtClock(elapsedSec)}！`);
        try {
          if (typeof ctx.announceMoment === 'function') {
            ctx.announceMoment('streak', `Under-Par Solve · ${fmtClock(elapsedSec)}`, `低于标准速通 · ${fmtClock(elapsedSec)}`);
          }
        } catch (_) {}
      }
      try {
        if (typeof ctx.markDailySolved === 'function') ctx.markDailySolved(slug, dayNum, elapsedSec, shareText);
      } catch (_) {}
      if (activeCh && !duelVerdictSent && typeof ctx.showDuelVerdict === 'function') {
        duelVerdictSent = true;
        try { ctx.showDuelVerdict(activeCh, { seconds: elapsedSec, score: extraScore }); } catch (_) {}
      }
      return {
        slug: slug || slugKey,
        engine: 'E09',
        elapsedSec,
        parSec,
        mistakes: Math.max(0, Math.round(Number(metaObj.mistakes) || 0)),
        guesses: Math.max(0, Math.round(Number(metaObj.guesses) || 0)),
        dailyGrid: metaObj.dailyGrid || null,
        dailyCount: getDailySolvedCount(),
      };
    }

    function victoryCardHtml(title, meta, shareText, copyId) {
      const subLine = vCopy(ctx, 'announcer.E09.solvedSub', 'Zero conflicts. Faster than your coffee cools.', '零冲突通关，比咖啡凉得还快。');
      const copyLbl = vCopy(ctx, 'announcer.E09.copyTicket', 'Copy Brag Ticket', '复制战绩票据');
      const chLbl = vCopy(ctx, 'v13.daily.challengeFriend', 'Challenge a Friend', '下战书给好友');
      const gazLbl = vCopy(ctx, 'v13.daily.printGazette', 'Print Gazette', '印制晨报号外');
      return `<div class="cl-victory-ticket cl-victory-card" data-share="${esc(shareText)}">
        <div style="font-size:11px;font-weight:900;letter-spacing:.12em;text-transform:uppercase;color:#15803D;">${ico(ctx, 'trophy')} ${esc(title)}</div>
        <div style="font-family:'Iowan Old Style',Georgia,serif;font-size:20px;font-weight:700;margin:4px 0 2px;">${esc(meta)}</div>
        <div style="font-size:12px;opacity:.75;margin-bottom:10px;">${esc(subLine)}</div>
        <pre style="margin:0 0 12px;padding:8px 10px;border-radius:10px;background:#FFFFFF;border:1px solid rgba(27,21,37,.14);font-family:inherit;font-size:12px;line-height:1.45;white-space:pre-wrap;color:#1B1525;">${esc(shareText)}</pre>
        <div style="display:grid;gap:6px;">
          <button type="button" class="cl-btn cl-btn-sm cl-btn-primary" id="${copyId}" style="width:100%;justify-content:center;">${ico(ctx, 'copy')} ${esc(copyLbl)}</button>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
            <button type="button" class="cl-btn cl-btn-sm cl-btn-gold" data-ch-share="1" style="width:100%;justify-content:center;">⚔ ${esc(chLbl)}</button>
            <button type="button" class="cl-btn cl-btn-sm" data-print-gazette="1" style="width:100%;justify-content:center;background:#1B1525;color:#F8D67D;border:1px solid #9A6B26;">📰 ${esc(gazLbl)}</button>
          </div>
        </div>
      </div>`;
    }

    function bindCopyBtn(copyId, shareText) {
      const btn = areaEl.querySelector('#' + copyId);
      if (!btn) return;
      btn.onclick = () => {
        try {
          const p = navigator.clipboard && navigator.clipboard.writeText(shareText);
          if (p && typeof p.catch === 'function') p.catch(() => {});
        } catch (_) {}
        sfx(ctx, 'tap');
        btn.textContent = vCopy(ctx, 'announcer.E09.copied', 'Brag Ticket Copied', '战绩票据已复制');
      };
    }

    function daySelectorHtml(count, curIdx) {
      const totalDays = Math.min(count, 10);
      const solvedDays = solvedSetFor(slugKey);
      if (isLiveCtrl) {
        return `<div class="cl-day-strip" style="display:flex;gap:6px;align-items:center;">
          <span class="cl-pill" style="background:#FEF3C7;border:1px solid #D97706;color:#78350F;font-size:11.5px;font-weight:900;">✦ ${t(`Live Race · Day ${curIdx + 1}/${totalDays}`, `实时竞速 · 第 ${curIdx + 1}/${totalDays} 期`)}</span>
        </div>`;
      }
      return `<div class="cl-day-strip" style="display:flex;gap:5px;flex-wrap:nowrap;overflow-x:auto;align-items:center;max-width:100%;padding:4px 2px 3px;-webkit-overflow-scrolling:touch;">
        <button type="button" class="cl-chip" data-day="${(curIdx - 1 + totalDays) % totalDays}" aria-label="${t('Previous day', '上一期')}" style="min-width:28px;min-height:32px;padding:0 6px;line-height:1;font-size:14px;flex:0 0 auto;">‹</button>
        <span style="font-size:11px;font-weight:800;opacity:.8;flex:0 0 auto;white-space:nowrap;">${t(`Day ${curIdx + 1}/${totalDays}`, `第 ${curIdx + 1}/${totalDays} 期`)}</span>
        <button type="button" class="cl-chip" data-day="${(curIdx + 1) % totalDays}" aria-label="${t('Next day', '下一期')}" style="min-width:28px;min-height:32px;padding:0 6px;line-height:1;font-size:14px;flex:0 0 auto;">›</button>
        ${Array.from({ length: totalDays }, (_, i) => {
          const isSol = solvedDays.has(i + 1);
          return `<button type="button" class="cl-chip${i === curIdx ? ' is-active' : ''}${isSol ? ' is-solved cl-day-chip-solved' : ''}" data-day="${i}" aria-label="${t(`Day ${i + 1}`, `第 ${i + 1} 期`)}" style="min-width:34px;min-height:34px;padding:0 8px;line-height:1;font-size:12px;flex:0 0 auto;">${i + 1}</button>`;
        }).join('')}
      </div>`;
    }

    function syncDaySelected(newDayIdx) {
      raceDayIdx = Math.max(0, Number(newDayIdx) || 0);
      currentDayNum = raceDayIdx + 1;
      if (isLiveHost) {
        resetHostStandingsForDay(raceDayIdx);
        broadcastRaceSync(true);
      }
    }

    // TV / Audience spoiler-free Live Daily Race mode (works across all 8 puzzles!)
    if (isLiveTv || isLiveAudience) {
      renderTvRaceStage();
      return () => clean.dispose();
    }

    // -----------------------------------------------------------------------
    // 1. daily_five — 6×5 Grid + 3D Flip Stagger + Hard Mode + Color QWERTY
    // -----------------------------------------------------------------------
    if (v === 'daily_five') {
      const targets = (ctx.decks.dailyFive && ctx.decks.dailyFive.length) ? ctx.decks.dailyFive : DEFAULT_FIVE_WORDS;
      const validSet = new Set([...(ctx.decks.dailyFiveValid || []), ...targets, ...DEFAULT_FIVE_WORDS].map((w) => String(w || '').toUpperCase()));
      const fiveFallbackSet = new Set(WGRID_COMMON_WORDS.filter((w) => w.length === 5));
      let dayIdx = 0, target = '', rows = [], curr = '', status = 'play', msg = '', keyState = {}, lastFlipRow = -1, hardMode = false;

      function isValidFiveWord(w) {
        const up = String(w || '').toUpperCase();
        if (!/^[A-Z]{5}$/.test(up)) return false;
        if (validSet.has(up)) return true;
        const dict = typeof window !== 'undefined' && window.CL_DICT;
        if (dict && dict.ready && typeof dict.hasFive === 'function') {
          return Boolean(dict.hasFive(up));
        }
        return fiveFallbackSet.has(up);
      }

      function fiveEmojiRows() {
        const em = { correct: '🟩', present: '🟨', absent: '⬛' };
        return rows.map((r) => r.sc.map((s) => em[s]).join(''));
      }
      function fiveShareText() {
        const grid = fiveEmojiRows().join('\n');
        return `CouchLobby Daily Five #${dayIdx + 1} (${rows.length}/6)${hardMode ? '*' : ''} · ${fmtClock(elapsedSec)}\n${grid}`;
      }
      function loadDay(i, fromRemote) {
        dayIdx = ((Number(i) || 0) % targets.length + targets.length) % targets.length;
        if (!fromRemote) syncDaySelected(dayIdx);
        else { raceDayIdx = dayIdx; currentDayNum = dayIdx + 1; }
        target = targets[dayIdx].toUpperCase();
        rows = []; curr = ''; status = 'play'; msg = ''; keyState = {}; lastFlipRow = -1;
        setPrintPayload(dayIdx, { variant: 'daily_five', size: 5, rows: 6, cols: 5, hintFirst: target[0] });
        render();
        reportRaceProgress({ pct: 0, stepLabel: '0/6', solved: false, mistakes: 0 }, true);
      }
      onRemoteDayChange = (di) => loadDay(di, true);

      function scoreGuess(g, tgt) {
        const res = Array(5).fill('absent');
        const left = {};
        for (let i = 0; i < 5; i++) {
          if (g[i] === tgt[i]) res[i] = 'correct';
          else left[tgt[i]] = (left[tgt[i]] || 0) + 1;
        }
        for (let i = 0; i < 5; i++) {
          if (res[i] === 'absent' && left[g[i]] > 0) { res[i] = 'present'; left[g[i]]--; }
        }
        return res;
      }

      function checkHardMode(guess) {
        if (!hardMode || !rows.length) return '';
        const prev = rows[rows.length - 1];
        for (let i = 0; i < 5; i++) {
          if (prev.sc[i] === 'correct' && guess[i] !== prev.word[i]) {
            return t(`Hard Mode: Position ${i + 1} must be "${prev.word[i]}".`, `困难模式：第 ${i + 1} 位必须是「${prev.word[i]}」。`);
          }
        }
        const needCounts = {};
        for (let i = 0; i < 5; i++) {
          if (prev.sc[i] === 'correct' || prev.sc[i] === 'present') {
            needCounts[prev.word[i]] = (needCounts[prev.word[i]] || 0) + 1;
          }
        }
        const haveCounts = {};
        for (let i = 0; i < 5; i++) haveCounts[guess[i]] = (haveCounts[guess[i]] || 0) + 1;
        const missing = Object.keys(needCounts).find((ch) => (haveCounts[ch] || 0) < needCounts[ch]);
        if (missing) {
          return t(`Hard Mode: Guess must include "${missing}".`, `困难模式：必须包含已提示字母「${missing}」。`);
        }
        return '';
      }

      function submit() {
        if (status !== 'play') return;
        armClock();
        if (curr.length !== 5) {
          msg = t('Need 5 letters!', '需要输入 5 个字母！');
          sfx(ctx, 'error');
          render();
          const curRowEl = areaEl.querySelector(`.cl-wordle-grid > div:nth-child(${rows.length + 1})`);
          if (curRowEl && curRowEl.classList) curRowEl.classList.add('cl-shake-anim');
          return;
        }
        if (!isValidFiveWord(curr)) {
          msg = t('Not in word list', '不在词表中');
          sfx(ctx, 'wrong', 'error');
          atmoShake(ctx, 3, 140);
          curr = '';
          render();
          const curRowEl = areaEl.querySelector(`.cl-wordle-grid > div:nth-child(${rows.length + 1})`);
          if (curRowEl && curRowEl.classList) curRowEl.classList.add('cl-shake-anim');
          return;
        }
        const hmErr = checkHardMode(curr);
        if (hmErr) {
          msg = hmErr;
          sfx(ctx, 'wrong', 'error');
          render();
          const curRowEl = areaEl.querySelector(`.cl-wordle-grid > div:nth-child(${rows.length + 1})`);
          if (curRowEl && curRowEl.classList) curRowEl.classList.add('cl-shake-anim');
          return;
        }
        const sc = scoreGuess(curr, target);
        rows.push({ word: curr, sc });
        lastFlipRow = rows.length - 1;
        for (let i = 0; i < 5; i++) clean.setTimeout(() => sfx(ctx, 'tileFlip', 'cardSnap'), i * 90);
        const prio = { absent: 1, present: 2, correct: 3 };
        for (let i = 0; i < 5; i++) {
          const ch = curr[i];
          if (!keyState[ch] || prio[sc[i]] > prio[keyState[ch]]) keyState[ch] = sc[i];
        }
        if (curr === target) {
          status = 'win'; sfx(ctx, 'fanfare', 'win'); award(ctx, 0, Math.max(1, 7 - rows.length)); burst(ctx, areaEl);
          const gridRows = fiveEmojiRows();
          const sh = fiveShareText();
          const hl = t(`Solved in ${rows.length}/6!`, `第 ${rows.length}/6 次命中！`);
          const mCount = Math.max(0, rows.length - 1);
          markSolved('daily-five', dayIdx + 1, sh, undefined, { headline: hl, dailyGrid: gridRows, mistakes: mCount, guesses: rows.length });
          reportRaceProgress({ pct: 100, stepLabel: `${rows.length}/6`, solved: true, mistakes: mCount }, true);
          msg = t(`Solved in ${rows.length}/6! The word is ${target}.`, `第 ${rows.length}/6 次猜中 ${target}！`);
          clean.setTimeout(() => openDailyVictory({
            headline: hl,
            dailyGrid: gridRows,
            emojiGrid: gridRows.join('\n'),
            shareText: sh,
            mistakes: mCount,
            guesses: rows.length,
          }), 700);
        } else if (rows.length >= 6) {
          status = 'lose'; sfx(ctx, 'buzz');
          reportRaceProgress({ pct: 95, stepLabel: '6/6', solved: false, mistakes: 6 }, true);
          msg = t(`Out of tries — the word was ${target}.`, `次数用完，答案是 ${target}。`);
        } else {
          msg = '';
          const pct = Math.min(88, Math.round((rows.length / 6) * 85));
          reportRaceProgress({ pct, stepLabel: `${rows.length}/6`, solved: false, mistakes: rows.length }, false);
        }
        curr = '';
        render();
      }

      function pressKey(k) {
        if (status !== 'play') return;
        armClock();
        if (k === 'ENTER') submit();
        else if (k === 'BACK') { curr = curr.slice(0, -1); render(); }
        else if (/^[A-Z]$/.test(k) && curr.length < 5) { curr += k; sfx(ctx, 'tap'); haptic(ctx, 8); render(); }
      }

      clean.on(window, 'keydown', (e) => {
        if (curtainOpen || e.ctrlKey || e.metaKey || e.altKey) return;
        const tag = (e.target && e.target.tagName) || '';
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        if (e.key === 'Enter') pressKey('ENTER');
        else if (e.key === 'Backspace') pressKey('BACK');
        else if (/^[a-zA-Z]$/.test(e.key)) pressKey(e.key.toUpperCase());
      });

      function render() {
        const colors = {
          correct: 'background:#15803D;color:#FFFFFF;border-color:#15803D;',
          present: 'background:#D97706;color:#FFFFFF;border-color:#D97706;',
          absent: 'background:#64748B;color:#FFFFFF;border-color:#64748B;',
        };
        const emptyTile = 'background:#FFFFFF;color:#1B1525;border:1.5px solid rgba(27,21,37,.22);box-shadow:0 2px 6px rgba(27,21,37,.08);';
        const cbStateSym = { correct: '★', present: '◆', absent: '×' };
        const gridRows = [];
        for (let r = 0; r < 6; r++) {
          const isCur = r === rows.length && status === 'play';
          const cells = [];
          for (let c = 0; c < 5; c++) {
            const ch = r < rows.length ? rows[r].word[c] : isCur ? (curr[c] || '') : '';
            const st = r < rows.length ? rows[r].sc[c] : '';
            const flipCls = r === lastFlipRow && st ? ' cl-tile-flip cl-tile-flip-3d' : '';
            const delayMs = c * 90;
            const delayStyle = r === lastFlipRow && st ? `--flip-delay:${delayMs}ms;animation-delay:${delayMs}ms;` : '';
            const cbTag = st ? `<span class="cl-cb-sym" aria-hidden="true" style="position:absolute;top:2px;right:4px;font-size:9px;line-height:1;">${cbStateSym[st]}</span>` : '';
            cells.push(`<div class="cl-wordle-tile${st ? ' is-' + st : ''}${flipCls}" style="position:relative;${st ? colors[st] : emptyTile}${delayStyle}">${esc(ch)}${cbTag}</div>`);
          }
          gridRows.push(`<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;">${cells.join('')}</div>`);
        }
        const kb = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
        const keyBase = 'background:#EAE2D5;color:#1B1525;border:1px solid rgba(27,21,37,.16);';
        const mainHtml = `
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
            ${daySelectorHtml(targets.length, dayIdx)}
            <div style="display:inline-flex;align-items:center;gap:6px;">
              <button type="button" class="cl-chip${hardMode ? ' is-active' : ''}" id="d5HardMode" aria-pressed="${hardMode ? 'true' : 'false'}" style="font-size:11.5px;min-height:32px;padding:0 10px;">${hardMode ? '★ ' + t('Hard Mode', '困难模式') : t('Hard Mode', '困难模式')}</button>
              <button type="button" class="cl-btn cl-btn-sm" id="d5Hint" style="background:#EFE7D8;color:#1B1525;border:1px solid rgba(27,21,37,.18);">${t('Reveal 1st Letter', '提示首字母')}</button>
            </div>
          </div>
          <div class="cl-wordle-grid" style="display:grid;gap:7px;max-width:340px;width:100%;margin:0 auto 14px;">${gridRows.join('')}</div>
          ${msg ? `<div class="cl-status-banner" style="margin-bottom:10px;">${esc(msg)}</div>` : ''}
          ${status === 'win' ? victoryCardHtml(t('Daily Five Solved!', '每日五字母通关！'), `${rows.length}/6 · ${fmtClock(elapsedSec)}`, fiveShareText(), 'd5Copy') : ''}
          <div class="cl-qwerty" style="display:grid;gap:6px;max-width:500px;width:100%;margin:12px auto 0;">
            ${kb.map((line, li) => `<div style="display:flex;justify-content:center;gap:5px;">
              ${li === 2 ? `<button type="button" class="cl-key is-wide" data-k="ENTER" style="${keyBase};font-size:11px;min-width:60px;">${t('ENTER', '确认')}</button>` : ''}
              ${line.split('').map((ch) => `<button type="button" class="cl-key${keyState[ch] ? ' is-' + keyState[ch] : ''}" data-k="${ch}" style="${keyState[ch] ? colors[keyState[ch]] : keyBase}">${ch}</button>`).join('')}
              ${li === 2 ? `<button type="button" class="cl-key is-wide" data-k="BACK" style="${keyBase};min-width:48px;">⌫</button>` : ''}
            </div>`).join('')}
          </div>
        `;
        const railHtml = `
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Guesses Used', '猜测次数')}</div>
            <div class="cl-stopwatch-big" style="font-size:44px;">${rows.length}<span style="font-size:22px;opacity:.45;">/6</span></div>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Tile Guide', '颜色说明')}</div>
            <div style="display:grid;gap:8px;font-size:12.5px;font-weight:700;">
              <div style="display:flex;align-items:center;gap:8px;"><span style="width:18px;height:18px;border-radius:5px;background:#15803D;display:inline-block;"></span><span>${t('Right letter, right spot', '字母与位置皆对')}</span></div>
              <div style="display:flex;align-items:center;gap:8px;"><span style="width:18px;height:18px;border-radius:5px;background:#D97706;display:inline-block;"></span><span>${t('Right letter, wrong spot', '字母对但位置错')}</span></div>
              <div style="display:flex;align-items:center;gap:8px;"><span style="width:18px;height:18px;border-radius:5px;background:#64748B;display:inline-block;"></span><span>${t('Not in today’s word', '今日单词不含此字')}</span></div>
            </div>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Edition', '今日刊号')}</div>
            <div style="font-size:13.5px;font-weight:800;">Daily Five · #${dayIdx + 1} / ${targets.length}</div>
          </div>
        `;
        areaEl.innerHTML = dailyArenaHtml(mainHtml, railHtml);
        bindCurtainBtn();
        areaEl.querySelectorAll('[data-day]').forEach((b) => { b.onclick = () => { resetClock(); loadDay(Number(b.dataset.day)); }; });
        areaEl.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => pressKey(b.dataset.k); });
        const hmBtn = areaEl.querySelector('#d5HardMode');
        if (hmBtn) {
          hmBtn.onclick = () => {
            if (rows.length > 0 && !hardMode) {
              msg = t('Hard Mode can only be enabled before your first guess.', '困难模式仅可在首次猜测前开启。');
              sfx(ctx, 'error');
              render();
              return;
            }
            hardMode = !hardMode;
            msg = hardMode
              ? t('Hard Mode ON — revealed hints must be reused!', '困难模式已开启——必须复用已揭晓的字母提示！')
              : t('Hard Mode OFF.', '已关闭困难模式。');
            sfx(ctx, 'tap');
            render();
          };
        }
        areaEl.querySelector('#d5Hint').onclick = () => { msg = t(`Starts with "${target[0]}"`, `首字母提示：「${target[0]}」`); render(); };
        if (status === 'win') bindCopyBtn('d5Copy', fiveShareText());
      }
      loadDay(initialDayIdx(targets.length));
      return () => clean.dispose();
    }

    // -----------------------------------------------------------------------
    // 2. daily_groups — 4×4 16-word Groups + One Away Toast + 4 Ink-Blot Dots
    // -----------------------------------------------------------------------
    if (v === 'daily_groups') {
      const days = (ctx.decks.dailyGroups && ctx.decks.dailyGroups.length) ? ctx.decks.dailyGroups : [];
      const catColors = ['#FDE68A', '#BBF7D0', '#BFDBFE', '#DDD6FE'];
      const catEmojis = ['🟨', '🟩', '🟦', '🟪'];
      const tierSyms = ['★', '◆', '▲', '●'];
      let dayIdx = 0, solved = [], pool = [], selected = new Set(), mistakes = 4, msg = '', shakeBoard = false, oneAwayToast = false, guessHistory = [];

      function groupsEmojiRows() {
        if (guessHistory.length >= 4) return guessHistory.slice(0, 6);
        const solvedRows = solved.map((cat) => catEmojis[(cat.ci != null ? cat.ci : 0) % 4].repeat(4));
        return solvedRows.length === 4 ? solvedRows : ['🟨🟨🟨🟨', '🟩🟩🟩🟩', '🟦🟦🟦🟦', '🟪🟪🟪🟪'];
      }
      function groupsShareText() {
        const dots = '●'.repeat(mistakes) + '○'.repeat(4 - mistakes);
        const grid = groupsEmojiRows().join('\n');
        return `CouchLobby Daily Groups #${dayIdx + 1} · 4/4 · ${fmtClock(elapsedSec)}\n${grid}\n${dots}`;
      }
      function loadDay(i, fromRemote) {
        const len = Math.max(1, days.length);
        dayIdx = ((Number(i) || 0) % len + len) % len;
        if (!fromRemote) syncDaySelected(dayIdx);
        else { raceDayIdx = dayIdx; currentDayNum = dayIdx + 1; }
        const p = days[dayIdx] || { categories: [] };
        solved = [];
        pool = ctx.shuffle(p.categories.flatMap((cat, ci) => cat.words.map((w) => ({ w, ci }))));
        selected = new Set();
        mistakes = 4;
        shakeBoard = false;
        oneAwayToast = false;
        guessHistory = [];
        msg = t('Find 4 groups of 4 related words!', '找出 4 组每组 4 个有关联的词！');
        setPrintPayload(dayIdx, { variant: 'daily_groups', size: 4, words: pool.map((x) => x.w), cols: 4, rows: 4 });
        render();
        reportRaceProgress({ pct: 0, stepLabel: '0/4', solved: false, mistakes: 0 }, true);
      }
      onRemoteDayChange = (di) => loadDay(di, true);

      function submit() {
        if (solved.length === 4 || selected.size !== 4) return;
        armClock();
        const p = days[dayIdx];
        const chosen = Array.from(selected).map((w) => pool.find((x) => x.w === w)).filter(Boolean);
        if (chosen.length !== 4) return;
        guessHistory.push(chosen.map((x) => catEmojis[x.ci % 4]).join(''));
        const ci0 = chosen[0].ci;
        if (chosen.every((x) => x.ci === ci0)) {
          solved.push({ ...p.categories[ci0], ci: ci0, color: catColors[ci0 % 4], fresh: true });
          pool = pool.filter((x) => x.ci !== ci0);
          selected.clear();
          shakeBoard = false;
          oneAwayToast = false;
          sfx(ctx, 'correct', 'win');
          if (solved.length === 4) {
            award(ctx, 0, 5); burst(ctx, areaEl);
            const gridRows = groupsEmojiRows();
            const sh = groupsShareText();
            const hl = t('All 4 Threads Unraveled!', '四条暗线全部解开！');
            const mUsed = 4 - mistakes;
            markSolved('daily-groups', dayIdx + 1, sh, undefined, { headline: hl, dailyGrid: gridRows, mistakes: mUsed, guesses: guessHistory.length });
            reportRaceProgress({ pct: 100, stepLabel: '4/4', solved: true, mistakes: mUsed }, true);
            msg = t('All 4 groups solved! Brilliant!', '4 组全部找出！太厉害了！');
            clean.setTimeout(() => openDailyVictory({
              headline: hl,
              dailyGrid: gridRows,
              emojiGrid: gridRows.join('\n'),
              shareText: sh,
              mistakes: mUsed,
              guesses: guessHistory.length,
            }), 750);
          } else {
            reportRaceProgress({ pct: Math.round((solved.length / 4) * 100), stepLabel: `${solved.length}/4`, solved: false, mistakes: 4 - mistakes }, false);
            msg = t(`Solved "${p.categories[ci0].name}"!`, `找出分组：「${p.categories[ci0].name}」！`);
          }
        } else {
          const counts = {};
          chosen.forEach((x) => { counts[x.ci] = (counts[x.ci] || 0) + 1; });
          const oneAway = Object.values(counts).some((n) => n === 3);
          mistakes = Math.max(0, mistakes - 1);
          shakeBoard = true;
          oneAwayToast = oneAway;
          sfx(ctx, oneAway ? 'wrong' : 'buzzer', 'error');
          atmoShake(ctx, 3, 150);
          reportRaceProgress({ pct: Math.round((solved.length / 4) * 100), stepLabel: `${solved.length}/4`, solved: false, mistakes: 4 - mistakes }, false);
          msg = mistakes === 0
            ? t('No tries left — tap Reveal to see the groups.', '机会用完 — 可点击「揭晓答案」。')
            : oneAway
              ? t('One away — 3 of 4 belong together!', '只差一个——其中 3 个同属一组！')
              : t('Not a group — try again.', '不是同一组，再试试。');
        }
        render();
        if (shakeBoard) clean.setTimeout(() => { shakeBoard = false; }, 450);
      }

      function render() {
        const dotsHtml = Array.from({ length: 4 }, (_, i) =>
          `<span class="cl-ink-dot${i >= mistakes ? ' is-spent' : ''}" aria-hidden="true" style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${i < mistakes ? '#1B1525' : 'rgba(27,21,37,.16)'};border:1.5px solid ${i < mistakes ? '#1B1525' : 'rgba(27,21,37,.22)'};transition:transform .2s ease,opacity .2s ease;${i >= mistakes ? 'opacity:.35;transform:scale(.82);' : ''}"></span>`
        ).join('');
        const need = 4 - selected.size;
        const submitLbl = need > 0 ? t(`Pick ${need} more`, `再选 ${need} 个`) : t('Lock these 4 in', '锁定这 4 个');
        const mainHtml = `
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
            ${daySelectorHtml(days.length, dayIdx)}
            <span class="cl-pill" aria-label="${t('Mistakes left', '剩余机会')}: ${mistakes}/4" style="display:inline-flex;align-items:center;gap:7px;background:#FFFFFF;color:#1B1525;border:1px solid rgba(27,21,37,.16);">
              <span style="font-size:11px;font-weight:800;">${t('Ink Left', '剩余机会')}</span>
              <span class="cl-ink-dots" style="display:inline-flex;align-items:center;gap:5px;">${dotsHtml}</span>
            </span>
          </div>
          ${oneAwayToast
            ? `<div class="cl-one-away-toast cl-shake-anim" role="status" style="margin:0 auto 12px;max-width:540px;padding:10px 16px;border-radius:12px;background:#FEF3C7;border:2px solid #D97706;color:#92400E;font-weight:900;font-size:13.5px;text-align:center;box-shadow:0 8px 20px -8px rgba(217,119,6,.36);">✦ ${esc(t('One away — 3 of 4 belong together!', '只差一个——其中 3 个同属一组！'))}</div>`
            : `<div class="cl-status-banner" style="margin-bottom:12px;">${esc(msg)}</div>`}
          <div style="display:grid;gap:7px;max-width:540px;width:100%;margin:0 auto 10px;">
            ${solved.map((cat) => `<div class="cl-group-solved${cat.fresh ? ' cl-wave-flip' : ''}" style="background:${cat.color};color:#1B1525;border:1.5px solid rgba(27,21,37,.16);border-radius:14px;padding:12px 14px;text-align:center;box-shadow:0 6px 14px rgba(27,21,37,.12);">
              <div style="font-weight:900;font-size:13px;text-transform:uppercase;letter-spacing:.04em;"><span class="cl-cb-sym" aria-hidden="true" style="margin-right:5px;">${tierSyms[(cat.ci != null ? cat.ci : 0) % 4]}</span>${esc(cat.name)}</div>
              <div style="font-size:12px;font-weight:700;margin-top:2px;">${cat.words.map(esc).join(' · ')}</div>
            </div>`).join('')}
          </div>
          <div class="cl-groups-grid${shakeBoard ? ' cl-shake-anim' : ''}" style="display:grid;grid-template-columns:repeat(4,1fr);gap:9px;max-width:540px;width:100%;margin:0 auto 16px;">
            ${pool.map((item) => {
              const on = selected.has(item.w);
              return `<button type="button" class="cl-group-tile${on ? ' is-selected' : ''}" data-gw="${esc(item.w)}" style="min-width:0;padding:16px 4px;border-radius:14px;border:1.5px solid ${on ? '#1B1525' : 'rgba(27,21,37,.18)'};background:${on ? '#1B1525' : 'linear-gradient(175deg,#FFFFFF,#F5EFE4)'};color:${on ? '#F7F0E4' : '#1B1525'};font-weight:800;font-size:clamp(10.5px,2.95vw,13px);cursor:pointer;word-break:normal;overflow-wrap:normal;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-shadow:${on ? '0 3px 0 #09060D,0 8px 18px rgba(27,21,37,.28)' : '0 4px 0 rgba(27,21,37,.14),0 6px 12px rgba(27,21,37,.08)'};transition:transform .12s ease;">${esc(item.w)}</button>`;
            }).join('')}
          </div>
          <div class="cl-ceramic-bar" style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;padding:8px 10px;border-radius:16px;background:rgba(27,21,37,.04);border:1px solid rgba(27,21,37,.10);max-width:540px;margin:0 auto;">
            <button type="button" class="cl-btn cl-btn-ghost" id="dgShuf" style="background:#EFE7D8;color:#1B1525;border:1px solid rgba(27,21,37,.16);">${ico(ctx, 'shuffle')} ${t('Shuffle', '打乱')}</button>
            <button type="button" class="cl-btn" id="dgClr"${selected.size === 0 ? ' disabled' : ''} style="background:#FFFFFF;color:#1B1525;border:1px solid rgba(27,21,37,.16);">${t('Deselect All', '清空选择')}</button>
            <button type="button" class="cl-btn cl-btn-primary cl-btn-3d" id="dgSub"${selected.size !== 4 || mistakes === 0 ? ' disabled' : ''}>${esc(submitLbl)}</button>
            <button type="button" class="cl-btn cl-btn-ghost" id="dgRev" style="background:#EFE7D8;color:#1B1525;border:1px solid rgba(27,21,37,.16);">${t('Reveal', '揭晓')}</button>
          </div>
          ${solved.length === 4 ? `<div style="margin-top:14px;">${victoryCardHtml(t('Daily Groups Solved!', '每日分组通关！'), `4/4 · ${fmtClock(elapsedSec)}`, groupsShareText(), 'dgCopy')}</div>` : ''}
        `;
        const railHtml = `
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Groups Found', '已解分组')}</div>
            <div class="cl-stopwatch-big" style="font-size:44px;">${solved.length}<span style="font-size:22px;opacity:.45;">/4</span></div>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Difficulty Tiers', '难度色阶')}</div>
            <div style="display:grid;gap:7px;font-size:12px;font-weight:700;">
              <div style="display:flex;align-items:center;gap:8px;"><span style="width:16px;height:16px;border-radius:4px;background:#FDE68A;display:inline-flex;align-items:center;justify-content:center;font-size:10px;color:#1B1525;"><span class="cl-cb-sym" aria-hidden="true">★</span></span><span>${t('Straightforward', '轻松')}</span></div>
              <div style="display:flex;align-items:center;gap:8px;"><span style="width:16px;height:16px;border-radius:4px;background:#BBF7D0;display:inline-flex;align-items:center;justify-content:center;font-size:10px;color:#1B1525;"><span class="cl-cb-sym" aria-hidden="true">◆</span></span><span>${t('Clever', '巧妙')}</span></div>
              <div style="display:flex;align-items:center;gap:8px;"><span style="width:16px;height:16px;border-radius:4px;background:#BFDBFE;display:inline-flex;align-items:center;justify-content:center;font-size:10px;color:#1B1525;"><span class="cl-cb-sym" aria-hidden="true">▲</span></span><span>${t('Tricky', '进阶')}</span></div>
              <div style="display:flex;align-items:center;gap:8px;"><span style="width:16px;height:16px;border-radius:4px;background:#DDD6FE;display:inline-flex;align-items:center;justify-content:center;font-size:10px;color:#1B1525;"><span class="cl-cb-sym" aria-hidden="true">●</span></span><span>${t('Devious', '烧脑')}</span></div>
            </div>
          </div>
        `;
        areaEl.innerHTML = dailyArenaHtml(mainHtml, railHtml);
        bindCurtainBtn();
        solved.forEach((s) => { s.fresh = false; });
        areaEl.querySelectorAll('[data-day]').forEach((b) => { b.onclick = () => { resetClock(); loadDay(Number(b.dataset.day)); }; });
        areaEl.querySelectorAll('[data-gw]').forEach((b) => {
          b.onclick = () => {
            armClock();
            oneAwayToast = false;
            const w = b.dataset.gw;
            if (selected.has(w)) selected.delete(w); else if (selected.size < 4) selected.add(w);
            sfx(ctx, 'tap'); haptic(ctx, 8); render();
          };
        });
        areaEl.querySelector('#dgShuf').onclick = () => { pool = ctx.shuffle(pool); sfx(ctx, 'tap'); render(); };
        areaEl.querySelector('#dgClr').onclick = () => { selected.clear(); oneAwayToast = false; sfx(ctx, 'tap'); render(); };
        areaEl.querySelector('#dgSub').onclick = submit;
        areaEl.querySelector('#dgRev').onclick = () => {
          const p = days[dayIdx];
          const doneNames = new Set(solved.map((s) => s.name));
          p.categories.forEach((cat, ci) => { if (!doneNames.has(cat.name)) solved.push({ ...cat, ci, color: catColors[ci % 4] }); });
          pool = []; selected.clear(); oneAwayToast = false;
          render();
        };
        if (solved.length === 4) bindCopyBtn('dgCopy', groupsShareText());
      }
      loadDay(initialDayIdx(days.length));
      return () => clean.dispose();
    }

    // -----------------------------------------------------------------------
    // 3. daily_stars — 6×6 Star Logic with LIVE conflict validation + Hint
    // -----------------------------------------------------------------------
    if (v === 'daily_stars') {
      const days = (ctx.decks.dailyStars && ctx.decks.dailyStars.length) ? ctx.decks.dailyStars : [];
      const regPal = ['#FDE68A', '#BFDBFE', '#BBF7D0', '#FBCFE8', '#DDD6FE', '#FED7AA'];
      const regSyms = ['★', '◆', '▲', '●', '■', '✦'];
      const crossSvg = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6L18 18M18 6L6 18" stroke="#3F3647" stroke-width="2.6" stroke-linecap="round"/></svg>';
      let dayIdx = 0, marks, mode = 'cycle', won = false, undoStack = [], lastPlacedKey = '', draggingCross = false, conflictHits = 0;

      function starsEmojiRows() {
        const sz = (days[dayIdx] && days[dayIdx].size) || 6;
        return Array.from({ length: sz }, (_, r) =>
          Array.from({ length: sz }, (__, c) => (marks[r][c] === 1 ? '⭐' : '⬜')).join('')
        );
      }
      function loadDay(i, fromRemote) {
        const len = Math.max(1, days.length);
        dayIdx = ((Number(i) || 0) % len + len) % len;
        if (!fromRemote) syncDaySelected(dayIdx);
        else { raceDayIdx = dayIdx; currentDayNum = dayIdx + 1; }
        const sz = days[dayIdx].size || 6;
        marks = Array.from({ length: sz }, () => Array(sz).fill(0));
        won = false; undoStack = []; lastPlacedKey = ''; draggingCross = false; conflictHits = 0;
        setPrintPayload(dayIdx, { variant: 'daily_stars', size: sz, regions: days[dayIdx].regions });
        render();
        reportRaceProgress({ pct: 0, stepLabel: `0/${sz}`, solved: false, mistakes: 0 }, true);
      }
      onRemoteDayChange = (di) => loadDay(di, true);

      function conflicts() {
        const p = days[dayIdx], sz = p.size || 6;
        const stars = [];
        for (let r = 0; r < sz; r++) for (let c = 0; c < sz; c++) if (marks[r][c] === 1) stars.push([r, c]);
        const bad = new Set();
        for (let i = 0; i < stars.length; i++) for (let j = i + 1; j < stars.length; j++) {
          const [r1, c1] = stars[i], [r2, c2] = stars[j];
          if (r1 === r2 || c1 === c2 || p.regions[r1][c1] === p.regions[r2][c2] || (Math.abs(r1 - r2) <= 1 && Math.abs(c1 - c2) <= 1)) {
            bad.add(`${r1}-${c1}`); bad.add(`${r2}-${c2}`);
          }
        }
        return { count: stars.length, bad };
      }

      function updateStarBoardInPlace(newStarKey) {
        const p = days[dayIdx], sz = p.size || 6;
        const cf = conflicts();
        const prevBad = areaEl.querySelectorAll('.cl-star-cell.is-conflict').length;
        const rowsOk = new Set(), colsOk = new Set(), regsOk = new Set();
        for (let r = 0; r < sz; r++) for (let c = 0; c < sz; c++) {
          const k = `${r}-${c}`;
          const m = marks[r][c];
          const isBad = cf.bad.has(k);
          if (m === 1 && !isBad) { rowsOk.add(r); colsOk.add(c); regsOk.add(p.regions[r][c]); }
          const cell = areaEl.querySelector(`.cl-star-cell[data-sr="${r}"][data-sc="${c}"]`);
          if (!cell) continue;
          cell.classList.toggle('is-conflict', isBad);
          cell.style.background = isBad ? '#FEE2E2' : regPal[p.regions[r][c] % 6];
          cell.style.outline = isBad ? '2.5px solid #DC2626' : '';
          cell.style.outlineOffset = isBad ? '-3px' : '';
          cell.style.color = isBad ? '#B91C1C' : '#1B1525';
          const want = m === 1 ? '1' : (m === 2 ? '2' : '0');
          if (cell.dataset.mv !== want) {
            cell.dataset.mv = want;
            const regBadge = `<span class="cl-cb-sym" aria-hidden="true" style="position:absolute;top:2px;left:3px;font-size:10px;line-height:1;pointer-events:none;">${regSyms[p.regions[r][c] % 6]}</span>`;
            cell.innerHTML = regBadge + (m === 1 ? `<span class="${k === newStarKey ? 'cl-star-pop' : 'cl-star-placed'}" aria-label="${t('Star', '星')}">${goldStarSvg(ctx)}</span>` : (m === 2 ? crossSvg : ''));
          }
        }
        const statusEl = areaEl.querySelector('#dsStatus');
        if (statusEl) {
          statusEl.textContent = cf.bad.size
            ? t('Red stars conflict — same row, column, region, or touching.', '红色星星冲突（同行/列/色块或相邻）。')
            : t('Place 1 star in every row, column & region — never touching.', '每行/列/色块各放 1 颗星，八方向不可相邻。');
          statusEl.style.background = cf.bad.size ? '#FEE2E2' : '';
          statusEl.style.color = cf.bad.size ? '#7F1D1D' : '';
        }
        const chk = areaEl.querySelectorAll('.cl-check-row');
        if (chk.length >= 4) {
          chk[0].className = `cl-check-row${rowsOk.size === sz ? ' is-ok' : ''}`; chk[0].lastElementChild.textContent = `${rowsOk.size}/${sz}`;
          chk[1].className = `cl-check-row${colsOk.size === sz ? ' is-ok' : ''}`; chk[1].lastElementChild.textContent = `${colsOk.size}/${sz}`;
          chk[2].className = `cl-check-row${regsOk.size === sz ? ' is-ok' : ''}`; chk[2].lastElementChild.textContent = `${regsOk.size}/${sz}`;
          chk[3].className = `cl-check-row${cf.bad.size ? ' is-bad' : cf.count > 0 ? ' is-ok' : ''}`; chk[3].lastElementChild.textContent = cf.bad.size ? '!' : '✓';
        }
        const undoBtn = areaEl.querySelector('#dsUndo');
        if (undoBtn) undoBtn.disabled = undoStack.length === 0;
        if (cf.bad.size > prevBad) {
          conflictHits++;
          sfx(ctx, 'wrong', 'error');
          atmoShake(ctx, 3, 140);
          hostQuip(ctx, 'roast', 'Whoa — those stars are elbow-to-elbow!', '哎呀，这两颗星挨得太近啦！');
        }
        const validStars = Math.min(rowsOk.size, colsOk.size, regsOk.size);
        if (!won && cf.count === sz && cf.bad.size === 0) {
          won = true;
          award(ctx, 0, 5); burst(ctx, areaEl);
          const gridRows = starsEmojiRows();
          const sh = `CouchLobby Daily Stars #${dayIdx + 1} ⭐ ${fmtClock(elapsedSec)}`;
          const hl = t('Zero-Conflict Star Solve!', '零冲突星阵通关！');
          markSolved('daily-stars', dayIdx + 1, sh, undefined, { headline: hl, dailyGrid: gridRows, mistakes: conflictHits, guesses: undoStack.length });
          reportRaceProgress({ pct: 100, stepLabel: `${sz}/${sz}`, solved: true, mistakes: conflictHits }, true);
          render();
          clean.setTimeout(() => openDailyVictory({
            headline: hl,
            dailyGrid: gridRows,
            emojiGrid: gridRows.join('\n'),
            shareText: sh,
            mistakes: conflictHits,
            guesses: undoStack.length,
          }), 750);
        } else {
          reportRaceProgress({ pct: Math.min(95, Math.round((validStars / sz) * 100)), stepLabel: `${validStars}/${sz}`, solved: false, mistakes: conflictHits }, false);
        }
      }

      function applyStarMark(r, c, nextVal) {
        if (won || marks[r][c] === nextVal) return;
        armClock();
        undoStack.push([r, c, marks[r][c]]);
        if (undoStack.length > 80) undoStack.shift();
        marks[r][c] = nextVal;
        lastPlacedKey = nextVal === 1 ? `${r}-${c}` : '';
        sfx(ctx, 'tap'); haptic(ctx, 8);
        updateStarBoardInPlace(lastPlacedKey);
      }
      clean.on(window, 'pointerup', () => { draggingCross = false; });

      function render() {
        const p = days[dayIdx], sz = p.size || 6;
        const cf = conflicts();
        const totalDays = Math.min(days.length, 10);
        const solvedDays = solvedSetFor(slugKey);
        const pb = getPersonalBest(slugKey);
        const underPar = pb != null && pb <= parSec;
        const rowsOk = new Set(), colsOk = new Set(), regsOk = new Set();
        for (let r = 0; r < sz; r++) for (let c = 0; c < sz; c++) {
          if (marks[r][c] === 1 && !cf.bad.has(`${r}-${c}`)) { rowsOk.add(r); colsOk.add(c); regsOk.add(p.regions[r][c]); }
        }
        const solvedHeading = vCopy(ctx, 'announcer.E09.solvedTitle', 'First-Edition Solve · {time}', '初版速通 · {time}', { time: fmtClock(elapsedSec) });
        const starsShare = `CouchLobby Daily Stars #${dayIdx + 1} ⭐ ${fmtClock(elapsedSec)}\n${sz}×${sz} · 0 conflicts`;
        const mainHtml = `
          <div class="cl-mobile-day-strip" style="justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px;max-width:100%;">
            ${daySelectorHtml(days.length, dayIdx)}
          </div>
          <div class="cl-status-banner" id="dsStatus" style="max-width:460px;margin:0 auto 12px;${won ? 'background:#DCFCE7;color:#14532D;font-weight:800;' : cf.bad.size ? 'background:#FEE2E2;color:#7F1D1D;font-weight:800;' : ''}">
            ${won ? esc(solvedHeading) : cf.bad.size ? t('Red stars conflict — same row, column, region, or touching.', '红色星星冲突（同行/列/色块或相邻）。') : t('Place 1 star in every row, column & region — never touching.', '每行/列/色块各放 1 颗星，八方向不可相邻。')}
          </div>
          <div class="cl-star-board" style="display:grid;grid-template-columns:repeat(${sz},auto);gap:0;width:fit-content;margin:0 auto 14px;padding:0;background:#1B1525;border:3.5px solid #1B1525;border-radius:16px;overflow:hidden;box-shadow:0 20px 40px -12px rgba(27,21,37,.32);touch-action:none;user-select:none;">
            ${p.regions.flatMap((row, r) => row.map((rg, c) => {
              const m = marks[r][c];
              const isBad = cf.bad.has(`${r}-${c}`);
              const bTop = r === 0 || p.regions[r - 1][c] !== rg;
              const bRight = c === sz - 1 || p.regions[r][c + 1] !== rg;
              const bBottom = r === sz - 1 || p.regions[r + 1][c] !== rg;
              const bLeft = c === 0 || p.regions[r][c - 1] !== rg;
              const bCls = ['cl-star-cell-hero', 'cl-enamel-cell', isBad ? 'is-conflict' : '', bTop ? 'b-top' : '', bRight ? 'b-right' : '', bBottom ? 'b-bottom' : '', bLeft ? 'b-left' : ''].filter(Boolean).join(' ');
              const bStyle = [
                `border-top:${bTop ? '3px solid #1B1525' : '1px solid rgba(27,21,37,.16)'}`,
                `border-right:${bRight ? '3px solid #1B1525' : '1px solid rgba(27,21,37,.16)'}`,
                `border-bottom:${bBottom ? '3px solid #1B1525' : '1px solid rgba(27,21,37,.16)'}`,
                `border-left:${bLeft ? '3px solid #1B1525' : '1px solid rgba(27,21,37,.16)'}`,
              ].join(';');
              const regBadge = `<span class="cl-cb-sym" aria-hidden="true" style="position:absolute;top:2px;left:3px;font-size:10px;line-height:1;pointer-events:none;">${regSyms[rg % 6]}</span>`;
              return `<button type="button" class="cl-star-cell ${bCls}" data-sr="${r}" data-sc="${c}" data-mv="${m}" style="position:relative;display:inline-flex;align-items:center;justify-content:center;border-radius:0;${bStyle};${isBad ? 'outline:2.5px solid #DC2626;outline-offset:-3px;' : ''}background:${isBad ? '#FEE2E2' : regPal[rg % 6]};color:${isBad ? '#B91C1C' : '#1B1525'};font-weight:900;cursor:pointer;padding:0;box-sizing:border-box;">${regBadge}${m === 1 ? `<span class="${`${r}-${c}` === lastPlacedKey ? 'cl-star-pop' : 'cl-star-placed'}" aria-label="${t('Star', '星')}">${goldStarSvg(ctx)}</span>` : m === 2 ? crossSvg : ''}</button>`;
            })).join('')}
          </div>
          <div class="cl-star-tools" style="display:flex;justify-content:center;gap:6px;flex-wrap:nowrap;">
            <button type="button" class="cl-chip is-active" id="dsCycle" style="min-height:36px;padding:0 10px;font-size:12px;">${mode === 'cycle' ? '★/× ' + t('Cycle', '循环') : mode === 'star' ? '★ ' + t('Star', '放星') : '× ' + t('Mark', '标记')}</button>
            <button type="button" class="cl-btn cl-btn-sm" id="dsUndo"${undoStack.length ? '' : ' disabled'} style="background:#EFE7D8;color:#1B1525;border:1px solid rgba(27,21,37,.18);padding:0 10px;">${ico(ctx, 'undo')} ${t('Undo', '撤销')}</button>
            <button type="button" class="cl-btn cl-btn-sm" id="dsHint" style="padding:0 10px;">${t('Hint', '提示')}</button>
            <button type="button" class="cl-btn cl-btn-sm" id="dsClr" style="background:#EFE7D8;color:#1B1525;border:1px solid rgba(27,21,37,.18);padding:0 10px;">${t('Clear', '清空')}</button>
          </div>
        `;
        const railHtml = `
          <div class="cl-rail-block cl-chronicle-par-badge" style="display:grid;gap:8px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
              <div>
                <div class="cl-rail-title" style="margin-bottom:4px;">${t('Stopwatch', '计时')}</div>
                <div class="cl-stopwatch-big cl-daily-timer">${fmtClock(elapsedSec)}</div>
              </div>
              <div style="text-align:right;">
                <div class="cl-rail-title" style="margin-bottom:4px;">${t('Solved', '已完成')}</div>
                <div style="font-size:24px;font-weight:900;color:#15803D;">${solvedDays.size}<span style="font-size:14px;opacity:.6;">/${totalDays}</span></div>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;padding-top:6px;border-top:1px dashed rgba(27,21,37,.16);">
              <div style="padding:5px 8px;border-radius:8px;background:rgba(27,21,37,.04);">
                <div style="font-size:10px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;opacity:.68;">${esc(vCopy(ctx, 'v13.daily.parTime', 'Par Time', '标准用时'))}</div>
                <div style="font-size:14px;font-weight:900;font-variant-numeric:tabular-nums;">${fmtClock(parSec)}</div>
              </div>
              <div style="padding:5px 8px;border-radius:8px;background:${underPar ? 'rgba(22,101,52,.09)' : 'rgba(27,21,37,.04)'};">
                <div style="font-size:10px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;opacity:.68;">${esc(vCopy(ctx, 'v13.daily.personalBest', 'Personal Best', '个人最佳'))}</div>
                <div style="font-size:14px;font-weight:900;font-variant-numeric:tabular-nums;color:${underPar ? '#15803D' : '#1B1525'};">${pb != null ? fmtClock(pb) : '—'}${underPar ? ' ★' : ''}</div>
              </div>
            </div>
          </div>
          ${won
            ? victoryCardHtml(solvedHeading, `${sz}×${sz} · Day #${dayIdx + 1}`, starsShare, 'dsCopy')
            : `<div class="cl-rail-block">
                <div class="cl-rail-title">${t('Progress Checklist', '实时进度校验')}</div>
                <div style="display:grid;gap:7px;">
                  <div class="cl-check-row${rowsOk.size === sz ? ' is-ok' : ''}"><span>${t('Rows Filled', '每行一颗星')}</span><span>${rowsOk.size}/${sz}</span></div>
                  <div class="cl-check-row${colsOk.size === sz ? ' is-ok' : ''}"><span>${t('Columns Filled', '每列一颗星')}</span><span>${colsOk.size}/${sz}</span></div>
                  <div class="cl-check-row${regsOk.size === sz ? ' is-ok' : ''}"><span>${t('Regions Filled', '每色块一颗星')}</span><span>${regsOk.size}/${sz}</span></div>
                  <div class="cl-check-row${cf.bad.size ? ' is-bad' : cf.count > 0 ? ' is-ok' : ''}"><span>${t('No Touching', '八方向无相邻')}</span><span>${cf.bad.size ? '!' : '✓'}</span></div>
                </div>
              </div>`}
          <div class="cl-rail-block cl-desktop-cal-card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
              <div class="cl-rail-title" style="margin:0;">${t('Puzzle Archive', '期数日历')}</div>
              <span style="font-size:12px;font-weight:800;opacity:.75;">${t('Day', '第')} ${dayIdx + 1}/${totalDays}</span>
            </div>
            <div class="cl-day-cal">
              ${Array.from({ length: totalDays }, (_, i) => {
                const isSol = solvedDays.has(i + 1);
                return `<button type="button" class="cl-chip${i === dayIdx ? ' is-active' : ''}${isSol ? ' is-solved cl-day-chip-solved' : ''}" data-day="${i}" aria-label="${t('Day', '第')} ${i + 1}"${isLiveCtrl ? ' disabled' : ''}>${i + 1}</button>`;
              }).join('')}
            </div>
          </div>
        `;
        areaEl.innerHTML = dailyArenaHtml(mainHtml, railHtml);
        bindCurtainBtn();
        areaEl.querySelectorAll('[data-day]').forEach((b) => { b.onclick = () => { if (!isLiveCtrl) { resetClock(); loadDay(Number(b.dataset.day)); } }; });
        if (won) bindCopyBtn('dsCopy', starsShare);
        areaEl.querySelector('#dsCycle').onclick = () => {
          mode = mode === 'cycle' ? 'star' : (mode === 'star' ? 'cross' : 'cycle');
          const btn = areaEl.querySelector('#dsCycle');
          if (btn) btn.textContent = mode === 'cycle' ? '★/× ' + t('Cycle', '循环') : mode === 'star' ? '★ ' + t('Star', '放星') : '× ' + t('Mark', '标记');
          sfx(ctx, 'tap');
        };
        areaEl.querySelector('#dsUndo').onclick = () => {
          if (!undoStack.length || won) return;
          const [ur, uc, prev] = undoStack.pop();
          marks[ur][uc] = prev;
          lastPlacedKey = '';
          sfx(ctx, 'tap');
          updateStarBoardInPlace('');
        };
        areaEl.querySelector('#dsClr').onclick = () => loadDay(dayIdx, isLiveCtrl);
        areaEl.querySelector('#dsHint').onclick = () => {
          const sol = p.solution || [];
          const missing = sol.find(([r, c]) => marks[r][c] !== 1);
          if (missing) applyStarMark(missing[0], missing[1], 1);
        };
        areaEl.querySelectorAll('.cl-star-cell').forEach((b) => {
          const r = Number(b.dataset.sr), c = Number(b.dataset.sc);
          b.onclick = () => {
            const nextVal = mode === 'star' ? (marks[r][c] === 1 ? 0 : 1) : mode === 'cross' ? (marks[r][c] === 2 ? 0 : 2) : (marks[r][c] === 0 ? 2 : marks[r][c] === 2 ? 1 : 0);
            applyStarMark(r, c, nextVal);
          };
          b.oncontextmenu = (e) => { e.preventDefault(); applyStarMark(r, c, marks[r][c] === 2 ? 0 : 2); };
          b.onpointerdown = (e) => { if (mode === 'cross' && e.button === 0) draggingCross = true; };
          b.onpointerenter = () => { if (draggingCross && marks[r][c] === 0) applyStarMark(r, c, 2); };
        });
      }
      loadDay(initialDayIdx(days.length));
      return () => clean.dispose();
    }

    // -----------------------------------------------------------------------
    // 4. daily_path — 5×5 Hamiltonian Path Step-Builder with SVG Overlay
    // -----------------------------------------------------------------------
    if (v === 'daily_path') {
      const days = (ctx.decks.dailyPath && ctx.decks.dailyPath.length) ? ctx.decks.dailyPath : [];
      let dayIdx = 0, path = [], msg = '', won = false, mistakes = 0;

      function pathEmojiRows(p) {
        const sz = (p && p.size) || 5;
        const clueSet = new Set((p && p.clues || []).map((cl) => `${cl.r}-${cl.c}`));
        const inSet = new Set(path.map(([r, c]) => `${r}-${c}`));
        return Array.from({ length: sz }, (_, r) =>
          Array.from({ length: sz }, (__, c) => (clueSet.has(`${r}-${c}`) ? '🟢' : inSet.has(`${r}-${c}`) ? '🟩' : '⬜')).join('')
        );
      }
      function loadDay(i, fromRemote) {
        const len = Math.max(1, days.length);
        dayIdx = ((Number(i) || 0) % len + len) % len;
        if (!fromRemote) syncDaySelected(dayIdx);
        else { raceDayIdx = dayIdx; currentDayNum = dayIdx + 1; }
        const start = days[dayIdx].clues.find((c) => c.number === 1) || { r: 0, c: 0 };
        path = [[start.r, start.c]];
        won = false; mistakes = 0;
        msg = t('Tap adjacent cells to visit all 25 tiles hitting numbered clues in order!', '从 1 出发点击相邻格走满 25 格并按序经过数字！');
        setPrintPayload(dayIdx, { variant: 'daily_path', size: days[dayIdx].size || 5, clues: days[dayIdx].clues || [] });
        render();
        const total = (days[dayIdx].size || 5) ** 2;
        reportRaceProgress({ pct: Math.round((1 / total) * 100), stepLabel: `1/${total}`, solved: false, mistakes: 0 }, true);
      }
      onRemoteDayChange = (di) => loadDay(di, true);

      function render() {
        const p = days[dayIdx], sz = p.size || 5;
        const clueMap = {};
        p.clues.forEach((cl) => { clueMap[`${cl.r}-${cl.c}`] = cl.number; });
        const inPath = new Map(path.map(([r, c], idx) => [`${r}-${c}`, idx]));
        const total = sz * sz;
        const cellSz = 56, gap = 4, pad = 6;
        const W = pad * 2 + sz * cellSz + (sz - 1) * gap;
        const center = (r, c) => [pad + c * (cellSz + gap) + cellSz / 2, pad + r * (cellSz + gap) + cellSz / 2];
        const linePts = path.map(([r, c]) => center(r, c).join(',')).join(' ');
        const pathShare = `CouchLobby Daily Path #${dayIdx + 1} · ${total}/${total} · ${fmtClock(elapsedSec)}`;
        const mainHtml = `
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
            ${daySelectorHtml(days.length, dayIdx)}
          </div>
          <div class="cl-status-banner" style="margin-bottom:14px;${won ? 'background:#DCFCE7;color:#14532D;border-color:#86EFAC;' : ''}">${esc(msg)}</div>
          <div style="position:relative;width:min(100%, 352px);aspect-ratio:1/1;margin:0 auto 16px;">
            <div class="cl-path-grid" style="display:grid;grid-template-columns:repeat(${sz},minmax(0,1fr));grid-template-rows:repeat(${sz},minmax(0,1fr));gap:${gap}px;padding:${pad}px;background:#1B1525;border-radius:16px;width:100%;height:100%;box-sizing:border-box;overflow:hidden;box-shadow:0 18px 34px -14px rgba(27,21,37,0.34);">
              ${Array.from({ length: sz }, (_, r) => Array.from({ length: sz }, (_, c) => {
                const k = `${r}-${c}`;
                const pi = inPath.get(k);
                const cl = clueMap[k];
                const isLast = pi === path.length - 1;
                return `<button type="button" data-pr="${r}" data-pc="${c}" style="min-width:0;min-height:0;width:100%;height:100%;box-sizing:border-box;border-radius:10px;border:2px solid ${isLast ? '#D97706' : 'transparent'};background:${pi != null ? '#CCFBF1' : '#FFFDF8'};color:#1B1525;font-size:18px;font-weight:900;cursor:pointer;position:relative;z-index:1;padding:0;display:flex;align-items:center;justify-content:center;">${cl != null ? `<span style="display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:50%;background:${pi != null ? '#147052' : '#1B1525'};color:#FFFDF8;position:relative;z-index:3;">${cl}</span>` : (pi != null ? `<span style="font-size:10px;opacity:.65;position:relative;z-index:3;">${pi + 1}</span>` : '')}</button>`;
              }).join('')).join('')}
            </div>
            <svg viewBox="0 0 ${W} ${W}" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;">
              ${path.length > 1 ? `<polyline points="${linePts}" fill="none" stroke="#147052" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" opacity="0.45"/>` : ''}
            </svg>
          </div>
          <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
            <button type="button" class="cl-btn cl-btn-sm" id="dpUndo" style="background:#EFE7D8;color:#1B1525;border:1px solid rgba(27,21,37,.18);">${ico(ctx, 'undo')} ${t('Undo', '撤销')}</button>
            <button type="button" class="cl-btn cl-btn-sm" id="dpHint" style="background:#EFE7D8;color:#1B1525;border:1px solid rgba(27,21,37,.18);">${t('Hint', '提示一步')}</button>
            <button type="button" class="cl-btn cl-btn-sm cl-btn-accent" id="dpReset">${t('Reset', '重置')}</button>
          </div>
          ${won ? `<div style="margin-top:14px;">${victoryCardHtml(t('Daily Path Solved!', '每日连线通关！'), `${total}/${total} · ${fmtClock(elapsedSec)}`, pathShare, 'dpCopy')}</div>` : ''}
        `;
        const railHtml = `
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Cells Visited', '已走格数')}</div>
            <div class="cl-stopwatch-big" style="font-size:44px;color:${won ? '#147052' : '#1B1525'};">${path.length}<span style="font-size:22px;opacity:.42;">/${total}</span></div>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Path Rules', '路径规则')}</div>
            <div style="font-size:12.5px;line-height:1.5;opacity:.78;">${t('Connect adjacent cells up/down/left/right to visit all 25 tiles while hitting numbered checkpoints in ascending order.', '上下左右相邻连接填满全部 25 格，并按数字从小到大依次经过节点。')}</div>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Edition', '今日刊号')}</div>
            <div style="font-size:13.5px;font-weight:800;">Daily Path · #${dayIdx + 1} / ${days.length}</div>
          </div>
        `;
        areaEl.innerHTML = dailyArenaHtml(mainHtml, railHtml);
        bindCurtainBtn();
        if (won) bindCopyBtn('dpCopy', pathShare);
        areaEl.querySelectorAll('[data-day]').forEach((b) => { b.onclick = () => { resetClock(); loadDay(Number(b.dataset.day)); }; });
        areaEl.querySelector('#dpUndo').onclick = () => {
          if (path.length > 1) {
            path.pop(); won = false;
            reportRaceProgress({ pct: Math.round((path.length / total) * 100), stepLabel: `${path.length}/${total}`, solved: false, mistakes }, false);
            render();
          }
        };
        areaEl.querySelector('#dpReset').onclick = () => loadDay(dayIdx, isLiveCtrl);
        areaEl.querySelector('#dpHint').onclick = () => {
          armClock();
          const sol = p.solution || [];
          if (path.length < sol.length) {
            const nxt = sol[path.length];
            const already = path.findIndex(([r, c]) => r === nxt[0] && c === nxt[1]);
            if (already < 0) {
              const last = path[path.length - 1];
              if (Math.abs(last[0] - nxt[0]) + Math.abs(last[1] - nxt[1]) === 1) {
                path.push(nxt); sfx(ctx, 'tap');
                if (path.length === total) {
                  won = true;
                  const gridRows = pathEmojiRows(p);
                  const sh = `CouchLobby Daily Path #${dayIdx + 1} · ${total}/${total} · ${fmtClock(elapsedSec)}`;
                  const hl = t('Full 25/25 Ink Line!', '25/25 一笔连通达成！');
                  markSolved('daily-path', dayIdx + 1, sh, undefined, { headline: hl, dailyGrid: gridRows, mistakes, guesses: path.length });
                  reportRaceProgress({ pct: 100, stepLabel: `${total}/${total}`, solved: true, mistakes }, true);
                  msg = t('Path complete! Well done!', '路径完成！');
                  burst(ctx, areaEl);
                  clean.setTimeout(() => openDailyVictory({ headline: hl, dailyGrid: gridRows, emojiGrid: gridRows.join('\n'), shareText: sh, mistakes, guesses: path.length }), 700);
                } else {
                  reportRaceProgress({ pct: Math.round((path.length / total) * 100), stepLabel: `${path.length}/${total}`, solved: false, mistakes }, false);
                }
              } else {
                path = sol.slice(0, path.length + 1);
                msg = t('Aligned onto hint path!', '已对齐提示路径！');
                reportRaceProgress({ pct: Math.round((path.length / total) * 100), stepLabel: `${path.length}/${total}`, solved: false, mistakes }, false);
              }
              render();
            }
          }
        };
        let pathDragging = false;
        const stepTo = (r, c, silent) => {
          if (won) return;
          armClock();
          const existing = path.findIndex(([pr, pc]) => pr === r && pc === c);
          if (existing >= 0) {
            if (existing < path.length - 1) {
              path = path.slice(0, existing + 1);
              reportRaceProgress({ pct: Math.round((path.length / total) * 100), stepLabel: `${path.length}/${total}`, solved: false, mistakes }, false);
              render();
            }
            return;
          }
          const [lr, lc] = path[path.length - 1];
          if (Math.abs(lr - r) + Math.abs(lc - c) !== 1) {
            if (!silent) { mistakes++; msg = t('Move orthogonally (up/down/left/right)!', '只能上下左右相邻移动！'); sfx(ctx, 'error'); render(); }
            return;
          }
          const hitClue = clueMap[`${r}-${c}`];
          if (hitClue != null) {
            const visitedMax = path.reduce((mx, [pr, pc]) => Math.max(mx, clueMap[`${pr}-${pc}`] || 0), 0);
            if (hitClue !== visitedMax + 1) {
              if (!silent) { mistakes++; msg = t(`Reach clue ${visitedMax + 1} before ${hitClue}!`, `请先经过数字 ${visitedMax + 1}！`); sfx(ctx, 'error'); render(); }
              return;
            }
          }
          path.push([r, c]); sfx(ctx, 'tap'); haptic(ctx, 8);
          if (path.length === total) {
            won = true; pathDragging = false; award(ctx, 0, 5); burst(ctx, areaEl); sfx(ctx, 'fanfare', 'win');
            const gridRows = pathEmojiRows(p);
            const sh = `CouchLobby Daily Path #${dayIdx + 1} · ${total}/${total} · ${fmtClock(elapsedSec)}`;
            const hl = t('Full 25/25 Ink Line!', '25/25 一笔连通达成！');
            markSolved('daily-path', dayIdx + 1, sh, undefined, { headline: hl, dailyGrid: gridRows, mistakes, guesses: path.length });
            reportRaceProgress({ pct: 100, stepLabel: `${total}/${total}`, solved: true, mistakes }, true);
            msg = t('Complete 25/25 path! Brilliant!', '25/25 全格路径达成！');
            clean.setTimeout(() => openDailyVictory({ headline: hl, dailyGrid: gridRows, emojiGrid: gridRows.join('\n'), shareText: sh, mistakes, guesses: path.length }), 700);
          } else {
            msg = '';
            reportRaceProgress({ pct: Math.round((path.length / total) * 100), stepLabel: `${path.length}/${total}`, solved: false, mistakes }, false);
          }
          render();
        };
        const pathGrid = areaEl.querySelector('.cl-path-grid');
        if (pathGrid) {
          pathGrid.style.touchAction = 'none';
          pathGrid.onpointermove = (e) => {
            if (!pathDragging || won || typeof document.elementFromPoint !== 'function') return;
            const hit = document.elementFromPoint(e.clientX, e.clientY);
            const btn = hit && hit.closest ? hit.closest('[data-pr]') : null;
            if (btn) stepTo(Number(btn.dataset.pr), Number(btn.dataset.pc), true);
          };
          pathGrid.onpointerup = () => { pathDragging = false; };
        }
        areaEl.querySelectorAll('[data-pr]').forEach((b) => {
          b.onpointerdown = () => { pathDragging = true; };
          b.onclick = () => stepTo(Number(b.dataset.pr), Number(b.dataset.pc), false);
        });
      }
      loadDay(initialDayIdx(days.length));
      return () => clean.dispose();
    }

    // -----------------------------------------------------------------------
    // 5. daily_target — 6-Number Exact Expression Calculator
    // -----------------------------------------------------------------------
    if (v === 'daily_target') {
      const days = (ctx.decks.dailyTarget && ctx.decks.dailyTarget.length) ? ctx.decks.dailyTarget : [];
      let dayIdx = 0, used = [], expr = '', msg = '', showSol = false, won = false, tries = 0;

      function targetEmojiRows() {
        const tileRow = used.map((u) => (u ? '🟨' : '⬜')).join('');
        return ['🎯' + (won ? '🟩🟩🟩🟩' : '🟨🟨⬜⬜'), tileRow];
      }
      function loadDay(i, fromRemote) {
        const len = Math.max(1, days.length);
        dayIdx = ((Number(i) || 0) % len + len) % len;
        if (!fromRemote) syncDaySelected(dayIdx);
        else { raceDayIdx = dayIdx; currentDayNum = dayIdx + 1; }
        used = (days[dayIdx].numbers || []).map(() => false);
        expr = ''; showSol = false; won = false; tries = 0;
        msg = t('Use each number at most once with + − × ÷ to hit the exact target!', '每个数字最多用一次，通过四则运算命中目标数！');
        setPrintPayload(dayIdx, { variant: 'daily_target', target: days[dayIdx].target, numbers: (days[dayIdx].numbers || []).slice() });
        render();
        reportRaceProgress({ pct: 0, stepLabel: '0/6', solved: false, mistakes: 0 }, true);
      }
      onRemoteDayChange = (di) => loadDay(di, true);

      function render() {
        const p = days[dayIdx];
        const r = safeEvalExpr(expr);
        const usedCnt = used.filter(Boolean).length;
        const targetShare = `CouchLobby Daily Target #${dayIdx + 1} · ${p.target} = ${expr} · ${fmtClock(elapsedSec)}`;
        const mainHtml = `
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
            ${daySelectorHtml(days.length, dayIdx)}
          </div>
          <div class="cl-prompt-card" style="text-align:center;margin-bottom:18px;padding:26px 22px;width:100%;background:radial-gradient(ellipse at 50% 0%,rgba(212,164,66,.16),transparent 65%),#FFFFFF;border:1.5px solid rgba(27,21,37,.14);">
            <div style="font-size:11px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;opacity:.65;">${t('Current Expression', '当前算式')}</div>
            <div style="font-family:var(--font-display,Georgia,serif);font-size:32px;font-weight:800;min-height:42px;margin:8px 0 4px;color:#1B1525;">${esc(expr || '—')}</div>
            <div style="font-size:15px;font-weight:800;color:#147052;min-height:22px;">${r.ok ? `= ${Number.isInteger(r.value) ? r.value : r.value.toFixed(2)}` : ''}</div>
          </div>
          <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;margin-bottom:14px;">
            ${p.numbers.map((n, i) => `<button type="button" class="cl-btn cl-btn-lg" data-tn="${i}"${used[i] ? ' disabled' : ''} style="min-width:68px;height:64px;font-family:var(--font-display,Georgia,serif);font-size:24px;font-weight:800;border-radius:14px;background:${used[i] ? '#E7DFD2' : 'linear-gradient(170deg,#FFFDF7,#EFE7D8)'};color:${used[i] ? '#8B7F71' : '#1B1525'};border:1.5px solid rgba(27,21,37,.18);box-shadow:${used[i] ? 'none' : '0 4px 0 rgba(27,21,37,.12)'};">${n}</button>`).join('')}
          </div>
          <div class="cl-calc-pad" style="display:flex;justify-content:center;gap:7px;flex-wrap:wrap;margin-bottom:16px;">
            ${['+', '-', '*', '/', '(', ')'].map((op) => `<button type="button" class="cl-btn" data-top="${op}" style="min-width:46px;font-weight:900;background:#1B1525;color:#F8D67D;border:0;">${op === '*' ? '×' : op === '/' ? '÷' : op}</button>`).join('')}
            <button type="button" class="cl-btn cl-btn-ghost" id="dtBack" style="background:#EFE7D8;color:#1B1525;border:1px solid rgba(27,21,37,.18);">⌫</button>
            <button type="button" class="cl-btn cl-btn-ghost" id="dtClr" style="background:#EFE7D8;color:#1B1525;border:1px solid rgba(27,21,37,.18);">${t('Clear', '清空')}</button>
          </div>
          <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;margin-bottom:14px;">
            <button type="button" class="cl-btn cl-btn-primary" id="dtChk" style="min-width:140px;">${t('Check', '提交')}</button>
            <button type="button" class="cl-btn" id="dtSol" style="background:#EFE7D8;color:#1B1525;border:1px solid rgba(27,21,37,.18);">${t('Show Solution', '查看解法')}</button>
          </div>
          <div class="cl-status-banner">${esc(showSol ? `${t('Sample solution', '参考解法')}: ${p.sampleSolution}` : msg)}</div>
          ${won ? `<div style="margin-top:14px;">${victoryCardHtml(t('Exact Target Hit!', '精准命中目标！'), `${p.target} · ${fmtClock(elapsedSec)}`, targetShare, 'dtCopy')}</div>` : ''}
        `;
        const railHtml = `
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Target Number', '目标数字')}</div>
            <div class="cl-stopwatch-big" style="font-size:48px;color:#147052;">${p.target}</div>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Rules', '演算规则')}</div>
            <div style="font-size:12.5px;line-height:1.5;opacity:.78;">${t('Use each dealt tile at most once with + − × ÷ and parentheses to hit the exact target.', '每个数字牌最多用一次，通过加减乘除和括号精确算出目标数字。')}</div>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Edition', '今日刊号')}</div>
            <div style="font-size:13.5px;font-weight:800;">Daily Target · #${dayIdx + 1} / ${days.length}</div>
          </div>
        `;
        areaEl.innerHTML = dailyArenaHtml(mainHtml, railHtml);
        bindCurtainBtn();
        if (won) bindCopyBtn('dtCopy', targetShare);
        areaEl.querySelectorAll('[data-day]').forEach((b) => { b.onclick = () => { resetClock(); loadDay(Number(b.dataset.day)); }; });
        areaEl.querySelectorAll('[data-tn]').forEach((b) => {
          b.onclick = () => {
            if (/\d$/.test(expr)) { msg = t('Pick an operator (+ − × ÷) between numbers.', '两个数字之间请先选运算符。'); sfx(ctx, 'error'); render(); return; }
            armClock();
            const i = Number(b.dataset.tn); used[i] = true; expr += String(p.numbers[i]); msg = '';
            sfx(ctx, 'tap'); haptic(ctx, 8);
            const uNow = used.filter(Boolean).length;
            reportRaceProgress({ pct: Math.min(80, Math.round((uNow / Math.max(1, p.numbers.length)) * 80)), stepLabel: `${uNow}/${p.numbers.length}`, solved: false, mistakes: tries }, false);
            render();
          };
        });
        areaEl.querySelectorAll('[data-top]').forEach((b) => {
          b.onclick = () => { armClock(); expr += b.dataset.top; sfx(ctx, 'tap'); haptic(ctx, 8); render(); };
        });
        areaEl.querySelector('#dtBack').onclick = () => {
          if (!expr) return;
          const m = expr.match(/(\d+)$/);
          if (m) {
            const num = m[1];
            const ui = p.numbers.findIndex((n, i) => used[i] && String(n) === num);
            if (ui >= 0) used[ui] = false;
            expr = expr.slice(0, -num.length);
          } else { expr = expr.slice(0, -1); }
          sfx(ctx, 'tap'); render();
        };
        areaEl.querySelector('#dtClr').onclick = () => { used = p.numbers.map(() => false); expr = ''; showSol = false; render(); };
        areaEl.querySelector('#dtSol').onclick = () => { showSol = true; render(); };
        areaEl.querySelector('#dtChk').onclick = () => {
          if (won) return;
          const ev = safeEvalExpr(expr);
          if (ev.ok && Math.abs(ev.value - p.target) < 1e-6) {
            won = true;
            award(ctx, 0, 5); burst(ctx, areaEl); sfx(ctx, 'fanfare', 'win');
            const gridRows = targetEmojiRows();
            const sh = `CouchLobby Daily Target #${dayIdx + 1} · ${p.target} = ${expr} · ${fmtClock(elapsedSec)}`;
            const hl = t(`Exact Hit: ${p.target}!`, `精准命中 ${p.target}！`);
            markSolved('daily-target', dayIdx + 1, sh, undefined, { headline: hl, dailyGrid: gridRows, mistakes: tries, guesses: tries + 1 });
            reportRaceProgress({ pct: 100, stepLabel: `${usedCnt}/${p.numbers.length}`, solved: true, mistakes: tries }, true);
            msg = t(`EXACT HIT! ${p.target}! +5 pts`, `精准命中 ${p.target}！+5 分！`);
            clean.setTimeout(() => openDailyVictory({ headline: hl, dailyGrid: gridRows, emojiGrid: gridRows.join('\n'), shareText: sh, mistakes: tries, guesses: tries + 1 }), 700);
          } else {
            tries++;
            sfx(ctx, 'error');
            const closeness = ev.ok ? Math.max(10, Math.min(90, Math.round(90 - Math.min(80, Math.abs(p.target - ev.value) / Math.max(1, p.target) * 100)))) : Math.min(60, usedCnt * 12);
            reportRaceProgress({ pct: closeness, stepLabel: `${usedCnt}/${p.numbers.length}`, solved: false, mistakes: tries }, false);
            msg = ev.ok ? t(`Got ${Math.round(ev.value * 100) / 100} — off by ${Math.abs(p.target - ev.value).toFixed(2).replace(/\.00$/, '')}.`, `结果 ${Math.round(ev.value * 100) / 100}，还差一点！`) : t('Invalid expression.', '算式不完整。');
          }
          render();
        };
      }
      loadDay(initialDayIdx(days.length));
      return () => clean.dispose();
    }

    // -----------------------------------------------------------------------
    // 6. daily_hive — 7-Letter SVG Honeycomb Word Builder
    // -----------------------------------------------------------------------
    if (v === 'daily_hive') {
      const days = (ctx.decks.dailyHive && ctx.decks.dailyHive.length) ? ctx.decks.dailyHive : [
        { day: 1, center: 'A', letters: ['A', 'P', 'L', 'E', 'T', 'R', 'S'], pangram: 'PLASTER', validWords: ['PALE', 'PART', 'PAST', 'PEAR', 'PEAT', 'PLASTER', 'RATE', 'SALT', 'SLATE', 'STAR', 'STARE'] },
      ];
      let dayIdx = 0, outer = [], word = '', found = [], bonusSet = new Set(), panFound = false, msg = '', showAll = false, misses = 0;

      function hiveEmojiRows(p) {
        const total = (p.validWords || []).length || 1;
        const filled = Math.min(5, Math.max(1, Math.round((found.length / total) * 5)));
        return ['🍯🟨🍯', '🟨👑🟨', '🟨'.repeat(filled) + '⬜'.repeat(5 - filled)];
      }
      function loadDay(i, fromRemote) {
        const len = Math.max(1, days.length);
        dayIdx = ((Number(i) || 0) % len + len) % len;
        if (!fromRemote) syncDaySelected(dayIdx);
        else { raceDayIdx = dayIdx; currentDayNum = dayIdx + 1; }
        const p = days[dayIdx];
        outer = p.letters.filter((ch) => ch !== p.center);
        word = ''; found = []; bonusSet = new Set(); panFound = false; showAll = false; misses = 0;
        msg = t(`Build 4+ letter words using center "${p.center}"!`, `用中心字母「${p.center}」拼出 4 字母以上单词！`);
        setPrintPayload(dayIdx, { variant: 'daily_hive', size: 5, center: p.center, letters: (p.letters || []).slice() });
        render();
        reportRaceProgress({ pct: 0, stepLabel: `0/${(p.validWords || []).length || 1}`, solved: false, mistakes: 0 }, true);
      }
      onRemoteDayChange = (di) => loadDay(di, true);

      function submit() {
        const p = days[dayIdx];
        const total = (p.validWords || []).length || 1;
        const w = word.trim().toUpperCase();
        word = '';
        if (w.length < 4) { msg = t('Words need at least 4 letters.', '单词至少需要 4 个字母。'); sfx(ctx, 'error'); render(); return; }
        const centerUp = String(p.center || '').toUpperCase();
        if (!w.includes(centerUp)) { msg = t(`Must include center letter "${centerUp}".`, `必须包含中心字母「${centerUp}」。`); sfx(ctx, 'error'); render(); return; }
        if (found.includes(w)) { msg = t('Already found!', '已经找到过啦！'); render(); return; }
        const letterSet = new Set((p.letters || []).map((x) => String(x || '').toUpperCase()));
        const onlyHex = [...w].every((ch) => letterSet.has(ch));
        if (!onlyHex) { msg = t('Use only today’s 7 hive letters.', '只能使用今日 7 个蜂巢字母。'); sfx(ctx, 'error'); render(); return; }
        const valids = new Set([
          ...(p.validWords || []),
          ...(p.words || []),
          p.pangram || '',
        ].map((x) => String(x || '').toUpperCase()));
        const dict = typeof window !== 'undefined' && window.CL_DICT;
        const inCurated = valids.has(w);
        const inDict = Boolean(dict && dict.ready && typeof dict.has === 'function' && dict.has(w));
        const extraDict = (!dict || !dict.ready) ? new Set([
          ...WGRID_COMMON_WORDS,
          ...DEFAULT_FIVE_WORDS,
          ...((ctx.decks && Array.isArray(ctx.decks.agentWords) && ctx.decks.agentWords.length) ? ctx.decks.agentWords : FALLBACK_WORDS).map((x) => String(x || '').toUpperCase()),
        ]) : null;
        const inFallback = Boolean(extraDict && extraDict.has(w));
        if (inCurated || inDict || inFallback) {
          armClock();
          found.push(w);
          const isBonus = !inCurated;
          if (isBonus) bonusSet.add(w);
          const isPan = w === String(p.pangram || '').toUpperCase() || [...letterSet].every((ch) => w.includes(ch));
          award(ctx, 0, isPan ? 5 : 2);
          sfx(ctx, 'win');
          const pct = Math.min(100, Math.round((found.length / total) * 100));
          if (isPan) {
            panFound = true;
            burst(ctx, areaEl);
            const gridRows = hiveEmojiRows(p);
            const sh = `CouchLobby Daily Hive #${dayIdx + 1} · ${found.length}/${total} words · ${fmtClock(elapsedSec)}`;
            const hl = t(`Pangram: ${w}!`, `全字母词：${w}！`);
            markSolved('daily-hive', dayIdx + 1, sh, undefined, { headline: hl, dailyGrid: gridRows, mistakes: misses, guesses: found.length + misses });
            reportRaceProgress({ pct: 100, stepLabel: `${found.length}/${total}`, solved: true, mistakes: misses }, true);
            clean.setTimeout(() => openDailyVictory({
              headline: hl,
              dailyGrid: gridRows,
              emojiGrid: gridRows.join('\n'),
              shareText: sh,
              mistakes: misses,
              guesses: found.length + misses,
            }), 700);
          } else {
            reportRaceProgress({ pct, stepLabel: `${found.length}/${total}`, solved: false, mistakes: misses }, false);
          }
          msg = isPan
            ? t(`PANGRAM! "${w}"! +5 pts!`, `全字母词「${w}」！+5 分！`)
            : isBonus
              ? t(`Bonus discovery "${w}"! +2 pts`, `额外词库发现「${w}」！+2 分`)
              : t(`Found "${w}"! +2 pts`, `找到「${w}」！+2 分`);
        } else {
          misses++;
          sfx(ctx, 'error');
          msg = t(`"${w}" is not in the word list.`, `「${w}」不在有效词表内。`);
        }
        render();
      }
      function hexSvg(center, outArr) {
        const outs = outArr.slice(0, 6);
        const btn = (ch, isC) => `<button type="button" class="hv-hex cl-hive-hex${isC ? ' is-center' : ''}" data-hl="${esc(ch || '')}" aria-label="${esc(ch || '')}">${esc(ch || '')}</button>`;
        return `<div style="display:flex;align-items:center;justify-content:center;gap:0;margin:6px auto;user-select:none;filter:drop-shadow(0 14px 26px rgba(27,21,37,.16));">
          <div style="display:flex;flex-direction:column;gap:8px;margin-right:-14px;">${btn(outs[0], false)}${btn(outs[1], false)}</div>
          <div style="display:flex;flex-direction:column;gap:8px;z-index:2;">${btn(outs[2], false)}${btn(center, true)}${btn(outs[3], false)}</div>
          <div style="display:flex;flex-direction:column;gap:8px;margin-left:-14px;">${btn(outs[4], false)}${btn(outs[5], false)}</div>
        </div>`;
      }
      clean.on(window, 'keydown', (e) => {
        if (curtainOpen || e.ctrlKey || e.metaKey || e.altKey) return;
        const tag = (e.target && e.target.tagName) || '';
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        if (e.key === 'Enter') submit();
        else if (e.key === 'Backspace') { word = word.slice(0, -1); render(); }
        else if (/^[a-zA-Z]$/.test(e.key)) {
          const p = days[dayIdx];
          const ch = e.key.toUpperCase();
          if (p && p.letters.includes(ch)) { armClock(); word += ch; sfx(ctx, 'press', 'tap'); render(); }
        }
      });
      function render() {
        const p = days[dayIdx];
        const total = (p.validWords || []).length || 1;
        const pct = Math.min(100, Math.round((found.length / total) * 100));
        const rankLabel = pct >= 100 ? t('Queen Bee!', '蜂后！') : pct >= 80 ? t('Genius', '天才') : pct >= 60 ? t('Amazing', '惊艳') : pct >= 40 ? t('Great', '出色') : pct >= 20 ? t('Solid', '稳健') : t('Beginner', '起步');
        const mainHtml = `
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
            ${daySelectorHtml(days.length, dayIdx)}
          </div>
          <div class="cl-hive-wrap" style="text-align:center;">
            <div style="min-height:48px;display:inline-flex;align-items:center;justify-content:center;padding:6px 22px;border-radius:14px;background:${word ? '#FFFFFF' : 'rgba(27,21,37,.04)'};border:1.5px solid ${word ? '#D97706' : 'rgba(27,21,37,.12)'};font-family:var(--font-display,Georgia,serif);font-size:${word ? '28px' : '14px'};font-weight:800;letter-spacing:${word ? '.14em' : '.02em'};margin-bottom:12px;color:${word ? '#1B1525' : 'rgba(27,21,37,.52)'};">${esc(word || t('Tap hex letters to spell…', '点击六边形字母拼词…'))}</div>
            ${hexSvg(p.center, outer)}
            <div style="display:flex;justify-content:center;gap:8px;margin:14px 0 10px;flex-wrap:wrap;">
              <button type="button" class="cl-btn cl-btn-sm" id="hvDel" style="background:#EFE7D8;color:#1B1525;border:1px solid rgba(27,21,37,.16);">⌫ ${t('Delete', '删字')}</button>
              <button type="button" class="cl-btn cl-btn-sm" id="hvShuf" style="background:#FFFFFF;color:#1B1525;border:1px solid rgba(27,21,37,.16);">${ico(ctx, 'shuffle')} ${t('Shuffle', '打乱')}</button>
              <button type="button" class="cl-btn cl-btn-sm cl-btn-primary" id="hvGo">${t('Enter', '提交')}</button>
              <button type="button" class="cl-btn cl-btn-sm cl-btn-ghost" id="hvAll" style="background:#EFE7D8;color:#1B1525;border:1px solid rgba(27,21,37,.16);">${showAll ? t('Hide List', '收起') : t('Reveal Words', '查看答案')}</button>
            </div>
            <div class="cl-status-banner" style="margin-bottom:8px;">${esc(msg)}</div>
            ${showAll ? `<div class="cl-panel" style="margin-top:10px;font-size:12.5px;background:#FFFFFF;border:1px solid rgba(27,21,37,.14);"><strong>${t('Word Bank', '词库')}:</strong> ${(p.validWords || []).map(esc).join(' · ')}</div>` : ''}
            ${panFound ? `<div style="margin-top:12px;">${victoryCardHtml(t('Pangram Found!', '全字母词达成！'), `${found.length}/${total} · ${fmtClock(elapsedSec)}`, `CouchLobby Daily Hive #${dayIdx + 1} · ${found.length}/${total} words · ${fmtClock(elapsedSec)}`, 'hvCopy')}</div>` : ''}
          </div>
        `;
        const railHtml = `
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Hive Rank', '蜂巢段位')} · ${rankLabel}</div>
            <div class="cl-stopwatch-big" style="font-size:40px;">${found.length}<span style="font-size:20px;opacity:.45;">/${total}</span></div>
            <div style="position:relative;height:10px;border-radius:999px;background:rgba(27,21,37,.10);margin:12px 0 8px;">
              <div style="height:100%;width:${pct}%;background:linear-gradient(90deg,#FDE047,#F59E0B,#B45309);border-radius:999px;transition:width .3s ease;"></div>
              ${[0, 20, 40, 60, 80, 100].map((m) => `<span aria-hidden="true" style="position:absolute;top:50%;left:${m}%;transform:translate(-50%,-50%);width:10px;height:10px;border-radius:50%;background:${pct >= m ? '#92400E' : '#FFFFFF'};border:1.5px solid ${pct >= m ? '#FDE047' : 'rgba(27,21,37,.25)'};"></span>`).join('')}
            </div>
            <div style="display:flex;justify-content:space-between;font-size:9.5px;font-weight:800;opacity:.62;letter-spacing:.02em;">
              <span>${t('Start', '起步')}</span><span>${t('Solid', '稳健')}</span><span>${t('Great', '出色')}</span><span>${t('Genius', '天才')}</span><span>${t('Queen', '蜂后')}</span>
            </div>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Found Words', '已找到单词')}${bonusSet.size ? ` · +${bonusSet.size} ✦` : ''}</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${found.length ? found.map((w) => `<span class="cl-pill" style="${w === p.pangram.toUpperCase() ? 'background:#FEF3C7;border-color:#D97706;font-weight:900;color:#78350F;' : bonusSet.has(w) ? 'background:#DBEAFE;border-color:#2563EB;color:#1E3A8A;' : 'background:#DCFCE7;border-color:#15803D;color:#14532D;'}">${esc(w)}${bonusSet.has(w) ? ' ✦' : ''}</span>`).join('') : `<span style="font-size:12.5px;opacity:.6;">${t('Build 4+ letter words using the amber center letter.', '使用中心琥珀字母拼出 4 字母及以上单词。')}</span>`}
            </div>
          </div>
        `;
        areaEl.innerHTML = dailyArenaHtml(mainHtml, railHtml);
        bindCurtainBtn();
        areaEl.querySelectorAll('[data-day]').forEach((b) => { b.onclick = () => { resetClock(); loadDay(Number(b.dataset.day)); }; });
        if (panFound) bindCopyBtn('hvCopy', `CouchLobby Daily Hive #${dayIdx + 1} · ${found.length}/${(p.validWords || []).length} words · ${fmtClock(elapsedSec)}`);
        areaEl.querySelectorAll('.hv-hex').forEach((g) => { g.onclick = () => { armClock(); word += g.dataset.hl; sfx(ctx, 'tap'); haptic(ctx, 8); render(); }; });
        areaEl.querySelector('#hvDel').onclick = () => { word = word.slice(0, -1); render(); };
        areaEl.querySelector('#hvShuf').onclick = () => { outer = ctx.shuffle(outer); render(); };
        areaEl.querySelector('#hvGo').onclick = submit;
        areaEl.querySelector('#hvAll').onclick = () => { showAll = !showAll; render(); };
      }
      loadDay(initialDayIdx(days.length));
      return () => clean.dispose();
    }

    // -----------------------------------------------------------------------
    // 7. daily_mini — 5×5 Crossword with Active Clue Bar & Arrow Navigation
    // -----------------------------------------------------------------------
    if (v === 'daily_mini') {
      const days = (ctx.decks.dailyMini && ctx.decks.dailyMini.length) ? ctx.decks.dailyMini : [];
      let dayIdx = 0, cells, msg = '', won = false, checked = false, curR = 0, curC = 0, dir = 'across', checkMisses = 0;

      function loadDay(i, fromRemote) {
        const len = Math.max(1, days.length);
        dayIdx = ((Number(i) || 0) % len + len) % len;
        if (!fromRemote) syncDaySelected(dayIdx);
        else { raceDayIdx = dayIdx; currentDayNum = dayIdx + 1; }
        const sz = days[dayIdx].size || 5;
        cells = Array.from({ length: sz }, () => Array(sz).fill(''));
        curR = 0; curC = 0; dir = 'across';
        won = false; checked = false; checkMisses = 0;
        msg = t('Fill the 5×5 grid — tap an active square to flip Across/Down!', '填满 5×5 字格 — 再次点击当前格可切换横/竖方向！');
        setPrintPayload(dayIdx, { variant: 'daily_mini', size: sz, acrossClues: (days[dayIdx].acrossClues || []).slice(), downClues: (days[dayIdx].downClues || []).slice() });
        render();
        reportRaceProgress({ pct: 0, stepLabel: `0/${sz * sz}`, solved: false, mistakes: 0 }, true);
      }
      onRemoteDayChange = (di) => loadDay(di, true);

      function checkGrid() {
        if (won) return;
        const p = days[dayIdx], sz = p.size || 5;
        checked = true;
        let correct = 0;
        for (let r = 0; r < sz; r++) for (let c = 0; c < sz; c++) {
          if (cells[r][c].toUpperCase() === p.grid[r][c].toUpperCase()) correct++;
        }
        if (correct === sz * sz) {
          won = true; sfx(ctx, 'fanfare', 'win'); award(ctx, 0, 5); burst(ctx, areaEl);
          const gridRows = Array.from({ length: sz }, () => '🟩'.repeat(sz));
          const sh = `CouchLobby Daily Mini #${dayIdx + 1} · 25/25 · ${fmtClock(elapsedSec)}`;
          const hl = t('Mini Crossword Solved!', '填字游戏满分通关！');
          markSolved('daily-mini', dayIdx + 1, sh, undefined, { headline: hl, dailyGrid: gridRows, mistakes: checkMisses, guesses: checkMisses + 1 });
          reportRaceProgress({ pct: 100, stepLabel: `${sz * sz}/${sz * sz}`, solved: true, mistakes: checkMisses }, true);
          msg = t('Mini crossword complete! 25/25!', '填字完成！25/25 全对！');
          clean.setTimeout(() => openDailyVictory({
            headline: hl,
            dailyGrid: gridRows,
            emojiGrid: gridRows.join('\n'),
            shareText: sh,
            mistakes: checkMisses,
            guesses: checkMisses + 1,
          }), 700);
        } else {
          checkMisses++;
          sfx(ctx, 'tap');
          reportRaceProgress({ pct: Math.min(95, Math.round((correct / (sz * sz)) * 100)), stepLabel: `${correct}/${sz * sz}`, solved: false, mistakes: checkMisses }, false);
          msg = t(`${correct} / ${sz * sz} letters match so far.`, `当前已匹配 ${correct} / ${sz * sz} 个字母。`);
        }
        render();
      }
      function focusCell(r, c) {
        const el = areaEl.querySelector(`[data-mr="${r}"][data-mc="${c}"]`);
        if (el && el.focus) el.focus();
      }
      function render() {
        const p = days[dayIdx], sz = p.size || 5;
        const filledCount = cells.flat().filter((ch) => ch && ch.trim()).length;
        const activeClueIdx = dir === 'across' ? curR : curC;
        const activeClueText = dir === 'across'
          ? ((p.acrossClues && p.acrossClues[curR]) || '')
          : ((p.downClues && p.downClues[curC]) || '');
        const miniShare = `CouchLobby Daily Mini #${dayIdx + 1} · ${sz * sz}/${sz * sz} · ${fmtClock(elapsedSec)}`;
        const mainHtml = `
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
            ${daySelectorHtml(days.length, dayIdx)}
            <button type="button" class="cl-chip is-active" id="dmToggleDir">${dir === 'across' ? '→ ' + t('Across', '横排') : '↓ ' + t('Down', '竖列')}</button>
          </div>
          <div style="padding:10px 14px;border-radius:12px;background:#FEF9C3;color:#1B1525;border:1.5px solid #D97706;font-weight:800;font-size:14px;margin-bottom:12px;display:flex;align-items:center;gap:8px;">
            <span style="padding:2px 7px;border-radius:6px;background:#1B1525;color:#FEF08A;font-size:11px;font-weight:900;">${activeClueIdx + 1}${dir === 'across' ? 'A' : 'D'}</span>
            <span>${esc(activeClueText)}</span>
          </div>
          <div class="cl-mini-layout">
            <div class="cl-mini-grid" style="display:grid;grid-template-columns:repeat(${sz},56px);gap:4px;padding:10px;border-radius:16px;background:#1B1525;box-shadow:0 18px 36px -14px rgba(27,21,37,.35);width:fit-content;">
              ${Array.from({ length: sz }, (_, r) => Array.from({ length: sz }, (_, c) => {
                const val = (cells[r][c] || '').toUpperCase();
                const isMatch = val && val === p.grid[r][c].toUpperCase();
                const cellBg = won ? '#DCFCE7' : (checked && val ? (isMatch ? '#DCFCE7' : '#FEE2E2') : '#FFFDF8');
                const isAct = r === curR && c === curC;
                const isWord = dir === 'across' ? r === curR : c === curC;
                const clueNum = (r === 0 && c === 0) ? '1' : (r === 0 ? `${c + 1}D` : (c === 0 ? `${r + 1}A` : ''));
                const cls = `cl-mini-cell-input${isAct ? ' is-active-cell' : (isWord ? ' is-active-word' : '')}`;
                return `<div style="position:relative;width:56px;height:56px;">
                  ${clueNum ? `<span style="position:absolute;top:2px;left:4px;font-size:9.5px;font-weight:900;color:#475569;pointer-events:none;z-index:1;">${clueNum}</span>` : ''}
                  <input type="text" maxlength="1" class="${cls}" data-mr="${r}" data-mc="${c}" value="${esc(cells[r][c])}" aria-label="R${r + 1}C${c + 1}" style="width:100%;height:100%;text-align:center;font-family:var(--font-display,Georgia,serif);font-size:24px;font-weight:800;text-transform:uppercase;border:0;border-radius:8px;background:${cellBg};color:#1B1525;padding:4px 0 0;box-sizing:border-box;">
                </div>`;
              }).join('')).join('')}
            </div>
            <div class="cl-panel" style="font-size:13px;background:#FFFFFF;border:1.5px solid rgba(27,21,37,.12);line-height:1.5;">
              <div style="font-family:var(--font-display,Georgia,serif);font-size:15px;font-weight:700;margin-bottom:5px;">${t('Across', '横排')}</div>
              <ol style="margin:0 0 12px;padding-left:20px;display:grid;gap:3px;">${(p.acrossClues || []).map((cl, idx) => `<li data-clue-a="${idx}" style="cursor:pointer;${dir === 'across' && curR === idx ? 'background:#FEF9C3;border-radius:5px;padding:1px 4px;font-weight:800;' : ''}">${esc(cl)}</li>`).join('')}</ol>
              <div style="font-family:var(--font-display,Georgia,serif);font-size:15px;font-weight:700;margin-bottom:5px;">${t('Down', '竖列')}</div>
              <ol style="margin:0;padding-left:20px;display:grid;gap:3px;">${(p.downClues || []).map((cl, idx) => `<li data-clue-d="${idx}" style="cursor:pointer;${dir === 'down' && curC === idx ? 'background:#FEF9C3;border-radius:5px;padding:1px 4px;font-weight:800;' : ''}">${esc(cl)}</li>`).join('')}</ol>
            </div>
          </div>
          <div class="cl-status-banner" style="margin-top:12px;${won ? 'background:#DCFCE7;color:#14532D;border-color:#86EFAC;' : ''}">${esc(msg)}</div>
          ${won ? `<div style="margin-top:12px;">${victoryCardHtml(t('Mini Crossword Solved!', '每日填字通关！'), `${sz * sz}/${sz * sz} · ${fmtClock(elapsedSec)}`, miniShare, 'dmCopy')}</div>` : ''}
        `;
        const railHtml = `
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Letters Filled', '已填格数')}</div>
            <div class="cl-stopwatch-big" id="dmFilledCount" style="font-size:44px;color:${won ? '#147052' : '#1B1525'};">${filledCount}<span style="font-size:22px;opacity:.42;">/${sz * sz}</span></div>
          </div>
          <div class="cl-rail-block" style="display:grid;gap:8px;">
            <button type="button" class="cl-btn cl-btn-primary cl-btn-3d" id="dmChk" style="width:100%;justify-content:center;">${t('Check Grid', '校验填字')}</button>
            <button type="button" class="cl-btn cl-btn-sm" id="dmHint" style="width:100%;justify-content:center;background:#EFE7D8;color:#1B1525;border:1px solid rgba(27,21,37,.16);">${t('Reveal Letter', '提示一格')}</button>
            <button type="button" class="cl-btn cl-btn-sm" id="dmAll" style="width:100%;justify-content:center;background:#FFFFFF;color:#1B1525;border:1px solid rgba(27,21,37,.16);">${t('Reveal All', '全部揭晓')}</button>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Edition', '今日刊号')}</div>
            <div style="font-size:13.5px;font-weight:800;">Daily Mini · #${dayIdx + 1} / ${days.length}</div>
            <div style="margin-top:8px;font-size:12.5px;line-height:1.5;">
              <a href="/daily-mini/rules" style="color:inherit;font-weight:700;text-decoration:underline;text-underline-offset:2px;">${t('Rules & solving tips', '规则与解题技巧')}</a>
              &middot;
              <a href="/collections/free-daily-puzzles" style="color:inherit;font-weight:700;text-decoration:underline;text-underline-offset:2px;">${t('All 8 daily puzzles', '全部 8 款每日谜题')}</a>
            </div>
          </div>
        `;
        areaEl.innerHTML = dailyArenaHtml(mainHtml, railHtml);
        bindCurtainBtn();
        if (won) bindCopyBtn('dmCopy', miniShare);
        areaEl.querySelectorAll('[data-day]').forEach((b) => { b.onclick = () => { resetClock(); loadDay(Number(b.dataset.day)); }; });
        areaEl.querySelector('#dmToggleDir').onclick = () => { dir = dir === 'across' ? 'down' : 'across'; render(); focusCell(curR, curC); };
        areaEl.querySelectorAll('[data-clue-a]').forEach((li) => { li.onclick = () => { dir = 'across'; curR = Number(li.dataset.clueA); curC = 0; render(); focusCell(curR, curC); }; });
        areaEl.querySelectorAll('[data-clue-d]').forEach((li) => { li.onclick = () => { dir = 'down'; curC = Number(li.dataset.clueD); curR = 0; render(); focusCell(curR, curC); }; });
        areaEl.querySelectorAll('[data-mr]').forEach((inp) => {
          const r = Number(inp.dataset.mr), c = Number(inp.dataset.mc);
          inp.onclick = () => {
            if (curR === r && curC === c) dir = dir === 'across' ? 'down' : 'across';
            else { curR = r; curC = c; }
            haptic(ctx, 8);
            render(); focusCell(curR, curC);
          };
          inp.oninput = (e) => {
            armClock();
            const ch = (e.target.value || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 1);
            cells[r][c] = ch;
            e.target.value = ch;
            const cnt = cells.flat().filter((x) => x && x.trim()).length;
            const filledEl = areaEl.querySelector('#dmFilledCount');
            if (filledEl) {
              filledEl.innerHTML = `${cnt}<span style="font-size:22px;opacity:.42;">/${sz * sz}</span>`;
            }
            reportRaceProgress({ pct: Math.min(95, Math.round((cnt / (sz * sz)) * 95)), stepLabel: `${cnt}/${sz * sz}`, solved: false, mistakes: checkMisses }, false);
            if (ch) {
              const nr = dir === 'down' && r + 1 < sz ? r + 1 : r;
              const nc = dir === 'across' && c + 1 < sz ? c + 1 : c;
              curR = nr; curC = nc;
              areaEl.querySelectorAll('[data-mr]').forEach((el) => {
                const er = Number(el.dataset.mr), ec = Number(el.dataset.mc);
                el.classList.toggle('is-active-cell', er === curR && ec === curC);
                el.classList.toggle('is-active-word', dir === 'across' ? er === curR : ec === curC);
              });
              focusCell(curR, curC);
            }
          };
          inp.onkeydown = (e) => {
            if (e.key === 'ArrowRight' && c + 1 < sz) { e.preventDefault(); curC = c + 1; render(); focusCell(curR, curC); }
            else if (e.key === 'ArrowLeft' && c > 0) { e.preventDefault(); curC = c - 1; render(); focusCell(curR, curC); }
            else if (e.key === 'ArrowDown' && r + 1 < sz) { e.preventDefault(); curR = r + 1; render(); focusCell(curR, curC); }
            else if (e.key === 'ArrowUp' && r > 0) { e.preventDefault(); curR = r - 1; render(); focusCell(curR, curC); }
            else if (e.key === 'Backspace' && !cells[r][c]) {
              e.preventDefault();
              if (dir === 'across' && c > 0) { curC = c - 1; cells[curR][curC] = ''; }
              else if (dir === 'down' && r > 0) { curR = r - 1; cells[curR][curC] = ''; }
              render(); focusCell(curR, curC);
            }
          };
        });
        areaEl.querySelector('#dmChk').onclick = checkGrid;
        areaEl.querySelector('#dmHint').onclick = () => {
          for (let r = 0; r < sz; r++) for (let c = 0; c < sz; c++) {
            if (cells[r][c].toUpperCase() !== p.grid[r][c].toUpperCase()) { cells[r][c] = p.grid[r][c]; render(); return; }
          }
        };
        areaEl.querySelector('#dmAll').onclick = () => {
          for (let r = 0; r < sz; r++) for (let c = 0; c < sz; c++) cells[r][c] = p.grid[r][c];
          won = true; msg = t('Solution revealed.', '已揭晓全部答案。'); render();
        };
      }
      loadDay(initialDayIdx(days.length));
      return () => clean.dispose();
    }

    // -----------------------------------------------------------------------
    // 8. daily_rarity — Common / Uncommon / Rare Tier Challenge
    // -----------------------------------------------------------------------
    const days = (ctx.decks.dailyRarity && ctx.decks.dailyRarity.length)
      ? ctx.decks.dailyRarity
      : (ctx.decks.rarityQs || []);
    let dayIdx = 0, found = [], score = 0, msg = '', showTiers = false, dailyWonShown = false, misses = 0;

    function rarityEmojiRows() {
      const em = { rare: '🟣', uncommon: '🔵', common: '⚪' };
      const picks = found.map((x) => em[x.tier] || '⚪');
      return picks.length ? [picks.slice(0, 6).join('')] : ['🟣🔵⚪'];
    }
    function loadDay(i, fromRemote) {
      const len = Math.max(1, days.length);
      dayIdx = ((Number(i) || 0) % len + len) % len;
      if (!fromRemote) syncDaySelected(dayIdx);
      else { raceDayIdx = dayIdx; currentDayNum = dayIdx + 1; }
      found = []; score = 0; showTiers = false; dailyWonShown = false; misses = 0;
      msg = t('Name a rarer valid answer to earn more points! (Common +1, Uncommon +2, Rare +4)', '越冷门越拿高分！（常见 +1 / 少见 +2 / 稀有 +4）');
      setPrintPayload(dayIdx, { variant: 'daily_rarity', prompt: (days[dayIdx] && days[dayIdx].prompt) || '' });
      render();
      reportRaceProgress({ pct: 0, stepLabel: '0/6', solved: false, mistakes: 0 }, true);
    }
    onRemoteDayChange = (di) => loadDay(di, true);

    function submit() {
      const p = days[dayIdx];
      const inp = areaEl.querySelector('#drIn');
      const val = (inp.value || '').trim().toLowerCase();
      if (!val) return;
      if (found.some((x) => x.val === val)) { msg = t('Already submitted!', '已提交过！'); render(); return; }
      const tiers = p.tiers || {};
      let tier = null, pts = 0;
      if ((tiers.rare || []).map((x) => x.toLowerCase()).includes(val)) { tier = 'rare'; pts = 4; }
      else if ((tiers.uncommon || []).map((x) => x.toLowerCase()).includes(val)) { tier = 'uncommon'; pts = 2; }
      else if ((tiers.common || []).map((x) => x.toLowerCase()).includes(val)) { tier = 'common'; pts = 1; }
      if (tier) {
        armClock();
        found.push({ val, tier, pts });
        score += pts;
        award(ctx, 0, pts);
        haptic(ctx, 8);
        sfx(ctx, tier === 'rare' ? 'fanfare' : 'correct', tier === 'rare' ? 'win' : 'tap');
        const tierLabel = tier === 'rare' ? t('RARE', '稀有') : (tier === 'uncommon' ? t('UNCOMMON', '少见') : t('COMMON', '常见'));
        msg = t(`${tierLabel} answer "${val}"! +${pts} pts`, `${tierLabel}答案「${val}」！+${pts} 分`);
        if (tier === 'rare' || score >= 6) {
          burst(ctx, areaEl);
          const gridRows = rarityEmojiRows();
          const sh = `CouchLobby Daily Rarity #${dayIdx + 1} · ${score} pts · ${found.length} picks · ${fmtClock(elapsedSec)}`;
          const hl = t(tier === 'rare' ? `Rare Gem: ${val}!` : `${score} Points Reached!`, tier === 'rare' ? `稀有宝藏：${val}！` : `达成 ${score} 分！`);
          markSolved('daily-rarity', dayIdx + 1, sh, score, { headline: hl, dailyGrid: gridRows, mistakes: misses, guesses: found.length + misses });
          reportRaceProgress({ pct: 100, stepLabel: `${score}/6`, solved: true, mistakes: misses }, true);
          if (!dailyWonShown) {
            dailyWonShown = true;
            clean.setTimeout(() => openDailyVictory({ headline: hl, dailyGrid: gridRows, emojiGrid: gridRows.join('\n'), shareText: sh, score, mistakes: misses, guesses: found.length + misses }), 750);
          }
        } else {
          reportRaceProgress({ pct: Math.min(90, Math.round((score / 6) * 100)), stepLabel: `${score}/6`, solved: false, mistakes: misses }, false);
        }
      } else {
        misses++;
        sfx(ctx, 'error');
        msg = t(`"${val}" isn't in today's curated list — try another!`, `「${val}」不在今日题库内，换一个试试！`);
      }
      render();
    }
    function render() {
      const p = days[dayIdx] || { prompt: 'Name a fruit', tiers: { common: ['apple'], uncommon: ['mango'], rare: ['lychee'] } };
      const cCount = (p.tiers && p.tiers.common ? p.tiers.common.length : 0);
      const uCount = (p.tiers && p.tiers.uncommon ? p.tiers.uncommon.length : 0);
      const rCount = (p.tiers && p.tiers.rare ? p.tiers.rare.length : 0);
      const foundByTier = (tierKey) => found.filter((x) => x.tier === tierKey).length;
      const rarityShare = `CouchLobby Daily Rarity #${dayIdx + 1} · ${score} pts · ${found.length} picks · ${fmtClock(elapsedSec)}`;
      const mainHtml = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
          ${daySelectorHtml(days.length, dayIdx)}
        </div>
        <div class="cl-prompt-card" style="text-align:center;margin-bottom:18px;padding:30px 24px;width:100%;background:radial-gradient(ellipse at 50% 0%,rgba(212,164,66,.16),transparent 65%),#FFFFFF;border:1.5px solid rgba(27,21,37,.14);">
          <div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.14em;opacity:.68;margin-bottom:8px;">${t('Daily Rarity Prompt', '每日稀有度挑战')}</div>
          <div style="font-family:var(--font-display,Georgia,serif);font-size:clamp(24px,3.2vw,34px);font-weight:800;color:#1B1525;">${esc(p.prompt)}</div>
        </div>
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-bottom:14px;">
          <input class="cl-input" id="drIn" placeholder="${t('Type your answer...', '输入你的答案...')}" style="max-width:270px;">
          <button type="button" class="cl-btn cl-btn-primary" id="drGo">${t('Submit', '提交')}</button>
          <button type="button" class="cl-btn" id="drShow" style="background:#EFE7D8;color:#1B1525;border:1px solid rgba(27,21,37,.18);">${showTiers ? t('Hide Tiers', '隐藏参考') : t('Reveal Tiers', '查看分层')}</button>
        </div>
        <div class="cl-status-banner" style="margin-bottom:14px;">${esc(msg)}</div>
        ${dailyWonShown ? `<div style="margin-bottom:14px;">${victoryCardHtml(t('Daily Rarity Cleared!', '每日冷门通关！'), `${score} ${t('pts', '分')} · ${fmtClock(elapsedSec)}`, rarityShare, 'drCopy')}</div>` : ''}
        <div class="cl-rarity-tray${found.length ? ' has-items' : ''}">
          <div class="cl-rarity-tray-head">
            <span>${t('Found Answers Tray', '已解锁答案盘')}</span>
            <span style="font-variant-numeric:tabular-nums;">${found.length} / ${cCount + uCount + rCount}</span>
          </div>
          ${found.length ? `<div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${found.map((x) => `<span class="cl-pill" style="${x.tier === 'rare' ? 'background:#F4E8F2;border-color:#7A356B;color:#4E1C44;' : x.tier === 'uncommon' ? 'background:#DCE9F4;border-color:#245B8A;color:#143857;' : 'background:#EFE7D8;border-color:#A89E8E;color:#2E2635;'}font-weight:800;">${esc(x.val)} (+${x.pts})</span>`).join('')}
          </div>` : `<div style="font-size:13px;color:#7C6E84;text-align:center;padding:8px 0;">${t('Your valid answers will land here — aim for an obscure pick!', '提交的有效答案将陈列于此 — 试着答出一个冷门好词！')}</div>`}
        </div>
        <div class="cl-rarity-tiers-grid">
          <div class="cl-rarity-tier-card is-common">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span style="font-size:11px;font-weight:900;letter-spacing:.1em;text-transform:uppercase;color:#574E66;">${t('Common', '常见')}</span>
              <span style="font-size:11.5px;font-weight:800;color:#6B5E73;font-variant-numeric:tabular-nums;">${foundByTier('common')}/${cCount}</span>
            </div>
            <div class="cl-rarity-tier-pts" style="color:#3D3347;">${t('+1 pt', '+1 分')}</div>
            <div style="font-size:12px;color:#6B5E73;line-height:1.4;">${showTiers ? (p.tiers.common || []).map(esc).join(', ') : t('Everyday crowd picks', '大家最容易想到的答案')}</div>
          </div>
          <div class="cl-rarity-tier-card is-uncommon">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span style="font-size:11px;font-weight:900;letter-spacing:.1em;text-transform:uppercase;color:#245B8A;">${t('Uncommon', '少见')}</span>
              <span style="font-size:11.5px;font-weight:800;color:#245B8A;font-variant-numeric:tabular-nums;">${foundByTier('uncommon')}/${uCount}</span>
            </div>
            <div class="cl-rarity-tier-pts" style="color:#143857;">${t('+2 pts', '+2 分')}</div>
            <div style="font-size:12px;color:#47637E;line-height:1.4;">${showTiers ? (p.tiers.uncommon || []).map(esc).join(', ') : t('Clever second-thought answers', '更独特、稍需思考的答案')}</div>
          </div>
          <div class="cl-rarity-tier-card is-rare">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span style="font-size:11px;font-weight:900;letter-spacing:.1em;text-transform:uppercase;color:#7A356B;">${t('Rare', '稀有')}</span>
              <span style="font-size:11.5px;font-weight:800;color:#7A356B;font-variant-numeric:tabular-nums;">${foundByTier('rare')}/${rCount}</span>
            </div>
            <div class="cl-rarity-tier-pts" style="color:#4E1C44;">${t('+4 pts', '+4 分')}</div>
            <div style="font-size:12px;color:#6D4265;line-height:1.4;">${showTiers ? (p.tiers.rare || []).map(esc).join(', ') : t('Deep-cut gems worth big points', '令人拍案叫绝的冷门高分答案')}</div>
          </div>
        </div>
      `;
      const railHtml = `
        <div class="cl-rail-block">
          <div class="cl-rail-title">${t('Today’s Score', '今日得分')}</div>
          <div class="cl-stopwatch-big" style="font-size:48px;color:#147052;">${score}</div>
          <div style="font-size:12px;opacity:.68;margin-top:4px;">${found.length} ${t('answers found', '个有效答案')}</div>
        </div>
        <div class="cl-rail-block">
          <div class="cl-rail-title">${t('Rarity Tiers', '稀有分层')}</div>
          <div style="display:grid;gap:7px;font-size:12.5px;font-weight:700;">
            <div style="display:flex;justify-content:space-between;"><span>${t('Common', '常见')}</span><span style="color:#574E66;">${t('+1 pt', '+1 分')}</span></div>
            <div style="display:flex;justify-content:space-between;"><span>${t('Uncommon', '少见')}</span><span style="color:#245B8A;">${t('+2 pts', '+2 分')}</span></div>
            <div style="display:flex;justify-content:space-between;"><span>${t('Rare', '稀有')}</span><span style="color:#7A356B;">${t('+4 pts', '+4 分')}</span></div>
          </div>
        </div>
        <div class="cl-rail-block">
          <div class="cl-rail-title">${t('Edition', '今日刊号')}</div>
          <div style="font-size:13.5px;font-weight:800;">${t('Daily Rarity', '每日冷门挑战')} · #${dayIdx + 1} / ${days.length}</div>
        </div>
      `;
      areaEl.innerHTML = dailyArenaHtml(mainHtml, railHtml);
      bindCurtainBtn();
      if (dailyWonShown) bindCopyBtn('drCopy', rarityShare);
      areaEl.querySelectorAll('[data-day]').forEach((b) => { b.onclick = () => { resetClock(); loadDay(Number(b.dataset.day)); }; });
      areaEl.querySelector('#drGo').onclick = submit;
      areaEl.querySelector('#drIn').onkeydown = (e) => { if (e.key === 'Enter') submit(); };
      areaEl.querySelector('#drShow').onclick = () => { showTiers = !showTiers; render(); };
    }
    loadDay(initialDayIdx(days.length));
    return () => clean.dispose();
  };
})();
