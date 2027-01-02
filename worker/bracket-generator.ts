import { escapeHtml } from './markup.ts';
import { computeBracket, loadPreset, PRESETS, VALID_SIZES } from '../public/js/bracket-engine.js';

export const bracketPath = '/bracket-generator/';

const faq: Array<[string, string]> = [
  [
    'Is this tournament bracket generator free and do I need to sign in?',
    'Yes. It is completely free with no account, no download, and no watermark blocking your bracket. Build, shuffle, share, and export 4, 8, 16, or 32-team single-elimination brackets right in your browser.',
  ],
  [
    'How does standard seeding work in 4, 8, 16, and 32-team brackets?',
    'Seeds are paired so the top seeds sit on opposite sides of the tree and can only meet in the Final. In an 8-team bracket, #1 plays #8, #4 plays #5, #2 plays #7, and #3 plays #6. Hit Shuffle Seeds anytime to randomize matchups.',
  ],
  [
    'What happens if I change an earlier match winner?',
    'The bracket automatically cascades forward and clears any downstream pick that depended on the old winner. That prevents ghost teams from advancing into the Semifinals or Final after you fix a score or click a winner by mistake.',
  ],
  [
    'How are my brackets saved and shared with friends?',
    'Every change saves automatically in your browser’s local storage and updates the URL hash. Click Copy Share Link to send a read-ready snapshot of your exact teams and winners to anyone—no server account needed.',
  ],
  [
    'Can I use this on a phone or export the bracket as an image?',
    'Yes. On mobile screens, the bracket switches to clean round-by-round tabs with no horizontal page overflow. On desktop or mobile, use Export PNG for a sharp shareable bracket image, Copy Text for group chats, or Print for a crisp paper sheet.',
  ],
];

