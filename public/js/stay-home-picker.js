import {
  buildStayHomePlan,
  sanitizeCatalog,
  sanitizePreviewJoke,
} from './stay-home-picker-engine.js';

const STAY_HOME_PATH = '/free-browser-party-games/';

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function readCatalog() {
  const el = document.getElementById('stay-home-catalog');
  if (!el) return [];
  try {
    return sanitizeCatalog(JSON.parse(el.textContent || '[]'));
  } catch {
    return [];
  }
}

function renderFeatured(plan) {
  const g = plan.featuredGame;
  if (!g) {
    return `<div class="sh-empty"><h3>No games matched this exact setup</h3><p>Switch room setup or group size above to view free titles.</p></div>`;
  }
  const isOnePhone = plan.state.setup === 'one-phone';
  const primaryAction = isOnePhone
    ? `<a class="sh-btn sh-btn-primary" href="/${encodeURIComponent(g.slug)}">Open ${esc(g.name)} on This Phone</a>`
    : `<form class="sh-inline-form" method="post" action="${STAY_HOME_PATH}">
        <input type="hidden" name="game" value="${esc(g.slug)}">
        <button class="sh-btn sh-btn-primary" type="submit">${esc(plan.setup.launchVerb)}: ${esc(g.name)}</button>
      </form>`;

  const secondaryAction = isOnePhone
    ? `<form class="sh-inline-form" method="post" action="${STAY_HOME_PATH}">
        <input type="hidden" name="game" value="${esc(g.slug)}">
        <button class="sh-btn sh-btn-secondary" type="submit">Or Start a Live Room</button>
      </form>`
    : `<a class="sh-btn sh-btn-secondary" href="/${encodeURIComponent(g.slug)}">Open Game Page</a>`;

  return `<article class="sh-spotlight" aria-labelledby="shSpotlightTitle">
    <div class="sh-spotlight-top">
      <span class="sh-pill sh-pill-free">${esc(g.fitBadge)}</span>
      <span class="sh-spotlight-meta">${esc(g.genreLabel)} &middot; ${g.minPlayers}&ndash;${g.maxPlayers} players &middot; ${esc(g.duration)}</span>
    </div>
    <h2 id="shSpotlightTitle" class="sh-spotlight-title">Best opener right now: ${esc(g.name)}</h2>
    <p class="sh-spotlight-why">${esc(g.whyItLands)}</p>
    <div class="sh-spotlight-actions">
      ${primaryAction}
      ${secondaryAction}
      <a class="sh-btn sh-btn-ghost" href="/${encodeURIComponent(g.slug)}/rules">60-Second Rules</a>
    </div>
  </article>`;
}

