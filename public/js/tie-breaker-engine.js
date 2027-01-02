export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 16;
export const FREE_ROOM_CAP = 16;
export const PASS_ROOM_CAP = 32;

export const GROUP_PRESETS = [
  { id: 'duel-2', label: '2 players (Head-to-Head)', shortLabel: '2 players', players: 2 },
  { id: 'table-6', label: '3–6 players (Small Table)', shortLabel: '3–6 players', players: 6 },
  { id: 'party-10', label: '7–12 players (House Party)', shortLabel: '7–12 players', players: 10 },
  { id: 'crowd-16', label: '13–16 players (Big Group / Office)', shortLabel: '13–16 players', players: 16 },
];

export const VIBES = [
  { id: 'all', label: 'Any setting' },
  { id: 'living-room', label: 'Living Room / Bar' },
  { id: 'remote', label: 'Zoom / Video Call' },
  { id: 'office', label: 'Office / Work-Safe' },
];

export const CATEGORIES = [
  { id: 'all', label: 'All 60s formats' },
  { id: 'lightning-trivia', label: 'Lightning Trivia' },
  { id: 'rapid-word', label: 'Rapid Word & Bluff' },
  { id: 'crowd-vote', label: 'Crowd-Vote Mic Drop' },
  { id: 'wheel-warmup', label: 'Instant Wheel Decider' },
];

export const CATEGORY_LABELS = {
  'lightning-trivia': 'Lightning Trivia',
  'rapid-word': 'Rapid Word & Bluff',
  'crowd-vote': 'Crowd-Vote Mic Drop',
  'wheel-warmup': 'Instant Wheel Decider',
};