const icon = (d: string) =>
  `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;

function renderInitialBracketHtml(): string {
  const computed = computeBracket(loadPreset('game-night-8'));
  const tabsHtml = computed.rounds
    .map(
      (round, r) =>
        `<button type="button" class="round-tab${r === 0 ? ' is-active' : ''}" role="tab" aria-selected="${r === 0 ? 'true' : 'false'}" data-round-tab="${r}">` +
        `<span class="round-tab-label">${escapeHtml(round.label)}</span>` +
        `<span class="round-tab-count">0/${round.matches.length}</span>` +
        `</button>`
    )
    .join('');

  const colsHtml = computed.rounds
    .map((round, r) => {
      const matchesHtml = round.matches
        .map((match) => {
          const slotsHtml = match.slots
            .map((entrant, sIdx) => {
              if (!entrant) {
                return `<div class="slot is-tbd"><span class="slot-seed">—</span><span class="slot-name">TBD</span></div>`;
              }
              return (
                `<div class="slot-row">` +
                `<button type="button" class="slot" data-pick="${r}:${match.matchIndex}:${sIdx}" aria-pressed="false">` +
                `<span class="slot-seed">${entrant.seed}</span>` +
                `<span class="slot-name">${escapeHtml(entrant.name)}</span>` +
                `</button>` +
                (r === 0
                  ? `<button type="button" class="slot-edit" data-edit-seed="${entrant.teamIndex}" aria-label="Rename ${escapeHtml(entrant.name)}">${icon('M4 20l4-1L19 8l-3-3L5 16z')}</button>`
                  : '') +
                `</div>`
              );
            })
            .join('');
          return `<article class="match-card" data-round="${r}" data-match="${match.matchIndex}">${slotsHtml}</article>`;
        })
        .join('');
      return (
        `<section class="round-col${r === 0 ? ' is-active' : ''}" data-round-col="${r}" aria-label="${escapeHtml(round.label)}">` +
        `<h2 class="round-heading">${escapeHtml(round.label)}</h2>` +
        `<div class="round-matches">${matchesHtml}</div>` +
        `</section>`
      );
    })
    .join('');

  return (
    `<div class="round-tabs-wrap">` +
    `<div id="roundTabs" class="round-tabs" role="tablist" aria-label="Tournament rounds">${tabsHtml}</div>` +
    `</div>` +
    `<div id="bracketStage" class="bracket-stage" data-size="${computed.size}">` +
    `<div class="bracket-scroll"><div class="bracket-tree" style="--round-count:${computed.rounds.length}">` +
    colsHtml +
    `<section class="champion-col" aria-label="Tournament champion">` +
    `<h2 class="round-heading">Champion</h2>` +
    `<div class="champion-slot" id="championPedestal">` +
    `<span class="trophy-glyph" aria-hidden="true">🏆</span>` +
    `<span class="champion-pedestal-name">TBD</span>` +
    `</div></section>` +
    `</div></div></div>`
  );
}

export function bracketPage(origin: string) {
  const canonical = `${origin}${bracketPath}`;
  const description =
    'Free browser bracket website and single-elimination tournament bracket generator for 4, 8, 16, or 32 teams. Shuffle seeds, advance winners, share by URL, and export PNG or text — no sign-in required.';
  const title = 'Free Tournament Bracket Generator & Bracket Website (4–32 Teams, No Sign-In) | CouchLobby';

  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': ['VideoGame', 'WebApplication'],
      name: 'CouchLobby Tournament Bracket Generator',
      description,
      url: canonical,
      applicationCategory: 'GameApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      featureList: [
        '4, 8, 16, and 32-team single-elimination brackets',
        'Shuffle seeds and custom team names',
        'One-click winner advancement with automatic cascade',
        'URL hash sharing and LocalStorage auto-save',
        'PNG image, plain-text, and print export',
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'CouchLobby', item: `${origin}/` },
        { '@type': 'ListItem', position: 2, name: 'Tournament Bracket Generator', item: canonical },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faq.map(([name, text]) => ({
        '@type': 'Question',
        name,
        acceptedAnswer: { '@type': 'Answer', text },
      })),
    },
  ];

  const presetOptions = PRESETS.map(
    (p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.label)}</option>`
  ).join('');

  const sizeButtons = VALID_SIZES.map(
    (s) =>
      `<button type="button" class="size-btn${s === 8 ? ' is-active' : ''}" data-size="${s}" aria-pressed="${s === 8 ? 'true' : 'false'}">${s}</button>`
  ).join('');

  const body = `
  <main id="bracketApp" class="bracket-app">
    <nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a> / <span aria-current="page">Bracket Generator</span></nav>

    <div class="intro">
      <div>
        <div class="kicker">Free Browser Tournament Tool</div>
        <h1>Free Tournament Bracket Generator</h1>
        <p class="lead">4 to 32 teams &middot; Single elimination &middot; No sign-in &middot; Auto-saved in your browser.</p>
      </div>
      <div class="intro-actions">
        <button type="button" class="primary" id="btnShareLink">${icon('M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2')}Copy Share Link</button>
        <button type="button" id="btnExportPng">${icon('M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2')}Export PNG</button>
        <button type="button" id="btnCopyText">${icon('M9 9h12v12H9zM15 6V3H3v12h3')}Copy Text</button>
        <button type="button" id="btnPrint">${icon('M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v7H6z')}Print</button>
      </div>
    </div>

    <noscript><p class="noscript-note">Turn on JavaScript to click winners, shuffle seeds, and export PNG brackets. You can still print this page or read the hosting guide below.</p></noscript>

    <section class="control-bar" aria-label="Bracket controls">
      <div class="control-title-group">
        <label class="control-label" for="bracketTitle">Tournament title</label>
        <input id="bracketTitle" type="text" maxlength="80" value="Game Night Championship" placeholder="Enter tournament title">
      </div>

      <div class="control-group">
        <span class="control-label" id="sizeLabel">Teams</span>
        <div class="size-seg" role="group" aria-labelledby="sizeLabel">${sizeButtons}</div>
      </div>

      <div class="control-group control-preset-group">
        <label class="control-label" for="bracketPreset">Preset</label>
        <select id="bracketPreset">${presetOptions}</select>
      </div>

      <div class="control-actions">
        <button type="button" id="btnShuffle">${icon('M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5')}Shuffle Seeds</button>
        <button type="button" id="btnEditTeams">${icon('M4 20l4-1L19 8l-3-3L5 16z')}Edit Teams</button>
        <button type="button" id="btnResetPicks">Reset Picks</button>
        <button type="button" id="btnCompact" class="compact-toggle" aria-pressed="false">Compact View</button>
      </div>
    </section>

    <div class="progress-bar-row">
      <span id="progressText">0 of 7 matches decided</span>
      <span class="progress-hint">Click any team to advance &middot; Click a winner again to undo</span>
    </div>

    <section id="championBanner" class="champion-banner" hidden aria-live="polite">
      <div id="confettiLayer" class="confetti-layer" aria-hidden="true"></div>
      <div class="champion-banner-body">
        <span class="champion-crown" aria-hidden="true">👑</span>
        <div>
          <span class="champion-kicker">Tournament Champion</span>
          <strong id="championName" class="champion-name"></strong>
        </div>
      </div>
      <div class="champion-actions">
        <button type="button" class="primary" id="btnChampionPng">Export Winner PNG</button>
        <button type="button" id="btnChampionCopy">Copy Results</button>
        <button type="button" id="btnRematch">Rematch (Keep Teams)</button>
      </div>
    </section>

    <section class="board-frame" aria-label="Single-elimination bracket">
      ${renderInitialBracketHtml()}
    </section>

    <aside class="companion-band" aria-label="Host your tournament with CouchLobby">
      <div class="companion-card companion-primary">
        <h2>Host a Live CouchLobby Party Room</h2>
        <p>Run mini-games, trivia, and tie-breakers right alongside your bracket. One host shares a 4-character room code — up to 16 players join free on their phones with no app download.</p>
        <div class="companion-cta-row">
          <form action="${bracketPath}" method="post">
            <button type="submit" class="primary">Open Free Party Room (Up to 16 Players)</button>
          </form>
          <a class="cta-secondary" href="/">Browse 100 Free Party Games</a>
          <a class="cta-link" href="/bracket-board">Quick In-Lobby Bracket Board</a>
        </div>
      </div>
      <div class="companion-card">
        <h2>AI Custom Party Pack &amp; Halftime Rounds</h2>
        <p>Spin up bespoke trivia, split dilemmas, and hot-take court prompts built around your group’s inside jokes for tournament halftime.</p>
        <a class="cta-secondary" href="/#clAiPartyPackStudio">Build an AI Custom Party Pack &rarr;</a>
      </div>
      <p class="companion-note">
        <strong>Running a 17–32 Player Online Tournament?</strong>
        The Weekend Party Pass ($4.99 once for 72 hours, no renewal) unlocks 17–32 player live rooms.
        <a href="/?pass=weekend">Weekend Party Pass · $4.99</a>
      </p>
    </aside>

    <section class="guide" id="hosting-guide">
      <h2>How to run a smooth browser tournament</h2>
      <p>Pick your bracket size (4, 8, 16, or 32 teams), paste your roster into <strong>Edit Teams</strong>, or tap <strong>Shuffle Seeds</strong> for a random draw. Standard seeding places #1 and #2 on opposite sides of the tree so the top favorites can only meet in the Final.</p>
      <p>Need a quick warm-up before Round 1? Run three fast questions with the <a href="/icebreaker-wheel/">90-second Icebreaker Wheel</a>, explore the <a href="/guides/best-browser-party-games">best browser party games</a>, plan a full remote event with our <a href="/guides/virtual-game-night-guide">virtual game night guide</a>, or browse all <a href="/guides">Party Hosting Guides</a>.</p>

      <h2>Frequently asked questions</h2>
      ${faq.map(([q, a]) => `<details><summary>${escapeHtml(q)}</summary><p>${escapeHtml(a)}</p></details>`).join('\n      ')}
    </section>

    <dialog id="teamsDialog" aria-labelledby="teamsDialogTitle">
      <div class="dialog-head">
        <h2 id="teamsDialogTitle">Edit teams &amp; seeds</h2>
        <form method="dialog"><button class="dialog-close" aria-label="Close team editor">&times;</button></form>
      </div>
      <div class="dialog-tabs" role="tablist" aria-label="Edit mode">
        <button type="button" class="dialog-tab is-active" id="tabBulk" role="tab" aria-selected="true">Bulk Paste</button>
        <button type="button" class="dialog-tab" id="tabSeeds" role="tab" aria-selected="false">Individual Seeds</button>
      </div>
      <div id="paneBulk" class="dialog-pane">
        <label class="control-label" for="bulkTextarea">Paste one team name per line (resets match picks when applied)</label>
        <textarea id="bulkTextarea" rows="10" placeholder="Team 1&#10;Team 2&#10;Team 3"></textarea>
        <div class="dialog-actions">
          <button type="button" class="primary" id="btnApplyBulk">Apply Team List</button>
          <form method="dialog"><button>Cancel</button></form>
        </div>
      </div>
      <div id="paneSeeds" class="dialog-pane" hidden>
        <p class="dialog-hint">Rename individual seeds without losing your current match picks.</p>
        <div id="seedInputs" class="seed-inputs"></div>
        <div class="dialog-actions">
          <button type="button" class="primary" id="btnSaveSeeds">Save Names</button>
          <form method="dialog"><button>Cancel</button></form>
        </div>
      </div>
    </dialog>

    <dialog id="copyFallbackDialog" aria-labelledby="copyFallbackTitle">
      <h2 id="copyFallbackTitle">Select and copy manually</h2>
      <textarea id="copyFallbackText" rows="8" readonly aria-label="Text to copy"></textarea>
      <form method="dialog"><button class="primary">Close</button></form>
    </dialog>

    <div id="bracketStatus" class="sr" role="status" aria-live="polite"></div>
    <div id="bracketToast" class="bracket-toast" role="status" aria-live="polite" hidden></div>
  </main>`;

  return { title, description, canonical, schema, body };
}
