// Pure, dependency-free party game room capacity planning engine.
// Shared identically between Worker SSR (worker/game-night-room-planner.ts)
// and client hydration (public/js/game-night-room-planner.js).

export const FREE_ROOM_CAP = 16;
export const PASS_ROOM_CAP = 32;
export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 32;

export const DEVICE_MODES = [
  {
    id: 'one_phone',
    label: 'One phone (pass-and-play)',
    shortLabel: 'One phone',
    hint: 'Pass one device around the table—no live room code needed.',
  },
  {
    id: 'phones_screen',
    label: 'Phones + shared screen',
    shortLabel: 'Phones + TV',
    hint: 'Each player joins on their phone via a 4-letter live room code.',
  },
  {
    id: 'remote_call',
    label: 'Zoom / Discord remote call',
    shortLabel: 'Zoom / Discord',
    hint: 'Live browser rooms paired with voice, video, or breakout calls.',
  },
];

export const PLAY_STYLES = [
  { id: 'all', label: 'All play styles', engines: null },
  { id: 'social', label: 'Word & Social Deduction', engines: ['E01', 'E06'] },
  { id: 'prompts', label: 'Prompts, Votes & Comedy', engines: ['E02', 'E04'] },
  { id: 'drawing', label: 'Drawing & Sketching', engines: ['E03'] },
  { id: 'trivia', label: 'Trivia & Fast Buzzers', engines: ['E05'] },
  { id: 'tabletop', label: 'Cards, Dice & Micro-Strategy', engines: ['E07', 'E08'] },
];

export const DEFAULT_PLANNER_INPUT = Object.freeze({
  players: 18,
  device: 'phones_screen',
  style: 'all',
  gameSlug: 'word-mole',
});

export const QUICK_PRESETS = [
  {
    id: 'word-mole-18',
    label: '18 players · Word Mole (9+9)',
    input: { players: 18, device: 'phones_screen', style: 'all', gameSlug: 'word-mole' },
  },
  {
    id: 'split-dilemma-20',
    label: '20 players · Split Dilemma',
    input: { players: 20, device: 'phones_screen', style: 'all', gameSlug: 'split-dilemma' },
  },
  {
    id: 'flash-buzzer-24',
    label: '24 players · Flash Buzzer',
    input: { players: 24, device: 'remote_call', style: 'all', gameSlug: 'flash-buzzer' },
  },
  {
    id: 'one-phone-10',
    label: '10 players · One phone',
    input: { players: 10, device: 'one_phone', style: 'all', gameSlug: '' },
  },
  {
    id: 'zoom-16',
    label: '16 players · Zoom call',
    input: { players: 16, device: 'remote_call', style: 'all', gameSlug: '' },
  },
];

const VALID_DEVICE_IDS = new Set(DEVICE_MODES.map((d) => d.id));
const VALID_STYLE_IDS = new Set(PLAY_STYLES.map((s) => s.id));
const STYLE_ENGINES = new Map(PLAY_STYLES.map((s) => [s.id, s.engines ? new Set(s.engines) : null]));

// Editorial ordering only — ensures flagship titles surface before obscure rows when tied.
const PRIORITY_SLUGS = [
  'word-mole',
  'split-dilemma',
  'mind-dial',
  'flash-buzzer',
  'relay-trivia',
  'fact-or-myth',
  'rare-answer-dive',
  'music-bingo-host',
  'majority-mind',
  'sketch-relay',
  'quick-sketch',
  'wit-duel',
  'agent-grid',
  'place-sleuth',
  'night-village',
  'emoji-quiz',
  'lucky-seven',
];
const PRIORITY_RANK = new Map(PRIORITY_SLUGS.map((slug, idx) => [slug, idx]));

/**
 * Convert localized duration labels from games-registry-data.ts into English copy.
 */
