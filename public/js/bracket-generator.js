// CouchLobby Browser No-Login Tournament Bracket Generator Controller
import {
  applyBulkTeams,
  computeBracket,
  createBracketState,
  decodeStateFromHash,
  encodeStateToHash,
  formatBracketText,
  loadPreset,
  MAX_TEAM_NAME_LEN,
  pickWinner,
  resetResults,
  resizeBracket,
  shuffleSeeds,
  STORAGE_KEY,
  updateTeamName,
  updateTitle,
} from './bracket-engine.js';

const PENCIL_SVG =
  '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l4-1L19 8l-3-3L5 16z"/></svg>';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function slugifyFile(title) {
  return (
    String(title || 'bracket')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'tournament'
  );
}

function loadInitialState() {
  const fromHash = decodeStateFromHash(location.hash);
  if (fromHash) return fromHash;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return createBracketState(parsed);
      }
    }
  } catch {
    // Ignore storage read failures
  }
  return loadPreset('game-night-8');
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota or private mode
  }
  try {
    const nextHash = encodeStateToHash(state);
    if (location.hash !== nextHash) {
      history.replaceState(null, '', nextHash);
    }
  } catch {
    // Ignore history API restrictions
  }
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function truncateText(ctx, text, maxWidth) {
  const str = String(text ?? '');
  if (ctx.measureText(str).width <= maxWidth) return str;
  let out = str;
  while (out.length > 1 && ctx.measureText(out + '…').width > maxWidth) {
    out = out.slice(0, -1);
  }
  return out + '…';
}

