import { GAMES_REGISTRY } from '../src/data/games-registry.ts';
import { escapeHtml } from './markup.ts';
import {
  CROWD_SUBRANGES,
  FREE_ROOM_CAP,
  GROUP_BUCKETS,
  INTERMISSION_JOKES,
  PASS_ROOM_CAP,
  SETUP_MODES,
  buildStayHomePlan,
  sanitizeCatalog,
} from '../public/js/stay-home-picker-engine.js';

export const stayHomePickerPath = '/free-browser-party-games/';

export const STAY_HOME_CATALOG = sanitizeCatalog(GAMES_REGISTRY);

const FAQ_ITEMS: Array<[string, string]> = [
  [
    'Are these browser party games really free with no download?',
    'Yes. All 100 original CouchLobby party games and 8 daily puzzles run directly in mobile and desktop browsers with zero app installs and zero guest accounts. Free live rooms hold up to 16 active players (including the host), and single-phone pass-and-play games work at $0 too.',
  ],
  [
    'How do I host a Zoom game night for free without installing plugins?',
    'Select Zoom / Video Call above, pick a game for your group size, and start a free live room. Keep Zoom, Google Meet, or Microsoft Teams open for voice or video, paste the 4-letter room code into meeting chat, and share only the public host tab if you want a shared board—never a private phone card.',
  ],
  [
    'Which free games work best for 2–4, 5–8, or 9+ players?',
    'For 2–4 players, start with Mind Dial, Word Mole, or Quick Sketch. For 5–8 players, Word Mole, Wit Duel, and Hot Take Court hit the fastest laugh loop. For 9–16 players in one free room, Split Dilemma, Majority Mind, Relay Trivia, and Hot Take Court scale cleanly without waiting turns.',
  ],
  [
    'What happens if our stay-home party or call grows past 16 people?',
    'You always have a $0 option: open two free rooms of up to 16 active players (for example, 10 + 10) with one volunteer host per room. If you want 17–32 active players inside a single new live room on supported games like Split Dilemma (up to 20), Relay Trivia (up to 20), or Flash Buzzer (up to 32), the optional $4.99 one-time 72-hour Weekend Pass unlocks it.',
  ],
  [
    'When is the optional $4.99 one-time 72h Weekend Pass worth adding?',
    'Between Round 1 and Round 2, once your group is warmed up. Only the host pays $4.99 once for 72 hours (no subscription or auto-renewal) to push custom or AI inside-joke decks live to every phone, run the Host Control Deck (3-Act Queue, timer controls, team shuffler, PG lock), keep the TV or Zoom stage ad-free, or expand new rooms to 17–32 players on supported games.',
  ],
  [
    'Can we play around one coffee table without everyone staring at Wi-Fi rooms?',
    'Yes. Switch the setup picker to One Phone (Pass & Play) to filter to single-device titles like Word Mole, Place Sleuth, Mind Dial, and Hot Take Court. Each player holds to peek at their secret card and passes the phone—no room code, no app store, and no pass needed.',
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

function renderFeaturedHtml(plan: ReturnType<typeof buildStayHomePlan>): string {
  const g = plan.featuredGame;
  if (!g) {
    return `<div class="sh-empty"><h3>No games matched this exact setup</h3><p>Switch room setup or group size above to view free titles.</p></div>`;
  }
  const isOnePhone = plan.state.setup === 'one-phone';
  const primaryAction = isOnePhone
    ? `<a class="sh-btn sh-btn-primary" href="/${encodeURIComponent(g.slug)}">Open ${escapeHtml(g.name)} on This Phone</a>`
    : `<form class="sh-inline-form" method="post" action="${stayHomePickerPath}">
        <input type="hidden" name="game" value="${escapeHtml(g.slug)}">
        <button class="sh-btn sh-btn-primary" type="submit">${escapeHtml(plan.setup.launchVerb)}: ${escapeHtml(g.name)}</button>
      </form>`;

  const secondaryAction = isOnePhone
    ? `<form class="sh-inline-form" method="post" action="${stayHomePickerPath}">
        <input type="hidden" name="game" value="${escapeHtml(g.slug)}">
        <button class="sh-btn sh-btn-secondary" type="submit">Or Start a Live Room</button>
      </form>`
    : `<a class="sh-btn sh-btn-secondary" href="/${encodeURIComponent(g.slug)}">Open Game Page</a>`;

  return `<article class="sh-spotlight" aria-labelledby="shSpotlightTitle">
    <div class="sh-spotlight-top">
      <span class="sh-pill sh-pill-free">${escapeHtml(g.fitBadge)}</span>
      <span class="sh-spotlight-meta">${escapeHtml(g.genreLabel)} &middot; ${g.minPlayers}&ndash;${g.maxPlayers} players &middot; ${escapeHtml(g.duration)}</span>
    </div>
    <h2 id="shSpotlightTitle" class="sh-spotlight-title">Best opener right now: ${escapeHtml(g.name)}</h2>
    <p class="sh-spotlight-why">${escapeHtml(g.whyItLands)}</p>
    <div class="sh-spotlight-actions">
      ${primaryAction}
      ${secondaryAction}
      <a class="sh-btn sh-btn-ghost" href="/${encodeURIComponent(g.slug)}/rules">60-Second Rules</a>
    </div>
  </article>`;
}

function renderRosterHtml(plan: ReturnType<typeof buildStayHomePlan>): string {
  if (!plan.rosterGames.length) return '';
  const isOnePhone = plan.state.setup === 'one-phone';
  return plan.rosterGames
    .map(
      (g) => `<article class="sh-game-row">
      <div class="sh-game-row-head">
        <span class="sh-row-genre">${escapeHtml(g.genreLabel)}</span>
        <span class="sh-row-caps">${g.minPlayers}&ndash;${g.maxPlayers} players &middot; ${escapeHtml(g.duration)}</span>
      </div>
      <h3><a href="/${encodeURIComponent(g.slug)}">${escapeHtml(g.name)}</a></h3>
      <p>${escapeHtml(g.whyItLands)}</p>
      <div class="sh-game-row-foot">
        <span class="sh-row-badge">${escapeHtml(g.fitBadge)}</span>
        <div class="sh-row-links">
          ${
            isOnePhone
              ? `<a class="sh-row-launch" href="/${encodeURIComponent(g.slug)}">Play free</a>`
              : `<form class="sh-inline-form" method="post" action="${stayHomePickerPath}">
                  <input type="hidden" name="game" value="${escapeHtml(g.slug)}">
                  <button class="sh-row-launch" type="submit">Host free room</button>
                </form>`
          }
          <a class="sh-row-rules" href="/${encodeURIComponent(g.slug)}/rules">Rules</a>
        </div>
      </div>
    </article>`
    )
    .join('\n');
}

function renderProgramHtml(plan: ReturnType<typeof buildStayHomePlan>): string {
  return plan.threeRoundProgram
    .map(
      (slot) => `<li class="sh-round-item" data-round-step="${slot.step}">
      <div class="sh-round-num" aria-hidden="true">${slot.step}</div>
      <div class="sh-round-body">
        <div class="sh-round-meta">
          <span class="sh-round-phase">${escapeHtml(slot.phase)}</span>
          <span class="sh-round-cost">${escapeHtml(slot.costTag)}</span>
          <span class="sh-round-time">${escapeHtml(slot.timing)}</span>
        </div>
        <h3><a href="/${encodeURIComponent(slot.game.slug)}">${escapeHtml(slot.game.name)}</a> <span>(${slot.game.minPlayers}&ndash;${slot.game.maxPlayers} players)</span></h3>
        <p>${escapeHtml(slot.hostNote)}</p>
      </div>
    </li>`
    )
    .join('\n');
}

function renderDualPreviewHtml(joke: string, setupId: string): string {
  const screenLabel = setupId === 'zoom' ? 'Zoom Shared Tab · Round 2 Custom Deck' : 'Living-Room Screen · Round 2 Custom Deck';
  return `<div class="sh-preview-stage" aria-label="Shared screen preview">
      <div class="sh-preview-bar">
        <span>${escapeHtml(screenLabel)}</span>
        <span class="sh-preview-code">ROOM K7NP</span>
      </div>
      <p class="sh-preview-prompt" data-sh-tv-joke="1">Case #04 on the docket: &ldquo;${escapeHtml(joke)}&rdquo; is officially on trial.</p>
      <div class="sh-preview-foot">Synced live to every phone &middot; Office-Safe PG Lock ready</div>
    </div>
    <div class="sh-preview-phone" aria-label="Guest phone vote preview">
      <div class="sh-preview-bar">
        <span>Guest Phone</span>
        <span>Browser only</span>
      </div>
      <p class="sh-preview-q" data-sh-phone-joke="1">Who owes snacks over &ldquo;${escapeHtml(joke)}&rdquo;?</p>
      <div class="sh-preview-pills">
        <span class="sh-vote-pill">Guilty — host picks next round</span>
        <span class="sh-vote-pill is-alt">Innocent — blame 2027 prices</span>
      </div>
    </div>`;
}

export function renderStayHomePickerPage(
  origin: string,
  searchParams?: URLSearchParams
): {
  title: string;
  description: string;
  canonical: string;
  schema: unknown[];
  body: string;
} {
  const canonical = `${origin}${stayHomePickerPath}`;
  const headline = 'Free Browser Party Games — No Download, Ready for Couch or Zoom';
  const title = 'Free Browser Party Games (No Download) & Zoom Game Night Picker | CouchLobby';
  const description =
    'Pick free browser party games with no download for 2–4, 5–8, or 9+ players. Launch a Zoom game night or living-room round free (up to 16 players), with an optional $4.99 one-time 72h Weekend Pass.';

  const rawInput =
    searchParams && [...searchParams.keys()].length > 0
      ? {
          group: searchParams.get('group') ?? undefined,
          setup: searchParams.get('setup') ?? undefined,
          crowd: searchParams.get('crowd') ?? undefined,
          joke: searchParams.get('joke') ?? undefined,
        }
      : undefined;

  const plan = buildStayHomePlan(rawInput, STAY_HOME_CATALOG);
  const round2Game = plan.threeRoundProgram[1]?.game || plan.featuredGame;

  const schema: unknown[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'CouchLobby Stay-Home & Zoom Party Game Picker',
      url: canonical,
      description,
      applicationCategory: 'GameApplication',
      operatingSystem: 'Any',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'CouchLobby', item: `${origin}/` },
        { '@type': 'ListItem', position: 2, name: 'Collections', item: `${origin}/collections` },
        { '@type': 'ListItem', position: 3, name: 'Free Browser Party Games', item: canonical },
      ],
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
  ];

  const isNinePlus = plan.state.group === '9-plus';

  const body = `<main class="sh-main">
    <nav class="sh-crumb" aria-label="Breadcrumb">
      <a href="/">CouchLobby</a> <span aria-hidden="true">&rsaquo;</span>
      <a href="/collections">Collections</a> <span aria-hidden="true">&rsaquo;</span>
      <span>Free browser party games</span>
    </nav>

    <section class="sh-hero" aria-labelledby="shHeroHeading">
      <div class="sh-hero-copy">
        <p class="sh-stamp">Stay-in host edition &middot; 100 games free &middot; zero downloads</p>
        <h1 id="shHeroHeading">${escapeHtml(headline)}</h1>
        <p class="sh-lead">With 2027 housing costs biting and a casual group night out easily topping $60 a head, staying home shouldn&rsquo;t feel like settling. Pick your headcount below, open a 100% free browser room in ten seconds for your living room or Zoom call, and keep everyone&rsquo;s wallet intact.</p>
        <div class="sh-hero-actions">
          <a class="sh-btn sh-btn-primary" href="#picker">Pick Games by Headcount</a>
          <form class="sh-inline-form" method="post" action="${stayHomePickerPath}">
            <button class="sh-btn sh-btn-secondary" type="submit">Open a Free 16-Player Room</button>
          </form>
        </div>
        <p class="sh-micro-truth">Core play &amp; 8 daily puzzles stay 100% free (up to ${FREE_ROOM_CAP} active players/room). Optional $4.99 one-time 72h Weekend Pass only if the host wants custom Round 2 decks or 17&ndash;${PASS_ROOM_CAP} seats.</p>
      </div>

      <aside class="sh-ledger" aria-label="Stay-home night cost comparison ledger">
        <div class="sh-ledger-head">
          <span class="sh-ledger-title">Tonight&rsquo;s Stay-In Tab</span>
          <span class="sh-ledger-group" id="shLedgerGroup">${escapeHtml(plan.ledger.groupLabel)}</span>
        </div>
        <dl class="sh-ledger-rows">
          <div class="sh-ledger-row">
            <dt>Typical night out <small id="shLedgerOutNote">${escapeHtml(plan.ledger.goingOutNote)}</small></dt>
            <dd class="sh-num sh-num-out" id="shLedgerOut">${escapeHtml(plan.ledger.goingOutLabel)}</dd>
          </div>
          <div class="sh-ledger-row is-free">
            <dt>CouchLobby core night <small>100 games, 8 daily puzzles, up to 16 players/room</small></dt>
            <dd class="sh-num sh-num-free">$0.00</dd>
          </div>
          <div class="sh-ledger-row is-pass">
            <dt>Optional intermission upgrade <small>72h Weekend Pass &middot; host only &middot; no auto-renewal</small></dt>
            <dd class="sh-num sh-num-pass">$4.99 once</dd>
          </div>
        </dl>
        <p class="sh-ledger-foot">No app store downloads. No guest accounts. Close the tab when the night wraps.</p>
      </aside>
    </section>

    <section class="sh-picker" id="picker" aria-labelledby="shPickerHeading">
      <div class="sh-picker-head">
        <div>
          <h2 id="shPickerHeading">Instant Headcount Picker</h2>
          <p class="sh-picker-sub">Tap who&rsquo;s playing and how you&rsquo;re gathering &mdash; every game cap is pulled live from CouchLobby&rsquo;s ${STAY_HOME_CATALOG.length}-game catalog.</p>
        </div>
        <span class="sh-match-count" id="shMatchCount">${plan.totalMatchingCount} free games fit this setup</span>
      </div>

      <form id="shPickerForm" class="sh-controls" method="get" action="${stayHomePickerPath}#picker">
        <fieldset class="sh-control-group">
          <legend>1. How many are playing? (host included)</legend>
          <div class="sh-bucket-grid" role="radiogroup" aria-label="Group size">
            ${GROUP_BUCKETS.map(
              (bucket) => `<label class="sh-bucket-card${bucket.id === plan.state.group ? ' is-active' : ''}">
              <input type="radio" name="group" value="${bucket.id}"${bucket.id === plan.state.group ? ' checked' : ''}>
              <span class="sh-bucket-num">${escapeHtml(bucket.label)}</span>
              <span class="sh-bucket-sub">${escapeHtml(bucket.subtitle)}</span>
              <span class="sh-bucket-tag">${escapeHtml(bucket.freeLabel)}</span>
            </label>`
            ).join('\n')}
          </div>
        </fieldset>

        <fieldset class="sh-control-group sh-crowd-group"${isNinePlus ? '' : ' hidden'} id="shCrowdWrap">
          <legend>Fine-tune 9+ headcount for exact room caps</legend>
          <div class="sh-crowd-row">
            ${CROWD_SUBRANGES.map(
              (sub) => `<label class="sh-crowd-chip${sub.id === plan.state.crowd ? ' is-active' : ''}">
              <input type="radio" name="crowd" value="${sub.id}"${sub.id === plan.state.crowd ? ' checked' : ''}>
              <strong>${escapeHtml(sub.label)}</strong>
              <span>${escapeHtml(sub.hint)}</span>
            </label>`
            ).join('\n')}
          </div>
        </fieldset>

        <fieldset class="sh-control-group">
          <legend>2. Where are you playing?</legend>
          <div class="sh-setup-grid" role="radiogroup" aria-label="Room setup">
            ${SETUP_MODES.map(
              (mode) => `<label class="sh-setup-pill${mode.id === plan.state.setup ? ' is-active' : ''}">
              <input type="radio" name="setup" value="${mode.id}"${mode.id === plan.state.setup ? ' checked' : ''}>
              <span class="sh-setup-title">${escapeHtml(mode.label)}</span>
              <span class="sh-setup-hint">${escapeHtml(mode.hint)}</span>
            </label>`
            ).join('\n')}
          </div>
        </fieldset>

        <noscript>
          <button class="sh-btn sh-btn-primary" type="submit">Update matching free games</button>
        </noscript>
      </form>

      <div id="shCapacityNotice" class="sh-notice sh-notice-${escapeHtml(plan.capacityNotice.tone)}" role="status" aria-live="polite">
        <strong>${escapeHtml(plan.capacityNotice.headline)}</strong>
        <p>${escapeHtml(plan.capacityNotice.detail)}</p>
      </div>

      <div id="shSpotlightWrap" aria-live="polite">
        ${renderFeaturedHtml(plan)}
      </div>

      <div class="sh-roster-head">
        <h3>More instant picks for <span id="shRosterLabel">${escapeHtml(plan.ledger.groupLabel)} &middot; ${escapeHtml(plan.setup.shortLabel)}</span></h3>
        <a class="sh-all-link" href="/collections">Browse all 16 collections</a>
      </div>
      <div id="shRosterGrid" class="sh-roster-grid" aria-live="polite">
        ${renderRosterHtml(plan)}
      </div>
    </section>

    <section class="sh-zoom-playbook" aria-labelledby="shZoomHeading">
      <div class="sh-zoom-copy">
        <h2 id="shZoomHeading">Running a Zoom Game Night Free in 20 Seconds</h2>
        <p>Remote calls die when half the group gets stuck downloading a client or signing into an external launcher. Every Zoom-ready title above runs in a plain browser tab right alongside Zoom, Google Meet, or Microsoft Teams.</p>
      </div>
      <ol class="sh-zoom-steps">
        <li>
          <strong>Open one host room</strong>
          <p>Click any <em>Start Free Zoom Room</em> button above to generate a fresh 4-letter code with zero downloads.</p>
        </li>
        <li>
          <strong>Paste the link in call chat</strong>
          <p>Guests join on their phone or second browser tab in five seconds. Cameras stay completely optional.</p>
        </li>
        <li>
          <strong>Keep secret clues off screen-share</strong>
          <p>Share only the public stage tab when you want a shared board; every player&rsquo;s secret role or prompt stays private on their own device.</p>
        </li>
      </ol>
    </section>

    <section class="sh-program" id="intermission" aria-labelledby="shProgramHeading">
      <div class="sh-program-head">
        <div>
          <h2 id="shProgramHeading">Your 45-Minute Stay-Home Program</h2>
          <p class="sh-program-sub">A balanced three-round arc tuned to your selected group size &mdash; start free, see how the room clicks, and only customize if you want to.</p>
        </div>
        <div class="sh-invite-actions">
          <button type="button" class="sh-btn sh-btn-secondary" id="shCopyInviteBtn">Copy Group-Chat / Zoom Invite</button>
          <span class="sh-copy-status" id="shCopyStatus" role="status" aria-live="polite"></span>
        </div>
      </div>

      <ol class="sh-round-list" id="shProgramList">
        ${renderProgramHtml(plan)}
      </ol>

      <div class="sh-bridge" aria-labelledby="shBridgeHeading">
        <div class="sh-bridge-intro">
          <span class="sh-bridge-pill">Between Round 1 &amp; Round 2 &middot; 100% Optional</span>
          <h2 id="shBridgeHeading">Keep playing all night for $0 &mdash; or turn Round 2 into your crew&rsquo;s inside jokes for $4.99 once</h2>
          <p id="shBridgePitch">${escapeHtml(plan.intermissionPitch)}</p>
        </div>

        <div class="sh-bridge-lab">
          <div class="sh-lab-controls">
            <label for="shJokeInput">Test a PG inside joke locally (stays in this browser, zero upload):</label>
            <input id="shJokeInput" class="sh-joke-input" type="text" maxlength="56" value="${escapeHtml(plan.state.joke)}" placeholder="e.g. 7.25% mortgage group chat">
            <div class="sh-joke-presets" aria-label="Sample stay-home inside jokes">
              ${INTERMISSION_JOKES.map(
                (preset) => `<button type="button" class="sh-joke-chip" data-sh-joke="${escapeHtml(preset)}">${escapeHtml(preset)}</button>`
              ).join('')}
            </div>
          </div>
          <div class="sh-dual-preview" id="shDualPreview" aria-live="polite">
            ${renderDualPreviewHtml(plan.state.joke, plan.state.setup)}
          </div>
        </div>

        <div class="sh-bridge-split">
          <div class="sh-tier sh-tier-free">
            <div class="sh-tier-head">
              <strong>Stay $0 Free Forever</strong>
              <span class="sh-tier-price">$0</span>
            </div>
            <ul>
              <li>All 100 original browser party games &amp; 8 daily puzzles</li>
              <li>Live multi-device rooms up to ${FREE_ROOM_CAP} active players (including host)</li>
              <li>Free 15-card custom inside-joke preview on one host screen</li>
              <li>Zero guest logins, zero downloads, zero time limits</li>
            </ul>
            <div class="sh-tier-actions">
              <a class="sh-btn sh-btn-free-dark" id="shContinueFreeLink" href="/${encodeURIComponent(round2Game ? round2Game.slug : 'wit-duel')}">Continue Round 2 Free (${escapeHtml(round2Game ? round2Game.name : 'Wit Duel')})</a>
              <a class="sh-text-link" href="/#clAiPartyPackStudio">Preview a free 15-card AI pack first</a>
            </div>
          </div>

          <div class="sh-tier sh-tier-pass">
            <div class="sh-tier-head">
              <strong>Optional 72h Weekend Pass</strong>
              <span class="sh-tier-price">$4.99 <small>one-time</small></span>
            </div>
            <ul>
              <li>Push 15-card custom &amp; AI inside-joke decks live to every phone</li>
              <li>Host Control Deck: 3-Act Queue on 1 room code, timer controls, teams &amp; PG lock</li>
              <li>Expand new live rooms to 17&ndash;${PASS_ROOM_CAP} active players on supported games</li>
              <li>Ad-free living-room TV &amp; Zoom screen share + custom Gazette host crest</li>
            </ul>
            <div class="sh-tier-actions">
              <a class="sh-btn sh-btn-gold" href="/?pass=weekend">Unlock 72h Weekend Pass &mdash; $4.99 once</a>
              <a class="sh-text-link" href="/pricing">Compare Free vs. Weekend Pass details</a>
            </div>
            <p class="sh-disclosure">$4.99 USD one-time payment for 72 hours (before tax). Only the host pays &mdash; no subscription or auto-renewal. Sign in with Google in the purchasing browser; applies to new rooms opened after confirmation. Individual game player caps still apply.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="sh-faq" aria-labelledby="shFaqHeading">
      <h2 id="shFaqHeading">Questions Hosts Ask</h2>
      ${FAQ_ITEMS.map(([q, a]) => `<details><summary>${escapeHtml(q)}</summary><p>${escapeHtml(a)}</p></details>`).join('\n')}
    </section>

    <nav class="sh-related" aria-label="Related stay-home and Zoom hosting guides">
      <h2>More Free Hosting Tools &amp; Comparisons</h2>
      <div class="sh-related-grid">
        <a href="/zoom-party-games/">Zoom &amp; Google Meet party guide</a>
        <a href="/game-night-room-planner/">17&ndash;32 player room capacity planner</a>
        <a href="/tie-breaker-games-for-adults/">60-second adult tie-breaker decider</a>
        <a href="/icebreaker-wheel/">90-second remote icebreaker wheel</a>
        <a href="/vs-jackbox/">CouchLobby vs. Jackbox Party Packs</a>
        <a href="/vs-skribbl/">CouchLobby vs. Skribbl.io</a>
        <a href="/collections/one-phone-pass-and-play">One-phone pass-and-play collection</a>
        <a href="/pricing">Host Pass pricing &amp; terms</a>
      </div>
    </nav>

    <script id="stay-home-catalog" type="application/json">${safeJsonForHtml(STAY_HOME_CATALOG)}</script>
  </main>`;

  return { title, description, canonical, schema, body };
}