function renderRoster(plan) {
  const isOnePhone = plan.state.setup === 'one-phone';
  return plan.rosterGames
    .map(
      (g) => `<article class="sh-game-row">
      <div class="sh-game-row-head">
        <span class="sh-row-genre">${esc(g.genreLabel)}</span>
        <span class="sh-row-caps">${g.minPlayers}&ndash;${g.maxPlayers} players &middot; ${esc(g.duration)}</span>
      </div>
      <h3><a href="/${encodeURIComponent(g.slug)}">${esc(g.name)}</a></h3>
      <p>${esc(g.whyItLands)}</p>
      <div class="sh-game-row-foot">
        <span class="sh-row-badge">${esc(g.fitBadge)}</span>
        <div class="sh-row-links">
          ${
            isOnePhone
              ? `<a class="sh-row-launch" href="/${encodeURIComponent(g.slug)}">Play free</a>`
              : `<form class="sh-inline-form" method="post" action="${STAY_HOME_PATH}">
                  <input type="hidden" name="game" value="${esc(g.slug)}">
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

function renderProgram(plan) {
  return plan.threeRoundProgram
    .map(
      (slot) => `<li class="sh-round-item" data-round-step="${slot.step}">
      <div class="sh-round-num" aria-hidden="true">${slot.step}</div>
      <div class="sh-round-body">
        <div class="sh-round-meta">
          <span class="sh-round-phase">${esc(slot.phase)}</span>
          <span class="sh-round-cost">${esc(slot.costTag)}</span>
          <span class="sh-round-time">${esc(slot.timing)}</span>
        </div>
        <h3><a href="/${encodeURIComponent(slot.game.slug)}">${esc(slot.game.name)}</a> <span>(${slot.game.minPlayers}&ndash;${slot.game.maxPlayers} players)</span></h3>
        <p>${esc(slot.hostNote)}</p>
      </div>
    </li>`
    )
    .join('\n');
}

function renderDualPreview(joke, setupId) {
  const screenLabel = setupId === 'zoom' ? 'Zoom Shared Tab · Round 2 Custom Deck' : 'Living-Room Screen · Round 2 Custom Deck';
  return `<div class="sh-preview-stage" aria-label="Shared screen preview">
      <div class="sh-preview-bar">
        <span>${esc(screenLabel)}</span>
        <span class="sh-preview-code">ROOM K7NP</span>
      </div>
      <p class="sh-preview-prompt" data-sh-tv-joke="1">Case #04 on the docket: &ldquo;${esc(joke)}&rdquo; is officially on trial.</p>
      <div class="sh-preview-foot">Synced live to every phone &middot; Office-Safe PG Lock ready</div>
    </div>
    <div class="sh-preview-phone" aria-label="Guest phone vote preview">
      <div class="sh-preview-bar">
        <span>Guest Phone</span>
        <span>Browser only</span>
      </div>
      <p class="sh-preview-q" data-sh-phone-joke="1">Who owes snacks over &ldquo;${esc(joke)}&rdquo;?</p>
      <div class="sh-preview-pills">
        <span class="sh-vote-pill">Guilty — host picks next round</span>
        <span class="sh-vote-pill is-alt">Innocent — blame 2027 prices</span>
      </div>
    </div>`;
}

function initStayHomePicker() {
  const form = document.getElementById('shPickerForm');
  const catalog = readCatalog();
  if (!form || !catalog.length) return;

  const crowdWrap = document.getElementById('shCrowdWrap');
  const matchCount = document.getElementById('shMatchCount');
  const ledgerGroup = document.getElementById('shLedgerGroup');
  const ledgerOut = document.getElementById('shLedgerOut');
  const ledgerOutNote = document.getElementById('shLedgerOutNote');
  const noticeEl = document.getElementById('shCapacityNotice');
  const spotlightWrap = document.getElementById('shSpotlightWrap');
  const rosterLabel = document.getElementById('shRosterLabel');
  const rosterGrid = document.getElementById('shRosterGrid');
  const programList = document.getElementById('shProgramList');
  const bridgePitch = document.getElementById('shBridgePitch');
  const continueFreeLink = document.getElementById('shContinueFreeLink');
  const jokeInput = document.getElementById('shJokeInput');
  const dualPreview = document.getElementById('shDualPreview');
  const copyBtn = document.getElementById('shCopyInviteBtn');
  const copyStatus = document.getElementById('shCopyStatus');

  let currentPlan = null;

  function readInput() {
    const groupRadio = form.querySelector('input[name="group"]:checked');
    const setupRadio = form.querySelector('input[name="setup"]:checked');
    const crowdRadio = form.querySelector('input[name="crowd"]:checked');
    return {
      group: groupRadio ? groupRadio.value : '5-8',
      setup: setupRadio ? setupRadio.value : 'living-room',
      crowd: crowdRadio ? crowdRadio.value : '9-12',
      joke: jokeInput ? jokeInput.value : '',
    };
  }

  function syncActiveStyles(state) {
    form.querySelectorAll('input[name="group"]').forEach((input) => {
      input.closest('label')?.classList.toggle('is-active', input.value === state.group);
    });
    form.querySelectorAll('input[name="setup"]').forEach((input) => {
      input.closest('label')?.classList.toggle('is-active', input.value === state.setup);
    });
    form.querySelectorAll('input[name="crowd"]').forEach((input) => {
      input.closest('label')?.classList.toggle('is-active', input.value === state.crowd);
    });
    if (crowdWrap) crowdWrap.hidden = state.group !== '9-plus';
  }

  function syncUrl(state) {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('group', state.group);
      url.searchParams.set('setup', state.setup);
      if (state.group === '9-plus') url.searchParams.set('crowd', state.crowd);
      else url.searchParams.delete('crowd');
      url.searchParams.delete('joke');
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch {
      // Ignore history errors in restricted sandboxes.
    }
  }

  function update(pushUrl) {
    const plan = buildStayHomePlan(readInput(), catalog);
    currentPlan = plan;
    syncActiveStyles(plan.state);

    if (matchCount) matchCount.textContent = `${plan.totalMatchingCount} free games fit this setup`;
    if (ledgerGroup) ledgerGroup.textContent = plan.ledger.groupLabel;
    if (ledgerOut) ledgerOut.textContent = plan.ledger.goingOutLabel;
    if (ledgerOutNote) ledgerOutNote.textContent = plan.ledger.goingOutNote;

    if (noticeEl) {
      noticeEl.className = `sh-notice sh-notice-${plan.capacityNotice.tone}`;
      noticeEl.innerHTML = `<strong>${esc(plan.capacityNotice.headline)}</strong><p>${esc(plan.capacityNotice.detail)}</p>`;
    }
    if (spotlightWrap) spotlightWrap.innerHTML = renderFeatured(plan);
    if (rosterLabel) rosterLabel.textContent = `${plan.ledger.groupLabel} · ${plan.setup.shortLabel}`;
    if (rosterGrid) rosterGrid.innerHTML = renderRoster(plan);
    if (programList) programList.innerHTML = renderProgram(plan);
    if (bridgePitch) bridgePitch.textContent = plan.intermissionPitch;

    const round2Game = plan.threeRoundProgram[1]?.game || plan.featuredGame;
    if (continueFreeLink && round2Game) {
      continueFreeLink.href = `/${encodeURIComponent(round2Game.slug)}`;
      continueFreeLink.textContent = `Continue Round 2 Free (${round2Game.name})`;
    }
    if (dualPreview) {
      dualPreview.innerHTML = renderDualPreview(plan.state.joke, plan.state.setup);
    }
    if (pushUrl) syncUrl(plan.state);
  }

  form.addEventListener('change', () => update(true));
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    update(true);
  });

  if (jokeInput && dualPreview) {
    jokeInput.addEventListener('input', () => {
      const safeJoke = sanitizePreviewJoke(jokeInput.value);
      const setup = currentPlan?.state.setup || 'living-room';
      dualPreview.innerHTML = renderDualPreview(safeJoke, setup);
    });
  }

  document.querySelectorAll('[data-sh-joke]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const value = btn.getAttribute('data-sh-joke') || '';
      if (jokeInput) jokeInput.value = value;
      const safeJoke = sanitizePreviewJoke(value);
      const setup = currentPlan?.state.setup || 'living-room';
      if (dualPreview) dualPreview.innerHTML = renderDualPreview(safeJoke, setup);
    });
  });

  if (copyBtn && copyStatus) {
    copyBtn.addEventListener('click', async () => {
      const text = currentPlan?.inviteCopy || buildStayHomePlan(readInput(), catalog).inviteCopy;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
          const area = document.createElement('textarea');
          area.value = text;
          area.style.position = 'fixed';
          area.style.opacity = '0';
          document.body.appendChild(area);
          area.select();
          document.execCommand('copy');
          area.remove();
        }
        copyStatus.textContent = 'Invite copied — paste into group chat or Zoom!';
      } catch {
        copyStatus.textContent = 'Could not access clipboard — share this page URL directly.';
      }
    });
  }

  update(false);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initStayHomePicker);
} else {
  initStayHomePicker();
}