function renderBracketCanvas(computed) {
  const numRounds = computed.rounds.length;
  const r1Matches = computed.rounds[0].matches.length;

  const scale = 2;
  const padX = 48;
  const headerH = 112;
  const footerH = 54;
  const colW = computed.size >= 32 ? 196 : 220;
  const colGap = computed.size >= 32 ? 32 : 42;
  const champW = 200;
  const matchH = computed.size >= 32 ? 52 : 64;
  const matchGap = computed.size >= 32 ? 14 : 20;

  const treeH = r1Matches * matchH + (r1Matches - 1) * matchGap;
  const roundHeadH = 38;
  const width = padX * 2 + numRounds * colW + numRounds * colGap + champW;
  const height = headerH + roundHeadH + treeH + footerH + 24;

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);

  // Emerald baize background
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#14563F');
  bgGrad.addColorStop(1, '#092B1F');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Brass border frame
  ctx.strokeStyle = 'rgba(217, 168, 78, 0.72)';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 16, 16, width - 32, height - 32, 18);
  ctx.stroke();

  // Header
  ctx.fillStyle = '#F6D37B';
  ctx.font = '700 13px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('COUCHLOBBY TOURNAMENT BRACKET', padX, 50);

  ctx.fillStyle = '#FFFDF8';
  ctx.font = '700 32px Georgia, serif';
  ctx.fillText(truncateText(ctx, computed.title, width - padX * 2 - 220), padX, 86);

  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(250, 244, 232, 0.8)';
  ctx.font = '600 14px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    `${computed.size} Teams · ${computed.completedMatches}/${computed.totalMatches} Decided`,
    width - padX,
    84
  );
  ctx.textAlign = 'left';

  const topY = headerH + roundHeadH;
  const centers = [];

  // Calculate match centers for all rounds
  for (let r = 0; r < numRounds; r++) {
    const count = computed.rounds[r].matches.length;
    const roundCenters = [];
    for (let m = 0; m < count; m++) {
      if (r === 0) {
        roundCenters.push(topY + m * (matchH + matchGap) + matchH / 2);
      } else {
        const c0 = centers[r - 1][m * 2];
        const c1 = centers[r - 1][m * 2 + 1];
        roundCenters.push((c0 + c1) / 2);
      }
    }
    centers.push(roundCenters);
  }

  // Draw orthogonal brass connectors
  ctx.strokeStyle = 'rgba(246, 211, 123, 0.72)';
  ctx.lineWidth = 2;
  for (let r = 0; r < numRounds - 1; r++) {
    const xRight = padX + r * (colW + colGap) + colW;
    const xNext = padX + (r + 1) * (colW + colGap);
    const xMid = (xRight + xNext) / 2;
    const matchCount = computed.rounds[r + 1].matches.length;
    for (let m = 0; m < matchCount; m++) {
      const yA = centers[r][m * 2];
      const yB = centers[r][m * 2 + 1];
      const yC = centers[r + 1][m];
      ctx.beginPath();
      ctx.moveTo(xRight, yA);
      ctx.lineTo(xMid, yA);
      ctx.lineTo(xMid, yB);
      ctx.lineTo(xRight, yB);
      ctx.moveTo(xMid, yC);
      ctx.lineTo(xNext, yC);
      ctx.stroke();
    }
  }

  // Connector to Champion pedestal
  const lastX = padX + (numRounds - 1) * (colW + colGap) + colW;
  const champX = padX + numRounds * (colW + colGap);
  const finalY = centers[numRounds - 1][0];
  ctx.beginPath();
  ctx.moveTo(lastX, finalY);
  ctx.lineTo(champX, finalY);
  ctx.stroke();

  // Draw round headings and match cards
  for (let r = 0; r < numRounds; r++) {
    const round = computed.rounds[r];
    const x = padX + r * (colW + colGap);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#F6D37B';
    ctx.font = '700 14px Georgia, serif';
    ctx.fillText(round.label, x + colW / 2, headerH + 20);
    ctx.textAlign = 'left';

    for (let m = 0; m < round.matches.length; m++) {
      const match = round.matches[m];
      const y = centers[r][m] - matchH / 2;
      const halfH = matchH / 2;

      drawRoundedRect(ctx, x, y, colW, matchH, 8);
      ctx.fillStyle = '#FFFDF9';
      ctx.fill();
      ctx.strokeStyle = '#D9A84E';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Divider
      ctx.beginPath();
      ctx.moveTo(x, y + halfH);
      ctx.lineTo(x + colW, y + halfH);
      ctx.strokeStyle = 'rgba(24, 19, 31, 0.14)';
      ctx.lineWidth = 1;
      ctx.stroke();

      for (let s = 0; s < 2; s++) {
        const entrant = match.slots[s];
        const sy = y + s * halfH;
        const isWinner = match.winnerSlot === s;
        if (isWinner) {
          ctx.save();
          drawRoundedRect(ctx, x + 1, sy + 1, colW - 2, halfH - 2, 6);
          ctx.fillStyle = 'rgba(217, 168, 78, 0.24)';
          ctx.fill();
          ctx.restore();
        }
        const badgeX = x + 8;
        const badgeY = sy + (halfH - 18) / 2;
        drawRoundedRect(ctx, badgeX, badgeY, 24, 18, 4);
        ctx.fillStyle = isWinner ? '#9E2119' : '#ECE4D6';
        ctx.fill();

        ctx.textAlign = 'center';
        ctx.fillStyle = isWinner ? '#FFFDF8' : '#3D3342';
        ctx.font = '800 10px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.fillText(entrant ? String(entrant.seed) : '—', badgeX + 12, badgeY + 12.5);

        ctx.textAlign = 'left';
        ctx.fillStyle = entrant ? (match.winnerSlot !== null && !isWinner ? '#7D7384' : '#18131F') : '#8C8393';
        ctx.font = `${isWinner ? '800' : '600'} ${computed.size >= 32 ? '11.5' : '12.5'}px "Plus Jakarta Sans", system-ui, sans-serif`;
        ctx.fillText(truncateText(ctx, entrant ? entrant.name : 'TBD', colW - 46), x + 38, sy + halfH / 2 + 4.5);
      }
    }
  }

  // Champion pedestal
  ctx.textAlign = 'center';
  ctx.fillStyle = '#F6D37B';
  ctx.font = '700 14px Georgia, serif';
  ctx.fillText('Champion', champX + champW / 2, headerH + 20);

  const cBoxH = 92;
  const cBoxY = finalY - cBoxH / 2;
  drawRoundedRect(ctx, champX, cBoxY, champW, cBoxH, 12);
  ctx.fillStyle = computed.champion ? '#FFFDF8' : 'rgba(255, 253, 248, 0.12)';
  ctx.fill();
  ctx.strokeStyle = '#F6D37B';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = computed.champion ? '#B8862B' : '#F6D37B';
  ctx.font = '800 11px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(computed.champion ? 'WINNER' : 'UNDECIDED', champX + champW / 2, cBoxY + 30);

  ctx.fillStyle = computed.champion ? '#18131F' : '#FAF4E8';
  ctx.font = '700 18px Georgia, serif';
  ctx.fillText(
    truncateText(ctx, computed.champion ? computed.champion.name : 'TBD', champW - 24),
    champX + champW / 2,
    cBoxY + 60
  );

  // Footer watermark
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(250, 244, 232, 0.72)';
  ctx.font = '600 12px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('couchlobby.com/bracket-generator/', width - padX, height - 28);

  return canvas;
}

