import { Deck, Round, spinAngle } from './icebreaker-round.js';

/** @param {string} id */
const el = id => /** @type {HTMLElement} */ (document.getElementById(id));
const topics = /** @type {HTMLFieldSetElement} */ (el('topics'));
const unique = /** @type {HTMLInputElement} */ (el('unique'));
const editor = /** @type {HTMLDialogElement} */ (el('editor'));
const draft = /** @type {HTMLInputElement} */ (el('draft'));
const disc = el('disc');
const data = JSON.parse(el('decks').textContent || '{}');
const decks = Object.fromEntries(Object.keys(data).map(name => [name, new Deck(data[name])]));
const selected = () => /** @type {HTMLInputElement} */ (topics.querySelector(':checked')).value;
let deck = decks[selected()];
/** @type {Round | undefined} */
let round;
let angle = 0;
let timer = 0;
let noticeTimer = 0;

/** @param {string} message */
function notify(message) {
  el('notice').textContent = message;
  clearTimeout(noticeTimer);
  noticeTimer = window.setTimeout(() => { el('notice').textContent = ''; }, 2400);
}

function setup() {
  round = undefined;
  deck = decks[selected()];
  el('next').hidden = true;
  el('label').textContent = 'Sample question';
  el('question').textContent = deck.questions[0];
  showClock(90);
  el('step').textContent = '3 × 30 sec';
  el('spin-label').textContent = 'Spin the wheel';
  el('copy').hidden = true;
  const size = deck.questions.length;
  el('count').textContent = `(${size})`;
  angle = 0;
  disc.style.transform = 'rotate(0deg)';
  disc.replaceChildren();
  const step = 360 / size;
  const colors = ['#a72a35', '#ffdb88', '#135b57', '#fff0d0'];
  const sectors = [];
  for (let i = 0; i < size; i++) {
    const color = i === size - 1 && i % 4 === 0 ? '#794065' : colors[i % 4];
    sectors.push(`${color} ${i * step}deg ${(i + 1) * step}deg`);
    const number = document.createElement('span');
    number.textContent = String(i + 1);
    number.style.transform = `rotate(${i * step}deg)`;
    disc.append(number);
  }
  disc.style.background = `conic-gradient(from ${-step / 2}deg, ${sectors.join(',')})`;
}

/** @param {Round} game */
function reveal(game) {
  const index = deck.questions.indexOf(game.question);
  angle = spinAngle(angle, index, deck.questions.length);
  disc.style.transform = `rotate(${angle}deg)`;
  el('question').textContent = game.question;
  el('label').textContent = `${selected()} · #${index + 1}`;
}

/** @param {Round} game */
function render(game) {
  const active = game.state === 'playing' || game.state === 'paused';
  const paused = game.state === 'paused';
  topics.disabled = active;
  el('spin').hidden = active;
  el('copy').hidden = false;
  el('pause').hidden = el('end').hidden = el('skip').hidden = el('pass').hidden = !active;
  el('settings').hidden = active;
  el('pause').textContent = paused ? 'Resume' : 'Pause';
  el('skip').setAttribute('aria-disabled', String(game.skipped || paused));
  el('pass').textContent = game.skipped ? 'Pass is always fine. Skip resets at the next turn.' : 'Pass is always fine. One skip per turn.';
  el('step').textContent = paused ? 'Paused' : `Turn ${game.turn} of 3`;
  el('next').hidden = game.state !== 'finished';
  if (!active) {
    clearInterval(timer);
    el('step').textContent = game.state === 'finished' ? 'Time’s up!' : 'Ended early';
    el('spin-label').textContent = 'Play again';
    if (document.activeElement?.closest('.controls')) el('spin').focus({ preventScroll: true });
  }
}

/** @param {number} left */
function showClock(left) {
  el('clock').textContent = `0${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  el('clock').setAttribute('aria-label', `${left} seconds remaining`);
  document.querySelectorAll('.progress i').forEach((bar, i) => {
    const remaining = Math.max(0, Math.min(30, left - (2 - i) * 30));
    /** @type {HTMLElement} */ (bar).style.setProperty('--left', `${remaining * 100 / 30}%`);
  });
}

/** @param {'tick'|'pause'|'resume'|'skip'|'end'} [action] */
function update(action = 'tick') {
  if (!round) return;
  const { seconds, state, skipped } = round;
  const count = round.history.length;
  round.update(performance.now(), action);
  if (count !== round.history.length) reveal(round);
  if (count !== round.history.length || state !== round.state || skipped !== round.skipped) render(round);
  if (round.seconds !== seconds) showClock(round.seconds);
}

topics.onchange = setup;
el('spin').onclick = () => {
  clearInterval(timer);
  round = new Round(deck, unique.checked, crypto.getRandomValues(new Uint32Array(1))[0], performance.now());
  reveal(round);
  render(round);
  showClock(90);
  el('pause').focus({ preventScroll: true });
  timer = window.setInterval(() => update(), 100);
};
el('pause').onclick = () => update(round?.state === 'paused' ? 'resume' : 'pause');
el('skip').onclick = () => update('skip');
el('end').onclick = () => update('end');
document.addEventListener('visibilitychange', () => {
  if (document.hidden && round?.state === 'playing') update('pause');
});

function listQuestions() {
  el('list').replaceChildren(...deck.questions.map(question => {
    const item = document.createElement('li');
    const text = document.createElement('bdi');
    text.textContent = question;
    item.append(text);
    if (deck.custom.includes(question)) {
      const remove = document.createElement('button');
      remove.textContent = 'Remove';
      remove.setAttribute('aria-label', `Remove ${question}`);
      remove.onclick = () => {
        deck.remove(question);
        el('error').textContent = '';
        listQuestions();
        draft.focus();
      };
      item.append(remove);
    }
    return item;
  }));
}
el('edit').onclick = () => {
  el('deck-title').textContent = selected();
  el('error').textContent = draft.value = '';
  listQuestions();
  editor.showModal();
  draft.focus();
};
el('add').onsubmit = event => {
  event.preventDefault();
  const error = deck.add(draft.value);
  el('error').textContent = error;
  if (!error) {
    draft.value = '';
    listQuestions();
  }
  draft.focus();
};
editor.onclose = setup;

/** @param {string} text @param {string} success */
async function copy(text, success) {
  try {
    await navigator.clipboard.writeText(text);
    notify(success);
  } catch {
    const manual = /** @type {HTMLDialogElement} */ (el('manual'));
    const field = /** @type {HTMLTextAreaElement} */ (manual.querySelector('textarea'));
    field.value = text;
    manual.showModal();
    field.select();
  }
}
el('copy').onclick = () => { if (round) copy(round.question, 'Question copied. Paste it into chat.'); };
el('share').onclick = () => copy(location.origin + '/icebreaker-wheel/', 'Wheel link copied.');
setup();