export function normalizeDurationLabel(raw) {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed === '自定义') return 'Custom';
  if (trimmed === '即时') return 'Instant';
  if (trimmed === '全程') return 'Full event';
  return trimmed
    .replace(/分钟/g, ' min')
    .replace(/分/g, ' min')
    .replace(/小时/g, ' hr')
    .replace(/秒/g, ' sec')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Strictly validate and normalize games from the authoritative registry.
 * Any record missing required capacity, mode, engine, or routing fields is excluded.
 */
export function sanitizeCatalog(rawGames) {
  if (!Array.isArray(rawGames)) return [];
  const seen = new Set();
  const out = [];
  for (const g of rawGames) {
    if (!g || typeof g !== 'object') continue;
    const slug = typeof g.slug === 'string' ? g.slug.trim() : '';
    const name = typeof g.name === 'string' ? g.name.trim() : '';
    const engine = typeof g.engine === 'string' ? g.engine.trim() : '';
    const minPlayers = g.minPlayers;
    const maxPlayers = g.maxPlayers;
    const modes = Array.isArray(g.modes)
      ? g.modes.filter((m) => typeof m === 'string' && m.trim().length > 0).map((m) => m.trim())
      : [];
    const duration = normalizeDurationLabel(g.durationLabel ?? g.duration);
    const tagline = typeof g.tagline === 'string' ? g.tagline.trim() : '';

    if (!slug || seen.has(slug)) continue;
    if (!name || !engine || !duration) continue;
    if (!Number.isInteger(minPlayers) || minPlayers < 1) continue;
    if (!Number.isInteger(maxPlayers) || maxPlayers < minPlayers) continue;
    if (modes.length === 0) continue;

    seen.add(slug);
    out.push({ slug, name, minPlayers, maxPlayers, modes, engine, duration, tagline });
  }
  return out;
}

/**
 * Clamp and validate planner query/form inputs.
 * @returns {{ players: number, device: string, style: string, gameSlug: string }}
 */
export function clampPlannerInput(raw, catalog) {
  const input = raw && typeof raw === 'object' ? raw : {};
  const parsedPlayers = Number(input.players);
  let players = DEFAULT_PLANNER_INPUT.players;
  if (Number.isFinite(parsedPlayers) && parsedPlayers > 0) {
    players = Math.min(MAX_PLAYERS, Math.max(MIN_PLAYERS, Math.round(parsedPlayers)));
  }

  const device = VALID_DEVICE_IDS.has(input.device) ? input.device : DEFAULT_PLANNER_INPUT.device;
  const style = VALID_STYLE_IDS.has(input.style) ? input.style : DEFAULT_PLANNER_INPUT.style;

  /** @type {string} */
  let gameSlug = DEFAULT_PLANNER_INPUT.gameSlug;
  if (input.gameSlug !== undefined && input.gameSlug !== null) {
    const rawSlug = typeof input.gameSlug === 'string' ? input.gameSlug.trim() : '';
    const hasSlug = rawSlug && Array.isArray(catalog) && catalog.some((g) => g.slug === rawSlug);
    gameSlug = hasSlug ? rawSlug : '';
  } else if (!(Array.isArray(catalog) && catalog.some((g) => g.slug === gameSlug))) {
    gameSlug = '';
  }

  return { players, device, style, gameSlug };
}

/**
 * Compute balanced room/group sizes without collecting player names.
 */
