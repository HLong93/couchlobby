import { GAMES_REGISTRY } from '../src/data/games-registry.ts';
import { escapeHtml } from './markup.ts';
import {
  DEVICE_MODES,
  FREE_ROOM_CAP,
  MAX_PLAYERS,
  MIN_PLAYERS,
  PASS_ROOM_CAP,
  PLAY_STYLES,
  QUICK_PRESETS,
  buildRoomPlan,
  sanitizeCatalog,
} from '../public/js/room-planner-engine.js';

export const roomPlannerPath = '/game-night-room-planner/';

// Authoritative single-source catalog normalized once at module load.
// Any entry missing required player-cap, mode, engine, or routing fields is dropped.
export const PLANNER_CATALOG = sanitizeCatalog(GAMES_REGISTRY);

const SORTED_GAME_OPTIONS = [...PLANNER_CATALOG].sort((a, b) => a.name.localeCompare(b.name));

const faq: Array<[string, string]> = [
  [
    'Can a Weekend Party Pass fit 18 players into Word Mole?',
    'No. Word Mole has a per-game limit of 12 players, so even with the $4.99 Weekend Party Pass the effective capacity stays min(32, 12) = 12. Split 18 players into two free 9-player rooms (9 + 9) instead, or switch to a game that supports 17–32 players.',
  ],
  [
    'How is effective room capacity calculated?',
    'For every live-room game we take effectiveCap = min(roomCap, gameCap) and also check the game’s minimum player count. Live room counts always include the host as an active player.',
  ],
  [
    'When do I actually need the $4.99 Weekend Party Pass?',
    'Only when you want 17–32 active players (including the host) inside a single new live room for a game that supports 17–32 players. The pass is $4.99 once for 72 hours with no auto-renewal, requires Google sign-in in the purchasing browser, and applies only to new rooms opened after payment confirmation. Free split rooms of up to 16 players always stay $0.',
  ],
  [
    'Can we play with just one phone around the table?',
    'Yes, for games marked pass-and-play—52 titles in the live CouchLobby catalog. One-phone play uses no live room code and never requires a Weekend Party Pass. For larger tables above a game’s cap, split into two balanced phone circles.',
  ],
  [
    'How do split rooms work on Zoom or Discord?',
    'Open two or more free 4-letter CouchLobby rooms, assign one volunteer host per room, split the call into matching breakout rooms or voice channels, and regroup in the main call between rounds to compare winners.',
  ],
  [
    'Do I need to enter guest names or create an account?',
    'No. This planner uses anonymous seat counts only, collects zero player names or personal data, and requires no sign-in to calculate room splits or start free rooms.',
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

function statusBadge(status: string): { label: string; tone: string } {
  switch (status) {
    case 'single_free_room':
      return { label: 'Free single room', tone: 'free' };
    case 'one_phone_single':
      return { label: 'Free one-phone circle', tone: 'free' };
    case 'free_split_or_pass_single':
      return { label: 'Free split or optional Pass', tone: 'choice' };
    case 'split_game_cap':
      return { label: 'Split required (game cap)', tone: 'warn' };
    case 'one_phone_split':
      return { label: 'Split phone circles', tone: 'warn' };
    case 'host_tool_only':
      return { label: 'Host utility tool', tone: 'neutral' };
    case 'mode_mismatch':
      return { label: 'Setup mismatch', tone: 'warn' };
    case 'too_few_players':
      return { label: 'Below minimum', tone: 'warn' };
    default:
      return { label: 'Cannot split evenly', tone: 'warn' };
  }
}

function renderSeatBlocks(rooms: number[], labelPrefix: string): string {
  if (!rooms.length) return '';
  return `<div class="rp-seats" aria-label="Anonymous room seat allocation">${rooms
    .map(
      (seats, idx) =>
        `<div class="rp-seat-chip"><span class="rp-seat-label">${escapeHtml(labelPrefix)} ${idx + 1}</span><strong>${seats} seats</strong></div>`
    )
    .join('')}</div>`;
}

function renderVerdictHtml(plan: ReturnType<typeof buildRoomPlan>): string {
  const ev = plan.selectedEvaluation;
  if (!ev) {
    return `<div class="rp-verdict rp-tone-warn"><h2>No matching games available</h2><p>Adjust your setup or headcount to see valid options.</p></div>`;
  }
  const badge = statusBadge(ev.status);
  const g = ev.game;
  const unitLabel = plan.input.device === 'one_phone' ? 'Circle' : 'Room';
  const showWarningBanner =
    ev.status === 'split_game_cap' || ev.status === 'one_phone_split' || ev.status === 'mode_mismatch' || ev.status === 'too_few_players';

  let comparisonHtml = '';
  if (ev.passHelps && ev.freePlan && ev.passPlan) {
    comparisonHtml = `<div class="rp-compare-grid">
      <section class="rp-option-card rp-option-free" aria-label="Free split-room option">
        <div class="rp-option-head"><span class="rp-pill rp-pill-free">$0 Free</span><span class="rp-option-cap">Up to ${FREE_ROOM_CAP}/room</span></div>
        <h3>${ev.freePlan.roomCount} free ${ev.freePlan.roomCount === 1 ? 'room' : 'rooms'} (${escapeHtml(ev.freePlan.splitLabel)})</h3>
        <p>Keep everyone playing at zero cost with one volunteer host per room. All ${plan.input.players} active seats stay inside the free cap.</p>
        ${renderSeatBlocks(ev.freePlan.rooms, unitLabel)}
      </section>
      <section class="rp-option-card rp-option-pass" aria-label="Optional Weekend Party Pass single-room option">
        <div class="rp-option-head"><span class="rp-pill rp-pill-pass">$4.99 once · 72h</span><span class="rp-option-cap">Up to ${ev.passEffectiveCap}/room</span></div>
        <h3>1 single room (${plan.input.players} seats)</h3>
        <p>Optional Weekend Party Pass: one-time payment for 72 hours, no auto-renewal. Google sign-in in the purchasing browser; applies only to new rooms opened after payment confirmation.</p>
        <div class="rp-seats"><div class="rp-seat-chip rp-seat-chip-pass"><span class="rp-seat-label">Room 1</span><strong>${plan.input.players} seats</strong></div></div>
        <a class="rp-pass-link" href="/pricing">Review Weekend Party Pass terms &rarr;</a>
      </section>
    </div>`;
  } else if (ev.freePlan?.feasible) {
    comparisonHtml = renderSeatBlocks(ev.freePlan.rooms, unitLabel);
  }

  const warningHtml = showWarningBanner
    ? `<div class="rp-honest-note" role="note"><strong>Honest capacity check:</strong> ${escapeHtml(ev.honestPassNote)}</div>`
    : `<p class="rp-muted-note">${escapeHtml(ev.honestPassNote)}</p>`;

  const alternativesHtml =
    plan.alternativeUpgrades.length > 0
      ? `<div class="rp-alts"><h3>Games that fit all ${plan.input.players} players in one ${plan.input.device === 'one_phone' ? 'circle' : 'room'}</h3><div class="rp-chip-row">${plan.alternativeUpgrades
          .map(
            (alt) =>
              `<button type="button" class="rp-alt-chip" data-select-game="${escapeHtml(alt.game.slug)}">${escapeHtml(alt.game.name)} <span>(${alt.game.minPlayers}–${alt.game.maxPlayers}${alt.passHelps ? ' · Pass' : ' · Free'})</span></button>`
          )
          .join('')}</div></div>`
      : '';

  return `<div class="rp-verdict rp-tone-${badge.tone}">
    <div class="rp-verdict-top">
      <span class="rp-badge rp-badge-${badge.tone}">${escapeHtml(badge.label)}</span>
      <span class="rp-game-meta">${escapeHtml(g.name)} · ${g.minPlayers}–${g.maxPlayers} players · ${escapeHtml(g.duration)}</span>
    </div>
    <h2 id="verdictHeading">${escapeHtml(ev.verdictHeadline)}</h2>
    <p class="rp-verdict-detail">${escapeHtml(ev.verdictDetail)}</p>
    <p class="rp-formula"><code>${escapeHtml(ev.formulaText)}</code></p>
    ${comparisonHtml}
    ${warningHtml}
    <div class="rp-actions">
      <a class="rp-btn rp-btn-primary" href="/${encodeURIComponent(g.slug)}">Open ${escapeHtml(g.name)} &rarr;</a>
      <a class="rp-btn rp-btn-secondary" href="/${encodeURIComponent(g.slug)}/rules">Read rules</a>
      <form class="rp-inline-form" action="${roomPlannerPath}" method="post">
        <button class="rp-btn rp-btn-secondary" type="submit">Start a free live room</button>
      </form>
      <button class="rp-btn rp-btn-ghost" type="button" id="copyPlanBtn">Copy room plan</button>
      <span class="rp-copy-status" id="copyStatus" role="status" aria-live="polite"></span>
    </div>
    <p class="rp-pack-cta">Need custom prompts for this group? <a href="/#clAiPartyPackStudio">Build an AI Custom Party Pack &rarr;</a></p>
    ${alternativesHtml}
  </div>`;
}

function renderGameCard(ev: ReturnType<typeof buildRoomPlan>['singleRoomFree'][number], kind: 'free' | 'pass' | 'split'): string {
  const g = ev.game;
  const tag =
    kind === 'pass'
      ? `Free ${ev.freePlan?.splitLabel} or 1 Pass room`
      : kind === 'split'
        ? `Free split: ${ev.freePlan?.splitLabel}`
        : ev.device === 'one_phone'
          ? '1 phone · Free'
          : '1 free room';
  return `<article class="rp-game-card">
    <div class="rp-game-card-top">
      <span class="rp-pill rp-pill-${kind}">${escapeHtml(tag)}</span>
      <span class="rp-game-card-meta">${g.minPlayers}–${g.maxPlayers} players · ${escapeHtml(g.duration)}</span>
    </div>
    <h3><a href="/${encodeURIComponent(g.slug)}">${escapeHtml(g.name)}</a></h3>
    <p>${escapeHtml(g.tagline || `Browser party game for ${g.minPlayers}–${g.maxPlayers} players.`)}</p>
    <div class="rp-game-card-links">
      <a href="/${encodeURIComponent(g.slug)}/rules">Rules</a>
      <button type="button" class="rp-link-btn" data-select-game="${escapeHtml(g.slug)}">Check split</button>
    </div>
  </article>`;
}

function renderRecommendationsHtml(plan: ReturnType<typeof buildRoomPlan>): string {
  const sections: string[] = [];
  if (plan.singleRoomFree.length > 0) {
    sections.push(`<section class="rp-rec-section">
      <h3>Fits in 1 free ${plan.input.device === 'one_phone' ? 'phone circle' : 'live room'} <span class="rp-count">(${plan.singleRoomFreeCount} matches)</span></h3>
      <div class="rp-card-grid">${plan.singleRoomFree.map((ev) => renderGameCard(ev, 'free')).join('')}</div>
    </section>`);
  }
  if (plan.singleRoomPass.length > 0) {
    sections.push(`<section class="rp-rec-section">
      <h3>Supports ${plan.input.players} players: free split or optional $4.99 Pass <span class="rp-count">(${plan.singleRoomPassCount} matches)</span></h3>
      <div class="rp-card-grid">${plan.singleRoomPass.map((ev) => renderGameCard(ev, 'pass')).join('')}</div>
    </section>`);
  }
  if (plan.splitRoomPicks.length > 0) {
    sections.push(`<section class="rp-rec-section">
      <h3>Best balanced free split-room games <span class="rp-count">(${plan.splitRoomCount} matches)</span></h3>
      <div class="rp-card-grid">${plan.splitRoomPicks.map((ev) => renderGameCard(ev, 'split')).join('')}</div>
    </section>`);
  }
  return sections.join('\n') || `<p class="rp-muted-note">No games match this exact filter combination. Try switching to “All play styles”.</p>`;
}

function renderCapacityReferenceTable(): string {
  const liveLargeSlugs = [
    'word-mole',
    'mind-dial',
    'split-dilemma',
    'fact-or-myth',
    'rare-answer-dive',
    'relay-trivia',
    'flash-buzzer',
    'music-bingo-host',
  ];
  const rows = liveLargeSlugs
    .map((slug) => PLANNER_CATALOG.find((g) => g.slug === slug))
    .filter((g): g is NonNullable<typeof g> => Boolean(g));

  return `<div class="rp-table-wrap">
    <table class="rp-table">
      <caption>Verified live-room player caps (host included)</caption>
      <thead>
        <tr>
          <th scope="col">Game</th>
          <th scope="col">Game cap</th>
          <th scope="col">Free effective cap</th>
          <th scope="col">With 72h Pass</th>
          <th scope="col">Example: 18 players</th>
        </tr>
      </thead>
      <tbody>
        ${rows
          .map((g) => {
            const freeEff = Math.min(FREE_ROOM_CAP, g.maxPlayers);
            const passEff = Math.min(PASS_ROOM_CAP, g.maxPlayers);
            const example =
              18 <= freeEff
                ? '1 free room'
                : 18 <= passEff
                  ? '9 + 9 free OR 1 Pass room'
                  : '9 + 9 free (Pass cannot override)';
            return `<tr>
              <th scope="row"><a href="/${encodeURIComponent(g.slug)}">${escapeHtml(g.name)}</a> <span class="rp-table-sub">(<a href="/${encodeURIComponent(g.slug)}/rules">rules</a>)</span></th>
              <td>${g.minPlayers}–${g.maxPlayers}</td>
              <td>${freeEff}</td>
              <td>${passEff}</td>
              <td>${escapeHtml(example)}</td>
            </tr>`;
          })
          .join('\n')}
      </tbody>
    </table>
  </div>`;
}

export function renderRoomPlannerPage(
  origin: string,
  searchParams?: URLSearchParams
): {
  title: string;
  description: string;
  canonical: string;
  schema: unknown[];
  body: string;
} {
  const canonical = `${origin}${roomPlannerPath}`;
  const headline = 'Party Game Room Capacity Planner';
  const title = 'Party Game Room Capacity Planner (2–32 Players) | CouchLobby';
  const description =
    'Plan browser party game rooms for 2–32 players using CouchLobby’s live 100-game catalog. Compare free split rooms (up to 16/room) vs optional $4.99 72h Weekend Pass.';

  const rawInput =
    searchParams && [...searchParams.keys()].length > 0
      ? {
          players: searchParams.get('players') ?? undefined,
          device: searchParams.get('device') ?? undefined,
          style: searchParams.get('style') ?? undefined,
          gameSlug: searchParams.has('game') ? (searchParams.get('game') ?? '') : '',
        }
      : undefined;

  const plan = buildRoomPlan(rawInput, PLANNER_CATALOG);

  const schema: unknown[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: headline,
      url: canonical,
      description,
      applicationCategory: 'UtilityApplication',
      operatingSystem: 'Any',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      url: canonical,
      mainEntity: faq.map(([name, text]) => ({
        '@type': 'Question',
        name,
        acceptedAnswer: { '@type': 'Answer', text },
      })),
    },
  ];

  const body = `<main class="rp-main">
    <nav class="rp-crumb" aria-label="Breadcrumb">
      <a href="/">CouchLobby</a> <span aria-hidden="true">&rsaquo;</span>
      <a href="/party-games-for-large-groups/">Large groups</a> <span aria-hidden="true">&rsaquo;</span>
      <span>Room capacity planner</span>
    </nav>

    <header class="rp-hero">
      <div class="rp-kicker">100-Game Live Catalog · Anonymous Seats Only</div>
      <h1>${escapeHtml(headline)}</h1>
      <p class="rp-lead">Enter your headcount (host included) and device setup to calculate <code>effectiveCap = min(roomCap, gameCap)</code>, balanced free split rooms, and when the optional $4.99 Weekend Party Pass actually helps—zero download, zero sign-in, zero player names collected.</p>
    </header>

    <section class="rp-presets" aria-label="Quick scenarios">
      <span class="rp-presets-label">Try a scenario:</span>
      <div class="rp-preset-row">
        ${QUICK_PRESETS.map(
          (preset) =>
            `<button type="button" class="rp-preset-btn" data-preset-players="${preset.input.players}" data-preset-device="${preset.input.device}" data-preset-style="${preset.input.style}" data-preset-game="${preset.input.gameSlug}">${escapeHtml(preset.label)}</button>`
        ).join('')}
      </div>
    </section>

    <section class="rp-workspace" aria-label="Room capacity calculator">
      <form id="plannerForm" class="rp-controls" method="get" action="${roomPlannerPath}#plan-output">
        <div class="rp-field">
          <div class="rp-label-row">
            <label for="playersNumber">Total players (host included)</label>
            <span class="rp-range-hint">${MIN_PLAYERS}–${MAX_PLAYERS}</span>
          </div>
          <div class="rp-players-inputs">
            <input type="range" id="playersRange" min="${MIN_PLAYERS}" max="${MAX_PLAYERS}" value="${plan.input.players}" aria-label="Total players slider">
            <input type="number" id="playersNumber" name="players" min="${MIN_PLAYERS}" max="${MAX_PLAYERS}" value="${plan.input.players}" inputmode="numeric">
          </div>
          <p class="rp-field-note">Free live rooms hold up to ${FREE_ROOM_CAP} active players (including host). New rooms with a 72h Weekend Pass hold up to ${PASS_ROOM_CAP}.</p>
        </div>

        <fieldset class="rp-field rp-fieldset">
          <legend>Device setup</legend>
          <div class="rp-device-grid">
            ${DEVICE_MODES.map(
              (mode) => `<label class="rp-device-pill${mode.id === plan.input.device ? ' is-selected' : ''}">
                <input type="radio" name="device" value="${mode.id}"${mode.id === plan.input.device ? ' checked' : ''}>
                <span class="rp-device-title">${escapeHtml(mode.shortLabel)}</span>
                <span class="rp-device-hint">${escapeHtml(mode.hint)}</span>
              </label>`
            ).join('')}
          </div>
        </fieldset>

        <div class="rp-field-grid">
          <div class="rp-field">
            <label for="styleSelect">Play style</label>
            <select id="styleSelect" name="style">
              ${PLAY_STYLES.map(
                (style) => `<option value="${style.id}"${style.id === plan.input.style ? ' selected' : ''}>${escapeHtml(style.label)}</option>`
              ).join('')}
            </select>
          </div>
          <div class="rp-field">
            <label for="gameSelect">Specific game (optional)</label>
            <select id="gameSelect" name="game">
              <option value=""${plan.input.gameSlug === '' ? ' selected' : ''}>Auto-pick best fits</option>
              ${SORTED_GAME_OPTIONS.map(
                (g) =>
                  `<option value="${escapeHtml(g.slug)}"${g.slug === plan.input.gameSlug ? ' selected' : ''}>${escapeHtml(g.name)} (${g.minPlayers}–${g.maxPlayers} players)</option>`
              ).join('')}
            </select>
          </div>
        </div>

        <button type="submit" class="rp-btn rp-btn-primary rp-submit-btn">Calculate room plan</button>
      </form>

      <div id="plan-output" class="rp-output" aria-live="polite">
        ${renderVerdictHtml(plan)}
      </div>
    </section>

    <section class="rp-recommendations" id="recommendations" aria-label="Recommended games for this headcount">
      <h2>Matching games from the live ${PLANNER_CATALOG.length}-game catalog</h2>
      <div id="recommendationsBody">${renderRecommendationsHtml(plan)}</div>
    </section>

    <section class="rp-reference">
      <h2>Why the Weekend Party Pass does not fit every game</h2>
      <p>The pass expands room capacity from ${FREE_ROOM_CAP} to ${PASS_ROOM_CAP} active players on <strong>new</strong> rooms opened after confirmation—but every game’s own design limit still applies. You never have to pay to split a big group into two or more free rooms.</p>
      ${renderCapacityReferenceTable()}
      <p class="rp-table-note">Read directly from CouchLobby’s live 100-game registry (<code>src/data/games-registry-data.ts</code>). Prop/host utilities like Bracket Board and Choice Wheel run outside live room limits.</p>
    </section>

    <section class="rp-faq">
      <h2>Questions hosts ask</h2>
      ${faq.map(([q, a]) => `<details><summary>${escapeHtml(q)}</summary><p>${escapeHtml(a)}</p></details>`).join('\n')}
    </section>

    <nav class="rp-related" aria-label="More hosting tools">
      <h2>More party planning tools</h2>
      <div class="rp-related-links">
        <a href="/free-browser-party-games/">Instant stay-home &amp; Zoom game picker</a>
        <a href="/party-games-for-large-groups/">Large group party guide (8–20+)</a>
        <a href="/bracket-generator/">Tournament bracket generator</a>
        <a href="/icebreaker-wheel/">90-second icebreaker wheel</a>
        <a href="/for-remote-teams/">Remote teams guide</a>
        <a href="/#clAiPartyPackStudio">AI custom party pack prompts</a>
        <a href="/pricing">Host Pass pricing</a>
      </div>
    </nav>

    <script id="room-planner-catalog" type="application/json">${safeJsonForHtml(PLANNER_CATALOG)}</script>
  </main>`;

  return { title, description, canonical, schema, body };
}
