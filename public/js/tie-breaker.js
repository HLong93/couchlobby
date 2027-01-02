import {
  CATEGORY_LABELS,
  buildShareText,
  drawNextChallenge,
  filterChallenges,
  normalizeTieBreakerQuery,
  validateEmailAddress,
} from './tie-breaker-engine.js';

const HOST_URL_RE = /^https:\/\/couchlobby\.com\/\?host=([A-HJ-NP-Z2-9]{4})$/;
const BANNED_ROOM_CODES = new Set([
  'FUCK', 'SHIT', 'CUNT', 'DICK', 'COCK', 'PISS', 'DAMN', 'HELL',
  'SLUT', 'WHOR', 'NAZI', 'RAPE', 'PORN', 'TWAT', 'BICH', 'JIZZ',
  'POOP', 'CRAP', 'SUCK', 'KILL', 'DEAD', 'DOOM', 'SEXY', 'ANUS',
  'ARSE', 'BOOB', 'FART', 'TURD', 'WANK', 'KYSX', 'FAGS', 'NIGG',
]);

function getValidHostUrl(raw) {
  if (typeof raw !== 'string') return '';
  const match = HOST_URL_RE.exec(raw);
  if (!match || BANNED_ROOM_CODES.has(match[1])) return '';
  return raw;
}