export const TIE_BREAKER_CHALLENGES = [
  {
    id: 'one-word-alibi',
    title: 'One-Word Alibi',
    category: 'rapid-word',
    vibes: ['living-room', 'remote', 'office'],
    minPlayers: 3,
    maxPlayers: 12,
    durationSec: 60,
    setup: 'Give tied contenders 15 seconds to think, then everyone votes on who sounded least convincing.',
    prompt: 'Describe “airport coffee” in exactly one word—without using coffee, expensive, or burnt.',
    tieWinRule: 'Weakest or repeated clue gets eliminated; surviving contender takes the crown.',
    gameSlug: 'word-mole',
    gameName: 'Word Mole',
    gameHref: '/word-mole',
    rulesHref: '/word-mole/rules',
  },
  {
    id: 'double-bluff-mole',
    title: 'Double-Bluff Definition',
    category: 'rapid-word',
    vibes: ['living-room', 'remote'],
    minPlayers: 3,
    maxPlayers: 12,
    durationSec: 60,
    setup: 'The host whispers one secret word. Tied players take turns dropping one calm, vague clue.',
    prompt: 'Pitch a fake textbook definition of your secret word like you’re totally sure it’s right.',
    tieWinRule: 'Most votes for “sounds actually real” breaks the deadlock instantly.',
    gameSlug: 'word-mole',
    gameName: 'Word Mole',
    gameHref: '/word-mole',
    rulesHref: '/word-mole/rules',
  },
  {
    id: 'buzzer-bolt-three',
    title: 'Three-Buzz Lightning Round',
    category: 'lightning-trivia',
    vibes: ['living-room', 'remote', 'office'],
    minPlayers: 2,
    maxPlayers: 16,
    durationSec: 60,
    setup: 'Open Flash Buzzer on phones so nobody argues over who raised a hand first.',
    prompt: 'Host reads three rapid-fire trivia toss-ups. First clean buzz gets 5 seconds to answer.',
    tieWinRule: 'First contender to 2 correct answers wins; wrong buzz hands the steal to the rival.',
    gameSlug: 'flash-buzzer',
    gameName: 'Flash Buzzer',
    gameHref: '/flash-buzzer',
    rulesHref: '/flash-buzzer/rules',
  },
  {
    id: 'head-to-head-number-lock',
    title: 'Nearest-Number Showdown',
    category: 'lightning-trivia',
    vibes: ['living-room', 'remote', 'office'],
    minPlayers: 2,
    maxPlayers: 16,
    durationSec: 30,
    setup: 'Both contenders write or type their guess secretly and reveal on the count of three.',
    prompt: 'Without searching: what year did the very first commercial emoji set launch on mobile phones? (Answer: 1999.)',
    tieWinRule: 'Closest absolute guess wins the tie on the spot—no overtime needed.',
    gameSlug: 'closer-year',
    gameName: 'Closer Year',
    gameHref: '/closer-year',
    rulesHref: '/closer-year/rules',
  },
  {
    id: 'relay-sudden-death',
    title: 'Sudden-Death Trivia Volley',
    category: 'lightning-trivia',
    vibes: ['living-room', 'remote', 'office'],
    minPlayers: 4,
    maxPlayers: 16,
    durationSec: 60,
    setup: 'Pick one category everyone knows—movies, snacks, geography, or 2000s music.',
    prompt: 'Alternate naming items inside the category with a strict 5-second clock per turn. Zero repeats.',
    tieWinRule: 'First hesitation, duplicate, or wrong answer hands the victory straight over.',
    gameSlug: 'relay-trivia',
    gameName: 'Relay Trivia',
    gameHref: '/relay-trivia',
    rulesHref: '/relay-trivia/rules',
  },
  {
    id: 'five-second-triad',
    title: 'Five-Second Triad',
    category: 'lightning-trivia',
    vibes: ['living-room', 'remote', 'office'],
    minPlayers: 3,
    maxPlayers: 12,
    durationSec: 30,
    setup: 'Flip the clock to 5 seconds per contender. The rest of the room counts out loud or watches the timer.',
    prompt: 'Name 3 things adults pretend to understand completely (taxes, wine tasting, router blinking lights…).',
    tieWinRule: 'Hit 3 clear answers before zero to stay alive; first miss breaks the tie.',
    gameSlug: 'five-sec-dash',
    gameName: 'Five Sec Dash',
    gameHref: '/five-sec-dash',
    rulesHref: '/five-sec-dash/rules',
  },
  {
    id: 'letter-sprint-duel',
    title: 'Single-Letter Triple Dash',
    category: 'rapid-word',
    vibes: ['living-room', 'remote', 'office'],
    minPlayers: 2,
    maxPlayers: 12,
    durationSec: 60,
    setup: 'Host calls one letter (like M, S, or B) and hits the 60-second timer.',
    prompt: 'Type one word each for: a snack, a city, and a terrible gift—all starting with the chosen letter.',
    tieWinRule: 'Fastest valid triple wins; identical words cancel out and trigger a 15-second bonus letter.',
    gameSlug: 'category-sprint',
    gameName: 'Category Sprint',
    gameHref: '/category-sprint',
    rulesHref: '/category-sprint/rules',
  },
  {
    id: 'forbidden-pitch-sprint',
    title: 'Zero-Buzzer Taboo Clue',
    category: 'rapid-word',
    vibes: ['living-room', 'office'],
    minPlayers: 2,
    maxPlayers: 12,
    durationSec: 60,
    setup: 'Each tied contender picks a teammate—or the host plays neutral guesser for both.',
    prompt: 'Get the guesser to say “hangover” or “deadline” without saying sleep, tired, work, or late.',
    tieWinRule: 'Faster clean guess wins; saying a banned word automatically ends your run.',
    gameSlug: 'category-sprint',
    gameName: 'Category Sprint',
    gameHref: '/category-sprint',
    rulesHref: '/category-sprint/rules',
  },
  {
    id: 'worst-slogan-mic-drop',
    title: 'Worst Honest Slogan',
    category: 'crowd-vote',
    vibes: ['living-room', 'remote'],
    minPlayers: 3,
    maxPlayers: 12,
    durationSec: 60,
    setup: 'Both contenders write one line anonymously. Host reads both entries in the exact same flat tone.',
    prompt: 'Write the brutally honest slogan for a Monday 8:00 AM dentist appointment.',
    tieWinRule: 'Room votes on three! Most hands, chat reactions, or live-room votes claims the win.',
    gameSlug: 'wit-duel',
    gameName: 'Wit Duel',
    gameHref: '/wit-duel',
    rulesHref: '/wit-duel/rules',
  },
  {
    id: 'out-of-office-excuse',
    title: 'One-Line OOO Mic Drop',
    category: 'crowd-vote',
    vibes: ['remote', 'office'],
    minPlayers: 3,
    maxPlayers: 12,
    durationSec: 60,
    setup: 'Perfect for Slack or Zoom ties—give 30 seconds to type, then read entries blind.',
    prompt: 'Draft a polite, slightly unhinged 1-sentence out-of-office auto-reply for taking Friday off.',
    tieWinRule: 'Single anonymous crowd vote breaks the tie; tied votes go to whoever wrote fewer words.',
    gameSlug: 'wit-duel',
    gameName: 'Wit Duel',
    gameHref: '/wit-duel',
    rulesHref: '/wit-duel/rules',
  },
  {
    id: 'petty-court-case',
    title: '20-Second Hot Take Court',
    category: 'crowd-vote',
    vibes: ['living-room', 'remote', 'office'],
    minPlayers: 3,
    maxPlayers: 16,
    durationSec: 60,
    setup: 'Assign one contender “pro” and the other “con” by coin flip. 20 seconds each, zero interruptions.',
    prompt: 'Argue for or against: “Sparkling water tastes like television static and deserves respect.”',
    tieWinRule: 'The rest of the room acts as jury and points simultaneously at the stronger closing line.',
    gameSlug: 'hot-take-court',
    gameName: 'Hot Take Court',
    gameHref: '/hot-take-court',
    rulesHref: '/hot-take-court/rules',
  },
  {
    id: 'unpopular-defense',
    title: 'Playful Defense Brief',
    category: 'crowd-vote',
    vibes: ['living-room', 'remote'],
    minPlayers: 3,
    maxPlayers: 16,
    durationSec: 60,
    setup: 'Each contender gets 25 seconds to deliver a passionate courtroom opening statement.',
    prompt: 'Defend one low-stakes crime: replying “sounds good” in a group chat without reading above it.',
    tieWinRule: 'Biggest laugh + jury vote decides the winner before the next round starts.',
    gameSlug: 'hot-take-court',
    gameName: 'Hot Take Court',
    gameHref: '/hot-take-court',
    rulesHref: '/hot-take-court/rules',
  },
  {
    id: 'spectrum-mind-lock',
    title: 'Spectrum Pin Drop',
    category: 'crowd-vote',
    vibes: ['living-room', 'remote', 'office'],
    minPlayers: 2,
    maxPlayers: 16,
    durationSec: 60,
    setup: 'Pick a scale from 1 to 10. One non-tied player holds the secret target number.',
    prompt: 'Scale: “Cozy” (1) to “Chaotic” (10). Give one everyday clue—no numbers allowed—and reveal guesses together.',
    tieWinRule: 'Closest guess to the secret target takes the match; exact hit earns instant bragging rights.',
    gameSlug: 'mind-dial',
    gameName: 'Mind Dial',
    gameHref: '/mind-dial',
    rulesHref: '/mind-dial/rules',
  },
  {
    id: 'two-player-wavelength',
    title: 'Exact-Match Read',
    category: 'rapid-word',
    vibes: ['living-room', 'remote', 'office'],
    minPlayers: 2,
    maxPlayers: 16,
    durationSec: 30,
    setup: 'Built for 2-player head-to-head ties with zero audience required.',
    prompt: 'On a 1–10 scale from “Completely skippable” to “Mandatory tradition,” silently pick a number for brunch.',
    tieWinRule: 'If you have a neutral third person, closest to their number wins; otherwise re-roll on a category clue.',
    gameSlug: 'mind-dial',
    gameName: 'Mind Dial',
    gameHref: '/mind-dial',
    rulesHref: '/mind-dial/rules',
  },
  {
    id: 'wheel-sudden-question',
    title: 'Wheel Spin Final Question',
    category: 'wheel-warmup',
    vibes: ['living-room', 'remote', 'office'],
    minPlayers: 2,
    maxPlayers: 16,
    durationSec: 60,
    setup: 'Share the Icebreaker Wheel tab and let one clean spin pick the decider prompt.',
    prompt: 'Each contender gets 20 seconds to answer the spun question. Bonus points for specificity over generic fluff.',
    tieWinRule: 'Room snaps, claps, or drops an emoji vote to crown the sharper 20-second answer.',
    gameSlug: 'icebreaker-wheel',
    gameName: 'Icebreaker Wheel',
    gameHref: '/icebreaker-wheel/',
    rulesHref: '/guides/icebreaker-games-for-adults',
  },
  {
    id: 'wheel-rapid-two-pick',
    title: 'Double-Spin Story Clash',
    category: 'wheel-warmup',
    vibes: ['living-room', 'remote', 'office'],
    minPlayers: 2,
    maxPlayers: 16,
    durationSec: 60,
    setup: 'Spin the Icebreaker Wheel twice to lock in a random constraint for both finalists.',
    prompt: 'Combine both spun prompts into a single 15-second pitch for a fictional weekend getaway.',
    tieWinRule: 'Most convincing pitch wins on the spot—perfect when everyone is tired of trivia.',
    gameSlug: 'icebreaker-wheel',
    gameName: 'Icebreaker Wheel',
    gameHref: '/icebreaker-wheel/',
    rulesHref: '/guides/icebreaker-games-for-adults',
  },
  {
    id: 'crowd-buzzer-lightning',
    title: 'Big-Room Buzzer Showdown',
    category: 'wheel-warmup',
    vibes: ['remote', 'office', 'living-room'],
    minPlayers: 6,
    maxPlayers: 16,
    durationSec: 60,
    setup: 'Ideal when 10–16 adults are watching—keep the crowd involved as tie-break voters or buzzers.',
    prompt: 'Spin for a category, unlock Flash Buzzer, and award the win to the first phone buzz with a real answer.',
    tieWinRule: 'Timestamp-locked buzz wins every photo finish with zero living-room arguments.',
    gameSlug: 'flash-buzzer',
    gameName: 'Flash Buzzer',
    gameHref: '/flash-buzzer',
    rulesHref: '/flash-buzzer/rules',
  },
  {
    id: 'year-bracket-finale',
    title: 'Pop-Culture Year Gamble',
    category: 'lightning-trivia',
    vibes: ['living-room', 'remote'],
    minPlayers: 2,
    maxPlayers: 12,
    durationSec: 60,
    setup: 'Use Closer Year so everyone guesses on their own phone without seeing the rival’s number.',
    prompt: 'Guess the release year of a classic movie or song—lock in your slider before the 30-second horn.',
    tieWinRule: 'Closest year steals the win; exact year locks out the round immediately.',
    gameSlug: 'closer-year',
    gameName: 'Closer Year',
    gameHref: '/closer-year',
    rulesHref: '/closer-year/rules',
  },
];

