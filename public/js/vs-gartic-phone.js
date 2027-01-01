import { recommendPivotPlan } from './vs-gartic-pivot.js';

const form = document.querySelector('#pivotForm');
const range = document.querySelector('#pivotPlayers');
const numberInput = document.querySelector('#pivotPlayersNum');
const countLabel = document.querySelector('#pivotPlayersValue');
const output = document.querySelector('#pivotOutput');

if (form && range && numberInput && output) {
  const presets = [...form.querySelectorAll('[data-player-preset]')];
  const mixInputs = [...form.querySelectorAll('input[name="groupMix"]')];
  const phoneInputs = [...form.querySelectorAll('input[name="phones"]')];

  function currentInput() {
    const groupMix = mixInputs.find((el) => el.checked)?.value || 'mixed';
    const phones = phoneInputs.find((el) => el.checked)?.value || 'multiple';
    return { players: Number(range.value) || 6, groupMix, phones };
  }

  function makeEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function makeRoundCard(round) {
    const card = makeEl('article', 'pivot-round-card');
    const top = makeEl('div', 'pivot-round-top');
    top.append(
      makeEl('span', 'pivot-round-label', round.label),
      makeEl('span', 'pivot-round-meta', `${round.playerRange} · ${round.duration}`)
    );

    const title = makeEl('h3', 'pivot-round-title');
    const link = makeEl('a', '', round.name);
    link.href = round.href;
    title.append(link);

    const reason = makeEl('p', 'pivot-round-reason', round.reason);

    const footer = makeEl('div', 'pivot-round-links');
    const playLink = makeEl('a', 'pivot-play-link', `Open ${round.name} →`);
    playLink.href = round.href;
    const rulesLink = makeEl('a', 'pivot-rules-link', 'Rules');
    rulesLink.href = round.rulesHref;
    footer.append(playLink, rulesLink);

    card.append(top, title, reason, footer);
    return card;
  }

  function syncPresets(value) {
    for (const btn of presets) {
      const active = Number(btn.dataset.playerPreset) === value;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.classList.toggle('is-active', active);
    }
  }

  function render() {
    const plan = recommendPivotPlan(currentInput());
    const { players } = plan.input;
    range.value = String(players);
    numberInput.value = String(players);
    if (countLabel) countLabel.textContent = `${players} players`;
    syncPresets(players);

    const fragment = document.createDocumentFragment();
    fragment.append(makeEl('p', 'pivot-plan-headline', plan.headline));

    const badge = makeEl('div', 'pivot-room-badge', plan.roomBadge);
    fragment.append(badge);

    if (plan.capNote) {
      const cap = makeEl('p', 'pivot-cap-note', plan.capNote);
      fragment.append(cap);
    }

    const grid = makeEl('div', 'pivot-rounds');
    grid.append(makeRoundCard(plan.round1), makeRoundCard(plan.round2));
    fragment.append(grid);

    const foot = makeEl('div', 'pivot-foot');
    const switchNote = makeEl('p', 'pivot-switch-note', plan.switchNote);
    const secondary = makeEl('a', 'pivot-secondary-link', plan.secondaryLink.label);
    secondary.href = plan.secondaryLink.href;
    foot.append(switchNote, secondary);
    fragment.append(foot);

    output.replaceChildren(fragment);
  }

  function setPlayers(val) {
    const n = Number(val);
    if (!Number.isFinite(n)) return;
    const clamped = Math.max(2, Math.min(32, Math.round(n)));
    range.value = String(clamped);
    numberInput.value = String(clamped);
    render();
  }

  range.addEventListener('input', () => setPlayers(range.value));
  numberInput.addEventListener('input', () => {
    const raw = numberInput.value.trim();
    if (!raw) return;
    const n = Number(raw);
    if (Number.isFinite(n) && n >= 2 && n <= 32) {
      range.value = String(Math.round(n));
      render();
    }
  });
  numberInput.addEventListener('change', () => setPlayers(numberInput.value));

  for (const btn of presets) {
    btn.addEventListener('click', () => setPlayers(btn.dataset.playerPreset));
  }
  for (const el of mixInputs) el.addEventListener('change', render);
  for (const el of phoneInputs) el.addEventListener('change', render);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    render();
  });

  render();
}