function formatClock(totalSeconds) {
  const safe = Math.max(0, Math.ceil(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function isNativeEmailValid(input) {
  if (!input) return true;
  if (input.validity) {
    if (
      input.validity.valid === false ||
      input.validity.typeMismatch ||
      input.validity.valueMissing ||
      input.validity.badInput
    ) {
      return false;
    }
  }
  if (typeof input.checkValidity === 'function' && !input.checkValidity()) {
    return false;
  }
  return true;
}

function readEmbeddedData() {
  const node = document.getElementById('tie-breaker-data');
  if (!node || !node.textContent) return null;
  try {
    return JSON.parse(node.textContent);
  } catch {
    return null;
  }
}

function syncUrlQuery(state) {
  try {
    const url = new URL(window.location.href);
    url.searchParams.set('players', String(state.players));
    if (state.vibe && state.vibe !== 'all') url.searchParams.set('vibe', state.vibe);
    else url.searchParams.delete('vibe');
    if (state.category && state.category !== 'all') url.searchParams.set('cat', state.category);
    else url.searchParams.delete('cat');
    url.searchParams.delete('category');
    url.searchParams.delete('challenge');
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
  } catch {
    // Ignore history API restrictions.
  }
}

function initTieBreakerPage() {
  const data = readEmbeddedData();
  const challenges = Array.isArray(data?.challenges) ? data.challenges : [];
  if (!challenges.length) return;

  const urlParams = new URLSearchParams(window.location.search);
  const initial = normalizeTieBreakerQuery({
    players: urlParams.get('players') ?? data?.initialState?.players ?? 8,
    vibe: urlParams.get('vibe') ?? data?.initialState?.vibe ?? 'all',
    category: urlParams.get('cat') ?? urlParams.get('category') ?? data?.initialState?.category ?? 'all',
    challengeId: urlParams.get('challenge') ?? data?.initialState?.activeId ?? '',
  });

  const form = document.getElementById('tbControlsForm');
  const rangeEl = document.getElementById('tbPlayersRange');
  const numEl = document.getElementById('tbPlayersNumber');
  const catEl = document.getElementById('tbCategorySelect');
  const presetBtns = [...document.querySelectorAll('[data-preset-players]')];
  const vibeInputs = [...document.querySelectorAll('input[name="vibe"]')];

  const badgeCatEl = document.getElementById('tbChallengeCategory');
  const badgeFitEl = document.getElementById('tbChallengeFit');
  const poolMetaEl = document.getElementById('tbPoolCount');
  const titleEl = document.getElementById('tbChallengeTitle');
  const promptEl = document.getElementById('tbChallengePrompt');
  const setupEl = document.getElementById('tbChallengeSetup');
  const winEl = document.getElementById('tbChallengeWin');
  const launchLinkEl = document.getElementById('tbLaunchGameLink');
  const drawBtn = document.getElementById('tbDrawBtn');
  const copyBtn = document.getElementById('tbCopyBtn');
  const noticeEl = document.getElementById('tbStageNotice');
  const manualWrapEl = document.getElementById('tbManualCopyWrap');
  const manualInputEl = document.getElementById('tbManualCopyInput');

  const clockEl = document.getElementById('tbClock');
  const timerModeEl = document.getElementById('tbTimerMode');
  const timerStartBtn = document.getElementById('tbTimerStartBtn');
  const timer30Btn = document.getElementById('tbTimer30Btn');
  const timerResetBtn = document.getElementById('tbTimerResetBtn');
  const timerStatusEl = document.getElementById('tbTimerStatus');

  const nameAEl = document.getElementById('tbNameA');
  const nameBEl = document.getElementById('tbNameB');
  const scoreAEl = document.getElementById('tbScoreA');
  const scoreBEl = document.getElementById('tbScoreB');
  const tallyResetBtn = document.getElementById('tbTallyResetBtn');
  const tallyStatusEl = document.getElementById('tbTallyStatus');
  const scoreBtns = [...document.querySelectorAll('[data-score-side]')];

  let state = {
    players: initial.players,
    vibe: initial.vibe,
    category: initial.category,
  };
  let seenIds = initial.challengeId ? [initial.challengeId] : [];
  let activeChallenge =
    challenges.find((item) => item.id === initial.challengeId) || filterChallenges(state).pool[0];

  // Timer state (monotonic clock)
  let baseDurationSec = activeChallenge ? activeChallenge.durationSec : 60;
  let remainingMs = baseDurationSec * 1000;
  let timerEndAt = 0;
  let timerHandle = 0;
  let timerRunning = false;

  // Score state
  let scoreA = 0;
  let scoreB = 0;

  function renderTimer() {
    if (clockEl) clockEl.textContent = formatClock(remainingMs / 1000);
    if (timerModeEl) timerModeEl.textContent = `${baseDurationSec}s round`;
    if (timerStartBtn) {
      if (timerRunning) timerStartBtn.textContent = 'Pause Timer';
      else if (remainingMs < baseDurationSec * 1000 && remainingMs > 0) timerStartBtn.textContent = 'Resume Timer';
      else timerStartBtn.textContent = `Start ${baseDurationSec}s Timer`;
    }
  }

  function stopTimerLoop() {
    if (timerHandle) {
      window.clearInterval(timerHandle);
      timerHandle = 0;
    }
    timerRunning = false;
  }

  function resetTimer(seconds) {
    stopTimerLoop();
    baseDurationSec = seconds;
    remainingMs = seconds * 1000;
    if (timerStatusEl) timerStatusEl.textContent = '';
    renderTimer();
  }

  function tickTimer() {
    if (!timerRunning) return;
    remainingMs = Math.max(0, timerEndAt - Date.now());
    renderTimer();
    if (remainingMs <= 0) {
      stopTimerLoop();
      if (timerStatusEl) timerStatusEl.textContent = 'Time’s up! Stop talking and cast the tie-break vote.';
      renderTimer();
    }
  }

  function toggleTimer() {
    if (timerRunning) {
      remainingMs = Math.max(0, timerEndAt - Date.now());
      stopTimerLoop();
      if (timerStatusEl) timerStatusEl.textContent = 'Timer paused.';
      renderTimer();
      return;
    }
    if (remainingMs <= 0) remainingMs = baseDurationSec * 1000;
    timerRunning = true;
    timerEndAt = Date.now() + remainingMs;
    if (timerStatusEl) timerStatusEl.textContent = 'Clock running…';
    timerHandle = window.setInterval(tickTimer, 150);
    renderTimer();
  }

  function renderChallenge(challenge, poolInfo) {
    if (!challenge) return;
    activeChallenge = challenge;
    if (badgeCatEl) badgeCatEl.textContent = CATEGORY_LABELS[challenge.category] || '60s Duel';
    if (badgeFitEl) badgeFitEl.textContent = `${challenge.minPlayers}–${challenge.maxPlayers} players`;
    if (poolMetaEl) {
      poolMetaEl.textContent = `${poolInfo.pool.length} matching duels${poolInfo.exactMatch ? '' : ' (broadened)'}`;
    }
    if (titleEl) titleEl.textContent = challenge.title;
    if (promptEl) promptEl.textContent = challenge.prompt;
    if (setupEl) setupEl.textContent = challenge.setup;
    if (winEl) winEl.textContent = challenge.tieWinRule;
    if (launchLinkEl) {
      launchLinkEl.href = challenge.gameHref;
      launchLinkEl.textContent = `Play ${challenge.gameName} Free \u2192`;
    }
    if (manualWrapEl) manualWrapEl.hidden = true;
    resetTimer(challenge.durationSec || 60);
  }

  function syncControlsUi() {
    if (rangeEl) rangeEl.value = String(state.players);
    if (numEl) numEl.value = String(state.players);
    if (catEl) catEl.value = state.category;
    for (const btn of presetBtns) {
      const p = Number(btn.getAttribute('data-preset-players'));
      btn.classList.toggle('is-active', p === state.players);
    }
    for (const radio of vibeInputs) {
      const checked = radio.value === state.vibe;
      radio.checked = checked;
      radio.closest('.tb-vibe-pill')?.classList.toggle('is-selected', checked);
    }
  }

  function applyFilters(shouldDraw) {
    state = normalizeTieBreakerQuery(state);
    syncControlsUi();
    syncUrlQuery(state);
    const poolInfo = filterChallenges(state);
    if (shouldDraw || !poolInfo.pool.some((item) => item.id === activeChallenge?.id)) {
      const drawn = drawNextChallenge(poolInfo.pool, shouldDraw ? seenIds : []);
      seenIds = drawn.nextSeenIds;
      renderChallenge(drawn.challenge, poolInfo);
      if (shouldDraw && noticeEl) {
        noticeEl.textContent = drawn.cycled
          ? 'Fresh shuffle ready—all matching duels rotated.'
          : 'New duel drawn. Hit Start Timer when everyone is ready.';
      }
    } else if (poolMetaEl) {
      poolMetaEl.textContent = `${poolInfo.pool.length} matching duels${poolInfo.exactMatch ? '' : ' (broadened)'}`;
    }
  }

  function renderTally() {
    if (scoreAEl) scoreAEl.textContent = String(scoreA);
    if (scoreBEl) scoreBEl.textContent = String(scoreB);
    if (!tallyStatusEl) return;
    const labelA = (nameAEl?.value || 'Contender A').trim() || 'Contender A';
    const labelB = (nameBEl?.value || 'Contender B').trim() || 'Contender B';
    if (scoreA === scoreB) {
      tallyStatusEl.textContent = scoreA === 0 ? 'First clean point breaks the tie.' : `Still tied ${scoreA}–${scoreB}! Run a 30s sudden-death round.`;
    } else if (scoreA > scoreB) {
      tallyStatusEl.textContent = `${labelA} leads ${scoreA}–${scoreB}!`;
    } else {
      tallyStatusEl.textContent = `${labelB} leads ${scoreB}–${scoreA}!`;
    }
  }

  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      state.players = numEl ? Number(numEl.value) : state.players;
      state.category = catEl ? catEl.value : state.category;
      applyFilters(true);
    });
  }

  if (rangeEl) {
    rangeEl.addEventListener('input', () => {
      state.players = Number(rangeEl.value);
      applyFilters(false);
    });
  }

  if (numEl) {
    numEl.addEventListener('change', () => {
      state.players = Number(numEl.value);
      applyFilters(false);
    });
  }

  for (const btn of presetBtns) {
    btn.addEventListener('click', () => {
      state.players = Number(btn.getAttribute('data-preset-players'));
      applyFilters(true);
    });
  }

  for (const radio of vibeInputs) {
    radio.addEventListener('change', () => {
      if (!radio.checked) return;
      state.vibe = radio.value;
      applyFilters(true);
    });
  }

  if (catEl) {
    catEl.addEventListener('change', () => {
      state.category = catEl.value;
      applyFilters(true);
    });
  }

  if (drawBtn) {
    drawBtn.addEventListener('click', () => {
      applyFilters(true);
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const text = buildShareText(activeChallenge, state.players);
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        if (noticeEl) noticeEl.textContent = 'Prompt copied! Paste it straight into Zoom, Slack, or group chat.';
        if (manualWrapEl) manualWrapEl.hidden = true;
      } catch {
        if (manualWrapEl && manualInputEl) {
          manualWrapEl.hidden = false;
          manualInputEl.value = text;
          manualInputEl.focus();
          manualInputEl.select();
        }
        if (noticeEl) noticeEl.textContent = 'Select and copy the prompt box below.';
      }
    });
  }

  if (timerStartBtn) timerStartBtn.addEventListener('click', toggleTimer);
  if (timer30Btn) {
    timer30Btn.addEventListener('click', () => {
      resetTimer(30);
      toggleTimer();
    });
  }
  if (timerResetBtn) {
    timerResetBtn.addEventListener('click', () => resetTimer(activeChallenge?.durationSec || 60));
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && timerRunning) {
      remainingMs = Math.max(0, timerEndAt - Date.now());
      stopTimerLoop();
      if (timerStatusEl) timerStatusEl.textContent = 'Timer paused while tab was hidden.';
      renderTimer();
    }
  });

  for (const btn of scoreBtns) {
    btn.addEventListener('click', () => {
      const side = btn.getAttribute('data-score-side');
      const delta = Number(btn.getAttribute('data-score-delta')) || 0;
      if (side === 'a') scoreA = Math.max(0, Math.min(99, scoreA + delta));
      else scoreB = Math.max(0, Math.min(99, scoreB + delta));
      renderTally();
    });
  }

  if (tallyResetBtn) {
    tallyResetBtn.addEventListener('click', () => {
      scoreA = 0;
      scoreB = 0;
      renderTally();
    });
  }

  if (nameAEl) nameAEl.addEventListener('input', renderTally);
  if (nameBEl) nameBEl.addEventListener('input', renderTally);

  syncControlsUi();
  renderTimer();
  renderTally();
  initEmailForm(() => state);
}

