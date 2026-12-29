import { icebreakers } from '../src/content/icebreakers.ts';

export const ICEBREAKER_PATH = '/embed/icebreaker/';
const cardUrl = `https://couchlobby.com${ICEBREAKER_PATH}`;
// The credit opens a separate tab, never the host page. Keep the card's origin opaque.
const sandbox = 'allow-scripts allow-popups allow-popups-to-escape-sandbox';
const snippet = `<iframe src="${cardUrl}" title="Daily team icebreaker question" width="420" height="420" style="display:block;width:100%;max-width:420px;border:0" loading="lazy" referrerpolicy="no-referrer" sandbox="${sandbox}" allow="clipboard-write" credentialless></iframe>`;

const styles = `
:root{color-scheme:light dark;--paper:#fffbf5;--bg:#f6f0e6;--ink:#1d1916;--muted:#5b524a;--line:#d7c9b5;--red:#a82820;--gold:#966319}
@media(prefers-color-scheme:dark){:root{--paper:#211b2a;--bg:#15111b;--ink:#f6f0e6;--muted:#c2b7c8;--line:#584b60;--red:#b93228;--gold:#e8b95b}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:1rem/1.5 system-ui,sans-serif}
main{margin:auto;max-width:950px;min-height:100svh;display:grid;grid-template-columns:minmax(0,420px) minmax(0,1fr);gap:clamp(24px,5vw,64px);align-items:center;padding:32px 24px}
section{min-width:0}h1,h2,p{margin:0}h1,h2,#question{font-family:Georgia,serif;line-height:1.16;text-wrap:balance}
h1{font-size:1.25rem}h2{font-size:1.85rem}a{color:inherit;text-underline-offset:3px}
:focus-visible{outline:3px solid var(--gold);outline-offset:3px}
#card{background:var(--paper);border:1px solid var(--line);border-radius:22px;padding:20px 22px 6px;display:flex;flex-direction:column;min-height:420px}
header,footer,.actions{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px}
header{padding-bottom:14px;border-bottom:1px solid var(--line)}header svg{color:var(--gold);flex:none}
.date,footer,.note,[role=status]{color:var(--muted);font-size:.875rem}
#question{font-weight:bold;font-size:1.75rem;margin:auto 0;padding:18px 0;overflow-wrap:anywhere}
summary,button,footer a,label{cursor:pointer;min-height:44px;display:flex;align-items:center;justify-content:center;gap:6px}
summary,label{justify-content:start;font-weight:600}summary::before{content:'+';color:var(--gold)}details[open] summary::before{content:'−'}
#follow{margin-bottom:12px}#question-status{min-height:1.5em;margin:8px 0;text-align:center}
.actions{flex-wrap:nowrap}button{font:600 .9375rem/1.3 system-ui,sans-serif;padding:8px 13px;border:1px solid var(--line);border-radius:24px;background:transparent;color:inherit;flex:1}
button:hover,button:focus-visible{border-color:currentColor}.primary{background:var(--red);color:#fffdf8;border-color:transparent}
footer{min-height:45px;border-top:1px solid var(--line)}footer a{font-weight:600}#install{display:grid;gap:12px}
#open-embed{padding:0;border:0;font-size:inherit;flex:none;margin-left:auto;text-decoration:underline;text-underline-offset:3px}
textarea{width:100%;min-height:144px;resize:vertical;padding:12px;border-radius:10px;background:var(--paper);border:1px solid var(--line);color:inherit;font: .875rem/1.5 monospace;overflow-wrap:anywhere}
input{accent-color:var(--red);width:18px;height:18px;margin:0 3px 0 0}
#html-status:empty{display:none}.framed{background:transparent}.framed main{display:block;padding:0;max-width:420px;min-height:0}
.framed #install{padding:12px;background:var(--bg)}.framed .intro{display:none}.framed h2{font-size:1.35rem}
.framed #question{font-size:1.5rem;padding:8px 0}
[hidden]{display:none!important}
@media(max-width:760px){main{grid-template-columns:minmax(0,1fr);max-width:452px;padding:16px;align-content:start}}
@media(max-width:385px){#card{padding:14px 14px 4px}h1{font-size:1.15rem}#question,.framed #question{font-size:1.4rem;padding:10px 0}button{padding:8px 4px;font-size:.875rem}header{padding-bottom:10px}}
@media(max-width:300px){.framed #question{font-size:1.25rem}.actions{flex-wrap:wrap}header svg{width:36px}}
`;

