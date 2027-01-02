// Pure, dependency-free stay-home & Zoom party game picker engine.
// Shared identically between Worker SSR (worker/stay-home-picker.ts)
// and client hydration (public/js/stay-home-picker.js).

export const FREE_ROOM_CAP = 16;
export const PASS_ROOM_CAP = 32;

export const GROUP_BUCKETS = Object.freeze([
  {
    id: '2-4',
    label: '2–4 players',
    shortLabel: '2–4',
    subtitle: 'Date night, roommates & small Zoom chats',
    sampleHeadcount: 4,
    minCheck: 2,
    maxCheck: 4,
    goingOutLow: 160,
    goingOutHigh: 280,
    goingOutLabel: '$160–$280',
    goingOutNote: 'Illustrative US night out for 4 (dinner, one round, rideshare)',
    freeLabel: '1 free room or 1 phone',
  },
  {
    id: '5-8',
    label: '5–8 players',
    shortLabel: '5–8',
    subtitle: 'Living-room crews & Friday Zoom game nights',
    sampleHeadcount: 6,
    minCheck: 5,
    maxCheck: 8,
    goingOutLow: 270,
    goingOutHigh: 480,
    goingOutLabel: '$270–$480',
    goingOutNote: 'Illustrative US night out for 6 (bar tab, trivia entry, transit)',
    freeLabel: '1 free room (up to 16 seats)',
  },
  {
    id: '9-plus',
    label: '9+ players',
    shortLabel: '9+',
    subtitle: 'Full house, reunions & remote team nights',
    sampleHeadcount: 12,
    minCheck: 9,
    maxCheck: 32,
    goingOutLow: 520,
    goingOutHigh: 900,
    goingOutLabel: '$520–$900+',
    goingOutNote: 'Illustrative US group outing for 12 (venue minimum, drinks, transit)',
    freeLabel: 'Free up to 16/room · free splits above',
  },
]);

export const CROWD_SUBRANGES = Object.freeze([
  {
    id: '9-12',
    label: '9–12 players',
    hint: '1 free room · full variety',
    headcount: 10,
    minCheck: 9,
    maxCheck: 12,
    goingOutLabel: '$440–$760',
    goingOutNote: 'Illustrative US group outing for 10 (drinks, apps, rideshares)',
  },
  {
    id: '13-16',
    label: '13–16 players',
    hint: '1 free room · crowd picks',
    headcount: 15,
    minCheck: 13,
    maxCheck: 16,
    goingOutLabel: '$640–$1,100',
    goingOutNote: 'Illustrative US group outing for 15 (venue tab & transit)',
  },
  {
    id: '17-32',
    label: '17–32 players',
    hint: 'Free split rooms or optional $4.99 Pass',
    headcount: 20,
    minCheck: 17,
    maxCheck: 32,
    goingOutLabel: '$850–$1,500+',
    goingOutNote: 'Illustrative US event tab for 20 (private bar table & food)',
  },
]);

export const SETUP_MODES = Object.freeze([
  {
    id: 'living-room',
    label: 'Living Room & TV',
    shortLabel: 'Living room',
    hint: 'Phones join by 4-letter code; laptop or TV displays the shared stage.',
    requiredMode: 'room_code',
    launchVerb: 'Host Free Live Room',
  },
  {
    id: 'zoom',
    label: 'Zoom / Video Call',
    shortLabel: 'Zoom & Meet',
    hint: 'Zero Zoom plugins. Share one public browser tab and paste the 4-letter code in chat.',
    requiredMode: 'room_code',
    launchVerb: 'Start Free Zoom Room',
  },
  {
    id: 'one-phone',
    label: 'One Phone (Pass & Play)',
    shortLabel: 'One phone',
    hint: 'Hold-to-peek secret cards on a single device — works with spotty or zero Wi-Fi.',
    requiredMode: 'pass_and_play',
    launchVerb: 'Open Free Pass-and-Play',
  },
]);