export function partitionIntoRooms(totalPlayers, minPerRoom, maxPerRoom) {
  if (!Number.isInteger(totalPlayers) || totalPlayers < minPerRoom) {
    return {
      feasible: false,
      rooms: [],
      roomCount: 0,
      splitLabel: '',
      reason: `Needs at least ${minPerRoom} players per room.`,
    };
  }
  if (!Number.isInteger(maxPerRoom) || maxPerRoom < minPerRoom) {
    return {
      feasible: false,
      rooms: [],
      roomCount: 0,
      splitLabel: '',
      reason: 'Room cap is lower than the game minimum.',
    };
  }
  if (totalPlayers <= maxPerRoom) {
    return {
      feasible: true,
      rooms: [totalPlayers],
      roomCount: 1,
      splitLabel: String(totalPlayers),
      reason: '',
    };
  }
  const roomCount = Math.ceil(totalPlayers / maxPerRoom);
  const base = Math.floor(totalPlayers / roomCount);
  const rem = totalPlayers % roomCount;
  const rooms = Array.from({ length: roomCount }, (_, i) => (i < rem ? base + 1 : base));
  if (base < minPerRoom) {
    return {
      feasible: false,
      rooms: [],
      roomCount: 0,
      splitLabel: '',
      reason: `Cannot split ${totalPlayers} players into balanced rooms of ${minPerRoom}–${maxPerRoom} without leaving someone out.`,
    };
  }
  return {
    feasible: true,
    rooms,
    roomCount,
    splitLabel: rooms.join(' + '),
    reason: '',
  };
}

function getDeviceMeta(deviceId) {
  return DEVICE_MODES.find((d) => d.id === deviceId) || DEVICE_MODES[1];
}

function supportsLiveRoom(game) {
  return game.modes.includes('room_code');
}

function supportsPassAndPlay(game) {
  return game.modes.includes('pass_and_play');
}

function isHostToolOnly(game) {
  return game.modes.includes('host_tool') && !supportsLiveRoom(game) && !supportsPassAndPlay(game);
}

/**
 * Evaluate a single authoritative game entry against headcount and device setup.
 */