export const FEATURED_LAUNCH_GAMES = [
  {
    slug: 'word-mole',
    name: 'Word Mole',
    href: '/word-mole',
    rulesHref: '/word-mole/rules',
    players: '3–12 players',
    duration: '5–10 min',
    tieFit: 'One-word clue showdown',
    blurb: 'Drop crisp clues, spot the odd card, and resolve ties by vote when nobody wants trivia.',
  },
  {
    slug: 'relay-trivia',
    name: 'Relay Trivia',
    href: '/relay-trivia',
    rulesHref: '/relay-trivia/rules',
    players: '4–20 players',
    duration: '10–15 min',
    tieFit: 'Sudden-death team trivia',
    blurb: 'Split into quick dueling sides and clear a high-stakes board question under pressure.',
  },
  {
    slug: 'flash-buzzer',
    name: 'Flash Buzzer',
    href: '/flash-buzzer',
    rulesHref: '/flash-buzzer/rules',
    players: '2–50 players',
    duration: 'Instant',
    tieFit: 'Millisecond phone buzzer',
    blurb: 'Turns every guest phone into a lockout buzzer so photo-finish ties never end in an argument.',
  },
  {
    slug: 'icebreaker-wheel',
    name: 'Icebreaker Wheel',
    href: '/icebreaker-wheel/',
    rulesHref: '/guides/icebreaker-games-for-adults',
    players: '2–16 players',
    duration: '90 sec',
    tieFit: 'Instant screen-share spin',
    blurb: 'No room code required—share one tab on Zoom or the couch and spin a fair prompt fast.',
  },
  {
    slug: 'wit-duel',
    name: 'Wit Duel',
    href: '/wit-duel',
    rulesHref: '/wit-duel/rules',
    players: '3–12 players',
    duration: '8–12 min',
    tieFit: 'Anonymous crowd-vote duel',
    blurb: 'Write one sharp comeback blindly and let the room crown the winner with zero bias.',
  },
  {
    slug: 'mind-dial',
    name: 'Mind Dial',
    href: '/mind-dial',
    rulesHref: '/mind-dial/rules',
    players: '2–16 players',
    duration: '6–12 min',
    tieFit: 'Closest-pin wavelength read',
    blurb: 'Great for 2-player ties or big rooms—measure who reads the room closest on a 1–10 scale.',
  },
];

