import {
  FREE_ROOM_CAP,
  MAX_PLAYERS,
  MIN_PLAYERS,
  buildRoomPlan,
  clampPlannerInput,
} from './room-planner-engine.js';

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function statusBadge(status) {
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

function renderSeatBlocks(rooms, labelPrefix) {
  if (!rooms || !rooms.length) return '';
  return `<div class="rp-seats" aria-label="Anonymous room seat allocation">${rooms
    .map(
      (seats, idx) =>
        `<div class="rp-seat-chip"><span class="rp-seat-label">${esc(labelPrefix)} ${idx + 1}</span><strong>${seats} seats</strong></div>`
    )
    .join('')}</div>`;
}

function renderVerdict(plan) {
  const ev = plan.selectedEvaluation;
  if (!ev) {
    return `<div class="rp-verdict rp-tone-warn"><h2>No matching games available</h2><p>Adjust your setup or headcount to see valid options.</p></div>`;
  }
  const badge = statusBadge(ev.status);
  const g = ev.game;
  const unitLabel = plan.input.device === 'one_phone' ? 'Circle' : 'Room';
  const showWarningBanner =
    ev.status === 'split_game_cap' ||
    ev.status === 'one_phone_split' ||
    ev.status === 'mode_mismatch' ||
    ev.status === 'too_few_players';

  let comparisonHtml = '';
  if (ev.passHelps && ev.freePlan && ev.passPlan) {
    comparisonHtml = `<div class="rp-compare-grid">
      <section class="rp-option-card rp-option-free" aria-label="Free split-room option">
        <div class="rp-option-head"><span class="rp-pill rp-pill-free">$0 Free</span><span class="rp-option-cap">Up to ${FREE_ROOM_CAP}/room</span></div>
        <h3>${ev.freePlan.roomCount} free ${ev.freePlan.roomCount === 1 ? 'room' : 'rooms'} (${esc(ev.freePlan.splitLabel)})</h3>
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
  } else if (ev.freePlan && ev.freePlan.feasible) {
    comparisonHtml = renderSeatBlocks(ev.freePlan.rooms, unitLabel);
  }

  const warningHtml = showWarningBanner
    ? `<div class="rp-honest-note" role="note"><strong>Honest capacity check:</strong> ${esc(ev.honestPassNote)}</div>`
    : `<p class="rp-muted-note">${esc(ev.honestPassNote)}</p>`;

  const alternativesHtml =
    plan.alternativeUpgrades.length > 0
      ? `<div class="rp-alts"><h3>Games that fit all ${plan.input.players} players in one ${plan.input.device === 'one_phone' ? 'circle' : 'room'}</h3><div class="rp-chip-row">${plan.alternativeUpgrades
          .map(
            (alt) =>
              `<button type="button" class="rp-alt-chip" data-select-game="${esc(alt.game.slug)}">${esc(alt.game.name)} <span>(${alt.game.minPlayers}–${alt.game.maxPlayers}${alt.passHelps ? ' · Pass' : ' · Free'})</span></button>`
          )
          .join('')}</div></div>`
      : '';

  return `<div class="rp-verdict rp-tone-${badge.tone}">
    <div class="rp-verdict-top">
      <span class="rp-badge rp-badge-${badge.tone}">${esc(badge.label)}</span>
      <span class="rp-game-meta">${esc(g.name)} · ${g.minPlayers}–${g.maxPlayers} players · ${esc(g.duration)}</span>
    </div>
    <h2 id="verdictHeading">${esc(ev.verdictHeadline)}</h2>
    <p class="rp-verdict-detail">${esc(ev.verdictDetail)}</p>
    <p class="rp-formula"><code>${esc(ev.formulaText)}</code></p>
    ${comparisonHtml}
    ${warningHtml}
    <div class="rp-actions">
      <a class="rp-btn rp-btn-primary" href="/${encodeURIComponent(g.slug)}">Open ${esc(g.name)} &rarr;</a>
      <a class="rp-btn rp-btn-secondary" href="/${encodeURIComponent(g.slug)}/rules">Read rules</a>
      <form class="rp-inline-form" action="/game-night-room-planner/" method="post">
        <button class="rp-btn rp-btn-secondary" type="submit">Start a free live room</button>
      </form>
      <button class="rp-btn rp-btn-ghost" type="button" id="copyPlanBtn">Copy room plan</button>
      <span class="rp-copy-status" id="copyStatus" role="status" aria-live="polite"></span>
    </div>
    <p class="rp-pack-cta">Need custom prompts for this group? <a href="/#clAiPartyPackStudio">Build an AI Custom Party Pack &rarr;</a></p>
    ${alternativesHtml}
  </div>`;
}

function renderGameCard(ev, kind) {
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
      <span class="rp-pill rp-pill-${kind}">${esc(tag)}</span>
      <span class="rp-game-card-meta">${g.minPlayers}–${g.maxPlayers} players · ${esc(g.duration)}</span>
    </div>
    <h3><a href="/${encodeURIComponent(g.slug)}">${esc(g.name)}</a></h3>
    <p>${esc(g.tagline || `Browser party game for ${g.minPlayers}–${g.maxPlayers} players.`)}</p>
    <div class="rp-game-card-links">
      <a href="/${encodeURIComponent(g.slug)}/rules">Rules</a>
      <button type="button" class="rp-link-btn" data-select-game="${esc(g.slug)}">Check split</button>
    </div>
  </article>`;
}

function renderRecommendations(plan) {
  const sections = [];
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

function initPlanner() {
  const catalogEl = document.getElementById('room-planner-catalog');
  const form = document.getElementById('plannerForm');
  const playersRange = document.getElementById('playersRange');
  const playersNumber = document.getElementById('playersNumber');
  const styleSelect = document.getElementById('styleSelect');
  const gameSelect = document.getElementById('gameSelect');
  const output = document.getElementById('plan-output');
  const recsBody = document.getElementById('recommendationsBody');

  if (!catalogEl || !form || !playersRange || !playersNumber || !styleSelect || !gameSelect || !output || !recsBody) {
    return;
  }

  let catalog = [];
  try {
    catalog = JSON.parse(catalogEl.textContent || '[]');
  } catch {
    return;
  }
  if (!Array.isArray(catalog) || catalog.length === 0) return;

  let currentPlan = null;

  function readInput() {
    const checkedDevice = form.querySelector('input[name="device"]:checked');
    return clampPlannerInput(
      {
        players: playersNumber.value,
        device: checkedDevice ? checkedDevice.value : 'phones_screen',
        style: styleSelect.value,
        gameSlug: gameSelect.value,
      },
      catalog
    );
  }

  function syncControls(input) {
    playersRange.value = String(input.players);
    playersNumber.value = String(input.players);
    styleSelect.value = input.style;
    gameSelect.value = input.gameSlug;
    form.querySelectorAll('input[name="device"]').forEach((radio) => {
      const isSelected = radio.value === input.device;
      radio.checked = isSelected;
      const pill = radio.closest('.rp-device-pill');
      if (pill) pill.classList.toggle('is-selected', isSelected);
    });
  }

  function syncUrl(input) {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('players', String(input.players));
      url.searchParams.set('device', input.device);
      if (input.style && input.style !== 'all') url.searchParams.set('style', input.style);
      else url.searchParams.delete('style');
      if (input.gameSlug) url.searchParams.set('game', input.gameSlug);
      else url.searchParams.delete('game');
      url.hash = '';
      window.history.replaceState(null, '', url.pathname + url.search);
    } catch {
      // Ignore environments where replaceState is restricted.
    }
  }

  async function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  }

  function bindCopyButton() {
    const btn = document.getElementById('copyPlanBtn');
    const status = document.getElementById('copyStatus');
    if (!btn || !status) return;
    btn.addEventListener('click', async () => {
      if (!currentPlan || !currentPlan.plainTextSummary) return;
      try {
        await copyText(currentPlan.plainTextSummary);
        status.textContent = 'Copied!';
        window.setTimeout(() => {
          if (status.textContent === 'Copied!') status.textContent = '';
        }, 2500);
      } catch {
        status.textContent = 'Could not copy automatically.';
      }
    });
  }

  function update(overrideInput, shouldSyncUrl = true) {
    const raw = overrideInput || readInput();
    const clamped = clampPlannerInput(raw, catalog);
    syncControls(clamped);
    currentPlan = buildRoomPlan(clamped, catalog);
    output.innerHTML = renderVerdict(currentPlan);
    recsBody.innerHTML = renderRecommendations(currentPlan);
    bindCopyButton();
    if (shouldSyncUrl) syncUrl(clamped);
  }

  playersRange.addEventListener('input', () => {
    playersNumber.value = playersRange.value;
    update();
  });

  playersNumber.addEventListener('input', () => {
    const v = Number(playersNumber.value);
    if (Number.isFinite(v) && v >= MIN_PLAYERS && v <= MAX_PLAYERS) {
      playersRange.value = String(Math.round(v));
      update();
    }
  });

  playersNumber.addEventListener('change', () => {
    update();
  });

  form.querySelectorAll('input[name="device"]').forEach((radio) => {
    radio.addEventListener('change', () => update());
  });

  styleSelect.addEventListener('change', () => update());
  gameSelect.addEventListener('change', () => update());

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    update();
    output.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    const presetBtn = target.closest('[data-preset-players]');
    if (presetBtn) {
      update({
        players: Number(presetBtn.getAttribute('data-preset-players')),
        device: presetBtn.getAttribute('data-preset-device') || 'phones_screen',
        style: presetBtn.getAttribute('data-preset-style') || 'all',
        gameSlug: presetBtn.getAttribute('data-preset-game') || '',
      });
      return;
    }

    const selectBtn = target.closest('[data-select-game]');
    if (selectBtn) {
      const slug = selectBtn.getAttribute('data-select-game') || '';
      const current = readInput();
      update({ ...current, gameSlug: slug });
      output.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });

  // Initialize state from current SSR DOM without overwriting clean canonical URL on first load.
  currentPlan = buildRoomPlan(readInput(), catalog);
  bindCopyButton();
}

initPlanner();