// One self-contained document: no app bootstrap, fonts, assets, storage, or analytics.
const script = `
const deck = ${JSON.stringify(icebreakers).replaceAll('<', '\\u003c')};
const el = id => document.getElementById(id);
const question = el('question');
const code = el('code');
const credit = el('credit');
const brand = el('brand');
const snippet = code.value;
let current, day, midnight;
let copyAttempt = 0;
if (self !== top) {
  document.body.classList.add('framed');
  const toggle = el('open-embed');
  const install = el('install');
  const back = el('back');
  toggle.hidden = back.hidden = false;
  install.hidden = true;
  toggle.onclick = () => {
    el('card').hidden = true;
    install.hidden = false;
    back.focus();
  };
  back.onclick = () => {
    install.hidden = true;
    el('card').hidden = false;
    toggle.focus();
  };
}

function show(index, daily) {
  current = index;
  el('title').textContent = daily ? 'Today’s icebreaker' : 'Team icebreaker';
  question.textContent = deck[index][0];
  el('extra').open = false;
  el('follow').textContent = deck[index][1];
  el('question-status').textContent = 'Passing is always OK.';
  copyAttempt++;
}
function refreshDay() {
  const now = new Date();
  const today = Math.floor((now.getTime() - Date.UTC(2026, 0, 1)) / 86400000);
  if (today !== day) {
    day = today;
    el('date').textContent = now.toISOString().slice(0, 10) + ' UTC';
    show((day % deck.length + deck.length) % deck.length, true);
  }
  clearTimeout(midnight);
  midnight = setTimeout(refreshDay, 86400000 - now.getTime() % 86400000);
}
refreshDay();
document.addEventListener('visibilitychange', refreshDay);
window.addEventListener('pageshow', refreshDay);
el('next').onclick = () => {
  // Pick any other card uniformly, without retrying or storing a history.
  const offset = 1 + Math.floor(Math.random() * (deck.length - 1));
  show((current + offset) % deck.length, false);
};

function setCredit() {
  if (!credit.checked) brand.remove();
  else if (!brand.isConnected) el('open-embed').before(brand);
  code.value = credit.checked ? snippet : snippet.replace('${cardUrl}', '${cardUrl}#credit=off');
  el('html-status').textContent = '';
  copyAttempt++;
}
credit.checked = location.hash !== '#credit=off';
credit.onchange = setCredit;
setCredit();
async function copy(source, status, success) {
  const attempt = ++copyAttempt;
  status.textContent = '';
  try {
    await navigator.clipboard.writeText(source === code ? code.value : source.textContent);
    if (attempt === copyAttempt) status.textContent = success;
  } catch {
    if (attempt !== copyAttempt) return;
    if (source === code) { code.focus(); code.select(); }
    else window.getSelection().selectAllChildren(source);
    status.textContent = 'Press Ctrl/Cmd+C or touch and hold to copy.';
  }
}
el('copy-question').onclick = () => copy(question, el('question-status'), 'Question copied.');
el('copy-html').onclick = () => copy(code, el('html-status'), 'Copied. Paste into a Custom HTML block.');
el('actions').hidden = el('copy-html').hidden = el('include').hidden = false;
`;

async function sourceHash(source: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(source));
  return `'sha256-${btoa(String.fromCharCode(...new Uint8Array(digest)))}'`;
}

let policy: string | undefined;
export async function icebreakerResponse(head: boolean): Promise<Response> {
  // Hash the exact inline bytes. Never let the production app's beacon policy extend these lists.
  policy ??= `default-src 'none'; frame-ancestors *; sandbox ${sandbox}; script-src ${await sourceHash(script)}; style-src ${await sourceHash(styles)}; connect-src 'none'; base-uri 'none'; form-action 'none'`;
  return new Response(head ? null : `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Daily Team Icebreaker &amp; Free Embed Code | CouchLobby</title>
<meta name="description" content="Pick a low-pressure question for your next team meeting. Copy it into chat or embed a daily icebreaker on your blog without a tracking script.">
<link rel="canonical" href="${cardUrl}"><style>${styles}</style></head>
<body><main>
<section id="card" aria-labelledby="title">
  <header><div><h1 id="title">Team icebreaker</h1><div class="date" id="date"></div></div>
    <svg width="48" height="44" viewBox="0 0 48 44" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">
      <path d="M8 3h19a6 6 0 0 1 6 6v10a6 6 0 0 1-6 6H15l-9 7v-7a6 6 0 0 1-4-6V9a6 6 0 0 1 6-6Z"/>
      <path d="M38 14h2a6 6 0 0 1 6 6v10a6 6 0 0 1-5 6v6l-9-6H22a6 6 0 0 1-6-6"/>
      <path fill="currentColor" stroke="none" d="M17 6q0 8 9 8-9 0-9 8 0-8-9-8 9 0 9-8"/>
    </svg>
  </header>
  <p id="question" aria-live="polite" aria-atomic="true">${icebreakers[0][0]}</p>
  <details id="extra"><summary>Follow-up</summary><p id="follow">${icebreakers[0][1]}</p></details>
  <div class="actions" id="actions" hidden><button id="next" class="primary">New question</button><button id="copy-question">Copy question</button></div>
  <noscript>Turn on JavaScript to shuffle or copy with one click.</noscript>
  <p id="question-status" role="status">Passing is always OK.</p>
  <footer><a id="brand" href="https://couchlobby.com/" target="_blank" rel="nofollow noopener noreferrer">couchlobby.com <span aria-hidden="true">↗</span></a>
    <button id="open-embed" hidden aria-controls="install">Embed HTML</button></footer>
</section>
<section id="install" aria-labelledby="install-title">
  <button id="back" hidden aria-controls="card">Back to the question</button>
  <h2 id="install-title">Embed this icebreaker</h2>
  <p class="intro">Give your team a new opening question each day at midnight UTC. Readers can shuffle the deck or copy a question into chat.</p>
  <label id="include" hidden><input type="checkbox" id="credit" checked>Include the CouchLobby link</label>
  <textarea id="code" aria-label="Embed HTML" readonly spellcheck="false">${snippet.replaceAll('<', '&lt;')}</textarea>
  <button class="primary" id="copy-html" hidden>Copy embed HTML</button>
  <p id="html-status" role="status"></p>
  <p class="note">Paste into a Custom HTML block and preview on mobile. No backlink required. If your site blocks iframes, you can paste just the question instead. Remove the iframe to uninstall.</p>
  <p class="note">Loading the card sends a request, including your reader’s IP address, to CouchLobby’s hosting provider. The card doesn’t read or set cookies, track readers or collect answers. Your site’s consent rules still apply.</p>
</section>
</main><script>${script}</script></body></html>`, { headers: {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'public, max-age=300, no-transform',
    'Content-Security-Policy': policy,
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), clipboard-read=()',
    'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff',
    'Strict-Transport-Security': 'max-age=86400',
  } });
}