function renderPngBlob(computed) {
  const canvas = renderBracketCanvas(computed);
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Could not encode PNG'));
    }, 'image/png');
  });
}

function boot() {
  const app = document.getElementById('bracketApp');
  if (!app) return;

  let state = loadInitialState();
  let activeRound = 0;
  let compact = false;
  let lastChampionKey = null;
  let toastTimer = null;

  const titleInput = document.getElementById('bracketTitle');
  const presetSelect = document.getElementById('bracketPreset');
  const progressText = document.getElementById('progressText');
  const championBanner = document.getElementById('championBanner');
  const championNameEl = document.getElementById('championName');
  const confettiLayer = document.getElementById('confettiLayer');
  const roundTabsEl = document.getElementById('roundTabs');
  const stageEl = document.getElementById('bracketStage');
  const statusEl = document.getElementById('bracketStatus');
  const toastEl = document.getElementById('bracketToast');
  const btnCompact = document.getElementById('btnCompact');

  const teamsDialog = document.getElementById('teamsDialog');
  const tabBulk = document.getElementById('tabBulk');
  const tabSeeds = document.getElementById('tabSeeds');
  const paneBulk = document.getElementById('paneBulk');
  const paneSeeds = document.getElementById('paneSeeds');
  const bulkTextarea = document.getElementById('bulkTextarea');
  const seedInputs = document.getElementById('seedInputs');
  const copyFallbackDialog = document.getElementById('copyFallbackDialog');
  const copyFallbackText = document.getElementById('copyFallbackText');

  function announce(msg) {
    if (statusEl) statusEl.textContent = msg;
  }

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }

  function launchConfetti() {
    if (!confettiLayer) return;
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    confettiLayer.innerHTML = '';
    const colors = ['#F6D37B', '#FFFDF8', '#C73424', '#D9A84E', '#7AC6A6'];
    for (let i = 0; i < 28; i++) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      piece.style.left = `${(i / 28) * 100}%`;
      piece.style.background = colors[i % colors.length];
      piece.style.setProperty('--delay', `${(i % 7) * 80}ms`);
      piece.style.setProperty('--dur', `${1500 + (i % 5) * 260}ms`);
      piece.style.setProperty('--drift', `${(i % 2 === 0 ? 1 : -1) * (18 + (i % 4) * 16)}px`);
      piece.style.setProperty('--spin', `${(i % 2 === 0 ? 1 : -1) * (280 + (i % 5) * 85)}deg`);
      confettiLayer.appendChild(piece);
    }
  }

  function copyWithFallback(text, okMsg) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(
        () => {
          showToast(okMsg);
          announce(okMsg);
        },
        () => openCopyFallback(text)
      );
    } else {
      openCopyFallback(text);
    }
  }

  function openCopyFallback(text) {
    if (!copyFallbackDialog || !copyFallbackText) return;
    copyFallbackText.value = text;
    if (typeof copyFallbackDialog.showModal === 'function') {
      copyFallbackDialog.showModal();
    }
    copyFallbackText.select();
  }

  function drawConnectors() {
    const tree = stageEl.querySelector('.bracket-tree');
    if (!tree) return;
    const oldSvg = tree.querySelector('.bracket-connectors');
    if (oldSvg) oldSvg.remove();
    if (window.innerWidth < 900) return;

    const cols = [...tree.querySelectorAll('.round-col')];
    const pedestal = tree.querySelector('#championPedestal');
    if (!cols.length || !pedestal) return;

    const treeRect = tree.getBoundingClientRect();
    const width = tree.scrollWidth;
    const height = tree.scrollHeight;
    if (width <= 0 || height <= 0) return;

    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'bracket-connectors');
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    svg.setAttribute('width', String(width));
    svg.setAttribute('height', String(height));
    svg.setAttribute('aria-hidden', 'true');

    const paths = [];
    for (let r = 0; r < cols.length - 1; r++) {
      const currCards = [...cols[r].querySelectorAll('.match-card')];
      const nextCards = [...cols[r + 1].querySelectorAll('.match-card')];
      for (let m = 0; m < nextCards.length; m++) {
        const a = currCards[m * 2]?.getBoundingClientRect();
        const b = currCards[m * 2 + 1]?.getBoundingClientRect();
        const c = nextCards[m].getBoundingClientRect();
        if (!a || !b || !c) continue;
        const x1 = a.right - treeRect.left;
        const x2 = c.left - treeRect.left;
        const xMid = (x1 + x2) / 2;
        const yA = a.top + a.height / 2 - treeRect.top;
        const yB = b.top + b.height / 2 - treeRect.top;
        const yC = c.top + c.height / 2 - treeRect.top;
        paths.push(`M${x1},${yA} H${xMid} V${yB} H${x1} M${xMid},${yC} H${x2}`);
      }
    }

    const lastCard = cols[cols.length - 1].querySelector('.match-card')?.getBoundingClientRect();
    const pedRect = pedestal.getBoundingClientRect();
    if (lastCard && pedRect) {
      const x1 = lastCard.right - treeRect.left;
      const x2 = pedRect.left - treeRect.left;
      const y = lastCard.top + lastCard.height / 2 - treeRect.top;
      const yPed = pedRect.top + pedRect.height / 2 - treeRect.top;
      const xMid = (x1 + x2) / 2;
      paths.push(`M${x1},${y} H${xMid} V${yPed} H${x2}`);
    }

    if (paths.length) {
      const path = document.createElementNS(ns, 'path');
      path.setAttribute('d', paths.join(' '));
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', 'rgba(246, 211, 123, 0.72)');
      path.setAttribute('stroke-width', '2');
      path.setAttribute('stroke-linejoin', 'round');
      svg.appendChild(path);
      tree.insertBefore(svg, tree.firstChild);
    }
  }

  function render(opts = {}) {
    const computed = computeBracket(state);
    if (activeRound >= computed.rounds.length) activeRound = computed.rounds.length - 1;
    if (activeRound < 0) activeRound = 0;

    if (document.activeElement !== titleInput) {
      titleInput.value = computed.title;
    }

    document.querySelectorAll('.size-btn').forEach((btn) => {
      const active = Number(btn.dataset.size) === computed.size;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    if (progressText) {
      progressText.textContent = `${computed.completedMatches} of ${computed.totalMatches} matches decided`;
    }

    // Champion banner
    const champKey = computed.champion ? `${computed.champion.seed}:${computed.champion.name}` : null;
    if (computed.champion) {
      championBanner.hidden = false;
      championNameEl.textContent = `#${computed.champion.seed} ${computed.champion.name}`;
      if (champKey !== lastChampionKey && !opts.silent) {
        launchConfetti();
        announce(`${computed.champion.name} wins the tournament!`);
      }
    } else {
      championBanner.hidden = true;
      championNameEl.textContent = '';
    }
    lastChampionKey = champKey;

    // Mobile round tabs
    roundTabsEl.innerHTML = computed.rounds
      .map((round, r) => {
        const done = round.matches.filter((m) => m.winner).length;
        const active = r === activeRound;
        return (
          `<button type="button" class="round-tab${active ? ' is-active' : ''}" role="tab" aria-selected="${active ? 'true' : 'false'}" data-round-tab="${r}">` +
          `<span class="round-tab-label">${esc(round.label)}</span>` +
          `<span class="round-tab-count">${done}/${round.matches.length}</span>` +
          `</button>`
        );
      })
      .join('');

    // Bracket stage
    stageEl.dataset.size = String(computed.size);
    stageEl.classList.toggle('is-compact', compact);
    const colsHtml = computed.rounds
      .map((round, r) => {
        const matchesHtml = round.matches
          .map((match) => {
            const slotsHtml = match.slots
              .map((entrant, sIdx) => {
                if (!entrant) {
                  return `<div class="slot is-tbd"><span class="slot-seed">—</span><span class="slot-name">TBD</span></div>`;
                }
                const isWinner = match.winnerSlot === sIdx;
                const isEliminated = match.winnerSlot !== null && !isWinner;
                const cls = `slot${isWinner ? ' is-winner' : ''}${isEliminated ? ' is-eliminated' : ''}`;
                return (
                  `<div class="slot-row">` +
                  `<button type="button" class="${cls}" data-pick="${r}:${match.matchIndex}:${sIdx}" aria-pressed="${isWinner ? 'true' : 'false'}">` +
                  `<span class="slot-seed">${entrant.seed}</span>` +
                  `<span class="slot-name">${esc(entrant.name)}</span>` +
                  `</button>` +
                  (r === 0
                    ? `<button type="button" class="slot-edit" data-edit-seed="${entrant.teamIndex}" aria-label="Rename ${esc(entrant.name)}">${PENCIL_SVG}</button>`
                    : '') +
                  `</div>`
                );
              })
              .join('');
            return `<article class="match-card" data-round="${r}" data-match="${match.matchIndex}">${slotsHtml}</article>`;
          })
          .join('');
        return (
          `<section class="round-col${r === activeRound ? ' is-active' : ''}" data-round-col="${r}" aria-label="${esc(round.label)}">` +
          `<h2 class="round-heading">${esc(round.label)}</h2>` +
          `<div class="round-matches">${matchesHtml}</div>` +
          `</section>`
        );
      })
      .join('');

    const pedestalHtml = computed.champion
      ? `<div class="champion-slot has-champion" id="championPedestal"><span class="trophy-glyph" aria-hidden="true">🏆</span><span class="champion-pedestal-name">${esc(computed.champion.name)}</span></div>`
      : `<div class="champion-slot" id="championPedestal"><span class="trophy-glyph" aria-hidden="true">🏆</span><span class="champion-pedestal-name">TBD</span></div>`;

    stageEl.innerHTML =
      `<div class="bracket-scroll"><div class="bracket-tree" style="--round-count:${computed.rounds.length}">` +
      colsHtml +
      `<section class="champion-col" aria-label="Tournament champion"><h2 class="round-heading">Champion</h2>${pedestalHtml}</section>` +
      `</div></div>`;

    if (opts.focusKey) {
      const target = stageEl.querySelector(`[data-pick="${opts.focusKey}"]`);
      if (target) target.focus({ preventScroll: true });
    }

    requestAnimationFrame(drawConnectors);
    saveState(state);
  }

  function populateTeamEditor(mode = 'bulk', focusSeedIndex = null) {
    bulkTextarea.value = state.teams.join('\n');
    seedInputs.innerHTML = state.teams
      .map(
        (name, i) =>
          `<label class="seed-input-row"><span>#${i + 1}</span>` +
          `<input type="text" maxlength="${MAX_TEAM_NAME_LEN}" data-seed-field="${i}" value="${esc(name)}">` +
          `</label>`
      )
      .join('');

    const isSeeds = mode === 'seeds';
    tabBulk.classList.toggle('is-active', !isSeeds);
    tabBulk.setAttribute('aria-selected', !isSeeds ? 'true' : 'false');
    tabSeeds.classList.toggle('is-active', isSeeds);
    tabSeeds.setAttribute('aria-selected', isSeeds ? 'true' : 'false');
    paneBulk.hidden = isSeeds;
    paneSeeds.hidden = !isSeeds;

    if (!teamsDialog.open && typeof teamsDialog.showModal === 'function') {
      teamsDialog.showModal();
    }
    if (isSeeds && focusSeedIndex !== null) {
      const field = seedInputs.querySelector(`[data-seed-field="${focusSeedIndex}"]`);
      if (field) {
        field.focus();
        field.select();
      }
    }
  }

  function handleExportPng() {
    const computed = computeBracket(state);
    renderPngBlob(computed)
      .then((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${slugifyFile(computed.title)}-bracket.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        showToast('Bracket PNG downloaded');
        announce('Bracket PNG downloaded');
      })
      .catch(() => {
        showToast('Could not export PNG on this browser');
      });
  }

  // Event bindings
  titleInput.addEventListener('input', () => {
    state = updateTitle(state, titleInput.value);
    saveState(state);
  });

  document.querySelectorAll('.size-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const newSize = Number(btn.dataset.size);
      if (newSize === state.size) return;
      state = resizeBracket(state, newSize);
      activeRound = 0;
      render();
      announce(`Switched to ${newSize}-team bracket`);
    });
  });

  presetSelect.addEventListener('change', () => {
    state = loadPreset(presetSelect.value);
    activeRound = 0;
    render();
    announce(`Loaded preset ${state.title}`);
  });

  document.getElementById('btnShuffle').addEventListener('click', () => {
    state = shuffleSeeds(state);
    activeRound = 0;
    render();
    showToast('Seeds shuffled');
    announce('Seeds shuffled');
  });

  document.getElementById('btnEditTeams').addEventListener('click', () => {
    populateTeamEditor('bulk');
  });

  document.getElementById('btnResetPicks').addEventListener('click', () => {
    state = resetResults(state);
    activeRound = 0;
    render();
    showToast('Match picks cleared');
    announce('Match picks cleared');
  });

  document.getElementById('btnRematch').addEventListener('click', () => {
    state = resetResults(state);
    activeRound = 0;
    render();
    showToast('Rematch ready with same teams');
  });

  btnCompact.addEventListener('click', () => {
    compact = !compact;
    btnCompact.setAttribute('aria-pressed', compact ? 'true' : 'false');
    btnCompact.textContent = compact ? 'Spacious View' : 'Compact View';
    stageEl.classList.toggle('is-compact', compact);
    requestAnimationFrame(drawConnectors);
  });

  document.getElementById('btnShareLink').addEventListener('click', () => {
    saveState(state);
    const shareUrl = `${location.origin}${location.pathname}${encodeStateToHash(state)}`;
    copyWithFallback(shareUrl, 'Share link copied!');
  });

  document.getElementById('btnExportPng').addEventListener('click', handleExportPng);
  document.getElementById('btnChampionPng').addEventListener('click', handleExportPng);

  const copyResults = () => copyWithFallback(formatBracketText(state), 'Bracket text copied!');
  document.getElementById('btnCopyText').addEventListener('click', copyResults);
  document.getElementById('btnChampionCopy').addEventListener('click', copyResults);

  document.getElementById('btnPrint').addEventListener('click', () => window.print());

  roundTabsEl.addEventListener('click', (e) => {
    const tab = e.target.closest('[data-round-tab]');
    if (!tab) return;
    activeRound = Number(tab.dataset.roundTab);
    render({ silent: true });
  });

  roundTabsEl.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const total = Math.log2(state.size);
    activeRound = (activeRound + (e.key === 'ArrowRight' ? 1 : total - 1)) % total;
    render({ silent: true });
    roundTabsEl.querySelector(`[data-round-tab="${activeRound}"]`)?.focus();
  });

  stageEl.addEventListener('click', (e) => {
    const editBtn = e.target.closest('[data-edit-seed]');
    if (editBtn) {
      populateTeamEditor('seeds', Number(editBtn.dataset.editSeed));
      return;
    }
    const pickBtn = e.target.closest('[data-pick]');
    if (!pickBtn) return;
    const key = pickBtn.dataset.pick;
    const [r, m, s] = key.split(':').map(Number);
    const before = computeBracket(state);
    const prevPick = before.rounds[r]?.matches[m]?.winnerSlot;
    state = pickWinner(state, r, m, s);
    const after = computeBracket(state);
    const nextWinner = after.rounds[r]?.matches[m]?.winner;
    if (prevPick !== s && nextWinner) {
      const nextRoundLabel = after.roundLabels[r + 1];
      if (nextRoundLabel) announce(`${nextWinner.name} advances to ${nextRoundLabel}`);
    } else {
      announce('Match pick cleared');
    }
    render({ focusKey: key });
  });

  tabBulk.addEventListener('click', () => populateTeamEditor('bulk'));
  tabSeeds.addEventListener('click', () => populateTeamEditor('seeds'));

  document.getElementById('btnApplyBulk').addEventListener('click', () => {
    state = applyBulkTeams(state, bulkTextarea.value);
    activeRound = 0;
    teamsDialog.close();
    render();
    showToast('Team list applied');
    announce('Team list applied');
  });

  document.getElementById('btnSaveSeeds').addEventListener('click', () => {
    seedInputs.querySelectorAll('[data-seed-field]').forEach((input) => {
      state = updateTeamName(state, Number(input.dataset.seedField), input.value);
    });
    teamsDialog.close();
    render({ silent: true });
    showToast('Team names updated');
    announce('Team names updated');
  });

  window.addEventListener('hashchange', () => {
    const fromHash = decodeStateFromHash(location.hash);
    if (fromHash) {
      state = fromHash;
      activeRound = 0;
      render({ silent: true });
    }
  });

  window.addEventListener('resize', () => {
    requestAnimationFrame(drawConnectors);
  });

  // Expose minimal deterministic helpers for testing & export checks
  window.CL_BRACKET = {
    getState: () => state,
    getComputed: () => computeBracket(state),
    exportText: () => formatBracketText(state),
    renderPngBlob: () => renderPngBlob(computeBracket(state)),
  };

  render({ silent: true });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
