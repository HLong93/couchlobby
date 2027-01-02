/* CouchLobby — Tabletop & Party Engines (E06–E08, E10, 36 Games; E09 in ui-engines-daily.js)
 * Zero external CDN dependencies. 100% PG family-safe.
 * Zero third-party trademarks. Every visible label uses ctx.t(en, zh).
 * Attaches window.CL_ENGINES['E06'], 'E07', 'E08', 'E10'.
 */
(function () {
  'use strict';

  window.CL_ENGINES = window.CL_ENGINES || {};

  // Tabletop keyframe/arena styles live in design-system.css (V12 byte-budget migration).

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
        const id = window.setTimeout(() => {
          timeouts.delete(id);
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
        const id = requestAnimationFrame((ts) => { rafs.delete(id); fn(ts); });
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

  function liveShell(live, opts) {
    try {
      if (live && typeof live.renderControllerShell === 'function') return live.renderControllerShell(opts);
    } catch (_) {}
    return '';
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

  function victory(ctx, opts) {
    try {
      const fn = (ctx && typeof ctx.openVictoryCeremony === 'function')
        ? ctx.openVictoryCeremony
        : (typeof window !== 'undefined' && window.CL_ART && typeof window.CL_ART.openVictoryCeremony === 'function'
          ? window.CL_ART.openVictoryCeremony
          : null);
      if (!fn) return null;
      const v10 = (ctx && ctx.v10) || (typeof window !== 'undefined' && window.CL_V10);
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

  function v10Of(ctx) {
    return (ctx && ctx.v10) || (typeof window !== 'undefined' && window.CL_V10) || null;
  }

  function recMatch(ctx, game, opts) {
    try {
      if (ctx && typeof ctx.recordMatch === 'function') {
        ctx.recordMatch(Object.assign({
          slug: game && game.slug,
          engine: game && game.engine,
          players: playersOf(ctx),
        }, opts || {}));
      }
    } catch (_) {}
  }

  function chActive(ctx, game) {
    const ch = ctx && ctx.activeChallenge;
    if (!ch || !game || !game.slug) return null;
    return ch.slug === game.slug ? ch : null;
  }

  function buildChallengeUrl(ctx, game, opts) {
    try {
      const v10 = v10Of(ctx);
      if (v10 && v10.challenge && typeof v10.challenge.createUrl === 'function') {
        const ps = playersOf(ctx);
        return v10.challenge.createUrl(Object.assign({
          slug: game && game.slug,
          sender: ps[0] || (ctx.lang === 'zh' ? '好友' : 'Friend'),
        }, opts || {})) || '';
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

  function asyncBannerHtml(asObj, enMsg, zhMsg, ctx) {
    if (!asObj) return '';
    return `<div class="cl-async-banner" role="status" style="margin:0 auto 10px;max-width:560px;padding:8px 14px;border-radius:14px;background:rgba(36,91,138,.22);border:1.5px solid #60A5FA;color:inherit;font-size:12.5px;font-weight:800;text-align:center;">
      ${ctx.esc(ctx.t(enMsg, zhMsg))}
    </div>`;
  }

  function customPrioritySet(ctx) {
    const out = new Set();
    try {
      const cp = ctx && ctx.decks && ctx.decks._customPriority;
      if (cp && typeof cp === 'object') {
        Object.values(cp).forEach((arr) => {
          if (Array.isArray(arr)) arr.forEach((x) => out.add(String(typeof x === 'string' ? x : (x && x.word) || '').trim()));
        });
      }
    } catch (_) {}
    return out;
  }

  function deckListOf(ctx, enKey, zhKey, fallback) {
    const d = (ctx && ctx.decks) || {};
    const enArr = Array.isArray(d[enKey]) ? d[enKey] : [];
    const zhArr = zhKey && Array.isArray(d[zhKey]) ? d[zhKey] : [];
    if (ctx && ctx.lang === 'zh' && zhArr.length) return zhArr;
    if (enArr.length) return enArr;
    return fallback;
  }

  function botChatterHtml(lines, title) {
    if (!lines || !lines.length) return '';
    return `<div class="cl-bot-chatter" style="margin-top:6px;">
      ${title ? `<div class="cl-rail-title" style="margin-bottom:6px;">${title}</div>` : ''}
      ${lines.slice(0, 4).map((ln) => `<div class="cl-bot-chatter-line">${ln}</div>`).join('')}
    </div>`;
  }

  // Curated family-safe English word bank for word grids & fast validation (no external deps)
  const WGRID_COMMON_WORDS = [
    'ACE','ACT','ADD','AGE','AGO','AID','AIM','AIR','ALL','AND','ANT','ANY','APE','ARC','ARE','ARM','ART','ASH','ASK','ATE',
    'BAD','BAG','BAR','BAT','BAY','BED','BEE','BET','BIG','BIT','BOW','BOX','BOY','BUD','BUG','BUN','BUS','BUT','BUY',
    'CAB','CAN','CAP','CAR','CAT','COB','COD','COG','COP','COT','COW','CRY','CUB','CUP','CUR','CUT',
    'DAD','DAM','DAY','DEN','DEW','DID','DIG','DIM','DIP','DOG','DOT','DRY','DUE','DUG','DYE',
    'EAR','EAT','EEL','EGG','ELF','ELK','ELM','END','ERA','EVE','EYE',
    'FAN','FAR','FAT','FED','FEW','FIG','FIN','FIR','FIT','FIX','FLY','FOG','FOR','FOX','FRY','FUN','FUR',
    'GAP','GAS','GEL','GEM','GET','GIG','GIN','GOT','GUM','GUN','GUT','GUY','GYM',
    'HAD','HAM','HAS','HAT','HAY','HEN','HER','HID','HIM','HIP','HIS','HIT','HOG','HOP','HOT','HOW','HUB','HUE','HUG','HUM','HUT',
    'ICE','ICY','ILL','INK','INN','ION','IRE','IVY',
    'JAM','JAR','JAW','JET','JIG','JOB','JOG','JOY','JUG',
    'KEG','KEY','KID','KIN','KIT',
    'LAB','LAD','LAG','LAP','LAW','LAY','LED','LEG','LET','LID','LIE','LIP','LIT','LOG','LOT','LOW','LUG',
    'MAD','MAN','MAP','MAR','MAT','MAY','MEN','MET','MID','MIX','MOB','MOD','MOM','MOP','MOW','MUD','MUG',
    'NAG','NAP','NET','NEW','NIB','NOD','NOR','NOT','NOW','NUT',
    'OAK','OAR','OAT','ODD','ODE','OFF','OFT','OIL','OLD','ONE','OPT','ORB','ORE','OUR','OUT','OWE','OWL','OWN',
    'PAD','PAL','PAN','PAR','PAT','PAW','PAY','PEA','PEG','PEN','PEP','PER','PET','PIE','PIG','PIN','PIT','PLY','POD','POP','POT','PRO','PRY','PUB','PUG','PUN','PUP','PUT',
    'RAG','RAM','RAN','RAP','RAT','RAW','RAY','RED','REF','RIB','RID','RIG','RIM','RIP','ROB','ROD','ROE','ROT','ROW','RUB','RUG','RUM','RUN','RUT','RYE',
    'SAD','SAG','SAP','SAT','SAW','SAY','SEA','SEE','SET','SEW','SHE','SHY','SIN','SIP','SIR','SIS','SIT','SIX','SKI','SKY','SLY','SOB','SOD','SON','SOP','SOT','SOW','SOY','SPA','SPY','SUB','SUM','SUN','SUP',
    'TAB','TAD','TAG','TAN','TAP','TAR','TAT','TAX','TEA','TEE','TEN','THE','TIE','TIN','TIP','TOE','TON','TOO','TOP','TOT','TOW','TOY','TRY','TUB','TUG','TUM','TWO',
    'URN','USE','VAN','VAT','VET','VIA','VIE','VOW','WAD','WAG','WAR','WAS','WAX','WAY','WEB','WED','WET','WHO','WHY','WIG','WIN','WIT','WOE','WOK','WON','WOO','WOW','WRY','YAK','YAM','YAP','YAW','YEA','YES','YET','YEW','YIN','YIP','YOU','ZAP','ZEN','ZIP','ZOO',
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

  function burst(ctx, el) {
    try { ctx.confetti && ctx.confetti(el || null); } catch (_) {}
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

  function award(ctx, playerIdx, pts) {
    try { if (typeof ctx.addScore === 'function') ctx.addScore(playerIdx, pts); } catch (_) {}
  }

  function finishRound(ctx, summary) {
    try { if (typeof ctx.onRoundEnd === 'function') ctx.onRoundEnd(summary); } catch (_) {}
  }

  function ico(ctx, key, fallback) {
    return (ctx.UI_ICONS && ctx.UI_ICONS[key]) || fallback || '';
  }

  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return m > 0 ? `${m}:${String(r).padStart(2, '0')}` : `${r}s`;
  }

  function randInt(n) {
    return Math.floor(Math.random() * n);
  }

  function scoreStripHtml(ctx, activeIdx) {
    const ps = playersOf(ctx);
    const sc = scoresOf(ctx);
    return `<div class="cl-score-strip">${ps.map((p, i) =>
      `<span class="cl-pill${activeIdx === i ? ' is-active' : ''}" data-sc-idx="${i}"><strong>${ctx.esc(p)}</strong> <span class="cl-num">${sc[i]}</span></span>`
    ).join('')}</div>`;
  }

  // CouchLobby 5.0 voice, avatar & single-rail widescreen arena helpers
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

  function avatarBadge(ctx, player, idx, size) {
    const sz = size || 34;
    try {
      if (typeof ctx.avatarHtml === 'function') return ctx.avatarHtml(player, idx, sz);
      if (typeof window !== 'undefined' && window.CL_ART && typeof window.CL_ART.avatarHtml === 'function') {
        return window.CL_ART.avatarHtml(player, idx, sz);
      }
    } catch (_) {}
    const initials = String(player || 'P').trim().slice(0, 2).toUpperCase();
    const hues = ['#DC2626', '#2563EB', '#059669', '#D97706', '#7C3AED', '#DB2777'];
    return `<span class="cl-avatar-fallback" style="display:inline-flex;align-items:center;justify-content:center;width:${sz}px;height:${sz}px;border-radius:50%;background:${hues[Math.abs(idx || 0) % hues.length]};color:#FFFFFF;font-size:${Math.round(sz * 0.36)}px;font-weight:900;flex:0 0 auto;">${ctx.esc(initials)}</span>`;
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

  function wrapGenericArena(areaEl, game, ctx, extraRailHtml) {
    if (!areaEl || !areaEl.innerHTML || areaEl.innerHTML.includes('cl-arena-layout')) return;
    const ps = playersOf(ctx);
    const sc = scoresOf(ctx);
    const ranked = ps.map((name, i) => ({ name, i, score: sc[i] })).sort((a, b) => b.score - a.score);
    const rail = `
      ${extraRailHtml || ''}
      <div class="cl-rail-block">
        <div class="cl-rail-title">${ctx.t('Table Standings', '本桌积分榜')}</div>
        <div style="display:grid;gap:8px;">
          ${ranked.map((r, rk) => `<div class="cl-pedestal${rk === 0 ? ' is-active' : ''}">
            <div style="display:flex;align-items:center;gap:8px;min-width:0;">
              ${avatarBadge(ctx, r.name, r.i, 32)}
              <span style="font-weight:800;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${ctx.esc(r.name)}</span>
            </div>
            <strong class="cl-num" style="font-size:18px;">${r.score}</strong>
          </div>`).join('')}
        </div>
      </div>
      <div class="cl-rail-block">
        <div class="cl-rail-title">${ctx.t('Quick Rulebook', '玩法速览')}</div>
        <div style="font-size:13px;line-height:1.5;opacity:.88;">${ctx.esc((game && (ctx.lang === 'zh' ? game.zhSummary : game.tagline)) || '')}</div>
      </div>
    `;
    const main = areaEl.innerHTML;
    // Note: keep DOM node references intact by moving children into .cl-arena-main
    const doc = typeof document !== 'undefined' ? document : null;
    if (doc && typeof doc.createElement === 'function' && areaEl.firstChild && typeof areaEl.appendChild === 'function') {
      const wrap = doc.createElement('div');
      wrap.className = 'cl-arena-layout';
      const mainEl = doc.createElement('div');
      mainEl.className = 'cl-arena-main';
      while (areaEl.firstChild) mainEl.appendChild(areaEl.firstChild);
      const railEl = doc.createElement('aside');
      railEl.className = 'cl-arena-rail';
      railEl.innerHTML = rail + hostMiniHtml(ctx, game);
      wrap.appendChild(mainEl);
      wrap.appendChild(railEl);
      areaEl.appendChild(wrap);
    } else {
      areaEl.innerHTML = arenaHtml(main, rail, ctx, game);
    }
  }

  // Enamel parlor palette (matches design-system tokens nicely)
  const PAL = {
    coral: '#C2412D',
    cobalt: '#1D4ED8',
    emerald: '#147052',
    amber: '#B45309',
    gold: '#D97706',
    plum: '#6D28D9',
    teal: '#0F766E',
    slate: '#475569',
    ink: '#1E1B18',
    ivory: '#FFFDF9',
  };

  // Sculpted 3D chamfered ivory pip-face die (1..6) using .cl-die-3d
  function dieSvg(val, size, opts) {
    const sz = size || 56;
    const v = Math.min(6, Math.max(1, Number(val) || 1));
    const isWild = !!(opts && opts.wild && v === 1);
    const isMatch = !!(opts && opts.match);
    const pips = {
      1: [[50, 50]],
      2: [[26, 26], [74, 74]],
      3: [[26, 26], [50, 50], [74, 74]],
      4: [[26, 26], [74, 26], [26, 74], [74, 74]],
      5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]],
      6: [[26, 23], [74, 23], [26, 50], [74, 50], [26, 77], [74, 77]],
    }[v];
    const dotColor = v === 1 ? '#B8322A' : '#181123';
    const r = v === 1 ? 12.5 : 9.2;
    const cls = `cl-die-3d${isWild ? ' is-wild' : ''}${isMatch ? ' is-match' : ''}`;
    return `<div class="${cls}" aria-label="Die ${v}" style="width:${sz}px;height:${sz}px;display:inline-flex;align-items:center;justify-content:center;padding:0;box-sizing:border-box;">
      <svg viewBox="0 0 100 100" width="${Math.round(sz * 0.88)}" height="${Math.round(sz * 0.88)}" aria-hidden="true" style="display:block;">
        <defs>
          <radialGradient id="clPipRim" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#000000" stop-opacity="0.35"/>
            <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
          </radialGradient>
        </defs>
        ${pips.map(([cx, cy]) => `<circle cx="${cx}" cy="${cy + 2.2}" r="${r + 1.2}" fill="rgba(255,255,255,0.68)"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="${dotColor}"/><circle cx="${cx - r * 0.25}" cy="${cy - r * 0.25}" r="${(r * 0.34).toFixed(1)}" fill="rgba(255,255,255,0.22)"/>`).join('')}
      </svg>
    </div>`;
  }

  function suitSvg(suit, size) {
    const sz = size || 20;
    const paths = {
      H: `<path fill="#C2412D" d="M12 21s-7.5-4.7-9.6-9.2C.9 8.5 2.7 4.8 6.4 4.3c2-.3 4 .7 5.6 2.7 1.6-2 3.6-3 5.6-2.7 3.7.5 5.5 4.2 4 7.5C19.5 16.3 12 21 12 21z"/>`,
      D: `<path fill="#C2412D" d="M12 2L20 12L12 22L4 12Z"/>`,
      C: `<path fill="#1E1B18" d="M12 3a3.6 3.6 0 0 0-3.2 5.3A3.7 3.7 0 0 0 4 11.8a3.7 3.7 0 0 0 6.8 2c-.2 2.4-1.3 4.7-3 6.2h8.4c-1.7-1.5-2.8-3.8-3-6.2a3.7 3.7 0 0 0 6.8-2 3.7 3.7 0 0 0-4.8-3.5A3.6 3.6 0 0 0 12 3z"/>`,
      S: `<path fill="#1E1B18" d="M12 2C9 6.2 3.5 9.6 3.5 13.7a4.3 4.3 0 0 0 7.1 3.2c-.3 1.7-1.2 3.1-2.6 4.1h8c-1.4-1-2.3-2.4-2.6-4.1a4.3 4.3 0 0 0 7.1-3.2C20.5 9.6 15 6.2 12 2z"/>`,
    };
    return `<svg viewBox="0 0 24 24" width="${sz}" height="${sz}" aria-hidden="true">${paths[suit] || paths.S}</svg>`;
  }

  function standardDeck(shuffleFn) {
    const suits = ['H', 'D', 'C', 'S'];
    const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    const d = [];
    suits.forEach((s) => ranks.forEach((r, idx) => d.push({ suit: s, rank: r, val: idx + 1 })));
    return shuffleFn(d);
  }

  function playingCardHtml(card, opts) {
    const o = opts || {};
    if (o.faceDown) {
      return `<div class="cl-playing-card is-back${o.cls ? ' ' + o.cls : ''}" ${o.attr || ''} style="display:inline-flex;align-items:center;justify-content:center;width:${o.w || 66}px;height:${o.h || 96}px;border-radius:12px;border:1.5px solid rgba(244,195,92,.48);background:repeating-linear-gradient(45deg,rgba(244,195,92,.12) 0px,rgba(244,195,92,.12) 2px,transparent 2px,transparent 9px),linear-gradient(145deg,#7C1D2A,#49101B);color:#F6CF75;font-family:var(--font-display,Georgia,serif);font-weight:700;font-size:20px;box-shadow:0 10px 22px -6px rgba(0,0,0,.55);">✦</div>`;
    }
    const isRed = card.suit === 'H' || card.suit === 'D';
    const col = isRed ? '#DC2626' : '#0F172A';
    return `<button type="button" class="cl-playing-card${o.selected ? ' is-selected' : ''}${o.playable ? ' is-playable' : ''}${o.cls ? ' ' + o.cls : ''}" ${o.attr || ''} style="width:${o.w || 68}px;height:${o.h || 98}px;border-radius:12px;border:${o.selected ? '2.5px solid #F59E0B' : '1px solid rgba(15,23,42,.18)'};background:#FFFFFF;color:${col};display:inline-flex;flex-direction:column;justify-content:space-between;padding:5px 6px;font-weight:800;cursor:${o.disabled ? 'default' : 'pointer'};box-shadow:${o.selected ? '0 14px 28px -6px rgba(245,158,11,.45)' : '0 10px 20px -6px rgba(0,0,0,.38)'};transform:${o.selected ? 'translateY(-8px)' : 'none'};vertical-align:top;line-height:1;">
      <span style="text-align:left;font-size:14px;">${card.rank}</span>
      <span style="display:flex;justify-content:center;">${suitSvg(card.suit, 24)}</span>
      <span style="text-align:right;font-size:12px;transform:rotate(180deg);">${card.rank}</span>
    </button>`;
  }

  function hamming(a, b) {
    if (a.length !== b.length) return 99;
    let d = 0;
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++;
    return d;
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

  // Fallback mini word banks for resilience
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

  const LADDERS = [
    ['COLD', 'CORD', 'CARD', 'WARD', 'WARM'],
    ['HEAD', 'HEAL', 'TEAL', 'TELL', 'TALL'],
    ['BOOK', 'COOK', 'COOL', 'POOL', 'TOOL'],
    ['GAME', 'GATE', 'LATE', 'LAKE', 'LIKE'],
    ['TIME', 'TAME', 'FAME', 'FARE', 'CARE'],
    ['PLAY', 'CLAY', 'CLAN', 'PLAN'],
    ['WORD', 'WARD', 'WARM', 'FARM', 'FIRM'],
    ['FIRE', 'FINE', 'DINE', 'DIVE', 'FIVE'],
    ['SNOW', 'SLOW', 'SLOT', 'PLOT', 'PLOW'],
    ['DARK', 'BARK', 'BANK', 'BACK', 'PACK'],
    ['LOVE', 'LIVE', 'GIVE', 'GAVE', 'CAVE'],
    ['WIND', 'MIND', 'FIND', 'FINE', 'LINE'],
    ['FISH', 'WISH', 'WASH', 'CASH', 'CAST'],
    ['MOON', 'MOOD', 'WOOD', 'WORD', 'WARD'],
    ['GOLD', 'HOLD', 'BOLD', 'BALD', 'BALL'],
    ['RAIN', 'PAIN', 'PAIR', 'FAIR', 'FAIL'],
    ['STAR', 'STAY', 'SWAY', 'AWAY'],
    ['LAMP', 'CAMP', 'CARP', 'CART', 'PART'],
    ['FLAT', 'FLAP', 'CLAP', 'SLAP', 'SLIP'],
    ['HARD', 'HARE', 'CARE', 'CURE', 'CORE'],
    ['CLAY', 'CLAP', 'SLAP', 'SOAP', 'SOAR'],
    ['SING', 'RING', 'RANG', 'SANG', 'SAND'],
    ['SHIP', 'SHOP', 'SHOT', 'SLOT', 'SLOW'],
    ['BOAT', 'COAT', 'COAL', 'FOAL', 'FOAM'],
    ['BEAR', 'BEAT', 'HEAT', 'HEAD', 'HEAL'],
    ['KING', 'RING', 'WING', 'WIND', 'WINE'],
    ['WORK', 'FORK', 'FORM', 'FOAM', 'ROAM'],
    ['SEED', 'NEED', 'FEED', 'FEEL', 'FELL'],
    ['LAND', 'LANE', 'LINE', 'LIME', 'TIME'],
    ['MILK', 'MILE', 'TILE', 'TALE', 'TALL'],
    ['SOFT', 'SORT', 'PORT', 'POST', 'PAST'],
    ['JUMP', 'BUMP', 'PUMP', 'LUMP', 'LAMP'],
    ['ROCK', 'LOCK', 'LUCK', 'DUCK', 'DUSK'],
    ['WOOD', 'GOOD', 'FOOD', 'FOOL', 'COOL'],
    ['PATH', 'MATH', 'MOTH', 'BOTH', 'BATH'],
  ];

  // [prompt, [accepted EN synonyms], zhPrompt, [accepted ZH]]
  const OPPOSITES = [
    ['HOT', ['COLD', 'COOL', 'CHILLY', 'ICY', 'FREEZING'], '热', ['冷', '凉', '冰']],
    ['DAY', ['NIGHT', 'EVENING', 'DARK'], '白天', ['夜晚', '黑夜', '晚上']],
    ['UP', ['DOWN', 'BELOW', 'LOW'], '上', ['下', '低']],
    ['FAST', ['SLOW', 'SLUGGISH', 'GRADUAL'], '快', ['慢', '缓']],
    ['EARLY', ['LATE', 'TARDY', 'DELAYED'], '早', ['晚', '迟']],
    ['LOUD', ['QUIET', 'SILENT', 'SOFT', 'MUTE'], '吵', ['静', '安静', '轻声']],
    ['OPEN', ['CLOSED', 'SHUT', 'LOCKED'], '开', ['关', '闭', '锁']],
    ['LIGHT', ['HEAVY', 'DARK', 'DIM', 'WEIGHTY'], '轻', ['重', '暗', '黑']],
    ['FULL', ['EMPTY', 'VACANT', 'HOLLOW'], '满', ['空']],
    ['SWEET', ['SOUR', 'BITTER', 'TART'], '甜', ['酸', '苦']],
    ['SOFT', ['HARD', 'FIRM', 'TOUGH', 'RIGID'], '软', ['硬', '坚硬']],
    ['DRY', ['WET', 'DAMP', 'MOIST', 'SOAKED'], '干', ['湿', '潮']],
    ['BRIGHT', ['DIM', 'DARK', 'DULL', 'GLOOMY'], '明亮', ['昏暗', '暗', '暗淡']],
    ['BRAVE', ['SHY', 'TIMID', 'SCARED', 'AFRAID', 'COWARDLY'], '勇敢', ['胆小', '害羞', '怯懦']],
    ['SMOOTH', ['ROUGH', 'BUMPY', 'COARSE', 'UNEVEN'], '光滑', ['粗糙', '凹凸']],
    ['WILD', ['TAME', 'CALM', 'DOMESTIC', 'GENTLE'], '狂野', ['温顺', '驯服', '温和']],
    ['ANCIENT', ['MODERN', 'NEW', 'RECENT', 'FRESH'], '古老', ['现代', '新']],
    ['DEEP', ['SHALLOW', 'FLAT', 'HIGH'], '深', ['浅']],
    ['CALM', ['STORMY', 'WILD', 'CHAOTIC', 'ANXIOUS', 'ROUGH'], '平静', ['暴躁', '汹涌', '波涛']],
    ['WIDE', ['NARROW', 'THIN', 'TIGHT', 'SLIM'], '宽', ['窄', '细', '紧']],
    ['NORTH', ['SOUTH'], '北', ['南']],
    ['RISE', ['FALL', 'DROP', 'SINK', 'DESCEND'], '升', ['降', '落', '沉']],
    ['START', ['FINISH', 'END', 'STOP', 'QUIT', 'CONCLUDE'], '开始', ['结束', '停止', '终点']],
    ['GIVE', ['TAKE', 'KEEP', 'RECEIVE', 'GRAB'], '给', ['拿', '取', '收']],
    ['BIG', ['SMALL', 'LITTLE', 'TINY', 'MINI'], '大', ['小', '微']],
    ['HIGH', ['LOW', 'SHORT'], '高', ['低', '矮']],
    ['TALL', ['SHORT', 'LOW', 'TINY'], '高大', ['矮', '短', '小']],
    ['LONG', ['SHORT', 'BRIEF'], '长', ['短']],
    ['OLD', ['NEW', 'YOUNG', 'FRESH'], '旧', ['新', '年轻']],
    ['RICH', ['POOR', 'BROKE', 'NEEDY'], '富有', ['贫穷', '穷']],
    ['HAPPY', ['SAD', 'UNHAPPY', 'GLUM', 'BLUE'], '开心', ['难过', '悲伤', '伤心']],
    ['WIN', ['LOSE', 'FAIL', 'DEFEAT'], '赢', ['输', '败']],
    ['PUSH', ['PULL', 'DRAG', 'TUG'], '推', ['拉', '拽']],
    ['LEFT', ['RIGHT'], '左', ['右']],
    ['EAST', ['WEST'], '东', ['西']],
    ['FIRST', ['LAST', 'FINAL', 'END'], '第一', ['最后', '末']],
    ['LOVE', ['HATE', 'LOATHE', 'DISLIKE'], '爱', ['恨', '讨厌']],
    ['GOOD', ['BAD', 'POOR', 'EVIL', 'AWFUL'], '好', ['坏', '差']],
    ['TRUE', ['FALSE', 'WRONG', 'FAKE', 'UNTRUE'], '真', ['假', '错']],
    ['SAFE', ['UNSAFE', 'RISKY', 'DANGEROUS'], '安全', ['危险']],
    ['CLEAN', ['DIRTY', 'MESSY', 'FILTHY', 'DUSTY'], '干净', ['脏', '乱']],
    ['STRONG', ['WEAK', 'FRAIL', 'FEEBLE'], '强', ['弱']],
    ['SHARP', ['DULL', 'BLUNT', 'FLAT'], '锋利', ['钝']],
    ['THICK', ['THIN', 'SLIM', 'FINE'], '厚', ['薄', '细']],
    ['FRONT', ['BACK', 'REAR', 'BEHIND'], '前', ['后']],
    ['IN', ['OUT', 'OUTSIDE'], '里', ['外']],
    ['NEAR', ['FAR', 'DISTANT', 'AWAY'], '近', ['远']],
    ['BEST', ['WORST', 'LEAST'], '最好', ['最差']],
    ['BUY', ['SELL'], '买', ['卖']],
    ['ADD', ['SUBTRACT', 'REMOVE', 'MINUS', 'DROP'], '加', ['减']],
    ['BORROW', ['LEND', 'LOAN', 'RETURN'], '借入', ['借出', '还']],
    ['LAUGH', ['CRY', 'WEEP', 'SOB'], '笑', ['哭']],
    ['AWAKE', ['ASLEEP', 'SLEEPING', 'SLEEPY'], '清醒', ['睡着', '沉睡']],
    ['SOLID', ['LIQUID', 'GAS', 'SOFT', 'HOLLOW'], '固体', ['液体', '气体', '空心']],
    ['FLOAT', ['SINK', 'DIVE', 'DROP'], '浮', ['沉']],
    ['SIMPLE', ['COMPLEX', 'HARD', 'TRICKY', 'FANCY'], '简单', ['复杂', '难']],
    ['POLITE', ['RUDE', 'MEAN', 'BLUNT'], '礼貌', ['粗鲁', '无礼']],
    ['BUSY', ['IDLE', 'FREE', 'LAZY', 'CALM'], '忙', ['闲', '空']],
    ['FRESH', ['STALE', 'OLD', 'ROTTEN', 'SOUR'], '新鲜', ['陈旧', '腐烂', '不新鲜']],
    ['ALWAYS', ['NEVER', 'RARELY', 'SELDOM'], '总是', ['从不', '绝不']],
    ['HERO', ['VILLAIN', 'FOE', 'ENEMY'], '英雄', ['反派', '恶棍']],
    ['PEACE', ['WAR', 'CHAOS', 'FIGHT', 'CONFLICT'], '和平', ['战争', '混乱']],
    ['BUILD', ['BREAK', 'DESTROY', 'WRECK', 'DEMOLISH'], '建造', ['破坏', '摧毁']],
    ['BEGIN', ['END', 'FINISH', 'STOP', 'CEASE'], '开始', ['结束', '终止']],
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

  const MEMORY_ICONS = [
    { id: 'star', label: 'Star', color: '#D97706', path: '<path d="M12 2l2.9 6.3L22 9.2l-5 4.9 1.2 6.9L12 17.7 5.8 21 7 14.1 2 9.2l7.1-.9z"/>' },
    { id: 'heart', label: 'Heart', color: '#C2412D', path: '<path d="M12 21s-7.5-4.7-9.6-9.2C.9 8.5 2.7 4.8 6.4 4.3c2-.3 4 .7 5.6 2.7 1.6-2 3.6-3 5.6-2.7 3.7.5 5.5 4.2 4 7.5C19.5 16.3 12 21 12 21z"/>' },
    { id: 'moon', label: 'Moon', color: '#1D4ED8', path: '<path d="M21 13.4A9 9 0 0 1 10.6 3a7 7 0 1 0 10.4 10.4z"/>' },
    { id: 'leaf', label: 'Leaf', color: '#147052', path: '<path d="M19 3C11 3 5 8 5 16l-2 4 2 1 2-3c7 0 12-5 12-15z"/>' },
    { id: 'bolt', label: 'Bolt', color: '#B45309', path: '<path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z"/>' },
    { id: 'gem', label: 'Gem', color: '#6D28D9', path: '<path d="M6 3h12l4 6-10 12L2 9l4-6z"/>' },
    { id: 'sun', label: 'Sun', color: '#EA580C', path: '<circle cx="12" cy="12" r="5"/><path d="M12 1v3M12 20v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M1 12h3M20 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>' },
    { id: 'anchor', label: 'Anchor', color: '#0F766E', path: '<path d="M12 2a2.5 2.5 0 0 1 1 4.8V9h4v2h-4v8.8a6 6 0 0 0 5-5.8h2a8 8 0 0 1-16 0h2a6 6 0 0 0 5 5.8V11H7V9h4V6.8A2.5 2.5 0 0 1 12 2z"/>' },
  ];

  // =========================================================================
  // E06 — TEAM WORDS & CLUE GRIDS (10 variants)
  // =========================================================================

  window.CL_ENGINES['E06'] = function (areaEl, game, ctx) {
    const clean = createCleanup();
    const v = (game.engineConfig && game.engineConfig.variant) || 'spy_grid_25';
    const t = ctx.t;
    const esc = ctx.esc;
    const latinAgentPool = (ctx.decks.agentWords && ctx.decks.agentWords.length >= 25)
      ? ctx.decks.agentWords
      : FALLBACK_WORDS;
    const zhAgentPool = (ctx.lang === 'zh' && Array.isArray(ctx.decks.agentWordsZh) && ctx.decks.agentWordsZh.length >= 25)
      ? ctx.decks.agentWordsZh
      : null;
    const agentPool = zhAgentPool || latinAgentPool;
    const prioSet = customPrioritySet(ctx);

    // -----------------------------------------------------------------------
    // 1. spy_grid_25 — 25-Card Agent Grid with Spymaster Key & Async Relay
    // -----------------------------------------------------------------------
    if (v === 'spy_grid_25') {
      const incomingAsync = ctx.activeAsync && (ctx.activeAsync.slug === game.slug || ctx.activeAsync.slug === 'agent-grid') && ctx.activeAsync.boardState ? ctx.activeAsync : null;
      let asyncUsed = false;
      const aiHintsOn = hr(ctx, 'aiHints', true) !== false;
      const turnClockRaw = hr(ctx, 'turnClock', 'off');
      const turnClockMax = (turnClockRaw === 90 || turnClockRaw === '90') ? 90 : ((turnClockRaw === 120 || turnClockRaw === '120') ? 120 : 0);
      let agClockLeft = turnClockMax;
      if (turnClockMax > 0) {
        clean.setInterval(() => {
          if (!state || state.winner) return;
          if (agClockLeft > 0) {
            agClockLeft--;
            const el = areaEl.querySelector('#agTurnClockPill');
            if (el) el.textContent = fmtTime(agClockLeft);
            if (agClockLeft === 0) {
              state.turn = state.turn === 'blue' ? 'red' : 'blue';
              agClockLeft = turnClockMax;
              sfx(ctx, 'buzz');
              render();
            }
          }
        }, 1000);
      }
      const live = liveOf(ctx);
      const roleMode = liveRole(ctx);
      const isLiveHost = roleMode === 'host' && !!live;
      const isLiveRemote = (roleMode === 'controller' || roleMode === 'audience' || roleMode === 'tv') && !!live;
      const myId = liveMyId(ctx);
      let spyArmed = false;
      let agTeamStreak = 0;
      let agBestStreak = 0;
      let agMistakes = 0;
      let agStartedAt = Date.now();
      let agSeq = 0;
      let remotePub = null;
      let remotePriv = null;
      let state;
      const CB_SYM = { blue: '▲', red: '◆', neutral: '●', trap: '✕' };
      function syncPrintPayload() {
        try {
          if (typeof window !== 'undefined' && state && Array.isArray(state.words)) {
            window.__CL_ACTIVE_PRINT_PAYLOAD__ = { type: 'agent-grid', words: state.words.slice(), roles: state.roles.slice(), turn: state.turn };
          }
        } catch (_) {}
      }
      function clearPrintPayload() {
        try { if (typeof window !== 'undefined' && window.__CL_ACTIVE_PRINT_PAYLOAD__ && window.__CL_ACTIVE_PRINT_PAYLOAD__.type === 'agent-grid') window.__CL_ACTIVE_PRINT_PAYLOAD__ = null; } catch (_) {}
      }

      function publicSnapshot() {
        const revealedRoles = state.roles.map((r, i) => (state.revealed[i] || state.winner) ? r : null);
        return {
          phase: state.winner ? 'over' : 'play',
          words: state.words,
          revealed: state.revealed,
          revealedRoles,
          turn: state.turn,
          winner: state.winner,
          lostTrap: state.lostTrap,
          activeClue: state.activeClue,
          guessesLeft: state.guessesLeft,
          clueHistory: state.clueHistory.slice(0, 8),
          lastFlippedIdx: state.lastFlippedIdx,
          blueLeft: counts().blue,
          redLeft: counts().red,
          blueSpyId: state.blueSpyId || null,
          redSpyId: state.redSpyId || null,
        };
      }
      function pushLiveSync() {
        if (!isLiveHost || !state) return;
        const priv = {};
        if (state.blueSpyId) priv[state.blueSpyId] = { isSpymaster: true, team: 'blue', keycard: state.roles };
        if (state.redSpyId) priv[state.redSpyId] = { isSpymaster: true, team: 'red', keycard: state.roles };
        try { live.broadcastStage(game.slug || 'agent-grid', publicSnapshot(), priv); } catch (_) {}
      }

      function newBoard() {
        agClockLeft = turnClockMax;
        spyArmed = false;
        agTeamStreak = 0;
        agBestStreak = 0;
        agMistakes = 0;
        agStartedAt = Date.now();
        if (!asyncUsed && incomingAsync) {
          asyncUsed = true;
          const bs = incomingAsync.boardState;
          const wArr = Array.isArray(bs.words) && bs.words.length === 25 ? bs.words.slice() : agentPool.slice(0, 25);
          const rArr = Array.isArray(bs.keycard) && bs.keycard.length === 25 ? bs.keycard.slice() : (Array.isArray(bs.roles) && bs.roles.length === 25 ? bs.roles.slice() : []);
          const revArr = Array.isArray(bs.revealed) && bs.revealed.length === 25 ? bs.revealed.slice() : Array(25).fill(false);
          const activeClue = bs.clueWord ? { word: String(bs.clueWord), count: Number(bs.clueCount || 1), team: bs.team === 'red' ? 'red' : 'blue' } : null;
          state = {
            words: wArr,
            roles: rArr.length === 25 ? rArr : ctx.shuffle([...Array(9).fill('blue'), ...Array(8).fill('red'), ...Array(7).fill('neutral'), 'trap']),
            revealed: revArr,
            turn: bs.team === 'red' ? 'red' : 'blue',
            spyKey: false,
            winner: null,
            lostTrap: false,
            clueWord: '',
            clueCount: 1,
            activeClue,
            guessesLeft: activeClue ? activeClue.count + 1 : 0,
            clueHistory: activeClue ? [activeClue] : [],
            lastFlippedIdx: -1,
            fromAsync: incomingAsync,
            blueSpyId: null,
            redSpyId: null,
          };
          render();
          pushLiveSync();
          return;
        }
        const blueStarts = Math.random() < 0.5;
        const prioWords = agentPool.filter((w) => prioSet.has(String(w).trim()));
        const restWords = ctx.shuffle(agentPool.filter((w) => !prioSet.has(String(w).trim())));
        const words = ctx.shuffle([...prioWords.slice(0, 10), ...restWords].slice(0, 25));
        const roles = ctx.shuffle([
          ...Array(blueStarts ? 9 : 8).fill('blue'),
          ...Array(blueStarts ? 8 : 9).fill('red'),
          ...Array(7).fill('neutral'),
          'trap',
        ]);
        state = {
          words,
          roles,
          revealed: Array(25).fill(false),
          turn: blueStarts ? 'blue' : 'red',
          spyKey: false,
          winner: null,
          lostTrap: false,
          clueWord: '',
          clueCount: 1,
          activeClue: null,
          guessesLeft: 0,
          clueHistory: [],
          lastFlippedIdx: -1,
          blueSpyId: null,
          redSpyId: null,
        };
        render();
        pushLiveSync();
      }
      function counts() {
        let blue = 0, red = 0;
        state.roles.forEach((r, i) => {
          if (!state.revealed[i]) {
            if (r === 'blue') blue++;
            if (r === 'red') red++;
          }
        });
        return { blue, red };
      }

      function applyClueWord(rawWord, countNum, teamOverride) {
        const w = String(rawWord || '').trim().toUpperCase().slice(0, 18);
        if (!w || !state || state.winner) return false;
        const clash = state.words.some((bw, i) => !state.revealed[i] && bw.toUpperCase() === w);
        if (clash) {
          state.clueWarn = t(`"${w}" is on the board — pick a different clue word!`, `「${w}」就在棋盘未翻开的词里，请换一个线索词！`);
          sfx(ctx, 'error');
          render();
          return false;
        }
        const cnt = Math.max(1, Math.min(5, Number(countNum) || 1));
        state.clueWarn = '';
        state.activeClue = { word: w, count: cnt, team: teamOverride || state.turn };
        state.guessesLeft = cnt + 1;
        state.clueHistory.unshift(state.activeClue);
        state.clueWord = '';
        state.lastFlippedIdx = -1;
        sfx(ctx, 'tap');
        render();
        pushLiveSync();
        return true;
      }

      function flipCardAt(idx, sourceEl) {
        if (!state || state.revealed[idx] || state.winner) return;
        state.revealed[idx] = true;
        state.lastFlippedIdx = idx;
        const role = state.roles[idx];
        const hadClue = !!state.activeClue && state.guessesLeft > 0;
        if (hadClue) state.guessesLeft = Math.max(0, state.guessesLeft - 1);
        sfx(ctx, 'cardSnap', 'flip');
        haptic(ctx, 14);
        if (role === 'trap') {
          state.winner = state.turn === 'blue' ? 'red' : 'blue';
          state.lostTrap = true;
          agTeamStreak = 0;
          atmoShake(ctx, 12, 420);
          atmoBurst(ctx, sourceEl || areaEl, 'crimson');
          const a = atmoOf(ctx);
          if (a && typeof a.flash === 'function') a.flash('185,28,28', 0.34, 460);
          hostQuip(ctx, 'shock', 'BLACK TRAP! Everybody freeze.', '踩中黑色陷阱！全场屏息！', { force: true });
          sfx(ctx, 'buzzer', 'error');
          finishRound(ctx, { winner: state.winner, trap: true });
          recMatch(ctx, game, { won: false, score: 0 });
          pushLiveSync();
          clean.setTimeout(() => victory(ctx, {
            slug: game.slug, engine: 'E06', gameName: game.name,
            headline: state.winner === 'blue' ? t('Blue Team Wins on a Trap!', '蓝队险胜！') : t('Red Team Wins on a Trap!', '红队险胜！'),
            statLabel: t('Agents Left', '剩余特工'),
            statValue: `${counts().blue} vs ${counts().red}`,
            awardTitle: t('Shadow Sweeper', '暗影避险官'),
            turnsUsed: state.clueHistory.length || 1,
            mistakes: agMistakes + 1,
            streak: agBestStreak,
            elapsedSec: Math.max(1, Math.round((Date.now() - agStartedAt) / 1000)),
            winnerName: state.winner === 'blue' ? t('Blue Team', '蓝队') : t('Red Team', '红队'),
          }), 1600);
        } else {
          const c = counts();
          if (c.blue === 0) {
            state.winner = 'blue';
            atmoBurst(ctx, sourceEl || areaEl, 'gold');
            atmoBurst(ctx, null, 'gold');
            sfx(ctx, 'crowdCheer', 'win');
            hostQuip(ctx, 'celebrate', 'Blue Team cleared the board cleanly!', '蓝队干净利落清空棋盘！', { force: true });
            award(ctx, 0, 5);
            burst(ctx, areaEl);
            finishRound(ctx, { winner: 'blue' });
            recMatch(ctx, game, { won: true, score: 5 });
            pushLiveSync();
            clean.setTimeout(() => victory(ctx, {
              slug: game.slug, engine: 'E06', gameName: game.name,
              headline: t('Blue Team Cleared the Grid!', '蓝队清空全部特工！'),
              statLabel: t('Blue / Red Left', '蓝/红剩余'),
              statValue: `0 / ${c.red}`,
              awardTitle: t('Master Spymaster', '王牌情报官'),
              turnsUsed: state.clueHistory.length || 1,
              mistakes: agMistakes,
              streak: agBestStreak,
              elapsedSec: Math.max(1, Math.round((Date.now() - agStartedAt) / 1000)),
              winnerName: t('Blue Team', '蓝队'),
            }), 900);
          } else if (c.red === 0) {
            state.winner = 'red';
            atmoBurst(ctx, sourceEl || areaEl, 'gold');
            atmoBurst(ctx, null, 'gold');
            sfx(ctx, 'crowdCheer', 'win');
            hostQuip(ctx, 'celebrate', 'Red Team swept every operative!', '红队横扫全场特工！', { force: true });
            award(ctx, Math.min(1, playersOf(ctx).length - 1), 5);
            burst(ctx, areaEl);
            finishRound(ctx, { winner: 'red' });
            recMatch(ctx, game, { won: false, score: 0 });
            pushLiveSync();
            clean.setTimeout(() => victory(ctx, {
              slug: game.slug, engine: 'E06', gameName: game.name,
              headline: t('Red Team Cleared the Grid!', '红队清空全部特工！'),
              statLabel: t('Red / Blue Left', '红/蓝剩余'),
              statValue: `0 / ${c.blue}`,
              awardTitle: t('Master Spymaster', '王牌情报官'),
              turnsUsed: state.clueHistory.length || 1,
              mistakes: agMistakes,
              streak: agBestStreak,
              elapsedSec: Math.max(1, Math.round((Date.now() - agStartedAt) / 1000)),
              winnerName: t('Red Team', '红队'),
            }), 900);
          } else if (role !== state.turn) {
            agTeamStreak = 0;
            agMistakes++;
            const enemyHit = role === 'blue' || role === 'red';
            state.turn = state.turn === 'blue' ? 'red' : 'blue';
            state.activeClue = null;
            state.guessesLeft = 0;
            atmoBurst(ctx, sourceEl || areaEl, role === 'neutral' ? 'emerald' : 'spark');
            sfx(ctx, 'wrong', 'buzz');
            if (enemyHit) hostQuip(ctx, 'roast', 'Special delivery for the other team!', '给对面送了一份大礼！');
            else hostQuip(ctx, 'idle', 'Bystander! Turn passes.', '翻到路人，换队行动。');
          } else {
            agTeamStreak++;
            if (agTeamStreak > agBestStreak) agBestStreak = agTeamStreak;
            atmoBurst(ctx, sourceEl || areaEl, 'gold');
            sfx(ctx, 'correct', 'tap');
            if (agTeamStreak >= 2) hostQuip(ctx, 'hype', `${agTeamStreak} in a row — agents on fire!`, `连中 ${agTeamStreak} 张，情报大爆发！`);
            if (hadClue && state.guessesLeft === 0) {
              state.turn = state.turn === 'blue' ? 'red' : 'blue';
              state.activeClue = null;
              state.clueWarn = t('Out of guesses — turn passed automatically.', '猜测次数用尽，已自动换队。');
            }
          }
          pushLiveSync();
        }
        render();
      }

      // Remote phone controller / audience / TV renderer
      function renderRemoteView() {
        const pub = remotePub;
        if (!pub) {
          areaEl.innerHTML = `<div class="cl-phone-ctrl">${liveShell(live, { title: game.name, role: roleMode, t })}<div class="cl-panel" style="text-align:center;padding:32px 20px;">${t('Waiting for the Host to deal the 25-card grid…', '等待房主派发 25 张特工词卡…')}</div></div>`;
          return;
        }
        const isSpy = !!(remotePriv && remotePriv.isSpymaster && Array.isArray(remotePriv.keycard));
        const spyTeam = isSpy ? remotePriv.team : null;
        const canSend = roleMode === 'controller';
        const roleBg = {
          blue: 'background:#1E4D7B;border-color:#60A5FA;color:#F8FAFC;',
          red: 'background:#8A2424;border-color:#F87171;color:#FEF2F2;',
          neutral: 'background:#DDD2BE;border-color:#A8987F;color:#241E18;',
          trap: 'background:#09070E;border-color:#F59E0B;color:#FDE68A;',
        };
        const spyDot = { blue: '#3B82F6', red: '#EF4444', neutral: '#9A8B76', trap: '#F59E0B' };
        const gridHtml = `<div class="cl-agent-board" style="gap:7px;">
          ${(pub.words || []).map((w, i) => {
            const rev = pub.revealed && pub.revealed[i];
            const pubRole = pub.revealedRoles ? pub.revealedRoles[i] : null;
            const privRole = isSpy ? remotePriv.keycard[i] : null;
            const showRole = rev ? pubRole : (isSpy ? privRole : null);
            const inline = rev && pubRole
              ? roleBg[pubRole]
              : (isSpy && privRole
                ? `background:#F6EDD8;color:#1A1410;border:1.5px solid rgba(184,138,56,.46);border-top:5px solid ${spyDot[privRole]};`
                : 'background:#F6EDD8;color:#1A1410;border:1.5px solid rgba(184,138,56,.44);');
            return `<button type="button" class="cl-agent-card cl-spy-card${rev ? ' is-revealed' : ''}" data-ri="${i}" style="font-weight:800;border-radius:11px;min-height:52px;${inline}"${rev || pub.winner || !canSend || isSpy ? ' disabled' : ''}><span>${esc(w)}</span>${showRole && rev ? `<span class="cl-cb-sym" aria-hidden="true" style="position:absolute;top:5px;right:6px;font-size:10px;font-weight:900;">${CB_SYM[showRole] || '●'}</span>` : ''}${showRole && !rev && isSpy ? `<span class="cl-cb-sym" aria-hidden="true" style="position:absolute;top:4px;left:5px;font-size:10px;font-weight:900;color:${spyDot[showRole]};">${CB_SYM[showRole] || '●'}</span><span style="position:absolute;top:5px;right:5px;width:8px;height:8px;border-radius:50%;background:${spyDot[showRole]};"></span>` : ''}</button>`;
          }).join('')}
        </div>`;
        if (roleMode === 'tv') {
          const isBlue = pub.turn === 'blue';
          const tvBg = pub.winner ? '#FEF3C7' : (isBlue ? 'linear-gradient(90deg,#132E47,#1E4D7B)' : 'linear-gradient(90deg,#4A171A,#8A2424)');
          const tvInk = pub.winner ? '#1B1525' : '#F8FAFC';
          const tvStatus = pub.winner
            ? t(`${pub.winner === 'blue' ? 'Blue' : 'Red'} Team wins!`, `${pub.winner === 'blue' ? '蓝队' : '红队'}获胜！`)
            : t(`${isBlue ? 'Blue' : 'Red'} Team's Turn`, `轮到${isBlue ? '蓝队' : '红队'}行动`);
          const ticker = (pub.clueHistory || []).length
            ? `<div style="display:flex;gap:8px;overflow-x:auto;padding:8px 10px;margin-top:10px;border-radius:12px;background:rgba(9,24,19,0.78);border:1px solid rgba(212,168,83,0.34);">${pub.clueHistory.slice(0, 6).map((h) => `<span class="cl-pill" style="background:${h.team === 'blue' ? '#132E47' : '#4A171A'};color:${h.team === 'blue' ? '#BFDBFE' : '#FECACA'};border:1px solid ${h.team === 'blue' ? '#60A5FA' : '#F87171'};white-space:nowrap;">${h.team === 'blue' ? t('BLUE', '蓝') : t('RED', '红')} · ${esc(h.word)} (${h.count})</span>`).join('')}</div>`
            : '';
          areaEl.innerHTML = `<div style="max-width:1180px;margin:0 auto;width:100%;">
            <div class="cl-status-banner" style="margin-bottom:10px;background:${tvBg};color:${tvInk};border:2px solid #D4A853;font-size:20px;font-weight:900;justify-content:space-between;flex-wrap:wrap;gap:10px;">
              <span>✦ ${esc(tvStatus)}</span>
              <span>${t('Blue', '蓝')} ${pub.blueLeft} &nbsp;|&nbsp; ${t('Red', '红')} ${pub.redLeft}</span>
              ${pub.activeClue ? `<span style="color:#FDE68A;">${esc(pub.activeClue.word)} · ${pub.activeClue.count}</span>` : ''}
            </div>
            ${gridHtml}
            ${ticker}
          </div>`;
          return;
        }
        const clueBar = isSpy && canSend && !pub.winner
          ? `<div class="cl-panel" style="margin-top:10px;padding:12px;background:rgba(9,24,19,0.82);border:1px solid rgba(212,168,83,0.42);color:#F7F0E4;">
              <div style="font-size:11px;font-weight:900;letter-spacing:.12em;color:#FBE4A2;margin-bottom:6px;">${t(`SPYMASTER (${(spyTeam || '').toUpperCase()})`, `队长视角（${spyTeam === 'blue' ? '蓝队' : '红队'}）`)}</div>
              <div style="display:flex;gap:6px;">
                <input class="cl-input" id="agRemClue" placeholder="${t('Clue word…', '输入线索…')}" style="flex:1;min-width:0;background:rgba(9,24,19,.9);color:#F7F0E4;border:1px solid rgba(212,168,83,.45);">
                <select id="agRemCnt" class="cl-input" style="width:60px;background:rgba(9,24,19,.9);color:#F7F0E4;">${[1,2,3,4,5].map((n) => `<option value="${n}">${n}</option>`).join('')}</select>
                <button type="button" class="cl-btn cl-btn-primary cl-btn-sm" id="agRemSend">${t('Send', '发送')}</button>
              </div>
            </div>`
          : '';
        areaEl.innerHTML = `<div class="cl-phone-ctrl">
          ${liveShell(live, { title: game.name, role: roleMode, t })}
          <div class="cl-status-banner" style="margin-bottom:8px;background:rgba(9,24,19,0.82);color:#F7F0E4;border:1px solid rgba(212,168,83,0.4);">${pub.activeClue ? `${esc(pub.activeClue.word)} · ${pub.activeClue.count} (${pub.guessesLeft || 0} ${t('left', '余')})` : t(`${pub.turn === 'blue' ? 'Blue' : 'Red'} Team's turn`, `轮到${pub.turn === 'blue' ? '蓝队' : '红队'}`)}</div>
          ${canSend && !isSpy && !pub.winner ? `<div style="display:flex;gap:6px;margin-bottom:8px;">
            <button type="button" class="cl-btn cl-btn-sm" data-claim="blue" style="flex:1;background:#1E4D7B;color:#F8FAFC;">${t('Blue Spymaster', '认领蓝队长')}</button>
            <button type="button" class="cl-btn cl-btn-sm" data-claim="red" style="flex:1;background:#8A2424;color:#FEF2F2;">${t('Red Spymaster', '认领红队长')}</button>
          </div>` : ''}
          ${gridHtml}
          ${clueBar}
          ${canSend && !pub.winner ? `<button type="button" class="cl-btn cl-btn-sm" id="agRemEnd" style="width:100%;margin-top:8px;background:rgba(247,240,228,.12);color:#F7F0E4;border:1px solid rgba(212,168,83,.42);">${t('End Turn', '结束回合')}</button>` : ''}
        </div>`;
        areaEl.querySelectorAll('[data-claim]').forEach((b) => {
          b.onclick = () => { live.sendControllerInput(game.slug || 'agent-grid', 'claim_role', { team: b.dataset.claim }); sfx(ctx, 'tap'); };
        });
        areaEl.querySelectorAll('[data-ri]').forEach((b) => {
          b.onclick = () => { live.sendControllerInput(game.slug || 'agent-grid', 'tap_card', { idx: Number(b.dataset.ri) }); haptic(ctx, 12); };
        });
        const remEnd = areaEl.querySelector('#agRemEnd');
        if (remEnd) remEnd.onclick = () => live.sendControllerInput(game.slug || 'agent-grid', 'end_turn', {});
        const remSend = areaEl.querySelector('#agRemSend');
        if (remSend) remSend.onclick = () => {
          const w = (areaEl.querySelector('#agRemClue')?.value || '').trim();
          const c = Number(areaEl.querySelector('#agRemCnt')?.value || 1);
          if (w) live.sendControllerInput(game.slug || 'agent-grid', 'give_clue', { word: w, count: c });
        };
      }

      if (isLiveRemote) {
        const cached = typeof live.getLastStageSync === 'function' ? live.getLastStageSync(game.slug || 'agent-grid') : null;
        if (cached && cached.state) { remotePub = cached.state; remotePriv = cached.privateState || null; }
        clean.onLive('stage_sync', (msg) => {
          if (!msg || (msg.gameId !== (game.slug || 'agent-grid') && msg.gameId !== 'agent-grid')) return;
          if (typeof msg.seq === 'number' && msg.seq < agSeq) return;
          agSeq = msg.seq || agSeq;
          remotePub = msg.state;
          remotePriv = msg.privateState || null;
          renderRemoteView();
        });
        renderRemoteView();
        return () => { clearPrintPayload(); clean.dispose(); };
      }
      if (isLiveHost) {
        clean.onLive('controller_input', (msg) => {
          if (!msg || !state || (msg.gameId !== (game.slug || 'agent-grid') && msg.gameId !== 'agent-grid')) return;
          const p = msg.payload || {};
          if (msg.action === 'claim_role' && (p.team === 'blue' || p.team === 'red')) {
            if (p.team === 'blue') state.blueSpyId = msg.fromId;
            else state.redSpyId = msg.fromId;
            pushLiveSync();
            render();
          } else if (msg.action === 'give_clue') {
            applyClueWord(p.word, p.count, msg.fromId === state.blueSpyId ? 'blue' : (msg.fromId === state.redSpyId ? 'red' : state.turn));
          } else if (msg.action === 'tap_card' && typeof p.idx === 'number' && p.idx >= 0 && p.idx < 25) {
            flipCardAt(p.idx, areaEl.querySelector(`[data-i="${p.idx}"]`) || areaEl);
          } else if (msg.action === 'end_turn') {
            state.turn = state.turn === 'blue' ? 'red' : 'blue';
            state.activeClue = null; state.guessesLeft = 0; state.lastFlippedIdx = -1;
            sfx(ctx, 'tap'); pushLiveSync(); render();
          }
        });
      }

      function render() {
        syncPrintPayload();
        const { blue, red } = counts();
        const statusText = state.winner
          ? (state.lostTrap
            ? vCopy(ctx, 'announcer.E06.trapLoss', 'You Hit the Trap.', '踩到黑色陷阱！') + ' ' + t(`${state.winner === 'blue' ? 'Blue' : 'Red'} Team wins!`, `${state.winner === 'blue' ? '蓝队' : '红队'}获胜！`)
            : t(`${state.winner === 'blue' ? 'Blue' : 'Red'} Team cleared all agents and wins!`, `${state.winner === 'blue' ? '蓝队' : '红队'}找出全部特工获胜！`))
          : t(`${state.turn === 'blue' ? 'Blue' : 'Red'} Team's turn — tap an agent card`, `轮到${state.turn === 'blue' ? '蓝队' : '红队'} — 点击词卡翻开身份`);
        const roleBg = {
          blue: 'background:#1E4D7B;border-color:#60A5FA;color:#F8FAFC;box-shadow:0 6px 14px -6px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.18);',
          red: 'background:#8A2424;border-color:#F87171;color:#FEF2F2;box-shadow:0 6px 14px -6px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.16);',
          neutral: 'background:#DDD2BE;border-color:#A8987F;color:#241E18;box-shadow:0 4px 10px -6px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.55);',
          trap: 'background:#09070E;border-color:#F59E0B;color:#FDE68A;box-shadow:0 0 18px rgba(245,158,11,.28),inset 0 1px 0 rgba(253,230,138,.22);',
        };
        const spyDot = { blue: '#3B82F6', red: '#EF4444', neutral: '#9A8B76', trap: '#F59E0B' };
        const clueTeamBg = state.activeClue
          ? (state.activeClue.team === 'blue' ? '#153652' : '#5A1B1E')
          : '';
        const clueTeamCol = state.activeClue
          ? (state.activeClue.team === 'blue' ? '#E0F2FE' : '#FEE2E2')
          : '';
        const clueTeamBdr = state.activeClue
          ? (state.activeClue.team === 'blue' ? '#60A5FA' : '#F87171')
          : '';
        const brassTicks = '<span aria-hidden="true" style="position:absolute;top:5px;left:5px;width:7px;height:7px;border-top:1.5px solid #B88A38;border-left:1.5px solid #B88A38;opacity:.72;pointer-events:none;"></span>'
          + '<span aria-hidden="true" style="position:absolute;top:5px;right:5px;width:7px;height:7px;border-top:1.5px solid #B88A38;border-right:1.5px solid #B88A38;opacity:.72;pointer-events:none;"></span>'
          + '<span aria-hidden="true" style="position:absolute;bottom:5px;left:5px;width:7px;height:7px;border-bottom:1.5px solid #B88A38;border-left:1.5px solid #B88A38;opacity:.72;pointer-events:none;"></span>'
          + '<span aria-hidden="true" style="position:absolute;bottom:5px;right:5px;width:7px;height:7px;border-bottom:1.5px solid #B88A38;border-right:1.5px solid #B88A38;opacity:.72;pointer-events:none;"></span>';
        const clueBannerText = state.activeClue
          ? vCopy(ctx, 'announcer.E06.activeClue', 'On the Table: {word} · {count}', '当前线索：{word} · {count}', { word: state.activeClue.word, count: state.activeClue.count })
          : '';
        const guessPips = state.activeClue
          ? Array.from({ length: state.activeClue.count + 1 }, (_, k) => `<span style="width:9px;height:9px;border-radius:50%;display:inline-block;background:${k < state.guessesLeft ? '#FDE047' : 'rgba(255,255,255,.22)'};border:1px solid #92400E;"></span>`).join('')
          : '';
        const mainHtml = `
          ${state.fromAsync ? asyncBannerHtml(state.fromAsync, `Async Clue from ${state.fromAsync.sender || 'Teammate'} — tap matching agent cards!`, `来自 ${state.fromAsync.sender || '队友'} 的接力线索 — 点击词卡猜身份！`, ctx) : ''}
          <div class="cl-status-banner" style="margin-bottom:10px;${state.winner ? 'background:#FEF3C7;color:#1B1525;border:1.5px solid #D4A853;font-weight:800;' : state.clueWarn ? 'background:#5A1B1E;color:#FEE2E2;border:1.5px solid #F87171;font-weight:700;' : 'background:rgba(9,24,19,0.78);color:#F7F0E4;border:1px solid rgba(212,168,83,0.42);'}">${esc(state.clueWarn || statusText)}${state.winner ? ` <button class="cl-btn cl-btn-sm cl-btn-primary" id="agRematch" style="margin-left:8px;">${ico(ctx, 'refresh')} ${vCopy(ctx, 'announcer.E08.rematch', 'Run It Back', '再来一局')}</button>` : ''}</div>
          ${state.activeClue ? `<div class="cl-active-clue-plaque" style="background:${clueTeamBg};color:${clueTeamCol};border:2px solid ${clueTeamBdr};flex-wrap:wrap;"><span style="font-size:15px;">${esc(clueBannerText)}</span><span style="display:inline-flex;align-items:center;gap:4px;">${guessPips}${state.guessesLeft === 1 ? `<span style="font-size:10px;font-weight:900;color:#FDE047;margin-left:4px;">${t('BONUS!', '加猜!')}</span>` : ''}</span><button type="button" id="agClearCluePlaque" aria-label="${t('Clear clue', '清除线索')}" style="border:0;background:transparent;color:inherit;font-weight:900;cursor:pointer;font-size:16px;">×</button></div>` : ''}
          <div class="cl-agent-board" style="gap:9px;">
            ${state.words.map((w, i) => {
              const rev = state.revealed[i];
              const r = state.roles[i];
              const isNewFlip = rev && i === state.lastFlippedIdx;
              const cls = (rev ? ` is-revealed is-${r}` : (state.spyKey ? ` is-peek is-peek-${r}` : '')) + (isNewFlip ? ' cl-card-flip-in' : '');
              const inline = rev
                ? roleBg[r]
                : (state.spyKey
                  ? (r === 'trap'
                    ? 'background:#FFF5DC;color:#1A1410;border:2px solid #0E0A14;border-top:5px solid #D97706;box-shadow:0 6px 14px -5px rgba(0,0,0,.48),inset 0 1px 0 rgba(255,255,255,.85);'
                    : `background:#F6EDD8;color:#1A1410;border:1.5px solid rgba(184,138,56,.46);border-top:5px solid ${spyDot[r]};box-shadow:0 5px 12px -5px rgba(0,0,0,.42),inset 0 1px 0 rgba(255,255,255,.82);`)
                  : 'background:#F6EDD8;color:#1A1410;border:1.5px solid rgba(184,138,56,.44);box-shadow:0 6px 14px -6px rgba(0,0,0,.52),inset 0 1px 0 rgba(255,255,255,.88);');
              const dot = (!rev && state.spyKey)
                ? (r === 'trap'
                  ? `<span class="cl-cb-sym" aria-hidden="true" style="position:absolute;top:5px;left:6px;font-size:10px;font-weight:900;color:#B45309;">${CB_SYM.trap}</span><span aria-label="${t('Trap', '陷阱')}" style="position:absolute;top:6px;right:6px;width:18px;height:18px;border-radius:50%;background:#14101B;border:1.5px solid #FBBF24;color:#FBBF24;font-size:10px;font-weight:900;line-height:1;display:inline-flex;align-items:center;justify-content:center;">✕</span>`
                  : `<span class="cl-cb-sym" aria-hidden="true" style="position:absolute;top:5px;left:6px;font-size:10px;font-weight:900;color:${spyDot[r]};">${CB_SYM[r] || '●'}</span><span style="position:absolute;top:8px;right:8px;width:9px;height:9px;border-radius:50%;background:${spyDot[r]};opacity:.95;"></span>`)
                : (rev
                  ? `<span class="cl-cb-sym" aria-hidden="true" style="position:absolute;top:6px;left:7px;font-size:10px;font-weight:900;opacity:.92;">${CB_SYM[r] || '●'}</span><span style="position:absolute;top:6px;right:7px;font-size:10px;font-weight:900;opacity:.82;">${r === 'blue' ? '◆' : r === 'red' ? '★' : r === 'trap' ? '✕' : '○'}</span>`
                  : '');
              return `<button type="button" class="cl-agent-card cl-spy-card${cls}" data-i="${i}" style="position:relative;font-weight:800;letter-spacing:.03em;border-radius:14px;${inline}"${rev || state.winner ? ' disabled' : ''}>${rev ? '' : brassTicks}${dot}<span>${esc(w)}</span></button>`;
            }).join('')}
          </div>
        `;
        const spyLbl = state.spyKey
          ? t('Hide Spymaster Key', '隐藏队长密匙')
          : (spyArmed ? t('Spymasters Only — Tap to Reveal!', '仅限队长 — 再次点击确认') : t('Spymaster Key', '开启队长密匙'));
        const railHtml = `
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('War-Room Score Tower', '战局记分塔')}</div>
            <div class="cl-tower-score" style="margin-bottom:12px;">
              <div class="cl-tower-box${!state.winner && state.turn === 'blue' ? ' is-turn' : ''}" style="background:#132E47;color:#BFDBFE;border-color:#60A5FA;">
                <div style="font-size:11px;font-weight:800;text-transform:uppercase;color:#BFDBFE;">${t('Blue Left', '蓝队剩余')}</div>
                <div class="cl-tower-num" style="color:#F0F9FF;">${blue}</div>
              </div>
              <div class="cl-tower-box${!state.winner && state.turn === 'red' ? ' is-turn' : ''}" style="background:#4A171A;color:#FECACA;border-color:#F87171;">
                <div style="font-size:11px;font-weight:800;text-transform:uppercase;color:#FECACA;">${t('Red Left', '红队剩余')}</div>
                <div class="cl-tower-num" style="color:#FEF2F2;">${red}</div>
              </div>
            </div>
            <div style="display:grid;gap:8px;">
              ${turnClockMax > 0 ? `<div style="display:flex;align-items:center;justify-content:space-between;padding:6px 10px;border-radius:10px;background:rgba(9,24,19,0.82);border:1px solid rgba(212,168,83,0.42);color:#F7F0E4;font-size:12px;font-weight:800;"><span>${t('Turn Clock', '回合倒计时')}</span><span id="agTurnClockPill" style="font-variant-numeric:tabular-nums;color:${agClockLeft <= 15 ? '#FCA5A5' : '#FBE4A2'};">${fmtTime(agClockLeft)}</span></div>` : ''}
              <button class="cl-btn cl-btn-sm${state.spyKey ? ' cl-btn-primary' : spyArmed ? ' cl-btn-danger' : ''}" id="agSpyBtn" style="width:100%;justify-content:center;${state.spyKey || spyArmed ? '' : 'background:rgba(247,240,228,0.12);color:#F7F0E4;border:1px solid rgba(212,168,83,0.46);'}">${ico(ctx, state.spyKey ? 'eyeOff' : 'eye')} ${spyLbl}</button>
              ${isLiveHost && !state.winner ? `<button class="cl-btn cl-btn-sm cl-btn-gold" id="agAutoSpy" style="width:100%;justify-content:center;">${t('Auto-Assign Spymasters', '一键分配双队长')}</button>` : ''}
              ${aiHintsOn ? `<button class="cl-btn cl-btn-sm cl-btn-gold" id="agAiClue" style="width:100%;justify-content:center;"${state.winner ? ' disabled' : ''}>✦ ${t('AI Spymaster Clue', 'AI 队长给线索')}</button>` : ''}
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                <button class="cl-btn cl-btn-sm" id="agEndTurn" style="background:rgba(247,240,228,0.12);color:#F7F0E4;border:1px solid rgba(212,168,83,0.42);"${state.winner ? ' disabled' : ''}>${t('End Turn', '结束回合')}</button>
                <button class="cl-btn cl-btn-sm cl-btn-accent" id="agReset">${ico(ctx, 'refresh')} ${t('New Grid', '新棋盘')}</button>
              </div>
            </div>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Transmit Team Clue', '发布本轮线索')}</div>
            <div style="display:flex;gap:6px;margin-bottom:8px;align-items:center;">
              <input class="cl-input" id="agClueWord" maxlength="18" value="${esc(state.clueWord)}" placeholder="${t('Clue word...', '输入线索词...')}" style="flex:1;min-width:0;min-height:38px;padding:4px 10px;font-size:13px;font-weight:700;background:rgba(9,24,19,0.84);color:#F7F0E4;border:1.5px solid rgba(212,168,83,0.48);" aria-label="${t('Team clue word', '队伍线索词')}">
            </div>
            <div style="display:flex;gap:5px;margin-bottom:8px;align-items:center;">
              <span style="font-size:11px;font-weight:800;color:#FBE4A2;margin-right:2px;">#</span>
              ${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="cl-chip${state.clueCount === n ? ' is-active' : ''}" data-ag-num="${n}" style="flex:1;min-height:34px;padding:0;justify-content:center;font-weight:900;${state.clueCount === n ? 'background:#D4A853;color:#14100B;border-color:#FDE68A;' : 'background:rgba(247,240,228,0.12);color:#F7F0E4;border:1px solid rgba(212,168,83,0.34);'}">${n}</button>`).join('')}
            </div>
            <button class="cl-btn cl-btn-sm cl-btn-primary" id="agSetClue" style="width:100%;justify-content:center;"${state.winner ? ' disabled' : ''}>${t('Set Clue', '发布线索')}</button>
            ${typeof ctx.openAsyncPass === 'function' && !state.winner ? `<button type="button" class="cl-btn cl-btn-sm cl-btn-gold" id="agAsyncPass" style="width:100%;justify-content:center;margin-top:7px;">↗ ${t('Pass Clue Link', '发线索给队友')}</button>` : ''}
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Clue History Log', '线索记录')}</div>
            <div class="cl-feed-list">
              ${state.clueHistory.length
                ? state.clueHistory.map((h) => `<div class="cl-feed-item" style="background:rgba(9,24,19,0.72);border:1px solid rgba(212,168,83,0.28);color:#F7F0E4;padding:6px 10px;border-radius:9px;"><span style="font-weight:900;color:${h.team === 'blue' ? '#93C5FD' : '#FCA5A5'};">${h.team === 'blue' ? t('BLUE', '蓝') : t('RED', '红')}</span><strong style="color:#F7F0E4;">${esc(h.word)} · ${h.count}</strong></div>`).join('')
                : `<div style="color:#E7DEC8;opacity:.88;font-size:12px;">${t('No clues transmitted yet.', '暂未发布线索。')}</div>`}
            </div>
          </div>
        `;
        areaEl.innerHTML = arenaHtml(mainHtml, railHtml, ctx, game);
        areaEl.querySelector('#agSpyBtn').onclick = () => {
          if (state.spyKey) { state.spyKey = false; spyArmed = false; sfx(ctx, 'flip'); render(); return; }
          if (!spyArmed) {
            spyArmed = true;
            sfx(ctx, 'tap');
            render();
            clean.setTimeout(() => { if (spyArmed && !state.spyKey) { spyArmed = false; render(); } }, 3500);
            return;
          }
          spyArmed = false; state.spyKey = true; sfx(ctx, 'flip'); render();
        };
        const autoSpyBtn = areaEl.querySelector('#agAutoSpy');
        if (autoSpyBtn) {
          autoSpyBtn.onclick = () => {
            const seats = livePlayersList(ctx).filter((p) => p && p.id && p.id !== myId && p.role !== 'tv' && p.role !== 'audience');
            const pool = seats.length >= 2 ? ctx.shuffle(seats.slice()) : livePlayersList(ctx).filter((p) => p && p.id && p.role !== 'tv' && p.role !== 'audience');
            if (!pool.length) return;
            state.blueSpyId = pool[0].id;
            state.redSpyId = pool[1] ? pool[1].id : pool[0].id;
            state.clueWarn = t(`Spymasters set: Blue ${pool[0].name}${pool[1] ? `, Red ${pool[1].name}` : ''}`, `已分配队长：蓝队 ${pool[0].name}${pool[1] ? `，红队 ${pool[1].name}` : ''}`);
            sfx(ctx, 'press', 'tap');
            hostQuip(ctx, 'hype', 'Spymasters assigned — eyes on your phones!', '双队队长就位，请看各自手机！');
            pushLiveSync(); render();
          };
        }
        areaEl.querySelector('#agEndTurn').onclick = () => {
          state.turn = state.turn === 'blue' ? 'red' : 'blue';
          state.activeClue = null; state.guessesLeft = 0; state.clueWarn = '';
          state.lastFlippedIdx = -1;
          sfx(ctx, 'tap'); pushLiveSync(); render();
        };
        areaEl.querySelector('#agReset').onclick = () => { sfx(ctx, 'shuffle'); newBoard(); };
        const rematchBtn = areaEl.querySelector('#agRematch');
        if (rematchBtn) rematchBtn.onclick = () => { sfx(ctx, 'shuffle'); newBoard(); };
        const cwIn = areaEl.querySelector('#agClueWord');
        const trySetClue = () => { applyClueWord(state.clueWord, state.clueCount); };
        if (cwIn) {
          cwIn.oninput = (e) => { state.clueWord = e.target.value; };
          cwIn.onkeydown = (e) => { if (e.key === 'Enter' && !state.winner) trySetClue(); };
        }
        areaEl.querySelectorAll('[data-ag-num]').forEach((b) => {
          b.onclick = () => { state.clueCount = Number(b.dataset.agNum); sfx(ctx, 'tap'); render(); };
        });
        const setClueBtn = areaEl.querySelector('#agSetClue');
        if (setClueBtn) setClueBtn.onclick = trySetClue;
        const agPassBtn = areaEl.querySelector('#agAsyncPass');
        if (agPassBtn && typeof ctx.openAsyncPass === 'function') {
          agPassBtn.onclick = () => {
            const ac = state.activeClue || { word: (state.clueWord || '').trim().toUpperCase() || t('SIGNAL', '信号'), count: state.clueCount, team: state.turn };
            ctx.openAsyncPass({
              slug: game.slug || 'agent-grid',
              turn: state.clueHistory.length || 1,
              sender: playersOf(ctx)[0] || t('Spymaster', '队长'),
              boardState: {
                words: state.words, keycard: state.roles, revealed: state.revealed,
                clueWord: ac.word, clueCount: ac.count, team: ac.team,
              },
              summaryEn: `${ac.team.toUpperCase()} clue: ${ac.word} · ${ac.count}`,
              summaryZh: `${ac.team === 'blue' ? '蓝队' : '红队'}线索：${ac.word} · ${ac.count}`,
            });
          };
        }
        const aiBtn = areaEl.querySelector('#agAiClue');
        if (aiBtn) {
          aiBtn.onclick = () => {
            if (state.winner) return;
            const teamWords = state.words.filter((w, i) => !state.revealed[i] && state.roles[i] === state.turn).map((w) => w.toUpperCase());
            const boardSet = new Set(state.words.filter((_, i) => !state.revealed[i]).map((w) => w.toUpperCase()));
            const trapWord = (state.words.find((_, i) => state.roles[i] === 'trap') || '').toUpperCase();
            const THEMES = [
              { clue: 'NATURE', hits: ['FOREST','RIVER','MOUNTAIN','TREE','LEAF','OCEAN','ISLAND','VALLEY','CLOUD','WIND','STORM','RAIN','SNOW','SUN','MOON','STAR','FLOWER','GARDEN','GRASS','STONE','ROCK','SAND','DESERT','MEADOW','LAKE','WAVE','BIRD','WOLF','BEAR','FOX','DEER','WHALE','FISH'] },
              { clue: 'VOYAGE', hits: ['SHIP','BOAT','SAIL','ANCHOR','PORT','HARBOR','MAP','COMPASS','BRIDGE','TRAIN','PLANE','ROCKET','ROAD','PATH','TRAIL','ISLAND','CITY','TOWER','CASTLE','PALACE','HOTEL','CAMP','TENT','WHEEL','ENGINE','TICKET','GLOBE','ATLAS'] },
              { clue: 'CRAFT', hits: ['IRON','GOLD','SILVER','BRASS','WOOD','GLASS','PAPER','BOOK','PEN','BRUSH','PAINT','CLAY','BELL','RING','CROWN','KEY','LOCK','CLOCK','LAMP','CANDLE','MIRROR','CHAIR','TABLE','SHIELD','SWORD','BOW','ARROW','NET','ROPE','CHAIN'] },
              { clue: 'FEAST', hits: ['APPLE','BERRY','BREAD','CAKE','CHEESE','COFFEE','CREAM','HONEY','JUICE','LEMON','MINT','OLIVE','ONION','ORANGE','PEACH','PEAR','PEPPER','PIZZA','SALAD','SALT','SAUCE','SOUP','SPICE','SUGAR','TEA','TOAST','WATER','FRUIT','GRAPE','MELON'] },
              { clue: 'STAGE', hits: ['SONG','MUSIC','DANCE','PIANO','DRUM','FLUTE','CHORUS','PLAY','ACTOR','CROWD','LIGHT','SHADOW','MASK','CLOAK','CURTAIN','SCENE','STORY','DREAM','MAGIC','MYTH','HERO','KING','QUEEN','KNIGHT','WIZARD','GHOST','DRAGON','CROWN'] },
              { clue: 'COSMOS', hits: ['STAR','MOON','SUN','PLANET','COMET','ORBIT','NEBULA','GALAXY','SKY','CLOUD','NIGHT','DAWN','DUSK','SOLAR','LIGHT','FLASH','SPARK','FLAME','FIRE','FROST','ICE','STORM','THUNDER','WAVE','ECHO','PULSE','TIME','SPACE'] },
            ];
            let best = null;
            for (const th of THEMES) {
              if (boardSet.has(th.clue) || th.hits.includes(trapWord)) continue;
              const matches = teamWords.filter((tw) => th.hits.some((h) => tw === h || tw.includes(h) || h.includes(tw)));
              if (matches.length >= 2 && (!best || matches.length > best.count)) best = { word: th.clue, count: Math.min(3, matches.length) };
            }
            if (!best) {
              const fallbacks = ['HORIZON', 'BEACON', 'LEGACY', 'EMBLEM', 'CIPHER', 'SPIRIT'].filter((w) => !boardSet.has(w));
              best = { word: fallbacks[0] || t('SIGNAL', '信号'), count: Math.min(2, teamWords.length || 1) };
            }
            state.clueWarn = '';
            state.activeClue = { word: best.word, count: best.count, team: state.turn, ai: true };
            state.guessesLeft = best.count + 1;
            state.clueHistory.unshift(state.activeClue);
            sfx(ctx, 'press', 'tap');
            pushLiveSync();
            render();
          };
        }
        const clrClueBtn = areaEl.querySelector('#agClearClue');
        if (clrClueBtn) clrClueBtn.onclick = () => { state.activeClue = null; state.guessesLeft = 0; pushLiveSync(); render(); };
        const clrCluePlaque = areaEl.querySelector('#agClearCluePlaque');
        if (clrCluePlaque) clrCluePlaque.onclick = () => { state.activeClue = null; state.guessesLeft = 0; pushLiveSync(); render(); };
        areaEl.querySelectorAll('.cl-agent-card').forEach((btn) => {
          btn.onclick = () => flipCardAt(Number(btn.dataset.i), btn);
        });
      }
      newBoard();
      return () => { clearPrintPayload(); clean.dispose(); };
    }

    // -----------------------------------------------------------------------
    // 2. taboo_timer — Forbidden Words Card with 60s Countdown
    // -----------------------------------------------------------------------
    if (v === 'taboo_timer') {
      const rawForbidden = (ctx.decks.tabooCards && ctx.decks.tabooCards.length) ? ctx.decks.tabooCards : [
        { word: 'PIZZA', wordZh: '披萨', forbidden: ['cheese', 'slice', 'crust', 'oven', 'tomato'], forbiddenZh: ['奶酪', '饼底', '烤箱', '番茄', '拉丝'] },
        { word: 'LIBRARY', wordZh: '图书馆', forbidden: ['book', 'quiet', 'borrow', 'shelf', 'read'], forbiddenZh: ['书本', '安静', '借阅', '书架', '阅读'] },
      ];
      const deck = ctx.shuffle(rawForbidden.map((c) => (ctx.lang === 'zh' && c.wordZh)
        ? { word: c.wordZh, forbidden: Array.isArray(c.forbiddenZh) && c.forbiddenZh.length ? c.forbiddenZh : c.forbidden }
        : c));
      const live = liveOf(ctx);
      const roleMode = liveRole(ctx);
      const isLiveHost = roleMode === 'host' && !!live;
      const isLiveRemote = (roleMode === 'controller' || roleMode === 'audience' || roleMode === 'tv') && !!live;
      const myId = liveMyId(ctx);
      let idx = 0, timeLeft = 60, running = false, timerId = null, team = 0, teamPts = [0, 0], log = [];
      let giverId = null, monitorId = null, fwSeq = 0, remPub = null, remPriv = null;

      function assignRoles() {
        const seats = livePlayersList(ctx).filter((p) => p && p.id && p.role !== 'tv' && p.role !== 'audience');
        const remote = seats.filter((p) => p.id !== myId);
        const pool = remote.length ? remote : seats;
        if (pool.length) {
          giverId = pool[0].id;
          monitorId = pool[1] ? pool[1].id : (seats.find((p) => p.id !== pool[0].id)?.id || pool[0].id);
        }
      }
      function pushFwSync() {
        if (!isLiveHost) return;
        if (!giverId) assignRoles();
        const card = deck[idx % deck.length];
        const pub = { phase: running ? 'play' : 'ready', timeLeft, running, team, teamPts, log: log.slice(0, 8), giverId, monitorId };
        const priv = {};
        if (giverId) priv[giverId] = { role: 'giver', word: card.word, forbidden: card.forbidden };
        if (monitorId) priv[monitorId] = { role: 'monitor', word: card.word, forbidden: card.forbidden };
        try { live.broadcastStage(game.slug || 'forbidden-words', pub, priv); } catch (_) {}
      }
      function stopTimer() { if (timerId) { clean.clearInterval(timerId); timerId = null; } running = false; }
      function startTimer() {
        if (running || timeLeft <= 0) return;
        running = true;
        timerId = clean.setInterval(() => {
          timeLeft--;
          if (timeLeft <= 5 && timeLeft > 0) sfx(ctx, 'tick');
          if (timeLeft <= 0) { stopTimer(); sfx(ctx, 'buzz'); award(ctx, team, Math.max(0, teamPts[team])); }
          pushFwSync(); render();
        }, 1000);
        pushFwSync(); render();
      }
      function nextCard(outcome) {
        const card = deck[idx % deck.length];
        if (outcome === 'hit') { teamPts[team]++; log.unshift({ w: card.word, ok: 'hit' }); sfx(ctx, 'correct', 'tap'); }
        if (outcome === 'buzz') {
          teamPts[team]--; log.unshift({ w: card.word, ok: 'buzz' });
          sfx(ctx, 'buzzer', 'error'); atmoShake(ctx, 8, 260);
          hostQuip(ctx, 'roast', 'FORBIDDEN WORD! Busted!', '说出禁用词！直接抓包！');
        }
        if (outcome === 'skip') { log.unshift({ w: card.word, ok: 'skip' }); sfx(ctx, 'cardSlap', 'flip'); }
        idx++;
        pushFwSync(); render();
      }
      function renderFwRemote() {
        const p = remPub || { timeLeft: 60, team: 0, teamPts: [0, 0], log: [] };
        const pr = remPriv;
        if (roleMode === 'tv') {
          areaEl.innerHTML = `<div style="max-width:960px;margin:0 auto;text-align:center;">
            <div class="cl-stopwatch-big" style="font-size:84px;color:${p.timeLeft <= 10 ? '#F87171' : '#FDE68A'};">${fmtTime(p.timeLeft)}</div>
            <div class="cl-tower-score" style="max-width:440px;margin:16px auto;">
              <div class="cl-tower-box${p.team === 0 ? ' is-turn' : ''}" style="background:#DBEAFE;color:#1E3A8A;"><div style="font-size:12px;font-weight:800;">${t('Team A', 'A队')}</div><div class="cl-tower-num">${p.teamPts[0]}</div></div>
              <div class="cl-tower-box${p.team === 1 ? ' is-turn' : ''}" style="background:#FEE2E2;color:#7F1D1D;"><div style="font-size:12px;font-weight:800;">${t('Team B', 'B队')}</div><div class="cl-tower-num">${p.teamPts[1]}</div></div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">${(p.log || []).map((x) => `<span class="cl-pill" style="background:${x.ok === 'hit' ? '#DCFCE7' : x.ok === 'buzz' ? '#FEE2E2' : '#EFE7D8'};color:#1B1525;">${esc(x.w)} · ${x.ok === 'hit' ? '+1' : x.ok === 'buzz' ? '−1' : 'SKIP'}</span>`).join('')}</div>
          </div>`;
          return;
        }
        const isMon = pr && pr.role === 'monitor';
        const isGiv = pr && pr.role === 'giver';
        areaEl.innerHTML = `<div class="cl-phone-ctrl">
          ${liveShell(live, { title: game.name, role: roleMode, t })}
          <div style="display:flex;justify-content:space-between;font-weight:900;margin-bottom:8px;"><span>${fmtTime(p.timeLeft)}</span><span>A ${p.teamPts[0]} : ${p.teamPts[1]} B</span></div>
          ${(isMon || isGiv) ? `<div class="cl-taboo-card" style="background:#FFF;color:#1B1525;border-radius:18px;overflow:hidden;margin-bottom:12px;">
            <div style="background:#9A1F24;color:#FFF;padding:16px;text-align:center;font-family:var(--font-display,Georgia,serif);font-size:28px;font-weight:900;">${esc(pr.word)}</div>
            <div style="padding:12px;display:grid;gap:6px;text-align:center;">${(pr.forbidden || []).map((f) => `<div style="padding:7px;background:#F5EFE4;border-radius:9px;font-weight:800;">${esc(f)}</div>`).join('')}</div>
          </div>` : `<div class="cl-panel" style="text-align:center;padding:30px 18px;font-weight:800;">${t('Listen to the clue-giver and shout your guess!', '听队友描述，抢答猜词！')}</div>`}
          ${isMon ? `<button type="button" class="cl-monitor-buzz-dome" id="fwRemBuzz" style="width:100%;min-height:86px;border-radius:20px;border:0;background:#DC2626;color:#FFF;font-size:22px;font-weight:900;cursor:pointer;">${t('FORBIDDEN! BUZZ', '犯规！按铃')}</button>` : ''}
          ${isGiv ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;"><button type="button" class="cl-btn cl-btn-lg" id="fwRemSkip">${t('Skip', '跳过')}</button><button type="button" class="cl-btn cl-btn-lg" id="fwRemHit" style="background:#166534;color:#FFF;">${t('Got It!', '猜中！')}</button></div>` : ''}
        </div>`;
        const b = areaEl.querySelector('#fwRemBuzz');
        if (b) b.onclick = () => { live.sendControllerInput(game.slug || 'forbidden-words', 'buzz_forbidden', {}); haptic(ctx, [30, 20, 40]); };
        const s = areaEl.querySelector('#fwRemSkip');
        if (s) s.onclick = () => live.sendControllerInput(game.slug || 'forbidden-words', 'card_act', { outcome: 'skip' });
        const h = areaEl.querySelector('#fwRemHit');
        if (h) h.onclick = () => live.sendControllerInput(game.slug || 'forbidden-words', 'card_act', { outcome: 'hit' });
      }
      if (isLiveRemote) {
        const c = live.getLastStageSync && live.getLastStageSync(game.slug || 'forbidden-words');
        if (c && c.state) { remPub = c.state; remPriv = c.privateState || null; }
        clean.onLive('stage_sync', (m) => {
          if (!m || m.gameId !== (game.slug || 'forbidden-words') || (typeof m.seq === 'number' && m.seq < fwSeq)) return;
          fwSeq = m.seq || fwSeq; remPub = m.state; remPriv = m.privateState || null; renderFwRemote();
        });
        renderFwRemote();
        return () => clean.dispose();
      }
      if (isLiveHost) {
        assignRoles();
        clean.onLive('controller_input', (m) => {
          if (!m || m.gameId !== (game.slug || 'forbidden-words')) return;
          if (m.action === 'buzz_forbidden') nextCard('buzz');
          else if (m.action === 'card_act' && m.payload && (m.payload.outcome === 'hit' || m.payload.outcome === 'skip')) nextCard(m.payload.outcome);
        });
        pushFwSync();
      }
      function render() {
        const card = deck[idx % deck.length];
        const mainHtml = `
          <div style="position:relative;max-width:440px;width:100%;margin:6px auto 22px;">
            <div aria-hidden="true" style="position:absolute;inset:10px -10px -10px 10px;border-radius:24px;background:#EAE2D3;border:1px solid rgba(27,21,37,.10);transform:rotate(2deg);"></div>
            <div aria-hidden="true" style="position:absolute;inset:6px 8px -6px -8px;border-radius:24px;background:#F2ECE0;border:1px solid rgba(27,21,37,.10);transform:rotate(-1.4deg);"></div>
            <div class="cl-taboo-card" style="position:relative;background:#FFFFFF;color:#1B1525;border:1.5px solid rgba(27,21,37,.14);border-radius:24px;overflow:hidden;box-shadow:0 24px 48px -16px rgba(27,21,37,.28);">
              <div style="background:linear-gradient(135deg,#B82925,#8E1B18);color:#FFFDF8;padding:24px 20px;text-align:center;">
                <div style="font-size:11px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;opacity:.85;margin-bottom:4px;">${t('Target Word', '目标词')} · #${(idx % deck.length) + 1}</div>
                <div style="font-family:var(--font-display,Georgia,serif);font-size:36px;font-weight:800;letter-spacing:.03em;line-height:1.1;">${esc(card.word)}</div>
              </div>
              <div style="padding:20px 22px 22px;">
                <div style="font-size:11px;font-weight:800;letter-spacing:.12em;color:#B82925;text-transform:uppercase;margin-bottom:10px;text-align:center;">${t('Do Not Say', '禁用提示词')}</div>
                <ul style="list-style:none;padding:0;margin:0;display:grid;gap:8px;text-align:center;">
                  ${(card.forbidden || []).map((f) => `<li style="padding:10px 14px;border-radius:12px;background:#F5EFE4;border:1px solid rgba(27,21,37,.10);color:#1B1525;font-weight:800;text-transform:uppercase;font-size:14.5px;letter-spacing:.04em;">${esc(f)}</li>`).join('')}
                </ul>
              </div>
            </div>
          </div>
          <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
            <button class="cl-btn cl-btn-lg" id="fwBuzz" style="background:#9A1F24;color:#FFFDF8;border:0;min-width:162px;font-weight:800;">${t('Forbidden (−1)', '犯规 (−1)')}</button>
            <button class="cl-btn cl-btn-lg" id="fwSkip" style="background:#EFE7D8;color:#1B1525;border:1.5px solid rgba(27,21,37,.18);min-width:110px;font-weight:800;">${t('Skip', '跳过')}</button>
            <button class="cl-btn cl-btn-lg" id="fwHit" style="background:#166534;color:#FFFDF8;border:0;min-width:162px;font-weight:800;box-shadow:0 10px 24px -8px rgba(22,101,52,.45);">${t('Got It (+1)', '猜中 (+1)')}</button>
          </div>
        `;
        const railHtml = `
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Round Clock', '回合计时')}</div>
            <div class="cl-stopwatch-big" style="margin-bottom:10px;color:${timeLeft <= 10 ? '#B82925' : '#1B1525'};">${fmtTime(timeLeft)}</div>
            <div style="display:grid;grid-template-columns:1fr auto;gap:8px;">
              <button class="cl-btn cl-btn-sm cl-btn-primary" id="fwTimer" style="justify-content:center;">${running ? t('Pause', '暂停') : t('Start 60s', '开始计时')}</button>
              <button class="cl-btn cl-btn-sm" id="fwResetT">${t('Reset', '重置')}</button>
            </div>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Team Score Tower', '两队记分')}</div>
            <div class="cl-tower-score">
              <button type="button" class="cl-tower-box${team === 0 ? ' is-turn' : ''}" id="fwT0" style="background:#DBEAFE;color:#1E3A8A;border-color:#2563EB;cursor:pointer;text-align:center;">
                <div style="font-size:11px;font-weight:800;text-transform:uppercase;">${t('Team A', 'A队')}</div>
                <div class="cl-tower-num">${teamPts[0]}</div>
              </button>
              <button type="button" class="cl-tower-box${team === 1 ? ' is-turn' : ''}" id="fwT1" style="background:#FEE2E2;color:#7F1D1D;border-color:#DC2626;cursor:pointer;text-align:center;">
                <div style="font-size:11px;font-weight:800;text-transform:uppercase;">${t('Team B', 'B队')}</div>
                <div class="cl-tower-num">${teamPts[1]}</div>
              </button>
            </div>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Card History', '出牌记录')} (${log.length})</div>
            <div class="cl-feed-list">
              ${log.length
                ? log.slice(0, 8).map((x) => `<div class="cl-feed-item"><strong>${esc(x.w)}</strong><span style="font-weight:800;color:${x.ok === 'hit' ? '#166534' : x.ok === 'buzz' ? '#9A1F24' : '#64748B'};">${x.ok === 'hit' ? '+1' : x.ok === 'buzz' ? '−1' : 'SKIP'}</span></div>`).join('')
                : `<div style="opacity:.6;font-size:12px;">${t('Call clues fast — avoid the 5 forbidden words.', '快速描述目标词，切勿说出禁用词。')}</div>`}
            </div>
          </div>
        `;
        areaEl.innerHTML = arenaHtml(mainHtml, railHtml, ctx, game);
        areaEl.querySelector('#fwT0').onclick = () => { team = 0; render(); };
        areaEl.querySelector('#fwT1').onclick = () => { team = 1; render(); };
        areaEl.querySelector('#fwTimer').onclick = () => (running ? (stopTimer(), render()) : startTimer());
        areaEl.querySelector('#fwResetT').onclick = () => { stopTimer(); timeLeft = 60; log = []; render(); };
        areaEl.querySelector('#fwBuzz').onclick = () => nextCard('buzz');
        areaEl.querySelector('#fwSkip').onclick = () => nextCard('skip');
        areaEl.querySelector('#fwHit').onclick = () => nextCard('hit');
      }
      render();
      return () => clean.dispose();
    }

    // -----------------------------------------------------------------------
    // 3. forehead_deck — Giant Forehead Word Card + 60s Timer
    // -----------------------------------------------------------------------
    if (v === 'forehead_deck') {
      const fhBase = deckListOf(ctx, 'charades', 'charadesZh', []);
      const pool = ctx.shuffle([...fhBase, ...agentPool.slice(0, 40)]);
      const live = liveOf(ctx);
      const roleMode = liveRole(ctx);
      const isLiveHost = roleMode === 'host' && !!live;
      const isLiveRemote = (roleMode === 'controller' || roleMode === 'audience' || roleMode === 'tv') && !!live;
      let idx = 0, timeLeft = 60, running = false, timerId = null, hits = 0, passes = 0, history = [], flashCls = '', fhSeq = 0, remPub = null;
      function pushFhSync() {
        if (!isLiveHost) return;
        try { live.broadcastStage(game.slug || 'forehead-act', { word: pool[idx % pool.length] || 'CAMPFIRE', timeLeft, running, hits, passes, history: history.slice(0, 10) }); } catch (_) {}
      }
      function stop() { if (timerId) { clean.clearInterval(timerId); timerId = null; } running = false; }
      function actFh(ok) {
        const w = pool[idx % pool.length] || 'CAMPFIRE';
        if (ok) { hits++; history.unshift({ w, ok: true }); flashCls = 'cl-flash-got'; sfx(ctx, 'correct', 'win'); award(ctx, 0, 1); }
        else { passes++; history.unshift({ w, ok: false }); flashCls = 'cl-flash-pass'; sfx(ctx, 'cardSlap', 'flip'); }
        idx++; pushFhSync(); render();
      }
      function renderFhRemote() {
        const p = remPub || { word: '—', timeLeft: 60, hits: 0, passes: 0, history: [] };
        if (roleMode === 'tv') {
          areaEl.innerHTML = `<div style="max-width:960px;margin:0 auto;text-align:center;">
            <div class="cl-stopwatch-big" style="font-size:80px;color:${p.timeLeft <= 10 ? '#F87171' : '#FDE68A'};">${fmtTime(p.timeLeft)}</div>
            <div class="cl-prompt-card" style="padding:36px 24px;margin:16px auto;font-family:var(--font-display,Georgia,serif);font-size:52px;font-weight:900;">${esc(p.word)}</div>
            <div style="font-size:24px;font-weight:900;">✓ ${p.hits} &nbsp;|&nbsp; — ${p.passes}</div>
          </div>`;
          return;
        }
        areaEl.innerHTML = `<div class="cl-phone-ctrl">
          ${liveShell(live, { title: game.name, role: roleMode, t })}
          <div style="text-align:center;font-weight:900;font-size:18px;letter-spacing:0.04em;color:#FDE68A;margin:6px 0 10px;" data-role="fh-rem-status">${fmtTime(p.timeLeft)} · ✓ ${p.hits} · — ${p.passes}</div>
          <div class="cl-forehead-billboard" style="display:grid;grid-template-rows:1fr 1fr;gap:12px;min-height:50vh;">
            <button type="button" id="fhRemGot" style="border-radius:20px;border:0;background:#15803D;color:#FFF;font-size:32px;font-weight:900;cursor:pointer;">${t('GOT IT ✓', '猜中 ✓')}</button>
            <button type="button" id="fhRemPass" style="border-radius:20px;border:0;background:#B45309;color:#FFF;font-size:32px;font-weight:900;cursor:pointer;">${t('PASS →', '跳过 →')}</button>
          </div>
        </div>`;
        const gBtn = areaEl.querySelector('#fhRemGot');
        if (gBtn) gBtn.onclick = () => { live.sendControllerInput(game.slug || 'forehead-act', 'headband_act', { ok: true }); haptic(ctx, 16); };
        const pBtn = areaEl.querySelector('#fhRemPass');
        if (pBtn) pBtn.onclick = () => { live.sendControllerInput(game.slug || 'forehead-act', 'headband_act', { ok: false }); haptic(ctx, 10); };
      }
      if (isLiveRemote) {
        const c = live.getLastStageSync && live.getLastStageSync(game.slug || 'forehead-act');
        if (c && c.state) remPub = c.state;
        clean.onLive('stage_sync', (m) => {
          if (!m || m.gameId !== (game.slug || 'forehead-act') || (typeof m.seq === 'number' && m.seq < fhSeq)) return;
          fhSeq = m.seq || fhSeq; remPub = m.state; renderFhRemote();
        });
        renderFhRemote();
        return () => clean.dispose();
      }
      if (isLiveHost) {
        clean.onLive('controller_input', (m) => {
          if (!m || m.gameId !== (game.slug || 'forehead-act')) return;
          if (m.action === 'headband_act') actFh(!!(m.payload && m.payload.ok));
        });
        pushFhSync();
      }
      function render() {
        const w = pool[idx % pool.length] || 'CAMPFIRE';
        const mainHtml = `
          <div class="cl-prompt-card cl-deck-card ${flashCls}" id="fhCard" style="min-height:220px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:34px 28px;margin-bottom:18px;width:100%;background:radial-gradient(ellipse at 50% 0%,rgba(212,164,66,.16),transparent 65%),#FFFFFF;border:1.5px solid rgba(27,21,37,.14);cursor:pointer;">
            <div style="font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:.14em;opacity:.68;margin-bottom:12px;">${t('Tap Left = Pass · Tap Right = Got It', '点左跳过 · 点右猜中')}</div>
            <div style="font-family:var(--font-display,Georgia,serif);font-size:clamp(34px,5.2vw,54px);font-weight:800;line-height:1.12;color:#1B1525;">${esc(w)}</div>
          </div>
          <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;margin-bottom:14px;">
            <button class="cl-btn cl-btn-lg" id="fhPass" style="min-width:140px;background:#EFE7D8;color:#1B1525;border:1px solid rgba(27,21,37,.18);">${t('Pass', '跳过')}</button>
            <button class="cl-btn cl-btn-lg" id="fhGot" style="min-width:170px;background:#147052;color:#FFFDF7;border:0;font-weight:800;">${ico(ctx, 'check')} ${t('Got It! (+1)', '猜中！(+1)')}</button>
          </div>
          ${history.length ? `<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-top:10px;">${history.slice(0, 12).map((h) => `<span class="cl-pill" style="background:${h.ok ? '#DCFCE7' : '#F3EDE2'};color:${h.ok ? '#14532D' : '#574E66'};border:1px solid ${h.ok ? '#86EFAC' : 'rgba(27,21,37,.12)'};">${h.ok ? '✓' : '—'} ${esc(h.w)}</span>`).join('')}</div>` : ''}
        `;
        const railHtml = `
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Round Clock', '倒计时')}</div>
            <div class="cl-stopwatch-big" id="bgTimerText" style="font-size:48px;color:${timeLeft <= 10 ? '#F87171' : '#F4C35C'};">${fmtTime(timeLeft)}</div>
            <div style="display:flex;gap:8px;margin-top:10px;">
              <button class="cl-btn cl-btn-sm cl-btn-primary" id="fhStart" style="flex:1;justify-content:center;">${running ? t('Pause', '暂停') : t('Start 60s', '开始')}</button>
              <button class="cl-btn cl-btn-sm" id="fhReset" style="background:#EFE7D8;color:#1B1525;border:1px solid rgba(27,21,37,.18);">${t('Reset', '重置')}</button>
            </div>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Deck Tally', '本局战绩')}</div>
            <div class="cl-tower-score">
              <div class="cl-tower-box" style="background:#DCFCE7;color:#14532D;border-color:#15803D;"><div style="font-size:10.5px;font-weight:800;text-transform:uppercase;">${t('Got It', '猜对')}</div><div class="cl-tower-num">${hits}</div></div>
              <div class="cl-tower-box" style="background:#EFE7D8;color:#473E4F;border-color:rgba(27,21,37,.18);"><div style="font-size:10.5px;font-weight:800;text-transform:uppercase;">${t('Passed', '跳过')}</div><div class="cl-tower-num">${passes}</div></div>
            </div>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('How to Play', '玩法')}</div>
            <div style="font-size:12.5px;line-height:1.5;opacity:.78;">${t('Face the screen outward. Teammates shout clues without naming the word before the 60s bell.', '屏幕朝向队友，在 60 秒倒计时内通过描述猜出尽可能多的词语。')}</div>
          </div>
        `;
        areaEl.innerHTML = arenaHtml(mainHtml, railHtml, ctx, game);
        areaEl.querySelector('#fhStart').onclick = () => {
          if (running) { stop(); pushFhSync(); render(); return; }
          if (timeLeft <= 0) timeLeft = 60;
          running = true;
          pushFhSync();
          timerId = clean.setInterval(() => {
            timeLeft--;
            if (timeLeft <= 5 && timeLeft > 0) sfx(ctx, 'tick');
            if (timeLeft <= 0) { stop(); sfx(ctx, 'buzz'); award(ctx, 0, hits); burst(ctx, areaEl); }
            pushFhSync();
            render();
          }, 1000);
          render();
        };
        areaEl.querySelector('#fhReset').onclick = () => { stop(); timeLeft = 60; hits = 0; passes = 0; history = []; flashCls = ''; idx++; pushFhSync(); render(); };
        const doPass = () => actFh(false);
        const doGot = () => actFh(true);
        areaEl.querySelector('#fhPass').onclick = doPass;
        areaEl.querySelector('#fhGot').onclick = doGot;
        const fhCard = areaEl.querySelector('#fhCard');
        if (fhCard) {
          fhCard.onclick = (e) => {
            const rect = fhCard.getBoundingClientRect ? fhCard.getBoundingClientRect() : { left: 0, width: 300 };
            if ((e.clientX || 0) < rect.left + rect.width / 2) doPass();
            else doGot();
          };
        }
      }
      render();
      return () => clean.dispose();
    }

    // -----------------------------------------------------------------------
    // 4. anagram_race — Dual-Mode Tactile Tactile Word Grid Studio (4×4 / 5×5)
    // -----------------------------------------------------------------------
    if (v === 'anagram_race') {
      let N = Number(hr(ctx, 'gridSize', 4)) === 5 ? 5 : 4;
      const roundSec = Number(hr(ctx, 'timer', 90)) === 120 ? 120 : 90;
      const activeCh = chActive(ctx, game);
      const DICT = new Set([
        ...WGRID_COMMON_WORDS,
        ...latinAgentPool.filter((w) => /^[A-Z]{3,8}$/.test(String(w || '').toUpperCase())).map((w) => String(w).toUpperCase()),
        ...DEFAULT_FIVE_WORDS,
      ]);
      const WEIGHTED_LETTERS = 'AAAAAAAAAEEEEEEE EEEEEIIIIIIIOOOOOOOUUUUUNNNNNNRRRRRRTTTTTTSSSSSSLLLLLLDDDDGGGGCCBBMMPPWFFYYHVJKXZ'.replace(/\s+/g, '');
      const wordPts = (w) => (w.length <= 3 ? 1 : w.length === 4 ? 2 : w.length === 5 ? 3 : w.length === 6 ? 5 : 7);

      let grid = [], validMap = new Map(), found = [], path = [], flashPath = [], typed = '', inputMode = 'trace';
      let score = 0, timeLeft = roundSec, timerId = null, msg = '', msgTone = '', phase = 'play', bots = [], botTimer = null;

      function neighbors(r, c) {
        const res = [];
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
          if (!dr && !dc) continue;
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < N && nc >= 0 && nc < N) res.push([nr, nc]);
        }
        return res;
      }

      function solveBoard(g) {
        const foundMap = new Map();
        const prefixes = new Set();
        DICT.forEach((w) => { for (let k = 1; k <= w.length; k++) prefixes.add(w.slice(0, k)); });
        const maxLen = 7;
        const used = Array.from({ length: N }, () => Array(N).fill(false));
        function dfs(r, c, cur, trail) {
          const w = cur + g[r][c];
          if (!prefixes.has(w)) return;
          const nextTrail = trail.concat([[r, c]]);
          if (w.length >= 3 && DICT.has(w) && !foundMap.has(w)) foundMap.set(w, nextTrail);
          if (w.length >= maxLen || foundMap.size >= 85) return;
          used[r][c] = true;
          for (const [nr, nc] of neighbors(r, c)) {
            if (!used[nr][nc]) dfs(nr, nc, w, nextTrail);
          }
          used[r][c] = false;
        }
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) dfs(r, c, '', []);
        return foundMap;
      }

      function buildRichGrid() {
        for (let attempt = 0; attempt < 25; attempt++) {
          const g = Array.from({ length: N }, () => Array.from({ length: N }, () => WEIGHTED_LETTERS[randInt(WEIGHTED_LETTERS.length)]));
          // Seed 1 guaranteed 4-5 letter word along a snake path for instant fun
          const seedCandidates = Array.from(DICT).filter((w) => w.length >= 4 && w.length <= 5);
          const seed = seedCandidates[randInt(seedCandidates.length)] || 'STAR';
          let sr = randInt(N), sc = randInt(N);
          const taken = new Set([`${sr}-${sc}`]);
          g[sr][sc] = seed[0];
          for (let i = 1; i < seed.length; i++) {
            const opts = neighbors(sr, sc).filter(([nr, nc]) => !taken.has(`${nr}-${nc}`));
            if (!opts.length) break;
            const [nr, nc] = opts[randInt(opts.length)];
            g[nr][nc] = seed[i];
            taken.add(`${nr}-${nc}`);
            sr = nr; sc = nc;
          }
          const vm = solveBoard(g);
          if (vm.size >= 10) return { g, vm };
        }
        const g = Array.from({ length: N }, () => Array.from({ length: N }, () => WEIGHTED_LETTERS[randInt(WEIGHTED_LETTERS.length)]));
        return { g, vm: solveBoard(g) };
      }

      function stopTimers() {
        if (timerId) { clean.clearInterval(timerId); timerId = null; }
        if (botTimer) { clean.clearInterval(botTimer); botTimer = null; }
      }

      function startGame(sizeOverride) {
        if (sizeOverride) N = sizeOverride;
        stopTimers();
        const built = buildRichGrid();
        grid = built.g;
        validMap = built.vm;
        found = [];
        path = [];
        flashPath = [];
        typed = '';
        score = 0;
        timeLeft = roundSec;
        phase = 'play';
        msgTone = '';
        msg = t(`Trace adjacent cubes or type words (${validMap.size} hidden)!`, `滑选相邻字母或直接打字（盘面藏有 ${validMap.size} 个词）！`);
        const ps = playersOf(ctx);
        bots = [
          { name: ps[1] || 'Leo', pts: 0, words: [] },
          { name: ps[2] || 'Sam', pts: 0, words: [] },
          { name: ps[3] || 'Zoe', pts: 0, words: [] },
        ];
        timerId = clean.setInterval(() => {
          timeLeft--;
          if (timeLeft <= 5 && timeLeft > 0) sfx(ctx, 'heartbeat', 'tick');
          const tEl = areaEl.querySelector('#bgTimerText');
          if (tEl) {
            tEl.textContent = fmtTime(timeLeft);
            tEl.style.color = timeLeft <= 10 ? '#B8322A' : '#1B1525';
          }
          if (timeLeft <= 0) {
            stopTimers();
            phase = 'done';
            sfx(ctx, 'fanfare', 'buzz');
            finishRound(ctx, { score, found: found.length });
            const allRankedNow = [{ name: ps[0] || t('You', '你'), pts: score }, ...bots].sort((a, b) => b.pts - a.pts);
            const wonGrid = allRankedNow[0].name === (ps[0] || t('You', '你'));
            recMatch(ctx, game, { won: wonGrid, seconds: roundSec, score });
            if (activeCh && typeof ctx.showDuelVerdict === 'function') {
              try { ctx.showDuelVerdict(activeCh, { seconds: roundSec, score }); } catch (_) {}
            }
            const chUrl = buildChallengeUrl(ctx, game, { score, seconds: roundSec });
            render();
            clean.setTimeout(() => {
              const missedTop = Array.from(validMap.keys()).filter((w) => !found.includes(w)).sort((a, b) => b.length - a.length).slice(0, 6);
              victory(ctx, {
                gameName: game.name,
                headline: wonGrid ? t('Word Grid Champion!', '拼词王诞生！') : t('{name} Took the Crown!', '{name} 夺得本局王冠！').replace('{name}', allRankedNow[0].name),
                statLabel: t('Words Found', '找出单词'),
                statValue: `${found.length} · ${score} pts`,
                awardTitle: found.length >= 6 ? t('Lexicon Sprinter', '词海猎手') : t('Oak Desk Wordsmith', '木桌词匠'),
                highlights: missedTop.length ? [t('Top Missed:', '遗漏高分词：') + ' ' + missedTop.join(', ')] : [],
                challengeUrl: chUrl,
              });
            }, 650);
          }
        }, 1000);
        botTimer = clean.setInterval(() => {
          if (phase !== 'play') return;
          const unclaimed = Array.from(validMap.keys()).filter((w) => !found.includes(w) && !bots.some((b) => b.words.includes(w)));
          if (!unclaimed.length) return;
          const bot = bots[randInt(bots.length)];
          const w = unclaimed.sort((a, b) => a.length - b.length)[randInt(Math.min(unclaimed.length, 10))];
          if (w && Math.random() < 0.58) {
            bot.words.push(w);
            bot.pts += wordPts(w);
            render();
          }
        }, 6200);
        render();
      }

      function isAdj(a, b) {
        return Math.abs(a[0] - b[0]) <= 1 && Math.abs(a[1] - b[1]) <= 1 && !(a[0] === b[0] && a[1] === b[1]);
      }

      function submitWord(raw, customPath) {
        if (phase !== 'play') return;
        const w = String(raw || '').trim().toUpperCase();
        if (w.length < 3) {
          msg = t('Need at least 3 letters.', '至少需要 3 个字母。');
          msgTone = 'bad'; sfx(ctx, 'error'); render(); return;
        }
        if (found.includes(w)) {
          msg = t(`Already found ${w}!`, `「${w}」已经找过啦！`);
          msgTone = 'warn'; sfx(ctx, 'tap'); render(); return;
        }
        const solvedTrail = customPath && customPath.length ? customPath : validMap.get(w);
        if (DICT.has(w) && solvedTrail) {
          const pts = wordPts(w);
          found.unshift(w);
          score += pts;
          award(ctx, 0, pts);
          flashPath = solvedTrail;
          path = [];
          typed = '';
          msg = t(`+${pts} pts · ${w}!`, `+${pts} 分 · ${w}！`);
          msgTone = 'ok';
          sfx(ctx, 'correct', 'win');
          if (pts >= 3) burst(ctx, areaEl);
          clean.setTimeout(() => { flashPath = []; render(); }, 650);
          render();
        } else {
          msg = validMap.has(w) ? t('Valid path found!', '找到合法路径！') : t(`"${w}" isn't on the grid / dictionary.`, `「${w}」不在当前盘面路径或词库中。`);
          msgTone = 'bad';
          sfx(ctx, 'wrong', 'error');
          path = [];
          render();
        }
      }

      function connectorSvg(trail, cellPx, gapPx, padPx) {
        if (!trail || trail.length < 2) return '';
        const pts = trail.map(([r, c]) => `${(padPx + c * (cellPx + gapPx) + cellPx / 2).toFixed(1)},${(padPx + r * (cellPx + gapPx) + cellPx / 2).toFixed(1)}`).join(' ');
        const size = padPx * 2 + N * cellPx + (N - 1) * gapPx;
        return `<svg viewBox="0 0 ${size} ${size}" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1;">
          <polyline points="${pts}" fill="none" stroke="rgba(244,195,92,0.95)" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 0 8px rgba(244,195,92,0.85));"/>
        </svg>`;
      }

      function render() {
        const ps = playersOf(ctx);
        const curWord = path.map(([r, c]) => grid[r][c]).join('');
        const activeSet = new Set(path.map(([r, c]) => `${r}-${c}`));
        const flashSet = new Set(flashPath.map(([r, c]) => `${r}-${c}`));
        const boardRanked = [{ name: ps[0] || t('You', '你'), pts: score, me: true }, ...bots].sort((a, b) => b.pts - a.pts);
        const missed = phase === 'done'
          ? Array.from(validMap.keys()).filter((w) => !found.includes(w)).sort((a, b) => b.length - a.length).slice(0, 14)
          : [];
        const isSmall = typeof window !== 'undefined' && window.innerWidth && window.innerWidth <= 640;
        const cellPx = isSmall ? 52 : 62;
        const gapPx = isSmall ? 7 : 9;
        const mainHtml = `
          ${challengeHudHtml(activeCh, ctx)}
          <div style="display:flex;justify-content:center;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            <button type="button" class="cl-chip${inputMode === 'trace' ? ' is-active' : ''}" id="bgModeTrace">${t('Tap / Trace Cubes', '点击连线')}</button>
            <button type="button" class="cl-chip${inputMode === 'type' ? ' is-active' : ''}" id="bgModeType">${t('Type It Mode', '键盘输入')}</button>
            <button type="button" class="cl-chip${N === 4 ? ' is-active' : ''}" id="bgSz4">4×4</button>
            <button type="button" class="cl-chip${N === 5 ? ' is-active' : ''}" id="bgSz5">5×5</button>
          </div>
          <div class="cl-wgrid-wrap">
            ${connectorSvg(path.length >= 2 ? path : flashPath, cellPx, gapPx, 16)}
            <div class="cl-wgrid-grid" style="grid-template-columns:repeat(${N},auto);">
              ${grid.flatMap((row, r) => row.map((ch, c) => {
                const k = `${r}-${c}`;
                const cls = flashSet.has(k) ? ' is-flash' : (activeSet.has(k) ? ' is-selected' : '');
                return `<button type="button" class="cl-wgrid-cube${cls}" data-bg="${r}-${c}" aria-label="${esc(ch)}">${esc(ch)}</button>`;
              })).join('')}
            </div>
          </div>
          ${inputMode === 'trace'
            ? `<div style="display:flex;justify-content:center;align-items:center;gap:8px;flex-wrap:wrap;">
                <span class="cl-pill" style="min-width:130px;justify-content:center;font-family:var(--font-display,Georgia,serif);font-size:18px;font-weight:800;letter-spacing:.12em;background:#FFFFFF;color:#1B1525;border:1.5px solid rgba(27,21,37,.18);">${esc(curWord || '—')}</span>
                <button class="cl-btn cl-btn-primary cl-btn-3d" id="bgSubmitTrace"${curWord.length < 3 || phase !== 'play' ? ' disabled' : ''}>${t('Lock Word', '提交单词')}</button>
                <button class="cl-btn cl-btn-ghost" id="bgClearTrace">${t('Clear', '清空')}</button>
              </div>`
            : `<div style="display:flex;justify-content:center;align-items:center;gap:8px;flex-wrap:wrap;">
                <input class="cl-input" id="bgTypeIn" value="${esc(typed)}" placeholder="${t('Type a word on the board…', '输入盘面上的单词…')}"${phase !== 'play' ? ' disabled' : ''} style="max-width:230px;text-transform:uppercase;font-weight:800;letter-spacing:.1em;">
                <button class="cl-btn cl-btn-primary cl-btn-3d" id="bgTypeGo"${phase !== 'play' ? ' disabled' : ''}>${t('Submit', '提交')}</button>
              </div>`}
          <div class="cl-status-banner" style="margin-top:12px;${msgTone === 'ok' ? 'background:#DCFCE7;color:#14532D;border-color:#86EFAC;font-weight:800;' : msgTone === 'bad' ? 'background:#FEE2E2;color:#7F1D1D;border-color:#FCA5A5;' : ''}">${esc(msg)}</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;align-items:center;min-height:32px;margin-top:10px;">
            ${found.length
              ? found.slice(0, 14).map((w) => `<span class="cl-pill" style="background:#DCFCE7;color:#14532D;border-color:#86EFAC;font-weight:800;">${esc(w)} <small>+${wordPts(w)}</small></span>`).join('')
              : `<span style="font-size:12px;font-weight:700;opacity:.62;">${t('Found words appear here — aim for 4+ letters!', '找到的单词将展示在这里，挑战 4+ 字母高分词！')}</span>`}
          </div>
          ${phase === 'done' && missed.length ? `<div class="cl-panel" style="margin-top:14px;background:#FFFDF7;border:1.5px solid rgba(180,130,52,.4);">
            <div style="font-size:11px;font-weight:900;text-transform:uppercase;letter-spacing:.08em;color:#92400E;margin-bottom:8px;">✦ ${t('Missed High-Value Words Discovery Board', '遗漏高分词揭秘榜')}</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${missed.map((w) => `<span class="cl-pill" style="background:#FEF3C7;color:#78350F;border-color:#F59E0B;font-weight:800;">${esc(w)} <small>+${wordPts(w)}</small></span>`).join('')}
            </div>
          </div>` : ''}
        `;
        const railHtml = `
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Oak Desk Timer', '拼词倒计时')}</div>
            <div class="cl-stopwatch-big" id="bgTimerText" style="font-size:48px;color:${timeLeft <= 10 ? '#F87171' : '#F4C35C'};">${fmtTime(timeLeft)}</div>
            <div style="display:flex;gap:8px;margin-top:10px;">
              <button class="cl-btn cl-btn-sm cl-btn-accent" id="bgNew" style="flex:1;justify-content:center;">${ico(ctx, 'refresh')} ${t('New Grid', '重摇字母盘')}</button>
            </div>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Rival Leaderboard', '实时对手榜')}</div>
            <div style="display:grid;gap:7px;">
              ${boardRanked.map((r, rk) => `<div class="cl-pedestal${r.me ? ' is-active' : ''}" style="padding:8px 10px;">
                <span style="display:inline-flex;align-items:center;gap:7px;font-weight:800;font-size:13px;min-width:0;">${avatarBadge(ctx, r.name, rk, 26)}<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${rk === 0 ? '👑 ' : ''}${esc(r.name)}</span></span>
                <strong class="cl-num" style="font-size:18px;">${r.pts}</strong>
              </div>`).join('')}
            </div>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Found', '已找')} · ${found.length}/${validMap.size}</div>
            <div style="font-size:12px;line-height:1.45;opacity:.75;">${t('3L=+1 · 4L=+2 · 5L=+3 · 6L=+5 · 7L=+7. Adjacent diagonals count!', '3字母+1 · 4字母+2 · 5字母+3 · 6字母+5，支持八方向对角连线！')}</div>
          </div>
        `;
        areaEl.innerHTML = arenaHtml(mainHtml, railHtml, ctx, game);
        areaEl.querySelector('#bgModeTrace').onclick = () => { inputMode = 'trace'; render(); };
        areaEl.querySelector('#bgModeType').onclick = () => { inputMode = 'type'; render(); const inp = areaEl.querySelector('#bgTypeIn'); if (inp && inp.focus) inp.focus(); };
        areaEl.querySelector('#bgSz4').onclick = () => startGame(4);
        areaEl.querySelector('#bgSz5').onclick = () => startGame(5);
        areaEl.querySelector('#bgNew').onclick = () => startGame(N);
        areaEl.querySelectorAll('[data-bg]').forEach((b) => {
          b.onclick = () => {
            if (phase !== 'play') return;
            const [r, c] = b.dataset.bg.split('-').map(Number);
            const last = path[path.length - 1];
            if (last && last[0] === r && last[1] === c) {
              if (path.length >= 3) submitWord(curWord, path);
              else { path.pop(); render(); }
              return;
            }
            const already = path.findIndex(([pr, pc]) => pr === r && pc === c);
            if (already >= 0) { path = path.slice(0, already + 1); sfx(ctx, 'tap'); render(); return; }
            if (!last || isAdj(last, [r, c])) {
              path.push([r, c]);
              sfx(ctx, 'press', 'tap');
              render();
            } else {
              path = [[r, c]];
              sfx(ctx, 'tap');
              render();
            }
          };
        });
        const subTrace = areaEl.querySelector('#bgSubmitTrace');
        if (subTrace) subTrace.onclick = () => submitWord(curWord, path);
        const clrTrace = areaEl.querySelector('#bgClearTrace');
        if (clrTrace) clrTrace.onclick = () => { path = []; render(); };
        const tIn = areaEl.querySelector('#bgTypeIn');
        if (tIn) {
          tIn.oninput = (e) => { typed = (e.target.value || '').toUpperCase().replace(/[^A-Z]/g, ''); };
          tIn.onkeydown = (e) => { if (e.key === 'Enter') { submitWord(typed); const again = areaEl.querySelector('#bgTypeIn'); if (again && again.focus) again.focus(); } };
        }
        const tGo = areaEl.querySelector('#bgTypeGo');
        if (tGo) tGo.onclick = () => { submitWord(typed); const again = areaEl.querySelector('#bgTypeIn'); if (again && again.focus) again.focus(); };
      }
      startGame(N);
      return () => clean.dispose();
    }

    // -----------------------------------------------------------------------
    // 5. word_ladder — Word Bridge (1-letter steps)
    // -----------------------------------------------------------------------
    if (v === 'word_ladder') {
      let li = 0, chain = [], hintStep = 1, msg = '', keepFocus = false;
      function loadLadder(i) {
        li = (i + LADDERS.length) % LADDERS.length;
        chain = [LADDERS[li][0]];
        hintStep = 1;
        msg = '';
        keepFocus = false;
        render();
      }
      function submitStep() {
        const inp = areaEl.querySelector('#wlIn');
        const next = (inp.value || '').trim().toUpperCase();
        const goal = LADDERS[li][LADDERS[li].length - 1];
        const prev = chain[chain.length - 1];
        if (!/^[A-Z]+$/.test(next) || next.length !== prev.length) {
          msg = t(`Enter a ${prev.length}-letter word.`, `请输入 ${prev.length} 个字母的英文词。`);
          keepFocus = true;
          sfx(ctx, 'error'); render(); return;
        }
        if (hamming(prev, next) !== 1) {
          msg = t(`Change exactly 1 letter from ${prev}.`, `每次只能把 ${prev} 的 1 个字母替换掉。`);
          keepFocus = true;
          sfx(ctx, 'error'); render(); return;
        }
        const dict = typeof window !== 'undefined' && window.CL_DICT;
        const ladder = LADDERS[li];
        const isDictValid = (dict && dict.ready)
          ? (next.length === 4 ? dict.hasFour(next) : dict.has(next))
          : ladder.includes(next);
        if (!isDictValid && !ladder.includes(next)) {
          msg = t(`"${next}" is not a valid English word!`, `「${next}」不是有效的英文单词！`);
          keepFocus = true;
          sfx(ctx, 'error'); atmoShake(ctx, 4, 150); render(); return;
        }
        if (chain.includes(next)) {
          msg = t(`You already stepped on "${next}"!`, `「${next}」已经走过了！`);
          keepFocus = true;
          sfx(ctx, 'error'); render(); return;
        }
        chain.push(next);
        sfx(ctx, 'tap');
        if (next === goal) {
          msg = t(`Bridge complete in ${chain.length - 1} steps! +3 pts`, `成功搭桥！共 ${chain.length - 1} 步，+3 分`);
          keepFocus = false;
          sfx(ctx, 'win'); award(ctx, 0, 3); burst(ctx, areaEl);
        } else {
          msg = '';
          keepFocus = true;
        }
        render();
      }
      function render() {
        const ladder = LADDERS[li];
        const goal = ladder[ladder.length - 1];
        const wordLen = goal.length;
        const solved = chain[chain.length - 1] === goal;
        const totalRows = solved ? chain.length : Math.max(ladder.length, chain.length + 1);
        const rungs = [];
        for (let r = 0; r < totalRows; r++) {
          const isGoalRow = r === totalRows - 1;
          const isStartRow = r === 0;
          const word = r < chain.length ? chain[r] : (isGoalRow ? goal : null);
          const prevWord = r > 0 && r < chain.length ? chain[r - 1] : null;
          const isNextRow = !solved && r === chain.length && !isGoalRow;
          let tagText = '';
          let tagCls = '';
          if (isStartRow) { tagText = t('Start', '起点'); tagCls = 'is-start'; }
          else if (isGoalRow) { tagText = solved ? t('Solved!', '已抵达!') : t('Target', '目标'); tagCls = solved ? 'is-done' : 'is-goal'; }
          else if (isNextRow) { tagText = t('Next', '下一步'); tagCls = 'is-next'; }
          else if (word) { tagText = t('Step', '第') + ' ' + r + (ctx.lang === 'zh' ? '步' : ''); tagCls = 'is-done'; }
          else { tagText = t('Par', '参考'); }

          const tiles = Array.from({ length: wordLen }, (_, ci) => {
            if (!word) {
              return `<span class="cl-ladder-tile is-empty${isNextRow ? ' is-next' : ''}" aria-hidden="true">${isNextRow && ci === 0 ? '·' : ''}</span>`;
            }
            const ch = word[ci] || '';
            const changed = prevWord && prevWord[ci] !== ch;
            const cls = isStartRow ? 'is-start' : (isGoalRow ? (solved ? 'is-changed' : 'is-goal') : (changed ? 'is-changed' : ''));
            return `<span class="cl-ladder-tile ${cls}">${esc(ch)}</span>`;
          }).join('');

          rungs.push(`<div class="cl-ladder-rung">
            <span class="cl-ladder-step-num">${isStartRow ? 'S' : (isGoalRow ? 'G' : r)}</span>
            <div class="cl-ladder-tiles">${tiles}</div>
            <span class="cl-ladder-tag ${tagCls}">${esc(tagText)}</span>
          </div>`);
        }

        const mainHtml = `
          <div class="cl-prompt-card" style="text-align:center;margin-bottom:14px;padding:22px 20px;width:100%;background:radial-gradient(ellipse at 50% 0%,rgba(212,164,66,.14),transparent 65%),#FFFFFF;border:1.5px solid rgba(27,21,37,.14);">
            <div style="font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:.12em;opacity:.68;">${t('Change one letter per step', '每次仅改一个字母连接首尾')}</div>
            <div style="display:flex;justify-content:center;align-items:center;gap:14px;margin-top:10px;font-family:var(--font-display,Georgia,serif);font-size:26px;font-weight:800;">
              <span class="cl-pill" style="font-size:19px;padding:7px 17px;background:#1B1525;color:#F8D67D;letter-spacing:.08em;">${esc(ladder[0])}</span>
              <span style="opacity:.45;font-size:18px;">→ ${Math.max(1, ladder.length - 1)} ${t('steps', '步')} →</span>
              <span class="cl-pill" style="font-size:19px;padding:7px 17px;background:#92400E;color:#FFFDF7;border:1px solid #78350F;letter-spacing:.08em;">${esc(goal)}</span>
            </div>
          </div>
          <div class="cl-ladder-rungs" aria-label="${esc(t('Word bridge letter ladder', '词链阶梯'))}">
            ${rungs.join('')}
          </div>
          <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;align-items:center;">
            <input class="cl-input" id="wlIn" maxlength="${goal.length}" placeholder="${t('Next word...', '下一步词...')}" style="max-width:190px;text-transform:uppercase;font-weight:800;letter-spacing:.08em;"${solved ? ' disabled' : ''}>
            <button class="cl-btn cl-btn-primary" id="wlGo"${solved ? ' disabled' : ''}>${t('Step', '推进')}</button>
            <button class="cl-btn" id="wlHint"${solved ? ' disabled' : ''} style="background:#EFE7D8;color:#1B1525;border:1px solid rgba(27,21,37,.18);">${t('Hint', '提示')}</button>
            <button class="cl-btn cl-btn-ghost" id="wlUndo">${ico(ctx, 'undo')} ${t('Undo', '撤销')}</button>
            <button class="cl-btn cl-btn-accent" id="wlNew">${t('Next Bridge', '换一题')}</button>
          </div>
          ${msg ? `<div class="cl-status-banner" style="margin-top:14px;">${esc(msg)}</div>` : ''}
        `;
        const railHtml = `
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Bridge Steps', '当前步数')}</div>
            <div class="cl-stopwatch-big" style="font-size:48px;">${Math.max(0, chain.length - 1)}</div>
            <div style="font-size:12px;opacity:.68;margin-top:4px;">${t('Par path:', '参考步数：')} ${Math.max(1, ladder.length - 1)}</div>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Rules', '搭桥规则')}</div>
            <div style="font-size:12.5px;line-height:1.5;opacity:.78;">${t('Swap exactly one letter per move until you land on the target word.', '每一步只能改动一个字母，直到成功抵达目标单词。')}</div>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Puzzle', '题号')}</div>
            <div style="font-size:14px;font-weight:800;">#${li + 1} / ${LADDERS.length}</div>
          </div>
        `;
        areaEl.innerHTML = arenaHtml(mainHtml, railHtml, ctx, game);
        const inp = areaEl.querySelector('#wlIn');
        if (inp) {
          inp.onkeydown = (e) => { if (e.key === 'Enter') submitStep(); };
          if (keepFocus && !solved) {
            keepFocus = false;
            try { inp.focus({ preventScroll: true }); } catch (_) { inp.focus(); }
          }
        }
        areaEl.querySelector('#wlGo').onclick = submitStep;
        areaEl.querySelector('#wlHint').onclick = () => {
          const suggest = ladder[Math.min(chain.length, ladder.length - 1)];
          msg = t(`Suggested next step: ${suggest}`, `推荐下一步：${suggest}`);
          hintStep++;
          sfx(ctx, 'flip');
          render();
        };
        areaEl.querySelector('#wlUndo').onclick = () => { if (chain.length > 1) { chain.pop(); msg = ''; render(); } };
        areaEl.querySelector('#wlNew').onclick = () => loadLadder(li + 1);
      }
      loadLadder(randInt(LADDERS.length));
      return () => clean.dispose();
    }

    // -----------------------------------------------------------------------
    // 6. unique_one_clue — Single Clue Co-op with Duplicate Detection
    // -----------------------------------------------------------------------
    if (v === 'unique_one_clue') {
      const live = liveOf(ctx);
      const roleMode = liveRole(ctx);
      const isLiveHost = roleMode === 'host' && !!live;
      const isLiveRemote = (roleMode === 'controller' || roleMode === 'audience' || roleMode === 'tv') && !!live;
      let secret = ctx.pick(agentPool), hidden = false, clues = [], guess = '', status = '', teamScore = 0;
      let guesserId = null, clueById = {}, uqPhase = 'clue', uqSeq = 0, remPub = null, remPriv = null;
      const stemOf = (s) => String(s || '').toLowerCase().trim().replace(/[^a-z0-9\u4e00-\u9fff]/g, '').replace(/(ch|sh|x|z|ss)es$/, '$1').replace(/(ings|ing|ed|s)$/, '');

      const myId = liveMyId(ctx);
      function assignGuesser() {
        const seats = livePlayersList(ctx).filter((p) => p && p.id && p.role !== 'tv' && p.role !== 'audience');
        const remote = seats.filter((p) => p.id !== myId);
        if (remote.length) guesserId = remote[0].id;
        else if (seats.length) guesserId = seats[0].id;
      }
      function analyzedClues() {
        const freq = {};
        clues.forEach((c) => { const st = stemOf(c); freq[st] = (freq[st] || 0) + 1; });
        return clues.map((c) => ({ text: c, clashed: freq[stemOf(c)] > 1 }));
      }
      function pushUqSync() {
        if (!isLiveHost) return;
        if (!guesserId) assignGuesser();
        const items = analyzedClues();
        const pub = {
          phase: uqPhase,
          guesserId,
          teamScore,
          status,
          clues: uqPhase === 'clue' ? items.map((x, i) => ({ text: '•••', clashed: false, idx: i })) : items,
          surviving: uqPhase === 'clue' ? [] : items.filter((x) => !x.clashed).map((x) => x.text),
          secret: uqPhase === 'reveal' ? secret : null,
          submittedCount: clues.length,
        };
        const priv = {};
        livePlayersList(ctx).forEach((p) => {
          if (!p || !p.id || p.role === 'tv' || p.role === 'audience') return;
          priv[p.id] = p.id === guesserId ? { isGuesser: true, word: null } : { isGuesser: false, word: secret };
        });
        try { live.broadcastStage(game.slug || 'single-clue-coop', pub, priv); } catch (_) {}
      }
      function renderUqRemote() {
        const p = remPub || { phase: 'clue', clues: [], surviving: [], teamScore: 0 };
        const pr = remPriv;
        if (roleMode === 'tv') {
          areaEl.innerHTML = `<div style="max-width:960px;margin:0 auto;text-align:center;">
            <div class="cl-status-banner" style="font-size:20px;font-weight:900;margin-bottom:14px;">${p.secret ? esc(p.secret) : t(`${p.submittedCount || 0} Clues Locked`, `已锁定 ${p.submittedCount || 0} 条线索`)} · ${t('Score', '总分')} ${p.teamScore || 0}</div>
            <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center;">
              ${(p.clues || []).map((c) => `<span class="cl-pill${c.clashed ? ' cl-clue-clash-strike' : ''}" style="font-size:24px;padding:12px 20px;${c.clashed ? 'background:#FEE2E2;color:#7F1D1D;text-decoration:line-through;border:2px solid #DC2626;' : 'background:#DCFCE7;color:#14532D;border:2px solid #166534;'}">${esc(c.text)}</span>`).join('')}
            </div>
          </div>`;
          return;
        }
        const isG = pr && pr.isGuesser;
        areaEl.innerHTML = `<div class="cl-phone-ctrl">
          ${liveShell(live, { title: game.name, role: roleMode, t })}
          ${isG
            ? `<div class="cl-panel" style="text-align:center;padding:24px 16px;">
                <div style="font-weight:900;margin-bottom:10px;">${t('YOU ARE THE GUESSER', '你是猜词人')}</div>
                <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-bottom:14px;">${(p.surviving || []).length ? p.surviving.map((w) => `<span class="cl-pill" style="background:#DCFCE7;color:#14532D;font-size:18px;">${esc(w)}</span>`).join('') : t('Waiting for unique clues…', '等待队友提交线索…')}</div>
                ${p.phase === 'guess' ? `<div style="display:flex;gap:6px;"><input class="cl-input" id="uqRemGuess" placeholder="${t('Your guess…', '输入答案…')}" style="flex:1;"><button type="button" class="cl-btn cl-btn-primary" id="uqRemGo">${t('Guess', '提交')}</button></div>` : ''}
              </div>`
            : `<div class="cl-panel" style="text-align:center;padding:22px 16px;">
                <div style="font-size:11px;font-weight:900;opacity:.75;">${t('SECRET WORD', '秘密词')}</div>
                <div style="font-family:var(--font-display,Georgia,serif);font-size:32px;font-weight:900;margin:8px 0 14px;">${esc((pr && pr.word) || '•••')}</div>
                <div style="display:flex;gap:6px;"><input class="cl-input" id="uqRemClue" placeholder="${t('One-word clue…', '单词线索…')}" style="flex:1;"><button type="button" class="cl-btn cl-btn-primary" id="uqRemSend">${t('Lock', '锁定')}</button></div>
              </div>`}
        </div>`;
        const sb = areaEl.querySelector('#uqRemSend');
        if (sb) sb.onclick = () => {
          const val = (areaEl.querySelector('#uqRemClue')?.value || '').trim().split(/\s+/)[0];
          if (val) { live.sendControllerInput(game.slug || 'single-clue-coop', 'submit_clue', { clue: val }); sfx(ctx, 'tap'); }
        };
        const gb = areaEl.querySelector('#uqRemGo');
        if (gb) gb.onclick = () => {
          const val = (areaEl.querySelector('#uqRemGuess')?.value || '').trim();
          if (val) live.sendControllerInput(game.slug || 'single-clue-coop', 'submit_guess', { guess: val });
        };
      }
      if (isLiveRemote) {
        const c = live.getLastStageSync && live.getLastStageSync(game.slug || 'single-clue-coop');
        if (c && c.state) { remPub = c.state; remPriv = c.privateState || null; }
        clean.onLive('stage_sync', (m) => {
          if (!m || m.gameId !== (game.slug || 'single-clue-coop') || (typeof m.seq === 'number' && m.seq < uqSeq)) return;
          uqSeq = m.seq || uqSeq; remPub = m.state; remPriv = m.privateState || null; renderUqRemote();
        });
        renderUqRemote();
        return () => clean.dispose();
      }
      if (isLiveHost) {
        assignGuesser();
        clean.onLive('controller_input', (m) => {
          if (!m || m.gameId !== (game.slug || 'single-clue-coop')) return;
          if (m.action === 'submit_clue' && m.payload && m.payload.clue) {
            const val = String(m.payload.clue).trim().split(/\s+/)[0];
            if (!val) return;
            clueById[m.fromId] = val;
            clues = Object.values(clueById);
            const hasClash = analyzedClues().some((x) => x.clashed);
            if (hasClash) sfx(ctx, 'clashStrike', 'buzz');
            else sfx(ctx, 'tap');
            pushUqSync(); render();
          } else if (m.action === 'submit_guess' && m.payload && m.payload.guess) {
            guess = String(m.payload.guess).trim();
            uqPhase = 'reveal'; hidden = false;
            if (guess.toUpperCase() === secret.toUpperCase()) {
              teamScore++; status = t(`Team win! "${secret}" matched! +3 pts`, `团队胜利！猜中「${secret}」！+3 分`);
              const survCnt = analyzedClues().filter((x) => !x.clashed).length;
              sfx(ctx, 'crowdCheer', 'win'); award(ctx, 0, 3); burst(ctx, areaEl);
              finishRound(ctx, { slug: game.slug, engine: 'E06', survivingClues: survCnt, streak: teamScore, mistakes: clues.length - survCnt });
              hostQuip(ctx, 'celebrate', 'Unique clues nailed it!', '绝妙线索一击命中！');
            } else {
              status = t(`Missed! The secret word was "${secret}".`, `差一点！正确答案是「${secret}」。`);
              sfx(ctx, 'error');
              hostQuip(ctx, 'roast', 'Blame the duplicate clues!', '都怪撞车线索！');
            }
            pushUqSync(); render();
          }
        });
        pushUqSync();
      }
      function render() {
        const items = analyzedClues();
        const uniqueCount = items.filter((x) => !x.clashed).length;
        const dupCount = items.length - uniqueCount;
        const mainHtml = `
          <div class="cl-prompt-card" style="text-align:center;margin:0 0 16px;width:100%;max-width:100%;padding:28px 24px;background:radial-gradient(ellipse at 50% 0%,rgba(212,164,66,.16),transparent 65%),#FFFFFF;border:1.5px solid rgba(27,21,37,.14);">
            <div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.14em;opacity:.68;">${t('Secret Target Word', '秘密目标词')}</div>
            <div style="font-family:var(--font-display,Georgia,serif);font-size:clamp(34px,4.5vw,48px);font-weight:800;letter-spacing:.05em;margin:10px 0 14px;color:#1B1525;">${hidden ? '• • • • • •' : esc(secret)}</div>
            <button class="cl-btn cl-btn-sm" id="uqHide" style="background:#EFE7D8;color:#1B1525;border:1px solid rgba(27,21,37,.18);">${ico(ctx, hidden ? 'eye' : 'eyeOff')} ${hidden ? t('Show Word', '显示目标词') : t('Hide for Guesser', '为猜词人隐藏')}</button>
          </div>
          <div class="cl-panel" style="margin-bottom:14px;width:100%;background:#FFFFFF;border:1.5px solid rgba(27,21,37,.12);">
            <div style="font-weight:800;margin-bottom:10px;display:flex;align-items:center;gap:8px;">
              <span style="padding:3px 9px;border-radius:999px;background:#1B1525;color:#F4C35C;font-size:11px;font-weight:900;">1</span>
              <span>${t('Collect 1-word clues (duplicates cross out automatically)', '收集单字线索（重复词自动作废）')}</span>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
              <input class="cl-input" id="uqClueIn" placeholder="${t('Add a single-word clue...', '添加一个单字线索...')}" style="flex:1;min-width:180px;">
              <button class="cl-btn cl-btn-primary" id="uqAdd">${t('Add Clue', '加入线索')}</button>
              ${isLiveHost && uqPhase === 'clue' && clues.length ? `<button class="cl-btn cl-btn-gold cl-btn-sm" id="uqReveal">${t('Send to Guesser', '发送给猜词人')}</button>` : ''}
              <button class="cl-btn cl-btn-ghost cl-btn-sm" id="uqClearC">${t('Clear', '清空')}</button>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              ${items.length ? items.map((x) => `<span class="cl-pill${x.clashed ? ' cl-clue-clash-strike' : ''}" style="${x.clashed ? 'background:#FEE2E2;color:#7F1D1D;text-decoration:line-through;border-color:#B82925;' : 'background:#DCFCE7;color:#14532D;border-color:#166534;'}">${esc(x.text)}${x.clashed ? ' (' + t('DUP', '重复') + ')' : ''}</span>`).join('') : `<span style="opacity:.62;font-size:13px;">${t('No clues submitted yet.', '还没有提交线索。')}</span>`}
            </div>
          </div>
          <div class="cl-panel" style="width:100%;background:#FFFFFF;border:1.5px solid rgba(27,21,37,.12);">
            <div style="font-weight:800;margin-bottom:10px;display:flex;align-items:center;gap:8px;">
              <span style="padding:3px 9px;border-radius:999px;background:#166534;color:#FFFDF8;font-size:11px;font-weight:900;">2</span>
              <span>${t('Guesser submits final guess', '猜词人提交最终答案')}</span>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <input class="cl-input" id="uqGuess" value="${esc(guess)}" placeholder="${t('Final guess...', '输入最终猜词...')}" style="flex:1;min-width:180px;">
              <button class="cl-btn" id="uqCheck" style="background:#166534;color:#FFFDF8;border:0;font-weight:800;">${t('Check Guess', '核对答案')}</button>
              <button class="cl-btn" id="uqNew" style="background:#EFE7D8;color:#1B1525;border:1px solid rgba(27,21,37,.16);">${t('New Word', '换一词')}</button>
            </div>
          </div>
          ${status ? `<div class="cl-status-banner" style="margin-top:12px;font-weight:800;">${esc(status)}</div>` : ''}
        `;
        const railHtml = `
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Clue Ledger', '线索统计')}</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <div style="padding:12px;border-radius:14px;background:#DCFCE7;color:#14532D;text-align:center;">
                <div style="font-size:10px;font-weight:800;text-transform:uppercase;">${t('Valid', '有效')}</div>
                <div style="font-family:var(--font-display,Georgia,serif);font-size:32px;font-weight:700;">${uniqueCount}</div>
              </div>
              <div style="padding:12px;border-radius:14px;background:#FEE2E2;color:#7F1D1D;text-align:center;">
                <div style="font-size:10px;font-weight:800;text-transform:uppercase;">${t('Crossed', '重复')}</div>
                <div style="font-family:var(--font-display,Georgia,serif);font-size:32px;font-weight:700;">${dupCount}</div>
              </div>
            </div>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('How It Works', '协作规则')}</div>
            <div style="font-size:13px;opacity:.82;line-height:1.5;">${t('Every teammate writes one single-word hint. Identical hints cancel each other out before the guesser peeks!', '每位队友写一个单词提示。相同提示会相互抵消，再由猜词人作答。')}</div>
          </div>
        `;
        areaEl.innerHTML = arenaHtml(mainHtml, railHtml, ctx, game);
        areaEl.querySelector('#uqHide').onclick = () => { hidden = !hidden; sfx(ctx, 'flip'); render(); };
        areaEl.querySelector('#uqAdd').onclick = () => {
          const val = (areaEl.querySelector('#uqClueIn').value || '').trim().split(/\s+/)[0];
          if (!val) return;
          clues.push(val);
          if (analyzedClues().some((x) => x.clashed)) sfx(ctx, 'clashStrike', 'buzz');
          else sfx(ctx, 'tap');
          pushUqSync(); render();
        };
        areaEl.querySelector('#uqClearC').onclick = () => { clues = []; clueById = {}; uqPhase = 'clue'; pushUqSync(); render(); };
        const revBtn = areaEl.querySelector('#uqReveal');
        if (revBtn) revBtn.onclick = () => {
          uqPhase = 'guess';
          if (analyzedClues().some((x) => x.clashed)) sfx(ctx, 'clashStrike', 'buzz');
          else sfx(ctx, 'press', 'tap');
          pushUqSync(); render();
        };
        areaEl.querySelector('#uqGuess').oninput = (e) => { guess = e.target.value; };
        areaEl.querySelector('#uqCheck').onclick = () => {
          const g = guess.trim().toUpperCase();
          hidden = false; uqPhase = 'reveal';
          if (g === secret.toUpperCase()) {
            teamScore++;
            const survCnt = analyzedClues().filter((x) => !x.clashed).length;
            status = t(`Team win! "${secret}" matched! +3 pts`, `团队胜利！猜中「${secret}」！+3 分`);
            sfx(ctx, 'crowdCheer', 'win'); award(ctx, 0, 3); burst(ctx, areaEl);
            finishRound(ctx, { slug: game.slug, engine: 'E06', survivingClues: survCnt, streak: teamScore, mistakes: clues.length - survCnt });
          } else {
            status = t(`Missed! The secret word was "${secret}".`, `差一点！正确答案是「${secret}」。`);
            sfx(ctx, 'error');
          }
          pushUqSync(); render();
        };
        areaEl.querySelector('#uqNew').onclick = () => { secret = ctx.pick(agentPool); hidden = false; clues = []; clueById = {}; guess = ''; status = ''; uqPhase = 'clue'; pushUqSync(); render(); };
      }
      render();
      return () => clean.dispose();
    }

    // -----------------------------------------------------------------------
    // 7. four_card_rotate — Clover Links (4 rotatable word cards)
    // -----------------------------------------------------------------------
    if (v === 'four_card_rotate') {
      const gridPool = (ctx.decks.grids && ctx.decks.grids.length) ? ctx.decks.grids : [{ topic: 'Parlor', words: FALLBACK_WORDS }];
      let cards = [], clues = ['', '', '', ''], targetRot = [], msg = '', topic = '', scrambled = false, solved = false;
      function setup() {
        const g = ctx.pick(gridPool);
        topic = g.topic || '';
        const ws = ctx.shuffle(g.words.length >= 16 ? g.words : FALLBACK_WORDS).slice(0, 16);
        cards = [0, 1, 2, 3].map((i) => ({
          words: ws.slice(i * 4, i * 4 + 4),
          rot: 0,
        }));
        targetRot = [0, 0, 0, 0];
        clues = ['', '', '', ''];
        scrambled = false;
        solved = false;
        msg = t(`Topic: ${topic}. Write 4 side clues, then Scramble & Solve!`, `主题：${topic}。填写四边关联词后点击「打乱还原」！`);
        render();
      }
      function updateClueChips() {
        const sideShort = [t('N', '北'), t('E', '东'), t('S', '南'), t('W', '西')];
        const countEl = areaEl.querySelector('#clClueCount');
        if (countEl) countEl.textContent = `${clues.filter((s) => s.trim()).length} / 4`;
        const gridEl = areaEl.querySelector('#clClueChips');
        if (gridEl) {
          gridEl.innerHTML = sideShort.map((dir, i) => {
            const val = (clues[i] || '').trim();
            return `<div class="cl-clover-chip${val ? ' is-filled' : ''}">
              <span class="cl-clover-chip-dir">${dir}</span>
              <span class="cl-clover-chip-val">${esc(val || t('Empty', '待填写'))}</span>
            </div>`;
          }).join('');
        }
      }
      function render() {
        const sideLabels = [t('North', '北'), t('East', '东'), t('South', '南'), t('West', '西')];
        const sideShort = [t('N', '北'), t('E', '东'), t('S', '南'), t('W', '西')];
        const mainHtml = `
          <div class="cl-status-banner" style="margin-bottom:14px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;"><span>${esc(msg)}</span>${topic ? `<span class="cl-pill" style="background:#EFE7D8;color:#3D3347;border:1px solid rgba(27,21,37,.16);font-size:11.5px;font-weight:800;flex-shrink:0;">${t('Topic:', '主题：')} ${esc(topic)}</span>` : ''}</div>
          <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;max-width:520px;width:100%;margin:0 auto 16px;">
            ${cards.map((c, idx) => {
              const r = c.rot % 4;
              const arr = [0, 1, 2, 3].map((k) => c.words[(k - r + 4) % 4]);
              return `<button type="button" class="cl-panel" data-rot="${idx}" style="cursor:pointer;padding:16px;text-align:center;border:1.5px solid ${r === 0 ? 'rgba(20,112,82,.38)' : 'rgba(122,53,107,.35)'};border-radius:18px;box-shadow:0 12px 24px -12px rgba(27,21,37,.22);background:#FFFFFF;color:#1B1525;">
                <div style="font-size:11px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;color:${r === 0 ? '#147052' : '#7A356B'};margin-bottom:10px;">${t('Card', '卡')} ${idx + 1} · ${c.rot * 90}° ↻</div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;font-size:12.5px;font-weight:800;">
                  ${arr.map((w) => `<span style="padding:8px 6px;background:#F6EFE2;color:#1B1525;border-radius:9px;border:1px solid rgba(27,21,37,.12);">${esc(w)}</span>`).join('')}
                </div>
              </button>`;
            }).join('')}
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin-bottom:16px;">
            ${sideLabels.map((lbl, i) => `<input class="cl-input" data-side="${i}" value="${esc(clues[i])}" placeholder="${lbl} ${t('clue...', '关联词...')}" style="max-width:none;">`).join('')}
          </div>
          <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
            <button class="cl-btn cl-btn-accent" id="clScramble">${ico(ctx, 'shuffle')} ${t('Scramble Cards', '打乱旋转')}</button>
            <button class="cl-btn cl-btn-primary" id="clCheck">${ico(ctx, 'check')} ${t('Check Alignment', '检查对齐')}</button>
            <button class="cl-btn" id="clNew" style="background:#EFE7D8;color:#1B1525;border:1px solid rgba(27,21,37,.18);">${t('New Set', '换一组')}</button>
          </div>
        `;
        const alignedCount = scrambled ? cards.filter((c, i) => c.rot % 4 === targetRot[i]).length : 0;
        const clueWritten = clues.filter((s) => s.trim()).length;
        const phaseLabel = solved ? t('Solved & aligned', '已完美对齐') : (scrambled ? t('Rotate cards back to 0°', '点击卡片还原至 0°') : t('Ready to scramble', '待打乱开始'));
        const railHtml = `
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Solve Status', '还原进度')}</div>
            <div class="cl-stopwatch-big" style="font-size:44px;color:${solved ? '#147052' : (scrambled ? '#7A356B' : '#574E66')};">${alignedCount}<span style="font-size:22px;opacity:.42;">/4</span></div>
            <div style="margin-top:8px;display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;font-size:11.5px;font-weight:800;background:${solved ? '#E7F3EE' : (scrambled ? '#F4E8F2' : '#EFE7D8')};color:${solved ? '#0F543D' : (scrambled ? '#4E1C44' : '#3D3347')};border:1px solid ${solved ? 'rgba(20,112,82,.3)' : (scrambled ? 'rgba(122,53,107,.28)' : 'rgba(27,21,37,.14)')};">${esc(phaseLabel)}</div>
          </div>
          <div class="cl-rail-block">
            <div style="display:flex;justify-content:space-between;align-items:baseline;">
              <div class="cl-rail-title">${t('Clues', '四边线索')}</div>
              <span id="clClueCount" style="font-size:12.5px;font-weight:800;color:${clueWritten === 4 ? '#147052' : '#574E66'};font-variant-numeric:tabular-nums;">${clueWritten} / 4</span>
            </div>
            <div id="clClueChips" class="cl-clover-chips">
              ${sideShort.map((dir, i) => {
                const val = (clues[i] || '').trim();
                return `<div class="cl-clover-chip${val ? ' is-filled' : ''}">
                  <span class="cl-clover-chip-dir">${dir}</span>
                  <span class="cl-clover-chip-val">${esc(val || t('Empty', '待填写'))}</span>
                </div>`;
              }).join('')}
            </div>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('How to Play', '四叶草玩法')}</div>
            <div style="font-size:12.5px;line-height:1.5;opacity:.78;">${t('Write one linking clue on each side (N/E/S/W), hit Scramble, then tap cards to rotate them back to 0°.', '在四边分别写下关联词，点击「打乱旋转」，再由队友旋转还原所有卡片。')}</div>
          </div>
        `;
        areaEl.innerHTML = arenaHtml(mainHtml, railHtml, ctx, game);
        areaEl.querySelectorAll('[data-rot]').forEach((b) => {
          b.onclick = () => { const i = Number(b.dataset.rot); cards[i].rot = (cards[i].rot + 1) % 4; scrambled = true; solved = false; sfx(ctx, 'flip'); render(); };
        });
        areaEl.querySelectorAll('[data-side]').forEach((inp) => {
          inp.oninput = (e) => { clues[Number(inp.dataset.side)] = e.target.value; updateClueChips(); };
        });
        areaEl.querySelector('#clScramble').onclick = () => {
          cards.forEach((c) => { c.rot = 1 + randInt(3); });
          scrambled = true;
          solved = false;
          sfx(ctx, 'shuffle');
          msg = t('Cards rotated! Click any card to restore all to 0° alignment.', '已随机旋转！点击卡片把 4 张都旋回原位。');
          render();
        };
        areaEl.querySelector('#clCheck').onclick = () => {
          if (!scrambled) {
            msg = t('Scramble the cards first to start solving!', '请先点击「打乱旋转」再开始还原验证！');
            sfx(ctx, 'tap');
            render();
            return;
          }
          const ok = cards.every((c, i) => c.rot % 4 === targetRot[i]);
          if (ok) {
            solved = true;
            msg = t('Perfect clover alignment! +4 pts', '完美对齐！+4 分');
            sfx(ctx, 'win'); award(ctx, 0, 4); burst(ctx, areaEl);
          } else {
            solved = false;
            msg = t('Not aligned yet — keep rotating!', '还没全部对齐，继续旋转试试！');
            sfx(ctx, 'error');
          }
          render();
        };
        areaEl.querySelector('#clNew').onclick = setup;
      }
      setup();
      return () => clean.dispose();
    }

    // -----------------------------------------------------------------------
    // 8. three_code_cipher — 4-Word 3-Digit Cipher Transmission
    // -----------------------------------------------------------------------
    if (v === 'three_code_cipher') {
      let words = [], code = [], hideCode = false, pickArr = [], clueTxts = ['', '', ''], hits = 0, misses = 0, botIntercepts = 0, roundNo = 1, kwLog = [[], [], [], []], msg = '', matchDone = false;
      function initMatch() {
        words = ctx.shuffle(agentPool).slice(0, 4);
        hits = 0; misses = 0; botIntercepts = 0; roundNo = 1; matchDone = false;
        kwLog = [[], [], [], []];
        newRound();
      }
      function newRound() {
        code = ctx.shuffle([1, 2, 3, 4]).slice(0, 3);
        pickArr = [];
        clueTxts = ['', '', ''];
        hideCode = false;
        msg = t(`Round ${roundNo}: Clue-giver peeks at the code & writes 3 clues!`, `第 ${roundNo} 轮：加密者查看三位密码并写下 3 条线索！`);
        render();
      }
      function render() {
        const mainHtml = `
          <div class="cl-prompt-card" style="text-align:center;margin-bottom:14px;padding:20px 18px;width:100%;background:radial-gradient(ellipse at 50% 0%,rgba(212,164,66,.16),transparent 65%),#FFFFFF;border:1.5px solid rgba(27,21,37,.14);">
            <div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.14em;opacity:.68;">${t('Secret 3-Digit Sequence', '秘密三位密码')} · R${roundNo}</div>
            <div style="font-family:var(--font-display,Georgia,serif);font-size:36px;font-weight:800;letter-spacing:.2em;margin:6px 0 10px;color:#1B1525;">${hideCode ? '? · ? · ?' : code.join(' · ')}</div>
            <button class="cl-btn cl-btn-sm" id="cpHide" style="background:#EFE7D8;color:#1B1525;border:1px solid rgba(27,21,37,.18);">${ico(ctx, hideCode ? 'eye' : 'eyeOff')} ${hideCode ? t('Reveal Code', '显示密码') : t('Hide Code', '隐藏密码')}</button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-bottom:12px;">
            ${words.map((w, i) => `<div class="cl-panel" style="text-align:center;padding:10px 6px;background:#FFFFFF;border:1.5px solid rgba(27,21,37,.12);border-radius:14px;"><div style="font-size:11px;font-weight:900;color:#147052;margin-bottom:2px;">#${i + 1}</div><div style="font-family:var(--font-display,Georgia,serif);font-size:15px;font-weight:800;color:#1B1525;margin-bottom:4px;">${esc(w)}</div><div style="font-size:10.5px;color:#574E66;min-height:14px;line-height:1.3;">${kwLog[i].length ? kwLog[i].map(esc).join(' · ') : '—'}</div></div>`).join('')}
          </div>
          <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:12px;">
            ${[0, 1, 2].map((i) => `<input class="cl-input" data-ci="${i}" value="${esc(clueTxts[i])}" placeholder="${t('Clue', '线索')} ${i + 1}" style="max-width:none;">`).join('')}
          </div>
          <div style="text-align:center;margin-bottom:12px;">
            <div style="font-size:12.5px;font-weight:800;margin-bottom:8px;">${t('Guess the 3 numbers in order', '按顺序点击猜出三位密码')}: <strong style="color:#147052;font-size:15px;">${pickArr.join(' - ') || '—'}</strong></div>
            <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">
              ${[1, 2, 3, 4].map((n) => `<button type="button" class="cl-btn cl-btn-lg" data-num="${n}"${pickArr.includes(n) || pickArr.length >= 3 || matchDone ? ' disabled' : ''} style="min-width:52px;font-weight:900;background:#EFE7D8;color:#1B1525;border:1px solid rgba(27,21,37,.18);">${n}</button>`).join('')}
              <button class="cl-btn cl-btn-ghost" id="cpClr">${t('Reset', '清空')}</button>
              <button class="cl-btn cl-btn-primary" id="cpSub"${pickArr.length < 3 || matchDone ? ' disabled' : ''}>${t('Crack', '解密')}</button>
              <button class="cl-btn cl-btn-accent" id="cpNext">${matchDone ? t('New Match', '新对局') : t('Next Round', '下一轮')}</button>
            </div>
          </div>
          <div class="cl-status-banner">${esc(msg)}</div>
        `;
        const railHtml = `
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Signal Score', '破译战况')}</div>
            <div class="cl-tower-score" style="grid-template-columns:repeat(3,1fr);gap:6px;">
              <div class="cl-tower-box" style="background:#DCFCE7;color:#14532D;border-color:#15803D;padding:8px 4px;"><div style="font-size:10px;font-weight:800;">${t('Hits', '破译')}</div><div class="cl-tower-num" style="font-size:26px;">${hits}/2</div></div>
              <div class="cl-tower-box" style="background:#FEE2E2;color:#7F1D1D;border-color:#B8322A;padding:8px 4px;"><div style="font-size:10px;font-weight:800;">${t('Misses', '失误')}</div><div class="cl-tower-num" style="font-size:26px;">${misses}/2</div></div>
              <div class="cl-tower-box" style="background:#FEF3C7;color:#78350F;border-color:#D97706;padding:8px 4px;"><div style="font-size:10px;font-weight:800;">${t('Rival', '敌拦截')}</div><div class="cl-tower-num" style="font-size:26px;">${botIntercepts}/2</div></div>
            </div>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Transmission', '暗号规则')}</div>
            <div style="font-size:12.5px;line-height:1.5;opacity:.78;">${t('Keywords persist across rounds! Clues log beneath each keyword. Rival Bot tries to intercept from round 2 onward.', '四枚关键词贯穿整局！线索会自动归档到对应关键词下方，第 2 轮起敌方机器人尝试拦截破译！')}</div>
          </div>
        `;
        areaEl.innerHTML = arenaHtml(mainHtml, railHtml, ctx, game);
        areaEl.querySelector('#cpHide').onclick = () => { hideCode = !hideCode; render(); };
        areaEl.querySelectorAll('[data-ci]').forEach((inp) => { inp.oninput = (e) => { clueTxts[Number(inp.dataset.ci)] = e.target.value; }; });
        areaEl.querySelectorAll('[data-num]').forEach((b) => { b.onclick = () => { pickArr.push(Number(b.dataset.num)); sfx(ctx, 'tap'); render(); }; });
        areaEl.querySelector('#cpClr').onclick = () => { pickArr = []; render(); };
        areaEl.querySelector('#cpSub').onclick = () => {
          hideCode = false;
          code.forEach((digit, pos) => {
            const c = (clueTxts[pos] || '').trim();
            if (c) kwLog[digit - 1].push(c);
          });
          const teamOk = pickArr.join(',') === code.join(',');
          const rivalHit = roundNo >= 2 && kwLog.filter((a) => a.length >= 2).length >= 2 && Math.random() < 0.36;
          if (teamOk) { hits++; sfx(ctx, 'win'); award(ctx, 0, 2); }
          else { misses++; sfx(ctx, 'error'); }
          if (rivalHit) botIntercepts++;
          msg = `${teamOk ? t(`Cracked ${code.join('-')}!`, `破译成功 ${code.join('-')}！`) : t(`Missed — code was ${code.join('-')}.`, `失误，密码是 ${code.join('-')}。`)}${rivalHit ? ' ' + t('Rival Bot intercepted a signal!', '敌方机器人拦截了一次信号！') : ''}`;
          if (hits >= 2 || misses >= 2 || botIntercepts >= 2) {
            matchDone = true;
            if (hits >= 2 && botIntercepts < 2 && misses < 2) { burst(ctx, areaEl); sfx(ctx, 'crowdCheer', 'win'); }
            else { sfx(ctx, 'buzz'); }
          }
          roundNo++;
          render();
        };
        areaEl.querySelector('#cpNext').onclick = () => (matchDone ? initMatch() : newRound());
      }
      initMatch();
      return () => clean.dispose();
    }

    // -----------------------------------------------------------------------
    // 9. three_clues — Three-Word Trail (progressive clue reveal)
    // -----------------------------------------------------------------------
    if (v === 'three_clues') {
      let secret = '', hidden = false, clues = ['', '', ''], revealedCount = 0, guess = '', msg = '';
      function reset() {
        const pair = (ctx.decks.wordPairs && ctx.decks.wordPairs.length) ? ctx.pick(ctx.decks.wordPairs) : null;
        secret = (pair ? pair.majority : ctx.pick(agentPool)).toUpperCase();
        hidden = false;
        clues = ['', '', ''];
        revealedCount = 0;
        guess = '';
        msg = t('Write 3 single-word clues, then lock & reveal one at a time for bonus points!', '填写 3 个线索词，锁定后逐条揭晓抢更高分！');
        render();
      }
      function render() {
        const ptsNow = Math.max(1, 4 - revealedCount);
        const mainHtml = `
          <div class="cl-prompt-card" style="text-align:center;margin-bottom:16px;padding:28px 22px;width:100%;background:radial-gradient(ellipse at 50% 0%,rgba(212,164,66,.16),transparent 65%),#FFFFFF;border:1.5px solid rgba(27,21,37,.14);">
            <div style="font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:.14em;opacity:.68;">${t('Secret Word', '目标密词')} · ${t('Worth', '分值')} +${ptsNow}</div>
            <div style="font-family:var(--font-display,Georgia,serif);font-size:clamp(32px,4.2vw,44px);font-weight:800;margin:10px 0 14px;color:#1B1525;">${hidden ? '• • • • • •' : esc(secret)}</div>
            <button class="cl-btn cl-btn-sm" id="tcLock" style="background:#EFE7D8;color:#1B1525;border:1px solid rgba(27,21,37,.18);">${ico(ctx, hidden ? 'eye' : 'eyeOff')} ${hidden ? t('Show Secret', '显示目标') : t('Hide & Start Guessing', '隐藏并开始猜')}</button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-bottom:16px;">
            ${[0, 1, 2].map((i) => {
              if (!hidden) {
                return `<input class="cl-input" data-tc="${i}" value="${esc(clues[i])}" placeholder="${t('Clue', '线索')} ${i + 1}" style="max-width:none;">`;
              }
              const vis = i < revealedCount;
              return `<button type="button" class="cl-panel" data-rev="${i}" style="text-align:center;padding:16px 10px;font-weight:900;cursor:pointer;border-radius:14px;${vis ? 'background:#DCFCE7;color:#14532D;border:1.5px solid #15803D;' : 'background:#EFE7D8;color:#574E66;border:1px solid rgba(27,21,37,.16);'}">${vis ? esc(clues[i] || '—') : t(`Reveal #${i + 1}`, `揭晓 #${i + 1}`)}</button>`;
            }).join('')}
          </div>
          <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;align-items:center;">
            <input class="cl-input" id="tcGuess" value="${esc(guess)}" placeholder="${t('Guess the word...', '输入猜词...')}" style="max-width:230px;">
            <button class="cl-btn cl-btn-primary" id="tcCheck">${t('Guess', '猜词')}</button>
            <button class="cl-btn cl-btn-accent" id="tcNew">${t('New Word', '换一题')}</button>
          </div>
          <div class="cl-status-banner" style="margin-top:14px;">${esc(msg)}</div>
        `;
        const railHtml = `
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Current Value', '当前分值')}</div>
            <div class="cl-stopwatch-big" style="font-size:48px;color:#147052;">+${ptsNow}</div>
            <div style="font-size:12px;opacity:.68;margin-top:4px;">${t('Fewer clues = bigger score', '线索越少分越高')}</div>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Clues Revealed', '已揭晓线索')}</div>
            <div style="font-size:16px;font-weight:800;">${revealedCount} / 3</div>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('How to Play', '玩法')}</div>
            <div style="font-size:12.5px;line-height:1.5;opacity:.78;">${t('Write three 1-word clues, hide the target word, then flip clues one by one for your guesser.', '写下 3 个单词线索并隐藏目标词，逐条翻开让队友猜出答案。')}</div>
          </div>
        `;
        areaEl.innerHTML = arenaHtml(mainHtml, railHtml, ctx, game);
        areaEl.querySelector('#tcLock').onclick = () => { hidden = !hidden; if (hidden && revealedCount === 0) revealedCount = 1; sfx(ctx, 'flip'); render(); };
        areaEl.querySelectorAll('[data-tc]').forEach((inp) => { inp.oninput = (e) => { clues[Number(inp.dataset.tc)] = e.target.value; }; });
        areaEl.querySelectorAll('[data-rev]').forEach((b) => { b.onclick = () => { revealedCount = Math.max(revealedCount, Number(b.dataset.rev) + 1); sfx(ctx, 'tap'); render(); }; });
        areaEl.querySelector('#tcGuess').oninput = (e) => { guess = e.target.value; };
        areaEl.querySelector('#tcCheck').onclick = () => {
          if (guess.trim().toUpperCase() === secret) {
            hidden = false;
            msg = t(`Nailed it! +${ptsNow} pts`, `猜中了！+${ptsNow} 分`);
            sfx(ctx, 'win'); award(ctx, 0, ptsNow); burst(ctx, areaEl);
          } else {
            sfx(ctx, 'error');
            msg = t('Nope! Reveal another clue or try again.', '不对哦，再揭晓一条线索或再猜！');
          }
          render();
        };
        areaEl.querySelector('#tcNew').onclick = reset;
      }
      reset();
      return () => clean.dispose();
    }

    // -----------------------------------------------------------------------
    // 10. fast_association — Opposite Snap (10s lightning chain)
    // -----------------------------------------------------------------------
    let oppIdx = 0, timeLeft = 10, running = false, timerId = null, chain = [], score = 0, mode = 'opp', faMsg = '';
    const oppDeck = ctx.shuffle(OPPOSITES);
    function stop() { if (timerId) { clean.clearInterval(timerId); timerId = null; } running = false; }
    function start() {
      stop();
      timeLeft = 10;
      running = true;
      timerId = clean.setInterval(() => {
        timeLeft--;
        if (timeLeft <= 3 && timeLeft > 0) sfx(ctx, 'tick');
        if (timeLeft <= 0) { stop(); sfx(ctx, 'buzz'); }
        render();
      }, 1000);
      render();
    }
    function render() {
      const pair = oppDeck[oppIdx % oppDeck.length];
      const prompt = mode === 'opp' ? (ctx.lang === 'zh' && pair[2] ? pair[2] : pair[0]) : (chain.length ? chain[chain.length - 1] : pair[0]);
      const mainHtml = `
        <div style="display:flex;justify-content:center;gap:8px;margin-bottom:14px;">
          <button class="cl-chip${mode === 'opp' ? ' is-active' : ''}" id="faOpp">${t('Opposites', '反义词快答')}</button>
          <button class="cl-chip${mode === 'chain' ? ' is-active' : ''}" id="faCh">${t('Word Chain', '联想接龙')}</button>
        </div>
        <div class="cl-prompt-card" style="text-align:center;margin-bottom:16px;padding:34px 24px;width:100%;background:radial-gradient(ellipse at 50% 0%,rgba(212,164,66,.16),transparent 65%),#FFFFFF;border:1.5px solid rgba(27,21,37,.14);">
          <div style="font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:.12em;opacity:.68;">${mode === 'opp' ? t('Shout or type the opposite!', '说出或输入反义词！') : t('Enter a real connected word (3+ letters)!', '输入一个 3 字母以上的真实联想词！')}</div>
          <div style="font-family:var(--font-display,Georgia,serif);font-size:clamp(36px,5vw,54px);font-weight:800;margin:10px 0 0;color:#1B1525;">${esc(prompt)}</div>
        </div>
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;align-items:center;">
          <input class="cl-input" id="faIn" placeholder="${t('Fast answer...', '快速输入...')}" style="max-width:230px;">
          <button class="cl-btn cl-btn-primary" id="faGo">${t('Snap!', '抢答')}</button>
          <button class="cl-btn" id="faStart" style="background:#EFE7D8;color:#1B1525;border:1px solid rgba(27,21,37,.18);">${running ? t('Restart 10s', '重开 10s') : t('Start 10s', '开始 10s')}</button>
          <button class="cl-btn cl-btn-ghost" id="faSkip">${t('Skip', '跳过')}</button>
        </div>
        ${faMsg ? `<div class="cl-status-banner" style="margin-top:12px;font-weight:700;">${esc(faMsg)}</div>` : ''}
        ${chain.length ? `<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-top:14px;">${chain.slice(-10).map((w) => `<span class="cl-pill" style="background:#EFE7D8;color:#1B1525;">${esc(w)}</span>`).join('')}</div>` : ''}
      `;
      const railHtml = `
        <div class="cl-rail-block">
          <div class="cl-rail-title">${t('Snap Timer', '10秒倒计时')}</div>
          <div class="cl-stopwatch-big" style="font-size:48px;color:${timeLeft <= 3 ? '#F87171' : '#F4C35C'};">${fmtTime(timeLeft)}</div>
        </div>
        <div class="cl-rail-block">
          <div class="cl-rail-title">${t('Chain Score', '连答得分')}</div>
          <div class="cl-tower-score">
            <div class="cl-tower-box" style="background:#DCFCE7;color:#14532D;border-color:#15803D;"><div style="font-size:10.5px;font-weight:800;text-transform:uppercase;">${t('Pts', '得分')}</div><div class="cl-tower-num">${score}</div></div>
            <div class="cl-tower-box" style="background:#EFE7D8;color:#473E4F;border-color:rgba(27,21,37,.18);"><div style="font-size:10.5px;font-weight:800;text-transform:uppercase;">${t('Chain', '接龙')}</div><div class="cl-tower-num">${chain.length}</div></div>
          </div>
        </div>
        <div class="cl-rail-block">
          <div class="cl-rail-title">${t('Pace', '节奏')}</div>
          <div style="font-size:12.5px;line-height:1.5;opacity:.78;">${t('Answer before the 10-second timer buzzes to keep the lightning chain alive.', '在 10 秒闹钟响起前快速作答，延续接龙连胜！')}</div>
        </div>
      `;
      areaEl.innerHTML = arenaHtml(mainHtml, railHtml, ctx, game);
      areaEl.querySelector('#faOpp').onclick = () => { mode = 'opp'; faMsg = ''; render(); };
      areaEl.querySelector('#faCh').onclick = () => { mode = 'chain'; faMsg = ''; render(); };
      areaEl.querySelector('#faStart').onclick = start;
      areaEl.querySelector('#faSkip').onclick = () => { oppIdx++; faMsg = ''; sfx(ctx, 'flip'); render(); };
      const submit = () => {
        const raw = (areaEl.querySelector('#faIn').value || '').trim();
        const val = raw.toUpperCase();
        if (!val) return;
        if (mode === 'opp') {
          const accepted = [...(pair[1] || []), ...(pair[3] || [])].map((x) => String(x).toUpperCase());
          const ok = accepted.some((a) => a === val || (ctx.lang === 'zh' && raw.includes(a)));
          if (!ok) {
            faMsg = t(`Not an accepted opposite for ${pair[0]}! Try again.`, `「${raw}」不是「${prompt}」的反义词，再试一次！`);
            sfx(ctx, 'error'); atmoShake(ctx, 4, 150); render(); return;
          }
          faMsg = t(`Snap! ${pair[0]} ↔ ${val}! +1`, `命中！${prompt} ↔ ${raw}！+1`);
        } else {
          const dict = typeof window !== 'undefined' && window.CL_DICT;
          const isValid = /^[A-Z]{3,}$/.test(val) && !chain.includes(val) && ((dict && dict.ready) ? dict.has(val) : true);
          if (!isValid) {
            faMsg = chain.includes(val)
              ? t(`"${val}" was already used!`, `「${val}」已经用过了！`)
              : t(`Enter a real English word (3+ letters, no numbers).`, `请输入 3 个字母以上的真实英文单词。`);
            sfx(ctx, 'error'); atmoShake(ctx, 4, 150); render(); return;
          }
          faMsg = t(`Linked "${val}"! +1`, `接龙成功「${val}」！+1`);
        }
        chain.push(val);
        score++;
        award(ctx, 0, 1);
        sfx(ctx, 'win');
        oppIdx++;
        start();
      };
      areaEl.querySelector('#faGo').onclick = submit;
      areaEl.querySelector('#faIn').onkeydown = (e) => { if (e.key === 'Enter') submit(); };
    }
    render();
    return () => clean.dispose();
  };

  // =========================================================================
  // E07 — PLAYING CARDS & DICE TRAY (10 variants, ZERO real-money gambling)
  // =========================================================================

  window.CL_ENGINES['E07'] = function (areaEl, game, ctx) {
    const clean = createCleanup();
    const v = (game.engineConfig && game.engineConfig.variant) || 'liar_dice';
    const t = ctx.t;
    const esc = ctx.esc;

    // -----------------------------------------------------------------------
    // 1. color_match — 4-Player Grand Emerald Salon Last Card Table
    // -----------------------------------------------------------------------
    if (v === 'color_match') {
      const COLORS = [
        { id: 'R', hex: '#B8322A', label: t('Crimson', '红') },
        { id: 'B', hex: '#245B8A', label: t('Sapphire', '蓝') },
        { id: 'G', hex: '#1B6B52', label: t('Emerald', '绿') },
        { id: 'Y', hex: '#C78A17', label: t('Gold', '黄') },
      ];
      const colorMap = Object.fromEntries(COLORS.map((c) => [c.id, c.hex]));
      const stackingOn = hr(ctx, 'stacking', true) !== false;
      const mustCallLast = hr(ctx, 'callLastCard', true) !== false;
      const startCards = [5, 7, 10].includes(Number(hr(ctx, 'startCards', 7))) ? Number(hr(ctx, 'startCards', 7)) : 7;

      function buildDeck() {
        const d = [];
        ['R', 'B', 'G', 'Y'].forEach((c) => {
          ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '⊘', '⇄', '+2'].forEach((r) => d.push({ c, r }));
          ['1', '2', '3', '4', '5', '6', '7', '8', '9'].forEach((r) => d.push({ c, r }));
        });
        for (let i = 0; i < 4; i++) d.push({ c: 'W', r: '★' });
        for (let i = 0; i < 4; i++) d.push({ c: 'W', r: '+4' });
        return ctx.shuffle(d);
      }

      const live = liveOf(ctx);
      const roleMode = liveRole(ctx);
      const isLiveHost = roleMode === 'host' && !!live;
      const isLiveRemote = (roleMode === 'controller' || roleMode === 'audience' || roleMode === 'tv') && !!live;
      const myId = liveMyId(ctx);
      let lcSeq = 0, lcRemPub = null, lcRemPriv = null, lcPlayerToSeat = {};
      let drawPile, discard, seats, activeColor, turnIdx, dir, pendingDraw, calledLast, pickingWild, winnerIdx, msg, chatter;

      function lcPlayableOn(card, top, actCol, pDraw) {
        if (!card || !top) return false;
        if (pDraw > 0 && stackingOn) {
          if (top.r === '+4') return card.r === '+4';
          return card.r === '+2' || card.r === '+4';
        }
        return card.c === 'W' || card.c === actCol || card.r === top.r;
      }
      function renderLcRemote() {
        const pub = lcRemPub;
        if (!pub) {
          areaEl.innerHTML = `<div class="cl-phone-ctrl">${liveShell(live, { title: game.name, role: roleMode, t })}<div class="cl-panel" style="text-align:center;padding:30px 18px;">${t('Waiting for the Host to deal Last Card…', '等待房主发牌…')}</div></div>`;
          return;
        }
        const top = pub.top || { c: 'R', r: '1' };
        const actHex = colorMap[pub.activeColor] || '#B8322A';
        const actLbl = (COLORS.find((x) => x.id === pub.activeColor) || COLORS[0]).label;
        const turnSeat = (pub.seatCounts && pub.seatCounts[pub.turnIdx]) || { name: '—' };
        const topCardHtml = `<div style="display:inline-flex;flex-direction:column;align-items:center;justify-content:center;width:88px;height:126px;border-radius:16px;border:3px solid #FFFDF7;background:${top.c === 'W' ? 'linear-gradient(135deg,#B8322A,#245B8A,#1B6B52,#C78A17)' : (colorMap[top.c] || '#181123')};color:#FFFDF7;font-family:var(--font-display,Georgia,serif);font-size:34px;font-weight:900;box-shadow:0 16px 32px rgba(0,0,0,.48);">${esc(top.r)}</div>`;
        if (roleMode === 'tv') {
          areaEl.innerHTML = `<div style="max-width:1040px;margin:0 auto;text-align:center;padding:24px 20px;border-radius:28px;background:radial-gradient(ellipse at 50% 35%,#1C5A44 0%,#10382B 68%,#0A231B 100%);border:3px solid #C89B42;color:#FAF5EC;">
            <div class="cl-status-banner" style="background:rgba(8,28,22,0.68);border-color:rgba(244,195,92,0.34);color:#FAF5EC;font-size:20px;font-weight:900;margin-bottom:18px;">${esc(pub.msg || '')}</div>
            <div style="display:flex;justify-content:center;align-items:center;gap:28px;margin-bottom:20px;flex-wrap:wrap;">
              ${topCardHtml}
              <div style="text-align:left;font-weight:800;font-size:18px;">
                <div style="margin-bottom:6px;">${t('Active Color', '当前花色')}: <span class="cl-pill" style="background:${actHex};color:#FFF;border:1.5px solid #FFF;">${esc(actLbl)}</span></div>
                <div style="margin-bottom:6px;">${t('Turn', '当前回合')}: <span style="color:#FDE68A;">${esc(turnSeat.name)}</span></div>
                ${pub.pendingDraw > 0 ? `<div style="color:#FCA5A5;">+${pub.pendingDraw} ${t('pending penalty!', '待罚摸！')}</div>` : ''}
              </div>
            </div>
            <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
              ${(pub.seatCounts || []).map((s, si) => `<div class="cl-panel" style="min-width:126px;padding:12px 14px;background:${si === pub.turnIdx ? 'rgba(244,195,92,.22)' : 'rgba(0,0,0,.28)'};border:2px solid ${si === pub.turnIdx ? '#F4C35C' : 'rgba(255,255,255,.16)'};color:#FAF5EC;">
                <div style="font-weight:900;font-size:14px;">${esc(s.name)}</div>
                <div style="font-size:28px;font-weight:900;color:#FDE68A;">${s.count}</div>
                <div style="font-size:10px;opacity:.78;">${t('CARDS', '张手牌')}</div>
              </div>`).join('')}
            </div>
          </div>`;
          return;
        }
        const mySeatIdx = lcRemPriv && typeof lcRemPriv.seatIdx === 'number' ? lcRemPriv.seatIdx : -1;
        const myHand = (lcRemPriv && Array.isArray(lcRemPriv.hand)) ? lcRemPriv.hand : [];
        const isMyTurn = roleMode === 'controller' && mySeatIdx === pub.turnIdx && (pub.winnerIdx == null || pub.winnerIdx < 0);
        areaEl.innerHTML = `<div class="cl-phone-ctrl">
          ${liveShell(live, { title: game.name, role: roleMode, t })}
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;border-radius:16px;background:rgba(16,56,43,0.92);border:1.5px solid #C89B42;color:#FAF5EC;margin-bottom:12px;">
            <div style="display:flex;align-items:center;gap:12px;">
              <div style="width:46px;height:66px;border-radius:10px;border:2px solid #FFFDF7;background:${top.c === 'W' ? 'linear-gradient(135deg,#B8322A,#245B8A,#1B6B52,#C78A17)' : (colorMap[top.c] || '#181123')};color:#FFF;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:22px;">${esc(top.r)}</div>
              <div>
                <div style="font-size:11px;font-weight:800;color:#FDE68A;">${esc(actLbl)}</div>
                <div style="font-weight:900;font-size:14px;">${isMyTurn ? t('YOUR TURN!', '轮到你出牌！') : t(`Turn: ${turnSeat.name}`, `回合：${turnSeat.name}`)}</div>
              </div>
            </div>
            ${roleMode === 'controller' ? `<button type="button" class="cl-btn cl-btn-sm cl-btn-gold" id="lcRemDraw"${isMyTurn ? '' : ' disabled'}>${pub.pendingDraw > 0 ? `+${pub.pendingDraw}` : t('Draw', '摸牌')}</button>` : ''}
          </div>
          <div class="cl-hand-fan" style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px;">
            ${myHand.map((card, i) => {
              const ok = isMyTurn && lcPlayableOn(card, top, pub.activeColor, pub.pendingDraw || 0);
              const bg = card.c === 'W' ? 'linear-gradient(135deg,#B8322A,#245B8A,#1B6B52,#C78A17)' : (colorMap[card.c] || '#181123');
              return `<button type="button" class="cl-playing-card${ok ? ' is-playable' : ' is-unplayable'}" data-lc-play="${i}"${ok ? '' : ' disabled'} style="width:62px;height:90px;border-radius:12px;border:2px solid #FFFDF7;background:${bg};color:#FFFDF7;font-family:var(--font-display,Georgia,serif);font-size:22px;font-weight:900;cursor:${ok ? 'pointer' : 'not-allowed'};">${esc(card.r)}</button>`;
            }).join('')}
          </div>
        </div>`;
        areaEl.querySelectorAll('[data-lc-play]').forEach((b) => {
          b.onclick = () => { live.sendControllerInput(game.slug || 'last-card', 'card_play', { idx: Number(b.dataset.lcPlay) }); haptic(ctx, 12); };
        });
        const dr = areaEl.querySelector('#lcRemDraw');
        if (dr) dr.onclick = () => { live.sendControllerInput(game.slug || 'last-card', 'card_draw', {}); haptic(ctx, 10); };
      }

      function pushLcSync() {
        if (!isLiveHost || !seats || !seats.length) return;
        const pub = {
          top: discard[discard.length - 1] || null,
          activeColor, turnIdx, dir, pendingDraw, winnerIdx, msg,
          seatCounts: seats.map((s) => ({ name: s.name, count: s.hand.length })),
          chatter: chatter.slice(0, 4),
        };
        const priv = {};
        const lps = livePlayersList(ctx).filter((p) => p && p.id && p.role !== 'tv' && p.role !== 'audience');
        lcPlayerToSeat = {};
        lps.forEach((p, idx) => {
          const seatIdx = idx % seats.length;
          lcPlayerToSeat[p.id] = seatIdx;
          const seat = seats[seatIdx];
          if (seat) priv[p.id] = { hand: seat.hand, seatIdx };
        });
        try { live.broadcastStage(game.slug || 'last-card', pub, priv); } catch (_) {}
      }
      if (isLiveRemote) {
        const c = live.getLastStageSync && live.getLastStageSync(game.slug || 'last-card');
        if (c && c.state) { lcRemPub = c.state; lcRemPriv = c.privateState || null; }
        clean.onLive('stage_sync', (m) => {
          if (!m || m.gameId !== (game.slug || 'last-card') || !m.state || (typeof m.seq === 'number' && m.seq < lcSeq)) return;
          lcSeq = m.seq || lcSeq; lcRemPub = m.state; lcRemPriv = m.privateState || null;
          renderLcRemote();
        });
      }
      if (isLiveHost) {
        clean.onLive('controller_input', (m) => {
          if (!m || m.gameId !== (game.slug || 'last-card') || !seats || winnerIdx >= 0) return;
          const sIdx = typeof lcPlayerToSeat[m.fromId] === 'number' ? lcPlayerToSeat[m.fromId] : -1;
          if (sIdx < 0 || sIdx !== turnIdx) return;
          const seat = seats[sIdx];
          if (!seat) return;
          if (m.action === 'card_draw') {
            const drawAmt = pendingDraw > 0 ? pendingDraw : 1;
            for (let k = 0; k < drawAmt; k++) seat.hand.push(drawOne());
            pendingDraw = 0;
            sfx(ctx, 'cardSnap', 'cardSlap');
            msg = t(`${seat.name} drew ${drawAmt} card(s).`, `${seat.name} 摸了 ${drawAmt} 张牌。`);
            turnIdx = nextIdx(sIdx, 1);
            pushLcSync(); render(); scheduleBotIfNeeded();
          } else if (m.action === 'card_play' && m.payload && typeof m.payload.idx === 'number') {
            const idx = m.payload.idx;
            const card = seat.hand[idx];
            if (!card || !playable(card)) return;
            seat.hand.splice(idx, 1);
            discard.push(card);
            sfx(ctx, 'cardSnap', 'cardSlap');
            const chosenCol = card.c === 'W' ? (['R', 'B', 'G', 'Y'].sort((a, b) => seat.hand.filter((x) => x.c === b).length - seat.hand.filter((x) => x.c === a).length)[0]) : card.c;
            applyCardEffects(sIdx, card, chosenCol);
            pushLcSync();
          }
        });
      }

      function init() {
        const ps = playersOf(ctx);
        const lps = isLiveHost ? livePlayersList(ctx).filter((p) => p && p.id && p.role !== 'tv' && p.role !== 'audience') : [];
        drawPile = buildDeck();
        seats = [0, 1, 2, 3].map((idx) => {
          const lp = lps[idx];
          if (lp) return { name: lp.name || ps[idx] || `P${idx + 1}`, hand: drawPile.splice(0, startCards), isBot: false, bubble: '' };
          return { name: ps[idx] || ['You', 'Leo', 'Sam', 'Zoe'][idx], hand: drawPile.splice(0, startCards), isBot: idx !== 0, bubble: '' };
        });
        let topIdx = drawPile.findIndex((x) => x.c !== 'W' && x.r !== '+2' && x.r !== '⊘' && x.r !== '⇄');
        if (topIdx < 0) topIdx = 0;
        discard = [drawPile.splice(topIdx, 1)[0]];
        activeColor = discard[0].c;
        turnIdx = 0;
        dir = 1; // 1 clockwise, -1 counter-clockwise
        pendingDraw = 0;
        calledLast = false;
        pickingWild = false;
        winnerIdx = -1;
        chatter = [];
        msg = t('Match color or symbol! Stack +2/+4 and call Last Card at 1.', '出同色或同符号！可叠加 +2/+4，剩 1 张请喊 Last Card！');
        render(); pushLcSync();
      }

      function addChatter(text) {
        chatter.unshift(text);
        if (chatter.length > 5) chatter.length = 5;
      }

      function drawOne() {
        if (!drawPile.length && discard.length > 1) {
          const top = discard.pop();
          drawPile = ctx.shuffle(discard);
          discard = [top];
        }
        return drawPile.pop() || { c: 'R', r: '1' };
      }

      function nextIdx(from, steps) {
        return (from + dir * (steps || 1) + 40) % 4;
      }

      function playable(card) {
        const top = discard[discard.length - 1];
        if (pendingDraw > 0 && stackingOn) {
          if (top.r === '+4') return card.r === '+4';
          return card.r === '+2' || card.r === '+4';
        }
        return card.c === 'W' || card.c === activeColor || card.r === top.r;
      }

      function checkWin(idx) {
        if (seats[idx].hand.length === 0) {
          winnerIdx = idx;
          sfx(ctx, 'crowdCheer', 'fanfare');
          if (idx === 0) { award(ctx, 0, 5); burst(ctx, areaEl); atmoBurst(ctx, null, 'gold'); }
          msg = idx === 0
            ? t('You emptied your hand! Grand Salon Victory! +5 pts', '你出完手牌！沙龙大胜！+5 分')
            : t(`${seats[idx].name} cleared their hand first!`, `${seats[idx].name} 率先出完手牌！`);
          finishRound(ctx, { winner: seats[idx].name });
          recMatch(ctx, game, { won: idx === 0, score: idx === 0 ? 5 : 0 });
          clean.setTimeout(() => victory(ctx, {
            gameName: game.name,
            headline: idx === 0 ? t('Emerald Table Champion!', '翡翠牌桌冠军！') : t('{name} Won the Table!', '{name} 赢得牌桌！').replace('{name}', seats[idx].name),
            statLabel: t('Cards Left', '你剩余手牌'),
            statValue: String(seats[0].hand.length),
            awardTitle: idx === 0 ? t('Salon Closer', '沙龙终结者') : t('Card Tactician', '牌局策士'),
          }), 650);
          return true;
        }
        return false;
      }

      function applyCardEffects(playerIdx, card, chosenColor) {
        const actor = seats[playerIdx];
        if (card.c === 'W') activeColor = chosenColor || ['R', 'B', 'G', 'Y'][randInt(4)];
        else activeColor = card.c;

        let step = 1;
        if (card.r === '⇄') {
          dir *= -1;
          actor.bubble = t('Reversed!', '反转方向！');
          addChatter(`${actor.name}: ⇄ ${t('Reversed turn order', '反转出牌顺序')}`);
          msg = t(`${actor.name} reversed direction!`, `${actor.name} 反转了出牌方向！`);
        } else if (card.r === '⊘') {
          const skipped = seats[nextIdx(playerIdx, 1)];
          step = 2;
          actor.bubble = t(`Skipped ${skipped.name}!`, `跳过 ${skipped.name}！`);
          addChatter(`${actor.name}: ⊘ ${skipped.name}`);
          msg = t(`${actor.name} skipped ${skipped.name}!`, `${actor.name} 跳过了 ${skipped.name}！`);
        } else if (card.r === '+2' || card.r === '+4') {
          const amt = card.r === '+4' ? 4 : 2;
          if (stackingOn) {
            pendingDraw += amt;
            const victim = seats[nextIdx(playerIdx, 1)];
            actor.bubble = `+${pendingDraw} → ${victim.name}!`;
            addChatter(`${actor.name}: ${card.r} (+${pendingDraw} ${t('threat', '待罚')})`);
            msg = t(`+${pendingDraw} heading for ${victim.name}! Stack or draw.`, `+${pendingDraw} 飞向 ${victim.name}！可继续叠加或罚摸。`);
          } else {
            const victim = seats[nextIdx(playerIdx, 1)];
            for (let k = 0; k < amt; k++) victim.hand.push(drawOne());
            step = 2;
            actor.bubble = `+${amt} ${t('hit!', '命中！')}`;
            addChatter(`${actor.name}: ${card.r} → ${victim.name}`);
            msg = t(`${victim.name} drew ${amt} cards!`, `${victim.name} 罚摸 ${amt} 张！`);
          }
        } else {
          actor.bubble = `${card.r}`;
          addChatter(`${actor.name}: ${card.r}`);
          msg = t(`${actor.name} played ${card.r}.`, `${actor.name} 打出了 ${card.r}。`);
        }

        if (checkWin(playerIdx)) { render(); return; }
        turnIdx = nextIdx(playerIdx, step);
        render();
        scheduleBotIfNeeded();
      }

      function scheduleBotIfNeeded() {
        if (winnerIdx >= 0 || turnIdx === 0) return;
        clean.setTimeout(runBotTurn, 720);
      }

      function runBotTurn() {
        if (winnerIdx >= 0 || turnIdx === 0) return;
        const bot = seats[turnIdx];
        const idx = bot.hand.findIndex(playable);
        if (idx >= 0) {
          const card = bot.hand.splice(idx, 1)[0];
          discard.push(card);
          sfx(ctx, 'cardSlap', 'flip');
          let pickCol = activeColor;
          if (card.c === 'W') {
            const cnt = { R: 0, B: 0, G: 0, Y: 0 };
            bot.hand.forEach((h) => { if (cnt[h.c] !== undefined) cnt[h.c]++; });
            pickCol = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0][0];
          }
          if (bot.hand.length === 1) addChatter(`${bot.name}: ${t('LAST CARD!', '最后一张！')}`);
          applyCardEffects(turnIdx, card, pickCol);
        } else if (pendingDraw > 0) {
          const n = pendingDraw;
          for (let k = 0; k < n; k++) bot.hand.push(drawOne());
          pendingDraw = 0;
          bot.bubble = t(`Drew ${n}!`, `摸了 ${n} 张！`);
          addChatter(`${bot.name}: ${t(`drew ${n} penalty cards`, `罚摸 ${n} 张`)}`);
          msg = t(`${bot.name} took the +${n} penalty!`, `${bot.name} 吃下了 +${n} 罚牌！`);
          sfx(ctx, 'flip');
          turnIdx = nextIdx(turnIdx, 1);
          render();
          scheduleBotIfNeeded();
        } else {
          bot.hand.push(drawOne());
          bot.bubble = t('Draw', '摸牌');
          msg = t(`${bot.name} drew a card.`, `${bot.name} 摸了一张牌。`);
          sfx(ctx, 'flip');
          turnIdx = nextIdx(turnIdx, 1);
          render();
          scheduleBotIfNeeded();
        }
      }

      function renderCard(card, opts) {
        const bg = card.c === 'W' ? 'linear-gradient(155deg,#2D1F46,#140E21)' : `linear-gradient(155deg,${colorMap[card.c] || '#1E1B18'},rgba(0,0,0,0.24))`;
        const baseBg = card.c === 'W' ? '#1E1432' : (colorMap[card.c] || '#1E1B18');
        const can = opts && opts.can;
        const dim = opts && opts.dim;
        const isBtn = opts && opts.interactive;
        const cls = `cl-playing-card${can ? ' is-playable' : ''}${dim ? ' is-unplayable' : ''}`;
        const disAttr = isBtn && !can ? ' disabled aria-disabled="true"' : '';
        return `<button type="button" class="${cls}" ${opts && opts.attr ? opts.attr : ''}${disAttr} style="position:relative;flex:0 0 auto;width:74px;height:108px;border-radius:14px;border:2px solid ${can ? '#F8D67D' : 'rgba(255,255,255,0.28)'};background:linear-gradient(125deg,rgba(255,255,255,0.20) 0%,rgba(255,255,255,0) 42%),${bg},${baseBg};color:#FFFDF7;font-family:var(--font-display,Georgia,serif);font-size:25px;font-weight:800;display:inline-flex;align-items:center;justify-content:center;cursor:${can ? 'pointer' : (isBtn ? 'not-allowed' : 'default')};box-shadow:${can ? 'inset 0 0 0 3px rgba(248,214,125,0.28),0 14px 26px -6px rgba(0,0,0,0.58),0 0 0 1px rgba(248,214,125,0.42)' : 'inset 0 0 0 2.5px rgba(255,255,255,0.12),0 8px 16px -6px rgba(0,0,0,0.42)'};transition:transform 140ms ease,box-shadow 140ms ease;"><span style="position:absolute;top:6px;left:8px;font-size:10.5px;font-family:var(--font-body,sans-serif);font-weight:900;opacity:0.92;">${esc(card.r)}</span><span style="display:inline-flex;width:44px;height:44px;border-radius:50%;align-items:center;justify-content:center;background:rgba(255,255,255,0.16);border:1.5px solid rgba(255,255,255,0.34);box-shadow:inset 0 1px 0 rgba(255,255,255,0.25);">${esc(card.r)}</span><span style="position:absolute;bottom:6px;right:8px;font-size:10.5px;font-family:var(--font-body,sans-serif);font-weight:900;opacity:0.92;transform:rotate(180deg);">${esc(card.r)}</span></button>`;
      }

      function miniCardFanHtml(count) {
        const show = Math.min(count, 6);
        return `<div style="display:flex;align-items:center;justify-content:center;height:36px;padding-left:6px;">
          ${Array.from({ length: show }, (_, i) => {
            const rot = (i - (show - 1) / 2) * 6;
            return `<span style="width:20px;height:30px;margin-left:${i === 0 ? 0 : -11}px;border-radius:5px;border:1.2px solid rgba(244,195,92,.65);background:repeating-linear-gradient(45deg,#6B1D38,#6B1D38 3px,#4A1125 3px,#4A1125 6px);transform:rotate(${rot}deg);box-shadow:0 3px 6px rgba(0,0,0,.45);display:inline-block;"></span>`;
          }).join('')}
        </div>`;
      }

      function render() {
        const top = discard[discard.length - 1];
        const actHex = colorMap[activeColor] || '#1E1B18';
        const actObj = COLORS.find((c) => c.id === activeColor);
        const me = seats[0];
        const nextSeat = seats[nextIdx(turnIdx, 1)];
        const showCallLast = mustCallLast && winnerIdx < 0 && me.hand.length <= 2 && !calledLast;

        const mainHtml = `
          <div style="border-radius:30px;padding:20px 20px 22px;background:radial-gradient(ellipse at 50% 42%,rgba(28,116,88,0.88),rgba(10,48,36,0.96) 72%,rgba(6,28,22,0.98) 100%);box-shadow:inset 0 2px 34px rgba(0,0,0,0.45),0 24px 54px -20px rgba(0,0,0,0.72);width:100%;position:relative;">
            <div class="cl-opponent-rail" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;align-items:end;margin-bottom:14px;">
              ${seats.slice(1).map((s, k) => {
                const si = k + 1;
                const isTurn = winnerIdx < 0 && turnIdx === si;
                const arcLift = k === 1 ? 'transform:translateY(-6px);' : '';
                return `<div style="display:flex;flex-direction:column;align-items:center;gap:4px;padding:9px 10px;border-radius:16px;background:${isTurn ? 'rgba(244,195,92,.22)' : 'rgba(0,0,0,.24)'};border:1.5px solid ${isTurn ? '#F4C35C' : 'rgba(244,195,92,.16)'};box-shadow:${isTurn ? '0 0 18px rgba(244,195,92,.42)' : 'none'};${arcLift}transition:all .2s ease;">
                  <div style="display:flex;align-items:center;gap:6px;">
                    ${avatarBadge(ctx, s.name, si, 26)}
                    <span style="font-size:12px;font-weight:800;color:#FAF5EC;">${esc(s.name)}</span>
                    <span class="cl-pill" style="font-size:10.5px;padding:1px 6px;background:#F4C35C;color:#181123;border:0;font-weight:900;">${s.hand.length}</span>
                  </div>
                  ${miniCardFanHtml(s.hand.length)}
                  ${s.bubble ? `<span class="cl-bot-speech">${esc(s.bubble)}</span>` : ''}
                </div>`;
              }).join('')}
            </div>

            <div style="display:flex;justify-content:center;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
              <span class="cl-turn-arc" aria-label="${t('Turn direction', '出牌方向')}">
                <span style="font-size:16px;line-height:1;">${dir === 1 ? '↻' : '↺'}</span>
                <span style="font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;">${dir === 1 ? t('Clockwise', '顺时针') : t('Counter', '逆时针')}</span>
              </span>
              ${pendingDraw > 0 ? `<span class="cl-pill" style="background:#B8322A;color:#FFFFFF;border:1.5px solid #FCA5A5;font-weight:900;animation:clBotBubble7 .25s ease both;">+${pendingDraw} ${t('heading for', '飞向')} ${esc(seats[turnIdx].name)}!</span>` : ''}
            </div>

            <div class="cl-status-banner" style="margin-bottom:14px;background:rgba(8,28,22,0.58);border-color:rgba(244,195,92,0.24);color:#FAF5EC;text-align:center;">${esc(msg)}</div>

            <div style="display:flex;justify-content:center;align-items:center;gap:28px;margin:10px 0 18px;flex-wrap:wrap;">
              <button type="button" id="lcDraw"${turnIdx !== 0 || winnerIdx >= 0 || pickingWild ? ' disabled' : ''} style="position:relative;flex:0 0 auto;width:82px;height:116px;border-radius:14px;border:2px solid rgba(244,195,92,0.65);background:repeating-linear-gradient(45deg,#5A1C33,#5A1C33 7px,#461427 7px,#461427 14px);color:#FBE4A2;cursor:${turnIdx !== 0 || winnerIdx >= 0 || pickingWild ? 'default' : 'pointer'};box-shadow:4px 4px 0 #310D1C,8px 8px 0 rgba(0,0,0,0.35),0 18px 28px -8px rgba(0,0,0,0.55);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-weight:800;">
                <span style="font-size:18px;color:#F8D67D;">✦</span>
                <span style="font-size:11px;letter-spacing:.08em;text-transform:uppercase;">${pendingDraw > 0 ? t(`Draw +${pendingDraw}`, `罚摸 +${pendingDraw}`) : t('Draw', '摸牌')}</span>
                <span style="font-size:12px;font-variant-numeric:tabular-nums;opacity:.88;">${drawPile.length}</span>
              </button>
              <div style="display:flex;flex-direction:column;align-items:center;gap:6px;">
                ${renderCard(top, { can: false, interactive: false })}
                <span style="font-size:10.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#FBE4A2;opacity:.75;">${t('Table Card', '桌面牌')} · ${actObj ? actObj.label : activeColor}</span>
              </div>
              ${showCallLast ? `<button type="button" class="cl-btn cl-btn-gold cl-btn-3d" id="lcBell" style="font-weight:900;letter-spacing:.05em;border-radius:999px;padding:12px 18px;box-shadow:0 4px 0 #9A6B26,0 0 24px rgba(244,195,92,.72);">🔔 ${vCopy(ctx, 'cues.callLastCard', 'CALL LAST CARD!', '喊出最后一张！')}</button>` : ''}
            </div>

            ${pickingWild ? `<div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin:10px 0;">
              ${COLORS.map((c) => `<button type="button" class="cl-btn cl-btn-3d" data-wc="${c.id}" style="background:${c.hex};color:#FFFDF9;border:1.5px solid rgba(255,255,255,0.42);min-width:92px;">${c.label}</button>`).join('')}
            </div>` : ''}

            <div class="cl-hand-fan" style="display:flex;flex-wrap:wrap;justify-content:center;gap:9px;padding:14px 6px 4px;">
              ${me.hand.map((card, i) => {
                const ok = turnIdx === 0 && winnerIdx < 0 && !pickingWild && playable(card);
                return renderCard(card, { can: ok, dim: turnIdx === 0 && !ok && winnerIdx < 0, interactive: true, attr: `data-pi="${i}"` });
              }).join('')}
            </div>
          </div>
        `;
        const railHtml = `
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Active Suit & Turn', '当前花色与回合')}</div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px;">
              <div style="display:flex;align-items:center;gap:9px;">
                <span style="width:24px;height:24px;border-radius:7px;background:${actHex};border:1.5px solid rgba(255,255,255,0.4);display:inline-block;"></span>
                <strong style="font-size:15px;">${actObj ? actObj.label : activeColor}</strong>
              </div>
              <span class="cl-pill" style="font-size:11px;">${t('Next:', '下家')} ${esc(nextSeat.name)}</span>
            </div>
            <div style="font-size:12px;opacity:.76;">${stackingOn ? t('House Rule: +2 / +4 Stacking ON', '规则：+2/+4 可叠加') : t('Standard Play', '标准出牌')} · ${t('Your Hand', '你')}: <strong>${me.hand.length}</strong></div>
          </div>
          <div class="cl-rail-block">
            ${botChatterHtml(chatter, t('Table Feed', '牌桌播报')) || `<div class="cl-rail-title">${t('Table Feed', '牌桌播报')}</div><div style="font-size:12px;opacity:.62;">${t('Your move — play a glowing card!', '轮到你了，打出带金边的手牌！')}</div>`}
          </div>
          <div class="cl-rail-block">
            <button class="cl-btn cl-btn-accent cl-btn-3d" id="lcNew" style="width:100%;justify-content:center;">${ico(ctx, 'refresh')} ${t('New Deal', '重新发牌')}</button>
          </div>
        `;
        areaEl.innerHTML = arenaHtml(mainHtml, railHtml, ctx, game);
        areaEl.querySelector('#lcNew').onclick = init;
        const bell = areaEl.querySelector('#lcBell');
        if (bell) {
          bell.onclick = () => {
            calledLast = true;
            sfx(ctx, 'fanfare', 'win');
            addChatter(`${me.name}: 🔔 ${t('LAST CARD!', '最后一张！')}`);
            msg = t('Last Card called! Drop your final card to win!', '已按响金铃！打出最后一张即可获胜！');
            render();
          };
        }
        areaEl.querySelector('#lcDraw').onclick = () => {
          if (turnIdx !== 0 || winnerIdx >= 0 || pickingWild) return;
          if (pendingDraw > 0) {
            const n = pendingDraw;
            for (let k = 0; k < n; k++) me.hand.push(drawOne());
            pendingDraw = 0;
            calledLast = false;
            msg = t(`You drew +${n} penalty cards.`, `你罚摸了 ${n} 张牌。`);
            addChatter(`${me.name}: ${t(`drew +${n}`, `罚摸 +${n}`)}`);
          } else {
            me.hand.push(drawOne());
            calledLast = false;
            msg = t('You drew a card.', '你摸了一张牌。');
          }
          sfx(ctx, 'cardSnap', 'cardSlap');
          atmoBurst(ctx, areaEl.querySelector('#lcDraw') || areaEl, 'spark');
          haptic(ctx, 10);
          turnIdx = nextIdx(0, 1);
          pushLcSync();
          render();
          scheduleBotIfNeeded();
        };
        areaEl.querySelectorAll('[data-wc]').forEach((b) => {
          b.onclick = () => {
            const chosen = b.dataset.wc;
            pickingWild = false;
            const topCard = discard[discard.length - 1];
            sfx(ctx, 'cardSnap', 'cardSlap');
            atmoBurst(ctx, b, 'spark');
            haptic(ctx, 12);
            applyCardEffects(0, topCard, chosen);
            pushLcSync();
          };
        });
        areaEl.querySelectorAll('[data-pi]').forEach((b) => {
          b.onclick = () => {
            const idx = Number(b.dataset.pi);
            const card = me.hand[idx];
            if (!card || !playable(card) || turnIdx !== 0 || winnerIdx >= 0 || pickingWild) return;
            me.hand.splice(idx, 1);
            discard.push(card);
            sfx(ctx, 'cardSnap', 'cardSlap');
            atmoBurst(ctx, b, 'spark');
            haptic(ctx, 12);
            if (mustCallLast && me.hand.length === 1 && !calledLast) {
              // Gentle prompt reminder (no frustrating harsh penalty)
              addChatter(`${t('Tip', '提示')}: ${t('Hit the Last Card bell!', '记得按下金铃喊 Last Card！')}`);
            }
            if (me.hand.length > 1) calledLast = false;
            if (card.c === 'W') {
              if (checkWin(0)) { pushLcSync(); render(); return; }
              pickingWild = true;
              msg = card.r === '+4' ? t('Wild +4! Pick the next suit color!', '王牌 +4！选择新的生效花色！') : t('Pick the new active color!', '选择新的生效颜色！');
              pushLcSync(); render();
              return;
            }
            applyCardEffects(0, card, card.c);
            pushLcSync();
          };
        });
      }
      if (isLiveRemote) { renderLcRemote(); }
      else { init(); }
      return () => clean.dispose();
    }

    // -----------------------------------------------------------------------
    // 2. friendly_21 — Friendly Virtual Points 21 vs Dealer
    // -----------------------------------------------------------------------
    if (v === 'friendly_21') {
      let deck = [], pCards = [], dCards = [], done = false, pts = 0, msg = '';
      function handVal(cs) {
        let sum = 0, aces = 0;
        cs.forEach((c) => {
          if (c.rank === 'A') { sum += 11; aces++; }
          else if (['J', 'Q', 'K'].includes(c.rank)) sum += 10;
          else sum += Number(c.rank);
        });
        while (sum > 21 && aces > 0) { sum -= 10; aces--; }
        return sum;
      }
      function deal() {
        deck = standardDeck(ctx.shuffle);
        pCards = [deck.pop(), deck.pop()];
        dCards = [deck.pop(), deck.pop()];
        done = false;
        msg = t('Hit for another card or Stand. Virtual party points only!', '要牌或停牌（纯虚拟派对积分，无真钱）。');
        if (handVal(pCards) === 21) { done = true; pts += 3; award(ctx, 0, 3); burst(ctx, areaEl); sfx(ctx, 'win'); msg = t('Natural 21! +3 virtual points!', '天胡 21 点！+3 虚拟积分！'); }
        render();
      }
      function render() {
        const pv = handVal(pCards);
        const dv = done ? handVal(dCards) : '?';
        const mainHtml = `
          <div class="cl-status-banner" style="width:100%;margin:0 0 14px;font-weight:800;">${esc(msg)}</div>
          <div style="width:100%;padding:24px 20px;border-radius:28px;background:radial-gradient(ellipse at 50% 30%,#1C5A44 0%,#10382B 68%,#0A231B 100%);border:3px solid #C89B42;box-shadow:0 26px 52px -14px rgba(0,0,0,.66),inset 0 0 50px rgba(0,0,0,.38);display:grid;gap:22px;">
            <div style="text-align:center;">
              <div style="display:inline-flex;align-items:center;gap:8px;padding:4px 12px;border-radius:999px;background:rgba(0,0,0,.32);color:#FBE4A2;font-size:11.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;margin-bottom:12px;">${t('Dealer Hand', '庄家手牌')} · ${dv}</div>
              <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;min-height:112px;align-items:center;">
                ${dCards.map((c, i) => playingCardHtml(c, { faceDown: !done && i === 1, disabled: true, w: 74, h: 108 })).join('')}
              </div>
            </div>
            <div style="height:1px;background:linear-gradient(90deg,transparent,rgba(244,195,92,.38),transparent);"></div>
            <div style="text-align:center;">
              <div style="display:inline-flex;align-items:center;gap:8px;padding:4px 12px;border-radius:999px;background:rgba(0,0,0,.32);color:#FFFDF7;font-size:11.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;margin-bottom:12px;">${t('Your Hand', '你的手牌')} · ${pv}</div>
              <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;min-height:112px;align-items:center;">
                ${pCards.map((c) => playingCardHtml(c, { disabled: true, w: 74, h: 108 })).join('')}
              </div>
            </div>
          </div>
          <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;margin-top:16px;">
            <button class="cl-btn cl-btn-lg cl-btn-primary" id="bjHit"${done ? ' disabled' : ''} style="min-width:118px;">${t('Hit', '要牌')}</button>
            <button class="cl-btn cl-btn-lg" id="bjStand"${done ? ' disabled' : ''} style="min-width:118px;background:rgba(247,240,228,.12);color:#F7F0E4;border:1.5px solid rgba(247,240,228,.28);">${t('Stand', '停牌')}</button>
            <button class="cl-btn cl-btn-lg cl-btn-gold" id="bjDouble"${done || pCards.length !== 2 ? ' disabled' : ''} style="min-width:136px;">${t('Double Down (2×)', '加倍 (2×)')}</button>
            <button class="cl-btn cl-btn-lg" id="bjNew" style="min-width:136px;background:#F4C35C;color:#181123;border:0;font-weight:800;">${t('New Hand', '新的一手')}</button>
          </div>
        `;
        const railHtml = `
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Virtual Points', '虚拟派对积分')}</div>
            <div class="cl-stopwatch-big" style="font-size:48px;color:#F4C35C;">${pts}</div>
            <div style="font-size:11.5px;opacity:.7;margin-top:6px;">${t('PG Family-Safe · Zero Real Money', '全年龄纯娱乐积分 · 无真金机制')}</div>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('House Rules', '牌桌规则')}</div>
            <div style="font-size:13px;opacity:.82;line-height:1.5;">${t('Get as close to 21 as you can without busting. Dealer stands on 17 or higher.', '尽量接近 21 点且不爆牌。庄家 17 点及以上自动停牌。')}</div>
          </div>
        `;
        areaEl.innerHTML = arenaHtml(mainHtml, railHtml, ctx, game);
        areaEl.querySelector('#bjHit').onclick = () => {
          pCards.push(deck.pop());
          sfx(ctx, 'flip');
          if (handVal(pCards) > 21) {
            done = true; sfx(ctx, 'error');
            msg = t(`Over 21 (${handVal(pCards)})! Dealer wins this hand.`, `爆牌（${handVal(pCards)}）！庄家赢下这一手。`);
          }
          render();
        };
        areaEl.querySelector('#bjStand').onclick = () => {
          done = true;
          while (handVal(dCards) < 17) dCards.push(deck.pop());
          const p = handVal(pCards), d = handVal(dCards);
          if (d > 21 || p > d) {
            pts += 2; award(ctx, 0, 2); sfx(ctx, 'win'); burst(ctx, areaEl);
            msg = t(`You win (${p} vs ${d})! +2 virtual pts.`, `你赢了（${p} 对 ${d}）！+2 虚拟分。`);
          } else if (p === d) {
            pts += 1; award(ctx, 0, 1); sfx(ctx, 'tap');
            msg = t(`Friendly tie (${p} vs ${d})! +1 pt.`, `友好平局（${p} 对 ${d}）！+1 分。`);
          } else {
            sfx(ctx, 'buzz');
            msg = t(`Dealer wins (${d} vs ${p}). Try another hand!`, `庄家获胜（${d} 对 ${p}），再来一手！`);
          }
          render();
        };
        areaEl.querySelector('#bjDouble').onclick = () => {
          if (done || pCards.length !== 2) return;
          pCards.push(deck.pop());
          sfx(ctx, 'cardSnap', 'flip');
          done = true;
          const pv = handVal(pCards);
          if (pv > 21) {
            sfx(ctx, 'error');
            msg = t(`Double Down bust (${pv})!`, `加倍爆牌（${pv}）！`);
          } else {
            while (handVal(dCards) < 17) dCards.push(deck.pop());
            const dv = handVal(dCards);
            if (dv > 21 || pv > dv) { pts += 4; award(ctx, 0, 4); sfx(ctx, 'crowdCheer', 'win'); burst(ctx, areaEl); msg = t(`Double Down WIN (${pv} vs ${dv})! +4 virtual pts!`, `加倍获胜（${pv} 对 ${dv}）！+4 虚拟分！`); }
            else if (pv === dv) { pts += 1; award(ctx, 0, 1); sfx(ctx, 'tap'); msg = t(`Double push (${pv} vs ${dv}). +1 pt.`, `加倍平局（${pv} 对 ${dv}）+1 分。`); }
            else { sfx(ctx, 'buzz'); msg = t(`Dealer wins (${dv} vs ${pv}).`, `庄家胜（${dv} 对 ${pv}）。`); }
          }
          render();
        };
        areaEl.querySelector('#bjNew').onclick = deal;
      }
      deal();
      return () => clean.dispose();
    }

    // -----------------------------------------------------------------------
    // 3. pair_memory — Real 4×4 Flip-Match Memory Board
    // -----------------------------------------------------------------------
    if (v === 'pair_memory') {
      let cards = [], open = [], matched = 0, moves = 0, locked = false, twoP = false, vsBot = true, turn = 0, scores = [0, 0], streak = 0, bestStreak = 0, botMem = new Map();
      function init() {
        const doubled = MEMORY_ICONS.concat(MEMORY_ICONS).map((it, i) => ({ ...it, key: i, matched: false }));
        cards = ctx.shuffle(doubled);
        open = []; matched = 0; moves = 0; locked = false; turn = 0; scores = [0, 0]; streak = 0; botMem = new Map();
        render();
      }
      function botPickPair() {
        if (!vsBot || turn !== 1 || matched >= MEMORY_ICONS.length) return;
        const unseen = cards.map((c, i) => (!c.matched ? i : -1)).filter((i) => i >= 0);
        // Check short-term memory for a known matching pair
        let pickA = -1, pickB = -1;
        const byId = {};
        botMem.forEach((id, idx) => {
          if (cards[idx] && !cards[idx].matched) {
            if (byId[id] !== undefined) { pickA = byId[id]; pickB = idx; }
            else byId[id] = idx;
          }
        });
        if (pickA < 0) pickA = ctx.pick(unseen);
        if (pickB < 0) {
          const rest = unseen.filter((x) => x !== pickA);
          pickB = rest.length ? ctx.pick(rest) : pickA;
        }
        open = [pickA, pickB];
        botMem.set(pickA, cards[pickA].id);
        botMem.set(pickB, cards[pickB].id);
        moves++;
        render();
        clean.setTimeout(() => {
          if (cards[pickA].id === cards[pickB].id && pickA !== pickB) {
            cards[pickA].matched = cards[pickB].matched = true;
            matched++; scores[1]++; sfx(ctx, 'correct', 'tap');
            if (matched === MEMORY_ICONS.length) { award(ctx, scores[0] >= scores[1] ? 0 : 1, 4); burst(ctx, areaEl); }
            open = []; render();
            if (matched < MEMORY_ICONS.length) clean.setTimeout(botPickPair, 520);
          } else {
            open = []; turn = 0; render();
          }
        }, 620);
      }
      function render() {
        const done = matched === MEMORY_ICONS.length;
        const mainHtml = `
          ${done ? `<div class="cl-status-banner" style="width:100%;max-width:460px;margin:0 auto 14px;background:#DCFCE7;color:#14532D;font-weight:900;">${t(`All 8 pairs matched in ${moves} moves! Best streak: ${bestStreak}`, `全部 8 对配对完成！共用 ${moves} 步，最高连击 ${bestStreak}。`)}</div>` : ((twoP || vsBot) ? `<div class="cl-status-banner" style="width:100%;max-width:460px;margin:0 auto 14px;">${t('Turn', '回合')}: <strong>${turn === 0 ? t('You', '你') : (vsBot ? t('Otto (Bot)', '机器人') : 'P2')}</strong> · ${t('Streak', '连击')}: <strong>${streak}</strong></div>` : '')}
          <div style="width:100%;max-width:460px;margin:0 auto;padding:18px;border-radius:26px;background:radial-gradient(circle at 50% 0%,rgba(244,195,92,.08),transparent 60%),#161022;border:2px solid rgba(244,195,92,.28);box-shadow:0 24px 48px -14px rgba(0,0,0,.64);">
            <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;">
              ${cards.map((c, i) => {
                const show = c.matched || open.includes(i);
                return `<button type="button" class="cl-panel" data-mi="${i}" style="width:100%;aspect-ratio:1/1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;padding:8px;cursor:${c.matched ? 'default' : 'pointer'};border-radius:16px;border:1.5px solid ${c.matched ? '#38C98A' : show ? 'rgba(244,195,92,.55)' : 'rgba(244,195,92,.38)'};box-shadow:0 10px 22px -8px rgba(0,0,0,.55);background:${c.matched ? '#DCFCE7' : show ? '#FFFDF7' : 'repeating-linear-gradient(45deg,rgba(244,195,92,.09) 0px,rgba(244,195,92,.09) 2px,transparent 2px,transparent 10px),linear-gradient(145deg,#7C1D2A,#49101B)'};color:${show ? c.color : '#F6CF75'};">
                  ${show ? `<svg viewBox="0 0 24 24" width="34" height="34" fill="currentColor">${c.path}</svg><span style="font-size:10px;font-weight:800;color:#1B1525;">${esc(c.label)}</span>` : `<span style="font-family:var(--font-display,Georgia,serif);font-size:24px;font-weight:700;opacity:.92;">✦</span>`}
                </button>`;
              }).join('')}
            </div>
          </div>
        `;
        const railHtml = `
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Match Progress', '配对进度')}</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px;">
              <div style="padding:10px;border-radius:14px;background:rgba(255,255,255,.05);text-align:center;">
                <div style="font-size:10px;font-weight:800;opacity:.68;text-transform:uppercase;">${t('Pairs', '配对')}</div>
                <div style="font-family:var(--font-display,Georgia,serif);font-size:30px;font-weight:700;color:#F4C35C;">${matched}/8</div>
              </div>
              <div style="padding:10px;border-radius:14px;background:rgba(255,255,255,.05);text-align:center;">
                <div style="font-size:10px;font-weight:800;opacity:.68;text-transform:uppercase;">${t('Moves', '步数')}</div>
                <div style="font-family:var(--font-display,Georgia,serif);font-size:30px;font-weight:700;">${moves}</div>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-bottom:8px;">
              <button class="cl-chip${!twoP && !vsBot ? ' is-active' : ''}" id="pm1" style="justify-content:center;padding:0 4px;">${t('Solo', '单人')}</button>
              <button class="cl-chip${vsBot ? ' is-active' : ''}" id="pmBot" style="justify-content:center;padding:0 4px;">${t('vs Bot', '机器人')}</button>
              <button class="cl-chip${twoP ? ' is-active' : ''}" id="pm2" style="justify-content:center;padding:0 4px;">${t('2P', '双人')}</button>
            </div>
            <button class="cl-btn cl-btn-sm cl-btn-primary" id="pmNew" style="width:100%;justify-content:center;">${t('Shuffle Deck', '重洗牌面')}</button>
          </div>
          ${(twoP || vsBot) ? `<div class="cl-rail-block"><div class="cl-rail-title">${t('Scores', '当前得分')}</div><div style="display:flex;justify-content:space-between;font-weight:800;"><span>${t('You', '你')}: ${scores[0]}</span><span>${vsBot ? 'Otto' : 'P2'}: ${scores[1]}</span></div></div>` : ''}
        `;
        areaEl.innerHTML = arenaHtml(mainHtml, railHtml, ctx, game);
        areaEl.querySelector('#pm1').onclick = () => { twoP = false; vsBot = false; init(); };
        areaEl.querySelector('#pmBot').onclick = () => { twoP = false; vsBot = true; init(); };
        areaEl.querySelector('#pm2').onclick = () => { twoP = true; vsBot = false; init(); };
        areaEl.querySelector('#pmNew').onclick = init;
        areaEl.querySelectorAll('[data-mi]').forEach((b) => {
          b.onclick = () => {
            const i = Number(b.dataset.mi);
            if (locked || (vsBot && turn === 1) || cards[i].matched || open.includes(i)) return;
            open.push(i);
            botMem.set(i, cards[i].id);
            sfx(ctx, 'flip');
            if (open.length === 2) {
              moves++;
              const [a, c] = open;
              if (cards[a].id === cards[c].id) {
                cards[a].matched = cards[c].matched = true;
                matched++;
                scores[turn]++;
                streak++;
                if (streak > bestStreak) bestStreak = streak;
                open = [];
                sfx(ctx, 'win');
                if (matched === MEMORY_ICONS.length) {
                  award(ctx, scores[1] > scores[0] ? 1 : 0, 4);
                  burst(ctx, areaEl);
                }
              } else {
                streak = 0;
                locked = true;
                render();
                clean.setTimeout(() => {
                  open = [];
                  locked = false;
                  if (twoP || vsBot) turn = 1 - turn;
                  render();
                  if (vsBot && turn === 1) clean.setTimeout(botPickPair, 420);
                }, 650);
                return;
              }
            }
            render();
          };
        });
      }
      init();
      return () => clean.dispose();
    }

    // -----------------------------------------------------------------------
    // 4. liar_dice — 4-Player Leather Cup Shake & Dramatic Reveal Table
    // -----------------------------------------------------------------------
    if (v === 'liar_dice') {
      const live = liveOf(ctx);
      const roleMode = liveRole(ctx);
      const isLiveHost = roleMode === 'host' && !!live;
      let wildOnes = hr(ctx, 'wildOnes', true) !== false;
      const startDiceCount = Number(hr(ctx, 'startDice', 4)) === 5 ? 5 : 4;
      let seats = [], bid = null, myQty = 2, myFace = 3, revealed = false, roundMsg = '', phase = 'play', shaking = false, chatter = [];
      function pushLdSync() {
        if (!isLiveHost || !seats.length) return;
        const pub = {
          phase, bid, revealed, roundMsg, wildOnes,
          seatCounts: seats.map((s) => ({ name: s.name, count: s.dice.length, dice: revealed ? s.dice : null })),
        };
        const priv = {};
        const lps = livePlayersList(ctx).filter((p) => p && p.id && p.role !== 'tv' && p.role !== 'audience');
        lps.forEach((p, idx) => { const s = seats[idx % seats.length]; if (s) priv[p.id] = { dice: s.dice, seatIdx: idx % seats.length }; });
        try { live.broadcastStage(game.slug || 'liar-dice-table', pub, priv); } catch (_) {}
      }
      if (isLiveHost) {
        clean.onLive('controller_input', (m) => {
          if (!m || m.gameId !== (game.slug || 'liar-dice-table') || phase !== 'play') return;
          if (m.action === 'dice_call' && bid) { resolveChallenge(1); pushLdSync(); }
          else if (m.action === 'dice_bid' && m.payload && m.payload.qty && m.payload.face) {
            bid = { qty: Number(m.payload.qty), face: Number(m.payload.face), byIdx: 0 };
            sfx(ctx, 'press', 'tap'); pushLdSync(); render();
          }
        });
      }
      const rollN = (n) => Array.from({ length: n }, () => 1 + randInt(6));
      function totalDice() { return seats.reduce((acc, s) => acc + s.dice.length, 0); }
      function nextAlive(from) {
        for (let k = 1; k <= 4; k++) { const i = (from + k) % 4; if (seats[i] && seats[i].dice.length > 0) return i; }
        return 0;
      }
      function addCh(txt) { chatter.unshift(txt); if (chatter.length > 5) chatter.length = 5; }
      function newMatch() {
        const ps = playersOf(ctx);
        seats = [
          { name: ps[0] || t('You', '你'), dice: rollN(startDiceCount), isBot: false, bubble: '' },
          { name: ps[1] || 'Leo', dice: rollN(startDiceCount), isBot: true, bubble: '' },
          { name: ps[2] || 'Sam', dice: rollN(startDiceCount), isBot: true, bubble: '' },
          { name: ps[3] || 'Zoe', dice: rollN(startDiceCount), isBot: true, bubble: '' },
        ];
        bid = null; revealed = false; phase = 'play'; myQty = 2; myFace = 3; chatter = []; shaking = true;
        sfx(ctx, 'woodDrop', 'diceRattle');
        atmoShake(ctx, 4, 180);
        haptic(ctx, [15, 30, 15]);
        roundMsg = t('Cups shaken! Open the bidding or raise the table.', '骰盅摇好！先开叫或加叫！');
        render();
        clean.setTimeout(() => { shaking = false; render(); }, 540);
      }
      function nextRound() {
        const alive = seats.filter((s) => s.dice.length > 0);
        if (alive.length <= 1 || seats[0].dice.length === 0) { newMatch(); return; }
        seats.forEach((s) => { s.dice = rollN(s.dice.length); s.bubble = ''; });
        bid = null; revealed = false; phase = 'play'; myQty = 1; myFace = 2; shaking = true;
        sfx(ctx, 'woodDrop', 'diceRattle');
        atmoShake(ctx, 4, 180);
        haptic(ctx, [15, 30, 15]);
        roundMsg = t('Fresh shake! Start the new bidding round.', '已重摇暗骰！开始新一轮叫价。');
        render();
        clean.setTimeout(() => { shaking = false; render(); }, 540);
      }
      function countFace(face) {
        return seats.flatMap((s) => s.dice).filter((d) => d === face || (wildOnes && face !== 1 && d === 1)).length;
      }
      function isMatchDie(d) {
        return revealed && bid && (d === bid.face || (wildOnes && bid.face !== 1 && d === 1));
      }
      function resolveChallenge(callerIdx) {
        revealed = true;
        phase = 'reveal';
        const caller = seats[callerIdx];
        const bidder = seats[bid.byIdx];
        caller.bubble = vCopy(ctx, 'cues.liftCups', 'LIFT THE CUPS!', '开骰！');
        const total = countFace(bid.face);
        const bidTrue = total >= bid.qty;
        const loserIdx = bidTrue ? callerIdx : bid.byIdx;
        seats[loserIdx].dice.pop();
        addCh(`${caller.name}: ${t('LIFTED!', '开盅！')} → ${total}×[${bid.face}]`);
        sfx(ctx, loserIdx === 0 ? 'buzzer' : 'fanfare', loserIdx === 0 ? 'buzz' : 'win');
        roundMsg = t(
          `${total}× [${bid.face}] on the table (${bid.qty} claimed by ${bidder.name}). ${seats[loserIdx].name} loses 1 die!`,
          `场上共有 ${total} 个 [${bid.face}]（${bidder.name} 叫了 ${bid.qty} 个）。${seats[loserIdx].name} 失去 1 颗骰子！`
        );
        const alive = seats.filter((s) => s.dice.length > 0);
        if (alive.length === 1 || seats[0].dice.length === 0) {
          const champ = alive[0];
          if (champ === seats[0]) { award(ctx, 0, 5); burst(ctx, areaEl); atmoBurst(ctx, null, 'gold'); sfx(ctx, 'crowdCheer', 'win'); }
          finishRound(ctx, { winner: champ ? champ.name : '' });
          recMatch(ctx, game, { won: champ === seats[0], score: champ === seats[0] ? 5 : 0 });
          clean.setTimeout(() => victory(ctx, {
            gameName: game.name,
            headline: champ === seats[0] ? t('Bluff Master Crowned!', '吹牛骰王加冕！') : t('{name} Out-Bluffed the Table!', '{name} 笑到最后！').replace('{name}', champ.name),
            statLabel: t('Dice Remaining', '剩余骰子'),
            statValue: String(champ.dice.length),
            awardTitle: t('Stone-Faced Captain', '淡定骰皇'),
          }), 800);
        }
        render();
      }
      function botChain(actorIdx) {
        if (phase !== 'play' || !bid) return;
        if (actorIdx === 0) { render(); return; }
        const bot = seats[actorIdx];
        if (!bot || bot.dice.length === 0) { botChain(nextAlive(actorIdx)); return; }
        clean.setTimeout(() => {
          if (phase !== 'play') return;
          const myMatch = bot.dice.filter((d) => d === bid.face || (wildOnes && bid.face !== 1 && d === 1)).length;
          const others = totalDice() - bot.dice.length;
          const expected = myMatch + others * (wildOnes && bid.face !== 1 ? 0.34 : 0.17);
          if (bid.qty > expected + 1.05 || bid.qty >= totalDice()) {
            resolveChallenge(actorIdx);
            return;
          }
          const raiseQty = Math.random() < 0.58 || bid.face >= 6;
          bid = raiseQty ? { qty: bid.qty + 1, face: bid.face, byIdx: actorIdx } : { qty: bid.qty, face: bid.face + 1, byIdx: actorIdx };
          bot.bubble = `${bid.qty}× [${bid.face}]!`;
          addCh(`${bot.name}: ${bid.qty}× [${bid.face}]`);
          myQty = bid.qty;
          myFace = bid.face < 6 ? bid.face + 1 : 6;
          if (myFace <= bid.face) myQty = bid.qty + 1;
          roundMsg = t(`${bot.name} bids ${bid.qty} × [${bid.face}]. Your move!`, `${bot.name} 叫价：${bid.qty} 个 [${bid.face}]！轮到你！`);
          sfx(ctx, 'press', 'tap');
          const nxt = nextAlive(actorIdx);
          if (nxt === 0) render();
          else { render(); botChain(nxt); }
        }, 720);
      }
      function render() {
        const maxQty = Math.max(1, totalDice());
        const matchCount = revealed && bid ? countFace(bid.face) : 0;
        const mainHtml = `
          <div class="cl-status-banner" style="width:100%;margin:0 0 12px;font-weight:800;">${esc(roundMsg)}</div>
          <div style="width:100%;padding:20px 18px;border-radius:28px;background:radial-gradient(ellipse at 50% 35%,#1C5A44 0%,#10382B 68%,#0A231B 100%);border:3px solid #C89B42;box-shadow:0 26px 52px -14px rgba(0,0,0,.66),inset 0 0 50px rgba(0,0,0,.38);display:grid;gap:18px;">
            <div class="cl-opponent-rail" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;align-items:stretch;">
              ${seats.slice(1).map((s, k) => {
                const si = k + 1;
                const isBidder = bid && bid.byIdx === si;
                return `<div style="display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 8px;border-radius:16px;background:${isBidder ? 'rgba(244,195,92,.18)' : 'rgba(0,0,0,.22)'};border:1.5px solid ${isBidder ? '#F4C35C' : 'rgba(244,195,92,.18)'};opacity:${s.dice.length ? 1 : 0.45};min-width:0;">
                  <div style="display:flex;align-items:center;gap:6px;">
                    ${avatarBadge(ctx, s.name, si, 26)}
                    <span style="font-size:12px;font-weight:800;color:#FAF5EC;">${esc(s.name)}</span>
                    <span class="cl-pill" style="font-size:10.5px;padding:1px 6px;">${s.dice.length}</span>
                  </div>
                  <div class="${shaking ? 'cl-cup-shake' : ''}" style="display:flex;justify-content:center;gap:5px;flex-wrap:wrap;min-height:42px;align-items:center;">
                    ${s.dice.length === 0
                      ? `<span style="font-size:11px;color:#FCA5A5;font-weight:800;">${t('OUT', '出局')}</span>`
                      : revealed
                        ? s.dice.map((d) => `<div class="cl-die-cube">${dieSvg(d, 40, { wild: wildOnes, match: isMatchDie(d) })}</div>`).join('')
                        : `<div class="cl-ld-cups-desktop" style="justify-content:center;gap:5px;flex-wrap:wrap;">${s.dice.map(() => `<div style="width:36px;height:36px;border-radius:10px;border:1.5px solid rgba(200,155,66,.55);background:linear-gradient(145deg,#4A2F22,#23140E);color:#F4C35C;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px;box-shadow:0 4px 10px rgba(0,0,0,.45);">?</div>`).join('')}</div>
                           <div class="cl-ld-cups-mobile" style="align-items:center;gap:6px;padding:6px 10px;border-radius:12px;border:1.5px solid rgba(200,155,66,.6);background:linear-gradient(145deg,#4A2F22,#23140E);color:#F4C35C;font-weight:900;font-size:13px;box-shadow:0 4px 10px rgba(0,0,0,.45);"><span>🥤</span><span>×${s.dice.length}</span></div>`}
                  </div>
                  ${s.bubble ? `<span class="cl-bot-speech">${esc(s.bubble)}</span>` : ''}
                </div>`;
              }).join('')}
            </div>

            <div style="height:1px;background:linear-gradient(90deg,transparent,rgba(244,195,92,.4),transparent);"></div>

            <div style="text-align:center;">
              <div style="display:inline-flex;align-items:center;gap:8px;padding:4px 12px;border-radius:999px;background:rgba(0,0,0,.32);color:#FFFDF7;font-size:11.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;margin-bottom:10px;">${t('Your Dice Cup', '你的骰盅')} · ${seats[0].dice.length} ${revealed && bid ? `· ${t('Matching', '匹配')} ${matchCount}/${bid.qty}` : ''}</div>
              <div class="cl-dice-tray${shaking ? ' cl-cup-shake' : ''}" style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
                ${seats[0].dice.map((d) => `<div class="cl-die-cube">${dieSvg(d, 58, { wild: wildOnes, match: isMatchDie(d) })}</div>`).join('')}
              </div>
            </div>
          </div>
          ${phase === 'play' ? `
            <div style="display:flex;justify-content:center;align-items:center;gap:12px;flex-wrap:wrap;margin-top:14px;padding:12px 16px;border-radius:20px;background:var(--cl-card,#181123);border:1px solid rgba(247,240,228,.14);">
              <div style="display:inline-flex;align-items:center;gap:7px;">
                <span style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.08em;opacity:.7;">${t('Qty', '数量')}</span>
                <button type="button" class="cl-btn cl-btn-sm cl-btn-ghost" id="ldQtyDec" style="min-width:34px;padding:0;">−</button>
                <strong style="font-family:var(--font-display,Georgia,serif);font-size:22px;min-width:26px;text-align:center;font-variant-numeric:tabular-nums;">${myQty}</strong>
                <button type="button" class="cl-btn cl-btn-sm cl-btn-ghost" id="ldQtyInc" style="min-width:34px;padding:0;">+</button>
              </div>
              <div style="display:inline-flex;align-items:center;gap:5px;">
                <span style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.08em;opacity:.7;margin-right:2px;">${t('Face', '点数')}</span>
                ${[1, 2, 3, 4, 5, 6].map((f) => `<button type="button" class="cl-chip${myFace === f ? ' is-active' : ''}" data-ld-face="${f}" style="min-width:32px;min-height:32px;padding:0;justify-content:center;font-weight:900;">${f}</button>`).join('')}
              </div>
              <button class="cl-btn cl-btn-primary cl-btn-3d" id="ldBid">${t('Place Bid', '叫价')}</button>
              <button class="cl-btn cl-btn-danger cl-btn-3d" id="ldCall"${!bid ? ' disabled style="opacity:0.42;cursor:not-allowed;"' : ''}>${vCopy(ctx, 'cues.liftCups', 'LIFT THE CUPS!', '开骰质疑！')}</button>
            </div>
          ` : `<div style="display:flex;justify-content:center;margin-top:14px;"><button class="cl-btn cl-btn-lg cl-btn-gold cl-btn-3d" id="ldNext">${seats.filter((s) => s.dice.length > 0).length > 1 && seats[0].dice.length > 0 ? t('Shake Next Round', '摇下一轮') : t('Play Again', '再来一局')}</button></div>`}
        `;
        const railHtml = `
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Current Bid', '当前叫价')}</div>
            <div style="font-family:var(--font-display,Georgia,serif);font-size:32px;font-weight:700;color:#F4C35C;">${bid ? `${bid.qty} × [${bid.face}]` : '—'}</div>
            <div style="font-size:12px;opacity:.72;margin-top:4px;">${bid ? esc(seats[bid.byIdx].name) : t('Open the bidding round.', '请先开叫第一手。')}</div>
          </div>
          <div class="cl-rail-block">
            ${botChatterHtml(chatter, t('Bluff Feed', '叫价记录')) || `<div class="cl-rail-title">${t('Bluff Feed', '叫价记录')}</div><div style="font-size:12px;opacity:.62;">${t('Total dice on table:', '场上总骰数：')} ${totalDice()}</div>`}
          </div>
          <div class="cl-rail-block">
            <label style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:700;cursor:pointer;margin-bottom:10px;"><input type="checkbox" id="ldWild"${wildOnes ? ' checked' : ''} style="accent-color:#F4C35C;width:16px;height:16px;">${t('1s are Wild', '1 点为赖子')}</label>
            <button class="cl-btn cl-btn-sm cl-btn-ghost" id="ldNew" style="width:100%;justify-content:center;">${t('Restart Match', '重开对局')}</button>
          </div>
        `;
        areaEl.innerHTML = arenaHtml(mainHtml, railHtml, ctx, game);
        areaEl.querySelector('#ldWild').onchange = (e) => { wildOnes = e.target.checked; };
        areaEl.querySelector('#ldNew').onclick = newMatch;
        if (phase === 'play') {
          areaEl.querySelector('#ldQtyDec').onclick = () => { myQty = Math.max(1, myQty - 1); sfx(ctx, 'tap'); render(); };
          areaEl.querySelector('#ldQtyInc').onclick = () => { myQty = Math.min(maxQty, myQty + 1); sfx(ctx, 'tap'); render(); };
          areaEl.querySelectorAll('[data-ld-face]').forEach((b) => { b.onclick = () => { myFace = Number(b.dataset.ldFace); sfx(ctx, 'tap'); render(); }; });
          areaEl.querySelector('#ldBid').onclick = () => {
            if (bid && !(myQty > bid.qty || (myQty === bid.qty && myFace > bid.face))) {
              roundMsg = t(`Bid higher than ${bid.qty}×[${bid.face}]!`, `叫价必须高于 ${bid.qty} 个 [${bid.face}]！`);
              sfx(ctx, 'error'); render(); return;
            }
            bid = { qty: myQty, face: myFace, byIdx: 0 };
            seats[0].bubble = `${myQty}× [${myFace}]`;
            addCh(`${seats[0].name}: ${myQty}× [${myFace}]`);
            sfx(ctx, 'press', 'tap');
            render();
            botChain(nextAlive(0));
          };
          areaEl.querySelector('#ldCall').onclick = () => resolveChallenge(0);
        } else {
          areaEl.querySelector('#ldNext').onclick = nextRound;
        }
      }
      newMatch();
      return () => clean.dispose();
    }

    // -----------------------------------------------------------------------
    // 5. push_luck_dice — Hold / Reroll / Bank Push-Your-Luck Dice Tray
    // -----------------------------------------------------------------------
    if (v === 'push_luck_dice') {
      const ps = playersOf(ctx);
      let bank = ps.map(() => 0), turn = 0, turnPts = 0, dice = [], kept = [], rolled = false, msg = '';
      function scoreSelection(vals) {
        const cnt = [0, 0, 0, 0, 0, 0, 0];
        vals.forEach((x) => cnt[x]++);
        let s = 0, valid = true;
        for (let f = 1; f <= 6; f++) {
          let c = cnt[f];
          if (c >= 3) { s += (f === 1 ? 1000 : f * 100); c -= 3; }
          if (c > 0) {
            if (f === 1) s += c * 100;
            else if (f === 5) s += c * 50;
            else valid = false;
          }
        }
        return { score: s, valid };
      }
      function canScoreAny(vals) {
        const cnt = [0, 0, 0, 0, 0, 0, 0];
        vals.forEach((x) => cnt[x]++);
        return cnt[1] > 0 || cnt[5] > 0 || cnt.some((c) => c >= 3);
      }
      function doRoll() {
        const keptVals = dice.filter((_, i) => kept[i]);
        if (rolled) {
          if (!keptVals.length) { msg = t('Select at least one scoring die (1, 5, or triple)!', '请先锁定至少一颗得分骰（1、5 或三条）！'); sfx(ctx, 'error'); render(); return; }
          const sc = scoreSelection(keptVals);
          if (!sc.valid || sc.score === 0) { msg = t('Only 1s, 5s, and triples can be held.', '只能锁定 1、5 或三条！'); sfx(ctx, 'error'); render(); return; }
          turnPts += sc.score;
        }
        const remain = rolled ? Math.max(0, dice.length - keptVals.length) : 5;
        const n = remain === 0 ? 5 : remain; // hot dice!
        dice = Array.from({ length: n }, () => 1 + randInt(6));
        kept = Array(n).fill(false);
        rolled = true;
        sfx(ctx, 'woodDrop', 'spin');
        atmoShake(ctx, 4, 180);
        haptic(ctx, [15, 30, 15]);
        if (!canScoreAny(dice)) {
          msg = t(`Bust! ${ps[turn]} rolled no 1s, 5s, or triples — turn lost.`, `爆骰！${ps[turn]} 没摇出 1/5/三条，本轮清零。`);
          turnPts = 0; rolled = false;
          turn = (turn + 1) % ps.length;
          sfx(ctx, 'buzz');
        } else {
          msg = t(`Click 1s, 5s, or triples to hold, then Roll again or Bank!`, `点击锁定 1、5 或三条，继续摇或落袋得分！`);
        }
        render();
      }
      function doBank() {
        const held = dice.filter((_, i) => kept[i]);
        const sc = held.length ? scoreSelection(held) : { score: 0, valid: true };
        if (held.length && !sc.valid) { msg = t('Deselect non-scoring dice before banking.', '落袋前请取消非得分骰。'); sfx(ctx, 'error'); render(); return; }
        const gain = turnPts + sc.score;
        bank[turn] += gain;
        award(ctx, turn, Math.max(1, Math.round(gain / 100)));
        if (bank[turn] >= 2500) { burst(ctx, areaEl); sfx(ctx, 'win'); msg = t(`${ps[turn]} reached ${bank[turn]} and WINS!`, `${ps[turn]} 达到 ${bank[turn]} 分获胜！`); }
        else { sfx(ctx, 'win'); msg = t(`${ps[turn]} banked +${gain}! Next player.`, `${ps[turn]} 落袋 +${gain} 分！换下家。`); }
        turnPts = 0; dice = []; kept = []; rolled = false;
        turn = (turn + 1) % ps.length;
        render();
      }
      function render() {
        const heldPts = scoreSelection(dice.filter((_, i) => kept[i])).score;
        const mainHtml = `
          <div style="border-radius:26px;padding:24px 20px;background:radial-gradient(ellipse at 50% 35%,rgba(28,108,82,0.92),rgba(11,48,36,0.98) 72%,#08231B 100%);border:2px solid rgba(244,195,92,0.36);box-shadow:inset 0 2px 26px rgba(0,0,0,0.45),0 22px 48px -18px rgba(0,0,0,0.65);width:100%;text-align:center;">
            <div class="cl-status-banner" style="margin-bottom:18px;background:rgba(8,28,22,0.58);border-color:rgba(244,195,92,0.24);color:#FAF5EC;">${esc(msg || t(`${ps[turn]}'s turn — roll to start! (First to 2500)`, `轮到 ${ps[turn]} — 摇骰开始！（先到 2500 赢）`))}</div>
            <div style="margin-bottom:14px;">
              <div style="font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#FBE4A2;opacity:.8;">${t('Turn Pot', '本轮暂存')}</div>
              <div style="font-family:var(--font-display,Georgia,serif);font-size:44px;font-weight:800;color:#F8D67D;font-variant-numeric:tabular-nums;">${turnPts + heldPts}</div>
            </div>
            <div class="cl-dice-tray" style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;align-items:center;min-height:92px;padding:18px;border-radius:18px;background:rgba(6,24,18,0.55);border:1.5px solid rgba(244,195,92,0.28);margin:0 auto 20px;">
              ${dice.length ? dice.map((d, i) => `<button type="button" class="cl-die-cube${kept[i] ? ' is-held' : ''}" data-di="${i}" style="padding:2px;border:3px solid ${kept[i] ? '#F8D67D' : 'transparent'};border-radius:14px;background:transparent;cursor:pointer;transform:${kept[i] ? 'translateY(-6px)' : 'none'};">${dieSvg(d, 58)}</button>`).join('') : `<span style="color:rgba(250,245,236,0.72);font-size:14px;">${t('Press Roll Dice to shake the cup', '点击「摇骰子」开始')}</span>`}
            </div>
            <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
              <button class="cl-btn cl-btn-lg cl-btn-primary" id="plRoll" style="min-width:170px;">${ico(ctx, 'dice')} ${rolled ? t('Hold & Roll', '锁定并重摇') : t('Roll Dice', '摇骰子')}</button>
              <button class="cl-btn cl-btn-lg cl-btn-accent" id="plBank" style="min-width:160px;"${turnPts + heldPts <= 0 ? ' disabled' : ''}>${t('Bank Points', '落袋积分')}</button>
            </div>
          </div>
        `;
        const railHtml = `
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Vault Standings (to 2500)', '总分榜（先到 2500）')}</div>
            <div style="display:grid;gap:7px;">
              ${ps.map((p, i) => `<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 10px;border-radius:12px;background:${i === turn ? 'rgba(244,195,92,0.16)' : 'rgba(255,255,255,0.04)'};border:1px solid ${i === turn ? 'rgba(244,195,92,0.48)' : 'rgba(255,255,255,0.08)'};"><div style="display:flex;align-items:center;gap:8px;">${avatarBadge(ctx, p, i, 26)}<strong>${esc(p)}</strong></div><span style="font-weight:900;color:#F8D67D;font-variant-numeric:tabular-nums;">${bank[i]}</span></div>`).join('')}
            </div>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Quick Guide', '得分规则')}</div>
            <div style="font-size:12.5px;line-height:1.5;opacity:.78;">${t('1 = 100 · 5 = 50 · Three of a kind = 100× face (1s = 1000). Bank before busting!', '单1=100，单5=50，三条=点数×100（三条1=1000）。别贪心爆点！')}</div>
          </div>
        `;
        areaEl.innerHTML = arenaHtml(mainHtml, railHtml, ctx, game);
        areaEl.querySelectorAll('[data-di]').forEach((b) => { b.onclick = () => { const i = Number(b.dataset.di); kept[i] = !kept[i]; sfx(ctx, 'tap'); render(); }; });
        areaEl.querySelector('#plRoll').onclick = doRoll;
        areaEl.querySelector('#plBank').onclick = doBank;
      }
      render();
      return () => clean.dispose();
    }

    // -----------------------------------------------------------------------
    // 6. make_ten — Quick Ten (4-card expression puzzle)
    // -----------------------------------------------------------------------
    if (v === 'make_ten') {
      let nums = [], used = [], expr = '', solved = 0, msg = '';
      function deal() {
        // Guarantee nice doable deals
        const presets = [[1, 2, 3, 4], [2, 3, 4, 5], [1, 3, 5, 7], [2, 2, 3, 6], [4, 4, 1, 1], [8, 2, 5, 5], [6, 3, 2, 1], [9, 3, 2, 1], [7, 5, 2, 1], [6, 4, 2, 2]];
        nums = ctx.shuffle(ctx.pick(presets));
        used = nums.map(() => false);
        expr = '';
        msg = t('Combine numbers using + − × ÷ to equal 10!', '用 + − × ÷ 组合数字得出 10！');
        render();
      }
      function render() {
        const res = safeEvalExpr(expr);
        const mainHtml = `
          <div style="border-radius:26px;padding:26px 22px;background:radial-gradient(ellipse at 50% 35%,rgba(28,108,82,0.92),rgba(11,48,36,0.98) 72%,#08231B 100%);border:2px solid rgba(244,195,92,0.36);box-shadow:inset 0 2px 26px rgba(0,0,0,0.45),0 22px 48px -18px rgba(0,0,0,0.65);width:100%;text-align:center;">
            <div style="padding:20px;border-radius:18px;background:rgba(6,24,18,0.52);border:1.5px solid rgba(244,195,92,0.28);margin-bottom:20px;">
              <div style="font-size:11px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#FBE4A2;opacity:.8;">${t('Target: 10', '目标：凑出 10')}</div>
              <div style="font-family:var(--font-display,Georgia,serif);font-size:34px;font-weight:800;min-height:44px;margin:6px 0;color:#FAF5EC;">${esc(expr || '—')}</div>
              <div style="font-size:15px;font-weight:700;color:#5EEAD4;min-height:20px;">${res.ok ? `= ${Number.isInteger(res.value) ? res.value : res.value.toFixed(2)}` : ''}</div>
            </div>
            <div style="display:flex;justify-content:center;gap:14px;flex-wrap:wrap;margin-bottom:18px;">
              ${nums.map((n, i) => `<button type="button" data-mn="${i}"${used[i] ? ' disabled' : ''} style="width:74px;height:102px;border-radius:14px;border:2px solid ${used[i] ? 'rgba(255,255,255,0.14)' : 'rgba(244,195,92,0.5)'};background:${used[i] ? 'rgba(255,255,255,0.08)' : 'linear-gradient(165deg,#FFFDF9,#EFE6D4)'};color:${used[i] ? 'rgba(255,255,255,0.35)' : '#181123'};font-family:var(--font-display,Georgia,serif);font-size:34px;font-weight:800;cursor:${used[i] ? 'default' : 'pointer'};box-shadow:${used[i] ? 'none' : '0 12px 22px -6px rgba(0,0,0,0.48)'};">${n}</button>`).join('')}
            </div>
            <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-bottom:16px;">
              ${['+', '-', '*', '/', '(', ')'].map((op) => `<button type="button" class="cl-btn" data-op="${op}" style="min-width:46px;font-weight:900;background:rgba(255,255,255,0.1);color:#FAF5EC;border:1px solid rgba(255,255,255,0.22);">${op === '*' ? '×' : op === '/' ? '÷' : op}</button>`).join('')}
              <button class="cl-btn cl-btn-ghost" id="mtClr" style="color:#FAF5EC;">${t('Clear', '清空')}</button>
              <button class="cl-btn cl-btn-primary" id="mtChk">${t('Check', '校验')}</button>
            </div>
            <div class="cl-status-banner" style="background:rgba(8,28,22,0.58);border-color:rgba(244,195,92,0.24);color:#FAF5EC;">${esc(msg)}</div>
          </div>
        `;
        const railHtml = `
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Hands Solved', '已解牌局')}</div>
            <div class="cl-stopwatch-big" style="font-size:50px;color:#F8D67D;">${solved}</div>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Rules', '玩法')}</div>
            <div style="font-size:12.5px;line-height:1.5;opacity:.78;">${t('Use at least 2 dealt cards with + − × ÷ to evaluate to exactly 10.', '用至少 2 张发到的数字牌搭配四则运算精确算出 10。')}</div>
          </div>
          <div class="cl-rail-block">
            <button class="cl-btn cl-btn-accent" id="mtNew" style="width:100%;justify-content:center;">${ico(ctx, 'refresh')} ${t('New Deal', '换四张牌')}</button>
          </div>
        `;
        areaEl.innerHTML = arenaHtml(mainHtml, railHtml, ctx, game);
        areaEl.querySelectorAll('[data-mn]').forEach((b) => { b.onclick = () => { const i = Number(b.dataset.mn); used[i] = true; expr += String(nums[i]); sfx(ctx, 'tap'); render(); }; });
        areaEl.querySelectorAll('[data-op]').forEach((b) => { b.onclick = () => { expr += b.dataset.op; sfx(ctx, 'tap'); render(); }; });
        areaEl.querySelector('#mtClr').onclick = () => { used = nums.map(() => false); expr = ''; render(); };
        areaEl.querySelector('#mtNew').onclick = deal;
        areaEl.querySelector('#mtChk').onclick = () => {
          const r = safeEvalExpr(expr);
          if (r.ok && Math.abs(r.value - 10) < 1e-6 && used.filter(Boolean).length >= 2) {
            solved++; award(ctx, 0, 2); sfx(ctx, 'win'); burst(ctx, areaEl);
            msg = t('Exact 10! +2 pts — try the next deal!', '精准凑出 10！+2 分！');
          } else {
            sfx(ctx, 'error');
            msg = t('Must evaluate to exactly 10 using at least 2 cards.', '需用至少 2 张牌算出精准 10。');
          }
          render();
        };
      }
      deal();
      return () => clean.dispose();
    }

    // -----------------------------------------------------------------------
    // 7. card_high_low — High-Low Streak Run
    // -----------------------------------------------------------------------
    if (v === 'card_high_low') {
      let deck = [], curr = null, history = [], streak = 0, best = 0, msg = '';
      function init() {
        deck = standardDeck(ctx.shuffle);
        curr = deck.pop();
        history = [curr];
        streak = 0;
        msg = t('Will the next card be Higher or Lower?', '下一张牌会更大还是更小？');
        render();
      }
      function guessDir(dir) {
        if (!deck.length) { msg = t('Deck cleared! Awesome run!', '整副牌刷完啦！'); sfx(ctx, 'win'); burst(ctx, areaEl); render(); return; }
        const next = deck.pop();
        const win = (dir === 'hi' && next.val > curr.val) || (dir === 'lo' && next.val < curr.val) || (dir === 'eq' && next.val === curr.val);
        if (win) {
          streak++; best = Math.max(best, streak); award(ctx, 0, 1); sfx(ctx, 'win');
          msg = t(`Right! (${curr.rank} → ${next.rank}) Streak: ${streak}`, `猜对了！（${curr.rank} → ${next.rank}）连对 ${streak}`);
        } else {
          streak = 0; sfx(ctx, 'error');
          msg = t(`Streak reset (${curr.rank} → ${next.rank}). Keep going!`, `连胜中断（${curr.rank} → ${next.rank}），继续挑战！`);
        }
        curr = next;
        history.push(curr);
        render();
      }
      function render() {
        const hiCnt = deck.filter((c) => c.val > curr.val).length;
        const loCnt = deck.filter((c) => c.val < curr.val).length;
        const hiPct = deck.length ? Math.round((hiCnt / deck.length) * 100) : 0;
        const loPct = deck.length ? Math.round((loCnt / deck.length) * 100) : 0;
        const mainHtml = `
          <div style="border-radius:26px;padding:26px 22px;background:radial-gradient(ellipse at 50% 35%,rgba(28,108,82,0.92),rgba(11,48,36,0.98) 72%,#08231B 100%);border:2px solid rgba(244,195,92,0.36);box-shadow:inset 0 2px 26px rgba(0,0,0,0.45),0 22px 48px -18px rgba(0,0,0,0.65);width:100%;text-align:center;">
            <div class="cl-status-banner" style="margin-bottom:18px;background:rgba(8,28,22,0.58);border-color:rgba(244,195,92,0.24);color:#FAF5EC;">${esc(msg)}</div>
            <div style="display:flex;justify-content:center;align-items:center;gap:28px;margin:20px 0 24px;">
              ${playingCardHtml(curr, { w: 100, h: 144, disabled: true })}
              <span style="width:42px;height:42px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#F8D67D,#C78A17);color:#181123;font-family:var(--font-display,Georgia,serif);font-size:13px;font-weight:800;">VS</span>
              ${playingCardHtml(curr, { w: 100, h: 144, faceDown: true })}
            </div>
            <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
              <button class="cl-btn cl-btn-lg cl-btn-primary" id="hlHi" style="min-width:146px;">▲ ${t('Higher', '更大')} · ${hiPct}%</button>
              <button class="cl-btn cl-btn-lg" id="hlEq" style="min-width:116px;background:rgba(255,255,255,0.1);color:#FAF5EC;border:1px solid rgba(255,255,255,0.28);">= ${t('Equal', '相等')}</button>
              <button class="cl-btn cl-btn-lg cl-btn-accent" id="hlLo" style="min-width:146px;">▼ ${t('Lower', '更小')} · ${loPct}%</button>
            </div>
            <div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-top:18px;">
              ${history.slice(-10).map((c) => `<span class="cl-pill" style="background:#FFFDF7;color:${c.suit === 'H' || c.suit === 'D' ? '#B8322A' : '#181123'};font-weight:800;">${c.rank}</span>`).join('')}
            </div>
          </div>
        `;
        const railHtml = `
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Streak Counter', '连对统计')}</div>
            <div class="cl-tower-score">
              <div class="cl-tower-box" style="background:rgba(244,195,92,0.16);color:#F8D67D;border-color:rgba(244,195,92,0.42);"><div style="font-size:10.5px;font-weight:800;text-transform:uppercase;">${t('Streak', '连对')}</div><div class="cl-tower-num">${streak}</div></div>
              <div class="cl-tower-box" style="background:rgba(255,255,255,0.06);color:#FAF5EC;border-color:rgba(255,255,255,0.18);"><div style="font-size:10.5px;font-weight:800;text-transform:uppercase;">${t('Best', '最高')}</div><div class="cl-tower-num">${best}</div></div>
            </div>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Deck Left', '剩余牌数')}</div>
            <div style="font-size:20px;font-weight:800;">${deck.length} / 52</div>
          </div>
          <div class="cl-rail-block">
            <button class="cl-btn cl-btn-accent" id="hlNew" style="width:100%;justify-content:center;">${ico(ctx, 'refresh')} ${t('Reshuffle', '重洗牌堆')}</button>
          </div>
        `;
        areaEl.innerHTML = arenaHtml(mainHtml, railHtml, ctx, game);
        areaEl.querySelector('#hlHi').onclick = () => guessDir('hi');
        areaEl.querySelector('#hlEq').onclick = () => guessDir('eq');
        areaEl.querySelector('#hlLo').onclick = () => guessDir('lo');
        areaEl.querySelector('#hlNew').onclick = init;
      }
      init();
      return () => clean.dispose();
    }

    // -----------------------------------------------------------------------
    // 8. bluff_discard — Bluff Deck vs Bot
    // -----------------------------------------------------------------------
    if (v === 'bluff_discard') {
      const targetRanks = ['A', '2', '3', '4', '5', '6'];
      const live = liveOf(ctx);
      const isLiveHost = liveRole(ctx) === 'host' && !!live;
      let pHand = [], bHand = [], pile = [], rankIdx = 0, sel = new Set(), lastPlay = null, msg = '', turn = 'player', winner = null;
      function pushBdSync() {
        if (!isLiveHost) return;
        const pub = { claimRank: targetRanks[rankIdx % targetRanks.length], pileCount: pile.length, pCount: pHand.length, bCount: bHand.length, turn, winner, msg };
        const priv = {};
        const lps = livePlayersList(ctx).filter((p) => p && p.id && p.role !== 'tv' && p.role !== 'audience');
        if (lps[0]) priv[lps[0].id] = { hand: pHand };
        if (lps[1]) priv[lps[1].id] = { hand: bHand };
        try { live.broadcastStage(game.slug || 'bluff-deck', pub, priv); } catch (_) {}
      }
      if (isLiveHost) {
        clean.onLive('controller_input', (m) => {
          if (!m || m.gameId !== (game.slug || 'bluff-deck')) return;
          if (m.action === 'bluff_call') { const btn = areaEl.querySelector('#bdCall'); if (btn && btn.onclick) btn.onclick(); pushBdSync(); }
          else if (m.action === 'card_play') { const btn = areaEl.querySelector('#bdPlay'); if (btn && btn.onclick) btn.onclick(); pushBdSync(); }
        });
      }
      function init() {
        const d = standardDeck(ctx.shuffle).filter((c) => targetRanks.includes(c.rank));
        pHand = d.slice(0, 12);
        bHand = d.slice(12, 24);
        pile = []; rankIdx = 0; sel = new Set(); lastPlay = null; turn = 'player'; winner = null;
        msg = t('Discard 1–3 cards face-down claiming the target rank (truth or bluff)!', '暗扣 1–3 张牌并声称符合目标点数（可真可假）！');
        render(); pushBdSync();
      }
      function checkWin() {
        if (!pHand.length) { winner = 'player'; sfx(ctx, 'win'); award(ctx, 0, 5); burst(ctx, areaEl); msg = t('You cleared your hand and won!', '你先出完手牌获胜！'); return true; }
        if (!bHand.length) { winner = 'bot'; sfx(ctx, 'buzz'); msg = t('Bot cleared its hand first!', '机器人先出完了！'); return true; }
        return false;
      }
      function botPlay() {
        if (winner) return;
        const req = targetRanks[rankIdx % targetRanks.length];
        const matching = bHand.filter((c) => c.rank === req);
        const cards = matching.length ? matching.slice(0, 2) : [bHand[0]];
        cards.forEach((c) => bHand.splice(bHand.indexOf(c), 1));
        pile.push(...cards);
        lastPlay = { by: 'bot', claim: req, cards };
        turn = 'decide';
        msg = t(`Bot played ${cards.length} card(s) claiming "${req}". Believe or Call Bluff?`, `机器人暗出 ${cards.length} 张并声称「${req}」。相信还是质疑？`);
        sfx(ctx, 'flip');
        render();
      }
      function render() {
        const req = targetRanks[rankIdx % targetRanks.length];
        const mainHtml = `
          <div class="cl-status-banner" style="width:100%;margin:0 0 14px;font-weight:800;">${esc(msg)}</div>
          <div style="width:100%;padding:26px 20px 28px;border-radius:28px;background:radial-gradient(ellipse at 50% 35%,#1C5A44 0%,#10382B 68%,#0A231B 100%);border:3px solid #C89B42;box-shadow:0 26px 52px -14px rgba(0,0,0,.66),inset 0 0 50px rgba(0,0,0,.38);display:grid;gap:22px;">
            <div style="display:flex;justify-content:center;align-items:center;gap:24px;flex-wrap:wrap;">
              <div style="text-align:center;">
                <div style="font-size:10.5px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#FBE4A2;margin-bottom:6px;">${t('Claim Rank', '声称点数')}</div>
                <div style="width:68px;height:68px;border-radius:18px;background:linear-gradient(145deg,#FBE4A2,#D49A28);color:#181123;display:flex;align-items:center;justify-content:center;font-family:var(--font-display,Georgia,serif);font-size:32px;font-weight:800;box-shadow:0 10px 22px rgba(0,0,0,.45);">${req}</div>
              </div>
              <div style="text-align:center;">
                <div style="font-size:10.5px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#FFFDF7;margin-bottom:6px;">${t('Center Pile', '牌堆张数')}</div>
                <div style="width:68px;height:68px;border-radius:18px;background:repeating-linear-gradient(45deg,rgba(244,195,92,.14) 0px,rgba(244,195,92,.14) 2px,transparent 2px,transparent 8px),linear-gradient(145deg,#7C1D2A,#49101B);border:2px solid rgba(244,195,92,.55);color:#FBE4A2;display:flex;align-items:center;justify-content:center;font-family:var(--font-display,Georgia,serif);font-size:28px;font-weight:800;box-shadow:0 10px 22px rgba(0,0,0,.45);">${pile.length}</div>
              </div>
            </div>
            ${turn === 'decide' && lastPlay ? `<div style="display:flex;justify-content:center;gap:12px;">
              <button class="cl-btn cl-btn-lg cl-btn-primary" id="bdPass">${t('Trust & Continue', '相信并继续')}</button>
              <button class="cl-btn cl-btn-lg cl-btn-danger" id="bdCall">${t('Call Bluff!', '质疑拆穿！')}</button>
            </div>` : ''}
            <div class="cl-hand-fan" style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px;">
              ${pHand.map((c, i) => playingCardHtml(c, { selected: sel.has(i), w: 62, h: 90, attr: `data-bi="${i}"` })).join('')}
            </div>
          </div>
          ${turn === 'player' && !winner ? `<div style="display:flex;justify-content:center;margin-top:16px;"><button class="cl-btn cl-btn-lg" id="bdPlay"${!sel.size ? ' disabled' : ''} style="background:#F4C35C;color:#181123;border:0;font-weight:800;min-width:210px;">${t(`Play ${sel.size} as "${req}"`, `暗出 ${sel.size} 张声称「${req}」`)}</button></div>` : ''}
        `;
        const railHtml = `
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Table Count', '牌桌手牌')}</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px;">
              <div style="padding:10px;border-radius:14px;background:rgba(255,255,255,.05);text-align:center;">
                <div style="font-size:10px;font-weight:800;opacity:.68;text-transform:uppercase;">${t('You', '你')}</div>
                <div style="font-family:var(--font-display,Georgia,serif);font-size:30px;font-weight:700;color:#F4C35C;">${pHand.length}</div>
              </div>
              <div style="padding:10px;border-radius:14px;background:rgba(255,255,255,.05);text-align:center;">
                <div style="font-size:10px;font-weight:800;opacity:.68;text-transform:uppercase;">${t('Bot', '机器人')}</div>
                <div style="font-family:var(--font-display,Georgia,serif);font-size:30px;font-weight:700;">${bHand.length}</div>
              </div>
            </div>
            <button class="cl-btn cl-btn-sm cl-btn-ghost" id="bdNew" style="width:100%;justify-content:center;">${t('New Deal', '重发新牌')}</button>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Bluff Tip', '玩法提示')}</div>
            <div style="font-size:13px;opacity:.82;line-height:1.5;">${t('Select 1–3 cards and place them face-down claiming the target rank. First empty hand wins!', '每次暗出 1–3 张牌并声称目标点数，先出完手牌者获胜。')}</div>
          </div>
        `;
        areaEl.innerHTML = arenaHtml(mainHtml, railHtml, ctx, game);
        areaEl.querySelector('#bdNew').onclick = init;
        areaEl.querySelectorAll('[data-bi]').forEach((b) => {
          b.onclick = () => {
            if (turn !== 'player') return;
            const i = Number(b.dataset.bi);
            if (sel.has(i)) sel.delete(i); else if (sel.size < 3) sel.add(i);
            sfx(ctx, 'tap'); render();
          };
        });
        const playBtn = areaEl.querySelector('#bdPlay');
        if (playBtn) playBtn.onclick = () => {
          const idxs = Array.from(sel).sort((a, b) => b - a);
          const cards = idxs.map((i) => pHand.splice(i, 1)[0]);
          sel.clear();
          pile.push(...cards);
          const honest = cards.every((c) => c.rank === req);
          if (Math.random() < 0.35) {
            if (honest) { bHand.push(...pile); pile = []; msg = t(`Bot called bluff — WRONG! You were honest. Bot took the pile.`, `机器人质疑失败！你出的是真牌，机器人收走牌堆。`); sfx(ctx, 'win'); }
            else { pHand.push(...pile); pile = []; msg = t(`Caught! Bot saw through your bluff. You took the pile.`, `被抓包！机器人拆穿了你的虚张声势。`); sfx(ctx, 'error'); }
          } else {
            msg = t(`Bot believed you!`, `机器人选择相信！`);
          }
          rankIdx++;
          if (!checkWin()) { turn = 'bot'; clean.setTimeout(botPlay, 650); }
          render();
        };
        const passBtn = areaEl.querySelector('#bdPass');
        if (passBtn) passBtn.onclick = () => { rankIdx++; if (!checkWin()) { turn = 'player'; msg = t('Your turn! Select 1–3 cards.', '轮到你了！选择 1–3 张。'); } render(); };
        const callBtn = areaEl.querySelector('#bdCall');
        if (callBtn) callBtn.onclick = () => {
          const honest = lastPlay.cards.every((c) => c.rank === lastPlay.claim);
          if (honest) {
            pHand.push(...pile); pile = []; sfx(ctx, 'error');
            msg = t(`Bot was honest (${lastPlay.cards.map((c) => c.rank).join(', ')})! You take the pile.`, `机器人没撒谎（${lastPlay.cards.map((c) => c.rank).join(', ')}）！你收走牌堆。`);
          } else {
            bHand.push(...pile); pile = []; sfx(ctx, 'win'); award(ctx, 0, 2);
            msg = t(`Bluff caught (${lastPlay.cards.map((c) => c.rank).join(', ')})! Bot takes the pile. +2 pts`, `拆穿成功（${lastPlay.cards.map((c) => c.rank).join(', ')}）！机器人收走牌堆。+2 分`);
          }
          rankIdx++;
          if (!checkWin()) turn = 'player';
          render();
        };
      }
      init();
      return () => clean.dispose();
    }

    // -----------------------------------------------------------------------
    // 9. climb_rank — Shedding Rank Duel vs Bot (3 low -> 2 high)
    // -----------------------------------------------------------------------
    if (v === 'climb_rank') {
      const order = ['3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A', '2'];
      const power = (r) => order.indexOf(r);
      const live = liveOf(ctx);
      const isLiveHost = liveRole(ctx) === 'host' && !!live;
      let pHand = [], bHand = [], tableCard = null, turn = 'player', msg = '', winner = null;
      function pushCrSync() {
        if (!isLiveHost) return;
        const pub = { tableCard, pCount: pHand.length, bCount: bHand.length, turn, winner, msg };
        const priv = {};
        const lps = livePlayersList(ctx).filter((p) => p && p.id && p.role !== 'tv' && p.role !== 'audience');
        if (lps[0]) priv[lps[0].id] = { hand: pHand };
        if (lps[1]) priv[lps[1].id] = { hand: bHand };
        try { live.broadcastStage(game.slug || 'climb-rank', pub, priv); } catch (_) {}
      }
      if (isLiveHost) {
        clean.onLive('controller_input', (m) => {
          if (!m || m.gameId !== (game.slug || 'climb-rank')) return;
          if (m.action === 'card_pass') { const b = areaEl.querySelector('#crPass'); if (b && b.onclick) b.onclick(); pushCrSync(); }
          else if (m.action === 'card_play' && m.payload && typeof m.payload.idx === 'number') { const b = areaEl.querySelector(`[data-ci="${m.payload.idx}"]`); if (b && b.onclick) b.onclick(); pushCrSync(); }
        });
      }
      function init() {
        const d = standardDeck(ctx.shuffle);
        pHand = d.slice(0, 10).sort((a, b) => power(a.rank) - power(b.rank));
        bHand = d.slice(10, 20).sort((a, b) => power(a.rank) - power(b.rank));
        tableCard = null; turn = 'player'; winner = null;
        msg = t('Play any card higher than the table card! (3 low → 2 high)', '打出比桌面更大的牌（3 最小 → 2 最大）！');
        render(); pushCrSync();
      }
      function botGo() {
        if (winner) return;
        const idx = bHand.findIndex((c) => !tableCard || power(c.rank) > power(tableCard.rank));
        if (idx >= 0) {
          tableCard = bHand.splice(idx, 1)[0];
          msg = t(`Bot beat it with ${tableCard.rank}. Your turn!`, `机器人打出 ${tableCard.rank} 压制！轮到你。`);
          sfx(ctx, 'flip');
          if (!bHand.length) { winner = 'bot'; msg = t('Bot cleared its hand first!', '机器人先出完了！'); }
        } else {
          tableCard = null;
          msg = t('Bot passed — fresh lead for you!', '机器人过牌 — 你获得新领先权！');
        }
        turn = 'player';
        render();
      }
      function render() {
        const mainHtml = `
          <div style="border-radius:26px;padding:24px 20px;background:radial-gradient(ellipse at 50% 35%,rgba(28,108,82,0.92),rgba(11,48,36,0.98) 72%,#08231B 100%);border:2px solid rgba(244,195,92,0.36);box-shadow:inset 0 2px 26px rgba(0,0,0,0.45),0 22px 48px -18px rgba(0,0,0,0.65);width:100%;text-align:center;">
            <div class="cl-status-banner" style="margin-bottom:16px;background:rgba(8,28,22,0.58);border-color:rgba(244,195,92,0.24);color:#FAF5EC;">${esc(msg)}</div>
            <div style="display:flex;justify-content:center;align-items:center;min-height:132px;margin:10px 0 18px;">
              ${tableCard ? playingCardHtml(tableCard, { w: 90, h: 128, disabled: true }) : `<div style="padding:20px 28px;border-radius:16px;border:1.5px dashed rgba(244,195,92,0.42);background:rgba(6,24,18,0.42);color:#FBE4A2;font-weight:700;">${t('Open Lead — play any card!', '空台面 — 任意出牌！')}</div>`}
            </div>
            <div class="cl-hand-fan" style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;padding:12px 6px 14px;">
              ${pHand.map((c, i) => {
                const ok = turn === 'player' && !winner && (!tableCard || power(c.rank) > power(tableCard.rank));
                return playingCardHtml(c, { w: 72, h: 104, playable: ok, disabled: !ok, attr: `data-ci="${i}"` });
              }).join('')}
            </div>
            <div style="display:flex;justify-content:center;">
              <button class="cl-btn" id="crPass" style="background:rgba(255,255,255,0.1);color:#FAF5EC;border:1px solid rgba(255,255,255,0.24);min-width:130px;"${!tableCard || turn !== 'player' || winner ? ' disabled' : ''}>${t('Pass Turn', '过牌')}</button>
            </div>
          </div>
        `;
        const railHtml = `
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Hand Counts', '手牌数')}</div>
            <div class="cl-tower-score">
              <div class="cl-tower-box${turn === 'player' && !winner ? ' is-turn' : ''}" style="background:rgba(244,195,92,0.14);color:#F8D67D;border-color:rgba(244,195,92,0.42);"><div style="font-size:10.5px;font-weight:800;text-transform:uppercase;">${t('You', '你')}</div><div class="cl-tower-num">${pHand.length}</div></div>
              <div class="cl-tower-box${turn === 'bot' && !winner ? ' is-turn' : ''}" style="background:rgba(255,255,255,0.06);color:#FAF5EC;border-color:rgba(255,255,255,0.18);"><div style="font-size:10.5px;font-weight:800;text-transform:uppercase;">${t('Bot', '机器人')}</div><div class="cl-tower-num">${bHand.length}</div></div>
            </div>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Rank Order', '大小顺序')}</div>
            <div style="font-size:12.5px;line-height:1.5;opacity:.78;">${t('3 is lowest, 2 is highest. Empty your hand before the bot does!', '3 最小、2 最大。比机器人先出完手牌即获胜！')}</div>
          </div>
          <div class="cl-rail-block">
            <button class="cl-btn cl-btn-accent" id="crNew" style="width:100%;justify-content:center;">${ico(ctx, 'refresh')} ${t('New Deal', '重发')}</button>
          </div>
        `;
        areaEl.innerHTML = arenaHtml(mainHtml, railHtml, ctx, game);
        areaEl.querySelector('#crNew').onclick = init;
        areaEl.querySelector('#crPass').onclick = () => { tableCard = null; turn = 'bot'; sfx(ctx, 'tap'); render(); clean.setTimeout(botGo, 500); };
        areaEl.querySelectorAll('[data-ci]').forEach((b) => {
          b.onclick = () => {
            const idx = Number(b.dataset.ci);
            const c = pHand[idx];
            if (!c || turn !== 'player' || winner || (tableCard && power(c.rank) <= power(tableCard.rank))) return;
            pHand.splice(idx, 1);
            tableCard = c;
            sfx(ctx, 'tap');
            if (!pHand.length) {
              winner = 'player'; award(ctx, 0, 5); burst(ctx, areaEl); sfx(ctx, 'win');
              msg = t('You emptied your hand! Champion! +5 pts', '你出完手牌了！获胜！+5 分');
              render(); return;
            }
            turn = 'bot';
            render();
            clean.setTimeout(botGo, 550);
          };
        });
      }
      init();
      return () => clean.dispose();
    }

    // -----------------------------------------------------------------------
    // 10. flip_no_dup — Lucky Seven (push-luck duplicate avoider)
    // -----------------------------------------------------------------------
    let deck = [], drawn = [], busted = false, banked = 0, best = 0, msg = '';
    function build() {
      const d = [];
      for (let v = 1; v <= 12; v++) for (let k = 0; k < Math.min(v, 4); k++) d.push(v);
      return ctx.shuffle(d);
    }
    function newRound() {
      deck = build(); drawn = []; busted = false;
      msg = t('Flip numbered cards without hitting a duplicate! Reach 7 for +20 bonus.', '连续翻牌避免重复数字！集满 7 张额外 +20 分。');
      render();
    }
    function render() {
      const pot = drawn.reduce((a, b) => a + b, 0);
      const mainHtml = `
        <div style="border-radius:26px;padding:24px 20px;background:radial-gradient(ellipse at 50% 35%,rgba(28,108,82,0.92),rgba(11,48,36,0.98) 72%,#08231B 100%);border:2px solid rgba(244,195,92,0.36);box-shadow:inset 0 2px 26px rgba(0,0,0,0.45),0 22px 48px -18px rgba(0,0,0,0.65);width:100%;text-align:center;">
          <div class="cl-status-banner" style="margin-bottom:18px;background:rgba(8,28,22,0.58);border-color:rgba(244,195,92,0.24);color:#FAF5EC;">${esc(msg)}</div>
          <div style="min-height:132px;display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:12px;padding:18px;border-radius:18px;background:rgba(6,24,18,0.52);border:1.5px dashed rgba(244,195,92,0.32);margin-bottom:20px;">
            ${drawn.length ? drawn.map((n, i) => `<div style="flex:0 0 auto;width:72px;height:104px;border-radius:14px;border:2px solid ${busted && i === drawn.length - 1 ? '#FCA5A5' : 'rgba(244,195,92,0.55)'};background:${busted && i === drawn.length - 1 ? '#FEE2E2' : 'linear-gradient(165deg,#FFFDF9,#EFE6D4)'};color:${busted && i === drawn.length - 1 ? '#991B1B' : '#181123'};font-family:var(--font-display,Georgia,serif);font-size:32px;font-weight:800;display:flex;align-items:center;justify-content:center;box-shadow:0 12px 22px -6px rgba(0,0,0,0.48);">${n}</div>`).join('') : `<span style="color:rgba(250,245,236,0.72);font-size:14px;">${t('Tap Flip Card to draw!', '点击「翻一张牌」开始！')}</span>`}
          </div>
          <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
            <button class="cl-btn cl-btn-lg cl-btn-primary" id="fnFlip"${busted || drawn.length >= 7 ? ' disabled' : ''}>${t('Flip Card', '翻一张牌')}</button>
            <button class="cl-btn cl-btn-lg cl-btn-accent" id="fnBank"${!drawn.length || busted ? ' disabled' : ''}>${t(`Stop & Bank (+${pot})`, `见好就收 (+${pot})`)}</button>
            <button class="cl-btn cl-btn-lg" id="fnNew" style="background:rgba(255,255,255,0.1);color:#FAF5EC;border:1px solid rgba(255,255,255,0.24);">${t('New Round', '新回合')}</button>
          </div>
        </div>
      `;
      const railHtml = `
        <div class="cl-rail-block">
          <div class="cl-rail-title">${t('Lucky Seven Tally', '幸运七战绩')}</div>
          <div class="cl-tower-score">
            <div class="cl-tower-box" style="background:rgba(244,195,92,0.16);color:#F8D67D;border-color:rgba(244,195,92,0.42);"><div style="font-size:10.5px;font-weight:800;text-transform:uppercase;">${t('Banked', '累计')}</div><div class="cl-tower-num">${banked}</div></div>
            <div class="cl-tower-box" style="background:rgba(255,255,255,0.06);color:#FAF5EC;border-color:rgba(255,255,255,0.18);"><div style="font-size:10.5px;font-weight:800;text-transform:uppercase;">${t('Best', '单轮最高')}</div><div class="cl-tower-num">${best}</div></div>
          </div>
        </div>
        <div class="cl-rail-block">
          <div class="cl-rail-title">${t('Run Progress', '当前连抽')}</div>
          <div class="cl-stopwatch-big" style="font-size:44px;color:${busted ? '#FCA5A5' : '#F8D67D'};">${drawn.length}<span style="font-size:22px;opacity:.45;">/7</span></div>
        </div>
        <div class="cl-rail-block">
          <div class="cl-rail-title">${t('Risk Rule', '规则')}</div>
          <div style="font-size:12.5px;line-height:1.5;opacity:.78;">${t('Higher numbers appear more often. Draw 7 unique cards for a +20 bonus!', '数字越大牌越多。集齐 7 张不重复数字奖励 +20 分！')}</div>
        </div>
      `;
      areaEl.innerHTML = arenaHtml(mainHtml, railHtml, ctx, game);
      areaEl.querySelector('#fnFlip').onclick = () => {
        const card = deck.pop() || (1 + randInt(12));
        if (drawn.includes(card)) {
          drawn.push(card);
          busted = true;
          sfx(ctx, 'buzz');
          msg = t(`Duplicate ${card}! Busted — 0 banked this round.`, `翻到重复数字 ${card}！爆牌，本轮归零。`);
        } else {
          drawn.push(card);
          sfx(ctx, 'flip');
          if (drawn.length === 7) {
            const gain = drawn.reduce((a, b) => a + b, 0) + 20;
            banked += gain; best = Math.max(best, gain);
            award(ctx, 0, 5); burst(ctx, areaEl); sfx(ctx, 'win');
            msg = t(`LUCKY 7! +${gain} points banked!`, `幸运 7 连抽！落袋 +${gain} 分！`);
            busted = true;
          }
        }
        render();
      };
      areaEl.querySelector('#fnBank').onclick = () => {
        const gain = drawn.reduce((a, b) => a + b, 0);
        banked += gain; best = Math.max(best, gain);
        award(ctx, 0, Math.max(1, Math.round(gain / 15)));
        sfx(ctx, 'win');
        msg = t(`Banked +${gain} safely! Start a new round.`, `稳健落袋 +${gain} 分！开启下一回合吧。`);
        newRound();
      };
      areaEl.querySelector('#fnNew').onclick = newRound;
    }
    newRound();
    return () => clean.dispose();
  };

  // =========================================================================
  // E08 — TABLETOP STRATEGY BOARDS (8 variants, 2P Pass & Play + Bot toggle)
  // =========================================================================

  window.CL_ENGINES['E08'] = function (areaEl, game, ctx) {
    const clean = createCleanup();
    const v = (game.engineConfig && game.engineConfig.variant) || 'connect_four';
    const t = ctx.t;
    const esc = ctx.esc;

    function tokenChip(hex, label, active) {
      return `<span class="cl-pill" style="display:inline-flex;align-items:center;gap:6px;padding:4px 10px;font-size:12px;font-weight:800;${active ? 'background:#FEF3C7;color:#0F172A;border:1.5px solid #F59E0B;box-shadow:0 0 0 3px rgba(245,158,11,.22);' : 'background:var(--cl-card);color:var(--cl-muted);border:1px solid var(--cl-border);opacity:.88;'}"><span style="width:12px;height:12px;border-radius:50%;background:${hex};border:1.5px solid rgba(15,23,42,.55);display:inline-block;"></span>${label}</span>`;
    }

    function rematchCta(btnId) {
      return `<button type="button" class="cl-btn cl-btn-sm cl-btn-primary" id="${btnId}" style="margin-left:8px;">${ico(ctx, 'refresh')} ${t('Rematch', '再来一局')}</button>`;
    }

    // -----------------------------------------------------------------------
    // 1. connect_four — 7×6 Heirloom Cabinet + Ghost Preview + 4-Ply Minimax
    // -----------------------------------------------------------------------
    if (v === 'connect_four') {
      const ROWS = 6, COLS = 7;
      const incomingAsync = ctx.activeAsync && (ctx.activeAsync.slug === game.slug || ctx.activeAsync.slug === 'four-drop') && ctx.activeAsync.boardState ? ctx.activeAsync : null;
      let asyncUsed = false;
      let aiSkill = hr(ctx, 'aiSkill', 'tactical') === 'easy' ? 'easy' : 'tactical';
      const hrMode = hr(ctx, 'mode', null);
      let vsBot = incomingAsync ? false : (hrMode !== null ? hrMode !== 'pvp' : ctx.botMode !== false);
      let board, turn, winner, winLine, lastDrop = null, botThinking = false, moves = [], hoverCol = -1, fromAsync = null;

      const live = liveOf(ctx);
      const roleMode = liveRole(ctx);
      const isLiveHost = roleMode === 'host' && !!live;
      const isLiveRemote = (roleMode === 'controller' || roleMode === 'audience' || roleMode === 'tv') && !!live;
      const myId = liveMyId(ctx);
      let c4Seq = 0, p2Id = null;
      function pushC4Sync() {
        if (!isLiveHost) return;
        const seats = livePlayersList(ctx).filter((p) => p && p.id && p.id !== myId && p.role !== 'tv' && p.role !== 'audience');
        if (!p2Id && seats.length) p2Id = seats[0].id;
        try { live.broadcastStage(game.slug || 'four-drop', { board, turn, winner, winLine, lastDrop, moves: moves.slice(0, 6), p1Id: myId, p2Id }); } catch (_) {}
      }
      if (isLiveRemote) {
        const c = live.getLastStageSync && live.getLastStageSync(game.slug || 'four-drop');
        if (c && c.state && Array.isArray(c.state.board)) { board = c.state.board; turn = c.state.turn; winner = c.state.winner; winLine = c.state.winLine || []; lastDrop = c.state.lastDrop || null; moves = c.state.moves || []; p2Id = c.state.p2Id || null; vsBot = false; }
        clean.onLive('stage_sync', (m) => {
          if (!m || m.gameId !== (game.slug || 'four-drop') || !m.state || (typeof m.seq === 'number' && m.seq < c4Seq)) return;
          c4Seq = m.seq || c4Seq;
          board = m.state.board; turn = m.state.turn; winner = m.state.winner; winLine = m.state.winLine || []; lastDrop = m.state.lastDrop || null; moves = m.state.moves || []; p2Id = m.state.p2Id || null; vsBot = false;
          render();
        });
      }
      if (isLiveHost) {
        vsBot = false;
        clean.onLive('controller_input', (m) => {
          if (!m || m.gameId !== (game.slug || 'four-drop') || m.action !== 'board_move') return;
          if (turn === 2 && m.payload && typeof m.payload.col === 'number') { drop(m.payload.col); pushC4Sync(); }
        });
      }

      function init() {
        if (!asyncUsed && incomingAsync && Array.isArray(incomingAsync.boardState.board) && incomingAsync.boardState.board.length === ROWS) {
          asyncUsed = true;
          const bs = incomingAsync.boardState;
          board = bs.board.map((r) => r.slice());
          turn = Number(bs.turn) === 2 ? 2 : 1;
          winner = 0; winLine = []; botThinking = false; hoverCol = -1;
          lastDrop = (bs.lastRow != null && bs.lastCol != null) ? [Number(bs.lastRow), Number(bs.lastCol)] : null;
          moves = Array.from({ length: Number(bs.moveCount || 0) }, (_, i) => ({ who: i % 2 === 0 ? 1 : 2, label: `#${i + 1}` }));
          fromAsync = incomingAsync;
          render(); pushC4Sync();
          return;
        }
        board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
        turn = 1; winner = 0; winLine = []; lastDrop = null; botThinking = false; moves = []; hoverCol = -1; fromAsync = null;
        render(); pushC4Sync();
      }
      function checkWinOn(b, p) {
        const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
        for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
          if (b[r][c] !== p) continue;
          for (const [dr, dc] of dirs) {
            const line = [[r, c]];
            for (let k = 1; k < 4; k++) {
              const nr = r + dr * k, nc = c + dc * k;
              if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && b[nr][nc] === p) line.push([nr, nc]);
            }
            if (line.length === 4) return line;
          }
        }
        return null;
      }
      function dropRowFor(b, col) {
        for (let r = ROWS - 1; r >= 0; r--) if (b[r][col] === 0) return r;
        return -1;
      }
      function evalWindow(win, p) {
        const opp = p === 2 ? 1 : 2;
        let pc = 0, oc = 0, ec = 0;
        for (let i = 0; i < 4; i++) {
          if (win[i] === p) pc++;
          else if (win[i] === opp) oc++;
          else ec++;
        }
        if (pc === 4) return 10000;
        if (pc === 3 && ec === 1) return 22;
        if (pc === 2 && ec === 2) return 5;
        if (oc === 3 && ec === 1) return -28;
        if (oc === 4) return -10000;
        return 0;
      }
      function scoreBoard(b, p) {
        let s = 0;
        // Center column preference
        for (let r = 0; r < ROWS; r++) {
          if (b[r][3] === p) s += 6;
          else if (b[r][3] !== 0) s -= 4;
        }
        // Horizontal
        for (let r = 0; r < ROWS; r++) for (let c = 0; c <= COLS - 4; c++) s += evalWindow([b[r][c], b[r][c + 1], b[r][c + 2], b[r][c + 3]], p);
        // Vertical
        for (let c = 0; c < COLS; c++) for (let r = 0; r <= ROWS - 4; r++) s += evalWindow([b[r][c], b[r + 1][c], b[r + 2][c], b[r + 3][c]], p);
        // Diagonals
        for (let r = 0; r <= ROWS - 4; r++) for (let c = 0; c <= COLS - 4; c++) {
          s += evalWindow([b[r][c], b[r + 1][c + 1], b[r + 2][c + 2], b[r + 3][c + 3]], p);
          s += evalWindow([b[r + 3][c], b[r + 2][c + 1], b[r + 1][c + 2], b[r][c + 3]], p);
        }
        return s;
      }
      function minimax(b, depth, alpha, beta, maximizing) {
        if (checkWinOn(b, 2)) return { score: 100000 + depth };
        if (checkWinOn(b, 1)) return { score: -100000 - depth };
        const legal = [3, 2, 4, 1, 5, 0, 6].filter((c) => b[0][c] === 0);
        if (depth === 0 || !legal.length) return { score: scoreBoard(b, 2) };
        let bestCol = legal[0];
        if (maximizing) {
          let value = -Infinity;
          for (const c of legal) {
            const r = dropRowFor(b, c);
            b[r][c] = 2;
            const sc = minimax(b, depth - 1, alpha, beta, false).score;
            b[r][c] = 0;
            if (sc > value) { value = sc; bestCol = c; }
            alpha = Math.max(alpha, value);
            if (alpha >= beta) break;
          }
          return { score: value, col: bestCol };
        } else {
          let value = Infinity;
          for (const c of legal) {
            const r = dropRowFor(b, c);
            b[r][c] = 1;
            const sc = minimax(b, depth - 1, alpha, beta, true).score;
            b[r][c] = 0;
            if (sc < value) { value = sc; bestCol = c; }
            beta = Math.min(beta, value);
            if (alpha >= beta) break;
          }
          return { score: value, col: bestCol };
        }
      }
      function drop(col) {
        if (winner) return false;
        const row = dropRowFor(board, col);
        if (row < 0) return false;
        board[row][col] = turn;
        lastDrop = [row, col];
        moves.unshift({ who: turn, label: `Col ${col + 1} · Row ${ROWS - row}` });
        botThinking = false;
        sfx(ctx, 'woodDrop', 'press');
        haptic(ctx, 16);
        const wl = checkWinOn(board, turn);
        if (wl) {
          winner = turn; winLine = wl;
          sfx(ctx, 'crowdCheer', 'win'); award(ctx, winner === 1 ? 0 : 1, 4); burst(ctx, areaEl);
          atmoBurst(ctx, areaEl.querySelector('.cl-c4-cabinet') || areaEl, 'gold');
          finishRound(ctx, { winner });
          recMatch(ctx, game, { won: winner === 1, score: winner === 1 ? 4 : 0 });
          const ps = playersOf(ctx);
          const winName = winner === 1 ? (ps[0] || t('Player 1', '玩家 1')) : (vsBot ? t('Otto (Bot)', '机器人') : (ps[1] || t('Player 2', '玩家 2')));
          clean.setTimeout(() => victory(ctx, {
            gameName: game.name,
            headline: t('{winner} Connected Four!', '{winner} 四子连线获胜！').replace('{winner}', winName),
            statLabel: t('Moves Played', '总落子数'),
            statValue: String(moves.length),
            awardTitle: aiSkill === 'tactical' && winner === 1 && vsBot ? t('Grandmaster Tactician', '木棋大师') : t('Four-Drop Victor', '连珠赢家'),
          }), 750);
        } else if (board[0].every((x) => x !== 0)) {
          winner = 3;
        } else {
          turn = turn === 1 ? 2 : 1;
        }
        if (!winner && vsBot && turn === 2) botThinking = true;
        pushC4Sync();
        render();
        if (!winner && vsBot && turn === 2) clean.setTimeout(botMove, 360);
        return true;
      }
      function botMove() {
        if (winner) return;
        const legal = [3, 2, 4, 1, 5, 0, 6].filter((c) => board[0][c] === 0);
        if (!legal.length) return;
        // Immediate win / block first
        for (const who of [2, 1]) {
          for (const c of legal) {
            const r = dropRowFor(board, c);
            board[r][c] = who;
            const win = checkWinOn(board, who);
            board[r][c] = 0;
            if (win) { drop(c); return; }
          }
        }
        if (aiSkill === 'easy') {
          drop(Math.random() < 0.55 ? legal[0] : ctx.pick(legal));
          return;
        }
        const clone = board.map((row) => row.slice());
        const pickRes = minimax(clone, 4, -Infinity, Infinity, true);
        drop(pickRes && pickRes.col !== undefined ? pickRes.col : legal[0]);
      }
      function winBeamSvg() {
        if (!winLine || winLine.length < 4) return '';
        const [r0, c0] = winLine[0];
        const [r1, c1] = winLine[winLine.length - 1];
        const x0 = ((c0 + 0.5) / COLS) * 100;
        const y0 = ((r0 + 0.5) / ROWS) * 100;
        const x1 = ((c1 + 0.5) / COLS) * 100;
        const y1 = ((r1 + 0.5) / ROWS) * 100;
        return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:4;">
          <line class="cl-win-beam" x1="${x0.toFixed(2)}" y1="${y0.toFixed(2)}" x2="${x1.toFixed(2)}" y2="${y1.toFixed(2)}"/>
        </svg>`;
      }
      function render() {
        const ps = playersOf(ctx);
        const p1Name = ps[0] || t('Player 1', '玩家 1');
        const p2Name = vsBot ? t('Otto (Bot)', '机器人') : (ps[1] || t('Player 2', '玩家 2'));
        const winName = winner === 1 ? p1Name : winner === 2 ? p2Name : '';
        const status = winner === 3
          ? t('Draw game!', '平局！')
          : winner ? vCopy(ctx, 'announcer.E08.victory', 'Match Point — {winner} Takes the Table.', '赛点 — {winner} 赢得本局。', { winner: winName })
            : (botThinking ? t('Bot calculating...', '机器人推演中...') : t(`${turn === 1 ? p1Name : p2Name} to drop`, `轮到 ${turn === 1 ? p1Name : p2Name} 落子`));
        const isWinCell = (r, c) => winLine.some(([wr, wc]) => wr === r && wc === c);
        const ghostBg = turn === 1
          ? 'radial-gradient(circle at 32% 28%, #FF9B85 0%, #D93E2B 58%, #7F1D1D 100%)'
          : 'radial-gradient(circle at 32% 28%, #FEF08A 0%, #D49A28 58%, #854D0E 100%)';
        const mainHtml = `
          ${fromAsync ? asyncBannerHtml(fromAsync, `${fromAsync.sender || 'Friend'} dropped a disc — your turn!`, `${fromAsync.sender || '好友'} 已落子 — 轮到你接力！`, ctx) : ''}
          ${winner ? `<div class="cl-status-banner" style="max-width:540px;margin:0 auto 10px;background:#FEF3C7;color:#0F172A;font-weight:900;">${ico(ctx, 'trophy')} ${esc(status)}${rematchCta('c4Rematch')}</div>` : `<div class="cl-status-banner" style="max-width:540px;margin:0 auto 10px;">${esc(status)}</div>`}
          <div style="max-width:560px;width:100%;margin:0 auto;">
            <div id="c4GhostRow" style="padding:0 16px;display:grid;grid-template-columns:repeat(7,1fr);gap:9px;height:56px;margin-bottom:4px;align-items:center;" aria-hidden="true">
              ${Array.from({ length: COLS }, (_, c) => {
                const show = !winner && !(vsBot && turn === 2) && board[0][c] === 0 && hoverCol === c;
                return `<div data-ghost-col="${c}" style="display:flex;justify-content:center;align-items:center;height:100%;">
                  <span class="cl-ghost-preview" style="width:74%;aspect-ratio:1/1;border-radius:50%;background:${ghostBg};box-shadow:0 4px 12px rgba(244,195,92,.42);opacity:${show ? 0.48 : 0};transition:opacity .12s ease;"></span>
                </div>`;
              }).join('')}
            </div>
            <div class="cl-c4-cabinet" style="width:100%;overflow:hidden;">
              <div class="cl-c4-grid" style="position:relative;display:grid;grid-template-columns:repeat(7,1fr);gap:9px;padding:10px;border-radius:16px;background:radial-gradient(ellipse at 50% 35%,#1B4A41 0%,#0E2B26 75%);box-shadow:inset 0 4px 18px rgba(0,0,0,.55);">
                ${winBeamSvg()}
                ${board.flatMap((row, r) => row.map((cell, c) => {
                  const bg = cell === 1
                    ? 'radial-gradient(circle at 32% 28%, #FFA28C 0%, #D93E2B 54%, #7F1D1D 100%)'
                    : cell === 2
                      ? 'radial-gradient(circle at 32% 28%, #FEF08A 0%, #D49A28 54%, #854D0E 100%)'
                      : 'radial-gradient(circle at 50% 62%, #150E1D 0%, #09060E 100%)';
                  const isNew = lastDrop && lastDrop[0] === r && lastDrop[1] === c && cell > 0;
                  const dropDur = isNew ? (0.22 + r * 0.055).toFixed(2) : '0';
                  const isColGlow = hoverCol === c && !winner && !(vsBot && turn === 2);
                  const ring = isWinCell(r, c)
                    ? 'box-shadow:0 0 0 3px #FFFDF7, 0 0 22px 4px rgba(244,195,92,.9), inset 0 0 0 4px rgba(255,255,255,.32);'
                    : (cell ? 'box-shadow:inset 0 2px 4px rgba(255,255,255,.4), inset 0 0 0 4px rgba(0,0,0,.18), 0 4px 10px rgba(0,0,0,.5);' : (isColGlow ? 'box-shadow:inset 0 5px 10px rgba(0,0,0,.65), 0 0 0 1.5px rgba(244,195,92,.48);' : 'box-shadow:inset 0 6px 12px rgba(0,0,0,.72);'));
                  return `<button type="button" class="cl-c4-slot${isNew ? ' cl-disc-drop' : ''}" data-col="${c}" aria-label="Column ${c + 1}" style="aspect-ratio:1/1;border-radius:50%;border:1.5px solid ${cell ? 'rgba(255,248,225,.38)' : 'rgba(200,155,66,.26)'};background:${bg};cursor:pointer;${ring}${isNew ? `animation-duration:${dropDur}s;` : ''}transition:transform .14s ease,box-shadow .14s ease;"></button>`;
                })).join('')}
              </div>
            </div>
            <div class="cl-c4-foot" aria-hidden="true"></div>
          </div>
        `;
        const railHtml = `
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Championship Pedestals', '对阵席位')}</div>
            <div style="display:grid;gap:8px;margin-bottom:12px;">
              <div class="cl-pedestal${!winner && turn === 1 ? ' is-active' : ''}">
                <div style="display:flex;align-items:center;gap:8px;">${avatarBadge(ctx, p1Name, 0, 34)}<div><div style="font-weight:800;font-size:14px;">${esc(p1Name)}</div><div style="font-size:11px;opacity:.7;">${t('Coral Discs', '珊瑚红子')}</div></div></div>
                <span style="width:18px;height:18px;border-radius:50%;background:#EF4444;border:2px solid #FFFDF9;"></span>
              </div>
              <div class="cl-pedestal${!winner && turn === 2 ? ' is-active' : ''}">
                <div style="display:flex;align-items:center;gap:8px;">${avatarBadge(ctx, p2Name, 1, 34)}<div><div style="font-weight:800;font-size:14px;">${esc(p2Name)}</div><div style="font-size:11px;opacity:.7;">${t('Gold Discs', '暖金子')} · ${aiSkill === 'tactical' && vsBot ? '4-ply AI' : (vsBot ? 'Easy' : '2P')}</div></div></div>
                <span style="width:18px;height:18px;border-radius:50%;background:#FBBF24;border:2px solid #FFFDF9;"></span>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:6px;">
              <button class="cl-chip${vsBot ? ' is-active' : ''}" id="c4Bot" style="justify-content:center;">${t('vs Bot', '对战机器人')}</button>
              <button class="cl-chip${!vsBot ? ' is-active' : ''}" id="c4Pvp" style="justify-content:center;">${t('2P Pass', '双人同屏')}</button>
            </div>
            ${vsBot ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;">
              <button class="cl-chip${aiSkill === 'easy' ? ' is-active' : ''}" id="c4Easy" style="justify-content:center;font-size:11.5px;">${t('Easy AI', '轻松')}</button>
              <button class="cl-chip${aiSkill === 'tactical' ? ' is-active' : ''}" id="c4Hard" style="justify-content:center;font-size:11.5px;">${t('Tactical AI', '战术')}</button>
            </div>` : ''}
            <button class="cl-btn cl-btn-sm cl-btn-accent cl-btn-3d" id="c4New" style="width:100%;justify-content:center;">${winner ? vCopy(ctx, 'announcer.E08.rematch', 'Run It Back', '再来一局') : t('Reset Board', '重开棋盘')}</button>
            ${typeof ctx.openAsyncPass === 'function' && moves.length > 0 && !winner ? `<button type="button" class="cl-btn cl-btn-sm cl-btn-gold" id="c4AsyncPass" style="width:100%;justify-content:center;margin-top:7px;">↗ ${t('Pass Turn Link', '发给好友接力')}</button>` : ''}
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Live Move Feed', '落子记录')} (${moves.length})</div>
            <div class="cl-feed-list">
              ${moves.length
                ? moves.slice(0, 8).map((m, idx) => `<div class="cl-feed-item"><span style="color:${m.who === 1 ? '#EF4444' : '#FBBF24'};font-weight:900;">● ${m.who === 1 ? esc(p1Name) : esc(p2Name)}</span><span>#${moves.length - idx} · ${esc(m.label)}</span></div>`).join('')
                : `<div style="opacity:.6;font-size:12px;">${t('Hover a column to preview your drop.', '悬停任意列预览落点。')}</div>`}
            </div>
          </div>
        `;
        areaEl.innerHTML = arenaHtml(mainHtml, railHtml, ctx, game);
        areaEl.querySelector('#c4Bot').onclick = () => { vsBot = true; init(); };
        areaEl.querySelector('#c4Pvp').onclick = () => { vsBot = false; init(); };
        const ce = areaEl.querySelector('#c4Easy'), ch = areaEl.querySelector('#c4Hard');
        if (ce) ce.onclick = () => { aiSkill = 'easy'; render(); };
        if (ch) ch.onclick = () => { aiSkill = 'tactical'; render(); };
        areaEl.querySelector('#c4New').onclick = init;
        const c4Pass = areaEl.querySelector('#c4AsyncPass');
        if (c4Pass && typeof ctx.openAsyncPass === 'function') {
          c4Pass.onclick = () => {
            ctx.openAsyncPass({
              slug: game.slug || 'four-drop',
              turn: moves.length,
              sender: turn === 2 ? p1Name : p2Name,
              boardState: {
                board,
                turn,
                moveCount: moves.length,
                lastCol: lastDrop ? lastDrop[1] : null,
                lastRow: lastDrop ? lastDrop[0] : null,
              },
              summaryEn: `Move #${moves.length} — drop the next disc!`,
              summaryZh: `第 ${moves.length} 手 — 轮到你落子！`,
            });
          };
        }
        const c4Rm = areaEl.querySelector('#c4Rematch'); if (c4Rm) c4Rm.onclick = init;
        areaEl.querySelectorAll('.cl-c4-slot').forEach((s) => {
          const c = Number(s.dataset.col);
          s.onmouseenter = () => {
            if (winner || (vsBot && turn === 2)) return;
            hoverCol = c;
            areaEl.querySelectorAll('[data-ghost-col]').forEach((gc) => {
              const colIdx = Number(gc.dataset.ghostCol);
              const sp = gc.querySelector && gc.querySelector('.cl-ghost-preview');
              if (sp && sp.style) sp.style.opacity = (colIdx === c && board[0][colIdx] === 0) ? '0.48' : '0';
            });
          };
          s.onclick = () => {
            if (isLiveRemote) {
              if (roleMode === 'controller' && turn === 2 && !winner) {
                live.sendControllerInput(game.slug || 'four-drop', 'board_move', { col: c });
                haptic(ctx, 16);
              }
              return;
            }
            if (!(vsBot && turn === 2)) drop(c);
          };
        });
      }
      if (isLiveRemote) {
        if (!board || !Array.isArray(board)) {
          board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
          turn = 1; winner = 0; winLine = []; lastDrop = null; moves = [];
        }
        render();
      } else {
        init();
      }
      return () => clean.dispose();
    }

    // -----------------------------------------------------------------------
    // 2. dots_boxes — Interactive SVG Edges + Box Capture + Extra Turn
    // -----------------------------------------------------------------------
    if (v === 'dots_boxes') {
      const N = 3; // 3x3 boxes (4x4 dots)
      let hEdges, vEdges, boxes, turn, vsBot = true, winner = 0;
      function init() {
        hEdges = Array.from({ length: N + 1 }, () => Array(N).fill(0));
        vEdges = Array.from({ length: N }, () => Array(N + 1).fill(0));
        boxes = Array.from({ length: N }, () => Array(N).fill(0));
        turn = 1; winner = 0;
        render();
      }
      function claimEdge(type, r, c) {
        if (winner) return;
        const arr = type === 'h' ? hEdges : vEdges;
        if (arr[r][c]) return;
        arr[r][c] = turn;
        let captured = 0;
        for (let br = 0; br < N; br++) for (let bc = 0; bc < N; bc++) {
          if (!boxes[br][bc] && hEdges[br][bc] && hEdges[br + 1][bc] && vEdges[br][bc] && vEdges[br][bc + 1]) {
            boxes[br][bc] = turn;
            captured++;
          }
        }
        if (captured) sfx(ctx, 'win'); else sfx(ctx, 'tap');
        const total = boxes.flat().filter(Boolean).length;
        if (total === N * N) {
          const s1 = boxes.flat().filter((x) => x === 1).length;
          const s2 = boxes.flat().filter((x) => x === 2).length;
          winner = s1 > s2 ? 1 : s2 > s1 ? 2 : 3;
          if (winner === 1) { award(ctx, 0, 4); burst(ctx, areaEl); }
          render(); return;
        }
        if (!captured) turn = turn === 1 ? 2 : 1;
        render();
        if (vsBot && turn === 2) clean.setTimeout(botEdge, 380);
      }
      function botEdge() {
        if (winner || turn !== 2) return;
        const edges = [];
        for (let r = 0; r <= N; r++) for (let c = 0; c < N; c++) if (!hEdges[r][c]) edges.push(['h', r, c]);
        for (let r = 0; r < N; r++) for (let c = 0; c <= N; c++) if (!vEdges[r][c]) edges.push(['v', r, c]);
        if (!edges.length) return;
        // Prefer completing a box
        for (const [tp, r, c] of edges) {
          const arr = tp === 'h' ? hEdges : vEdges;
          arr[r][c] = 2;
          let cap = false;
          for (let br = 0; br < N; br++) for (let bc = 0; bc < N; bc++) {
            if (!boxes[br][bc] && hEdges[br][bc] && hEdges[br + 1][bc] && vEdges[br][bc] && vEdges[br][bc + 1]) cap = true;
          }
          arr[r][c] = 0;
          if (cap) { claimEdge(tp, r, c); return; }
        }
        const pickE = ctx.pick(edges);
        claimEdge(pickE[0], pickE[1], pickE[2]);
      }
      function render() {
        const ps = playersOf(ctx);
        const p1Name = ps[0] || t('Player 1', '玩家 1');
        const p2Name = vsBot ? t('Otto (Bot)', '机器人') : (ps[1] || t('Player 2', '玩家 2'));
        const S = 84, P = 36, W = P * 2 + N * S;
        const s1 = boxes.flat().filter((x) => x === 1).length;
        const s2 = boxes.flat().filter((x) => x === 2).length;
        let svg = `<svg class="cl-dots-svg" viewBox="0 0 ${W} ${W}" style="width:100%;max-width:440px;display:block;margin:0 auto;user-select:none;">`;
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
          const b = boxes[r][c];
          if (b) {
            svg += `<rect x="${P + c * S + 6}" y="${P + r * S + 6}" width="${S - 12}" height="${S - 12}" rx="12" fill="${b === 1 ? 'rgba(217,62,43,.22)' : 'rgba(20,184,166,.22)'}" stroke="${b === 1 ? 'rgba(217,62,43,.45)' : 'rgba(20,184,166,.45)'}" stroke-width="1.5"/>`;
            svg += `<text x="${P + c * S + S / 2}" y="${P + r * S + S / 2 + 8}" text-anchor="middle" font-size="22" font-weight="900" fill="${b === 1 ? '#FCA5A5' : '#5EEAD4'}">${b === 1 ? 'P1' : 'P2'}</text>`;
          }
        }
        for (let r = 0; r <= N; r++) for (let c = 0; c < N; c++) {
          const val = hEdges[r][c];
          const x1 = P + c * S, x2 = P + (c + 1) * S, y = P + r * S;
          svg += `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${val === 1 ? '#F2644E' : val === 2 ? '#2DD4BF' : 'rgba(247,240,228,0.22)'}" stroke-width="${val ? 9 : 6}" stroke-linecap="round"/>`;
          if (!val) svg += `<line class="db-hit" data-t="h" data-r="${r}" data-c="${c}" x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="transparent" stroke-width="28" style="cursor:pointer;"/>`;
        }
        for (let r = 0; r < N; r++) for (let c = 0; c <= N; c++) {
          const val = vEdges[r][c];
          const x = P + c * S, y1 = P + r * S, y2 = P + (r + 1) * S;
          svg += `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="${val === 1 ? '#F2644E' : val === 2 ? '#2DD4BF' : 'rgba(247,240,228,0.22)'}" stroke-width="${val ? 9 : 6}" stroke-linecap="round"/>`;
          if (!val) svg += `<line class="db-hit" data-t="v" data-r="${r}" data-c="${c}" x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="transparent" stroke-width="28" style="cursor:pointer;"/>`;
        }
        for (let r = 0; r <= N; r++) for (let c = 0; c <= N; c++) {
          svg += `<circle cx="${P + c * S}" cy="${P + r * S}" r="8" fill="#F4C35C" stroke="#181123" stroke-width="2.5"/>`;
        }
        svg += '</svg>';
        const mainHtml = `
          <div class="cl-status-banner" style="max-width:480px;width:100%;margin:0 auto 14px;${winner ? 'background:#FEF3C7;color:#1E1B18;font-weight:900;' : ''}">${winner ? (winner === 3 ? t('Tie!', '平局！') : t(`Player ${winner} Wins!`, `玩家 ${winner} 获胜！`)) + rematchCta('dbRematch') : t(`${turn === 1 ? p1Name : p2Name}'s turn — closing a box grants an extra move!`, `${turn === 1 ? p1Name : p2Name} 回合 — 围成方格奖励再连一步！`)}</div>
          <div class="cl-board-frame" style="width:100%;max-width:480px;margin:0 auto;padding:16px;background:radial-gradient(circle at 50% 0%,rgba(244,195,92,.10),transparent 65%),#191326;border:2px solid rgba(244,195,92,.36);border-radius:26px;box-shadow:0 24px 48px -14px rgba(0,0,0,.64);">${svg}</div>
        `;
        const railHtml = `
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Championship Pedestals', '对阵席位')}</div>
            <div style="display:grid;gap:8px;margin-bottom:12px;">
              <div class="cl-pedestal${!winner && turn === 1 ? ' is-active' : ''}">
                <div style="display:flex;align-items:center;gap:8px;">${avatarBadge(ctx, p1Name, 0, 34)}<div><div style="font-weight:800;font-size:14px;">${esc(p1Name)}</div><div style="font-size:11px;color:#FCA5A5;">${t('Coral Lines', '珊瑚红线')}</div></div></div>
                <strong style="font-size:24px;font-variant-numeric:tabular-nums;">${s1}</strong>
              </div>
              <div class="cl-pedestal${!winner && turn === 2 ? ' is-active' : ''}">
                <div style="display:flex;align-items:center;gap:8px;">${avatarBadge(ctx, p2Name, 1, 34)}<div><div style="font-weight:800;font-size:14px;">${esc(p2Name)}</div><div style="font-size:11px;color:#5EEAD4;">${t('Teal Lines', '青岚蓝线')}</div></div></div>
                <strong style="font-size:24px;font-variant-numeric:tabular-nums;">${s2}</strong>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;">
              <button class="cl-chip${vsBot ? ' is-active' : ''}" id="dbBot" style="justify-content:center;">${t('vs Bot', '对战机器人')}</button>
              <button class="cl-chip${!vsBot ? ' is-active' : ''}" id="dbPvp" style="justify-content:center;">${t('2P Pass', '双人')}</button>
            </div>
            <button class="cl-btn cl-btn-sm cl-btn-primary" id="dbNew" style="width:100%;justify-content:center;">${winner ? t('Rematch', '再来一局') : t('Reset Board', '重开棋盘')}</button>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Boxes Left', '剩余方格')}</div>
            <div class="cl-stopwatch-big" style="font-size:40px;">${N * N - s1 - s2}</div>
          </div>
        `;
        areaEl.innerHTML = arenaHtml(mainHtml, railHtml, ctx, game);
        areaEl.querySelector('#dbBot').onclick = () => { vsBot = true; init(); };
        areaEl.querySelector('#dbPvp').onclick = () => { vsBot = false; init(); };
        areaEl.querySelector('#dbNew').onclick = init;
        const dbRm = areaEl.querySelector('#dbRematch'); if (dbRm) dbRm.onclick = init;
        areaEl.querySelectorAll('.db-hit').forEach((el) => {
          el.onclick = () => { if (!(vsBot && turn === 2)) claimEdge(el.dataset.t, Number(el.dataset.r), Number(el.dataset.c)); };
        });
      }
      init();
      return () => clean.dispose();
    }

    // -----------------------------------------------------------------------
    // 3. ultimate_ttt — 9×9 Meta Tic-Tac-Toe with active sub-board highlight
    // -----------------------------------------------------------------------
    if (v === 'ultimate_ttt') {
      const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
      let subs, winners, activeSub, turn, gameWinner, vsBot = true;
      function winOf(arr) {
        for (const [a, b, c] of LINES) if (arr[a] && arr[a] !== 'D' && arr[a] === arr[b] && arr[a] === arr[c]) return arr[a];
        return arr.every(Boolean) ? 'D' : '';
      }
      function init() {
        subs = Array.from({ length: 9 }, () => Array(9).fill(''));
        winners = Array(9).fill('');
        activeSub = -1; // any
        turn = 'X';
        gameWinner = '';
        render();
      }
      function play(si, ci) {
        if (gameWinner || winners[si] || subs[si][ci]) return;
        if (activeSub !== -1 && activeSub !== si) return;
        subs[si][ci] = turn;
        winners[si] = winOf(subs[si]);
        sfx(ctx, winners[si] === turn ? 'win' : 'tap');
        const gw = winOf(winners);
        if (gw) {
          gameWinner = gw;
          if (gw === 'X') { award(ctx, 0, 5); burst(ctx, areaEl); }
          sfx(ctx, 'win');
          render(); return;
        }
        activeSub = winners[ci] ? -1 : ci;
        turn = turn === 'X' ? 'O' : 'X';
        render();
        if (vsBot && turn === 'O') clean.setTimeout(botMove, 360);
      }
      function botMove() {
        if (gameWinner || turn !== 'O') return;
        const targets = activeSub !== -1 ? [activeSub] : [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((i) => !winners[i]);
        const moves = [];
        targets.forEach((si) => subs[si].forEach((val, ci) => { if (!val) moves.push([si, ci]); }));
        if (!moves.length) return;
        // Prefer winning a sub-board
        for (const [si, ci] of moves) {
          subs[si][ci] = 'O';
          const w = winOf(subs[si]);
          subs[si][ci] = '';
          if (w === 'O') { play(si, ci); return; }
        }
        const m = ctx.pick(moves);
        play(m[0], m[1]);
      }
      function render() {
        const ps = playersOf(ctx);
        const p1Name = ps[0] || t('Player X', '玩家 X');
        const p2Name = vsBot ? t('Otto (Bot)', '机器人') : (ps[1] || t('Player O', '玩家 O'));
        const wX = winners.filter((x) => x === 'X').length;
        const wO = winners.filter((x) => x === 'O').length;
        const mainHtml = `
          <div class="cl-status-banner" style="max-width:480px;width:100%;margin:0 auto 14px;${gameWinner ? 'background:#FEF3C7;color:#1E1B18;font-weight:900;' : ''}">${gameWinner ? (gameWinner === 'D' ? t('Draw!', '平局！') : t(`Winner: ${gameWinner}!`, `获胜：${gameWinner}！`)) + rematchCta('utRematch') : (activeSub !== -1 ? t(`${turn}'s turn — play in highlighted board #${activeSub + 1}`, `轮到 ${turn} — 请在高亮 #${activeSub + 1} 格落子`) : t(`${turn}'s turn — play on any open board`, `轮到 ${turn} — 任意开放格落子`))}</div>
          <div class="cl-ttt-mega" style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;width:100%;max-width:480px;margin:0 auto;padding:12px;background:#120D1F;border:2px solid rgba(244,195,92,.35);border-radius:22px;box-shadow:0 24px 48px -12px rgba(0,0,0,.64);">
            ${subs.map((sub, si) => {
              const w = winners[si];
              const act = !gameWinner && !w && (activeSub === -1 || activeSub === si);
              return `<div class="cl-ttt-sub${act ? ' is-active' : ''}" style="position:relative;display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:6px;border-radius:14px;background:${act ? 'rgba(244,195,92,.14)' : 'rgba(255,255,255,.04)'};border:2px solid ${act ? '#F4C35C' : 'rgba(247,240,228,.12)'};box-shadow:${act ? '0 0 18px rgba(244,195,92,.25)' : 'none'};">
                ${sub.map((val, ci) => `<button type="button" data-si="${si}" data-ci="${ci}" style="aspect-ratio:1/1;border:1px solid rgba(247,240,228,.12);border-radius:8px;background:${val ? 'rgba(255,255,255,.10)' : 'rgba(13,9,20,.65)'};font-family:var(--font-display,Georgia,serif);font-size:19px;font-weight:800;color:${val === 'X' ? '#FF7B6B' : '#5EEAD4'};cursor:${act && !val ? 'pointer' : 'default'};padding:0;">${val}</button>`).join('')}
                ${w && w !== 'D' ? `<div style="position:absolute;inset:0;background:${w === 'X' ? 'rgba(180,45,35,.86)' : 'rgba(15,118,110,.86)'};backdrop-filter:blur(2px);display:flex;align-items:center;justify-content:center;font-family:var(--font-display,Georgia,serif);font-size:52px;font-weight:800;color:#FFFDF7;border-radius:12px;pointer-events:none;box-shadow:inset 0 2px 0 rgba(255,255,255,.28);">${w}</div>` : ''}
              </div>`;
            }).join('')}
          </div>
        `;
        const railHtml = `
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Championship Pedestals', '对阵席位')}</div>
            <div style="display:grid;gap:8px;margin-bottom:12px;">
              <div class="cl-pedestal${!gameWinner && turn === 'X' ? ' is-active' : ''}">
                <div style="display:flex;align-items:center;gap:8px;">${avatarBadge(ctx, p1Name, 0, 34)}<div><div style="font-weight:800;font-size:14px;">${esc(p1Name)}</div><div style="font-size:11px;color:#FF7B6B;">X · ${wX} ${t('boards', '格')}</div></div></div>
                <strong style="font-size:20px;color:#FF7B6B;">X</strong>
              </div>
              <div class="cl-pedestal${!gameWinner && turn === 'O' ? ' is-active' : ''}">
                <div style="display:flex;align-items:center;gap:8px;">${avatarBadge(ctx, p2Name, 1, 34)}<div><div style="font-weight:800;font-size:14px;">${esc(p2Name)}</div><div style="font-size:11px;color:#5EEAD4;">O · ${wO} ${t('boards', '格')}</div></div></div>
                <strong style="font-size:20px;color:#5EEAD4;">O</strong>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;">
              <button class="cl-chip${vsBot ? ' is-active' : ''}" id="utBot" style="justify-content:center;">${t('vs Bot', '对战机器人')}</button>
              <button class="cl-chip${!vsBot ? ' is-active' : ''}" id="utPvp" style="justify-content:center;">${t('2P Pass', '双人')}</button>
            </div>
            <button class="cl-btn cl-btn-sm cl-btn-primary" id="utNew" style="width:100%;justify-content:center;">${gameWinner ? t('Rematch', '再来一局') : t('Reset Board', '重开棋盘')}</button>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Active Target', '目标小格')}</div>
            <div style="font-size:13.5px;opacity:.86;">${activeSub !== -1 ? t(`Play inside mini-board #${activeSub + 1}.`, `请在第 ${activeSub + 1} 号小格内落子。`) : t('Free choice — any open mini-board.', '自由选择任意未结束小格。')}</div>
          </div>
        `;
        areaEl.innerHTML = arenaHtml(mainHtml, railHtml, ctx, game);
        areaEl.querySelector('#utBot').onclick = () => { vsBot = true; init(); };
        areaEl.querySelector('#utPvp').onclick = () => { vsBot = false; init(); };
        areaEl.querySelector('#utNew').onclick = init;
        const utRm = areaEl.querySelector('#utRematch'); if (utRm) utRm.onclick = init;
        areaEl.querySelectorAll('[data-si]').forEach((b) => {
          b.onclick = () => { if (!(vsBot && turn === 'O')) play(Number(b.dataset.si), Number(b.dataset.ci)); };
        });
      }
      init();
      return () => clean.dispose();
    }

    // -----------------------------------------------------------------------
    // 4. five_in_row — 11×11 Five-in-a-Row Board
    // -----------------------------------------------------------------------
    if (v === 'five_in_row') {
      const N = 11;
      const live = liveOf(ctx);
      const roleMode = liveRole(ctx);
      const isLiveHost = roleMode === 'host' && !!live;
      const isLiveRemote = (roleMode === 'controller' || roleMode === 'audience' || roleMode === 'tv') && !!live;
      let board, turn, winner, last, winLine, vsBot = !isLiveHost && !isLiveRemote, frSeq = 0;
      function pushFrSync() {
        if (!isLiveHost) return;
        try { live.broadcastStage(game.slug || 'five-row', { board, turn, winner, last, winLine }); } catch (_) {}
      }
      if (isLiveRemote) {
        const c = live.getLastStageSync && live.getLastStageSync(game.slug || 'five-row');
        if (c && c.state && Array.isArray(c.state.board)) { board = c.state.board; turn = c.state.turn; winner = c.state.winner; last = c.state.last; winLine = c.state.winLine || []; }
        clean.onLive('stage_sync', (m) => {
          if (!m || m.gameId !== (game.slug || 'five-row') || !m.state || (typeof m.seq === 'number' && m.seq < frSeq)) return;
          frSeq = m.seq || frSeq; board = m.state.board; turn = m.state.turn; winner = m.state.winner; last = m.state.last; winLine = m.state.winLine || [];
          render();
        });
      }
      if (isLiveHost) {
        clean.onLive('controller_input', (m) => {
          if (!m || m.gameId !== (game.slug || 'five-row') || m.action !== 'board_move') return;
          if (turn === 2 && m.payload && typeof m.payload.r === 'number' && typeof m.payload.c === 'number') place(m.payload.r, m.payload.c);
        });
      }
      function init() {
        board = Array.from({ length: N }, () => Array(N).fill(0));
        turn = 1; winner = 0; last = null; winLine = [];
        render(); pushFrSync();
      }
      function checkWin(r, c, p) {
        for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
          const line = [[r, c]];
          for (const s of [1, -1]) {
            for (let k = 1; k < 5; k++) {
              const nr = r + dr * k * s, nc = c + dc * k * s;
              if (nr >= 0 && nr < N && nc >= 0 && nc < N && board[nr][nc] === p) line.push([nr, nc]); else break;
            }
          }
          if (line.length >= 5) return line;
        }
        return null;
      }
      function place(r, c) {
        if (winner || board[r][c]) return;
        board[r][c] = turn;
        last = [r, c];
        sfx(ctx, 'tap');
        const wl = checkWin(r, c, turn);
        if (wl) {
          winner = turn; winLine = wl;
          sfx(ctx, 'win'); if (turn === 1) { award(ctx, 0, 5); burst(ctx, areaEl); }
          pushFrSync(); render(); return;
        }
        turn = turn === 1 ? 2 : 1;
        pushFrSync(); render();
        if (vsBot && turn === 2) clean.setTimeout(botGo, 260);
      }
      function botGo() {
        if (winner) return;
        let bestScore = -1, bestMove = [5, 5];
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
          if (board[r][c]) continue;
          let sc = 0;
          // Prefer near center and adjacent stones
          sc += 6 - (Math.abs(r - 5) + Math.abs(c - 5)) * 0.4;
          for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < N && nc >= 0 && nc < N && board[nr][nc]) sc += board[nr][nc] === 2 ? 3 : 2.5;
          }
          board[r][c] = 2; if (checkWin(r, c, 2)) sc += 1000; board[r][c] = 0;
          board[r][c] = 1; if (checkWin(r, c, 1)) sc += 500; board[r][c] = 0;
          if (sc > bestScore) { bestScore = sc; bestMove = [r, c]; }
        }
        place(bestMove[0], bestMove[1]);
      }
      function render() {
        const ps = playersOf(ctx);
        const p1Name = ps[0] || t('Black', '黑子');
        const p2Name = vsBot ? t('Otto (Bot)', '机器人') : (ps[1] || t('White', '白子'));
        const isWin = (r, c) => winLine.some(([a, b]) => a === r && b === c);
        const hoshi = new Set(['2-2', '2-8', '5-5', '8-2', '8-8']);
        const bCount = board.flat().filter((x) => x === 1).length;
        const wCount = board.flat().filter((x) => x === 2).length;
        const mainHtml = `
          <div class="cl-status-banner" style="width:100%;max-width:520px;margin:0 auto 14px;${winner ? 'background:#FEF3C7;color:#1E1B18;font-weight:900;' : ''}">${winner ? t(`Winner: ${winner === 1 ? p1Name : p2Name}!`, `获胜：${winner === 1 ? '黑子' : '白子'}！`) + rematchCta('frRematch') : t(`${turn === 1 ? p1Name : p2Name} to place a stone — connect 5 in a row`, `轮到 ${turn === 1 ? '黑子' : '白子'} — 连成五子即胜`)}</div>
          <div class="cl-board-frame" style="width:100%;max-width:520px;margin:0 auto;padding:16px;background:repeating-linear-gradient(92deg,rgba(120,76,30,.08) 0px,rgba(120,76,30,.08) 2px,transparent 2px,transparent 14px),linear-gradient(145deg,#E7C891 0%,#D2A663 52%,#BC8D4A 100%);border:3px solid #6E471C;border-radius:20px;box-shadow:0 26px 52px -14px rgba(0,0,0,.66),inset 0 2px 0 rgba(255,244,210,.55);">
            <div style="display:grid;grid-template-columns:repeat(${N},minmax(0,1fr));width:100%;border:1.5px solid rgba(72,44,16,.58);border-radius:4px;overflow:hidden;">
              ${board.flatMap((row, r) => row.map((cell, c) => {
                const isLast = last && last[0] === r && last[1] === c;
                const isHoshi = !cell && hoshi.has(`${r}-${c}`);
                const stone = cell ? `<span style="width:82%;height:82%;border-radius:50%;display:block;position:relative;background:${cell === 1 ? 'radial-gradient(circle at 32% 28%,#5B6370 0%,#14171F 54%,#05070B 100%)' : 'radial-gradient(circle at 32% 28%,#FFFFFF 0%,#F3EDE0 60%,#C8BDA8 100%)'};box-shadow:${isWin(r, c) ? '0 0 0 3px #10B981, 0 0 14px rgba(16,185,129,.75)' : (isLast ? '0 0 0 2px #F4C35C, 0 3px 6px rgba(0,0,0,.45)' : '0 3px 6px rgba(0,0,0,.42)')};"></span>` : (isHoshi ? `<span style="width:6px;height:6px;border-radius:50%;background:rgba(58,34,12,.72);display:block;"></span>` : '');
                return `<button type="button" data-fr="${r}-${c}" aria-label="Row ${r + 1} Col ${c + 1}" style="width:100%;aspect-ratio:1/1;background:transparent;border:0.5px solid rgba(72,44,16,.34);display:flex;align-items:center;justify-content:center;padding:0;cursor:${cell ? 'default' : 'pointer'};">${stone}</button>`;
              })).join('')}
            </div>
          </div>
        `;
        const railHtml = `
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Championship Pedestals', '对阵席位')}</div>
            <div style="display:grid;gap:8px;margin-bottom:12px;">
              <div class="cl-pedestal${!winner && turn === 1 ? ' is-active' : ''}">
                <div style="display:flex;align-items:center;gap:8px;">${avatarBadge(ctx, p1Name, 0, 34)}<div><div style="font-weight:800;font-size:14px;">${esc(p1Name)}</div><div style="font-size:11px;opacity:.72;">${t('Obsidian Stones', '黑曜石子')}</div></div></div>
                <strong style="font-size:20px;font-variant-numeric:tabular-nums;">${bCount}</strong>
              </div>
              <div class="cl-pedestal${!winner && turn === 2 ? ' is-active' : ''}">
                <div style="display:flex;align-items:center;gap:8px;">${avatarBadge(ctx, p2Name, 1, 34)}<div><div style="font-weight:800;font-size:14px;">${esc(p2Name)}</div><div style="font-size:11px;opacity:.72;">${t('Ivory Stones', '象牙白子')}</div></div></div>
                <strong style="font-size:20px;font-variant-numeric:tabular-nums;">${wCount}</strong>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;">
              <button class="cl-chip${vsBot ? ' is-active' : ''}" id="frBot" style="justify-content:center;">${t('vs Bot', '对战机器人')}</button>
              <button class="cl-chip${!vsBot ? ' is-active' : ''}" id="frPvp" style="justify-content:center;">${t('2P Pass', '双人')}</button>
            </div>
            <button class="cl-btn cl-btn-sm cl-btn-primary" id="frNew" style="width:100%;justify-content:center;">${winner ? t('Rematch', '再来一局') : t('Reset Board', '重开棋盘')}</button>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Moves Played', '已落子数')}</div>
            <div class="cl-stopwatch-big" style="font-size:40px;">${bCount + wCount}</div>
          </div>
        `;
        areaEl.innerHTML = arenaHtml(mainHtml, railHtml, ctx, game);
        areaEl.querySelector('#frBot').onclick = () => { vsBot = true; init(); };
        areaEl.querySelector('#frPvp').onclick = () => { vsBot = false; init(); };
        areaEl.querySelector('#frNew').onclick = init;
        const frRm = areaEl.querySelector('#frRematch'); if (frRm) frRm.onclick = init;
        areaEl.querySelectorAll('[data-fr]').forEach((b) => {
          b.onclick = () => {
            const [r, c] = b.dataset.fr.split('-').map(Number);
            if (isLiveRemote) { if (roleMode === 'controller' && turn === 2 && !winner) live.sendControllerInput(game.slug || 'five-row', 'board_move', { r, c }); return; }
            if (!(vsBot && turn === 2)) place(r, c);
          };
        });
      }
      init();
      return () => clean.dispose();
    }

    // -----------------------------------------------------------------------
    // 5. flip_reversi — 8×8 Disk Flip Grid with flip-count preview & cascade
    // -----------------------------------------------------------------------
    if (v === 'flip_reversi') {
      const N = 8;
      const DIRS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
      const live = liveOf(ctx);
      const roleMode = liveRole(ctx);
      const isLiveHost = roleMode === 'host' && !!live;
      const isLiveRemote = (roleMode === 'controller' || roleMode === 'audience' || roleMode === 'tv') && !!live;
      let board, turn, vsBot = !isLiveHost && !isLiveRemote && hr(ctx, 'mode', 'bot') !== 'pvp', aiSkill = hr(ctx, 'aiSkill', 'tactical'), winner = 0, msg = '', flipOrder = new Map(), botThinking = false, flipLog = [], rvSeq = 0;
      function pushRvSync() {
        if (!isLiveHost) return;
        try { live.broadcastStage(game.slug || 'flip-grid', { board, turn, winner, msg, flipLog: flipLog.slice(0, 6) }); } catch (_) {}
      }
      if (isLiveRemote) {
        const c = live.getLastStageSync && live.getLastStageSync(game.slug || 'flip-grid');
        if (c && c.state && Array.isArray(c.state.board)) { board = c.state.board; turn = c.state.turn; winner = c.state.winner; msg = c.state.msg || ''; flipLog = c.state.flipLog || []; }
        clean.onLive('stage_sync', (m) => {
          if (!m || m.gameId !== (game.slug || 'flip-grid') || !m.state || (typeof m.seq === 'number' && m.seq < rvSeq)) return;
          rvSeq = m.seq || rvSeq; board = m.state.board; turn = m.state.turn; winner = m.state.winner; msg = m.state.msg || ''; flipLog = m.state.flipLog || [];
          render();
        });
      }
      if (isLiveHost) {
        clean.onLive('controller_input', (m) => {
          if (!m || m.gameId !== (game.slug || 'flip-grid') || m.action !== 'board_move') return;
          if (turn === 2 && m.payload && typeof m.payload.r === 'number' && typeof m.payload.c === 'number') { applyMove(m.payload.r, m.payload.c); pushRvSync(); }
        });
      }
      function flipsFor(r, c, p) {
        if (board[r][c] !== 0) return [];
        const opp = p === 1 ? 2 : 1, all = [];
        for (const [dr, dc] of DIRS) {
          const line = [];
          let nr = r + dr, nc = c + dc;
          while (nr >= 0 && nr < N && nc >= 0 && nc < N && board[nr][nc] === opp) {
            line.push([nr, nc]); nr += dr; nc += dc;
          }
          if (line.length && nr >= 0 && nr < N && nc >= 0 && nc < N && board[nr][nc] === p) all.push(...line);
        }
        return all;
      }
      function legalMoves(p) {
        const res = [];
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
          const f = flipsFor(r, c, p);
          if (f.length) res.push({ r, c, flips: f });
        }
        return res;
      }
      function init() {
        board = Array.from({ length: N }, () => Array(N).fill(0));
        board[3][3] = 2; board[3][4] = 1; board[4][3] = 1; board[4][4] = 2;
        turn = 1; winner = 0; msg = ''; flipOrder = new Map(); botThinking = false; flipLog = [];
        render();
      }
      function applyMove(r, c) {
        const flips = flipsFor(r, c, turn);
        if (!flips.length) return;
        board[r][c] = turn;
        flipOrder = new Map();
        flips.forEach(([fr, fc], idx) => { board[fr][fc] = turn; flipOrder.set(`${fr}-${fc}`, idx); });
        flipLog.unshift({ who: turn, coord: `${String.fromCharCode(65 + c)}${r + 1}`, count: flips.length });
        botThinking = false;
        sfx(ctx, 'woodDrop', 'cardSlap');
        haptic(ctx, 16);
        let next = turn === 1 ? 2 : 1;
        if (!legalMoves(next).length) {
          if (!legalMoves(turn).length) {
            const b = board.flat().filter((x) => x === 1).length;
            const w = board.flat().filter((x) => x === 2).length;
            winner = b > w ? 1 : w > b ? 2 : 3;
            sfx(ctx, 'crowdCheer', 'win');
            atmoBurst(ctx, areaEl.querySelector('.cl-reversi-grid') || areaEl, 'gold');
            if (winner === 1) { award(ctx, 0, 5); burst(ctx, areaEl); }
            recMatch(ctx, game, { won: winner === 1, score: b });
            const ps = playersOf(ctx);
            const winName = winner === 1 ? (ps[0] || t('Black', '黑方')) : winner === 2 ? (vsBot ? t('Otto (Bot)', '机器人') : (ps[1] || t('White', '白方'))) : t('Tie', '平局');
            clean.setTimeout(() => victory(ctx, {
              gameName: game.name,
              headline: winner === 3 ? t('Deadlocked Draw!', '势均力敌平局！') : t('{winner} Ruled the Board!', '{winner} 统治棋盘！').replace('{winner}', winName),
              statLabel: t('Final Discs', '最终子数'),
              statValue: `${b} – ${w}`,
              awardTitle: t('Flanking Master', '翻盘大师'),
            }), 700);
            render(); return;
          }
          msg = t(`No moves for ${next === 1 ? 'Black' : 'White'} — turn skips!`, `${next === 1 ? '黑' : '白'}方无合法落子，跳过回合！`);
          next = turn;
        } else { msg = ''; }
        turn = next;
        if (!winner && vsBot && turn === 2) { botThinking = true; msg = t('Bot thinking...', '机器人思考中...'); }
        render();
        if (!winner && vsBot && turn === 2) clean.setTimeout(botGo, 420);
      }
      function botGo() {
        if (winner || turn !== 2) return;
        const ms = legalMoves(2);
        if (!ms.length) return;
        if (aiSkill === 'easy') {
          const m = ctx.pick(ms);
          applyMove(m.r, m.c);
          return;
        }
        const W = [
          [100,-20,10,5,5,10,-20,100],
          [-20,-40,-2,-2,-2,-2,-40,-20],
          [10,-2,3,2,2,3,-2,10],
          [5,-2,2,1,1,2,-2,5],
          [5,-2,2,1,1,2,-2,5],
          [10,-2,3,2,2,3,-2,10],
          [-20,-40,-2,-2,-2,-2,-40,-20],
          [100,-20,10,5,5,10,-20,100],
        ];
        ms.sort((a, b) => (W[b.r][b.c] + b.flips.length * 2) - (W[a.r][a.c] + a.flips.length * 2));
        applyMove(ms[0].r, ms[0].c);
      }
      function render() {
        const ps = playersOf(ctx);
        const p1Name = ps[0] || t('Black', '黑方');
        const p2Name = vsBot ? t('Otto (Bot)', '机器人') : (ps[1] || t('White', '白方'));
        const b = board.flat().filter((x) => x === 1).length;
        const w = board.flat().filter((x) => x === 2).length;
        const legMap = new Map(legalMoves(turn).map((m) => [`${m.r}-${m.c}`, m.flips.length]));
        const winName = winner === 1 ? p1Name : winner === 2 ? p2Name : '';
        const mainHtml = `
          <div class="cl-status-banner" style="max-width:490px;margin:0 auto 12px;${winner ? 'background:#FEF3C7;color:#0F172A;font-weight:900;' : ''}">${winner ? (winner === 3 ? t('Tie!', '平局！') : vCopy(ctx, 'announcer.E08.victory', 'Match Point — {winner} Takes the Table.', '赛点 — {winner} 赢得本局。', { winner: winName })) + rematchCta('rvRematch') : esc(msg || t(`${turn === 1 ? p1Name : p2Name} (${legMap.size} legal moves)`, `轮到 ${turn === 1 ? p1Name : p2Name}（${legMap.size} 处可下）`))}</div>
          <div class="cl-c4-cabinet" style="max-width:506px;width:100%;margin:0 auto;">
            <div class="cl-reversi-grid" style="display:grid;grid-template-columns:repeat(8,1fr);gap:2px;width:100%;padding:8px;background:radial-gradient(ellipse at 50% 38%,#187B5B 0%,#0E4E3A 78%);border:1.5px solid rgba(244,195,92,.35);border-radius:14px;box-shadow:inset 0 4px 16px rgba(0,0,0,.52);">
            ${board.flatMap((row, r) => row.map((cell, c) => {
              const flipCnt = legMap.get(`${r}-${c}`) || 0;
              const ok = flipCnt > 0 && !(vsBot && turn === 2);
              const fIdx = flipOrder.has(`${r}-${c}`) ? flipOrder.get(`${r}-${c}`) : -1;
              const disk = cell ? `<span class="${fIdx >= 0 ? 'cl-disk-flip' : ''}" style="width:82%;height:82%;border-radius:50%;display:block;background:${cell === 1 ? 'radial-gradient(circle at 32% 28%,#475569,#0F172A 68%)' : 'radial-gradient(circle at 32% 28%,#FFFFFF,#CBD5E1 88%)'};box-shadow:0 4px 8px rgba(0,0,0,.45),inset 0 1px 2px rgba(255,255,255,.35);${fIdx >= 0 ? `animation-delay:${Math.min(0.42, fIdx * 0.055).toFixed(3)}s;` : ''}"></span>`
                : (ok ? `<span style="min-width:22px;height:22px;padding:0 3px;border-radius:999px;display:inline-flex;align-items:center;justify-content:center;border:1.5px solid rgba(253,230,138,.85);background:rgba(244,195,92,.22);color:#FEF08A;font-size:10px;font-weight:900;">+${flipCnt}</span>` : '');
              return `<button type="button" data-rv="${r}-${c}" aria-label="${String.fromCharCode(65 + c)}${r + 1}${ok ? ` (+${flipCnt})` : ''}" style="aspect-ratio:1/1;background:#157A5B;border:1px solid rgba(0,0,0,.22);border-radius:6px;display:flex;align-items:center;justify-content:center;padding:0;cursor:${ok ? 'pointer' : 'default'};">${disk}</button>`;
            })).join('')}
            </div>
          </div>
        `;
        const railHtml = `
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Championship Pedestals', '对阵席位')}</div>
            <div style="display:grid;gap:8px;margin-bottom:12px;">
              <div class="cl-pedestal${!winner && turn === 1 ? ' is-active' : ''}">
                <div style="display:flex;align-items:center;gap:8px;">${avatarBadge(ctx, p1Name, 0, 34)}<div><div style="font-weight:800;font-size:14px;">${esc(p1Name)}</div><div style="font-size:11px;opacity:.7;">${t('Obsidian', '黑子')}</div></div></div>
                <strong class="cl-num" style="font-size:24px;">${b}</strong>
              </div>
              <div class="cl-pedestal${!winner && turn === 2 ? ' is-active' : ''}">
                <div style="display:flex;align-items:center;gap:8px;">${avatarBadge(ctx, p2Name, 1, 34)}<div><div style="font-weight:800;font-size:14px;">${esc(p2Name)}</div><div style="font-size:11px;opacity:.7;">${t('Pearl', '白子')}</div></div></div>
                <strong class="cl-num" style="font-size:24px;">${w}</strong>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;">
              <button class="cl-chip${vsBot ? ' is-active' : ''}" id="rvBot" style="justify-content:center;">${t('vs Bot', '对战机器人')}</button>
              <button class="cl-chip${!vsBot ? ' is-active' : ''}" id="rvPvp" style="justify-content:center;">${t('2P Pass', '双人')}</button>
            </div>
            <button class="cl-btn cl-btn-sm cl-btn-accent cl-btn-3d" id="rvNew" style="width:100%;justify-content:center;">${winner ? vCopy(ctx, 'announcer.E08.rematch', 'Run It Back', '再来一局') : t('Reset Board', '重开棋盘')}</button>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Capture & Flip Feed', '翻转记录')}</div>
            <div class="cl-feed-list">
              ${flipLog.length
                ? flipLog.slice(0, 8).map((f) => `<div class="cl-feed-item"><strong>${f.who === 1 ? esc(p1Name) : esc(p2Name)} · ${esc(f.coord)}</strong><span>+${f.count} ${t('flipped', '翻')}</span></div>`).join('')
                : `<div style="opacity:.6;font-size:12px;">${t('Gold rings preview how many discs flip!', '金圈数字实时预览可翻转棋子数！')}</div>`}
            </div>
          </div>
        `;
        areaEl.innerHTML = arenaHtml(mainHtml, railHtml, ctx, game);
        areaEl.querySelector('#rvBot').onclick = () => { vsBot = true; init(); };
        areaEl.querySelector('#rvPvp').onclick = () => { vsBot = false; init(); };
        areaEl.querySelector('#rvNew').onclick = init;
        const rvRm = areaEl.querySelector('#rvRematch'); if (rvRm) rvRm.onclick = init;
        areaEl.querySelectorAll('[data-rv]').forEach((btn) => {
          btn.onclick = () => {
            const [r, c] = btn.dataset.rv.split('-').map(Number);
            if (isLiveRemote) {
              if (roleMode === 'controller' && turn === 2 && !winner) live.sendControllerInput(game.slug || 'flip-grid', 'board_move', { r, c });
              return;
            }
            if (!(vsBot && turn === 2)) { applyMove(r, c); pushRvSync(); }
          };
        });
      }
      if (isLiveRemote && board && Array.isArray(board)) render();
      else init();
      return () => clean.dispose();
    }

    // -----------------------------------------------------------------------
    // 6. naval_grid — 7×7 Hidden Fleet Radar with Hit/Miss/Sunk tracking
    // -----------------------------------------------------------------------
    if (v === 'naval_grid') {
      const N = 7;
      const live = liveOf(ctx);
      const roleMode = liveRole(ctx);
      const isLiveHost = roleMode === 'host' && !!live;
      const isLiveRemote = (roleMode === 'controller' || roleMode === 'audience' || roleMode === 'tv') && !!live;
      const myId = liveMyId(ctx);
      let shipCells, ships, shots, hits, revealAll = false, msg = '', nvSeq = 0;
      function pushNvSync() {
        if (!isLiveHost) return;
        const pub = { shots, hits, remaining: ships.filter((s) => !s.sunk).length, msg, shipsSunk: ships.map((s) => ({ len: s.len, sunk: s.sunk })) };
        const priv = { [myId]: { shipCells } };
        try { live.broadcastStage(game.slug || 'fleet-radar', pub, priv); } catch (_) {}
      }
      if (isLiveRemote) {
        const c = live.getLastStageSync && live.getLastStageSync(game.slug || 'fleet-radar');
        if (c && c.state) { shots = c.state.shots; hits = c.state.hits; msg = c.state.msg || ''; }
        clean.onLive('stage_sync', (m) => {
          if (!m || m.gameId !== (game.slug || 'fleet-radar') || !m.state || (typeof m.seq === 'number' && m.seq < nvSeq)) return;
          nvSeq = m.seq || nvSeq; shots = m.state.shots; hits = m.state.hits; msg = m.state.msg || '';
          render();
        });
      }
      if (isLiveHost) {
        clean.onLive('controller_input', (m) => {
          if (!m || m.gameId !== (game.slug || 'fleet-radar') || m.action !== 'radar_fire') return;
          const r = m.payload && Number(m.payload.r), c = m.payload && Number(m.payload.c);
          if (r >= 0 && r < N && c >= 0 && c < N) {
            const btn = areaEl.querySelector(`[data-nv="${r}-${c}"]`);
            if (btn && btn.onclick) btn.onclick();
          }
        });
      }
      function init() {
        shipCells = Array.from({ length: N }, () => Array(N).fill(-1));
        shots = Array.from({ length: N }, () => Array(N).fill(0));
        ships = [4, 3, 2, 2].map((len, id) => {
          for (let tries = 0; tries < 200; tries++) {
            const horiz = Math.random() < 0.5;
            const r = randInt(horiz ? N : N - len + 1);
            const c = randInt(horiz ? N - len + 1 : N);
            let ok = true;
            for (let k = 0; k < len; k++) if (shipCells[r + (horiz ? 0 : k)][c + (horiz ? k : 0)] !== -1) ok = false;
            if (ok) {
              const cells = [];
              for (let k = 0; k < len; k++) { const rr = r + (horiz ? 0 : k), cc = c + (horiz ? k : 0); shipCells[rr][cc] = id; cells.push([rr, cc]); }
              return { id, len, cells, sunk: false };
            }
          }
          return { id, len, cells: [], sunk: false };
        });
        hits = 0; revealAll = false;
        msg = t('Scan the 7×7 radar to sink all 4 hidden ships (lengths 4, 3, 2, 2)!', '点击 7×7 雷达格击沉全部 4 艘隐藏舰船（长度 4/3/2/2）！');
        render(); pushNvSync();
      }
      function render() {
        const totalShots = shots.flat().filter(Boolean).length;
        const remaining = ships.filter((s) => !s.sunk).length;
        const acc = totalShots ? Math.round((hits / totalShots) * 100) : 0;
        const cols = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
        const mainHtml = `
          <div class="cl-status-banner" style="width:100%;max-width:480px;margin:0 auto 14px;${remaining === 0 ? 'background:#FEF3C7;color:#1E1B18;font-weight:900;' : ''}">${esc(msg)}${remaining === 0 ? rematchCta('nvRematch') : ''}</div>
          <div class="cl-radar-frame" style="width:100%;max-width:480px;margin:0 auto;padding:16px 18px 18px 14px;background:radial-gradient(circle at 50% 50%,rgba(20,184,166,.16) 0%,rgba(8,22,30,.96) 72%),#061118;border:2px solid rgba(94,234,212,.38);border-radius:24px;box-shadow:0 26px 52px -14px rgba(0,0,0,.68),inset 0 0 42px rgba(20,184,166,.14);">
            <div class="cl-radar-sweep-ring" aria-hidden="true"></div>
            <div style="display:grid;grid-template-columns:24px repeat(${N},minmax(0,1fr));gap:5px;align-items:center;margin-bottom:5px;">
              <span></span>
              ${cols.map((ch) => `<span style="text-align:center;font-family:var(--font-mono,monospace);font-size:11px;font-weight:800;color:rgba(94,234,212,.72);">${ch}</span>`).join('')}
            </div>
            <div style="display:grid;grid-template-columns:24px repeat(${N},minmax(0,1fr));gap:5px;align-items:center;">
              ${shots.flatMap((row, r) => [
                `<span style="text-align:center;font-family:var(--font-mono,monospace);font-size:11px;font-weight:800;color:rgba(94,234,212,.72);">${r + 1}</span>`,
                ...row.map((st, c) => {
                  const sid = shipCells[r][c];
                  const isSunk = sid >= 0 && ships[sid].sunk;
                  let bg = 'rgba(20,83,92,.36)', border = 'rgba(94,234,212,.26)', mark = '', color = '#E6FFFA';
                  if (st === 2) {
                    bg = isSunk ? 'linear-gradient(145deg,#7F1D1D,#450A0A)' : 'linear-gradient(145deg,#D93E2B,#991B1B)';
                    border = isSunk ? '#FCA5A5' : '#FF8B72'; mark = '✕';
                  } else if (st === 1) {
                    bg = 'rgba(30,41,59,.55)'; border = 'rgba(148,163,184,.25)'; mark = '•'; color = 'rgba(148,163,184,.78)';
                  } else if (revealAll && sid >= 0) {
                    bg = 'rgba(20,184,166,.35)'; border = '#5EEAD4'; mark = '■';
                  }
                  return `<button type="button" data-nv="${r}-${c}" aria-label="${cols[c]}${r + 1}" style="width:100%;aspect-ratio:1/1;border-radius:8px;border:1px solid ${border};background:${bg};color:${color};font-size:18px;font-weight:900;cursor:${st ? 'default' : 'pointer'};padding:0;box-shadow:inset 0 1px 0 rgba(255,255,255,.08);">${mark}</button>`;
                }),
              ]).join('')}
            </div>
          </div>
        `;
        const railHtml = `
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Sonar Telemetry', '雷达数据')}</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px;">
              <div style="padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.05);text-align:center;">
                <div style="font-size:10px;font-weight:800;opacity:.68;text-transform:uppercase;">${t('Shots', '炮击')}</div>
                <div style="font-family:var(--font-display,Georgia,serif);font-size:30px;font-weight:700;font-variant-numeric:tabular-nums;">${totalShots}</div>
              </div>
              <div style="padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.05);text-align:center;">
                <div style="font-size:10px;font-weight:800;opacity:.68;text-transform:uppercase;">${t('Accuracy', '命中率')}</div>
                <div style="font-family:var(--font-display,Georgia,serif);font-size:30px;font-weight:700;font-variant-numeric:tabular-nums;color:#5EEAD4;">${acc}%</div>
              </div>
            </div>
            <div style="display:grid;gap:8px;">
              <button class="cl-btn cl-btn-sm cl-btn-ghost" id="nvRev" style="width:100%;justify-content:center;">${revealAll ? t('Hide Fleet', '隐藏舰队') : t('Peek Fleet', '查看舰位')}</button>
              <button class="cl-btn cl-btn-sm cl-btn-primary" id="nvNew" style="width:100%;justify-content:center;">${t('New Ocean', '重布雷区')}</button>
            </div>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Fleet Status', '舰队状态')} (${remaining}/4)</div>
            <div style="display:grid;gap:8px;">
              ${ships.map((s, idx) => `
                <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 10px;border-radius:12px;background:${s.sunk ? 'rgba(185,28,28,.16)' : 'rgba(255,255,255,.04)'};border:1px solid ${s.sunk ? 'rgba(248,113,113,.35)' : 'rgba(255,255,255,.08)'};">
                  <span style="font-size:12px;font-weight:700;opacity:${s.sunk ? 0.65 : 1};text-decoration:${s.sunk ? 'line-through' : 'none'};">${t(`Vessel ${idx + 1}`, `${idx + 1} 号舰`)}</span>
                  <span style="display:inline-flex;gap:3px;">${Array.from({ length: s.len }, () => `<span style="width:12px;height:10px;border-radius:3px;background:${s.sunk ? '#B91C2E' : '#5EEAD4'};"></span>`).join('')}</span>
                </div>`).join('')}
            </div>
          </div>
        `;
        areaEl.innerHTML = arenaHtml(mainHtml, railHtml, ctx, game);
        areaEl.querySelector('#nvRev').onclick = () => { revealAll = !revealAll; render(); };
        areaEl.querySelector('#nvNew').onclick = init;
        const nvRm = areaEl.querySelector('#nvRematch'); if (nvRm) nvRm.onclick = init;
        areaEl.querySelectorAll('[data-nv]').forEach((b) => {
          b.onclick = () => {
            const [r, c] = b.dataset.nv.split('-').map(Number);
            if (shots[r][c] || remaining === 0) return;
            const sid = shipCells[r][c];
            if (sid >= 0) {
              shots[r][c] = 2; hits++;
              const ship = ships[sid];
              if (ship.cells.every(([sr, sc]) => shots[sr][sc] === 2)) {
                ship.sunk = true; sfx(ctx, 'win');
                msg = ships.every((s) => s.sunk)
                  ? t(`All ships sunk in ${totalShots + 1} shots! Victory!`, `仅用 ${totalShots + 1} 发全歼舰队！大获全胜！`)
                  : t(`Direct hit — sunk a ${ship.len}-cell ship!`, `命中！击沉了一艘 ${ship.len} 格舰船！`);
                if (ships.every((s) => s.sunk)) { award(ctx, 0, 5); burst(ctx, areaEl); }
              } else { sfx(ctx, 'tap'); msg = t('HIT! Keep scanning nearby cells.', '命中！继续扫描相邻格子。'); }
            } else {
              shots[r][c] = 1; sfx(ctx, 'flip'); msg = t('Miss — open water.', '未命中 — 空海域。');
            }
            render();
          };
        });
      }
      init();
      return () => clean.dispose();
    }

    // -----------------------------------------------------------------------
    // 7. mancala_pit — 6×2 Stone Sowing + Capture + Extra Turn
    // -----------------------------------------------------------------------
    if (v === 'mancala_pit') {
      // Indices: 0..5 = P1 pits (bottom L->R), 6 = P1 store, 7..12 = P2 pits (top R->L), 13 = P2 store
      let pits, turn, vsBot = true, winner = 0, msg = '';
      function init() {
        pits = [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0];
        turn = 1; winner = 0;
        msg = t('Pick one of your bottom pits (4 stones) to sow counter-clockwise!', '点击下方任意自己的洞口，逆时针播撒石子！');
        render();
      }
      function sow(idx) {
        if (winner) return;
        if (turn === 1 && (idx < 0 || idx > 5)) return;
        if (turn === 2 && (idx < 7 || idx > 12)) return;
        let stones = pits[idx];
        if (!stones) return;
        pits[idx] = 0;
        let cur = idx;
        while (stones > 0) {
          cur = (cur + 1) % 14;
          if (turn === 1 && cur === 13) continue;
          if (turn === 2 && cur === 6) continue;
          pits[cur]++;
          stones--;
        }
        sfx(ctx, 'tap');
        // Capture check
        if (turn === 1 && cur >= 0 && cur <= 5 && pits[cur] === 1 && pits[12 - cur] > 0) {
          const cap = pits[12 - cur] + 1; pits[12 - cur] = 0; pits[cur] = 0; pits[6] += cap;
          msg = t(`Captured ${cap} stones!`, `吃掉对手 ${cap} 颗石子！`); sfx(ctx, 'win');
        } else if (turn === 2 && cur >= 7 && cur <= 12 && pits[cur] === 1 && pits[12 - cur] > 0) {
          const cap = pits[12 - cur] + 1; pits[12 - cur] = 0; pits[cur] = 0; pits[13] += cap;
          msg = t(`P2 captured ${cap} stones!`, `P2 吃掉 ${cap} 颗石子！`);
        } else { msg = ''; }
        // Game over sweep
        const p1Empty = pits.slice(0, 6).every((x) => x === 0);
        const p2Empty = pits.slice(7, 13).every((x) => x === 0);
        if (p1Empty || p2Empty) {
          pits[6] += pits.slice(0, 6).reduce((a, b) => a + b, 0);
          pits[13] += pits.slice(7, 13).reduce((a, b) => a + b, 0);
          for (let i = 0; i < 6; i++) pits[i] = 0;
          for (let i = 7; i < 13; i++) pits[i] = 0;
          winner = pits[6] > pits[13] ? 1 : pits[13] > pits[6] ? 2 : 3;
          sfx(ctx, 'win'); if (winner === 1) { award(ctx, 0, 5); burst(ctx, areaEl); }
          render(); return;
        }
        const extra = (turn === 1 && cur === 6) || (turn === 2 && cur === 13);
        if (extra) { msg = t(`Extra turn!`, `奖励再走一步！`); }
        else turn = turn === 1 ? 2 : 1;
        render();
        if (vsBot && turn === 2) clean.setTimeout(() => {
          const opts = [7, 8, 9, 10, 11, 12].filter((i) => pits[i] > 0);
          if (!opts.length) return;
          const exactStore = opts.find((i) => i + pits[i] === 13);
          sow(exactStore != null ? exactStore : ctx.pick(opts));
        }, 480);
      }
      function pebbleClusterHtml(count) {
        const shown = Math.min(count, 6);
        const palette = ['#FDE68A', '#5EEAD4', '#FDA4AF', '#C4B5FD', '#FDBA74', '#E2E8F0'];
        if (!shown) return '<span style="opacity:.35;font-size:12px;">0</span>';
        const dots = Array.from({ length: shown }, (_, idx) => `<span style="width:10px;height:10px;border-radius:50%;display:inline-block;background:radial-gradient(circle at 30% 30%,#FFF,${palette[idx % palette.length]} 58%,#334155);box-shadow:0 1px 2px rgba(0,0,0,.55);"></span>`).join('');
        return `<span style="display:flex;flex-wrap:wrap;gap:3px;justify-content:center;align-items:center;max-width:42px;margin:0 auto;">${dots}</span><span style="font-size:11px;font-weight:900;font-variant-numeric:tabular-nums;margin-top:2px;display:block;">${count}</span>`;
      }
      function render() {
        const ps = playersOf(ctx);
        const p1Name = ps[0] || t('Player 1', '玩家 1');
        const p2Name = vsBot ? t('Otto (Bot)', '机器人') : (ps[1] || t('Player 2', '玩家 2'));
        const mainHtml = `
          <div class="cl-status-banner" style="width:100%;max-width:680px;margin:0 auto 16px;${winner ? 'background:#FEF3C7;color:#1E1B18;font-weight:900;' : ''}">${winner ? (winner === 3 ? t('Draw!', '平局！') : t(`Player ${winner} Wins! (${pits[6]} vs ${pits[13]})`, `玩家 ${winner} 获胜！（${pits[6]} 对 ${pits[13]}）`)) + rematchCta('mcRematch') : esc(msg || t(`Turn: ${turn === 1 ? p1Name : p2Name}`, `回合：${turn === 1 ? p1Name : p2Name}`))}</div>
          <div class="cl-mancala-board" style="width:100%;max-width:680px;margin:0 auto;display:grid;grid-template-columns:86px 1fr 86px;gap:12px;align-items:stretch;padding:18px;background:repeating-linear-gradient(90deg,rgba(42,20,8,.14) 0px,rgba(42,20,8,.14) 2px,transparent 2px,transparent 16px),linear-gradient(155deg,#8F5B2D 0%,#633B1A 55%,#442710 100%);border:3px solid #C89B42;border-radius:36px;box-shadow:0 26px 52px -14px rgba(0,0,0,.68),inset 0 2px 0 rgba(255,235,195,.32);">
            <div style="background:radial-gradient(ellipse at 50% 35%,#3C220D,#231206);border-radius:26px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#FBE4A2;font-weight:900;font-size:28px;padding:10px;box-shadow:inset 0 8px 18px rgba(0,0,0,.72);border:1.5px solid rgba(200,155,66,.26);">
              <span style="font-size:10px;letter-spacing:.1em;opacity:.75;margin-bottom:4px;">${vsBot ? 'BOT' : 'P2'}</span>
              <span style="font-family:var(--font-display,Georgia,serif);font-variant-numeric:tabular-nums;">${pits[13]}</span>
            </div>
            <div style="display:grid;gap:12px;">
              <div style="display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px;">
                ${[12, 11, 10, 9, 8, 7].map((i) => {
                  const active = turn === 2 && pits[i] && !vsBot;
                  return `<button type="button" data-mc="${i}"${active ? '' : ' disabled'} style="aspect-ratio:1/1;border-radius:50%;border:2px solid ${active ? '#F4C35C' : 'rgba(200,155,66,.22)'};background:radial-gradient(circle at 50% 38%,#4A2B13,#281508);color:#FFF5DE;cursor:${active ? 'pointer' : 'default'};box-shadow:inset 0 7px 14px rgba(0,0,0,.72)${active ? ', 0 0 12px rgba(244,195,92,.35)' : ''};padding:4px;">${pebbleClusterHtml(pits[i])}</button>`;
                }).join('')}
              </div>
              <div style="display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px;">
                ${[0, 1, 2, 3, 4, 5].map((i) => {
                  const active = turn === 1 && pits[i];
                  return `<button type="button" data-mc="${i}"${active ? '' : ' disabled'} style="aspect-ratio:1/1;border-radius:50%;border:2px solid ${active ? '#F4C35C' : 'rgba(200,155,66,.22)'};background:radial-gradient(circle at 50% 38%,#5A3618,#2D1809);color:#FFF5DE;cursor:${active ? 'pointer' : 'default'};box-shadow:inset 0 7px 14px rgba(0,0,0,.72)${active ? ', 0 0 14px rgba(244,195,92,.42)' : ''};padding:4px;">${pebbleClusterHtml(pits[i])}</button>`;
                }).join('')}
              </div>
            </div>
            <div style="background:radial-gradient(ellipse at 50% 35%,#3C220D,#231206);border-radius:26px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#FBE4A2;font-weight:900;font-size:28px;padding:10px;box-shadow:inset 0 8px 18px rgba(0,0,0,.72);border:1.5px solid rgba(200,155,66,.38);">
              <span style="font-size:10px;letter-spacing:.1em;opacity:.75;margin-bottom:4px;">P1</span>
              <span style="font-family:var(--font-display,Georgia,serif);font-variant-numeric:tabular-nums;">${pits[6]}</span>
            </div>
          </div>
        `;
        const railHtml = `
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Championship Pedestals', '对阵席位')}</div>
            <div style="display:grid;gap:8px;margin-bottom:12px;">
              <div class="cl-pedestal${!winner && turn === 1 ? ' is-active' : ''}">
                <div style="display:flex;align-items:center;gap:8px;">${avatarBadge(ctx, p1Name, 0, 34)}<div><div style="font-weight:800;font-size:14px;">${esc(p1Name)}</div><div style="font-size:11px;opacity:.7;">${t('Bottom Row', '下方坑位')}</div></div></div>
                <strong style="font-size:24px;font-variant-numeric:tabular-nums;color:#F4C35C;">${pits[6]}</strong>
              </div>
              <div class="cl-pedestal${!winner && turn === 2 ? ' is-active' : ''}">
                <div style="display:flex;align-items:center;gap:8px;">${avatarBadge(ctx, p2Name, 1, 34)}<div><div style="font-weight:800;font-size:14px;">${esc(p2Name)}</div><div style="font-size:11px;opacity:.7;">${t('Top Row', '上方坑位')}</div></div></div>
                <strong style="font-size:24px;font-variant-numeric:tabular-nums;">${pits[13]}</strong>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;">
              <button class="cl-chip${vsBot ? ' is-active' : ''}" id="mcBot" style="justify-content:center;">${t('vs Bot', '对战机器人')}</button>
              <button class="cl-chip${!vsBot ? ' is-active' : ''}" id="mcPvp" style="justify-content:center;">${t('2P Pass', '双人')}</button>
            </div>
            <button class="cl-btn cl-btn-sm cl-btn-primary" id="mcNew" style="width:100%;justify-content:center;">${winner ? t('Rematch', '再来一局') : t('Reset Board', '重开棋盘')}</button>
          </div>
        `;
        areaEl.innerHTML = arenaHtml(mainHtml, railHtml, ctx, game);
        areaEl.querySelector('#mcBot').onclick = () => { vsBot = true; init(); };
        areaEl.querySelector('#mcPvp').onclick = () => { vsBot = false; init(); };
        areaEl.querySelector('#mcNew').onclick = init;
        const mcRm = areaEl.querySelector('#mcRematch'); if (mcRm) mcRm.onclick = init;
        areaEl.querySelectorAll('[data-mc]').forEach((b) => { b.onclick = () => sow(Number(b.dataset.mc)); });
      }
      init();
      return () => clean.dispose();
    }

    // -----------------------------------------------------------------------
    // 8. hex_connect — 7×7 Hex Bridge with BFS win detection
    // -----------------------------------------------------------------------
    const N = 7;
    let grid, turn, vsBot = true, winner = 0;
    function init() {
      grid = Array.from({ length: N }, () => Array(N).fill(0));
      turn = 1; winner = 0;
      render();
    }
    function neighbors(r, c) {
      return [[r - 1, c], [r - 1, c + 1], [r, c - 1], [r, c + 1], [r + 1, c - 1], [r + 1, c]]
        .filter(([rr, cc]) => rr >= 0 && rr < N && cc >= 0 && cc < N);
    }
    function checkHexWin(p) {
      const q = [], seen = new Set();
      if (p === 1) {
        for (let c = 0; c < N; c++) if (grid[0][c] === 1) { q.push([0, c]); seen.add(`0-${c}`); }
      } else {
        for (let r = 0; r < N; r++) if (grid[r][0] === 2) { q.push([r, 0]); seen.add(`${r}-0`); }
      }
      while (q.length) {
        const [r, c] = q.shift();
        if ((p === 1 && r === N - 1) || (p === 2 && c === N - 1)) return true;
        for (const [nr, nc] of neighbors(r, c)) {
          const k = `${nr}-${nc}`;
          if (!seen.has(k) && grid[nr][nc] === p) { seen.add(k); q.push([nr, nc]); }
        }
      }
      return false;
    }
    // 0-1 BFS Shortest-Path Distance for Hex Bridge AI
    // player 1 connects top(r=0) <-> bottom(r=N-1); player 2 connects left(c=0) <-> right(c=N-1)
    function hexDist01(g, p) {
      const opp = p === 1 ? 2 : 1;
      const INF = 999;
      const dist = Array.from({ length: N }, () => Array(N).fill(INF));
      const dq = [];
      for (let i = 0; i < N; i++) {
        const sr = p === 1 ? 0 : i, sc = p === 1 ? i : 0;
        if (g[sr][sc] === opp) continue;
        const w = g[sr][sc] === p ? 0 : 1;
        dist[sr][sc] = w;
        if (w === 0) dq.unshift([sr, sc]); else dq.push([sr, sc]);
      }
      while (dq.length) {
        const [r, c] = dq.shift();
        const cur = dist[r][c];
        for (const [nr, nc] of neighbors(r, c)) {
          if (g[nr][nc] === opp) continue;
          const nd = cur + (g[nr][nc] === p ? 0 : 1);
          if (nd < dist[nr][nc]) {
            dist[nr][nc] = nd;
            if (nd === cur) dq.unshift([nr, nc]); else dq.push([nr, nc]);
          }
        }
      }
      let best = INF;
      for (let i = 0; i < N; i++) {
        const tr = p === 1 ? N - 1 : i, tc = p === 1 ? i : N - 1;
        if (dist[tr][tc] < best) best = dist[tr][tc];
      }
      return best;
    }
    // Count two-bridge patterns (strong virtual links) around (r, c) for player p
    function bridgeScore(g, r, c, p) {
      const BR = [[-2, 1], [-1, 2], [1, 1], [2, -1], [1, -2], [-1, -1]];
      let s = 0;
      for (const [dr, dc] of BR) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < N && nc >= 0 && nc < N && g[nr][nc] === p) s += 1.4;
      }
      return s;
    }
    function pickSmartHexMove(g, botP) {
      const oppP = botP === 1 ? 2 : 1;
      const empties = [];
      for (let rr = 0; rr < N; rr++) for (let cc = 0; cc < N; cc++) if (!g[rr][cc]) empties.push([rr, cc]);
      if (!empties.length) return null;
      // 1. Immediate win
      for (const [r, c] of empties) {
        g[r][c] = botP;
        const win = hexDist01(g, botP) === 0;
        g[r][c] = 0;
        if (win) return [r, c];
      }
      // 2. Immediate block against opponent 1-move win
      for (const [r, c] of empties) {
        g[r][c] = oppP;
        const oppWin = hexDist01(g, oppP) === 0;
        g[r][c] = 0;
        if (oppWin) return [r, c];
      }
      // 3. 0-1 BFS Shortest-Path delta + bridge-threat + center control
      const mid = (N - 1) / 2;
      let bestMove = empties[0], bestVal = -Infinity;
      for (const [r, c] of empties) {
        g[r][c] = botP;
        const myD = hexDist01(g, botP);
        const oppD = hexDist01(g, oppP);
        g[r][c] = 0;
        const bOwn = bridgeScore(g, r, c, botP);
        const bBlk = bridgeScore(g, r, c, oppP) * 0.7;
        const ctr = (N - (Math.abs(r - mid) + Math.abs(c - mid))) * 0.18;
        const val = (oppD - myD * 1.15) * 3.0 + bOwn + bBlk + ctr;
        if (val > bestVal) { bestVal = val; bestMove = [r, c]; }
      }
      return bestMove;
    }
    function place(r, c) {
      if (winner || grid[r][c]) return;
      grid[r][c] = turn;
      sfx(ctx, 'tap');
      if (checkHexWin(turn)) {
        winner = turn; sfx(ctx, 'win');
        if (winner === 1) { award(ctx, 0, 5); burst(ctx, areaEl); }
        render(); return;
      }
      turn = turn === 1 ? 2 : 1;
      render();
      if (vsBot && turn === 2) clean.setTimeout(() => {
        const m = pickSmartHexMove(grid, 2);
        if (m) place(m[0], m[1]);
      }, 280);
    }
    function render() {
      const ps = playersOf(ctx);
      const p1Name = ps[0] || t('Coral', '珊瑚红');
      const p2Name = vsBot ? t('Otto (Bot)', '机器人') : (ps[1] || t('Teal', '青岚蓝'));
      const R = 21, W = Math.sqrt(3) * R;
      const svgW = (N + (N - 1) * 0.5) * W + 48;
      const svgH = N * (R * 1.5) + R + 44;
      const cx0 = (r, c) => 26 + c * W + r * (W / 2) + W / 2;
      const cy0 = (r) => 26 + r * (R * 1.5) + R;
      // Colored border guide bars hugging top/bottom (Coral) and left/right (Teal)
      const topBar = `M ${cx0(0, 0) - W * 0.65} ${cy0(0) - R * 1.15} L ${cx0(0, N - 1) + W * 0.65} ${cy0(0) - R * 1.15}`;
      const botBar = `M ${cx0(N - 1, 0) - W * 0.65} ${cy0(N - 1) + R * 1.15} L ${cx0(N - 1, N - 1) + W * 0.65} ${cy0(N - 1) + R * 1.15}`;
      const leftBar = `M ${cx0(0, 0) - W * 0.72} ${cy0(0) - R * 0.35} L ${cx0(N - 1, 0) - W * 0.72} ${cy0(N - 1) + R * 0.35}`;
      const rightBar = `M ${cx0(0, N - 1) + W * 0.72} ${cy0(0) - R * 0.35} L ${cx0(N - 1, N - 1) + W * 0.72} ${cy0(N - 1) + R * 0.35}`;
      let polys = `<path d="${topBar}" stroke="#E05242" stroke-width="6" stroke-linecap="round"/><path d="${botBar}" stroke="#E05242" stroke-width="6" stroke-linecap="round"/><path d="${leftBar}" stroke="#2DD4BF" stroke-width="6" stroke-linecap="round"/><path d="${rightBar}" stroke="#2DD4BF" stroke-width="6" stroke-linecap="round"/>`;
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        const cx = cx0(r, c), cy = cy0(r);
        const pts = [];
        for (let i = 0; i < 6; i++) {
          const ang = (Math.PI / 180) * (60 * i - 30);
          pts.push(`${(cx + (R - 1.5) * Math.cos(ang)).toFixed(1)},${(cy + (R - 1.5) * Math.sin(ang)).toFixed(1)}`);
        }
        const vCell = grid[r][c];
        const fill = vCell === 1 ? '#D93E2B' : vCell === 2 ? '#0D9488' : '#261C38';
        const stroke = vCell === 1 ? '#FCA5A5' : vCell === 2 ? '#5EEAD4' : 'rgba(244,195,92,0.34)';
        polys += `<polygon class="hx-cell" data-r="${r}" data-c="${c}" points="${pts.join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="1.6" style="cursor:${vCell ? 'default' : 'pointer'};"/>`;
      }
      const mainHtml = `
        <div class="cl-status-banner" style="width:100%;max-width:600px;margin:0 auto 14px;${winner ? 'background:#FEF3C7;color:#1E1B18;font-weight:900;' : ''}">${winner ? t(`Winner: ${winner === 1 ? 'Coral (Top↔Bottom)' : 'Teal (Left↔Right)'}`, `获胜：${winner === 1 ? '珊瑚红' : '青岚蓝'}`) + rematchCta('hxRematch') : t(`${turn === 1 ? p1Name : p2Name} to place a hex tile`, `轮到 ${turn === 1 ? p1Name : p2Name} 落子`)}</div>
        <div class="cl-board-frame" style="width:100%;max-width:600px;margin:0 auto;background:radial-gradient(circle at 50% 45%,rgba(244,195,92,.08),transparent 65%),#140E21;border:2px solid rgba(244,195,92,.35);border-radius:24px;padding:14px 10px;overflow-x:auto;box-shadow:0 24px 48px -12px rgba(0,0,0,.62);text-align:center;">
          <div style="font-size:11px;font-weight:800;letter-spacing:.06em;color:#FCA5A5;margin-bottom:4px;">▼ ${t('CORAL EDGE (Top ↔ Bottom)', '珊瑚红边（上下连通）')} ▼</div>
          <svg viewBox="0 0 ${svgW} ${svgH}" style="width:100%;max-width:540px;display:block;margin:2px auto;">${polys}</svg>
          <div style="font-size:11px;font-weight:800;letter-spacing:.06em;color:#5EEAD4;margin-top:4px;">◀ ${t('TEAL EDGE (Left ↔ Right)', '青岚边（左右连通）')} ▶</div>
        </div>
      `;
      const railHtml = `
        <div class="cl-rail-block">
          <div class="cl-rail-title">${t('Championship Pedestals', '对阵席位')}</div>
          <div style="display:grid;gap:8px;margin-bottom:12px;">
            <div class="cl-pedestal${!winner && turn === 1 ? ' is-active' : ''}">
              <div style="display:flex;align-items:center;gap:8px;">${avatarBadge(ctx, p1Name, 0, 34)}<div><div style="font-weight:800;font-size:14px;">${esc(p1Name)}</div><div style="font-size:11px;color:#FCA5A5;">${t('Top ↔ Bottom', '上下连通')}</div></div></div>
              <span style="width:16px;height:16px;border-radius:4px;background:#D93E2B;"></span>
            </div>
            <div class="cl-pedestal${!winner && turn === 2 ? ' is-active' : ''}">
              <div style="display:flex;align-items:center;gap:8px;">${avatarBadge(ctx, p2Name, 1, 34)}<div><div style="font-weight:800;font-size:14px;">${esc(p2Name)}</div><div style="font-size:11px;color:#5EEAD4;">${t('Left ↔ Right', '左右连通')}</div></div></div>
              <span style="width:16px;height:16px;border-radius:4px;background:#0D9488;"></span>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;">
            <button class="cl-chip${vsBot ? ' is-active' : ''}" id="hxBot" style="justify-content:center;">${t('vs Bot', '对战机器人')}</button>
            <button class="cl-chip${!vsBot ? ' is-active' : ''}" id="hxPvp" style="justify-content:center;">${t('2P Pass', '双人')}</button>
          </div>
          <button class="cl-btn cl-btn-sm cl-btn-primary" id="hxNew" style="width:100%;justify-content:center;">${winner ? t('Rematch', '再来一局') : t('Reset Board', '重开棋盘')}</button>
        </div>
      `;
      areaEl.innerHTML = arenaHtml(mainHtml, railHtml, ctx, game);
      areaEl.querySelector('#hxBot').onclick = () => { vsBot = true; init(); };
      areaEl.querySelector('#hxPvp').onclick = () => { vsBot = false; init(); };
      areaEl.querySelector('#hxNew').onclick = init;
      const hxRm = areaEl.querySelector('#hxRematch'); if (hxRm) hxRm.onclick = init;
      areaEl.querySelectorAll('.hx-cell').forEach((el) => {
        el.onclick = () => { if (!(vsBot && turn === 2)) place(Number(el.dataset.r), Number(el.dataset.c)); };
      });
    }
    init();
    return () => clean.dispose();
  };

  // E09 (8 Daily Chronicle Puzzles) extracted to preview/src/ui-engines-daily.js (V13).

  // =========================================================================
  // E10 — HOST UTILITIES & ICEBREAKER DECKS (8 variants)
  // =========================================================================

  window.CL_ENGINES['E10'] = function (areaEl, game, ctx) {
    const clean = createCleanup();
    const v = (game.engineConfig && game.engineConfig.variant) || 'wheel_spinner';
    const t = ctx.t;
    const esc = ctx.esc;

    // -----------------------------------------------------------------------
    // 1. wheel_spinner — Animated SVG Spinning Choice Wheel + Presets
    // -----------------------------------------------------------------------
    if (v === 'wheel_spinner') {
      const presets = (ctx.decks.wheels && ctx.decks.wheels.length) ? ctx.decks.wheels : [
        { name: 'Party Starter', options: ['Word Mole', 'Mind Dial', 'Flash Buzzer', 'Agent Grid', 'Daily Five', 'Choice Wheel'] },
      ];
      const sliceColors = ['#B8322A', '#D48806', '#1B6B52', '#245B8A', '#7A356B', '#B9470C', '#344B6E', '#8C2446'];
      const live = liveOf(ctx);
      const roleMode = liveRole(ctx);
      const isLiveHost = roleMode === 'host' && !!live;
      const isLiveCtrl = (roleMode === 'controller' || roleMode === 'audience') && !!live;
      const isLiveTv = roleMode === 'tv' && !!live;
      let presetIdx = 0, options = presets[0].options.slice(), rotation = 0, spinning = false, winner = '', history = [], newOpt = '', showBulk = false;
      let spinId = 0, spunByName = '', suspenseSaid = false, bulbPhase = 0, clapperAngle = 0, cwSeq = 0;

      function pushWheelSync(extra) {
        if (!isLiveHost) return;
        try {
          live.broadcastStage(game.slug || 'choice-wheel', Object.assign({
            options, spinning, spinId, targetRotDeg: rotation, winnerIdx: winner ? options.indexOf(winner) : -1, winner, spunByName, history: history.slice(0, 6),
          }, extra || {}));
        } catch (_) {}
      }

      function buildWheelSvg(opts, rotDeg) {
        const n = Math.max(2, opts.length);
        const cx = 150, cy = 150, r = 128;
        const step = (Math.PI * 2) / n;
        let slices = '', pegs = '', bulbs = '';
        for (let i = 0; i < n; i++) {
          const a0 = i * step - Math.PI / 2, a1 = a0 + step;
          const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
          const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
          const mid = a0 + step / 2;
          const tx = cx + r * 0.62 * Math.cos(mid), ty = cy + r * 0.62 * Math.sin(mid);
          const rawDeg = (mid * 180) / Math.PI;
          const normDeg = ((rawDeg % 360) + 360) % 360;
          const deg = (normDeg > 90 && normDeg < 270) ? rawDeg + 180 : rawDeg;
          const raw = String(opts[i] || '');
          const label = raw.length > 13 ? raw.slice(0, 12) + '…' : raw;
          slices += `<path d="M ${cx} ${cy} L ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${step > Math.PI ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z" fill="${sliceColors[i % sliceColors.length]}" stroke="#FFFDF9" stroke-width="2"/>`;
          slices += `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" fill="#FFFDF9" font-size="${n > 10 ? 9.5 : 11.5}" font-weight="800" text-anchor="middle" dominant-baseline="middle" transform="rotate(${deg.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)})">${esc(label)}</text>`;
          pegs += `<circle cx="${(cx + (r + 3.5) * Math.cos(a0)).toFixed(1)}" cy="${(cy + (r + 3.5) * Math.sin(a0)).toFixed(1)}" r="3.6" fill="#FDE68A" stroke="#1E1B18" stroke-width="1.2"/>`;
        }
        for (let b = 0; b < 24; b++) {
          const ang = (b * Math.PI * 2) / 24 - Math.PI / 2;
          bulbs += `<circle class="cl-marquee-bulb${b % 2 === 0 ? ' is-lit cl-bulb-even' : ' cl-bulb-odd'}" data-bi="${b}" cx="${(cx + (r + 13) * Math.cos(ang)).toFixed(1)}" cy="${(cy + (r + 13) * Math.sin(ang)).toFixed(1)}" r="3.7" fill="url(#cwBulbGlow)" stroke="#78350F" stroke-width="0.9"/>`;
        }
        return `<svg class="cl-wheel-svg" id="cwSvg" viewBox="0 0 300 300" width="480" height="480" style="width:min(460px,100%);height:auto;display:block;flex:0 0 auto;cursor:pointer;filter:drop-shadow(0 0 34px rgba(212,168,83,.32)) drop-shadow(0 24px 44px rgba(0,0,0,.58));">
          <defs>
            <radialGradient id="cwDomeSheen" cx="34%" cy="26%" r="72%">
              <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.26"/>
              <stop offset="40%" stop-color="#FFFFFF" stop-opacity="0.04"/>
              <stop offset="100%" stop-color="#000000" stop-opacity="0.26"/>
            </radialGradient>
            <linearGradient id="cwHubBrass" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#FDE68A"/><stop offset="50%" stop-color="#D4A853"/><stop offset="100%" stop-color="#8B5E1A"/>
            </linearGradient>
            <radialGradient id="cwBulbGlow" cx="42%" cy="38%" r="60%">
              <stop offset="0%" stop-color="#FFFBEB"/><stop offset="55%" stop-color="#FDE047"/><stop offset="100%" stop-color="#D97706"/>
            </radialGradient>
          </defs>
          <circle cx="${cx}" cy="${cy}" r="${r + 19}" fill="#171210" stroke="#9A6B26" stroke-width="2.4"/>
          <circle cx="${cx}" cy="${cy}" r="${r + 8.5}" fill="none" stroke="#D4A853" stroke-width="2"/>
          ${bulbs}
          <g id="cwRotor" style="transform:rotate(${rotDeg}deg);transform-origin:${cx}px ${cy}px;">
            ${slices}
            <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#cwDomeSheen)" pointer-events="none"/>
            <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#1E1B18" stroke-width="2"/>
            ${pegs}
          </g>
          <g id="cwHubBtn" style="cursor:pointer;">
            <circle cx="${cx}" cy="${cy}" r="24" fill="#FFFDF9" stroke="#1E1B18" stroke-width="3.2"/>
            <circle cx="${cx}" cy="${cy}" r="16" fill="url(#cwHubBrass)" stroke="#5B3910" stroke-width="1.8"/>
            <text x="${cx}" y="${cy + 1}" text-anchor="middle" dominant-baseline="middle" fill="#3B2508" font-size="7.5" font-weight="900" letter-spacing=".08em">${t('SPIN', '转')}</text>
          </g>
          <g id="cwClapper" style="transform-origin:${cx}px 14px;transform:rotate(0deg);">
            <path d="M ${cx - 10} 8 L ${cx + 10} 8 L ${cx + 2} 37 L ${cx - 2} 37 Z" fill="#DC2626" stroke="#FDE68A" stroke-width="1.8" stroke-linejoin="round"/>
            <circle cx="${cx}" cy="14" r="5.5" fill="url(#cwHubBrass)" stroke="#3B2508" stroke-width="1.6"/>
          </g>
        </svg>`;
      }

      function animateWheelTo(startRot, endRot, winIdx, actorName) {
        spinning = true;
        winner = '';
        suspenseSaid = false;
        const n = Math.max(2, options.length);
        const sliceDeg = 360 / n;
        const delta = endRot - startRot;
        const totalDur = 4400;
        const stage = areaEl.querySelector('.cl-wheel-stage');
        const rotor = areaEl.querySelector('#cwRotor');
        const clapper = areaEl.querySelector('#cwClapper');
        const btn = areaEl.querySelector('#cwSpin');
        const bulbsEls = areaEl.querySelectorAll('.cl-marquee-bulb');
        if (stage) stage.classList.add('is-spinning');
        if (btn) { btn.disabled = true; btn.textContent = t('Spinning…', '转动中…'); }
        const startTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
        let lastPeg = Math.floor((((startRot % 360) + 360) % 360) / sliceDeg);
        let prevAng = startRot;
        let lastBulb = 0;

        function easeOutQuint(x) { return 1 - Math.pow(1 - x, 4.1); }
        function finishSpin() {
          spinning = false;
          rotation = endRot;
          winner = options[winIdx] || options[0];
          history.unshift(winner);
          if (stage) stage.classList.remove('is-spinning');
          if (clapper) clapper.style.transform = 'rotate(0deg)';
          if (bulbsEls.length) bulbsEls.forEach((b) => b.classList.add('is-lit'));
          atmoBurst(ctx, areaEl.querySelector('#cwSvg') || areaEl, 'confetti');
          atmoShake(ctx, 4, 180);
          sfx(ctx, 'crowdCheer', 'win');
          hostQuip(ctx, 'celebrate', `${actorName ? actorName + ' spun: ' : ''}${winner}!`, `${actorName ? actorName + ' 转到了：' : ''}${winner}！`, { force: true });
          burst(ctx, areaEl);
          pushWheelSync();
          render();
        }
        function step(now) {
          if (!spinning) return;
          const elapsed = (now || Date.now()) - startTime;
          const p = Math.min(1, elapsed / totalDur);
          const ang = startRot + delta * easeOutQuint(p);
          const omega = Math.max(0, (ang - prevAng) / 16);
          prevAng = ang;
          const velNorm = Math.max(0, Math.min(1, omega / 2.2));
          if (rotor) rotor.style.transform = `rotate(${ang.toFixed(2)}deg)`;
          const curPeg = Math.floor(ang / sliceDeg);
          if (curPeg !== lastPeg) {
            lastPeg = curPeg;
            clapperAngle = -(14 + velNorm * 18);
            sfx(ctx, 'pegTick', 'tick', velNorm);
          }
          clapperAngle *= 0.78;
          if (clapper) clapper.style.transform = `rotate(${clapperAngle.toFixed(2)}deg)`;
          if (elapsed - lastBulb > (45 + (1 - velNorm) * 180) && bulbsEls.length) {
            lastBulb = elapsed;
            bulbPhase = (bulbPhase + 1) % 3;
            bulbsEls.forEach((b, bi) => b.classList.toggle('is-lit', bi % 3 === bulbPhase));
          }
          if (!suspenseSaid && p > 0.74) {
            suspenseSaid = true;
            hostQuip(ctx, 'suspense', 'Hold your breath… one more peg…', '屏住呼吸……再过一颗钉……');
          }
          if (p < 1) clean.raf(step);
          else finishSpin();
        }
        if (typeof requestAnimationFrame === 'function') clean.raf(step);
        else clean.setTimeout(finishSpin, 320);
      }

      function spin(actorName) {
        if (spinning || options.length < 2) return;
        const n = options.length;
        const winIdx = randInt(n);
        const sliceDeg = 360 / n;
        const startRot = rotation;
        const targetMod = (360 - (winIdx * sliceDeg + sliceDeg / 2)) % 360;
        const curMod = ((startRot % 360) + 360) % 360;
        const delta = ((targetMod - curMod + 360) % 360) + 360 * 5;
        const endRot = startRot + delta;
        rotation = endRot;
        spinId++;
        spunByName = actorName || '';
        sfx(ctx, 'spin');
        pushWheelSync({ spinning: true, targetRotDeg: endRot, startRotDeg: startRot, winnerIdx: winIdx });
        animateWheelTo(startRot, endRot, winIdx, spunByName);
      }

      function renderCtrlView() {
        areaEl.innerHTML = `<div class="cl-phone-ctrl">
          ${liveShell(live, { title: game.name, role: roleMode, t })}
          <div class="cl-panel" style="text-align:center;padding:24px 16px;">
            <div style="font-size:12px;font-weight:900;letter-spacing:.12em;color:#FBE4A2;margin-bottom:8px;">${winner ? t('LANDED ON', '结果已揭晓') : t('SHOW FLOOR WHEEL', '命运大转盘')}</div>
            <div style="font-family:var(--font-display,Georgia,serif);font-size:28px;font-weight:800;margin-bottom:16px;">${esc(winner || t('Ready to Spin!', '准备开转！'))}</div>
            ${roleMode === 'controller' ? `<button type="button" class="cl-btn cl-btn-lg cl-btn-accent" id="cwRemSpin" style="width:100%;min-height:68px;font-size:20px;font-weight:900;justify-content:center;"${spinning ? ' disabled' : ''}>${spinning ? t('Spinning…', '转动中…') : t('SPIN THE WHEEL!', '转动转盘！')}</button>` : ''}
            <div style="display:flex;gap:6px;margin-top:14px;">
              <input class="cl-input" id="cwRemNom" placeholder="${t('Nominate a slice…', '提名一个选项…')}" style="flex:1;min-width:0;">
              <button type="button" class="cl-btn cl-btn-primary cl-btn-sm" id="cwRemAdd">${t('Add', '添加')}</button>
            </div>
          </div>
        </div>`;
        const sb = areaEl.querySelector('#cwRemSpin');
        if (sb) sb.onclick = () => { live.sendControllerInput(game.slug || 'choice-wheel', 'spin', {}); haptic(ctx, 18); };
        const ab = areaEl.querySelector('#cwRemAdd');
        if (ab) ab.onclick = () => {
          const inp = areaEl.querySelector('#cwRemNom');
          const txt = (inp?.value || '').trim().slice(0, 22);
          if (!txt) return;
          live.sendControllerInput(game.slug || 'choice-wheel', 'nominate', { text: txt });
          inp.value = '';
          sfx(ctx, 'tap');
        };
      }

      if (isLiveHost) {
        clean.onLive('controller_input', (msg) => {
          if (!msg || (msg.gameId !== (game.slug || 'choice-wheel') && msg.gameId !== 'choice-wheel')) return;
          if (msg.action === 'spin') spin(msg.fromName || '');
          else if (msg.action === 'nominate' && msg.payload && msg.payload.text) {
            const txt = String(msg.payload.text).trim().slice(0, 22);
            if (txt && !spinning && options.length < 16) { options.push(txt); pushWheelSync(); render(); }
          }
        });
      }
      if (isLiveCtrl || isLiveTv) {
        clean.onLive('stage_sync', (msg) => {
          if (!msg || (msg.gameId !== (game.slug || 'choice-wheel') && msg.gameId !== 'choice-wheel') || !msg.state) return;
          if (typeof msg.seq === 'number' && msg.seq < cwSeq) return;
          cwSeq = msg.seq || cwSeq;
          const st = msg.state;
          if (Array.isArray(st.options) && st.options.length >= 2) options = st.options;
          if (st.winner !== undefined) winner = st.winner || '';
          if (Array.isArray(st.history)) history = st.history;
          if (st.spinning && st.spinId !== spinId && typeof st.targetRotDeg === 'number') {
            spinId = st.spinId;
            if (isLiveTv) { render(); animateWheelTo(st.startRotDeg || rotation, st.targetRotDeg, Math.max(0, st.winnerIdx || 0), st.spunByName || ''); }
            else { spinning = true; renderCtrlView(); }
            return;
          }
          spinning = !!st.spinning;
          if (isLiveTv) render(); else renderCtrlView();
        });
      }

      function render() {
        if (isLiveCtrl) { renderCtrlView(); return; }
        const fateTitle = vCopy(ctx, 'announcer.E10.wheelStop', 'Fate Has Spoken.', '命运已揭晓。');
        const mainHtml = `
          <div class="cl-wheel-stage" style="width:100%;display:flex;flex-direction:column;align-items:center;position:relative;margin:4px auto 12px;touch-action:pan-y;">
            ${buildWheelSvg(options, rotation)}
          </div>
          ${winner
            ? `<div class="cl-panel" id="cwWinner" style="max-width:440px;margin:0 auto 12px;text-align:center;background:#FEF3C7;border:1.5px solid #D4A853;border-radius:20px;box-shadow:0 0 34px rgba(212,168,83,.38), 0 14px 28px -8px rgba(0,0,0,.42), inset 0 0 0 1px rgba(212,168,83,.45);padding:16px 20px;">
                <div style="font-size:12px;font-weight:900;letter-spacing:.1em;text-transform:uppercase;color:#7D4E2D;">${ico(ctx, 'trophy')} ${esc(fateTitle)}</div>
                <div style="font-family:'Iowan Old Style',Georgia,serif;font-size:28px;font-weight:700;color:#0F172A;margin:6px 0 12px;">${esc(winner)}</div>
                <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">
                  ${options.length > 2 ? `<button type="button" class="cl-btn cl-btn-sm cl-btn-primary cl-btn-3d" id="cwRemoveSpin">${ico(ctx, 'trash')} ${t('Remove Winner & Spin Again', '移除中奖并再转')}</button>` : ''}
                  <button type="button" class="cl-btn cl-btn-sm cl-btn-gold cl-btn-3d" id="cwRecap">✦ ${t('Story Recap', '战绩卡片')}</button>
                </div>
              </div>`
            : `<div class="cl-status-banner" id="cwWinner" style="max-width:440px;margin:0 auto 12px;font-size:15px;font-weight:800;">${t('Tap the brass hub or flick the wheel to spin.', '点击中心黄铜轮毂或滑动转盘即可开转。')}</div>`}
          <div style="display:flex;justify-content:center;gap:10px;">
            <button class="cl-btn cl-btn-lg cl-btn-accent" id="cwSpin" style="min-width:220px;">${ico(ctx, 'spark')} ${winner ? vCopy(ctx, 'announcer.E10.spinAgain', 'Spin Again', '再转一次') : t('Spin Wheel', '转动转盘')}</button>
          </div>
        `;
        const railHtml = `
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Show Presets', '精选预设')}</div>
            <div class="cl-wheel-presets cl-preset-grid">
              ${presets.map((pr, i) => `<button type="button" class="cl-chip cl-preset-btn${i === presetIdx ? ' is-active' : ''}" data-wp="${i}" style="justify-content:center;text-align:center;min-height:38px;padding:6px 8px;font-size:12px;white-space:normal;line-height:1.25;">${esc(pr.name)}</button>`).join('')}
            </div>
          </div>
          <div class="cl-rail-block">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <div class="cl-rail-title" style="margin:0;">${t('Wheel Slices', '转盘选项')} (${options.length})</div>
              <button type="button" class="cl-btn cl-btn-sm cl-btn-ghost" id="cwBulkToggle">${showBulk ? t('Done', '完成') : t('Bulk Edit', '批量编辑')}</button>
            </div>
            ${showBulk
              ? `<textarea class="cl-input" id="cwTxt" rows="5" style="max-width:none;width:100%;font-family:inherit;margin-bottom:8px;">${esc(options.join('\n'))}</textarea><button class="cl-btn cl-btn-sm cl-btn-primary" id="cwApply" style="width:100%;justify-content:center;">${t('Apply Options', '应用选项')}</button>`
              : `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
                  ${options.map((o, i) => `<span class="cl-opt-chip">${esc(o)}${options.length > 2 ? ` <button type="button" data-rmo="${i}" aria-label="${t('Remove', '移除')} ${esc(o)}">×</button>` : ''}</span>`).join('')}
                </div>
                <div style="display:flex;gap:6px;">
                  <input class="cl-input" id="cwAddIn" value="${esc(newOpt)}" placeholder="${t('Add slice...', '添加选项...')}" style="flex:1;min-width:0;min-height:36px;padding:4px 10px;">
                  <button type="button" class="cl-btn cl-btn-sm cl-btn-primary" id="cwAddBtn">${t('Add', '添加')}</button>
                </div>`}
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Winner Podium History', '中奖历史')}</div>
            <div class="cl-feed-list">
              ${history.length
                ? history.slice(0, 6).map((w, i) => `<div class="cl-feed-item"><span style="opacity:.7;">#${i + 1}</span><strong>${esc(w)}</strong></div>`).join('')
                : `<div style="opacity:.6;font-size:12px;">${t('No spins yet — take the first turn.', '还没有转动记录。')}</div>`}
            </div>
          </div>
        `;
        areaEl.innerHTML = arenaHtml(mainHtml, railHtml, ctx, game);
        areaEl.querySelectorAll('[data-wp]').forEach((b) => {
          b.onclick = () => {
            if (spinning) return;
            presetIdx = Number(b.dataset.wp);
            options = presets[presetIdx].options.slice();
            winner = '';
            rotation = 0;
            pushWheelSync();
            render();
          };
        });
        areaEl.querySelector('#cwSpin').onclick = () => spin('');
        const wheelEl = areaEl.querySelector('#cwSvg');
        if (wheelEl) {
          let dragStartY = null;
          wheelEl.onpointerdown = (e) => { dragStartY = e.clientY; };
          wheelEl.onpointerup = (e) => { if (dragStartY !== null && Math.abs(e.clientY - dragStartY) > 22) spin(''); dragStartY = null; };
          wheelEl.onclick = () => spin('');
        }
        const rmSpin = areaEl.querySelector('#cwRemoveSpin');
        if (rmSpin) {
          rmSpin.onclick = () => {
            if (spinning || options.length <= 2) return;
            const idx = options.indexOf(winner);
            if (idx >= 0) options.splice(idx, 1);
            winner = '';
            pushWheelSync();
            render();
            clean.raf(() => clean.raf(() => spin('')));
          };
        }
        const cwRecap = areaEl.querySelector('#cwRecap');
        if (cwRecap) {
          cwRecap.onclick = () => victory(ctx, {
            slug: game.slug, engine: 'E10', gameName: game.name,
            headline: winner,
            statLabel: t('Slices Spun', '总转动次数'),
            statValue: String(history.length),
            awardTitle: t('Wheel of Fate', '命运之选'),
            highlights: history.slice(0, 4).map((w, i) => `#${i + 1} ${w}`),
            turnsUsed: history.length,
            streak: history.length,
            winnerName: winner,
          });
        }
        const bulkBtn = areaEl.querySelector('#cwBulkToggle');
        if (bulkBtn) bulkBtn.onclick = () => { showBulk = !showBulk; render(); };
        const applyBtn = areaEl.querySelector('#cwApply');
        if (applyBtn) applyBtn.onclick = () => {
          if (spinning) return;
          const lines = (areaEl.querySelector('#cwTxt').value || '').split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 14);
          if (lines.length >= 2) { options = lines; winner = ''; showBulk = false; render(); sfx(ctx, 'tap'); }
        };
        areaEl.querySelectorAll('[data-rmo]').forEach((b) => {
          b.onclick = () => {
            if (spinning || options.length <= 2) return;
            options.splice(Number(b.dataset.rmo), 1);
            winner = '';
            render();
          };
        });
        const addIn = areaEl.querySelector('#cwAddIn');
        if (addIn) {
          addIn.oninput = (e) => { newOpt = e.target.value; };
          addIn.onkeydown = (e) => {
            if (e.key === 'Enter' && newOpt.trim() && options.length < 14) {
              options.push(newOpt.trim()); newOpt = ''; render(); sfx(ctx, 'tap');
            }
          };
        }
        const addBtn = areaEl.querySelector('#cwAddBtn');
        if (addBtn) addBtn.onclick = () => {
          if (!spinning && newOpt.trim() && options.length < 14) {
            options.push(newOpt.trim()); newOpt = ''; render(); sfx(ctx, 'tap');
          }
        };
      }
      render();
      return () => clean.dispose();
    }

    // -----------------------------------------------------------------------
    // 2. team_split — Balanced 2–4 Team Randomizer + Copy Result
    // -----------------------------------------------------------------------
    if (v === 'team_split') {
      const teamColors = ['#F28B6D', '#5EEAD4', '#F4C35C', '#C4B5FD'];
      const teamGlows = ['rgba(242,139,109,0.22)', 'rgba(94,234,212,0.20)', 'rgba(244,195,92,0.22)', 'rgba(196,181,253,0.22)'];
      const teamMascots = [
        [t('Amber Foxes', '琥珀狐队')],
        [t('Mint Owls', '薄荷猫头鹰')],
        [t('Gold Badgers', '流金獾队')],
        [t('Violet Lynx', '暮紫山猫')],
      ];
      let raw = playersOf(ctx).join('\n'), numTeams = 2, groups = [], copied = false, avatarMap = new Map();
      function splitNow() {
        const parsed = raw.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
        avatarMap = new Map();
        parsed.forEach((n, idx) => { if (!avatarMap.has(n)) avatarMap.set(n, idx); });
        const names = ctx.shuffle(parsed);
        groups = Array.from({ length: numTeams }, () => []);
        names.forEach((n, i) => groups[i % numTeams].push(n));
        copied = false;
        sfx(ctx, 'shuffle');
        render();
      }
      function render() {
        const totalNamed = groups.reduce((a, g) => a + g.length, 0);
        const gridCls = numTeams === 3 ? ' is-3col' : (numTeams === 4 ? ' is-4col' : '');
        const mainHtml = `
          <div style="text-align:center;margin-bottom:14px;">
            <span style="font-size:11px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:rgba(247,240,228,.62);">${t('Broadcast Matchup Lineup', '随机分队公布台')} · ${totalNamed} ${t('Players', '人')} · ${numTeams} ${t('Squads', '队')}</span>
          </div>
          <div class="cl-team-stage-grid${gridCls}">
            ${groups.map((g, i) => `<div class="cl-team-card" style="--team-col:${teamColors[i % 4]};--team-glow:${teamGlows[i % 4]};">
              <div class="cl-team-card-glow" aria-hidden="true"></div>
              <div class="cl-team-card-head">
                <div>
                  <div class="cl-team-card-name">${t('Team', '队伍')} ${i + 1}</div>
                  <div class="cl-team-card-sub">${esc(teamMascots[i % 4][0])}</div>
                </div>
                <span class="cl-team-count-pill">${g.length} ${t(g.length === 1 ? 'member' : 'members', '人')}</span>
              </div>
              <div style="display:grid;gap:10px;position:relative;">${g.length ? g.map((m, mi) => `<div class="cl-team-member-row">
                <div style="display:flex;align-items:center;gap:12px;min-width:0;">${avatarBadge(ctx, m, avatarMap.has(m) ? avatarMap.get(m) : (i * 3 + mi), 36)}<strong style="font-size:16px;color:#F7F0E4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(m)}</strong></div>
                ${mi === 0 ? `<span class="cl-team-captain-badge">★ ${t('Captain', '队长')}</span>` : ''}
              </div>`).join('') : `<div style="padding:20px 14px;border-radius:14px;border:1px dashed rgba(247,240,228,0.18);text-align:center;font-size:13px;color:rgba(247,240,228,0.52);">${totalNamed === 0 ? t('Add player names to draft this squad.', '在右侧名单中添加玩家即可分队。') : t('No players assigned.', '本队暂无成员。')}</div>`}</div>
            </div>`).join('')}
          </div>
        `;
        const railHtml = `
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Roster Input', '玩家名单')} (${totalNamed})</div>
            <textarea class="cl-input" id="tsIn" rows="4" style="max-width:none;width:100%;margin-bottom:10px;">${esc(raw)}</textarea>
            <div style="display:flex;gap:6px;margin-bottom:10px;">
              ${[2, 3, 4].map((n) => `<button type="button" class="cl-chip${numTeams === n ? ' is-active' : ''}" data-tn="${n}" style="flex:1;justify-content:center;">${n} ${t('Teams', '队')}</button>`).join('')}
            </div>
            <button class="cl-btn cl-btn-primary" id="tsGo" style="width:100%;justify-content:center;margin-bottom:8px;">${ico(ctx, 'shuffle')} ${t('Split Teams', '随机分队')}</button>
            <button class="cl-btn cl-btn-ghost" id="tsCopy" style="width:100%;justify-content:center;"${totalNamed === 0 ? ' disabled' : ''}>${ico(ctx, 'copy')} ${copied ? t('Copied!', '已复制！') : t('Copy Teams', '复制名单')}</button>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Balance Check', '人数分布')}</div>
            <div style="font-size:12.5px;opacity:.78;">${groups.map((g, i) => `${t('T', '队')}${i + 1}: ${g.length}`).join(' · ')}</div>
          </div>
        `;
        areaEl.innerHTML = arenaHtml(mainHtml, railHtml, ctx, game);
        areaEl.querySelector('#tsIn').oninput = (e) => { raw = e.target.value; };
        areaEl.querySelectorAll('[data-tn]').forEach((b) => { b.onclick = () => { numTeams = Number(b.dataset.tn); splitNow(); }; });
        areaEl.querySelector('#tsGo').onclick = splitNow;
        areaEl.querySelector('#tsCopy').onclick = () => {
          const txt = groups.map((g, i) => `${t('Team', '队伍')} ${i + 1}: ${g.join(', ')}`).join('\n');
          try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {}); } catch (_) {}
          copied = true; render();
        };
      }
      splitNow();
      return () => clean.dispose();
    }

    // -----------------------------------------------------------------------
    // 3. bracket_tree — Clickable 4- or 8-Player Tournament Bracket
    // -----------------------------------------------------------------------
    if (v === 'bracket_tree') {
      let size = 4, rounds = [], champion = '';
      function seedBracket(sz) {
        size = sz;
        const ps = playersOf(ctx).slice();
        while (ps.length < sz) ps.push(`Player ${ps.length + 1}`);
        const first = ctx.shuffle(ps.slice(0, sz));
        rounds = [first];
        let len = sz / 2;
        while (len >= 1) { rounds.push(Array(len).fill('')); len = Math.floor(len / 2); }
        champion = '';
        render();
      }
      function advance(rIdx, pIdx) {
        const name = rounds[rIdx][pIdx];
        if (!name || rIdx + 1 >= rounds.length) return;
        const nextIdx = Math.floor(pIdx / 2);
        rounds[rIdx + 1][nextIdx] = name;
        // Clear downstream if re-picked
        for (let k = rIdx + 2; k < rounds.length; k++) {
          const di = Math.floor(nextIdx / Math.pow(2, k - (rIdx + 1)));
          rounds[k][di] = '';
        }
        champion = rounds[rounds.length - 1][0] || '';
        sfx(ctx, champion ? 'win' : 'tap');
        if (champion) {
          const rIdxRoster = playersOf(ctx).indexOf(champion);
          if (rIdxRoster >= 0) award(ctx, rIdxRoster, 5);
          sfx(ctx, 'fanfare', 'win');
          burst(ctx, areaEl);
          recMatch(ctx, game, { won: true, score: 5 });
          clean.setTimeout(() => victory(ctx, {
            gameName: game.name,
            headline: t('{champ} Is Champion!', '{champ} 勇夺总冠军！').replace('{champ}', champion),
            statLabel: t('Bracket Size', '赛制规模'),
            statValue: `${size} ${t('Players', '人')}`,
            awardTitle: t('Tournament Sovereign', '锦标王者'),
          }), 650);
        }
        render();
      }
      function render() {
        const mainHtml = `
          <section class="cl-bracket-banner" aria-label="${t('Full tournament bracket website', '完整赛程签表工具')}">
            <div class="cl-bracket-banner-copy">
              <span class="cl-bracket-banner-kicker">${t('Full Bracket Website · 4–32 Teams', '完整淘汰赛签表 · 支持 4–32 支队伍')}</span>
              <p><strong>${t('Need a full tournament bracket website?', '需要完整的 4–32 队淘汰赛签表？')}</strong>${t('Build 4, 8, 16, or 32-team single-elimination brackets with custom rosters, shuffle seeds, share links, and PNG export — 100% free, no sign-in.', '支持自定义队名、随机抽签、URL 分享与导出 PNG 图片，免费免登录。')}</p>
            </div>
            <a class="cl-bracket-banner-cta" href="/bracket-generator/">${t('Open Tournament Bracket Generator', '打开完整淘汰赛签表生成器')}</a>
          </section>
          ${champion ? `<div class="cl-status-banner" style="margin-bottom:16px;background:linear-gradient(135deg,#FEF3C7,#FDE68A);color:#181123;font-size:19px;font-weight:900;text-align:center;">${ico(ctx, 'trophy')} ${t('Champion', '总冠军')}: ${esc(champion)}!</div>` : `<div class="cl-status-banner" style="margin-bottom:16px;text-align:center;">${t('Tap any player to advance them to the next round!', '点击获胜选手将其晋级下一轮！')}</div>`}
          <div class="cl-bracket-grid" style="display:flex;gap:0;overflow-x:auto;padding:12px 4px;">
            ${rounds.map((arr, ri) => `<div style="flex:1;min-width:155px;display:flex;flex-direction:column;justify-content:space-around;gap:12px;padding-right:${ri < rounds.length - 1 ? 24 : 0}px;position:relative;">
              <div style="font-size:11px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;text-align:center;color:${ri === rounds.length - 1 ? '#F4C35C' : 'var(--cl-muted)'};margin-bottom:6px;">${ri === rounds.length - 1 ? '★ ' + t('Champion', '冠军') : ri === rounds.length - 2 ? t('Final', '决赛') : `${t('Round', '第')} ${ri + 1}`}</div>
              ${arr.map((name, pi) => `<div style="position:relative;display:flex;align-items:center;">
                <button type="button" class="cl-panel" data-br="${ri}-${pi}"${!name || ri === rounds.length - 1 ? ' disabled' : ''} style="width:100%;padding:13px 14px;text-align:center;font-weight:800;font-size:15px;cursor:${name && ri < rounds.length - 1 ? 'pointer' : 'default'};border:1.5px solid ${ri === rounds.length - 1 && name ? '#F4C35C' : (name ? 'rgba(244,195,92,.32)' : 'var(--cl-border)')};border-radius:14px;background:${ri === rounds.length - 1 && name ? 'linear-gradient(145deg,#FEF3C7,#F59E0B)' : 'var(--cl-card)'};color:${ri === rounds.length - 1 && name ? '#181123' : 'var(--cl-ink)'};">${esc(name || '—')}</button>
                ${ri < rounds.length - 1 ? `<svg aria-hidden="true" viewBox="0 0 24 44" style="position:absolute;right:-24px;width:24px;height:44px;pointer-events:none;"><path class="cl-bracket-connector" d="M 0 22 C 12 22, 12 22, 24 22" style="${name ? 'opacity:0.95;stroke:#FDE047;' : 'opacity:0.32;'}"/></svg>` : ''}
              </div>`).join('')}
            </div>`).join('')}
          </div>
        `;
        const railHtml = `
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Tournament Size', '赛制规模')}</div>
            <div style="display:flex;gap:8px;margin-bottom:10px;">
              <button class="cl-chip${size === 4 ? ' is-active' : ''}" id="bk4" style="flex:1;justify-content:center;">4 ${t('Players', '人赛')}</button>
              <button class="cl-chip${size === 8 ? ' is-active' : ''}" id="bk8" style="flex:1;justify-content:center;">8 ${t('Players', '人赛')}</button>
            </div>
            <button class="cl-btn cl-btn-accent" id="bkShuf" style="width:100%;justify-content:center;">${ico(ctx, 'shuffle')} ${t('Reseed Bracket', '重抽签位')}</button>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Crown Status', '冠军归属')}</div>
            <div style="font-size:15px;font-weight:800;color:${champion ? '#F4C35C' : 'var(--cl-muted)'};">${champion ? '★ ' + esc(champion) : t('In progress…', '激战中……')}</div>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('4–32 Team Export', '4–32 队导出')}</div>
            <p style="margin:0 0 8px;font-size:12.5px;line-height:1.45;color:var(--cl-muted);">${t('Want custom team names, shareable links, or a PNG bracket sheet?', '需要自定义队名、分享链接或导出 PNG 图片？')}</p>
            <a class="cl-btn cl-btn-sm" href="/bracket-generator/" style="width:100%;justify-content:center;text-decoration:none;">${t('Full Bracket Generator', '完整签表生成器')}</a>
          </div>
        `;
        areaEl.innerHTML = arenaHtml(mainHtml, railHtml, ctx, game);
        areaEl.querySelector('#bk4').onclick = () => seedBracket(4);
        areaEl.querySelector('#bk8').onclick = () => seedBracket(8);
        areaEl.querySelector('#bkShuf').onclick = () => seedBracket(size);
        areaEl.querySelectorAll('[data-br]').forEach((b) => {
          b.onclick = () => { const [ri, pi] = b.dataset.br.split('-').map(Number); advance(ri, pi); };
        });
      }
      seedBracket(4);
      return () => clean.dispose();
    }

    // -----------------------------------------------------------------------
    // 4. scoreboard — High-Contrast Party TV Scoreboard synced with roster
    // -----------------------------------------------------------------------
    if (v === 'scoreboard') {
      function render() {
        const ps = playersOf(ctx);
        const sc = scoresOf(ctx);
        const ranked = ps.map((name, i) => ({ name, i, score: sc[i] })).sort((a, b) => b.score - a.score);
        const maxSc = Math.max(1, ...ranked.map((r) => Math.max(0, r.score)));
        const totalPts = ranked.reduce((a, r) => a + r.score, 0);
        const leader = ranked[0];
        const mainHtml = `
          <div class="cl-tv-scoreboard" style="display:grid;gap:12px;">
            ${ranked.map((row, rank) => {
              const barPct = Math.max(4, Math.round((Math.max(0, row.score) / maxSc) * 100));
              return `<div class="cl-panel" style="display:flex;flex-direction:column;gap:10px;border:1.5px solid ${rank === 0 ? '#F4C35C' : 'var(--cl-border-strong)'};border-radius:18px;background:${rank === 0 ? 'linear-gradient(135deg,#FEF3C7,#FDE68A)' : 'var(--cl-card)'};color:${rank === 0 ? '#181123' : 'var(--cl-ink)'};box-shadow:0 12px 26px -10px rgba(0,0,0,.4);">
                <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
                  <div style="display:flex;align-items:center;gap:12px;">
                    <span style="width:36px;height:36px;border-radius:50%;background:${rank === 0 ? '#B45309' : rank === 1 ? '#475569' : rank === 2 ? '#92400E' : 'rgba(255,255,255,.10)'};color:#FFFFFF;display:inline-flex;align-items:center;justify-content:center;font-weight:900;font-size:13px;">${rank === 0 ? '★' : '#' + (rank + 1)}</span>
                    ${avatarBadge(ctx, row.name, row.i, 38)}
                    <span style="font-family:var(--font-display,Georgia,serif);font-size:22px;font-weight:700;">${esc(row.name)}</span>
                  </div>
                  <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                    <button class="cl-btn cl-btn-sm" data-sd="${row.i}" data-pts="-1" style="background:${rank === 0 ? 'rgba(24,17,35,.12)' : 'rgba(255,255,255,.08)'};color:inherit;border:0;">−1</button>
                    <span style="min-width:54px;text-align:center;font-family:var(--font-display,Georgia,serif);font-size:30px;font-weight:800;font-variant-numeric:tabular-nums;">${row.score}</span>
                    <button class="cl-btn cl-btn-sm cl-btn-primary" data-sd="${row.i}" data-pts="1">+1</button>
                    <button class="cl-btn cl-btn-sm" data-sd="${row.i}" data-pts="5" style="background:#F4C35C;color:#181123;border:0;font-weight:800;">+5</button>
                    <button class="cl-btn cl-btn-sm" data-sd="${row.i}" data-pts="10" style="background:${rank === 0 ? '#181123' : 'rgba(255,255,255,.12)'};color:#FFFDF7;border:0;">+10</button>
                  </div>
                </div>
                <div style="height:6px;border-radius:999px;background:${rank === 0 ? 'rgba(24,17,35,.12)' : 'rgba(255,255,255,.08)'};overflow:hidden;">
                  <div style="height:100%;width:${barPct}%;border-radius:999px;background:${rank === 0 ? '#B45309' : '#F4C35C'};transition:width .3s ease;"></div>
                </div>
              </div>`;
            }).join('')}
          </div>
        `;
        const railHtml = `
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Current Leader', '当前榜首')}</div>
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px;">
              ${leader ? avatarBadge(ctx, leader.name, leader.i, 36) : ''}
              <div>
                <div style="font-family:var(--font-display,Georgia,serif);font-size:20px;font-weight:700;">${leader ? esc(leader.name) : '—'}</div>
                <div style="font-size:12px;opacity:.72;">${leader ? `${leader.score} ${t('pts', '分')}` : ''}</div>
              </div>
            </div>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Session Total', '总计分数')}</div>
            <div style="font-family:var(--font-display,Georgia,serif);font-size:38px;font-weight:800;color:#F4C35C;font-variant-numeric:tabular-nums;">${totalPts}</div>
            <div style="font-size:12px;opacity:.7;">${t('Synced live with the room roster.', '与客厅房间名单实时同步。')}</div>
          </div>
        `;
        areaEl.innerHTML = arenaHtml(mainHtml, railHtml, ctx, game);
        areaEl.querySelectorAll('[data-sd]').forEach((b) => {
          b.onclick = () => { award(ctx, Number(b.dataset.sd), Number(b.dataset.pts)); sfx(ctx, 'tap'); render(); };
        });
      }
      render();
      return () => clean.dispose();
    }

    // -----------------------------------------------------------------------
    // 5. timer_dice — Configurable Countdown Timer + Multi-Sided Dice Roller
    // -----------------------------------------------------------------------
    if (v === 'timer_dice') {
      let preset = 60, timeLeft = 60, running = false, timerId = null;
      let sides = 6, count = 2, rolls = [3, 5];
      function stop() { if (timerId) { clean.clearInterval(timerId); timerId = null; } running = false; }
      function toggle() {
        if (running) { stop(); render(); return; }
        if (timeLeft <= 0) timeLeft = preset;
        running = true;
        timerId = clean.setInterval(() => {
          timeLeft--;
          if (timeLeft <= 5 && timeLeft > 0) sfx(ctx, 'tick');
          if (timeLeft <= 0) { stop(); sfx(ctx, 'buzz'); burst(ctx, areaEl); }
          render();
        }, 1000);
        render();
      }
      function rollDice() {
        rolls = Array.from({ length: count }, () => 1 + randInt(sides));
        sfx(ctx, 'spin');
        render();
      }
      function render() {
        const sum = rolls.reduce((a, b) => a + b, 0);
        const pctLeft = Math.max(0, Math.min(1, timeLeft / Math.max(1, preset)));
        const rRing = 62, cRing = 2 * Math.PI * rRing;
        const mainHtml = `
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;align-items:stretch;">
            <div class="cl-panel" style="text-align:center;padding:24px 18px;display:flex;flex-direction:column;justify-content:center;align-items:center;">
              <div style="font-weight:900;font-size:12px;text-transform:uppercase;letter-spacing:.1em;opacity:.75;margin-bottom:14px;">${ico(ctx, 'clock')} ${t('Party Timer', '派对倒计时')}</div>
              <div style="position:relative;width:152px;height:152px;display:flex;align-items:center;justify-content:center;margin-bottom:16px;">
                <svg viewBox="0 0 152 152" width="152" height="152" style="transform:rotate(-90deg);position:absolute;inset:0;">
                  <circle cx="76" cy="76" r="${rRing}" fill="none" stroke="rgba(247,240,228,.12)" stroke-width="8"/>
                  <circle cx="76" cy="76" r="${rRing}" fill="none" stroke="${timeLeft <= 10 ? '#E05242' : '#F4C35C'}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${cRing.toFixed(1)}" stroke-dashoffset="${(cRing * (1 - pctLeft)).toFixed(1)}" style="transition:stroke-dashoffset .35s ease;"/>
                </svg>
                <span style="font-family:var(--font-display,Georgia,serif);font-size:40px;font-weight:700;font-variant-numeric:tabular-nums;color:${timeLeft <= 10 ? '#FCA5A5' : 'var(--cl-ink)'};">${fmtTime(timeLeft)}</span>
              </div>
              <div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-bottom:14px;">
                ${[15, 30, 60, 90, 120].map((s) => `<button type="button" class="cl-chip${preset === s ? ' is-active' : ''}" data-tp="${s}">${s}s</button>`).join('')}
              </div>
              <div style="display:flex;gap:8px;justify-content:center;">
                <button class="cl-btn cl-btn-primary" id="tdStart" style="min-width:110px;">${running ? t('Pause', '暂停') : t('Start', '开始')}</button>
                <button class="cl-btn cl-btn-ghost" id="tdReset">${t('Reset', '重置')}</button>
              </div>
            </div>
            <div class="cl-panel" style="text-align:center;padding:24px 18px;display:flex;flex-direction:column;justify-content:center;">
              <div style="font-weight:900;font-size:12px;text-transform:uppercase;letter-spacing:.1em;opacity:.75;margin-bottom:14px;">${ico(ctx, 'dice')} ${t('Polyhedral Dice Roller', '多面骰子工具')}</div>
              <div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-bottom:10px;">
                ${[4, 6, 8, 10, 12, 20].map((s) => `<button type="button" class="cl-chip${sides === s ? ' is-active' : ''}" data-ds="${s}">d${s}</button>`).join('')}
              </div>
              <div style="display:flex;gap:8px;justify-content:center;align-items:center;margin-bottom:14px;">
                <span style="font-size:12px;font-weight:700;opacity:.78;">${t('Count', '数量')}:</span>
                <button class="cl-btn cl-btn-sm cl-btn-ghost" id="tdDec">−</button>
                <strong style="min-width:22px;">${count}</strong>
                <button class="cl-btn cl-btn-sm cl-btn-ghost" id="tdInc">+</button>
              </div>
              <div class="cl-dice-tray" style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;align-items:center;min-height:84px;padding:16px;border-radius:18px;background:radial-gradient(ellipse at 50% 40%,#1C5A44,#0E2E24);border:2px solid rgba(200,155,66,.45);margin-bottom:14px;">
                ${rolls.map((val) => sides === 6 ? dieSvg(val, 56) : `<div style="width:56px;height:56px;border-radius:14px;border:2px solid #F4C35C;background:linear-gradient(145deg,#FFFDF7,#E7DEC8);color:#181123;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:var(--font-display,Georgia,serif);font-weight:800;font-size:22px;box-shadow:0 10px 20px -6px rgba(0,0,0,.5);">${val}<span style="font-size:9px;font-family:var(--font-body,sans-serif);opacity:.65;">d${sides}</span></div>`).join('')}
              </div>
              <button class="cl-btn cl-btn-accent" id="tdRoll" style="align-self:center;min-width:160px;">${t(`Roll ${count}d${sides}`, `掷 ${count}d${sides}`)}</button>
            </div>
          </div>
        `;
        const railHtml = `
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Latest Dice Total', '当前点数总和')}</div>
            <div style="font-family:var(--font-display,Georgia,serif);font-size:48px;font-weight:800;color:#F4C35C;font-variant-numeric:tabular-nums;">${sum}</div>
            <div style="font-size:12px;opacity:.7;">${count}d${sides} → [${rolls.join(', ')}]</div>
          </div>
          <div class="cl-rail-block">
            <div class="cl-rail-title">${t('Host Tip', '主持小贴士')}</div>
            <div style="font-size:12.5px;line-height:1.5;opacity:.78;">${t('Pair the ring clock with tabletop games or charades rounds. Up to 6 dice from d4 to d20.', '可为任何桌游或比划猜词计时，支持 1–6 颗 d4 至 d20 多面骰。')}</div>
          </div>
        `;
        areaEl.innerHTML = arenaHtml(mainHtml, railHtml, ctx, game);
        areaEl.querySelectorAll('[data-tp]').forEach((b) => { b.onclick = () => { stop(); preset = Number(b.dataset.tp); timeLeft = preset; render(); }; });
        areaEl.querySelector('#tdStart').onclick = toggle;
        areaEl.querySelector('#tdReset').onclick = () => { stop(); timeLeft = preset; render(); };
        areaEl.querySelectorAll('[data-ds]').forEach((b) => { b.onclick = () => { sides = Number(b.dataset.ds); rollDice(); }; });
        areaEl.querySelector('#tdDec').onclick = () => { count = Math.max(1, count - 1); rollDice(); };
        areaEl.querySelector('#tdInc').onclick = () => { count = Math.min(6, count + 1); rollDice(); };
        areaEl.querySelector('#tdRoll').onclick = rollDice;
      }
      render();
      return () => clean.dispose();
    }

    // -----------------------------------------------------------------------
    // 6. charades_deck, 7. never_ever, 8. truth_dare — Tactile Stacked Decks
    // -----------------------------------------------------------------------
    const charadesPool = ctx.shuffle(deckListOf(ctx, 'charades', 'charadesZh', ['Flipping a giant pancake']));
    const neverPool = ctx.shuffle(
      (ctx.lang === 'zh' && Array.isArray(ctx.decks.neverEverZh) && ctx.decks.neverEverZh.length)
        ? ctx.decks.neverEverZh
        : deckListOf(ctx, 'neverEver', 'neverHaveIEverZh', ['Never have I ever missed a train.'])
    );
    const truthsPool = ctx.shuffle(deckListOf(ctx, 'truths', 'truthsZh', ['What comfort food do you love?']));
    const daresPool = ctx.shuffle(deckListOf(ctx, 'dares', 'daresZh', ['Do a dramatic movie-trailer intro.']));

    let spice = ['cozy', 'funny', 'bold'].includes(String(hr(ctx, 'spice', 'cozy'))) ? String(hr(ctx, 'spice', 'cozy')) : 'cozy';
    const SPICE_EXTRA = {
      cozy: {
        charades: ['Brewing morning coffee', 'Folding a cozy blanket', 'Watering window plants', 'Reading a rainy-day book'],
        never: ['Never have I ever fallen asleep during a cozy movie.', 'Never have I ever baked cookies from scratch at midnight.'],
        truth: ['What small comfort instantly improves your day?', 'Which childhood game still makes you smile?'],
        dare: ['Give everyone in the room a genuine 5-word compliment.', 'Hum your favorite relaxing tune for 10 seconds.'],
      },
      funny: {
        charades: ['Stepping on a wet sock', 'Fighting an umbrella in the wind', 'Pretending to know a song lyric'],
        never: ['Never have I ever waved back at someone waving behind me.', 'Never have I ever searched for my glasses while wearing them.'],
        truth: ['What is the funniest harmless typo you ever sent?', 'Which ridiculous fashion trend did you secretly love?'],
        dare: ['Read the next card like a dramatic movie trailer narrator.', 'Give a 10-second weather forecast for your couch.'],
      },
      bold: {
        charades: ['Walking a red carpet like royalty', 'Accepting a surprise lifetime award', 'Dramatically revealing a secret plot twist'],
        never: ['Never have I ever changed plans last second for an adventure.', 'Never have I ever performed karaoke completely unafraid.'],
        truth: ['What is your boldest hot take about food or movies?', 'What dream trip would you book tomorrow if time vanished?'],
        dare: ['Strike a legendary album-cover pose for 5 seconds.', 'Deliver a 15-second victory speech thanking your snacks.'],
      },
    };
    let idx = 0, flipped = true, tdMode = 'truth', donePts = 0, iHaveCount = 0, neverCount = 0, timerLeft = 60, timerOn = false, tId = null;

    function poolWithSpice(base, kind) {
      if (ctx.lang === 'zh') return base;
      const bonus = (SPICE_EXTRA[spice] && SPICE_EXTRA[spice][kind]) || [];
      return [...bonus, ...base];
    }

    function currentPrompt() {
      if (v === 'never_ever') { const arr = poolWithSpice(neverPool, 'never'); return arr[idx % arr.length]; }
      if (v === 'truth_dare') {
        const arr = tdMode === 'truth' ? poolWithSpice(truthsPool, 'truth') : poolWithSpice(daresPool, 'dare');
        return arr[idx % arr.length];
      }
      const arr = poolWithSpice(charadesPool, 'charades');
      return arr[idx % arr.length];
    }

    function stopT() { if (tId) { clean.clearInterval(tId); tId = null; } timerOn = false; }

    function render() {
      const tag = v === 'never_ever'
        ? t('NEVER HAVE I EVER', '我从来没有')
        : v === 'truth_dare'
          ? (tdMode === 'truth' ? t('TRUTH', '真心话') : t('DARE', '大冒险'))
          : t('ACT IT OUT', '比划猜词');
      const accent = v === 'truth_dare' && tdMode === 'dare' ? '#B8322A' : v === 'never_ever' ? '#245B8A' : '#1B6B52';
      const mainHtml = `
        <div style="display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <div style="display:inline-flex;gap:4px;padding:3px;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid rgba(244,195,92,.25);" role="group" aria-label="${t('Spice level', '尺度风格')}">
            ${[['cozy', t('Cozy', '温馨')], ['funny', t('Funny', '搞笑')], ['bold', t('Bold', '大胆')]].map(([sv, sl]) =>
              `<button type="button" class="cl-chip${spice === sv ? ' is-active' : ''}" data-spice="${sv}" style="min-height:30px;padding:0 11px;font-size:12px;">${sl}</button>`
            ).join('')}
          </div>
          ${v === 'truth_dare' ? `<div style="display:flex;gap:6px;">
            <button class="cl-chip${tdMode === 'truth' ? ' is-active' : ''}" id="tdTruth">${t('Truth', '真心话')}</button>
            <button class="cl-chip${tdMode === 'dare' ? ' is-active' : ''}" id="tdDare">${t('Dare', '大冒险')}</button>
            <button class="cl-btn cl-btn-sm" id="tdRand">${ico(ctx, 'shuffle')} ${t('Random', '随机')}</button>
          </div>` : ''}
          ${v === 'charades_deck' ? `<div style="display:flex;gap:8px;align-items:center;">
            <span class="cl-pill" style="font-variant-numeric:tabular-nums;font-weight:800;">${fmtTime(timerLeft)}</span>
            <button class="cl-btn cl-btn-sm cl-btn-primary cl-btn-3d" id="chTmr">${timerOn ? t('Pause', '暂停') : t('60s Timer', '60s 计时')}</button>
          </div>` : ''}
        </div>
        <div class="cl-deck-stack" style="position:relative;max-width:520px;width:100%;margin:16px auto 26px;">
          <div class="cl-deck-card${flipped ? ' cl-card-flip-in' : ''}" id="dkCard" style="position:relative;z-index:2;min-height:240px;padding:34px 28px;border-radius:26px;border:1px solid rgba(27,21,37,.12);background:linear-gradient(170deg,#FFFDF9,#F6EFE2);color:#181123;box-shadow:0 26px 52px -12px rgba(0,0,0,.58);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;cursor:pointer;overflow:hidden;">
            <span aria-hidden="true" style="position:absolute;top:0;left:0;right:0;height:6px;background:${accent};"></span>
            <div style="font-size:11.5px;font-weight:900;letter-spacing:.14em;color:${accent};margin-bottom:12px;">${tag} · ${spice.toUpperCase()}</div>
            <div style="font-family:var(--font-display,Georgia,serif);font-size:clamp(24px,3.6vw,34px);font-weight:700;line-height:1.22;">${flipped ? esc(currentPrompt()) : t('Tap card to reveal prompt!', '点击翻开卡片提示！')}</div>
          </div>
        </div>
        ${v === 'never_ever' ? `<div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
          <button class="cl-btn" id="neHave">${t('I Have!', '我有过')} (${iHaveCount})</button>
          <button class="cl-btn" id="neNever">${t('Never', '从未')} (${neverCount})</button>
        </div>` : ''}
        <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
          <button class="cl-btn cl-btn-lg" id="dkSkip">${t('Next / Skip', '下一张')}</button>
          <button class="cl-btn cl-btn-lg cl-btn-primary" id="dkDone">${ico(ctx, 'check')} ${t('Done (+1)', '完成 (+1)')}</button>
        </div>
      `;
      const railHtml = `
        <div class="cl-rail-block">
          <div class="cl-rail-title">${t('Deck Progress', '抽卡进度')}</div>
          <div class="cl-tower-score">
            <div class="cl-tower-box" style="background:rgba(244,195,92,0.14);color:#F8D67D;border-color:rgba(244,195,92,0.42);"><div style="font-size:10.5px;font-weight:800;text-transform:uppercase;">${t('Card', '卡片')}</div><div class="cl-tower-num">#${idx + 1}</div></div>
            <div class="cl-tower-box" style="background:rgba(255,255,255,0.06);color:#FAF5EC;border-color:rgba(255,255,255,0.18);"><div style="font-size:10.5px;font-weight:800;text-transform:uppercase;">${t('Done', '得分')}</div><div class="cl-tower-num">${donePts}</div></div>
          </div>
        </div>
        <div class="cl-rail-block">
          <div class="cl-rail-title">${t('Room Guide', '玩法说明')}</div>
          <div style="font-size:12.5px;line-height:1.5;opacity:.78;">${t('Tap the card face to hide or reveal the prompt. Pass the screen around the couch and score +1 for each completed card.', '点击卡面隐藏或揭晓题目，轮流传递手机或投屏，每完成一张计 +1 分。')}</div>
        </div>
      `;
      areaEl.innerHTML = arenaHtml(mainHtml, railHtml, ctx, game);
      areaEl.querySelector('#dkCard').onclick = () => { flipped = !flipped; sfx(ctx, 'cardSlap', 'flip'); render(); };
      areaEl.querySelectorAll('[data-spice]').forEach((b) => { b.onclick = () => { spice = b.dataset.spice; idx = 0; flipped = true; sfx(ctx, 'tap'); render(); }; });
      areaEl.querySelector('#dkSkip').onclick = () => { idx++; flipped = true; iHaveCount = 0; neverCount = 0; sfx(ctx, 'flip'); render(); };
      areaEl.querySelector('#dkDone').onclick = () => { donePts++; award(ctx, 0, 1); idx++; flipped = true; iHaveCount = 0; neverCount = 0; sfx(ctx, 'win'); render(); };
      const tb = areaEl.querySelector('#tdTruth'), db = areaEl.querySelector('#tdDare'), rb = areaEl.querySelector('#tdRand');
      if (tb) tb.onclick = () => { tdMode = 'truth'; idx++; flipped = true; render(); };
      if (db) db.onclick = () => { tdMode = 'dare'; idx++; flipped = true; render(); };
      if (rb) rb.onclick = () => { tdMode = Math.random() < 0.5 ? 'truth' : 'dare'; idx++; flipped = true; sfx(ctx, 'shuffle'); render(); };
      const nh = areaEl.querySelector('#neHave'), nn = areaEl.querySelector('#neNever');
      if (nh) nh.onclick = () => { iHaveCount++; sfx(ctx, 'tap'); render(); };
      if (nn) nn.onclick = () => { neverCount++; sfx(ctx, 'tap'); render(); };
      const ch = areaEl.querySelector('#chTmr');
      if (ch) ch.onclick = () => {
        if (timerOn) { stopT(); render(); return; }
        if (timerLeft <= 0) timerLeft = 60;
        timerOn = true;
        tId = clean.setInterval(() => {
          timerLeft--;
          if (timerLeft <= 5 && timerLeft > 0) sfx(ctx, 'tick');
          if (timerLeft <= 0) { stopT(); sfx(ctx, 'buzz'); burst(ctx, areaEl); }
          render();
        }, 1000);
        render();
      };
    }
    render();
    return () => clean.dispose();
  };
})();