export const HOST_CHEAT_SHEET_ROUNDS = [
  'Round 1 · One-Word Alibi (60s) — Word Mole warm-up: describe an everyday object in one word; weakest clue bows out.',
  'Round 2 · Millisecond Buzzer Bolt (60s) — Flash Buzzer: first to 2 clean trivia buzzes breaks any 2–16 player tie.',
  'Round 3 · Nearest-Year Lock (30s) — Closer Year: simultaneous secret guess; closest year takes the crown.',
  'Round 4 · Five-Second Triad (30s) — Five Sec Dash: name 3 examples before the buzzer; first miss loses.',
  'Round 5 · Single-Letter Sprint (60s) — Category Sprint: snack + city + terrible gift starting with one called letter.',
  'Round 6 · Worst Honest Slogan (60s) — Wit Duel: anonymous 1-line pitch; read flat, let the room vote on three.',
  'Round 7 · 20-Second Hot Take Court (60s) — Hot Take Court: coin-flip pro/con debate with a jury point vote.',
  'Round 8 · Spectrum Pin Drop (60s) — Mind Dial: one clue between Cozy and Chaotic; closest dial wins.',
  'Round 9 · Wheel Spin Sudden Death (60s) — Icebreaker Wheel: one spin, 20-second answer each, snap vote.',
  'Round 10 · Sudden-Death Trivia Volley (60s) — Relay Trivia: alternating 5-second answers in one category; zero repeats.',
];

