/* ==========================================================================
   CouchLobby — AI Custom Party Pack & Inside-Joke Round Studio
   Self-mounting, zero-PII, offline-resilient parlor deck controller.
   Zero dependency edits to lobby.js or design-system.css.
   ========================================================================== */
(function (global) {
  'use strict';

  var STUDIO_ID = 'clAiPartyPackStudio';
  var TRIGGER_ID = 'clSalonAiTrigger';
  var API_ENDPOINT = '/api/ai-party-pack';

  var PRESETS = [
    {
      id: 'rooftop-30th',
      label: 'Birthday Roast PG',
      meta: '10 players · Roast PG',
      occasion: "Maya's Rooftop 30th Birthday",
      groupVibe: 'Old College Friends',
      insideJokes: ['burned lasagna', 'always late to airport', '2am karaoke duet'],
      playerCount: 10,
      tone: 'roast-pg'
    },
    {
      id: 'design-friday',
      label: 'Remote Friday Zoom',
      meta: '8 players · Cozy PG',
      occasion: 'Remote Design Team Friday',
      groupVibe: 'Distributed Design Crew',
      insideJokes: ['Slack mute fail', 'Figma cursor traffic jam', '4:58pm quick call'],
      playerCount: 8,
      tone: 'cozy-pg'
    },
    {
      id: 'holiday-siblings',
      label: 'Holiday Sibling Table',
      meta: '12 players · Roast PG',
      occasion: 'Holiday Sibling Table',
      groupVibe: 'Siblings & Cousins',
      insideJokes: ['thermostat treaty', 'last warm dinner roll', 'board-game rules coup'],
      playerCount: 12,
      tone: 'roast-pg'
    },
    {
      id: 'new-hire-icebreaker',
      label: 'New-Hire Icebreaker',
      meta: '10 players · Cozy PG',
      occasion: 'New-Hire Welcome Icebreaker',
      groupVibe: 'Cross-Functional Team',
      insideJokes: ['first-week acronym overload', 'mystery desk coffee mug', 'calendar invite bingo'],
      playerCount: 10,
      tone: 'cozy-pg'
    }
  ];

  var VIBE_SUGGESTIONS = [
    'Old College Friends',
    'Distributed Design Crew',
    'Siblings & Cousins',
    'Couples & Close Friends'
  ];

  var PLAYER_PILLS = [4, 8, 10, 12, 16, 17, 20, 32, 33];
  var LIVE_ROOM_FREE_CAP = 16;
  var LIVE_ROOM_PASS_CAP = 32;

  // Exact games-registry.ts mirror for live-synced & custom-deck-compatible games
  var REGISTRY_LIVE_GAMES = [
    { slug: 'split-dilemma', name: 'Split Dilemma', minPlayers: 2, maxPlayers: 20, engine: 'E02', deckCompatible: true },
    { slug: 'hot-take-court', name: 'Hot-Take Court', minPlayers: 3, maxPlayers: 16, engine: 'E02', deckCompatible: true },
    { slug: 'most-likely-deck', name: 'Most Likely Deck', minPlayers: 3, maxPlayers: 16, engine: 'E02', deckCompatible: true },
    { slug: 'wit-duel', name: 'Wit Duel', minPlayers: 3, maxPlayers: 12, engine: 'E02', deckCompatible: true },
    { slug: 'word-mole', name: 'Word Mole', minPlayers: 3, maxPlayers: 12, engine: 'E01', deckCompatible: true },
    { slug: 'quick-sketch', name: 'Quick Sketch', minPlayers: 2, maxPlayers: 12, engine: 'E03', deckCompatible: true },
    { slug: 'sketch-relay', name: 'Sketch Relay', minPlayers: 4, maxPlayers: 12, engine: 'E03', deckCompatible: true },
    { slug: 'bluffopedia', name: 'Bluffopedia', minPlayers: 3, maxPlayers: 10, engine: 'E02', deckCompatible: false },
    { slug: 'mind-dial', name: 'Mind Dial', minPlayers: 2, maxPlayers: 16, engine: 'E04', deckCompatible: false },
    { slug: 'majority-mind', name: 'Majority Mind', minPlayers: 4, maxPlayers: 16, engine: 'E04', deckCompatible: false },
    { slug: 'relay-trivia', name: 'Relay Trivia', minPlayers: 4, maxPlayers: 20, engine: 'E05', deckCompatible: false },
    { slug: 'flash-buzzer', name: 'Flash Buzzer', minPlayers: 2, maxPlayers: 50, engine: 'E05', deckCompatible: false },
    { slug: 'choice-wheel', name: 'Choice Wheel', minPlayers: 1, maxPlayers: 50, engine: 'E10', deckCompatible: false }
  ];

  var TARGET_GAME_SLUGS = [
    'split-dilemma', 'hot-take-court', 'most-likely-deck', 'wit-duel',
    'word-mole', 'quick-sketch', 'relay-trivia', 'flash-buzzer', 'choice-wheel'
  ];

  function resolveRegistryCatalog(overrideGames) {
    var source = Array.isArray(overrideGames) && overrideGames.length
      ? overrideGames
      : (global.CL_HOST_BRIDGE && typeof global.CL_HOST_BRIDGE.getGames === 'function' && global.CL_HOST_BRIDGE.getGames().length)
        ? global.CL_HOST_BRIDGE.getGames()
        : (global.CL_BOOT_DATA && Array.isArray(global.CL_BOOT_DATA.games) && global.CL_BOOT_DATA.games.length)
          ? global.CL_BOOT_DATA.games
          : null;
    if (!source) return REGISTRY_LIVE_GAMES.slice();
    var liveMeta = {};
    REGISTRY_LIVE_GAMES.forEach(function (item) { liveMeta[item.slug] = item; });
    var out = [];
    for (var i = 0; i < source.length; i++) {
      var g = source[i];
      if (!g || !g.slug || !liveMeta[g.slug]) continue;
      out.push({
        slug: g.slug,
        name: g.name || liveMeta[g.slug].name,
        minPlayers: Number(g.minPlayers) || liveMeta[g.slug].minPlayers,
        maxPlayers: Number(g.maxPlayers) || liveMeta[g.slug].maxPlayers,
        engine: g.engine || liveMeta[g.slug].engine,
        deckCompatible: Boolean(liveMeta[g.slug].deckCompatible)
      });
    }
    return out.length ? out : REGISTRY_LIVE_GAMES.slice();
  }

  function evaluatePushCapacity(playerCount, selectedSlug, overrideGames) {
    var parsed = parseInt(playerCount, 10);
    var count = Number.isFinite(parsed) && parsed >= 2 ? parsed : 8;
    var catalog = resolveRegistryCatalog(overrideGames);
    var slug = selectedSlug || 'split-dilemma';
    var selectedGame = null;
    for (var i = 0; i < catalog.length; i++) {
      if (catalog[i].slug === slug) { selectedGame = catalog[i]; break; }
    }
    if (!selectedGame && Array.isArray(overrideGames)) {
      for (var j = 0; j < overrideGames.length; j++) {
        if (overrideGames[j] && overrideGames[j].slug === slug) {
          selectedGame = {
            slug: overrideGames[j].slug,
            name: overrideGames[j].name || slug,
            minPlayers: Number(overrideGames[j].minPlayers) || 2,
            maxPlayers: Number(overrideGames[j].maxPlayers) || 16,
            engine: overrideGames[j].engine || 'E02',
            deckCompatible: false
          };
          break;
        }
      }
    }
    if (!selectedGame) selectedGame = catalog[0];

    if (count > LIVE_ROOM_PASS_CAP) {
      return {
        playerCount: count,
        tier: 'split_rooms',
        includesCrowdAddon: false,
        recommendWeekendPass: false,
        selectedGame: selectedGame,
        selectedGameFits: false,
        recommendedGames: [],
        promptCopy: '33+ players exceeds the 32-player single live room limit. Split into 2+ free rooms (up to 16 players each) or play this 15-card pack free on one shared screen with Copy Printable Pack.',
        capWarning: 'No single CouchLobby live room seats ' + count + ' active players (max 32 on supported games). Use 2+ free rooms of up to 16 players each, or print/cast on one screen.'
      };
    }

    var recommended = catalog
      .filter(function (g) { return g.minPlayers <= count && count <= g.maxPlayers; })
      .sort(function (a, b) {
        if (a.deckCompatible !== b.deckCompatible) return a.deckCompatible ? -1 : 1;
        return a.maxPlayers - b.maxPlayers;
      })
      .map(function (g) {
        return {
          slug: g.slug,
          name: g.name,
          minPlayers: g.minPlayers,
          maxPlayers: g.maxPlayers,
          effectiveRoomMax: Math.min(g.maxPlayers, LIVE_ROOM_PASS_CAP),
          deckCompatible: Boolean(g.deckCompatible)
        };
      });

    var fitsSelected = Boolean(selectedGame && selectedGame.minPlayers <= count && count <= selectedGame.maxPlayers);
    var isCrowdTier = count > LIVE_ROOM_FREE_CAP;
    var baseCopy = 'Want every guest to vote on these 15 custom cards from their own phone? Push this deck live + unlock Host Control Deck with Weekend Pass — $4.99 once (72h).';
    var promptCopy = isCrowdTier
      ? baseCopy + ' Includes 17–32 player live room capacity (on supported games).'
      : baseCopy;

    var capWarning = '';
    if (selectedGame && !fitsSelected) {
      if (count > selectedGame.maxPlayers) {
        capWarning = selectedGame.name + ' supports up to ' + selectedGame.maxPlayers + ' active players — not ' + count + '. Switch to a supported game below or split into smaller rooms.';
      } else {
        capWarning = selectedGame.name + ' requires at least ' + selectedGame.minPlayers + ' players. Pick a game below that seats ' + count + '.';
      }
    } else if (count > 20 && selectedGame && !selectedGame.deckCompatible) {
      capWarning = 'Custom 15-card voting games cap at 20 players (Split Dilemma); for ' + count + ' players in one Weekend room, run ' + selectedGame.name + ' (up to 32 live seats) or split into 2 free rooms of 16.';
    }

    return {
      playerCount: count,
      tier: isCrowdTier ? 'weekend_crowd' : 'free_room',
      includesCrowdAddon: isCrowdTier,
      recommendWeekendPass: true,
      selectedGame: selectedGame,
      selectedGameFits: fitsSelected,
      recommendedGames: recommended,
      promptCopy: promptCopy,
      capWarning: capWarning
    };
  }

  var TONE_OPTIONS = [
    { id: 'cozy-pg', label: 'Cozy PG', hint: 'Warm & affectionate' },
    { id: 'playful', label: 'Playful Chaos', hint: 'Lively couch laughs' },
    { id: 'roast-pg', label: 'Friendly Roast', hint: 'PG courtroom banter' }
  ];

  var ROUND_META = [
    { id: 'trivia', label: 'Round 1 · Custom Trivia', badge: 'Lightning Trivia' },
    { id: 'splitDilemma', label: 'Round 2 · Split Dilemma', badge: 'Couch Split Vote' },
    { id: 'hotTakeCourt', label: 'Round 3 · Hot-Take Court', badge: 'Parlor Tribunal' }
  ];

  var EMAIL_RE = /\b[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}\b/i;
  var URL_RE = /\b(?:https?:\/\/|www\.)\S+|\b[a-z0-9-]+\.(?:com|net|org|io|co|app|dev|gg|tv|me|edu|gov)(?:\/\S*)?\b/i;
  var PHONE_RE = /(?<!\d)(?:(?:\+\d{1,3}|1)[\s().-]*)?\(?\d{3}[\s().-]*\d{3}[\s().-]*\d{4}(?!\d)|\+\d[\d\s().-]{7,15}\d\b/;
  var SSN_RE = /\b\d{3}-\d{2}-\d{4}\b/;
  var CARD_RE = /\b\d(?:[ -]?\d){12,15}\b/;
  var UNSAFE_RE = /\b(?:(?:mother)?fuck(?:ing|ed|er|s)?|(?:bull|dip|horse)?shit(?:ty|ting|s)?|bitch(?:es|ing)?|asshole(?:s)?|bastard(?:s)?|cunt(?:s)?|dick(?:head|s)?|cock(?:sucker)?|pussy|whore(?:s)?|slut(?:s)?|porn(?:o|ography)?|nude(?:s)?|nsfw|fetish|bdsm|hentai|cocaine|heroin|methamphetamine|fentanyl|suicide|kill\s+yourself|self[\s-]?harm|rape|molest|nazi|hitler|faggot|retard(?:ed)?)\b/i;

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function cleanPhrase(raw, maxLen) {
    return String(raw == null ? '' : raw)
      .replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ')
      .replace(/\s*<[-=]>\s*/g, ' ↔ ')
      .replace(/<[^>]*>/g, ' ')
      .replace(/[`{}<>]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, maxLen);
  }

  function checkSafety(text) {
    if (EMAIL_RE.test(text) || URL_RE.test(text) || PHONE_RE.test(text) || SSN_RE.test(text) || CARD_RE.test(text)) {
      return 'Remove emails, phone numbers, or links — use nicknames or fun moments instead.';
    }
    if (UNSAFE_RE.test(text)) {
      return 'Keep prompts PG-safe and salon-friendly.';
    }
    return '';
  }

  function checkPhrase(raw, maxLen) {
    return checkSafety(raw) || checkSafety(cleanPhrase(raw, maxLen));
  }

  function checkBrief(input) {
    var error = checkPhrase(input.occasion, 90) || checkPhrase(input.groupVibe, 80);
    var jokes = Array.isArray(input.insideJokes) ? input.insideJokes : [];
    for (var i = 0; !error && i < jokes.length; i++) {
      error = checkPhrase(jokes[i], 60);
    }
    return error;
  }

  function hashSeed(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function quoteMoment(m) {
    return '"' + String(m || '').trim().replace(/^["'“”]+|["'“”]+$/g, '') + '"';
  }

  function defaultMoments(occasion, vibe) {
    var c = (occasion + ' ' + vibe).toLowerCase();
    if (/new[- ]?hire|onboarding|welcome|icebreaker|orientation/.test(c)) {
      return ['first-week acronym overload', 'mystery desk coffee mug', 'calendar invite bingo', 'remembering everyone\'s Slack emoji', 'finding the right Zoom link'];
    }
    if (/birthday|30th|21st|40th|rooftop|cake/.test(c)) {
      return ['the surprise cake rescue', 'arriving fashionably late', 'the midnight playlist takeover', 'the over-ambitious group photo', 'claiming it is still early'];
    }
    if (/remote|team|design|office|work|friday|slack|zoom/.test(c)) {
      return ['talking passionately while muted', 'the 4:58pm quick question', 'Figma cursor traffic jam', 'sharing the wrong browser tab', 'three coffees before noon'];
    }
    if (/holiday|sibling|family|dinner|reunion/.test(c)) {
      return ['guarding the last warm dinner roll', 'the thermostat treaty', 'competitive board-game rules', 'retelling the same childhood story', 'disappearing before dishes'];
    }
    return ['the legendary snack-table raid', 'turning game night into nationals', 'the group chat that never sleeps', 'demanding one more tiebreaker', 'the dramatic victory speech'];
  }

  // Seamless client-side deterministic mirror (used instantly on first paint & when offline/static)
  function buildLocalPartyPack(input) {
    if (checkBrief(input)) return null;
    var occasion = cleanPhrase(input.occasion || 'Friday Game Night', 90) || 'Friday Game Night';
    var groupVibe = cleanPhrase(input.groupVibe || 'Lively Living Room', 80) || 'Lively Living Room';
    var jokes = Array.isArray(input.insideJokes)
      ? input.insideJokes.map(function (tag) { return cleanPhrase(tag, 60); }).filter(Boolean).slice(0, 5)
      : [];
    var players = Math.max(2, Math.min(32, parseInt(input.playerCount, 10) || 8));
    var tone = (input.tone === 'cozy-pg' || input.tone === 'roast-pg') ? input.tone : 'playful';
    var seed = hashSeed([occasion, groupVibe, jokes.join('|'), players, tone].join('|'));
    var defaults = defaultMoments(occasion, groupVibe);
    var moments = [];
    for (var i = 0; i < 5; i++) {
      moments.push(jokes.length ? jokes[i % jokes.length] : defaults[i]);
    }
    var m0 = quoteMoment(moments[0]);
    var m1 = quoteMoment(moments[1]);
    var m2 = quoteMoment(moments[2]);
    var m3 = quoteMoment(moments[3]);
    var m4 = quoteMoment(moments[4]);

    var profiles = {
      'cozy-pg': {
        prefix: 'Golden-Hour Salon:',
        toast: 'Glasses raised for ' + occasion + '. Barnaby has lit the brass lamps for ' + players + ' favorite people — warm laughs, zero sharp elbows, and full fondness for ' + m0 + '.',
        flavor: 'gentle affection',
        gavel: 'Warm Applause ↔ Friendly Brass Chime',
        stakes: 'cozy bragging rights',
        vLow: 'Officially Forgiven Over Dessert',
        vHigh: 'Immortalized in the Group Scrapbook'
      },
      playful: {
        prefix: "Tonight's Special Bill:",
        toast: 'Welcome to the parlor for ' + occasion + '. With ' + players + ' sharp minds in the room and ' + m0 + ' still on the record, Barnaby predicts joyful chaos by card three.',
        flavor: 'spirited mischief',
        gavel: 'Table Chuckle ↔ Standing Ovation',
        stakes: 'uncontested living-room glory',
        vLow: 'Dismissed With a Smirk',
        vHigh: 'Guilty as Charged — Encore Required'
      },
      'roast-pg': {
        prefix: "Barnaby's Friendly Roast:",
        toast: 'Take your seats for ' + occasion + '. Barnaby checked the archives on ' + m0 + ' and ' + m1 + ' — tonight\'s ' + players + '-seat tribunal is strictly PG and sworn to tell the funny truth.',
        flavor: 'friendly courtroom heat',
        gavel: 'Mild Eyebrow Raise ↔ Maximum Brass Gavel',
        stakes: 'undisputed roast-night immunity',
        vLow: 'Case Dismissed on Charm Alone',
        vHigh: 'Guilty — Must Pour the Next Round'
      }
    };
    var p = profiles[tone];
    var pacingNote = players <= 4
      ? 'Intimate ' + players + '-player parlor pace: pass one screen or read aloud, give 20 seconds per banter reply, and crown the table champion (~12 min).'
      : players <= 10
        ? 'Classic ' + players + '-player couch rotation: flip TV Big-Type on, count down 3-2-1 for simultaneous votes, and let the loudest defender argue each motion (~18 min).'
        : 'Big-room ' + players + '-player showrunner pace: cast to the TV, split into left-couch vs right-couch benches, and run 10-second shout-votes (~20 min).';

    function rotate(correct, decoys, idx) {
      var ans = (seed + idx * 3 + 1) % 4;
      var opts = [];
      var d = 0;
      for (var k = 0; k < 4; k++) {
        opts.push(k === ans ? correct : decoys[d++]);
      }
      return { options: opts, answerIndex: ans };
    }

    var triviaRaw = [
      {
        q: 'In the official ' + occasion + ' folklore, what immediately follows any mention of ' + m0 + '?',
        c: 'At least two people shout "That is NOT how it happened!" in unison',
        d: ['A respectful 30-second moment of silence', 'Someone pulls out a laminated timeline chart', 'Everyone calmly changes the subject to local weather'],
        quip: 'Barnaby\'s ledger confirms: the story of ' + m0 + ' grows 14% more dramatic every time ' + groupVibe + ' retells it.'
      },
      {
        q: 'If ' + groupVibe + ' published an emergency handbook for ' + occasion + ', which chapter would cover ' + m1 + '?',
        c: 'Chapter 1: "We Swore We Planned Ahead (And Other Tall Tales)"',
        d: ['Appendix Z: "Minor Details Nobody Ever Brings Up"', 'Chapter 9: "How to Pretend Everything Went Strictly to Schedule"', 'Preface: "Quietly Blame the Wi-Fi and Smile"'],
        quip: 'Note for the host: whoever laughed first at ' + m1 + ' owes the table the director\'s commentary.'
      },
      {
        q: 'A film studio buys the rights to ' + occasion + ' featuring ' + m2 + '. What genre lands on the marquee?',
        c: 'A heist-comedy where nobody remembers who had the original plan',
        d: ['A hushed 4-hour minimalist art documentary', 'A courtroom thriller starring a suspiciously calm narrator', 'A musical with three unplanned costume changes'],
        quip: 'Critics gave ' + m2 + ' 98% for ' + p.flavor + ' and 100% for comedic timing.'
      },
      {
        q: 'For ' + players + ' guests celebrating ' + occasion + ', what is the fastest way to spark a 10-minute debate about ' + m3 + '?',
        c: 'Ask "Be honest — who was actually in charge when that started?"',
        d: ['Whisper the phrase once and walk calmly toward the snacks', 'Offer a single gold star to whoever remembers the exact date', 'Read the group-chat receipts from that week out loud'],
        quip: 'Barnaby recommends keeping snacks within arm\'s reach before reading the receipts on ' + m3 + '.'
      },
      {
        q: 'At tonight\'s ' + occasion + ' awards ceremony, what prize goes into the time capsule alongside ' + m4 + '?',
        c: 'A brass plaque reading "Against All Odds, Still Our Favorite Story"',
        d: ['A tiny trophy engraved with "Technically Not Against the Rules"', 'An official voucher good for one guilt-free rematch', 'A framed screenshot of the best reaction face in the room'],
        quip: jokes.length
          ? 'Five cards down and all ' + jokes.length + ' inside jokes are officially entered into the CouchLobby Salon Chronicle.'
          : 'Five cards down — your ' + occasion + ' chronicle is officially warmed up for Split Dilemma.'
      }
    ];

    var trivia = triviaRaw.map(function (item, idx) {
      var r = rotate(item.c, item.d, idx);
      return { question: item.q, options: r.options, answerIndex: r.answerIndex, barnabyQuip: item.quip };
    });

    var splitDilemma = [
      {
        prompt: 'Tonight at ' + occasion + ', Barnaby offers a brass time-turner for ' + m0 + '. What does the table choose?',
        optionA: 'Replay ' + m0 + ' in slow motion with live sports commentary',
        optionB: 'Erase ' + m0 + ' from history — but lose your funniest group story forever',
        tableTwist: 'Twist: If the room splits within 1 vote, the quietest guest at the table casts the tie-breaking vote.'
      },
      {
        prompt: 'To lock in ' + p.stakes + ' for ' + groupVibe + ', pick the mandatory house rule for the next hour:',
        optionA: 'Every toast must sneak in a dramatic reference to ' + m1,
        optionB: 'Nobody may mention ' + m1 + ' — anyone who slips does a 5-second victory dance',
        tableTwist: 'Twist: Voters on the losing side must invent tonight\'s official team slogan in 10 seconds.'
      },
      {
        prompt: 'You are planning the sequel to ' + occasion + ' next year. Which bold upgrade gets your vote?',
        optionA: 'Design matching commemorative coasters celebrating ' + m2,
        optionB: 'Hire a formal herald to announce every guest\'s ' + m2 + ' origin story at the door',
        tableTwist: 'Twist: Poll the room — whoever grins widest while voting nominates next year\'s host.'
      },
      {
        prompt: 'A neighborhood newsletter asks ' + groupVibe + ' for one honest quote about ' + m3 + '. Which headline runs?',
        optionA: '"We Would Totally Do It Again — Just With Better Snacks"',
        optionB: '"No Comment, Except Everyone Had a Sensational Time"',
        tableTwist: 'Twist: One volunteer from Option A and one from Option B get 15 seconds to pitch their headline.'
      },
      {
        prompt: 'Final couch wager for all ' + players + ' players: settle the legend of ' + m4 + ' once and for all.',
        optionA: 'Award an honorary Golden Owl Medal to whoever survived ' + m4 + ' with a straight face',
        optionB: 'Make ' + m4 + ' the official tiebreaker theme for every future CouchLobby night',
        tableTwist: 'Twist: Unanimous vote? Barnaby grants the entire sofa double bragging rights for the next round.'
      }
    ];

    var hotTakeCourt = [
      {
        motion: 'Order in the parlor: ' + m0 + ' was actually the highlight that made ' + occasion + ' unforgettable.',
        defenseBrief: 'Without ' + m0 + ', tonight would have been politely forgettable. Chaos is the spice of great hospitality.',
        prosecutionCurveball: 'Counter-exhibit: at least half the room aged three years during the first five minutes of ' + m0 + '.',
        verdictScale: 'Gavel Scale: ' + p.vLow + ' ↔ ' + p.vHigh
      },
      {
        motion: 'Snack-law proposal: anyone in ' + groupVibe + ' who brings up ' + m1 + ' after midnight owes the table pretzels.',
        defenseBrief: 'A fair statute of limitations keeps morale high and guarantees fresh pretzels before the finale.',
        prosecutionCurveball: 'Objection: ' + m1 + ' is public-domain folklore now and cannot be silenced by snack diplomacy.',
        verdictScale: 'Gavel Scale: ' + p.gavel
      },
      {
        motion: 'Should the mastermind behind ' + m2 + ' get automatic VIP seating for the rest of ' + occasion + '?',
        defenseBrief: 'Bold improvisation under pressure deserves the best cushion and prime control of the playlist.',
        prosecutionCurveball: 'Wait — was ' + m2 + ' truly "bold improvisation," or just confident bluffing that somehow worked?',
        verdictScale: 'Gavel Scale: Polite Nod ↔ Crowned Parlor Royalty'
      },
      {
        motion: 'Hear ye: ' + m3 + ' must be retired as an excuse starting tomorrow morning at 9:00 AM.',
        defenseBrief: 'New season, fresh material! Every great crew needs room for brand-new legendary blunders.',
        prosecutionCurveball: 'Exhibit B: if we retire ' + m3 + ', half of our best inside jokes instantly lose their punchline.',
        verdictScale: 'Gavel Scale: Probation Only ↔ Permanently Framed on the Wall'
      },
      {
        motion: 'Grand Finale Ruling: This ' + players + '-person jury agrees tonight\'s ' + occasion + ' tops the infamous ' + m4 + ' chapter.',
        defenseBrief: 'Look around the room — peak company, sharp wit, and zero disastrous detours so far.',
        prosecutionCurveball: 'Final question for the jury: the night isn\'t over yet — what are the odds a new legend happens before midnight?',
        verdictScale: 'Gavel Scale: Recount Demanded ↔ Unanimous Hall-of-Fame Night'
      }
    ];

    return {
      packTitle: cleanPhrase(p.prefix + ' ' + occasion, 110),
      barnabyToast: p.toast,
      pacingNote: pacingNote,
      rounds: { trivia: trivia, splitDilemma: splitDilemma, hotTakeCourt: hotTakeCourt }
    };
  }

  function owlSealSvg() {
    return (
      '<svg width="18" height="18" viewBox="0 0 32 32" aria-hidden="true">' +
      '<ellipse cx="16" cy="18" rx="10" ry="11" fill="#D99B2E" stroke="#7A4C08" stroke-width="1.6"/>' +
      '<circle cx="12" cy="14" r="3.4" fill="#FFFDF8" stroke="#1B1226" stroke-width="1.4"/>' +
      '<circle cx="20" cy="14" r="3.4" fill="#FFFDF8" stroke="#1B1226" stroke-width="1.4"/>' +
      '<circle cx="12" cy="14" r="1.3" fill="#1B1226"/>' +
      '<circle cx="20" cy="14" r="1.3" fill="#1B1226"/>' +
      '<polygon points="16,16 14,19.5 18,19.5" fill="#8C540B"/>' +
      '</svg>'
    );
  }

  function shortWordLabel(raw, fallback, maxLen) {
    var cleaned = cleanPhrase(String(raw || '').replace(/^["'“”]+|["'“”]+$/g, ''), maxLen || 40);
    return cleaned.length >= 2 ? cleaned : fallback;
  }

  function buildLiveRoomCards(pack, brief) {
    var pk = pack || (state && state.deal && state.deal.pack);
    var br = brief || {};
    if (!pk || !pk.rounds) return null;
    var occ = cleanPhrase(br.occasion || 'Game Night', 90) || 'Game Night';
    var vibe = cleanPhrase(br.groupVibe || 'The Crew', 80) || 'The Crew';
    var jokes = Array.isArray(br.insideJokes) ? br.insideJokes.map(function (t) { return cleanPhrase(t, 60); }).filter(Boolean).slice(0, 5) : [];
    var defaults = defaultMoments(occ, vibe);
    var moments = [];
    for (var i = 0; i < 5; i++) moments.push(jokes.length ? jokes[i % jokes.length] : defaults[i]);
    var occShort = shortWordLabel(occ, 'Game Night', 32);
    var vibeShort = shortWordLabel(vibe, 'The Crew', 28);
    var witPrompts = (pk.rounds.trivia || []).slice(0, 5).map(function (c, idx) {
      return cleanPhrase(c.question, 110) || ('Write the funniest excuse for ' + quoteMoment(moments[idx]) + '.');
    });
    var dilemmas = (pk.rounds.splitDilemma || []).slice(0, 5).map(function (c) {
      return { a: cleanPhrase(c.optionA, 96), b: cleanPhrase(c.optionB, 96), prompt: cleanPhrase(c.prompt, 120) };
    });
    var hotTakes = (pk.rounds.hotTakeCourt || []).slice(0, 5).map(function (c) {
      return cleanPhrase(c.motion, 140);
    });
    var mostLikely = [
      'Most likely to bring up ' + quoteMoment(moments[0]) + ' before the appetizers arrive',
      'Most likely to turn ' + occShort + ' into a friendly championship rematch',
      'Most likely to defend ' + quoteMoment(moments[1]) + ' like a courtroom lawyer',
      'Most likely to arrive late to ' + occShort + ' holding iced coffee',
      'Most likely to accidentally start ' + quoteMoment(moments[2]) + ' all over again'
    ].map(function (s) { return cleanPhrase(s, 120); });
    var wordPairs = [
      { category: occShort, majority: shortWordLabel(moments[0], 'Party Legend', 36), decoy: shortWordLabel(moments[1], 'Plot Twist', 36), majClues: ['A classic ' + occShort + ' callback', 'Everyone remembers it differently', 'Guaranteed table laugh'], decClues: ['Happens twice as fast', 'Slightly more chaotic cousin', 'Usually starts after 9 PM'] },
      { category: vibeShort, majority: shortWordLabel(moments[2], 'Inside Joke', 36), decoy: shortWordLabel(moments[3], 'Wild Card', 36), majClues: ['Peak ' + vibeShort + ' energy', 'Still discussed in group chat', 'Zero context needed'], decClues: ['Always sparks a debate', 'Happens right on cue', 'Hard to keep a straight face'] },
      { category: 'Parlor Night', majority: 'Victory Speech', decoy: 'Tiebreaker Round', majClues: ['Dramatic pause included', 'Best held with snacks', 'Bragging rights locked'], decClues: ['One sudden showdown', 'Changes the scoreboard', 'Hands start shaking'] },
      { category: 'Table Habits', majority: 'Snack Raid', decoy: 'Playlist Hijack', majClues: ['Happens between rounds', 'Quiet kitchen mission', 'Empty bowl culprit'], decClues: ['Who changed the song', 'Sudden throwback chorus', 'Aux cord politics'] },
      { category: 'Guest Roles', majority: 'Rule Lawyer', decoy: 'Smooth Bluffer', majClues: ['Reads the fine print', 'Loves technicalities', 'Defends every point'], decClues: ['Zero hesitation', 'Poker face master', 'Wild claims sound real'] }
    ];
    var drawWords = moments.map(function (m) { return shortWordLabel(m, 'Party Trophy', 32); }).concat(['Brass Gavel', 'Couch Crown', 'Midnight Snack']).slice(0, 8);
    var categories = [
      'Things heard at ' + occShort,
      'Excuses for ' + shortWordLabel(moments[0], 'running late', 28),
      'Snacks worthy of ' + vibeShort,
      'Awards Barnaby would hand out',
      'Songs that save a quiet room'
    ].map(function (c) { return cleanPhrase(c, 64); });
    return {
      deckName: cleanPhrase(pk.packTitle, 64),
      tone: br.tone === 'cozy-pg' || br.tone === 'roast-pg' ? br.tone : 'playful',
      witPrompts: witPrompts,
      dilemmas: dilemmas,
      hotTakes: hotTakes,
      mostLikely: mostLikely,
      wordPairs: wordPairs,
      drawWords: drawWords,
      categories: categories
    };
  }

  // Snapshot the validated header with its cards, never with subsequent form edits.
  function createDeal(brief, pack = buildLocalPartyPack(brief), liveRoomCards) {
    var resolvedPack = pack;
    var resolvedCards = liveRoomCards || (resolvedPack ? buildLiveRoomCards(resolvedPack, brief) : null);
    return {
      pack: resolvedPack,
      liveRoomCards: resolvedCards,
      occasion: brief.occasion,
      groupVibe: brief.groupVibe,
      playerCount: brief.playerCount
    };
  }

  var initialPreset = PRESETS[0];
  var state = {
    presetId: initialPreset.id,
    occasion: initialPreset.occasion,
    groupVibe: initialPreset.groupVibe,
    insideJokes: initialPreset.insideJokes.slice(),
    jokeDraft: '',
    playerCount: initialPreset.playerCount,
    selectedGameSlug: 'split-dilemma',
    tone: initialPreset.tone,
    mode: 'deterministic',
    deal: createDeal(initialPreset),
    activeRound: 'trivia',
    cardIndex: { trivia: 0, splitDilemma: 0, hotTakeCourt: 0 },
    triviaPick: {},
    triviaRevealed: {},
    votes: {},
    tvMode: false,
    loading: false,
    statusText: '',
    statusTone: '',
    requestSeq: 0,
    pushImpressionTracked: false
  };

  var studioEl = null;
  var observer = null;
  var isMounting = false;

  function voteKey(roundId, idx) {
    return roundId + ':' + idx;
  }

  function getVotes(roundId, idx) {
    var k = voteKey(roundId, idx);
    if (!state.votes[k]) state.votes[k] = { a: 0, b: 0 };
    return state.votes[k];
  }

  function resetDeckInteraction() {
    state.cardIndex = { trivia: 0, splitDilemma: 0, hotTakeCourt: 0 };
    state.triviaPick = {};
    state.triviaRevealed = {};
    state.votes = {};
  }

  function formatPrintablePack() {
    var deal = state.deal;
    var pk = deal.pack;
    if (!pk) return '';
    var lines = [
      '=== ' + pk.packTitle + ' ===',
      'Occasion: ' + deal.occasion + ' | Crew: ' + deal.groupVibe + ' | Players: ' + deal.playerCount,
      'Barnaby Toast: ' + pk.barnabyToast,
      'Host Pacing: ' + pk.pacingNote,
      '',
      '--- ROUND 1: CUSTOM TRIVIA ---'
    ];
    var letters = ['A', 'B', 'C', 'D'];
    pk.rounds.trivia.forEach(function (c, idx) {
      lines.push((idx + 1) + '. ' + c.question);
      c.options.forEach(function (o, oi) {
        lines.push('   ' + letters[oi] + ') ' + o + (oi === c.answerIndex ? ' [ANSWER]' : ''));
      });
      lines.push('   Barnaby Quip: ' + c.barnabyQuip);
    });
    lines.push('', '--- ROUND 2: SPLIT DILEMMA ---');
    pk.rounds.splitDilemma.forEach(function (c, idx) {
      lines.push((idx + 1) + '. ' + c.prompt);
      lines.push('   Option A: ' + c.optionA);
      lines.push('   Option B: ' + c.optionB);
      lines.push('   ' + c.tableTwist);
    });
    lines.push('', '--- ROUND 3: HOT-TAKE COURT ---');
    pk.rounds.hotTakeCourt.forEach(function (c, idx) {
      lines.push((idx + 1) + '. ' + c.motion);
      lines.push('   Defense: ' + c.defenseBrief);
      lines.push('   Prosecution: ' + c.prosecutionCurveball);
      lines.push('   ' + c.verdictScale);
    });
    lines.push('', 'Created at couchlobby.com — Lives only in your tab.');
    return lines.join('\n');
  }

  function copyPackToClipboard() {
    var text = formatPrintablePack();
    if (!text) return;
    var done = function () {
      state.statusText = 'Copied 15-card printable host pack to clipboard.';
      state.statusTone = 'is-ok';
      renderStudio();
    };
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(done).catch(function () {
        fallbackCopy(text, done);
      });
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, cb) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      cb();
    } catch (_) {
      state.statusText = 'Select and copy the deck cards directly from this tab.';
      state.statusTone = '';
      renderStudio();
    }
  }

  function dealPartyPack() {
    var occasion = cleanPhrase(state.occasion, 90);
    var groupVibe = cleanPhrase(state.groupVibe, 80) || 'Lively Living Room';
    if (occasion.length < 2) {
      state.statusText = 'Add an occasion (at least 2 characters) before dealing.';
      state.statusTone = 'is-error';
      renderStudio();
      return;
    }

    var safetyErr = checkBrief(state);
    if (safetyErr) {
      state.statusText = safetyErr;
      state.statusTone = 'is-error';
      renderStudio();
      return;
    }

    var payload = {
      occasion: occasion,
      groupVibe: groupVibe,
      insideJokes: state.insideJokes.slice(0, 5),
      playerCount: Math.max(2, Math.min(LIVE_ROOM_PASS_CAP, parseInt(state.playerCount, 10) || 8)),
      tone: state.tone
    };

    var seq = ++state.requestSeq;
    state.loading = true;
    state.statusText = 'Dealing your 15-card custom salon deck…';
    state.statusTone = '';
    renderStudio();

    if (typeof global.fetch !== 'function') {
      applyPackResult(seq, createDeal(payload), 'deterministic', 'Ready with instant parlor deck.');
      return;
    }

    global.fetch(API_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(function (res) {
        return res.json().catch(function () { return null; }).then(function (data) {
          return { ok: res.ok, status: res.status, data: data };
        });
      })
      .then(function (result) {
        if (seq !== state.requestSeq) return;
        if (result.ok && result.data && result.data.ok && result.data.pack) {
          var mode = result.data.mode === 'ai' ? 'ai' : 'deterministic';
          var note = mode === 'ai'
            ? 'Fresh 15-card AI custom deck dealt for ' + payload.occasion + '.'
            : '15-card custom parlor deck dealt for ' + payload.occasion + '.';
          applyPackResult(seq, createDeal(payload, result.data.pack, result.data.liveRoomCards), mode, note);
          return;
        }
        if (result.status >= 400 && result.status < 500) {
          state.loading = false;
          state.statusText = (result.data && result.data.error) || 'Please adjust your party brief and try again.';
          state.statusTone = 'is-error';
          renderStudio();
          return;
        }
        applyPackResult(seq, createDeal(payload), 'deterministic', 'Dealt locally — ready to play right now.');
      })
      .catch(function () {
        if (seq !== state.requestSeq) return;
        applyPackResult(seq, createDeal(payload), 'deterministic', 'Dealt locally — ready to play right now.');
      });
  }

  function applyPackResult(seq, deal, mode, note) {
    if (seq !== state.requestSeq) return;
    state.loading = false;
    state.mode = mode;
    state.deal = deal;
    resetDeckInteraction();
    state.statusText = note;
    state.statusTone = 'is-ok';
    renderStudio();
  }

  function addJokeTag(rawVal) {
    var raw = String(rawVal || '').trim();
    if (!raw) return;
    if (state.insideJokes.length >= 5) {
      state.statusText = 'Up to 5 inside-joke tags fit per deck — remove one to swap.';
      state.statusTone = 'is-error';
      renderStudio();
      return;
    }
    var err = checkPhrase(raw, 60);
    if (err) {
      state.statusText = err;
      state.statusTone = 'is-error';
      renderStudio();
      return;
    }
    var cleaned = cleanPhrase(raw, 60);
    if (cleaned.length < 2) {
      state.statusText = 'Use at least 2 characters for an inside-joke tag.';
      state.statusTone = 'is-error';
      renderStudio();
      return;
    }
    var exists = state.insideJokes.some(function (t) { return t.toLowerCase() === cleaned.toLowerCase(); });
    if (exists) {
      state.jokeDraft = '';
      state.statusText = 'That inside joke is already in your pack.';
      state.statusTone = '';
      renderStudio();
      return;
    }
    state.insideJokes.push(cleaned);
    state.jokeDraft = '';
    state.presetId = '';
    state.statusText = '';
    state.statusTone = '';
    renderStudio();
    var jokeInput = studioEl && studioEl.querySelector('#clAiJokeInput');
    if (jokeInput) jokeInput.focus();
  }

  function applyPreset(presetId) {
    var found = null;
    for (var i = 0; i < PRESETS.length; i++) {
      if (PRESETS[i].id === presetId) { found = PRESETS[i]; break; }
    }
    if (!found) return;
    state.presetId = found.id;
    state.occasion = found.occasion;
    state.groupVibe = found.groupVibe;
    state.insideJokes = found.insideJokes.slice();
    state.jokeDraft = '';
    state.playerCount = found.playerCount;
    state.tone = found.tone;
    resetDeckInteraction();
    state.deal = createDeal(found);
    state.mode = 'deterministic';
    renderStudio();
    dealPartyPack();
  }

  function resetAll() {
    state.requestSeq++;
    state.loading = false;
    state.presetId = '';
    state.occasion = '';
    state.groupVibe = 'Close Friends';
    state.insideJokes = [];
    state.jokeDraft = '';
    state.playerCount = 6;
    state.tone = 'playful';
    state.tvMode = false;
    resetDeckInteraction();
    state.deal = createDeal({
      occasion: 'Game Night Salon',
      groupVibe: 'Close Friends',
      insideJokes: [],
      playerCount: 6,
      tone: 'playful'
    });
    state.mode = 'deterministic';
    state.statusText = 'Cleared — lives only in this tab. Pick a preset or write your own brief.';
    state.statusTone = '';
    renderStudio();
  }

  function renderDeckBody() {
    var pk = state.deal.pack;
    var rId = state.activeRound;
    var idx = state.cardIndex[rId] || 0;
    var list = (pk && pk.rounds && pk.rounds[rId]) || [];
    var card = list[idx];
    if (!card) return '';
    var roundInfo = ROUND_META.filter(function (m) { return m.id === rId; })[0] || ROUND_META[0];
    var folio = 'Card ' + (idx + 1) + ' of ' + list.length;

    if (rId === 'trivia') {
      var pickKey = 'trivia:' + idx;
      var picked = typeof state.triviaPick[pickKey] === 'number' ? state.triviaPick[pickKey] : -1;
      var revealed = Boolean(state.triviaRevealed[pickKey] || picked >= 0);
      var letters = ['A', 'B', 'C', 'D'];
      return (
        '<div class="cl-ai-deck-card" data-round-view="trivia">' +
          '<div class="cl-ai-card-meta-bar">' +
            '<span class="cl-ai-card-folio">' + esc(folio) + '</span>' +
            '<span class="cl-ai-card-tag">' + esc(roundInfo.badge) + '</span>' +
          '</div>' +
          '<h3 class="cl-ai-card-prompt">' + esc(card.question) + '</h3>' +
          '<div class="cl-ai-trivia-options">' +
            card.options.map(function (opt, oi) {
              var cls = 'cl-ai-option-btn';
              if (revealed && oi === card.answerIndex) cls += ' is-correct';
              else if (revealed && oi === picked && oi !== card.answerIndex) cls += ' is-wrong';
              return (
                '<button type="button" class="' + cls + '" data-ai-trivia-opt="' + oi + '" aria-pressed="' + (picked === oi ? 'true' : 'false') + '">' +
                  '<span class="cl-ai-option-letter" aria-hidden="true">' + letters[oi] + '</span>' +
                  '<span>' + esc(opt) + '</span>' +
                '</button>'
              );
            }).join('') +
          '</div>' +
          '<div class="cl-ai-reveal-row">' +
            '<button type="button" class="cl-ai-tool-btn" data-ai-reveal-trivia="1">' +
              (revealed ? 'Hide Answer & Quip' : 'Reveal Answer & Quip') +
            '</button>' +
            (revealed ? '<span class="cl-ai-card-tag">Answer: Option ' + letters[card.answerIndex] + '</span>' : '<span class="cl-ai-card-tag">Tap any option or reveal when the table locks in</span>') +
          '</div>' +
          (revealed
            ? '<div class="cl-ai-quip-box"><span class="cl-ai-quip-label">Barnaby\'s Salon Quip</span>' + esc(card.barnabyQuip) + '</div>'
            : '') +
        '</div>'
      );
    }

    if (rId === 'splitDilemma') {
      var v = getVotes('splitDilemma', idx);
      var total = v.a + v.b;
      var pctA = total ? Math.round((v.a / total) * 100) : 50;
      var pctB = total ? 100 - pctA : 50;
      return (
        '<div class="cl-ai-deck-card" data-round-view="splitDilemma">' +
          '<div class="cl-ai-card-meta-bar">' +
            '<span class="cl-ai-card-folio">' + esc(folio) + '</span>' +
            '<span class="cl-ai-card-tag">' + esc(roundInfo.badge) + '</span>' +
          '</div>' +
          '<h3 class="cl-ai-card-prompt">' + esc(card.prompt) + '</h3>' +
          '<div class="cl-ai-vote-grid">' +
            '<button type="button" class="cl-ai-vote-btn" data-ai-vote="A">' +
              '<span class="cl-ai-vote-tag">Option A</span>' +
              '<span class="cl-ai-vote-copy">' + esc(card.optionA) + '</span>' +
              '<span class="cl-ai-vote-cta">+1 Table Vote for A</span>' +
            '</button>' +
            '<button type="button" class="cl-ai-vote-btn" data-ai-vote="B">' +
              '<span class="cl-ai-vote-tag">Option B</span>' +
              '<span class="cl-ai-vote-copy">' + esc(card.optionB) + '</span>' +
              '<span class="cl-ai-vote-cta">+1 Table Vote for B</span>' +
            '</button>' +
          '</div>' +
          '<div class="cl-ai-meter-wrap" aria-live="polite">' +
            '<div class="cl-ai-meter-head">' +
              '<span class="cl-ai-vote-summary">Option A: ' + v.a + ' (' + (total ? pctA + '%' : '0%') + ') vs Option B: ' + v.b + ' (' + (total ? pctB + '%' : '0%') + ')</span>' +
              (total ? '<button type="button" class="cl-ai-pill" data-ai-clear-votes="1">Zero Tally</button>' : '<span>Tap paddles to tally live</span>') +
            '</div>' +
            '<div class="cl-ai-meter-track" role="img" aria-label="Option A ' + pctA + ' percent, Option B ' + pctB + ' percent">' +
              '<div class="cl-ai-meter-a" style="width:' + pctA + '%;"></div>' +
              '<div class="cl-ai-meter-b" style="width:' + pctB + '%;"></div>' +
            '</div>' +
          '</div>' +
          '<div class="cl-ai-quip-box"><span class="cl-ai-quip-label">Table Twist</span>' + esc(card.tableTwist) + '</div>' +
        '</div>'
      );
    }

    // Round 3: Hot-Take Court
    var cv = getVotes('hotTakeCourt', idx);
    var cTotal = cv.a + cv.b;
    var gPct = cTotal ? Math.round((cv.a / cTotal) * 100) : 50;
    var iPct = cTotal ? 100 - gPct : 50;
    return (
      '<div class="cl-ai-deck-card" data-round-view="hotTakeCourt">' +
        '<div class="cl-ai-card-meta-bar">' +
          '<span class="cl-ai-card-folio">' + esc(folio) + '</span>' +
          '<span class="cl-ai-verdict-scale">' + esc(card.verdictScale) + '</span>' +
        '</div>' +
        '<h3 class="cl-ai-card-prompt">' + esc(card.motion) + '</h3>' +
        '<div class="cl-ai-briefs-grid">' +
          '<div class="cl-ai-brief-card"><h4>Defense Brief</h4><p>' + esc(card.defenseBrief) + '</p></div>' +
          '<div class="cl-ai-brief-card is-prosecution"><h4>Prosecution Curveball</h4><p>' + esc(card.prosecutionCurveball) + '</p></div>' +
        '</div>' +
        '<div class="cl-ai-vote-grid">' +
          '<button type="button" class="cl-ai-vote-btn" data-ai-vote="A">' +
            '<span class="cl-ai-vote-tag">Motion Upheld</span>' +
            '<span class="cl-ai-vote-copy">Guilty as Charged</span>' +
            '<span class="cl-ai-vote-cta">+1 Guilty Vote</span>' +
          '</button>' +
          '<button type="button" class="cl-ai-vote-btn" data-ai-vote="B">' +
            '<span class="cl-ai-vote-tag">Motion Dismissed</span>' +
            '<span class="cl-ai-vote-copy">Innocent &amp; Acquitted</span>' +
            '<span class="cl-ai-vote-cta">+1 Innocent Vote</span>' +
          '</button>' +
        '</div>' +
        '<div class="cl-ai-meter-wrap" aria-live="polite">' +
          '<div class="cl-ai-meter-head">' +
            '<span class="cl-ai-vote-summary">Guilty: ' + cv.a + ' (' + (cTotal ? gPct + '%' : '0%') + ') vs Innocent: ' + cv.b + ' (' + (cTotal ? iPct + '%' : '0%') + ')</span>' +
            (cTotal ? '<button type="button" class="cl-ai-pill" data-ai-clear-votes="1">Clear Jury</button>' : '<span>Cast jury ballots live</span>') +
          '</div>' +
          '<div class="cl-ai-meter-track" role="img" aria-label="Guilty ' + gPct + ' percent, Innocent ' + iPct + ' percent">' +
            '<div class="cl-ai-meter-a" style="width:' + gPct + '%;"></div>' +
            '<div class="cl-ai-meter-b" style="width:' + iPct + '%;"></div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function hasActiveWeekendPass() {
    var live = global.CL_LIVE;
    if (live && typeof live.hasWeekendPass === 'function' && live.hasWeekendPass()) return true;
    if (global.CL_V10 && typeof global.CL_V10.weekendActive === 'function' && global.CL_V10.weekendActive()) return true;
    return false;
  }

  function renderPushBridgeHtml() {
    var cap = evaluatePushCapacity(state.playerCount, state.selectedGameSlug);
    var passActive = hasActiveWeekendPass();
    var catalog = resolveRegistryCatalog();
    var selectable = TARGET_GAME_SLUGS.map(function (slug) {
      for (var i = 0; i < catalog.length; i++) {
        if (catalog[i].slug === slug) return catalog[i];
      }
      return null;
    }).filter(Boolean);
    var recHtml = cap.recommendedGames.length
      ? '<div class="cl-ai-bridge-fits">' +
          '<span class="cl-ai-bridge-fits-lbl">Fits ' + cap.playerCount + ' players (registry-verified):</span>' +
          '<div class="cl-ai-bridge-chips">' +
            cap.recommendedGames.slice(0, 5).map(function (g) {
              var active = g.slug === state.selectedGameSlug;
              var range = g.minPlayers + '–' + g.effectiveRoomMax;
              return '<button type="button" class="cl-ai-pill ' + (active ? 'is-active' : '') + '" data-ai-target-game="' + esc(g.slug) + '">' + esc(g.name) + ' (' + esc(range) + ')</button>';
            }).join('') +
          '</div>' +
        '</div>'
      : '';

    var ctaBlock = '';
    if (cap.tier === 'split_rooms') {
      ctaBlock =
        '<div class="cl-ai-bridge-actions">' +
          '<button type="button" class="cl-ai-bridge-free-btn" data-ai-copy-pack="1" data-ai-bridge-free="1">Copy Printable Pack (Play Free on 1 Screen)</button>' +
        '</div>';
    } else if (passActive) {
      ctaBlock =
        '<div class="cl-ai-bridge-actions">' +
          '<button type="button" class="cl-ai-bridge-cta" data-ai-push-live="1">Push 15-Card Deck to Live Room</button>' +
          '<button type="button" class="cl-ai-bridge-free-btn" data-ai-copy-pack="1" data-ai-bridge-free="1">Copy Printable Pack (Free 1-Screen)</button>' +
        '</div>';
    } else {
      ctaBlock =
        '<div class="cl-ai-bridge-actions">' +
          '<button type="button" class="cl-ai-bridge-cta" data-ai-unlock-pass="1">Unlock Weekend Host Pass — $4.99 once (72h)</button>' +
          '<button type="button" class="cl-ai-bridge-free-btn" data-ai-copy-pack="1" data-ai-bridge-free="1">Copy Printable Pack (Free 1-Screen)</button>' +
        '</div>';
    }

    return (
      '<section class="cl-ai-push-bridge" data-ai-push-bridge="1" data-capacity-tier="' + esc(cap.tier) + '" aria-label="Live phone push and room capacity guide">' +
        '<div class="cl-ai-bridge-top">' +
          '<div>' +
            '<span class="cl-ai-bridge-kicker">' + (cap.tier === 'split_rooms' ? 'Big Crowd Split Guide (33+)' : (cap.includesCrowdAddon ? 'Live Phone Push + 17–32 Room Capacity' : 'Live Multi-Phone Push Bridge')) + '</span>' +
            '<p class="cl-ai-bridge-copy">' + esc(cap.promptCopy) + '</p>' +
          '</div>' +
          '<label class="cl-ai-bridge-select-wrap">' +
            '<span class="cl-ai-bridge-select-lbl">Target game</span>' +
            '<select id="clAiTargetGame" class="cl-ai-bridge-select" data-ai-game-select="1">' +
              selectable.map(function (g) {
                var capText = g.maxPlayers > LIVE_ROOM_PASS_CAP
                  ? (g.minPlayers + '–32 live')
                  : (g.minPlayers + '–' + g.maxPlayers);
                return '<option value="' + esc(g.slug) + '"' + (g.slug === state.selectedGameSlug ? ' selected' : '') + '>' + esc(g.name + ' (' + capText + ')') + '</option>';
              }).join('') +
            '</select>' +
          '</label>' +
        '</div>' +
        (cap.capWarning ? '<p class="cl-ai-bridge-warn" role="alert">' + esc(cap.capWarning) + '</p>' : '') +
        recHtml +
        ctaBlock +
        '<p class="cl-ai-bridge-trust">Free 15-card preview &amp; printable pack · Optional $4.99 USD once for 72h (host-only, no renewal) · Unlocks in this browser for new Weekend rooms · Non-PII inside jokes only.</p>' +
      '</section>'
    );
  }

  function renderStudio() {
    if (!studioEl) return;
    var activeFocusId = document.activeElement && studioEl.contains(document.activeElement)
      ? document.activeElement.id
      : '';
    var selStart = null;
    var selEnd = null;
    if (activeFocusId && (activeFocusId === 'clAiOccasion' || activeFocusId === 'clAiVibe' || activeFocusId === 'clAiJokeInput')) {
      try {
        selStart = document.activeElement.selectionStart;
        selEnd = document.activeElement.selectionEnd;
      } catch (_) {}
    }

    studioEl.classList.toggle('is-tv-mode', state.tvMode);
    var pk = state.deal.pack;
    var curIdx = state.cardIndex[state.activeRound] || 0;
    var toneLabel = TONE_OPTIONS.filter(function (t) { return t.id === state.tone; })[0];

    studioEl.innerHTML =
      '<div class="cl-ai-head">' +
        '<div class="cl-ai-head-copy">' +
          '<span class="cl-ai-kicker"><span aria-hidden="true">&#10022;</span> AI Custom Party Pack Studio</span>' +
          '<h2 id="clAiStudioHeading" class="cl-ai-title">Turn your group\'s inside jokes into a 15-card parlor deck</h2>' +
          '<p class="cl-ai-sub">Enter an occasion and up to five moments your friends never let die. Barnaby deals Custom Trivia, Split Dilemmas, and Hot-Take Court verdicts ready to play right now.</p>' +
        '</div>' +
        '<div class="cl-ai-head-tools">' +
          '<span class="cl-ai-mode-badge ' + (state.mode === 'ai' ? 'is-ai' : '') + '">' +
            (state.mode === 'ai' ? 'Live AI Salon' : 'Instant Parlor Deck') +
          '</span>' +
          '<button type="button" class="cl-ai-tool-btn ' + (state.tvMode ? 'is-active' : '') + '" data-ai-tv-toggle="1" aria-pressed="' + (state.tvMode ? 'true' : 'false') + '">' +
            (state.tvMode ? 'Exit TV Big-Type' : 'TV Big-Type') +
          '</button>' +
        '</div>' +
      '</div>' +

      '<div class="cl-ai-presets" role="group" aria-label="One-click party presets">' +
        '<span class="cl-ai-presets-label">Try a 1-click preset:</span>' +
        PRESETS.map(function (pr) {
          return (
            '<button type="button" class="cl-ai-preset-btn ' + (state.presetId === pr.id ? 'is-active' : '') + '" data-ai-preset="' + esc(pr.id) + '">' +
              '<span>' + esc(pr.label) + '</span>' +
              '<span class="cl-ai-preset-meta">' + esc(pr.meta) + '</span>' +
            '</button>'
          );
        }).join('') +
      '</div>' +

      '<div class="cl-ai-workspace">' +
        '<form class="cl-ai-brief-panel" id="clAiPackForm" novalidate>' +
          '<div class="cl-ai-field">' +
            '<div class="cl-ai-field-head">' +
              '<label class="cl-ai-label" for="clAiOccasion">Occasion</label>' +
              '<span class="cl-ai-counter">' + state.occasion.length + '/90</span>' +
            '</div>' +
            '<input id="clAiOccasion" class="cl-ai-input" type="text" maxlength="90" value="' + esc(state.occasion) + '" placeholder="e.g. Maya\'s Rooftop 30th Birthday">' +
          '</div>' +

          '<div class="cl-ai-field">' +
            '<div class="cl-ai-field-head">' +
              '<label class="cl-ai-label" for="clAiVibe">Group vibe</label>' +
            '</div>' +
            '<input id="clAiVibe" class="cl-ai-input" type="text" maxlength="80" value="' + esc(state.groupVibe) + '" placeholder="e.g. Old College Friends">' +
            '<div class="cl-ai-vibe-pills">' +
              VIBE_SUGGESTIONS.map(function (v) {
                var active = state.groupVibe.toLowerCase() === v.toLowerCase();
                return '<button type="button" class="cl-ai-pill ' + (active ? 'is-active' : '') + '" data-ai-vibe-pick="' + esc(v) + '">' + esc(v) + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +

          '<div class="cl-ai-field">' +
            '<div class="cl-ai-field-head">' +
              '<label class="cl-ai-label" for="clAiJokeInput">Inside-joke tags</label>' +
              '<span class="cl-ai-counter">' + state.insideJokes.length + '/5</span>' +
            '</div>' +
            '<div class="cl-ai-chips-list">' +
              (state.insideJokes.length
                ? state.insideJokes.map(function (tag, idx) {
                    return (
                      '<span class="cl-ai-chip">' +
                        '<span class="cl-ai-chip-text">' + esc(tag) + '</span>' +
                        '<button type="button" class="cl-ai-chip-x" data-ai-remove-joke="' + idx + '" aria-label="Remove ' + esc(tag) + '">&times;</button>' +
                      '</span>'
                    );
                  }).join('')
                : '<span class="cl-ai-nudge">No tags yet — add fun moments below or deal with salon defaults.</span>') +
            '</div>' +
            '<div class="cl-ai-chip-entry">' +
              '<input id="clAiJokeInput" class="cl-ai-input" type="text" maxlength="60" value="' + esc(state.jokeDraft) + '" placeholder="e.g. burned lasagna, Slack mute fail">' +
              '<button type="button" class="cl-ai-chip-add" data-ai-add-joke="1" ' + (state.insideJokes.length >= 5 ? 'disabled' : '') + '>Add Tag</button>' +
            '</div>' +
            '<p class="cl-ai-nudge">Use nicknames or fun moments — no emails, phone numbers, or private details.</p>' +
          '</div>' +

          '<div class="cl-ai-field">' +
            '<div class="cl-ai-field-head">' +
              '<label class="cl-ai-label" for="clAiPlayers">Player count</label>' +
              '<span class="cl-ai-counter">' + (state.playerCount >= 33 ? '33+ players' : (state.playerCount + ' players')) + '</span>' +
            '</div>' +
            '<div class="cl-ai-slider-row">' +
              '<input id="clAiPlayers" class="cl-ai-range" type="range" min="2" max="33" step="1" value="' + Math.max(2, Math.min(33, state.playerCount)) + '">' +
              '<div class="cl-ai-count-pills">' +
                PLAYER_PILLS.map(function (n) {
                  var label = n >= 33 ? '33+' : String(n);
                  var active = n >= 33 ? state.playerCount >= 33 : state.playerCount === n;
                  return '<button type="button" class="cl-ai-pill ' + (active ? 'is-active' : '') + '" data-ai-players="' + n + '">' + label + '</button>';
                }).join('') +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="cl-ai-field">' +
            '<span class="cl-ai-label">Table tone</span>' +
            '<div class="cl-ai-tone-seg" role="radiogroup" aria-label="Party pack tone">' +
              TONE_OPTIONS.map(function (t) {
                var active = state.tone === t.id;
                return (
                  '<button type="button" class="cl-ai-tone-btn ' + (active ? 'is-active' : '') + '" role="radio" aria-checked="' + (active ? 'true' : 'false') + '" data-ai-tone="' + esc(t.id) + '">' +
                    '<strong>' + esc(t.label) + '</strong>' +
                    '<small>' + esc(t.hint) + '</small>' +
                  '</button>'
                );
              }).join('') +
            '</div>' +
          '</div>' +

          '<div class="cl-ai-form-actions">' +
            '<button type="submit" class="cl-ai-submit-btn" ' + (state.loading ? 'disabled' : '') + '>' +
              (state.loading ? 'Dealing 15 Custom Cards…' : 'Deal 15-Card Party Pack') +
            '</button>' +
            (state.statusText ? '<p class="cl-ai-status ' + esc(state.statusTone) + '" role="status" aria-live="polite">' + esc(state.statusText) + '</p>' : '') +
            '<p class="cl-ai-ephemeral">Lives only in this tab — clears on refresh. PG-safe, zero guest data stored.</p>' +
          '</div>' +
        '</form>' +

        '<div class="cl-ai-deck-stage">' +
          '<div class="cl-ai-pack-banner">' +
            '<div class="cl-ai-pack-top">' +
              '<h3 class="cl-ai-pack-title">' + esc(pk.packTitle) + '</h3>' +
              '<span class="cl-ai-pack-meta">' + state.playerCount + ' players · ' + esc(toneLabel ? toneLabel.label : 'Playful Chaos') + ' · 15 cards</span>' +
            '</div>' +
            '<p class="cl-ai-toast">' +
              '<span class="cl-ai-owl-seal">' + owlSealSvg() + '</span>' +
              '<span>' + esc(pk.barnabyToast) + '</span>' +
            '</p>' +
            '<p class="cl-ai-pacing">' + esc(pk.pacingNote) + '</p>' +
          '</div>' +

          '<div class="cl-ai-round-tabs" role="tablist" aria-label="Party pack rounds">' +
            ROUND_META.map(function (rm) {
              var active = state.activeRound === rm.id;
              return (
                '<button type="button" class="cl-ai-round-tab ' + (active ? 'is-active' : '') + '" role="tab" aria-selected="' + (active ? 'true' : 'false') + '" data-ai-round="' + esc(rm.id) + '">' +
                  '<span>' + esc(rm.label) + '</span>' +
                  '<span class="cl-ai-round-count">' + ((state.cardIndex[rm.id] || 0) + 1) + '/5</span>' +
                '</button>'
              );
            }).join('') +
          '</div>' +

          renderDeckBody() +

          '<div class="cl-ai-deck-nav">' +
            '<div class="cl-ai-pager">' +
              '<button type="button" class="cl-ai-nav-btn" data-ai-nav="prev">Prev</button>' +
              '<div class="cl-ai-pips" role="group" aria-label="Jump to card">' +
                [0, 1, 2, 3, 4].map(function (i) {
                  return '<button type="button" class="cl-ai-pip ' + (curIdx === i ? 'is-active' : '') + '" data-ai-card-idx="' + i + '" aria-label="Card ' + (i + 1) + '" aria-current="' + (curIdx === i ? 'step' : 'false') + '">' + (i + 1) + '</button>';
                }).join('') +
              '</div>' +
              '<button type="button" class="cl-ai-nav-btn" data-ai-nav="next">Next</button>' +
            '</div>' +
            '<div class="cl-ai-deck-utils">' +
              '<button type="button" class="cl-ai-tool-btn cl-ai-push-btn" data-ai-push-live="1">Push Pack to Live Room</button>' +
              '<button type="button" class="cl-ai-tool-btn" data-ai-copy-pack="1">Copy Printable Host Pack</button>' +
              '<button type="button" class="cl-ai-tool-btn" data-ai-reset-all="1">Reset / Clear</button>' +
            '</div>' +
          '</div>' +

          renderPushBridgeHtml() +
        '</div>' +
      '</div>';

    if (!state.pushImpressionTracked) {
      state.pushImpressionTracked = true;
      if (global.CL_WEEKEND_FUNNEL && typeof global.CL_WEEKEND_FUNNEL.track === 'function') {
        global.CL_WEEKEND_FUNNEL.track('ai_pack_push_prompt_impression', 'ai_pack');
      }
    }

    if (activeFocusId) {
      var restored = document.getElementById(activeFocusId);
      if (restored) {
        restored.focus({ preventScroll: true });
        if (selStart !== null && typeof restored.setSelectionRange === 'function') {
          try { restored.setSelectionRange(selStart, selEnd); } catch (_) {}
        }
      }
    }
  }

  function bindStudioEvents(el) {
    el.addEventListener('submit', function (e) {
      if (e.target && e.target.id === 'clAiPackForm') {
        e.preventDefault();
        if (state.jokeDraft.trim()) {
          var err = checkPhrase(state.jokeDraft, 60);
          if (err) {
            state.statusText = err;
            state.statusTone = 'is-error';
            renderStudio();
            return;
          }
          var cleaned = cleanPhrase(state.jokeDraft, 60);
          if (cleaned.length >= 2 && state.insideJokes.length < 5) {
            state.insideJokes.push(cleaned);
            state.jokeDraft = '';
          }
        }
        dealPartyPack();
        if (!state.sampleOpenTracked) {
          state.sampleOpenTracked = true;
          global.CL_MEASUREMENT?.track?.('sample_open', { sku: 'weekend', surface: 'ai_pack' });
        }
      }
    });

    el.addEventListener('input', function (e) {
      var t = e.target;
      if (!t) return;
      if (t.id === 'clAiOccasion') {
        state.occasion = t.value;
        state.presetId = '';
        var c = el.querySelector('#clAiOccasion')?.closest('.cl-ai-field')?.querySelector('.cl-ai-counter');
        if (c) c.textContent = t.value.length + '/90';
      } else if (t.id === 'clAiVibe') {
        state.groupVibe = t.value;
        state.presetId = '';
      } else if (t.id === 'clAiJokeInput') {
        state.jokeDraft = t.value;
      } else if (t.id === 'clAiPlayers') {
        state.playerCount = Math.max(2, Math.min(33, parseInt(t.value, 10) || 8));
        state.presetId = '';
        renderStudio();
      }
    });

    el.addEventListener('change', function (e) {
      var t = e.target;
      if (t && t.dataset && t.dataset.aiGameSelect && t.value) {
        state.selectedGameSlug = t.value;
        renderStudio();
      }
    });

    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target && e.target.id === 'clAiJokeInput') {
        e.preventDefault();
        addJokeTag(e.target.value);
      }
    });

    el.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('button') : null;
      if (!btn || !el.contains(btn)) return;

      if (btn.dataset.aiPreset) {
        applyPreset(btn.dataset.aiPreset);
        if (!state.sampleOpenTracked) {
          state.sampleOpenTracked = true;
          global.CL_MEASUREMENT?.track?.('sample_open', { sku: 'weekend', surface: 'ai_pack' });
        }
        return;
      }
      if (btn.dataset.aiVibePick) {
        state.groupVibe = btn.dataset.aiVibePick;
        state.presetId = '';
        renderStudio();
        return;
      }
      if (btn.dataset.aiAddJoke) {
        var inputEl = el.querySelector('#clAiJokeInput');
        addJokeTag(inputEl ? inputEl.value : state.jokeDraft);
        return;
      }
      if (btn.dataset.aiRemoveJoke !== undefined) {
        var rmIdx = parseInt(btn.dataset.aiRemoveJoke, 10);
        if (!isNaN(rmIdx) && rmIdx >= 0 && rmIdx < state.insideJokes.length) {
          state.insideJokes.splice(rmIdx, 1);
          state.presetId = '';
          renderStudio();
        }
        return;
      }
      if (btn.dataset.aiPlayers) {
        state.playerCount = parseInt(btn.dataset.aiPlayers, 10) || 8;
        state.presetId = '';
        renderStudio();
        return;
      }
      if (btn.dataset.aiTone) {
        state.tone = btn.dataset.aiTone;
        state.presetId = '';
        renderStudio();
        return;
      }
      if (btn.dataset.aiTvToggle) {
        state.tvMode = !state.tvMode;
        renderStudio();
        return;
      }
      if (btn.dataset.aiRound) {
        state.activeRound = btn.dataset.aiRound;
        renderStudio();
        return;
      }
      if (btn.dataset.aiTriviaOpt !== undefined) {
        var optIdx = parseInt(btn.dataset.aiTriviaOpt, 10);
        var tIdx = state.cardIndex.trivia || 0;
        var pk = 'trivia:' + tIdx;
        state.triviaPick[pk] = optIdx;
        state.triviaRevealed[pk] = true;
        renderStudio();
        return;
      }
      if (btn.dataset.aiRevealTrivia) {
        var rIdx = state.cardIndex.trivia || 0;
        var rk = 'trivia:' + rIdx;
        if (state.triviaRevealed[rk]) {
          delete state.triviaRevealed[rk];
          delete state.triviaPick[rk];
        } else {
          state.triviaRevealed[rk] = true;
        }
        renderStudio();
        return;
      }
      if (btn.dataset.aiVote) {
        var roundId = state.activeRound;
        var cIdx = state.cardIndex[roundId] || 0;
        var tally = getVotes(roundId, cIdx);
        if (btn.dataset.aiVote === 'A') tally.a++;
        else tally.b++;
        renderStudio();
        return;
      }
      if (btn.dataset.aiClearVotes) {
        var rId = state.activeRound;
        var ci = state.cardIndex[rId] || 0;
        state.votes[voteKey(rId, ci)] = { a: 0, b: 0 };
        renderStudio();
        return;
      }
      if (btn.dataset.aiNav) {
        var curR = state.activeRound;
        var cur = state.cardIndex[curR] || 0;
        state.cardIndex[curR] = btn.dataset.aiNav === 'next' ? (cur + 1) % 5 : (cur + 4) % 5;
        renderStudio();
        return;
      }
      if (btn.dataset.aiCardIdx !== undefined) {
        var targetIdx = parseInt(btn.dataset.aiCardIdx, 10);
        if (!isNaN(targetIdx) && targetIdx >= 0 && targetIdx < 5) {
          state.cardIndex[state.activeRound] = targetIdx;
          renderStudio();
        }
        return;
      }
      if (btn.dataset.aiTargetGame) {
        state.selectedGameSlug = btn.dataset.aiTargetGame;
        renderStudio();
        return;
      }
      if (btn.dataset.aiUnlockPass) {
        var cards = state.deal && state.deal.liveRoomCards ? state.deal.liveRoomCards : buildLiveRoomCards(state.deal && state.deal.pack, state.deal);
        if (cards) global.__CL_PENDING_LIVE_DECK__ = cards;
        if (global.CL_WEEKEND_FUNNEL && typeof global.CL_WEEKEND_FUNNEL.trackClick === 'function') {
          global.CL_WEEKEND_FUNNEL.trackClick(e, 'ai_pack', 'buy_cta_click');
        }
        global.CL_PRICING_SURVEY?.markCheckoutClicked?.();
        global.CL_MEASUREMENT?.track?.('checkout_click', { sku: 'weekend', surface: 'ai_pack' });
        if (global.CL_V10 && typeof global.CL_V10.openHostPassModal === 'function') {
          global.CL_V10.openHostPassModal();
        } else if (global.location && (global.location.protocol === 'http:' || global.location.protocol === 'https:')) {
          global.location.href = '/pricing';
        }
        return;
      }
      if (btn.dataset.aiPushLive) {
        pushPackToLiveRoom();
        return;
      }
      if (btn.dataset.aiCopyPack) {
        if (btn.dataset.aiBridgeFree === '1' && global.CL_WEEKEND_FUNNEL && typeof global.CL_WEEKEND_FUNNEL.trackClick === 'function') {
          global.CL_WEEKEND_FUNNEL.trackClick(e, 'ai_pack', 'free_continue');
        }
        copyPackToClipboard();
        return;
      }
      if (btn.dataset.aiResetAll) {
        resetAll();
      }
    });
  }

  function ensureHeroTrigger() {
    var ctaRow = document.querySelector('#salonHero .cl-salon-cta-row');
    if (!ctaRow || document.getElementById(TRIGGER_ID)) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = TRIGGER_ID;
    btn.className = 'cl-salon-ai-trigger';
    btn.innerHTML = '<span class="cl-ai-trigger-emblem" aria-hidden="true">&#10022;</span><span>AI Custom Party Pack</span>';
    btn.addEventListener('click', function () {
      var target = document.getElementById(STUDIO_ID);
      if (target) {
        var reduced = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
        target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
        var occasionInput = target.querySelector('#clAiOccasion');
        if (occasionInput && !state.tvMode) {
          occasionInput.focus({ preventScroll: true });
        }
      }
    });
    ctaRow.appendChild(btn);
  }

  function mountStudio() {
    if (isMounting) return;
    var lobbyView = document.getElementById('lobbyView');
    var lobbyBody = document.getElementById('lobbyBody');
    if (!lobbyView || !lobbyBody) return;

    isMounting = true;
    try {
      ensureHeroTrigger();

      var wizard = document.getElementById('quickGameWizard');
      if (!studioEl) {
        studioEl = document.createElement('section');
        studioEl.id = STUDIO_ID;
        studioEl.className = 'cl-ai-studio';
        studioEl.setAttribute('data-band', 'ai-party-pack');
        studioEl.setAttribute('aria-labelledby', 'clAiStudioHeading');
        bindStudioEvents(studioEl);
        renderStudio();
      }

      if (wizard && wizard.parentNode === lobbyBody) {
        if (studioEl.parentNode !== lobbyBody || studioEl.previousElementSibling !== wizard) {
          wizard.insertAdjacentElement('afterend', studioEl);
        }
        studioEl.hidden = false;
      } else {
        // When the 100-game catalog is actively filtered, hide the studio so search results stay above the fold
        if (studioEl.parentNode === lobbyBody) {
          studioEl.hidden = true;
        }
      }

      if (!state.hashScrolled && studioEl && !studioEl.hidden && global.location && global.location.hash === '#' + STUDIO_ID) {
        state.hashScrolled = true;
        var reducedHash = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
        studioEl.scrollIntoView({ behavior: reducedHash ? 'auto' : 'smooth', block: 'start' });
      }
    } finally {
      isMounting = false;
    }
  }

  function boot() {
    mountStudio();
    var lobbyView = document.getElementById('lobbyView');
    if (lobbyView && typeof MutationObserver === 'function' && !observer) {
      observer = new MutationObserver(function (records) {
        if (isMounting) return;
        if (studioEl && records.every(function (r) { return studioEl.contains(r.target); })) return;
        mountStudio();
      });
      observer.observe(lobbyView, { childList: true, subtree: true });
    }
  }

  function pushPackToLiveRoom() {
    var cards = state.deal && state.deal.liveRoomCards ? state.deal.liveRoomCards : buildLiveRoomCards(state.deal && state.deal.pack, state.deal);
    if (!cards) {
      state.statusText = 'Deal a deck first before pushing to a live room.';
      state.statusTone = 'is-error';
      renderStudio();
      return;
    }
    var live = global.CL_LIVE;
    var st = live && typeof live.getStatus === 'function' ? live.getStatus() : null;
    var isHostConnected = Boolean(st && st.connected && st.role === 'host');
    var hasPass = Boolean(live && typeof live.hasWeekendPass === 'function' && live.hasWeekendPass());
    if (isHostConnected && hasPass && typeof live.injectCustomDeck === 'function') {
      live.injectCustomDeck(cards);
      state.statusText = 'Pushed 3-round deck to live room ' + (st.roomCode || '') + '.';
      state.statusTone = 'is-ok';
      renderStudio();
      return;
    }
    global.__CL_PENDING_LIVE_DECK__ = cards;
    if (!state.paywallViewTracked) {
      state.paywallViewTracked = true;
      global.CL_MEASUREMENT?.track?.('pricing_view', { sku: 'weekend', surface: 'ai_pack' });
    }
    global.CL_PRICING_SURVEY?.armSurface?.('ai_pack');
    state.statusText = 'Open a Weekend Pass room to push this deck live to every phone, or keep playing free on one screen.';
    state.statusTone = '';
    renderStudio();
  }

  function getLastLiveRoomCards() {
    return (state.deal && state.deal.liveRoomCards) || null;
  }

  global.CL_AI_PARTY_PACK = {
    PRESETS: PRESETS,
    REGISTRY_LIVE_GAMES: REGISTRY_LIVE_GAMES,
    buildLocalPartyPack: buildLocalPartyPack,
    buildLiveRoomCards: buildLiveRoomCards,
    evaluatePushCapacity: evaluatePushCapacity,
    getLastLiveRoomCards: getLastLiveRoomCards,
    formatPrintablePack: formatPrintablePack,
    mount: mountStudio
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(typeof window !== 'undefined' ? window : globalThis);
