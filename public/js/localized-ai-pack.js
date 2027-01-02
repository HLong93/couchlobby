// Progressive enhancement for localized AI Party Pack Studio widgets (/es/, /pt/, and Wave-1B subpages).
// Zero cold-load POSTs, zero pre-consent storage, explicit user-triggered POST /api/ai-party-pack with locale.
(() => {
  const root = document.querySelector('[data-w1b-ai-widget]');
  if (!root) return;

  const locale = root.getAttribute('data-locale') || 'es';
  const form = root.querySelector('[data-ai-form]');
  const statusEl = root.querySelector('[data-ai-status]');
  const outputEl = root.querySelector('[data-ai-output]');
  const titleEl = root.querySelector('[data-ai-pack-title]');
  const toastEl = root.querySelector('[data-ai-pack-toast]');
  const pacingEl = root.querySelector('[data-ai-pack-pacing]');
  const cardsEl = root.querySelector('[data-ai-cards]');
  const copyBtn = root.querySelector('[data-ai-copy]');
  const submitBtn = root.querySelector('[data-ai-submit]');
  const tabButtons = Array.from(root.querySelectorAll('[data-ai-tab]'));

  if (!form || !statusEl || !outputEl || !cardsEl) return;

  const labels = {
    busy: root.getAttribute('data-busy') || 'Loading…',
    submit: root.getAttribute('data-submit') || 'Generate',
    copy: root.getAttribute('data-copy') || 'Copy',
    copied: root.getAttribute('data-copied') || 'Copied',
    reveal: root.getAttribute('data-reveal') || 'Answer',
    optA: root.getAttribute('data-opt-a') || 'Option A',
    optB: root.getAttribute('data-opt-b') || 'Option B',
    defense: root.getAttribute('data-defense') || 'Defense',
    curveball: root.getAttribute('data-curveball') || 'Counter',
    errorFallback: root.getAttribute('data-error') || 'Could not generate pack.',
  };

  let currentPack = null;
  let activeRound = 'trivia';
  let inFlight = false;

  function setStatus(message, isError = false) {
    statusEl.textContent = message || '';
    if (isError) statusEl.setAttribute('data-error', '1');
    else statusEl.removeAttribute('data-error');
  }

  function parseJokes(raw) {
    return String(raw || '')
      .split(/[,;\n]+/)
      .map(s => s.trim())
      .filter(Boolean)
      .slice(0, 5);
  }

  function createEl(tag, text, className) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function renderCards() {
    if (!currentPack) return;
    cardsEl.replaceChildren();

    for (const btn of tabButtons) {
      btn.setAttribute('aria-selected', btn.getAttribute('data-ai-tab') === activeRound ? 'true' : 'false');
    }

    const rounds = currentPack.rounds || {};
    if (activeRound === 'trivia' && Array.isArray(rounds.trivia)) {
      rounds.trivia.forEach((card, index) => {
        const article = createEl('article', undefined, 'w1b-ai-card');
        article.append(createEl('strong', `${index + 1}. ${card.question}`));
        const list = createEl('ol', undefined, 'w1b-ai-opts');
        (card.options || []).forEach((opt, optIdx) => {
          const li = createEl('li', opt);
          if (optIdx === card.answerIndex) li.setAttribute('data-answer', '1');
          list.append(li);
        });
        article.append(list);
        if (card.barnabyQuip) article.append(createEl('p', card.barnabyQuip, 'w1b-ai-quip'));
        cardsEl.append(article);
      });
    } else if (activeRound === 'splitDilemma' && Array.isArray(rounds.splitDilemma)) {
      rounds.splitDilemma.forEach((card, index) => {
        const article = createEl('article', undefined, 'w1b-ai-card');
        article.append(createEl('strong', `${index + 1}. ${card.prompt}`));
        article.append(createEl('p', `${labels.optA}: ${card.optionA}`));
        article.append(createEl('p', `${labels.optB}: ${card.optionB}`));
        if (card.tableTwist) article.append(createEl('p', card.tableTwist, 'w1b-ai-quip'));
        cardsEl.append(article);
      });
    } else if (activeRound === 'hotTakeCourt' && Array.isArray(rounds.hotTakeCourt)) {
      rounds.hotTakeCourt.forEach((card, index) => {
        const article = createEl('article', undefined, 'w1b-ai-card');
        article.append(createEl('strong', `${index + 1}. ${card.motion}`));
        article.append(createEl('p', `${labels.defense}: ${card.defenseBrief}`));
        article.append(createEl('p', `${labels.curveball}: ${card.prosecutionCurveball}`));
        if (card.verdictScale) article.append(createEl('p', card.verdictScale, 'w1b-ai-quip'));
        cardsEl.append(article);
      });
    }
  }

  function formatPrintable(pack) {
    const lines = [
      `=== ${pack.packTitle} ===`,
      pack.barnabyToast,
      pack.pacingNote,
      '',
      '--- TRIVIA ---',
      ...(pack.rounds?.trivia || []).map((c, i) => `${i + 1}. ${c.question} | ${labels.reveal}: ${c.options?.[c.answerIndex] || ''}`),
      '',
      '--- SPLIT DILEMMA ---',
      ...(pack.rounds?.splitDilemma || []).map((c, i) => `${i + 1}. ${c.prompt} (${labels.optA}: ${c.optionA} / ${labels.optB}: ${c.optionB})`),
      '',
      '--- HOT-TAKE COURT ---',
      ...(pack.rounds?.hotTakeCourt || []).map((c, i) => `${i + 1}. ${c.motion} [${c.verdictScale}]`),
    ];
    return lines.join('\n');
  }

  async function generatePack() {
    if (inFlight) return;
    const occasionInput = form.querySelector('[name="occasion"]');
    const vibeInput = form.querySelector('[name="groupVibe"]');
    const jokesInput = form.querySelector('[name="insideJokes"]');
    const playersInput = form.querySelector('[name="playerCount"]');
    const toneInput = form.querySelector('[name="tone"]');

    const payload = {
      occasion: String(occasionInput?.value || '').trim(),
      groupVibe: String(vibeInput?.value || '').trim(),
      insideJokes: parseJokes(jokesInput?.value || ''),
      playerCount: Number(playersInput?.value || 8),
      tone: String(toneInput?.value || 'playful'),
      locale,
    };

    inFlight = true;
    if (submitBtn) submitBtn.disabled = true;
    setStatus(labels.busy, false);

    try {
      const response = await fetch('/api/ai-party-pack', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data || !data.ok || !data.pack) {
        setStatus((data && data.error) || labels.errorFallback, true);
        return;
      }
      currentPack = data.pack;
      activeRound = 'trivia';
      if (titleEl) titleEl.textContent = currentPack.packTitle;
      if (toastEl) toastEl.textContent = currentPack.barnabyToast;
      if (pacingEl) pacingEl.textContent = currentPack.pacingNote;
      outputEl.hidden = false;
      renderCards();
      setStatus('', false);
    } catch {
      setStatus(labels.errorFallback, true);
    } finally {
      inFlight = false;
      if (submitBtn) submitBtn.disabled = false;
    }
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    generatePack();
  });

  root.querySelectorAll('[data-ai-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const occasionInput = form.querySelector('[name="occasion"]');
      const vibeInput = form.querySelector('[name="groupVibe"]');
      const jokesInput = form.querySelector('[name="insideJokes"]');
      const playersInput = form.querySelector('[name="playerCount"]');
      const toneInput = form.querySelector('[name="tone"]');
      if (occasionInput) occasionInput.value = btn.getAttribute('data-occasion') || '';
      if (vibeInput) vibeInput.value = btn.getAttribute('data-vibe') || '';
      if (jokesInput) jokesInput.value = btn.getAttribute('data-jokes') || '';
      if (playersInput) playersInput.value = btn.getAttribute('data-players') || '8';
      if (toneInput) toneInput.value = btn.getAttribute('data-tone') || 'playful';
      generatePack();
    });
  });

  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      activeRound = btn.getAttribute('data-ai-tab') || 'trivia';
      renderCards();
    });
  });

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      if (!currentPack) return;
      const text = formatPrintable(currentPack);
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(text);
        } else {
          const area = document.createElement('textarea');
          area.value = text;
          area.style.position = 'fixed';
          area.style.opacity = '0';
          document.body.appendChild(area);
          area.select();
          document.execCommand('copy');
          document.body.removeChild(area);
        }
        copyBtn.textContent = labels.copied;
        setTimeout(() => { copyBtn.textContent = labels.copy; }, 2200);
      } catch {
        setStatus(labels.errorFallback, true);
      }
    });
  }
})();