export function evaluateGameForPlan(game, { players, device }) {
  const isOnePhone = device === 'one_phone';
  const liveCapable = supportsLiveRoom(game);
  const passAndPlayCapable = supportsPassAndPlay(game);
  const hostTool = isHostToolOnly(game);

  const freeRoomCap = isOnePhone ? null : FREE_ROOM_CAP;
  const passRoomCap = isOnePhone ? null : PASS_ROOM_CAP;
  const freeEffectiveCap = isOnePhone ? game.maxPlayers : Math.min(FREE_ROOM_CAP, game.maxPlayers);
  const passEffectiveCap = isOnePhone ? game.maxPlayers : Math.min(PASS_ROOM_CAP, game.maxPlayers);

  const formulaText = isOnePhone
    ? `Pass-and-play game cap = ${game.maxPlayers} (no live room limit)`
    : `Free effectiveCap = min(${FREE_ROOM_CAP}, ${game.maxPlayers}) = ${freeEffectiveCap} · With Pass: min(${PASS_ROOM_CAP}, ${game.maxPlayers}) = ${passEffectiveCap}`;

  // 1. Host utility / prop tool distinction (never treated as a live multiplayer room)
  if (hostTool) {
    return {
      game,
      device,
      players,
      minPlayers: game.minPlayers,
      gameCap: game.maxPlayers,
      freeRoomCap,
      passRoomCap,
      freeEffectiveCap,
      passEffectiveCap,
      status: 'host_tool_only',
      passHelps: false,
      freePlan: null,
      passPlan: null,
      formulaText: `Host utility range: ${game.minPlayers}–${game.maxPlayers} (not a live room game)`,
      verdictHeadline: `${game.name} is a host tool, not a live multiplayer room`,
      verdictDetail: `${game.name} runs locally as a helper utility (bracket, wheel, teams, or timer) for ${game.minPlayers}–${game.maxPlayers} participants. It does not consume a live room seat or need a Weekend Party Pass.`,
      honestPassNote: 'A Weekend Party Pass is not needed for host utility tools.',
    };
  }

  // 2. Mode mismatch checks
  if (isOnePhone && !passAndPlayCapable) {
    return {
      game,
      device,
      players,
      minPlayers: game.minPlayers,
      gameCap: game.maxPlayers,
      freeRoomCap,
      passRoomCap,
      freeEffectiveCap,
      passEffectiveCap,
      status: 'mode_mismatch',
      passHelps: false,
      freePlan: null,
      passPlan: null,
      formulaText,
      verdictHeadline: `${game.name} is not built for one-phone pass-and-play`,
      verdictDetail: liveCapable
        ? `Switch to “Phones + shared screen” or “Zoom / Discord” to play ${game.name} in a live room, or pick a pass-and-play title below.`
        : `${game.name} runs as a solo/daily mode (${game.modes.join(', ')}), not a shared-phone group game.`,
      honestPassNote: 'One-phone mode never requires a Weekend Party Pass.',
    };
  }

  if (!isOnePhone && !liveCapable) {
    return {
      game,
      device,
      players,
      minPlayers: game.minPlayers,
      gameCap: game.maxPlayers,
      freeRoomCap,
      passRoomCap,
      freeEffectiveCap,
      passEffectiveCap,
      status: 'mode_mismatch',
      passHelps: false,
      freePlan: null,
      passPlan: null,
      formulaText,
      verdictHeadline: `${game.name} does not use a live room code`,
      verdictDetail: passAndPlayCapable
        ? `${game.name} is a pass-and-play game (${game.minPlayers}–${game.maxPlayers} players). Switch to “One phone” mode to play it around one table.`
        : `${game.name} only supports ${game.modes.join(', ')} mode—pick a live-room game below for multi-device play.`,
      honestPassNote: 'A Weekend Party Pass only expands live room capacity (17–32 players) and cannot convert an offline mode into a live room.',
    };
  }

  // 3. Minimum player threshold check
  if (players < game.minPlayers) {
    return {
      game,
      device,
      players,
      minPlayers: game.minPlayers,
      gameCap: game.maxPlayers,
      freeRoomCap,
      passRoomCap,
      freeEffectiveCap,
      passEffectiveCap,
      status: 'too_few_players',
      passHelps: false,
      freePlan: {
        feasible: false,
        rooms: [],
        roomCount: 0,
        splitLabel: '',
        reason: `Needs at least ${game.minPlayers} players (you entered ${players}).`,
      },
      passPlan: null,
      formulaText,
      verdictHeadline: `Too few players for ${game.name} (needs ${game.minPlayers}+)`,
      verdictDetail: `You entered ${players} ${players === 1 ? 'player' : 'players'}, while ${game.name} requires ${game.minPlayers}–${game.maxPlayers} players to start cleanly. Add ${game.minPlayers - players} more or pick a game with a lower minimum below.`,
      honestPassNote: 'A Weekend Party Pass does not change minimum player counts.',
    };
  }

  // 4. One-phone pass-and-play capacity evaluation
  if (isOnePhone) {
    const circlePlan = partitionIntoRooms(players, game.minPlayers, game.maxPlayers);
    if (!circlePlan.feasible) {
      return {
        game,
        device,
        players,
        minPlayers: game.minPlayers,
        gameCap: game.maxPlayers,
        freeRoomCap,
        passRoomCap,
        freeEffectiveCap,
        passEffectiveCap,
        status: 'split_infeasible',
        passHelps: false,
        freePlan: circlePlan,
        passPlan: null,
        formulaText,
        verdictHeadline: `Cannot split ${players} players evenly for ${game.name}`,
        verdictDetail: circlePlan.reason,
        honestPassNote: 'One-phone mode never requires a Weekend Party Pass.',
      };
    }
    if (circlePlan.roomCount === 1) {
      return {
        game,
        device,
        players,
        minPlayers: game.minPlayers,
        gameCap: game.maxPlayers,
        freeRoomCap,
        passRoomCap,
        freeEffectiveCap,
        passEffectiveCap,
        status: 'one_phone_single',
        passHelps: false,
        freePlan: circlePlan,
        passPlan: null,
        formulaText,
        verdictHeadline: `1 shared phone fits all ${players} players ($0)`,
        verdictDetail: `${game.name} supports ${game.minPlayers}–${game.maxPlayers} players in pass-and-play mode. Pass the phone in order and cover secret cards between turns.`,
        honestPassNote: 'No live room code or Weekend Party Pass needed for one-phone play.',
      };
    }
    return {
      game,
      device,
      players,
      minPlayers: game.minPlayers,
      gameCap: game.maxPlayers,
      freeRoomCap,
      passRoomCap,
      freeEffectiveCap,
      passEffectiveCap,
      status: 'one_phone_split',
      passHelps: false,
      freePlan: circlePlan,
      passPlan: null,
      formulaText,
      verdictHeadline: `Split into ${circlePlan.roomCount} phones/circles (${circlePlan.splitLabel}) — $0`,
      verdictDetail: `${game.name} caps at ${game.maxPlayers} players per circle. Run ${circlePlan.roomCount} parallel pass-and-play circles of ${circlePlan.splitLabel} seats so everyone gets turns without long waits.`,
      honestPassNote: 'Even a Weekend Party Pass cannot raise a game’s own player cap above ' + game.maxPlayers + '.',
    };
  }

  // 5. Live room (phones_screen or remote_call) evaluation
  const freePlan = partitionIntoRooms(players, game.minPlayers, freeEffectiveCap);
  if (!freePlan.feasible) {
    return {
      game,
      device,
      players,
      minPlayers: game.minPlayers,
      gameCap: game.maxPlayers,
      freeRoomCap,
      passRoomCap,
      freeEffectiveCap,
      passEffectiveCap,
      status: 'split_infeasible',
      passHelps: false,
      freePlan,
      passPlan: null,
      formulaText,
      verdictHeadline: `Cannot split ${players} players evenly for ${game.name}`,
      verdictDetail: freePlan.reason,
      honestPassNote: `Free rooms cap at ${FREE_ROOM_CAP}; ${game.name} caps at ${game.maxPlayers}.`,
    };
  }

  // Fits in a single free room
  if (players <= freeEffectiveCap) {
    const note =
      game.maxPlayers < FREE_ROOM_CAP
        ? `Free room cap is ${FREE_ROOM_CAP}, so ${game.name}’s own cap of ${game.maxPlayers} is the binding limit. You do not need a Weekend Party Pass.`
        : `All ${players} active players (including host) fit inside 1 free live room (up to ${FREE_ROOM_CAP}). No Weekend Party Pass needed.`;
    return {
      game,
      device,
      players,
      minPlayers: game.minPlayers,
      gameCap: game.maxPlayers,
      freeRoomCap,
      passRoomCap,
      freeEffectiveCap,
      passEffectiveCap,
      status: 'single_free_room',
      passHelps: false,
      freePlan,
      passPlan: null,
      formulaText,
      verdictHeadline: `1 free live room fits all ${players} players ($0)`,
      verdictDetail: `${game.name} supports ${game.minPlayers}–${game.maxPlayers} players. Open one free 4-letter room and count the host inside the ${players} active seats.`,
      honestPassNote: note,
    };
  }

  // Pass unlocks 1 single room (17–32 players AND game supports >= players)
  if (players > FREE_ROOM_CAP && players <= passEffectiveCap) {
    const passPlan = {
      feasible: true,
      rooms: [players],
      roomCount: 1,
      splitLabel: String(players),
      reason: '',
    };
    const isRemote = device === 'remote_call';
    return {
      game,
      device,
      players,
      minPlayers: game.minPlayers,
      gameCap: game.maxPlayers,
      freeRoomCap,
      passRoomCap,
      freeEffectiveCap,
      passEffectiveCap,
      status: 'free_split_or_pass_single',
      passHelps: true,
      freePlan,
      passPlan,
      formulaText,
      verdictHeadline: `Free split (${freePlan.splitLabel}) OR 1 room with Weekend Pass`,
      verdictDetail: isRemote
        ? `${game.name} supports up to ${game.maxPlayers} players. Stay free with ${freePlan.roomCount} breakout rooms (${freePlan.splitLabel}), or keep all ${players} active players (host included) in one new room using the optional $4.99 72h Weekend Party Pass.`
        : `${game.name} supports up to ${game.maxPlayers} players. Stay free by running ${freePlan.roomCount} balanced rooms (${freePlan.splitLabel}), or keep all ${players} active players (host included) in one new room with the optional $4.99 72h Weekend Party Pass.`,
      honestPassNote: 'Optional $4.99 one-time payment for 72 hours (no auto-renewal). Requires Google sign-in in the purchasing browser and applies only to new rooms opened after payment confirmation.',
    };
  }

  // Game cap is the hard bottleneck (e.g. 18 players wanting Word Mole cap 12, or 24 wanting Split Dilemma cap 20)
  const roomWord = freePlan.roomCount === 1 ? 'room' : 'rooms';
  const passDetail =
    players <= PASS_ROOM_CAP
      ? `Even with the $4.99 Weekend Party Pass, ${game.name} cannot seat ${players} players in one room because its per-game cap is ${game.maxPlayers} (min(${PASS_ROOM_CAP}, ${game.maxPlayers}) = ${passEffectiveCap}). Run ${freePlan.roomCount} free ${roomWord} (${freePlan.splitLabel}) instead—or pick a 17–32 player game below.`
      : `${game.name} caps at ${game.maxPlayers} players, so split into ${freePlan.roomCount} free ${roomWord} (${freePlan.splitLabel}).`;

  return {
    game,
    device,
    players,
    minPlayers: game.minPlayers,
    gameCap: game.maxPlayers,
    freeRoomCap,
    passRoomCap,
    freeEffectiveCap,
    passEffectiveCap,
    status: 'split_game_cap',
    passHelps: false,
    freePlan,
    passPlan: null,
    formulaText,
    verdictHeadline: `Split into ${freePlan.roomCount} free ${roomWord}: ${freePlan.splitLabel} seats ($0)`,
    verdictDetail: `${game.name} allows ${game.minPlayers}–${game.maxPlayers} players per room. Splitting ${players} active players into ${freePlan.splitLabel} keeps every seat inside the free ${FREE_ROOM_CAP}-player room limit and inside ${game.name}’s cap.`,
    honestPassNote: passDetail,
  };
}

