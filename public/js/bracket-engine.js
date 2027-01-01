// CouchLobby Bracket Generator — Pure tournament logic (zero DOM dependencies).
// Shared by the browser controller and node:test unit tests.

export const VALID_SIZES = Object.freeze([4, 8, 16, 32]);
export const MAX_TEAM_NAME_LEN = 48;
export const MAX_TITLE_LEN = 80;
export const STORAGE_KEY = 'couchlobby.bracket.v1';

export const PRESETS = Object.freeze([
  {
    id: 'game-night-8',
    label: 'Game Night Crew (8 teams)',
    title: 'Game Night Championship',
    size: 8,
    teams: [
      'Velvet Owls',
      'Plot Twist Club',
      'Sofa Strategists',
      'Midnight Snackers',
      'Brass Lanterns',
      'Buzzer Bandits',
      'Clue Keepers',
      'Last Slice',
    ],
  },
  {
    id: 'quick-playoff-4',
    label: 'Quick 4-Team Playoff (4 teams)',
    title: 'Friday Quick Playoff',
    size: 4,
    teams: [
      'Couch Aces',
      'Quiet Bluffers',
      'Kitchen Table',
      'Wildcard Crew',
    ],
  },
  {
    id: 'office-trivia-8',
    label: 'Office Trivia Cup (8 teams)',
    title: 'Remote Office Trivia Cup',
    size: 8,
    teams: [
      'Muted Mics',
      'Spreadsheet Wizards',
      'Standup Stars',
      'Reply All',
      'Snack Break',
      'Bug Hunters',
      'Coffee First',
      'Calendar Tetris',
    ],
  },
  {
    id: 'couch-champs-16',
    label: 'Couch Champs 16 (16 teams)',
    title: 'Couch Champs 16',
    size: 16,
    teams: [
      'Barnaby Brigade',
      'Parlor Aces',
      'Velvet Aces',
      'Dice Rollers',
      'Word Moles',
      'Mind Dials',
      'Ink & Ivory',
      'Gold Coiners',
      'Clue Chasers',
      'Trivia Owls',
      'Buzzer Sharks',
      'Secret Agents',
      'Cozy Comets',
      'Bluff Masters',
      'Card Sharks',
      'Final Bell',
    ],
  },
  {
    id: 'mega-32',
    label: 'Mega 32-Team Bracket (32 teams)',
    title: 'Mega 32-Team Showdown',
    size: 32,
    teams: [
      'Amber Foxes',
      'Brass Owls',
      'Cedar Wolves',
      'Crimson Jays',
      'Dusk Ravens',
      'Emerald Elk',
      'Fable Hawks',
      'Garnet Cats',
      'Harbor Seals',
      'Ivory Cranes',
      'Jasper Bears',
      'Kestrel Wing',
      'Lantern Bees',
      'Maple Deer',
      'North Stars',
      'Ochre Lynx',
      'Pine Marten',
      'Quartz Doves',
      'River Otters',
      'Sable Hares',
      'Topaz Swans',
      'Umber Toads',
      'Velvet Moths',
      'Willow Wrens',
      'Yarrow Kits',
      'Zenith Finches',
      'Biscuit Squad',
      'Chalkboard',
      'Dominoes',
      'Easy Street',
      'Flip Side',
      'Grand Finale',
    ],
  },
]);

