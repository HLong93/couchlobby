// Pure 2-Round Party Pivot Picker recommendation logic.
// Shared between Worker SSR (worker/vs-gartic-phone.ts) and browser interactivity (public/js/vs-gartic-phone.js).

export const DEFAULT_PIVOT_INPUT = {
  players: 6,
  groupMix: 'mixed',
  phones: 'multiple',
};

export const GAME_SPECS = {
  'sketch-relay': {
    slug: 'sketch-relay',
    name: 'Sketch Relay',
    minPlayers: 4,
    maxPlayers: 12,
    duration: '10–15 min',
    modes: ['room_code'],
    drawing: true,
    note: 'Write a prompt, draw it, guess the drawing, and pass it down the chain to see how far it drifts.',
  },
  'quick-sketch': {
    slug: 'quick-sketch',
    name: 'Quick Sketch',
    minPlayers: 2,
    maxPlayers: 12,
    duration: '6–12 min',
    modes: ['room_code'],
    drawing: true,
    note: 'Fast-paced live drawing and speed guessing when everyone has a browser ready.',
  },
  'five-sec-doodle': {
    slug: 'five-sec-doodle',
    name: 'Five-Sec Doodle',
    minPlayers: 2,
    maxPlayers: 10,
    duration: '4–6 min',
    modes: ['pass_and_play', 'room_code'],
    drawing: true,
    note: 'Five-second doodles keep the laughs moving with zero pressure for polished art.',
  },
  'fake-stroke': {
    slug: 'fake-stroke',
    name: 'Fake Stroke',
    minPlayers: 4,
    maxPlayers: 10,
    duration: '6–10 min',
    modes: ['pass_and_play', 'room_code'],
    drawing: true,
    note: 'Everyone adds one stroke except the bluffing artist—great on a single shared phone or live room.',
  },
  'emoji-act': {
    slug: 'emoji-act',
    name: 'Emoji Act',
    minPlayers: 2,
    maxPlayers: 12,
    duration: '5–8 min',
    modes: ['pass_and_play', 'room_code'],
    drawing: true,
    note: 'Communicate clues with quick picks and gestures instead of detailed drawings.',
  },
  'word-mole': {
    slug: 'word-mole',
    name: 'Word Mole',
    minPlayers: 3,
    maxPlayers: 12,
    duration: '5–10 min',
    modes: ['pass_and_play', 'room_code'],
    drawing: false,
    note: 'One player holds the odd word out. Give a single careful clue and spot who is bluffing—no sketching required.',
  },
  'mind-dial': {
    slug: 'mind-dial',
    name: 'Mind Dial',
    minPlayers: 2,
    maxPlayers: 16,
    duration: '6–12 min',
    modes: ['pass_and_play', 'room_code'],
    drawing: false,
    note: 'A clue-giver places a hint between two extremes while the group turns the dial toward the hidden target.',
  },
  'odd-spectrum': {
    slug: 'odd-spectrum',
    name: 'Odd Spectrum',
    minPlayers: 2,
    maxPlayers: 2,
    duration: '5–8 min',
    modes: ['pass_and_play', 'room_code'],
    drawing: false,
    note: 'Two players slide independent dials on the same quirky prompt to see how well they read each other.',
  },
  'majority-mind': {
    slug: 'majority-mind',
    name: 'Majority Mind',
    minPlayers: 4,
    maxPlayers: 16,
    duration: '6–10 min',
    modes: ['pass_and_play', 'room_code'],
    drawing: false,
    note: 'Predict what the room will answer so quiet players and non-drawers compete on equal footing.',
  },
  'split-dilemma': {
    slug: 'split-dilemma',
    name: 'Split Dilemma',
    minPlayers: 2,
    maxPlayers: 20,
    duration: '5–8 min',
    modes: ['pass_and_play', 'room_code'],
    drawing: false,
    note: 'Pick a side on fast group dilemmas, then hear one short defense from each camp.',
  },
  'relay-trivia': {
    slug: 'relay-trivia',
    name: 'Relay Trivia',
    minPlayers: 4,
    maxPlayers: 20,
    duration: '10–15 min',
    modes: ['room_code'],
    drawing: false,
    note: 'Hand off rapid trivia questions across a large multi-device group with zero drawing.',
  },
  'act-it-deck': {
    slug: 'act-it-deck',
    name: 'Act It Deck',
    minPlayers: 2,
    maxPlayers: 20,
    duration: 'Custom',
    modes: ['pass_and_play', 'host_tool'],
    drawing: false,
    note: 'Pass one phone around for quick prompts and charades-style rounds up to 20 players.',
  },
  'flash-buzzer': {
    slug: 'flash-buzzer',
    name: 'Flash Buzzer',
    minPlayers: 2,
    maxPlayers: 50,
    duration: 'Custom',
    modes: ['room_code'],
    drawing: false,
    note: 'Turn everyone’s phone into a synchronized buzzer for live host-read questions up to 50 seats.',
  },
  'choice-wheel': {
    slug: 'choice-wheel',
    name: 'Choice Wheel',
    minPlayers: 1,
    maxPlayers: 50,
    duration: 'Instant',
    modes: ['host_tool'],
    drawing: false,
    note: 'Spin one shared host screen to pick speakers, teams, or prompts for big rooms without passing a device.',
  },
};