function matchesStyle(game, styleId) {
  const engines = STYLE_ENGINES.get(styleId);
  if (!engines) return true;
  return engines.has(game.engine);
}

function compareByFit(a, b, players) {
  const rankA = PRIORITY_RANK.has(a.slug) ? PRIORITY_RANK.get(a.slug) : 999;
  const rankB = PRIORITY_RANK.has(b.slug) ? PRIORITY_RANK.get(b.slug) : 999;
  if (rankA !== rankB) return rankA - rankB;
  const spanA = a.maxPlayers - players;
  const spanB = b.maxPlayers - players;
  if (spanA >= 0 && spanB >= 0 && spanA !== spanB) return spanA - spanB;
  return b.maxPlayers - a.maxPlayers || a.name.localeCompare(b.name);
}

function buildPlainTextSummary(selectedEvaluation, input) {
  const deviceMeta = getDeviceMeta(input.device);
  const g = selectedEvaluation.game;
  const lines = [
    `CouchLobby Room Capacity Plan (anonymous seats, host included)`,
    `Group size: ${input.players} players · Setup: ${deviceMeta.label}`,
    `Selected game: ${g.name} (${g.minPlayers}–${g.maxPlayers} players, ${g.duration})`,
    `Verdict: ${selectedEvaluation.verdictHeadline}`,
    `Capacity rule: ${selectedEvaluation.formulaText}`,
  ];
  if (selectedEvaluation.freePlan?.feasible) {
    selectedEvaluation.freePlan.rooms.forEach((seats, idx) => {
      const label = input.device === 'one_phone' ? `Circle ${idx + 1}` : `Room ${idx + 1}`;
      lines.push(`- ${label}: ${seats} seats (free)`);
    });
  }
  if (selectedEvaluation.passHelps) {
    lines.push(`- Single-room option: 1 room of ${input.players} seats with optional $4.99 Weekend Party Pass (72h one-time, no renewal, new rooms opened after confirmation)`);
  }
  lines.push(`Rules: https://couchlobby.com/${g.slug}/rules`);
  lines.push(`Play: https://couchlobby.com/${g.slug}`);
  return lines.join('\n');
}