const CONTROL_CHARS_RE = /[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g;
const MULTI_SPACE_RE = /\s+/g;

export function sanitizeText(raw, maxLen) {
  return String(raw ?? '')
    .replace(CONTROL_CHARS_RE, ' ')
    .replace(MULTI_SPACE_RE, ' ')
    .trim()
    .slice(0, maxLen);
}

export function normalizeSize(size) {
  const n = Number(size);
  return VALID_SIZES.includes(n) ? n : 8;
}

export function getRoundLabels(size) {
  const s = normalizeSize(size);
  if (s === 4) return ['Semifinals', 'Final'];
  if (s === 8) return ['Quarterfinals', 'Semifinals', 'Final'];
  if (s === 16) return ['Round of 16', 'Quarterfinals', 'Semifinals', 'Final'];
  return ['Round of 32', 'Sweet 16', 'Quarterfinals', 'Semifinals', 'Final'];
}

/**
 * Standard single-elimination seed order using recursive fold so #1 and #2
 * sit in opposite halves and can only meet in the Final.
 * 4  -> [1, 4, 2, 3]
 * 8  -> [1, 8, 4, 5, 2, 7, 3, 6]
 * 16 -> [1, 16, 8, 9, 4, 13, 5, 12, 2, 15, 7, 10, 3, 14, 6, 11]
 */
export function standardSeedOrder(size) {
  const s = normalizeSize(size);
  let order = [1, 2];
  while (order.length < s) {
    const sum = order.length * 2 + 1;
    const next = [];
    for (const seed of order) {
      next.push(seed, sum - seed);
    }
    order = next;
  }
  return order;
}

export function createEmptyWinners(size) {
  const s = normalizeSize(size);
  const rounds = Math.log2(s);
  const out = [];
  for (let r = 0; r < rounds; r++) {
    out.push(new Array(s / (2 ** (r + 1))).fill(null));
  }
  return out;
}

function normalizeTeamName(raw, seedNumber) {
  const cleaned = sanitizeText(raw, MAX_TEAM_NAME_LEN);
  return cleaned || `Team ${seedNumber}`;
}

export function createBracketState({ size = 8, title = 'Game Night Championship', teams, winners } = {}) {
  const s = normalizeSize(size);
  const safeTitle = sanitizeText(title, MAX_TITLE_LEN) || 'Game Night Championship';
  const preset = PRESETS.find((p) => p.size === s);
  const sourceTeams = Array.isArray(teams) ? teams : (preset ? preset.teams : []);
  const normalizedTeams = Array.from({ length: s }, (_, i) => normalizeTeamName(sourceTeams[i], i + 1));

  const template = createEmptyWinners(s);
  const normalizedWinners = template.map((row, r) =>
    row.map((_, m) => {
      const val = Array.isArray(winners) && Array.isArray(winners[r]) ? winners[r][m] : null;
      return val === 0 || val === 1 ? val : null;
    })
  );

  const state = {
    title: safeTitle,
    size: s,
    teams: normalizedTeams,
    winners: normalizedWinners,
  };

  // Validate winners top-down so no corrupted state can crown a TBD slot.
  const roundCount = normalizedWinners.length;
  const slots = standardSeedOrder(s).map((seed) => ({ seed }));
  let current = [];
  for (let m = 0; m < slots.length; m += 2) {
    current.push([slots[m], slots[m + 1]]);
  }
  for (let r = 0; r < roundCount; r++) {
    const next = [];
    for (let m = 0; m < current.length; m++) {
      const pick = normalizedWinners[r][m];
      if (pick !== null && !current[m][pick]) {
        normalizedWinners[r][m] = null;
      }
      const resolved = normalizedWinners[r][m];
      const winner = resolved === null ? null : current[m][resolved];
      if (r + 1 < roundCount) {
        const parentIdx = Math.floor(m / 2);
        if (!next[parentIdx]) next[parentIdx] = [null, null];
        next[parentIdx][m % 2] = winner;
      }
    }
    current = next;
  }

  return state;
}

export function getPresetById(id) {
  return PRESETS.find((p) => p.id === id) || PRESETS[0];
}

export function loadPreset(presetId) {
  const preset = getPresetById(presetId);
  return createBracketState({
    title: preset.title,
    size: preset.size,
    teams: preset.teams,
    winners: createEmptyWinners(preset.size),
  });
}

export function computeBracket(state) {
  const s = normalizeSize(state.size);
  const roundLabels = getRoundLabels(s);
  const seedOrder = standardSeedOrder(s);
  const rounds = [];
  let completedMatches = 0;
  let totalMatches = 0;

  let prevWinners = seedOrder.map((seed) => {
    const teamIndex = seed - 1;
    return {
      seed,
      teamIndex,
      name: normalizeTeamName(state.teams[teamIndex], seed),
    };
  });

  for (let r = 0; r < roundLabels.length; r++) {
    const matchCount = prevWinners.length / 2;
    const matches = [];
    const nextEntrants = [];

    for (let m = 0; m < matchCount; m++) {
      const slot0 = prevWinners[m * 2] ?? null;
      const slot1 = prevWinners[m * 2 + 1] ?? null;
      const rawPick = Array.isArray(state.winners[r]) ? state.winners[r][m] : null;
      const winnerSlot = (rawPick === 0 && slot0) || (rawPick === 1 && slot1) ? rawPick : null;
      const winner = winnerSlot === 0 ? slot0 : winnerSlot === 1 ? slot1 : null;

      totalMatches++;
      if (winner) completedMatches++;

      matches.push({
        roundIndex: r,
        matchIndex: m,
        slots: [slot0, slot1],
        winnerSlot,
        winner,
      });
      nextEntrants.push(winner);
    }

    rounds.push({
      roundIndex: r,
      label: roundLabels[r],
      matches,
    });
    prevWinners = nextEntrants;
  }

  const finalRound = rounds[rounds.length - 1];
  const champion = finalRound && finalRound.matches[0] ? finalRound.matches[0].winner : null;

  return {
    title: sanitizeText(state.title, MAX_TITLE_LEN) || 'Game Night Championship',
    size: s,
    roundLabels,
    rounds,
    champion,
    completedMatches,
    totalMatches,
  };
}

export function pickWinner(state, roundIndex, matchIndex, slot) {
  if (slot !== 0 && slot !== 1) return state;
  const computed = computeBracket(state);
  const round = computed.rounds[roundIndex];
  if (!round) return state;
  const match = round.matches[matchIndex];
  if (!match || !match.slots[slot]) return state;

  const nextWinners = state.winners.map((row) => row.slice());
  const prevPick = nextWinners[roundIndex][matchIndex];
  const nextPick = prevPick === slot ? null : slot;

  if (prevPick === nextPick) return state;
  nextWinners[roundIndex][matchIndex] = nextPick;

  // Cascade forward: clear downstream picks whose selected side came from this match.
  let affectedRound = roundIndex;
  let affectedMatch = matchIndex;
  while (affectedRound + 1 < nextWinners.length) {
    const parentRound = affectedRound + 1;
    const parentMatch = Math.floor(affectedMatch / 2);
    const parentSlot = affectedMatch % 2;
    if (nextWinners[parentRound][parentMatch] === parentSlot) {
      nextWinners[parentRound][parentMatch] = null;
      affectedRound = parentRound;
      affectedMatch = parentMatch;
    } else {
      break;
    }
  }

  return {
    ...state,
    winners: nextWinners,
  };
}

export function resizeBracket(state, newSize) {
  const s = normalizeSize(newSize);
  const nextTeams = Array.from({ length: s }, (_, i) => {
    const existing = state.teams[i];
    return existing ? normalizeTeamName(existing, i + 1) : `Team ${i + 1}`;
  });
  return {
    ...state,
    size: s,
    teams: nextTeams,
    winners: createEmptyWinners(s),
  };
}

export function shuffleSeeds(state, rng = Math.random) {
  const shuffled = state.teams.slice();
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = shuffled[i];
    shuffled[i] = shuffled[j];
    shuffled[j] = tmp;
  }
  return {
    ...state,
    teams: shuffled,
    winners: createEmptyWinners(state.size),
  };
}

