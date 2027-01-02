import { escapeHtml } from './markup.ts';
import {
  CATEGORIES,
  CATEGORY_LABELS,
  FEATURED_LAUNCH_GAMES,
  FREE_ROOM_CAP,
  GROUP_PRESETS,
  HOST_CHEAT_SHEET_ROUNDS,
  MAX_PLAYERS,
  MIN_PLAYERS,
  PASS_ROOM_CAP,
  TIE_BREAKER_CHALLENGES,
  VIBES,
  filterChallenges,
} from '../public/js/tie-breaker-engine.js';

export const tieBreakerPath = '/tie-breaker-games-for-adults/';

const FAQ_ITEMS: Array<[string, string]> = [
  [
    'What is the fastest tie-breaker game for two adults?',
    'Try Nearest-Number Showdown, Exact-Match Read in Mind Dial, or a single Flash Buzzer toss-up. All three settle a head-to-head deadlock in 30 to 60 seconds with zero props and zero downloads.',
  ],
  [
    'How do we break a tie in a group of 13 to 16 adults?',
    'Use Flash Buzzer for millisecond phone lockouts, or keep the whole table engaged as the jury in Hot Take Court and Icebreaker Wheel. Free CouchLobby live rooms support up to 16 active players (including the host).',
  ],
  [
    'What if we have 17 to 32 players for a big party or office event?',
    'You can split into two free rooms of up to 16 players at $0, or unlock one larger new live room for up to 32 active players (including the host) with the optional $4.99 one-time 72-hour Weekend Party Pass. It has no auto-renewal and individual game caps still apply.',
  ],
  [
    'Can we run these tie-breaker duels on Zoom, Teams, or Google Meet?',
    'Yes. Share this tab for the 60-second timer and challenge prompt, paste the copy-ready duel directly into meeting chat, or launch a live room link where every guest joins from a phone or laptop browser with no app install.',
  ],
  [
    'Which tie-breakers work best for a work-safe office happy hour?',
    'Switch the setting filter to Office / Work-Safe to draw clean prompts like One-Line OOO Mic Drop, Three-Buzz Lightning Round, Single-Letter Triple Dash, and Wheel Spin Final Question—all sharp without being awkward.',
  ],
  [
    'Do guests need to create an account or pay anything to play?',
    'No. Core party play, all 100 CouchLobby games, 8 daily puzzles, and live rooms for up to 16 active players (including the host) stay 100% free with zero guest sign-ups. The $4.99 Weekend Party Pass is strictly optional for 17–32 player single rooms.',
  ],
];