export const INTERMISSION_JOKES = Object.freeze([
  '7.25% mortgage group chat',
  'Who stayed muted for two minutes on Zoom',
  'Splitting $16 takeout fries',
]);

export const ENGINE_PITCH = Object.freeze({
  E01: 'Social deduction',
  E02: 'Comedy & crowd vote',
  E03: 'Quick drawing',
  E04: 'Wavelength & herd read',
  E05: 'Speed trivia & buzzer',
  E06: 'Team word clues',
  E07: 'Tabletop cards & dice',
  E08: 'Head-to-head strategy',
  E09: 'Daily puzzle',
  E10: 'Host deck & prompts',
});

const CURATED_SLUGS = Object.freeze({
  '2-4': {
    'living-room': ['mind-dial', 'word-mole', 'wit-duel', 'split-dilemma', 'quick-sketch', 'agent-grid', 'lucky-seven', 'odd-spectrum'],
    zoom: ['mind-dial', 'quick-sketch', 'split-dilemma', 'wit-duel', 'word-mole', 'emoji-quiz', 'category-sprint', 'closer-year'],
    'one-phone': ['mind-dial', 'word-mole', 'split-dilemma', 'lucky-seven', 'five-sec-doodle', 'category-sprint', 'odd-spectrum', 'place-sleuth'],
  },
  '5-8': {
    'living-room': ['word-mole', 'wit-duel', 'hot-take-court', 'mind-dial', 'agent-grid', 'place-sleuth', 'sketch-relay', 'bluffopedia'],
    zoom: ['wit-duel', 'word-mole', 'split-dilemma', 'majority-mind', 'quick-sketch', 'hot-take-court', 'single-clue-coop', 'relay-trivia'],
    'one-phone': ['word-mole', 'place-sleuth', 'hot-take-court', 'mind-dial', 'single-clue-coop', 'majority-mind', 'night-village', 'split-dilemma'],
  },
  '9-12': {
    'living-room': ['word-mole', 'hot-take-court', 'majority-mind', 'split-dilemma', 'relay-trivia', 'night-village', 'flash-buzzer', 'wit-duel'],
    zoom: ['split-dilemma', 'majority-mind', 'relay-trivia', 'hot-take-court', 'word-mole', 'fact-or-myth', 'rare-answer-dive', 'wit-duel'],
    'one-phone': ['hot-take-court', 'split-dilemma', 'majority-mind', 'mind-dial', 'word-mole', 'emoji-quiz', 'two-facts-one-fib', 'most-likely-deck'],
  },
  '13-16': {
    'living-room': ['hot-take-court', 'split-dilemma', 'majority-mind', 'relay-trivia', 'mind-dial', 'flash-buzzer', 'fact-or-myth', 'emoji-quiz'],
    zoom: ['split-dilemma', 'majority-mind', 'relay-trivia', 'fact-or-myth', 'rare-answer-dive', 'hot-take-court', 'emoji-quiz', 'flash-buzzer'],
    'one-phone': ['hot-take-court', 'split-dilemma', 'majority-mind', 'mind-dial', 'two-facts-one-fib', 'most-likely-deck', 'emoji-quiz', 'act-it-deck'],
  },
  '17-32': {
    'living-room': ['split-dilemma', 'relay-trivia', 'flash-buzzer', 'fact-or-myth', 'rare-answer-dive', 'music-bingo-host'],
    zoom: ['split-dilemma', 'relay-trivia', 'fact-or-myth', 'rare-answer-dive', 'flash-buzzer', 'music-bingo-host'],
    'one-phone': ['split-dilemma', 'act-it-deck', 'never-ever-deck'],
  },
});