export function updateTeamName(state, seedIndex, name) {
  const idx = Number(seedIndex);
  if (!Number.isInteger(idx) || idx < 0 || idx >= state.size) return state;
  const nextTeams = state.teams.slice();
  nextTeams[idx] = normalizeTeamName(name, idx + 1);
  return {
    ...state,
    teams: nextTeams,
  };
}

export function updateTitle(state, title) {
  return {
    ...state,
    title: sanitizeText(title, MAX_TITLE_LEN) || 'Game Night Championship',
  };
}

export function applyBulkTeams(state, rawText) {
  const text = String(rawText ?? '');
  const rawEntries = text.includes('\n') || text.includes('\r')
    ? text.split(/\r?\n/)
    : text.split(',');
  const cleaned = rawEntries
    .map((entry) => sanitizeText(entry, MAX_TEAM_NAME_LEN))
    .filter(Boolean);
  const nextTeams = Array.from({ length: state.size }, (_, i) => cleaned[i] || `Team ${i + 1}`);
  return {
    ...state,
    teams: nextTeams,
    winners: createEmptyWinners(state.size),
  };
}

export function resetResults(state) {
  return {
    ...state,
    winners: createEmptyWinners(state.size),
  };
}

function bytesToBase64Url(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const b64 = typeof btoa === 'function'
    ? btoa(binary)
    : Buffer.from(bytes).toString('base64');
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const b64 = padded + '='.repeat(padLen);
  if (typeof atob === 'function') {
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }
  return new Uint8Array(Buffer.from(b64, 'base64'));
}