const VALID_MIX = new Set(['mixed', 'drawers', 'no-drawing']);
const VALID_PHONES = new Set(['multiple', 'one']);

const formatRange = (game) =>
  game.minPlayers === game.maxPlayers
    ? `${game.minPlayers} players`
    : `${game.minPlayers}–${game.maxPlayers} players`;

function toRound(label, game, reason) {
  return {
    label,
    slug: game.slug,
    name: game.name,
    href: `/${game.slug}`,
    rulesHref: `/${game.slug}/rules`,
    playerRange: formatRange(game),
    duration: game.duration,
    modes: [...game.modes],
    reason,
  };
}

export function normalizePivotInput(raw = {}) {
  const num = Number(raw.players);
  const players = Number.isFinite(num)
    ? Math.max(2, Math.min(32, Math.round(num)))
    : DEFAULT_PIVOT_INPUT.players;
  const groupMix = VALID_MIX.has(raw.groupMix) ? raw.groupMix : DEFAULT_PIVOT_INPUT.groupMix;
  const phones = VALID_PHONES.has(raw.phones) ? raw.phones : DEFAULT_PIVOT_INPUT.phones;
  return { players, groupMix, phones };
}

export function recommendPivotPlan(raw = {}) {
  const { players, groupMix, phones } = normalizePivotInput(raw);
  const g = GAME_SPECS;

  let round1Game;
  let round2Game;
  let round1Reason;
  let round2Reason;
  let capNote = '';
  let headline;

  if (phones === 'one') {
    if (players === 2) {
      if (groupMix === 'drawers') {
        round1Game = g['five-sec-doodle'];
        round2Game = g['emoji-act'];
        round1Reason = 'Both players share one phone for fast five-second sketches with minimal downtime.';
        round2Reason = 'Swap to quick emoji clues while keeping the same single-device rhythm.';
        headline = 'Two players on one shared phone';
      } else if (groupMix === 'no-drawing') {
        round1Game = g['odd-spectrum'];
        round2Game = g['mind-dial'];
        round1Reason = 'Built specifically for two players passing one phone with independent spectrum guesses.';
        round2Reason = 'Switch to Mind Dial for clue-giving rounds with a wider prompt deck.';
        headline = 'Two-player no-drawing pass-and-play';
      } else {
        round1Game = g['five-sec-doodle'];
        round2Game = g['odd-spectrum'];
        round1Reason = 'Keep the drawing warmup ultra-short (five seconds) so nobody feels stuck on art.';
        round2Reason = 'Pivot straight into Odd Spectrum—pure guessing and laughs, zero drawing.';
        headline = 'Short sketch warmup, then spectrum guessing';
      }
    } else if (players <= 10) {
      if (groupMix === 'drawers') {
        if (players === 3) {
          round1Game = g['five-sec-doodle'];
          round2Game = g['emoji-act'];
          round1Reason = 'Fake Stroke requires 4 players, so Five-Sec Doodle (2–10) starts a trio smoothly on one phone.';
          round2Reason = 'Follow up with Emoji Act (2–12) for fast visual clues with zero wait time.';
          headline = 'One-phone drawing warmup for three';
        } else {
          round1Game = g['fake-stroke'];
          round2Game = g['five-sec-doodle'];
          round1Reason = 'Pass one phone around while one secret player tries to bluff a stroke.';
          round2Reason = 'Follow up with rapid five-second doodles everyone can finish before the timer buzzes.';
          headline = 'One-phone drawing night for up to 10';
        }
      } else if (groupMix === 'no-drawing') {
        round1Game = g['word-mole'];
        round2Game = g['mind-dial'];
        round1Reason = 'Sealed hold-to-peek cards let everyone get a secret word without extra phones.';
        round2Reason = 'Rotate the clue-giver on Mind Dial to change pace without picking up a stylus.';
        headline = 'One-phone social clues, zero drawing';
      } else {
        round1Game = g['five-sec-doodle'];
        round2Game = g['word-mole'];
        round1Reason = 'Start with breezy five-second sketches so even reluctant artists get a laugh.';
        round2Reason = 'Pivot to Word Mole on the same phone—hold-to-peek word clues bring non-drawers center stage.';
        headline = 'One-phone pivot: quick sketch to Word Mole';
      }
    } else if (players <= 12) {
      if (groupMix === 'drawers') {
        round1Game = g['emoji-act'];
        round2Game = g['mind-dial'];
        round1Reason = 'At 11–12 players on one phone, Emoji Act fits the cap without skipping seats.';
        round2Reason = 'Follow with Mind Dial so everyone debates where the dial should land together.';
        headline = 'One-phone lineup for 11–12 players';
        capNote = 'Fake Stroke and Five-Sec Doodle cap at 10 players per game. Use Emoji Act for 11–12 on one phone, or split into two circles.';
      } else if (groupMix === 'no-drawing') {
        round1Game = g['word-mole'];
        round2Game = g['mind-dial'];
        round1Reason = 'Pass-and-play word clues fit up to 12 players with private hold-to-peek cards.';
        round2Reason = 'Switch to Mind Dial (2–16 players) for a team-wide guessing finale.';
        headline = 'No-drawing pass-and-play for 11–12 players';
      } else {
        round1Game = g['emoji-act'];
        round2Game = g['word-mole'];
        round1Reason = 'Start with light visual prompts via Emoji Act so nobody worries about drawing skill.';
        round2Reason = 'Pivot to Word Mole so the whole table hunts the odd word out together.';
        headline = 'Visual warmup into Word Mole on one phone';
      }
    } else if (players <= 20) {
      round1Game = groupMix === 'drawers' ? g['emoji-act'] : g['split-dilemma'];
      round2Game = groupMix === 'no-drawing' ? g['act-it-deck'] : g['mind-dial'];
      if (players <= 16 && groupMix !== 'drawers') {
        round1Game = g['mind-dial'];
        round2Game = g['majority-mind'];
        round1Reason = 'Mind Dial fits up to 16 players with one shared screen and group discussion.';
        round2Reason = 'Majority Mind (4–16 players) keeps everyone guessing what the whole room picks.';
        headline = `Shared-device group night (${players} players)`;
      } else {
        if (groupMix === 'drawers') {
          round1Game = g['split-dilemma'];
          round2Game = g['act-it-deck'];
          capNote = 'Single-phone drawing games cap at 10–12 players. Split into two circles for Emoji Act or Fake Stroke, or run Split Dilemma and Act It Deck for up to 20.';
          round1Reason = 'Fits up to 20 players cleanly so nobody gets left out of Round 1.';
          round2Reason = 'Act It Deck runs pass-and-play or host-led prompts up to 20 seats with zero sketching.';
          headline = `Big-table pass-and-play (${players} players)`;
        } else {
          round1Reason = 'Quick two-sided debates fit up to 20 players around one shared phone or display.';
          round2Reason = 'Act It Deck keeps everyone moving with host-led prompts up to 20 seats.';
          headline = `Pass-and-play debate & prompts (${players} players)`;
        }
      }
    } else {
      // 21–32 players on one phone: recommend host-display Choice Wheel (never violate pass_and_play or maxPlayers)
      round1Game = g['choice-wheel'];
      round2Game = g['act-it-deck'];
      round1Reason = 'Passing one phone past 20 people stalls turns. Spin Choice Wheel on one screen to pick volunteers or split into teams.';
      round2Reason = 'Run Act It Deck in two circles (up to 20 per deck), or switch everyone to phones for multi-device rooms.';
      headline = `Large crowd (${players} players) with one device`;
      capNote = 'Passing one phone past 20 people slows down turns. Split into two circles (up to 16 each) or switch to multi-phone mode for smoother rounds.';
    }
  } else {
    // phones === 'multiple'
    if (players === 2) {
      if (groupMix === 'drawers') {
        round1Game = g['quick-sketch'];
        round2Game = g['five-sec-doodle'];
        round1Reason = 'Live browser sketching and rapid guessing tuned for two devices.';
        round2Reason = 'Shift to frantic five-second doodles for a quick rematch.';
        headline = 'Two-player browser sketch duo';
      } else if (groupMix === 'no-drawing') {
        round1Game = g['odd-spectrum'];
        round2Game = g['mind-dial'];
        round1Reason = 'Head-to-head spectrum reading built specifically for two players.';
        round2Reason = 'Switch to Mind Dial to trade clue-giver turns on the same vibe.';
        headline = 'Two-player clues with zero drawing';
      } else {
        round1Game = g['quick-sketch'];
        round2Game = g['odd-spectrum'];
        round1Reason = 'Open with Quick Sketch (2–12 players) for a playful drawing round.';
        round2Reason = 'Pivot to Odd Spectrum so the second round is pure mind-reading, no canvas needed.';
        headline = 'Two-player pivot: sketch to spectrum';
      }
    } else if (players === 3) {
      if (groupMix === 'drawers') {
        round1Game = g['quick-sketch'];
        round2Game = g['emoji-act'];
        round1Reason = 'Quick Sketch starts cleanly with 3 players—no fourth seat required.';
        round2Reason = 'Keep the visual energy with Emoji Act before wrapping up.';
        headline = 'Three-player drawing session';
      } else if (groupMix === 'no-drawing') {
        round1Game = g['word-mole'];
        round2Game = g['mind-dial'];
        round1Reason = 'Three is the minimum for Word Mole—secret clues start immediately.';
        round2Reason = 'Follow with Mind Dial to rotate clue-givers across the trio.';
        headline = 'Three-player no-drawing session';
      } else {
        round1Game = g['quick-sketch'];
        round2Game = g['word-mole'];
        round1Reason = 'Sketch Relay requires 4 players, so Quick Sketch (2–12) kicks off Round 1 for a trio.';
        round2Reason = 'Pivot into Word Mole (3–12) so non-drawers own the bluffing round.';
        headline = 'Three-player pivot: Quick Sketch to Word Mole';
      }
    } else if (players <= 12) {
      if (groupMix === 'drawers') {
        round1Game = g['sketch-relay'];
        round2Game = g['quick-sketch'];
        round1Reason = 'Classic write → draw → guess telephone chains in the browser for 4–12 players.';
        round2Reason = 'Speed things up with live drawing and timed guessing in Quick Sketch.';
        headline = `${players}-player drawing chain & speed round`;
      } else if (groupMix === 'no-drawing') {
        round1Game = g['word-mole'];
        round2Game = g['mind-dial'];
        round1Reason = 'Skip the canvas completely: give one subtle clue and catch the odd word out.';
        round2Reason = 'Wrap with Mind Dial (2–16 players) for team-wide frequency guessing.';
        headline = `${players}-player no-drawing lobby lineup`;
      } else {
        round1Game = g['sketch-relay'];
        round2Game = g['word-mole'];
        round1Reason = 'Start with the telephone-style drawing chain everyone expects from Gartic Phone.';
        round2Reason = 'When non-drawers want a turn to shine, open Word Mole for a bluffing round—zero drawing required.';
        headline = `${players}-player pivot: Sketch Relay to Word Mole`;
      }
    } else if (players <= 16) {
      if (groupMix === 'drawers') {
        round1Game = g['sketch-relay'];
        round2Game = g['quick-sketch'];
        round1Reason = 'Split your group into two free drawing tables (4–12 each) for snappy chains.';
        round2Reason = 'Run Quick Sketch in parallel, then swap finalists or jump to a full-room Mind Dial.';
        headline = `${players} players: two drawing tables, one free tier`;
        capNote = 'Sketch Relay (4–12) and Quick Sketch (2–12) cap at 12 players per room. Split into two free drawing tables, or gather all 13–16 in Mind Dial (2–16) or Split Dilemma (2–20).';
      } else if (groupMix === 'no-drawing') {
        round1Game = g['mind-dial'];
        round2Game = g['majority-mind'];
        round1Reason = 'Every seat stays in one free room (up to 16 active players including the host).';
        round2Reason = 'Keep all 13–16 players predicting the room majority together.';
        headline = `All ${players} players in one free non-drawing room`;
      } else {
        round1Game = g['sketch-relay'];
        round2Game = g['mind-dial'];
        round1Reason = 'Start with Sketch Relay in two quick 6–8 player tables so drawing chains stay lively.';
        round2Reason = 'Regroup all 13–16 players into one free Mind Dial room where non-drawers lead clues.';
        headline = `${players} players: split sketch, then full-room Mind Dial`;
        capNote = 'Sketch Relay (4–12) and Quick Sketch (2–12) cap at 12 players per room. Split into two free drawing tables, or jump straight to Mind Dial (2–16) or Split Dilemma (2–20).';
      }
    } else if (players <= 20) {
      if (groupMix === 'drawers') {
        round1Game = g['sketch-relay'];
        round2Game = g['split-dilemma'];
        round1Reason = 'Run Sketch Relay across two free rooms (up to 12 per game) so chains stay fast.';
        round2Reason = 'Bring everyone back together in Split Dilemma (2–20 players) for a crowd debate finale.';
        headline = `${players} players: split drawing, then crowd debate`;
        capNote = 'Sketch Relay (4–12) and Quick Sketch (2–12) cap at 12 players per room. Split into two free drawing tables, or regroup in Split Dilemma (2–20) or Flash Buzzer (2–50).';
      } else if (groupMix === 'no-drawing') {
        round1Game = g['split-dilemma'];
        round2Game = g['relay-trivia'];
        round1Reason = 'Fits up to 20 seats with fast two-sided voting and zero drawing.';
        round2Reason = 'Finish with Relay Trivia (4–20 players) for a brisk team sprint.';
        headline = `${players}-player crowd lineup, zero drawing`;
      } else {
        round1Game = g['sketch-relay'];
        round2Game = g['split-dilemma'];
        round1Reason = 'Split into two free Sketch Relay tables (4–12 each) for a chaotic opening round.';
        round2Reason = 'Regroup in Split Dilemma (2–20 players) so non-drawers steer the room without sketching.';
        headline = `${players} players: Sketch Relay to Split Dilemma`;
        capNote = 'Sketch Relay (4–12) and Quick Sketch (2–12) cap at 12 players per room. Split into two free drawing tables, or regroup in Split Dilemma (2–20) or Flash Buzzer (2–50).';
      }
    } else {
      // 21–32 players, multiple phones
      if (groupMix === 'drawers') {
        round1Game = g['sketch-relay'];
        round2Game = g['flash-buzzer'];
        round1Reason = 'Split into 2–3 free Sketch Relay rooms (up to 12 players each) to keep chains punchy.';
        round2Reason = 'Run a live Flash Buzzer finale (2–50 seats) for the whole crowd in one room.';
        headline = `${players}-player event: drawing pods to live buzzer`;
        capNote = 'Sketch Relay (4–12) and Quick Sketch (2–12) cap at 12 players per room. Split into free drawing tables, or bring all 21–32 into Flash Buzzer (2–50).';
      } else if (groupMix === 'no-drawing') {
        round1Game = g['flash-buzzer'];
        round2Game = g['choice-wheel'];
        round1Reason = 'Flash Buzzer scales up to 50 phones with zero drawing required.';
        round2Reason = 'Pair it with Choice Wheel on the main screen to call up teams, prompts, or tie-breakers.';
        headline = `${players}-player no-drawing event setup`;
      } else {
        round1Game = g['quick-sketch'];
        round2Game = g['flash-buzzer'];
        round1Reason = 'Start with Quick Sketch in small drawing pods (up to 12 per table).';
        round2Reason = 'Pull non-drawers and artists into one Flash Buzzer finale (2–50 seats) with live questions.';
        headline = `${players} players: sketch pods to Flash Buzzer`;
        capNote = 'Sketch Relay (4–12) and Quick Sketch (2–12) cap at 12 players per room. Split into free drawing tables, or gather everyone in Flash Buzzer (2–50).';
      }
    }
  }

  let roomBadge;
  let secondaryLink;
  if (phones === 'one') {
    roomBadge = players > 20
      ? `1 shared device (${players} people) · Split into circles or use host-screen tools`
      : `1 shared phone · Pass-and-play · No extra phones or downloads required`;
    secondaryLink = {
      href: '/collections/one-phone-pass-and-play',
      label: 'Browse one-phone pass-and-play games →',
    };
  } else if (players <= 16) {
    roomBadge = '1 free live room · Up to 16 active players (including the host) · No download';
    secondaryLink = {
      href: '/collections/one-phone-pass-and-play',
      label: 'Only have one phone? See pass-and-play →',
    };
  } else {
    roomBadge = '17–32 players: Split into two free rooms (up to 16 each), or open one new room with the optional $4.99 Weekend Party Pass (72 hours, one-time, no renewal). Individual game caps still apply.';
    secondaryLink = {
      href: '/pricing',
      label: 'See Weekend Party Pass ($4.99 / 72h) →',
    };
  }

  return {
    input: { players, groupMix, phones },
    headline,
    round1: toRound('Round 1', round1Game, round1Reason),
    round2: toRound('Round 2', round2Game, round2Reason),
    roomBadge,
    capNote,
    secondaryLink,
    switchNote: 'Switching from Round 1 to Round 2 means opening the next game in CouchLobby—we do not promise automatic room migration across games or importing Gartic Phone rooms.',
  };
}