const WHY_IT_LANDS = Object.freeze({
  'mind-dial': 'Zero rules overhead: one clue places the group on a shared scale and instantly sparks couch or Zoom debate.',
  'word-mole': 'Secret phone cards keep the table whispering in 90 seconds — no TV required and no awkward silences.',
  'wit-duel': 'Anonymous punchlines and crowd voting work effortlessly over Zoom audio, even for camera-off guests.',
  'hot-take-court': 'Everyone becomes the courtroom jury for playful everyday grievances — scales smoothly up to 16 free players.',
  'split-dilemma': 'Instant two-choice room vote where every phone locks in together; scales up to 20 players cleanly.',
  'majority-mind': 'Try to match the room’s most common answer — easy to join mid-hangout on any mobile browser.',
  'quick-sketch': 'Browser draw-and-guess with zero downloads or ad clutter; guests keep the call audio open while guessing.',
  'agent-grid': 'Two teams trade clever one-word board clues without buying a box or clearing the dining table.',
  'place-sleuth': 'Fast location questioning where one outsider bluffs their way through — great around a single phone or call.',
  'relay-trivia': 'High-tempo team trivia for up to 20 players so loud crowds can split into teams without losing momentum.',
  'flash-buzzer': 'Turns every phone into a millisecond buzzer — hosts up to 16 free or up to 32 with an optional Weekend Pass.',
  'fact-or-myth': 'Rapid true-or-false rounds that keep large remote calls clicking in sync with zero setup.',
  'rare-answer-dive': 'Find the valid answer nobody else picked — ideal for big groups on Zoom or living-room couches.',
  'single-clue-coop': 'Everyone plays on the same team writing one-word hints; duplicate clues cancel out before the reveal.',
  'sketch-relay': 'Pass-the-drawing telephone chain that keeps artists and non-artists laughing alike.',
  'lucky-seven': 'Crisp 5-minute tabletop card luck that fills the gap while waiting for takeout or latecomers.',
  'five-sec-doodle': 'Five-second finger sketches on one phone — hilariously low-stakes for cozy tables.',
  'emoji-quiz': 'Decode quick emoji puzzles across generations without typing essays on a tiny keyboard.',
  'category-sprint': 'One letter, five categories, 90 seconds — duplicates cancel so creative thinkers steal the round.',
  'bluffopedia': 'Write convincing fake definitions for obscure words and try to spot the real dictionary entry.',
  'night-village': 'Moonlit hidden-role deduction for groups that want a dramatic 12-minute centerpiece.',
  'odd-spectrum': 'Built specifically for two players to guess where their partner lands on playful everyday scales.',
  'closer-year': 'Timeline intuition rounds where closest-to-the-year wins — effortless for mixed-age Zoom nights.',
  'two-facts-one-fib': 'Warm up mixed crowds or distant family in three minutes without awkward icebreaker speeches.',
  'most-likely-deck': 'Point-at-the-screen superlative votes tuned PG-safe for roommates, family, and work nights.',
  'act-it-deck': 'High-energy charade prompts on one phone when nobody wants to stare at separate screens.',
  'never-ever-deck': 'Clean, witty group prompts that seat up to 20 around one couch or patio table.',
  'music-bingo-host': 'Run a full crowd bingo card night on a big screen while guests tap tiles on their own phones.',
});

export function formatDurationEn(raw) {
  const s = String(raw || '');
  const match = s.match(/(\d+(?:[–-]\d+)?)/);
  if (match) return `${match[1]} min`;
  if (/自定义|custom/i.test(s)) return 'Custom pace';
  return '5–10 min';
}

export function sanitizeCatalog(rawCatalog) {
  if (!Array.isArray(rawCatalog)) return [];
  const out = [];
  for (const item of rawCatalog) {
    if (!item || typeof item !== 'object') continue;
    const slug = typeof item.slug === 'string' ? item.slug.trim() : '';
    const name = typeof item.name === 'string' ? item.name.trim() : '';
    const minPlayers = Number(item.minPlayers);
    const maxPlayers = Number(item.maxPlayers);
    const modes = Array.isArray(item.modes) ? item.modes.filter((m) => typeof m === 'string') : [];
    const engine = typeof item.engine === 'string' ? item.engine.trim() : '';
    if (!slug || !name || !Number.isFinite(minPlayers) || !Number.isFinite(maxPlayers) || minPlayers < 1 || maxPlayers < minPlayers || !modes.length || !engine) {
      continue;
    }
    out.push({
      slug,
      name,
      engine,
      modes,
      minPlayers,
      maxPlayers,
      duration: formatDurationEn(item.durationLabel ?? item.duration),
      tagline: typeof item.tagline === 'string' ? item.tagline.trim() : '',
    });
  }
  return out;
}