function safeJsonForHtml(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function renderTieBreakerCheatSheetEmailHtml(opts: {
  roomCode: string;
  hostUrl: string;
  joinUrl: string;
  guideUrl: string;
  marketingOptIn: boolean;
}): string {
  const { roomCode, hostUrl, joinUrl, guideUrl, marketingOptIn } = opts;
  const roundRows = HOST_CHEAT_SHEET_ROUNDS.map(
    (line) => `<li style="margin:0 0 8px;">${escapeHtml(line)}</li>`
  ).join('');
  return `<!doctype html>
<html lang="en">
<body style="margin:0;padding:24px;background:#F4EFE6;color:#18131F;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;line-height:1.55;">
  <div style="max-width:580px;margin:0 auto;background:#FFFDF9;border:1px solid #DFD4C2;border-radius:18px;padding:28px;">
    <div style="font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#B87914;font-weight:800;">&#10022; CouchLobby Host Cheat Sheet</div>
    <h1 style="margin:8px 0 12px;font-family:Georgia,serif;font-size:24px;color:#18131F;">Your 10-Round Adult Tie-Breaker Host Cheat Sheet</h1>
    <p style="margin:0 0 16px;color:#544B5E;">Keep this handy for your next game night, bar trivia finale, or office stand-up tie. Every round takes 30–60 seconds with zero installs.</p>
    <div style="background:#1B132A;color:#F9F3EA;border-radius:14px;padding:18px 20px;margin:0 0 20px;">
      <div style="font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:#F4C35C;font-weight:700;">Ready-to-Host Free Room (Up to 16 Players)</div>
      <div style="font-size:28px;font-weight:800;letter-spacing:.16em;margin:6px 0 12px;font-family:monospace;">${escapeHtml(roomCode)}</div>
      <p style="margin:0 0 10px;"><a href="${escapeHtml(hostUrl)}" style="display:inline-block;background:#B0251C;color:#FFFDF8;text-decoration:none;font-weight:700;padding:10px 18px;border-radius:10px;">Open Host Room &rarr;</a></p>
      <div style="font-size:13px;color:#D6CBE0;">Guest join link: <a href="${escapeHtml(joinUrl)}" style="color:#F4C35C;">${escapeHtml(joinUrl)}</a></div>
    </div>
    <h2 style="font-family:Georgia,serif;font-size:18px;margin:0 0 10px;">10 Fast Tie-Breaker Rounds</h2>
    <ol style="margin:0 0 18px;padding-left:20px;color:#18131F;font-size:14px;">${roundRows}</ol>
    <p style="margin:0 0 16px;font-size:14px;"><strong>Quick links:</strong> <a href="https://couchlobby.com${tieBreakerPath}" style="color:#9E2119;font-weight:700;">60s Tie-Breaker Decider</a> · <a href="https://couchlobby.com/word-mole" style="color:#9E2119;font-weight:700;">Word Mole</a> · <a href="https://couchlobby.com/relay-trivia" style="color:#9E2119;font-weight:700;">Relay Trivia</a> · <a href="https://couchlobby.com/icebreaker-wheel/" style="color:#9E2119;font-weight:700;">Icebreaker Wheel</a> · <a href="${escapeHtml(guideUrl)}" style="color:#9E2119;font-weight:700;">All Guides</a></p>
    <p style="margin:0 0 12px;font-size:12px;color:#6F657A;">Core play and rooms up to 16 active players (including host) stay 100% free. Need 17–32 players in one room? Optional $4.99 one-time 72h Weekend Party Pass (no auto-renewal).</p>
    <p style="margin:0;font-size:12px;color:#6F657A;">${marketingOptIn
      ? 'You opted in to occasional new party game pack updates. Unsubscribe anytime by replying to hello@couchlobby.com.'
      : 'This is the one-time cheat sheet you requested. You were not added to a marketing list.'}</p>
  </div>
</body>
</html>`;
}

export function renderTieBreakerCheatSheetEmailText(opts: {
  roomCode: string;
  hostUrl: string;
  joinUrl: string;
  guideUrl: string;
  marketingOptIn: boolean;
}): string {
  const { roomCode, hostUrl, joinUrl, guideUrl, marketingOptIn } = opts;
  return [
    'CouchLobby — Your 10-Round Adult Tie-Breaker Host Cheat Sheet',
    '',
    `Ready-to-Host Free Room Code (up to 16 players): ${roomCode}`,
    `Host link: ${hostUrl}`,
    `Guest join link: ${joinUrl}`,
    '',
    '10 Fast Tie-Breaker Rounds:',
    ...HOST_CHEAT_SHEET_ROUNDS,
    '',
    `Interactive Decider: https://couchlobby.com${tieBreakerPath}`,
    `Word Mole: https://couchlobby.com/word-mole`,
    `Relay Trivia: https://couchlobby.com/relay-trivia`,
    `Icebreaker Wheel: https://couchlobby.com/icebreaker-wheel/`,
    `All Guides: ${guideUrl}`,
    '',
    'Core play & rooms up to 16 active players stay 100% free. Optional $4.99 one-time 72h Weekend Party Pass unlocks 17–32 players in a new room (no auto-renewal).',
    '',
    marketingOptIn
      ? 'You opted in to new party game packs & updates. Unsubscribe anytime by emailing hello@couchlobby.com.'
      : 'This is the one-time cheat sheet you requested. You were not added to a marketing list.',
  ].join('\n');
}

function formatClock(durationSec: number): string {
  const mins = Math.floor(durationSec / 60);
  const secs = durationSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function renderTieBreakerPage(origin: string, searchParams?: URLSearchParams) {
  const rawInput = {
    players: searchParams?.get('players') ?? undefined,
    vibe: searchParams?.get('vibe') ?? undefined,
    category: searchParams?.get('cat') ?? searchParams?.get('category') ?? undefined,
    challengeId: searchParams?.get('challenge') ?? undefined,
  };
  const { pool, exactMatch, state } = filterChallenges(rawInput);
  const activeChallenge =
    (state.challengeId && pool.find((item) => item.id === state.challengeId)) ||
    pool[0] ||
    TIE_BREAKER_CHALLENGES[0];
  const categoryLabel =
    (CATEGORY_LABELS as Record<string, string>)[activeChallenge.category] || '60s Duel';
  const title = 'Tie-Breaker Games for Adults: 60-Second Decider & Free Party Duels | CouchLobby';
  const description =
    'Settle any adult game night or office tie in 60 seconds. Spin a zero-install tie-breaker duel for 2–16 players, launch free Word Mole, Trivia & Wheel rounds, and grab the 10-round host cheat sheet.';
  const canonical = `${origin}${tieBreakerPath}`;

  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${canonical}#webpage`,
      url: canonical,
      name: title,
      description,
      inLanguage: 'en',
      isPartOf: {
        '@type': 'WebSite',
        '@id': `${origin}/#website`,
        name: 'CouchLobby',
        url: `${origin}/`,
      },
      publisher: {
        '@type': 'Organization',
        '@id': `${origin}/#publisher`,
        name: 'CouchLobby',
        url: `${origin}/`,
        email: 'hello@couchlobby.com',
      },
      breadcrumb: { '@id': `${canonical}#breadcrumb` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      url: canonical,
      mainEntity: FAQ_ITEMS.map(([name, text]) => ({
        '@type': 'Question',
        name,
        acceptedAnswer: { '@type': 'Answer', text },
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      '@id': `${canonical}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'CouchLobby', item: `${origin}/` },
        { '@type': 'ListItem', position: 2, name: 'Guides', item: `${origin}/guides` },
        { '@type': 'ListItem', position: 3, name: 'Tie-Breaker Games for Adults', item: canonical },
      ],
    },
  ];

  const payload = {
    challenges: TIE_BREAKER_CHALLENGES,
    initialState: {
      players: state.players,
      vibe: state.vibe,
      category: state.category,
      activeId: activeChallenge.id,
    },
  };

  const body = `<main class="tb-main" id="main-content">
    <nav class="tb-crumb" aria-label="Breadcrumb">
      <a href="/">CouchLobby</a>
      <span aria-hidden="true">&rsaquo;</span>
      <a href="/guides">Guides</a>
      <span aria-hidden="true">&rsaquo;</span>
      <span aria-current="page">Tie-Breaker Games for Adults</span>
    </nav>

    <section class="tb-hero">
      <div class="tb-kicker">60-SECOND ADULT TIE-BREAKER</div>
      <h1>Tie-Breaker Games for Adults</h1>
      <p class="tb-lead">Settle any game-night, bar-trivia, or office deadlock in 60 seconds. Zero installs, zero awkward trust falls—draw an instant duel for 2–16 players and jump straight into free Word Mole, Relay Trivia, Flash Buzzer, or Icebreaker Wheel rounds.</p>
      <div class="tb-presets" role="group" aria-label="Quick player count presets">
        <span class="tb-presets-label">Jump by group size:</span>
        ${GROUP_PRESETS.map(
          (preset) =>
            `<button type="button" class="tb-preset-btn${state.players === preset.players ? ' is-active' : ''}" data-preset-players="${preset.players}">${escapeHtml(preset.shortLabel)}</button>`
        ).join('')}
      </div>
    </section>

    <section class="tb-workspace" aria-label="Tie-Breaker Quick Duel generator">
      <form id="tbControlsForm" class="tb-controls" method="get" action="${tieBreakerPath}#duel-stage">
        <div class="tb-field">
          <div class="tb-label-row">
            <label for="tbPlayersNumber">Players in your group</label>
            <span class="tb-range-hint">${MIN_PLAYERS}–${MAX_PLAYERS} free</span>
          </div>
          <div class="tb-players-inputs">
            <input type="range" id="tbPlayersRange" min="${MIN_PLAYERS}" max="${MAX_PLAYERS}" value="${state.players}" aria-label="Players slider">
            <input type="number" id="tbPlayersNumber" name="players" min="${MIN_PLAYERS}" max="${MAX_PLAYERS}" value="${state.players}" inputmode="numeric">
          </div>
          <p class="tb-field-note">Free live rooms hold up to ${FREE_ROOM_CAP} active players (host included).</p>
        </div>

        <fieldset class="tb-field tb-fieldset">
          <legend>Setting &amp; vibe</legend>
          <div class="tb-vibe-grid">
            ${VIBES.map(
              (vibe) => `<label class="tb-vibe-pill${state.vibe === vibe.id ? ' is-selected' : ''}">
                <input type="radio" name="vibe" value="${vibe.id}"${state.vibe === vibe.id ? ' checked' : ''}>
                <span>${escapeHtml(vibe.label)}</span>
              </label>`
            ).join('')}
          </div>
        </fieldset>

        <div class="tb-field">
          <label for="tbCategorySelect">Duel format</label>
          <select id="tbCategorySelect" name="cat">
            ${CATEGORIES.map(
              (cat) => `<option value="${cat.id}"${state.category === cat.id ? ' selected' : ''}>${escapeHtml(cat.label)}</option>`
            ).join('')}
          </select>
        </div>

        <button type="submit" class="tb-btn tb-btn-secondary tb-nojs-submit">Update duel pool</button>
      </form>

      <div id="duel-stage" class="tb-stage">
        <div class="tb-stage-card" aria-live="polite" aria-atomic="true">
          <div class="tb-badge-row">
            <span id="tbChallengeCategory" class="tb-badge tb-badge-gold">${escapeHtml(categoryLabel)}</span>
            <span id="tbChallengeFit" class="tb-badge tb-badge-free">${activeChallenge.minPlayers}–${activeChallenge.maxPlayers} players</span>
            <span id="tbPoolCount" class="tb-pool-meta">${pool.length} matching duels${exactMatch ? '' : ' (broadened)'}</span>
          </div>
          <h2 id="tbChallengeTitle" class="tb-challenge-title">${escapeHtml(activeChallenge.title)}</h2>
          <p id="tbChallengePrompt" class="tb-challenge-prompt">${escapeHtml(activeChallenge.prompt)}</p>
          <dl class="tb-challenge-details">
            <div>
              <dt>Setup</dt>
              <dd id="tbChallengeSetup">${escapeHtml(activeChallenge.setup)}</dd>
            </div>
            <div>
              <dt>How to win</dt>
              <dd id="tbChallengeWin">${escapeHtml(activeChallenge.tieWinRule)}</dd>
            </div>
          </dl>

          <div class="tb-action-row">
            <button type="button" id="tbDrawBtn" class="tb-btn tb-btn-primary">Draw 60-Second Duel</button>
            <a id="tbLaunchGameLink" class="tb-btn tb-btn-emerald" href="${escapeHtml(activeChallenge.gameHref)}">Play ${escapeHtml(activeChallenge.gameName)} Free &rarr;</a>
            <button type="button" id="tbCopyBtn" class="tb-btn tb-btn-ghost">Copy Prompt for Chat</button>
          </div>
          <p id="tbStageNotice" class="tb-stage-notice" role="status" aria-live="polite"></p>
          <div id="tbManualCopyWrap" class="tb-manual-copy" hidden>
            <label for="tbManualCopyInput">Select and copy prompt</label>
            <textarea id="tbManualCopyInput" readonly rows="3"></textarea>
          </div>
        </div>

        <div class="tb-tools-grid">
          <div class="tb-timer-card" aria-label="Tie-breaker countdown timer">
            <div class="tb-tool-head">
              <h3>Sudden-Death Clock</h3>
              <span id="tbTimerMode" class="tb-tool-meta">${activeChallenge.durationSec}s round</span>
            </div>
            <div id="tbClock" class="tb-clock" role="timer" aria-live="off">${formatClock(activeChallenge.durationSec)}</div>
            <div class="tb-timer-btns">
              <button type="button" id="tbTimerStartBtn" class="tb-btn tb-btn-primary tb-btn-sm">Start 60s Timer</button>
              <button type="button" id="tbTimer30Btn" class="tb-btn tb-btn-ghost tb-btn-sm">30s Sudden Death</button>
              <button type="button" id="tbTimerResetBtn" class="tb-btn tb-btn-ghost tb-btn-sm">Reset</button>
            </div>
            <p id="tbTimerStatus" class="tb-tool-status" role="status" aria-live="polite"></p>
          </div>

          <div class="tb-tally-card" aria-label="Sudden-death tie tally">
            <div class="tb-tool-head">
              <h3>Sudden-Death Tally</h3>
              <button type="button" id="tbTallyResetBtn" class="tb-link-btn">Reset score</button>
            </div>
            <div class="tb-tally-rows">
              <div class="tb-tally-side">
                <label class="tb-sr" for="tbNameA">Contender A name</label>
                <input id="tbNameA" class="tb-name-input" type="text" value="Contender A" maxlength="24" autocomplete="off">
                <div class="tb-score-ctrl">
                  <button type="button" class="tb-score-btn" data-score-side="a" data-score-delta="-1" aria-label="Subtract point for contender A">&minus;</button>
                  <span id="tbScoreA" class="tb-score-val">0</span>
                  <button type="button" class="tb-score-btn tb-score-plus" data-score-side="a" data-score-delta="1" aria-label="Add point for contender A">+</button>
                </div>
              </div>
              <div class="tb-tally-side">
                <label class="tb-sr" for="tbNameB">Contender B name</label>
                <input id="tbNameB" class="tb-name-input" type="text" value="Contender B" maxlength="24" autocomplete="off">
                <div class="tb-score-ctrl">
                  <button type="button" class="tb-score-btn" data-score-side="b" data-score-delta="-1" aria-label="Subtract point for contender B">&minus;</button>
                  <span id="tbScoreB" class="tb-score-val">0</span>
                  <button type="button" class="tb-score-btn tb-score-plus" data-score-side="b" data-score-delta="1" aria-label="Add point for contender B">+</button>
                </div>
              </div>
            </div>
            <p id="tbTallyStatus" class="tb-tool-status" role="status" aria-live="polite">First clean point breaks the tie.</p>
          </div>
        </div>

        <form class="tb-room-bar" action="${tieBreakerPath}" method="post">
          <div>
            <strong>Want everyone playing on their own phones?</strong>
            <p>Open a 4-letter CouchLobby room in one click—free for up to ${FREE_ROOM_CAP} active players, no guest accounts.</p>
          </div>
          <button type="submit" class="tb-btn tb-btn-primary">Start a Free 2–16 Player Room &rarr;</button>
        </form>
      </div>
    </section>

    <section class="tb-games-section" aria-label="Direct launch free tie-breaker games">
      <h2>Jump Straight Into a Free Tie-Breaker Game</h2>
      <p class="tb-section-lead">Every card below launches directly in your browser with no app download and no account required.</p>
      <div class="tb-games-grid">
        ${FEATURED_LAUNCH_GAMES.map(
          (game) => `<article class="tb-game-card">
            <div class="tb-game-meta"><span>${escapeHtml(game.players)}</span><span>${escapeHtml(game.duration)}</span></div>
            <h3><a href="${escapeHtml(game.href)}">${escapeHtml(game.name)}</a></h3>
            <p class="tb-game-fit">${escapeHtml(game.tieFit)}</p>
            <p>${escapeHtml(game.blurb)}</p>
            <div class="tb-game-links">
              <a class="tb-btn tb-btn-secondary tb-btn-sm" href="${escapeHtml(game.href)}">Play Free &rarr;</a>
              <a class="tb-subtle-link" href="${escapeHtml(game.rulesHref)}">${game.slug === 'icebreaker-wheel' ? 'Hosting guide' : 'Rules'}</a>
            </div>
          </article>`
        ).join('')}
      </div>
    </section>

    <section class="tb-email-section" id="cheat-sheet" aria-labelledby="tbEmailHeading">
      <div class="tb-email-copy">
        <div class="tb-kicker">FREE HOST DOWNLOAD</div>
        <h2 id="tbEmailHeading">Free 10-Round Adult Tie-Breaker Host Cheat Sheet</h2>
        <p>Get our ready-to-read list of 10 zero-prep 30–60 second tie-breakers plus a shareable free room link straight to your inbox before your next party or meeting.</p>
        <ul class="tb-sheet-preview">
          <li><strong>1. One-Word Alibi</strong> — Word Mole clue elimination (60s)</li>
          <li><strong>2. Millisecond Buzzer Bolt</strong> — Flash Buzzer trivia race (60s)</li>
          <li><strong>3. Nearest-Year Lock</strong> — Closer Year secret number reveal (30s)</li>
        </ul>
      </div>
      <form id="clTieEmailForm" class="tb-email-form" action="/api/email-report" method="post" novalidate data-email-ready="0">
        <input type="hidden" name="source_path" value="${tieBreakerPath}">
        <label for="clTieEmailInput">Email address</label>
        <div class="tb-email-row">
          <input id="clTieEmailInput" class="tb-email-input" name="email" type="email" inputmode="email" autocomplete="email" spellcheck="false" required placeholder="host@example.com…">
          <button id="clTieEmailSubmit" class="tb-btn tb-btn-primary" type="submit">Email Me the 10-Round Cheat Sheet</button>
        </div>
        <div class="tb-hp" aria-hidden="true">
          <label for="clTieEmailWebsite">Website</label>
          <input id="clTieEmailWebsite" name="website" type="text" tabindex="-1" autocomplete="off">
        </div>
        <label class="tb-optin" for="clTieEmailOptIn">
          <input id="clTieEmailOptIn" name="marketing_opt_in" type="checkbox">
          <span>Send me new adult party game packs &amp; seasonal updates (unsubscribe anytime)</span>
        </label>
        <p class="tb-email-meta">One-time send unless you opt in above. Zero spam. <a href="/privacy">Privacy Policy</a></p>
        <p id="clTieEmailStatus" class="tb-email-status" role="status" aria-live="polite"></p>
      </form>
    </section>

    <section class="tb-pricing-section" aria-label="Free play and optional Weekend Party Pass">
      <h2>Pricing That Stays Honest</h2>
      <p class="tb-section-lead">100% free core party play &amp; daily puzzles—upgrade only if you need one room for 17–32 adults.</p>
      <div class="tb-pricing-grid">
        <article class="tb-price-card tb-price-free">
          <div class="tb-price-tag">Always Free</div>
          <h3>Core Party Play</h3>
          <p class="tb-price-num">$0 <span>forever</span></p>
          <ul>
            <li>All 100 browser party games &amp; 8 daily puzzles</li>
            <li>Live rooms for up to ${FREE_ROOM_CAP} active players (including host)</li>
            <li>Unlimited split rooms, tie-breaker duels &amp; wheel spins</li>
            <li>Zero installs and zero guest accounts required</li>
          </ul>
          <a class="tb-btn tb-btn-secondary" href="/">Open Free Lobby &rarr;</a>
        </article>
        <article class="tb-price-card tb-price-pass">
          <div class="tb-price-tag tb-price-tag-gold">Optional · One-Time</div>
          <h3>Weekend Party Pass</h3>
          <p class="tb-price-num">$4.99 <span>once / 72 hours</span></p>
          <ul>
            <li>No auto-renewal and no subscription</li>
            <li>Up to ${PASS_ROOM_CAP} active players (including host) in new rooms opened after confirmation</li>
            <li>Requires Google sign-in in the purchasing browser; individual game caps still apply</li>
            <li>Ad-free lobby, TV stage &amp; seasonal prompts for 72 hours</li>
          </ul>
          <div class="tb-pass-actions">
            <a class="tb-btn tb-btn-gold" href="/?pass=weekend">Unlock 72h Weekend Pass — $4.99</a>
            <div class="tb-pass-links">
              <a href="/pricing">See Host Pass pricing</a>
              <a href="/game-night-room-planner/">Plan 17–32 player rooms</a>
              <a href="/terms#refunds">Refund policy</a>
            </div>
          </div>
        </article>
      </div>
    </section>

    <section class="tb-playbook" aria-label="Tie-breaker playbook by group size">
      <h2>How to Pick the Right Tie-Breaker by Group Size</h2>
      <div class="tb-playbook-grid">
        <article class="tb-playbook-card">
          <h3>2–4 Adults (Date Night &amp; Small Table)</h3>
          <p>Skip awkward voting rounds when there isn’t a crowd. Stick to <strong>Nearest-Number Showdown</strong>, <strong>Mind Dial</strong>, or <strong>Category Sprint</strong> so a single objective answer ends the tie cleanly.</p>
        </article>
        <article class="tb-playbook-card">
          <h3>5–10 Adults (House Party &amp; Trivia Night)</h3>
          <p>Turn the rest of the room into judges. <strong>Worst Honest Slogan</strong> (Wit Duel) and <strong>One-Word Alibi</strong> (Word Mole) get the biggest laughs and give everyone a stake in the final vote.</p>
        </article>
        <article class="tb-playbook-card">
          <h3>11–16 Adults (Big Group &amp; Office Calls)</h3>
          <p>Avoid shouting over video audio. Run <strong>Flash Buzzer</strong> for instant mobile lockouts, or spin the <a href="/icebreaker-wheel/">90-second Icebreaker Wheel</a> on a shared screen with a chat emoji vote.</p>
        </article>
      </div>
    </section>

    <section class="tb-faq">
      <h2>Frequently Asked Questions</h2>
      ${FAQ_ITEMS.map(([q, a]) => `<details><summary>${escapeHtml(q)}</summary><p>${escapeHtml(a)}</p></details>`).join('\n')}
    </section>

    <nav class="tb-related" aria-label="More hosting tools and guides">
      <h2>More Hosting Tools &amp; Guides</h2>
      <div class="tb-related-links">
        <a href="/free-browser-party-games/">Stay-Home &amp; Zoom Game Picker</a>
        <a href="/guides/icebreaker-games-for-adults">16 Icebreaker Games for Adults</a>
        <a href="/icebreaker-wheel/">90-Second Icebreaker Wheel</a>
        <a href="/bracket-generator/">Tournament Bracket Generator</a>
        <a href="/game-night-room-planner/">Room Capacity Planner</a>
        <a href="/for-remote-teams/">Remote Teams Guide</a>
        <a href="/pricing">Host Pass Pricing</a>
      </div>
    </nav>

    <script id="tie-breaker-data" type="application/json">${safeJsonForHtml(payload)}</script>
  </main>`;

  return { title, description, canonical, schema, body };
}