function setEmailStatus(el, text, kind, hostUrl) {
  if (!el) return;
  el.textContent = '';
  el.className = 'tb-email-status' + (kind ? ` is-${kind}` : '');
  if (text) el.appendChild(document.createTextNode(text));
  const validHostUrl = getValidHostUrl(hostUrl);
  if (!validHostUrl) return;

  const actions = document.createElement('span');
  actions.className = 'tb-email-status-actions';

  const link = document.createElement('a');
  link.href = validHostUrl;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.className = 'tb-email-room-link';
  link.textContent = 'Open your free host room';
  actions.appendChild(link);

  const copy = document.createElement('button');
  copy.type = 'button';
  copy.className = 'tb-btn tb-btn-ghost tb-btn-sm';
  copy.textContent = 'Copy room link';
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(validHostUrl);
      copy.textContent = 'Copied!';
    } catch {
      copy.textContent = validHostUrl;
    }
  });
  actions.appendChild(copy);
  el.appendChild(actions);
}

function initEmailForm(getState) {
  const form = document.getElementById('clTieEmailForm');
  if (!form || form.dataset.emailBound === '1') return;
  form.dataset.emailBound = '1';

  const emailInput = document.getElementById('clTieEmailInput');
  const hpInput = document.getElementById('clTieEmailWebsite');
  const optIn = document.getElementById('clTieEmailOptIn');
  const submitBtn = document.getElementById('clTieEmailSubmit');
  const statusEl = document.getElementById('clTieEmailStatus');
  const defaultLabel = submitBtn ? submitBtn.textContent : 'Email Me the 10-Round Cheat Sheet';
  let inFlight = false;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (inFlight) return;
    const email = emailInput ? String(emailInput.value || '').trim() : '';
    const website = hpInput ? String(hpInput.value || '') : '';

    if (!website && (!isNativeEmailValid(emailInput) || !validateEmailAddress(email))) {
      emailInput?.setAttribute('aria-invalid', 'true');
      setEmailStatus(statusEl, 'Please enter a valid email address (for example, host@example.com).', 'error');
      emailInput?.focus();
      return;
    }

    emailInput?.removeAttribute('aria-invalid');
    inFlight = true;
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.setAttribute('aria-busy', 'true');
      submitBtn.textContent = 'Sending\u2026';
    }
    setEmailStatus(statusEl, 'Preparing your 10-round cheat sheet\u2026', '');

    const current = getState();
    try {
      const response = await fetch('/api/email-report', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          email,
          website,
          source_path: '/tie-breaker-games-for-adults/',
          marketing_opt_in: Boolean(optIn?.checked),
          summary: {
            guide: 'tie-breaker-host-cheat-sheet',
            players: current.players,
            vibe: current.vibe,
            category: current.category,
          },
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok && data?.ok) {
        const msg = data.emailed
          ? 'Sent! Check your inbox for the 10-Round Adult Tie-Breaker Host Cheat Sheet.'
          : 'Saved! Your free room link is ready below.';
        setEmailStatus(statusEl, msg, 'ok', data.hostUrl);
      } else {
        setEmailStatus(
          statusEl,
          data?.error || 'Could not send right now. Please try again in a moment.',
          'error'
        );
      }
    } catch {
      setEmailStatus(statusEl, 'Network error \u2014 please check your connection and try again.', 'error');
    } finally {
      inFlight = false;
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.removeAttribute('aria-busy');
        submitBtn.textContent = defaultLabel;
      }
    }
  });

  form.setAttribute('data-email-ready', '1');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initTieBreakerPage);
} else {
  initTieBreakerPage();
}