export function sanitizePreviewJoke(raw) {
  const cleaned = String(raw || '')
    .replace(/[<>&"'`]/g, '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 56);
  return cleaned || INTERMISSION_JOKES[0];
}

export function normalizePickerInput(raw) {
  const input = raw && typeof raw === 'object' ? raw : {};
  const rawGroup = String(input.group || '5-8').trim().toLowerCase();
  const group = GROUP_BUCKETS.some((b) => b.id === rawGroup) ? rawGroup : '5-8';

  const rawSetup = String(input.setup || 'living-room').trim().toLowerCase();
  const setup = SETUP_MODES.some((m) => m.id === rawSetup) ? rawSetup : 'living-room';

  const rawCrowd = String(input.crowd || '9-12').trim().toLowerCase();
  const crowd = CROWD_SUBRANGES.some((c) => c.id === rawCrowd) ? rawCrowd : '9-12';

  const joke = sanitizePreviewJoke(input.joke);
  return { group, setup, crowd, joke };
}

function activeTierKey(state) {
  return state.group === '9-plus' ? state.crowd : state.group;
}

function targetBoundsForState(state) {
  if (state.group === '2-4') return { headcount: 4, minNeed: 2, maxNeed: 4 };
  if (state.group === '5-8') return { headcount: 6, minNeed: 5, maxNeed: 8 };
  const sub = CROWD_SUBRANGES.find((c) => c.id === state.crowd) || CROWD_SUBRANGES[0];
  return { headcount: sub.headcount, minNeed: sub.minCheck, maxNeed: sub.maxCheck };
}

function fitsState(game, state, bounds) {
  const setupDef = SETUP_MODES.find((m) => m.id === state.setup) || SETUP_MODES[0];
  if (!game.modes.includes(setupDef.requiredMode)) return false;
  if (game.engine === 'E09') return false;
  if (state.group === '9-plus' && state.crowd === '17-32') {
    return game.minPlayers <= bounds.headcount && game.maxPlayers >= 17;
  }
  if (state.group === '9-plus' && state.crowd === '13-16') {
    return game.minPlayers <= bounds.headcount && game.maxPlayers >= 13;
  }
  // Ensure the game legitimately serves the chosen bucket range (at least the core headcount).
  return game.minPlayers <= bounds.headcount && game.maxPlayers >= bounds.minNeed && game.maxPlayers >= bounds.headcount;
}

function decorateGame(game, state) {
  const freeEffectiveCap = state.setup === 'one-phone' ? game.maxPlayers : Math.min(FREE_ROOM_CAP, game.maxPlayers);
  const passEffectiveCap = state.setup === 'one-phone' ? game.maxPlayers : Math.min(PASS_ROOM_CAP, game.maxPlayers);
  const supportsPassCrowd = state.setup !== 'one-phone' && game.maxPlayers >= 17;
  const isLargePassTier = state.group === '9-plus' && state.crowd === '17-32';

  let fitBadge = '100% Free Core';
  if (state.setup === 'one-phone') {
    fitBadge = isLargePassTier ? `1 phone up to ${game.maxPlayers} · Free` : 'One phone · Free';
  } else if (isLargePassTier) {
    fitBadge = `Free split or 1 Pass room (up to ${passEffectiveCap})`;
  } else if (state.setup === 'zoom') {
    fitBadge = `Zoom-ready · Free up to ${freeEffectiveCap}`;
  } else {
    fitBadge = `1 free room · up to ${freeEffectiveCap}`;
  }

  return {
    ...game,
    genreLabel: ENGINE_PITCH[game.engine] || 'Browser party game',
    whyItLands: WHY_IT_LANDS[game.slug] || game.tagline,
    freeEffectiveCap,
    passEffectiveCap,
    supportsPassCrowd,
    fitBadge,
  };
}

function buildThreeRoundProgram(picks, state) {
  if (!picks.length) return [];
  const used = new Set();
  const take = (predicate) => {
    const found = picks.find((g) => !used.has(g.slug) && predicate(g));
    if (found) {
      used.add(found.slug);
      return found;
    }
    const fallback = picks.find((g) => !used.has(g.slug)) || picks[0];
    used.add(fallback.slug);
    return fallback;
  };

  const round1 = take((g) => ['E04', 'E01', 'E02', 'E05'].includes(g.engine));
  const round2 = take((g) => ['E02', 'E01', 'E06', 'E05'].includes(g.engine) && g.engine !== round1.engine);
  const round3 = take((g) => g.slug !== round1.slug && g.slug !== round2.slug);

  const setupNote =
    state.setup === 'zoom'
      ? 'Drop the 4-letter code in Zoom chat'
      : state.setup === 'one-phone'
        ? 'Pass one phone around the table'
        : 'Phones join by 4-letter code';

  return [
    {
      step: 1,
      phase: 'Round 1 · Warm-Up',
      costTag: '$0 Free',
      timing: 'Minutes 0–10',
      game: round1,
      hostNote: `${setupNote} and launch one quick round while everyone grabs a drink.`,
    },
    {
      step: 2,
      phase: 'Round 2 · Main Event',
      costTag: '$0 Free · Optional $4.99 Custom Deck',
      timing: 'Minutes 12–30',
      game: round2,
      hostNote: 'Keep playing free decks all night, or push your group’s own PG inside jokes live to every phone.',
    },
    {
      step: 3,
      phase: 'Round 3 · Fast Finale',
      costTag: '$0 Free',
      timing: 'Minutes 32–45',
      game: round3,
      hostNote: 'Finish with a high-energy decider before anyone checks the clock — zero cleanup, zero rideshare.',
    },
  ];
}

function buildCapacityNotice(state) {
  if (state.setup === 'one-phone') {
    if (state.group === '9-plus' && state.crowd === '17-32') {
      return {
        tone: 'choice',
        headline: 'One-phone play stays $0 — split big tables into two phone circles',
        detail:
          'Single-device pass-and-play never uses a Weekend Pass. Games below seat up to 20 around one screen; for 21–32 people, pass two free phones in balanced circles (e.g., 10 + 10) or switch to Living Room / Zoom live rooms.',
      };
    }
    return {
      tone: 'free',
      headline: 'Zero Wi-Fi or room code required',
      detail:
        'Every pick below uses hold-to-peek cards on one shared phone — 100% free core play, zero downloads, and no accounts.',
    };
  }

  if (state.group === '9-plus' && state.crowd === '17-32') {
    return {
      tone: 'choice',
      headline: '17–32 players: split into 2 free rooms ($0) or open 1 room with the optional $4.99 72h Pass',
      detail:
        'Free live rooms hold up to 16 active players (including host), so two free rooms of 10 cost $0. Want everyone in a single new live room? The optional $4.99 one-time 72h Weekend Pass unlocks up to 32 active seats on supported games (note: Split Dilemma & Relay Trivia cap at 20; Flash Buzzer & Music Bingo Host scale to 32; Word Mole stays capped at 12).',
    };
  }

  if (state.group === '9-plus' && state.crowd === '13-16') {
    return {
      tone: 'free',
      headline: 'All 13–16 players fit inside 1 free live room ($0)',
      detail:
        'Every title shown below natively supports 13–16 players inside a single free CouchLobby room (host included). No download, no guest login, and no pass required.',
    };
  }

  return {
    tone: 'free',
    headline: '100% free core room — up to 16 active players included',
    detail:
      state.setup === 'zoom'
        ? 'No Zoom App Marketplace install required. Keep your Zoom, Google Meet, or Teams audio open, share the public host tab if desired, and paste the 4-letter code into chat.'
        : 'Host opens one browser tab and shares the 4-letter room code. Every guest joins from their phone browser with zero download and zero sign-up.',
  };
}

export function buildStayHomePlan(rawInput, catalog) {
  const state = normalizePickerInput(rawInput);
  const bucket = GROUP_BUCKETS.find((b) => b.id === state.group) || GROUP_BUCKETS[1];
  const setup = SETUP_MODES.find((m) => m.id === state.setup) || SETUP_MODES[0];
  const subrange = state.group === '9-plus'
    ? (CROWD_SUBRANGES.find((c) => c.id === state.crowd) || CROWD_SUBRANGES[0])
    : null;
  const bounds = targetBoundsForState(state);

  const bySlug = new Map(catalog.map((g) => [g.slug, g]));
  const tierKey = activeTierKey(state);
  const preferredSlugs = (CURATED_SLUGS[tierKey] && CURATED_SLUGS[tierKey][state.setup]) || [];

  const matched = [];
  const seen = new Set();

  for (const slug of preferredSlugs) {
    const g = bySlug.get(slug);
    if (g && fitsState(g, state, bounds) && !seen.has(g.slug)) {
      seen.add(g.slug);
      matched.push(decorateGame(g, state));
    }
  }

  for (const g of catalog) {
    if (matched.length >= 7) break;
    if (!seen.has(g.slug) && fitsState(g, state, bounds)) {
      seen.add(g.slug);
      matched.push(decorateGame(g, state));
    }
  }

  const totalMatchingCount = catalog.filter((g) => fitsState(g, state, bounds)).length;
  const featuredGame = matched[0] || null;
  const rosterGames = matched.slice(1, 7);
  const threeRoundProgram = buildThreeRoundProgram(matched, state);
  const capacityNotice = buildCapacityNotice(state);

  const ledger = {
    groupLabel: subrange ? subrange.label : bucket.label,
    goingOutLabel: subrange ? subrange.goingOutLabel : bucket.goingOutLabel,
    goingOutNote: subrange ? subrange.goingOutNote : bucket.goingOutNote,
    corePriceLabel: '$0.00',
    coreDetail: '100 browser games · 8 daily puzzles · up to 16 active players/room',
    passPriceLabel: '$4.99 once',
    passDetail: 'Optional 72h Weekend Pass · host only · no auto-renewal',
  };

  const intermissionPitch =
    state.group === '9-plus' && state.crowd === '17-32'
      ? 'Keep everyone in one 17–32 player room (on supported games), push custom inside jokes to every phone, and unlock the Host Control Deck — $4.99 once for 72 hours.'
      : state.setup === 'zoom'
        ? 'Turn Round 2 into your team or friend group’s own inside jokes pushed straight to every phone, with Office-Safe PG Lock and an ad-free Zoom screen share — $4.99 once for 72 hours.'
        : 'After Round 1 breaks the ice, keep playing all night for $0 — or turn Round 2 into your table’s own PG inside jokes pushed straight to every phone for $4.99 once (72h).';

  const lineupNames = threeRoundProgram.map((r) => `${r.step}) ${r.game.name}`).join('  ');
  const inviteCopy = [
    `Staying in for game night (${ledger.groupLabel} · ${setup.shortLabel}) — $0, zero downloads, no accounts.`,
    `Lineup: ${lineupNames}`,
    `Join in your browser at https://couchlobby.com/free-browser-party-games/ (I'll drop the 4-letter room code when we start!).`,
  ].join('\n');

  return {
    state,
    bucket,
    setup,
    subrange,
    ledger,
    totalMatchingCount,
    featuredGame,
    rosterGames,
    threeRoundProgram,
    capacityNotice,
    intermissionPitch,
    inviteCopy,
  };
}