/**
 * Full deterministic room capacity plan for a validated catalog.
 */
export function buildRoomPlan(rawInput, rawCatalog) {
  const catalog = Array.isArray(rawCatalog) ? rawCatalog : [];
  const input = clampPlannerInput(rawInput, catalog);
  const isOnePhone = input.device === 'one_phone';

  const modeCompatible = catalog.filter((g) => {
    if (isHostToolOnly(g)) return false;
    return isOnePhone ? supportsPassAndPlay(g) : supportsLiveRoom(g);
  });

  const styled = modeCompatible.filter((g) => matchesStyle(g, input.style));
  const pool = styled.length > 0 ? styled : modeCompatible;

  const singleRoomFreeAll = [];
  const singleRoomPassAll = [];
  const splitRoomAll = [];

  for (const game of pool) {
    const ev = evaluateGameForPlan(game, input);
    if (ev.status === 'single_free_room' || ev.status === 'one_phone_single') {
      singleRoomFreeAll.push(ev);
    } else if (ev.status === 'free_split_or_pass_single') {
      singleRoomPassAll.push(ev);
    } else if (ev.status === 'split_game_cap' || ev.status === 'one_phone_split') {
      splitRoomAll.push(ev);
    }
  }

  singleRoomFreeAll.sort((a, b) => compareByFit(a.game, b.game, input.players));
  singleRoomPassAll.sort((a, b) => compareByFit(a.game, b.game, input.players));
  splitRoomAll.sort((a, b) => {
    if (a.freePlan.roomCount !== b.freePlan.roomCount) {
      return a.freePlan.roomCount - b.freePlan.roomCount;
    }
    return compareByFit(a.game, b.game, input.players);
  });

  let selectedEvaluation = null;
  if (input.gameSlug) {
    const chosen = catalog.find((g) => g.slug === input.gameSlug);
    if (chosen) selectedEvaluation = evaluateGameForPlan(chosen, input);
  }
  if (!selectedEvaluation) {
    selectedEvaluation =
      singleRoomFreeAll[0] ||
      singleRoomPassAll[0] ||
      splitRoomAll[0] ||
      (pool[0] ? evaluateGameForPlan(pool[0], input) : null);
  }

  const alternativeUpgrades = [];
  if (
    selectedEvaluation &&
    ['split_game_cap', 'mode_mismatch', 'too_few_players', 'split_infeasible', 'host_tool_only'].includes(
      selectedEvaluation.status
    )
  ) {
    const candidates = [...singleRoomFreeAll, ...singleRoomPassAll].filter(
      (ev) => ev.game.slug !== selectedEvaluation.game.slug
    );
    alternativeUpgrades.push(...candidates.slice(0, 4));
  }

  return {
    input,
    deviceMeta: getDeviceMeta(input.device),
    styleFilterFallback: styled.length === 0 && modeCompatible.length > 0,
    catalogSize: catalog.length,
    selectedEvaluation,
    singleRoomFree: singleRoomFreeAll.slice(0, 8),
    singleRoomFreeCount: singleRoomFreeAll.length,
    singleRoomPass: singleRoomPassAll,
    singleRoomPassCount: singleRoomPassAll.length,
    splitRoomPicks: splitRoomAll.slice(0, 6),
    splitRoomCount: splitRoomAll.length,
    alternativeUpgrades,
    plainTextSummary: selectedEvaluation ? buildPlainTextSummary(selectedEvaluation, input) : '',
  };
}
