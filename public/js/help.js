import { fold, indexHelp, searchHelp, splitWords } from './help-search.js';

const search = /** @type {HTMLInputElement} */ (document.getElementById('hc-search'));
const filters = document.querySelector('.filters').querySelectorAll('button');
const clear = document.getElementById('hc-clear');
const invalid = document.getElementById('hc-invalid');
const empty = document.getElementById('hc-empty');
const list = document.getElementById('hc-results');
const rows = new Map();
// Read the SSR answers once. No second data payload, query URL, storage or search service.
for (const node of list.querySelectorAll('details')) {
  const summary = node.querySelector('summary');
  const preview = document.createElement('small');
  const question = summary.textContent;
  summary.querySelector('span').append(preview);
  const lines = Array.from(node.querySelectorAll('.answer p, .answer li, .answer h3'), el => el.textContent);
  rows.set(node.id, { node, summary, preview, slug: node.id, category: node.dataset.category, question, lines });
  summary.addEventListener('click', event => {
    event.preventDefault();
    const slug = node.open ? '' : node.id;
    expand(slug);
    history.replaceState(history.state, '', location.pathname + location.search + (slug ? '#' + slug : ''));
  });
}
const index = indexHelp([...rows.values()]);
let filter = 'all';
let preferred;

function highlight(node, hits) {
  for (const mark of node.querySelectorAll('mark')) mark.replaceWith(mark.textContent);
  node.normalize();
  if (!hits.size) return;
  // Tokenize text nodes only, keeping trusted links intact. Never render query text as HTML.
  const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  const texts = [];
  while (walker.nextNode()) {
    if (walker.currentNode instanceof Text) texts.push(walker.currentNode);
  }
  for (const text of texts) {
    const parts = splitWords(text.data);
    let changed = false;
    const children = parts.map((part, i) => {
      if (i % 2 === 0 || !hits.has(fold(part))) return part;
      changed = true;
      const mark = document.createElement('mark');
      mark.textContent = part;
      return mark;
    });
    if (changed) text.replaceWith(...children);
  }
}

function expand(slug) {
  invalid.hidden = true;
  for (const row of rows.values()) row.node.open = row.slug === slug;
}

function render() {
  const results = searchHelp(index, search.value, filter);
  preferred = search.value.trim() ? results[0]?.slug : undefined;
  clear.hidden = !search.value;
  empty.hidden = results.length !== 0;
  document.querySelector('#hc-count').textContent = `${results.length} ${results.length === 1 ? 'answer' : 'answers'}`;
  for (const button of filters) button.setAttribute('aria-pressed', String(filter === button.dataset.filter));
  for (const row of rows.values()) row.node.hidden = true;
  for (const result of results) {
    const row = rows.get(result.slug);
    row.node.hidden = false;
    row.preview.textContent = result.preview;
    highlight(row.node, result.hits);
    list.append(row.node);
  }
}

function refine() {
  expand('');
  if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
  render();
}

function followHash() {
  let slug;
  try { slug = decodeURIComponent(location.hash.slice(1)); } catch { slug = '!invalid'; }
  if (slug === 'hc-support' || slug === 'hc-search') return;
  const row = rows.get(slug);
  if (!row) {
    expand('');
    invalid.hidden = !slug;
    return;
  }
  search.value = '';
  filter = 'all';
  render();
  expand(slug);
  row.summary.focus({ preventScroll: true });
  row.summary.scrollIntoView({ block: 'start' });
}

search.addEventListener('input', refine);
for (const button of filters) button.addEventListener('click', () => {
  filter = button.dataset.filter;
  refine();
});
function clearSearch() { search.value = ''; refine(); search.focus(); }
clear.addEventListener('click', clearSearch);
empty.querySelector('button').addEventListener('click', () => { filter = 'all'; clearSearch(); });
window.addEventListener('hashchange', followHash);

const topics = {
  tech: {
    label: 'Technical troubleshooting', picks: ['invalid-room-code', 'rejoin-after-disconnect', 'tv-frozen'],
    fields: ['What I expected:', 'What happened (redacted error):', 'Device and browser:', 'Steps already tried:'],
  },
  billing: {
    label: 'Billing & invoices', picks: ['party-pass-receipt', 'weekend-pass-start'],
    fields: ['Document or billing question:', 'Product:', 'Purchase date:', 'Order reference, if available:'],
  },
  refund: {
    label: 'Refund request', picks: ['party-pass-refund'],
    fields: ['Product:', 'Purchase date:', 'Order reference, if available:', 'Requested resolution:', 'Additional context (optional):'],
  },
  business: {
    label: 'Business partnerships', picks: ['room-privacy', 'weekend-pass-start'],
    fields: ['Organization:', 'Public website (optional):', 'Proposed collaboration:', 'Preferred next step:'],
  },
};
const options = document.querySelector('#hc-options');
const title = document.getElementById('hc-title');
function add(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  options.append(element);
  return element;
}
function button(label, action) {
  const el = add('button', label);
  el.type = 'button';
  el.addEventListener('click', action);
  return el;
}
function stage(number, heading, focus = true) {
  options.replaceChildren();
  document.querySelector('#hc-step').textContent = `Support · Step ${number} of 3`;
  title.textContent = heading;
  if (focus) title.focus();
}
function choose(focus = true) {
  stage(1, 'What do you need help with?', focus);
  for (const topic of Object.values(topics)) button(topic.label, () => suggest(topic));
}
function suggest(topic) {
  stage(2, 'Check these answers first');
  add('strong', topic.label);
  const current = rows.get(list.querySelector('details[open]')?.id || preferred);
  const picks = new Set();
  if (current && (topic.picks.includes(current.slug) || (topic === topics.tech && current.category !== 'orders'))) {
    picks.add(current);
  }
  for (const slug of topic.picks) picks.add(rows.get(slug));
  if (topic === topics.business) add('p', 'These notes cover privacy and product options, not partnership terms.');
  for (const row of picks) {
    const link = add('a', row.question);
    link.href = '#' + row.slug;
    link.addEventListener('click', event => {
      if (location.hash === link.hash) { event.preventDefault(); followHash(); }
    });
    add('p', row.lines[0]);
  }
  button('I still need help', () => draft(topic, picks.values().next().value)).className = 'primary';
  button('Change topic', () => choose());
}
function draft(topic, first) {
  stage(3, 'Contact the team');
  const to = 'hello@couchlobby.com';
  const subject = `[CouchLobby] ${topic.label}`;
  const body = ['Hello CouchLobby team,', '', ...topic.fields, '',
    'Please omit passwords, payment details and private links.',
    'Leave out room codes, guest details and invitations.'].join('\r\n');
  add('p', 'Review the draft in your email app. Nothing is sent automatically.');
  if (topic !== topics.business) add('p', first.node.dataset.contact);
  const mail = add('a', 'Open email draft');
  mail.className = 'primary';
  mail.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  add('strong', 'No email app? Copy these details:');
  add('p', `To: ${to}\nSubject: ${subject}\n\n${body}`).className = 'draft';
  button('Back to suggested answers', () => suggest(topic));
}

choose(false);
document.getElementById('hc-tools').hidden = false;
followHash();