export function encodeStateToHash(state) {
  const flatWinners = state.winners
    .flat()
    .map((v) => (v === 0 ? '0' : v === 1 ? '1' : '.'))
    .join('');
  const payload = JSON.stringify({
    v: 1,
    t: sanitizeText(state.title, MAX_TITLE_LEN) || 'Game Night Championship',
    s: normalizeSize(state.size),
    n: state.teams.map((name, i) => normalizeTeamName(name, i + 1)),
    w: flatWinners,
  });
  const bytes = new TextEncoder().encode(payload);
  return `#b=${bytesToBase64Url(bytes)}`;
}

export function decodeStateFromHash(hash) {
  if (typeof hash !== 'string') return null;
  const match = /(?:^#|[&?])b=([A-Za-z0-9_-]+)/.exec(hash);
  if (!match) return null;
  try {
    const bytes = base64UrlToBytes(match[1]);
    const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    const obj = JSON.parse(text);
    if (!obj || typeof obj !== 'object' || obj.v !== 1) return null;
    if (!VALID_SIZES.includes(Number(obj.s))) return null;
    const size = Number(obj.s);
    if (!Array.isArray(obj.n) || obj.n.length !== size) return null;
    if (typeof obj.t !== 'string') return null;

    const template = createEmptyWinners(size);
    let winners = template;
    if (typeof obj.w === 'string') {
      let cursor = 0;
      winners = template.map((row) =>
        row.map(() => {
          const ch = obj.w[cursor++];
          return ch === '0' ? 0 : ch === '1' ? 1 : null;
        })
      );
    }

    return createBracketState({
      title: obj.t,
      size,
      teams: obj.n,
      winners,
    });
  } catch {
    return null;
  }
}

export function formatBracketText(state) {
  const computed = computeBracket(state);
  const lines = [
    `${computed.title} (${computed.size}-Team Single Elimination)`,
    `Progress: ${computed.completedMatches}/${computed.totalMatches} matches decided`,
    '',
  ];

  for (const round of computed.rounds) {
    lines.push(`=== ${round.label} ===`);
    for (let i = 0; i < round.matches.length; i++) {
      const m = round.matches[i];
      const a = m.slots[0] ? `#${m.slots[0].seed} ${m.slots[0].name}` : 'TBD';
      const b = m.slots[1] ? `#${m.slots[1].seed} ${m.slots[1].name}` : 'TBD';
      const win = m.winner ? `  ->  Winner: ${m.winner.name}` : '';
      lines.push(`M${i + 1}: ${a}  vs  ${b}${win}`);
    }
    lines.push('');
  }

  if (computed.champion) {
    lines.push(`CHAMPION: #${computed.champion.seed} ${computed.champion.name}`);
    lines.push('');
  }

  lines.push('Built on https://couchlobby.com/bracket-generator/');
  return lines.join('\n');
}