const VIBE_IDS = new Set(VIBES.map((v) => v.id));
const CATEGORY_IDS = new Set(CATEGORIES.map((c) => c.id));

export function normalizeTieBreakerQuery(input = {}) {
  const rawPlayers = Number(input.players ?? 8);
  const players = Number.isFinite(rawPlayers)
    ? Math.min(MAX_PLAYERS, Math.max(MIN_PLAYERS, Math.round(rawPlayers)))
    : 8;
  const rawVibe = String(input.vibe || 'all').trim().toLowerCase();
  const vibe = VIBE_IDS.has(rawVibe) ? rawVibe : 'all';
  const rawCategory = String(input.category ?? input.cat ?? 'all').trim().toLowerCase();
  const category = CATEGORY_IDS.has(rawCategory) ? rawCategory : 'all';
  const challengeId = String(input.challengeId ?? input.challenge ?? '').trim();
  return { players, vibe, category, challengeId };
}

export function filterChallenges(input = {}) {
  const state = normalizeTieBreakerQuery(input);
  const strict = TIE_BREAKER_CHALLENGES.filter((item) => {
    const fitsPlayers = state.players >= item.minPlayers && state.players <= item.maxPlayers;
    const fitsVibe = state.vibe === 'all' || item.vibes.includes(state.vibe);
    const fitsCategory = state.category === 'all' || item.category === state.category;
    return fitsPlayers && fitsVibe && fitsCategory;
  });
  if (strict.length > 0) return { pool: strict, exactMatch: true, state };

  const relaxedCategory = TIE_BREAKER_CHALLENGES.filter((item) => {
    const fitsPlayers = state.players >= item.minPlayers && state.players <= item.maxPlayers;
    const fitsVibe = state.vibe === 'all' || item.vibes.includes(state.vibe);
    return fitsPlayers && fitsVibe;
  });
  if (relaxedCategory.length > 0) return { pool: relaxedCategory, exactMatch: false, state };

  const relaxedPlayers = TIE_BREAKER_CHALLENGES.filter(
    (item) => state.players >= item.minPlayers && state.players <= item.maxPlayers
  );
  return {
    pool: relaxedPlayers.length > 0 ? relaxedPlayers : TIE_BREAKER_CHALLENGES,
    exactMatch: false,
    state,
  };
}

export function drawNextChallenge(pool, seenIds = [], rng = Math.random) {
  const list = Array.isArray(pool) && pool.length > 0 ? pool : TIE_BREAKER_CHALLENGES;
  const seenSet = new Set(Array.isArray(seenIds) ? seenIds : []);
  let remaining = list.filter((item) => !seenSet.has(item.id));
  let cycled = false;
  let nextSeenBase = seenSet;
  if (remaining.length === 0) {
    remaining = list;
    nextSeenBase = new Set();
    cycled = true;
  }
  const r = Number(rng());
  const clamped = Number.isFinite(r) ? Math.min(0.999999, Math.max(0, r)) : 0;
  const idx = Math.floor(clamped * remaining.length);
  const challenge = remaining[idx];
  nextSeenBase.add(challenge.id);
  return {
    challenge,
    nextSeenIds: [...nextSeenBase],
    cycled,
  };
}

export function buildShareText(challenge, players = 8) {
  if (!challenge) return '';
  return [
    `60-Second Tie-Breaker (${players} players): ${challenge.title}`,
    `Prompt: ${challenge.prompt}`,
    `How to win: ${challenge.tieWinRule}`,
    `Play free (no install): https://couchlobby.com${challenge.gameHref}`,
  ].join('\n');
}

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"']+@[^\s@<>()[\]\\,;:"']+\.[^\s@<>()[\]\\,;:"']{2,}$/;
const DOMAIN_LABEL_RE = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/;

export function validateEmailAddress(raw) {
  const value = String(raw ?? '').trim();
  if (!value || value.length > 254 || /[\r\n\0\s]/.test(value)) return false;
  const parts = value.split('@');
  if (parts.length !== 2) return false;
  const [local, domain] = parts;
  if (!local || local.length > 64 || local.startsWith('.') || local.endsWith('.') || local.includes('..')) {
    return false;
  }
  if (!domain || domain.length > 253 || domain.startsWith('.') || domain.endsWith('.') || domain.includes('..')) {
    return false;
  }
  const labels = domain.split('.');
  if (labels.length < 2) return false;
  for (let i = 0; i < labels.length; i++) {
    if (!DOMAIN_LABEL_RE.test(labels[i])) return false;
  }
  if (labels[labels.length - 1].length < 2) return false;
  return EMAIL_RE.test(value);
}
