import { icebreakers } from '../src/content/icebreakers.ts';

export const ICEBREAKER_PATH = '/embed/icebreaker/';
const cardUrl = `https://couchlobby.com${ICEBREAKER_PATH}`;
// The credit opens a separate tab, never the host page. Keep the card's origin opaque.
const sandbox = 'allow-scripts allow-popups allow-popups-to-escape-sandbox';
const snippet = `<iframe src="${cardUrl}" title="Daily team icebreaker question" width="420" height="420" style="display:block;width:100%;max-width:420px;border:0" loading="lazy" referrerpolicy="no-referrer" sandbox="${sandbox}" allow="clipboard-write" credentialless></iframe>`;

const styles = `
:root{color-scheme:light dark;--paper:#fffdf9;--bg:#f4efe6;--ink:#18131f;--muted:#564d5e;--line:rgba(24,19,31,.13);--red:#9e2119;--red-hi:#c73424;--gold:#b8862b;--brass:rgba(184,134,43,.48);--felt:linear-gradient(155deg,#165d45 0%,#0d392b 100%);--shadow:0 24px 48px -20px rgba(24,19,31,.24),0 4px 12px -4px rgba(24,19,31,.08);--code:#f8f2e6;--well:#f7f1e5}
@media(prefers-color-scheme:dark){:root{--paper:#1b132a;--bg:#0d0914;--ink:#f9f3ea;--muted:#c0b4cb;--line:rgba(249,243,234,.14);--red:#a62320;--red-hi:#cf3b2a;--gold:#f4c35c;--brass:rgba(244,195,92,.44);--felt:linear-gradient(155deg,#165b43 0%,#0b3124 100%);--shadow:0 28px 60px -18px rgba(4,2,10,.82);--code:#140d21;--well:#241936}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);background-image:radial-gradient(ellipse 76% 42% at 20% 0%,rgba(244,195,92,.11) 0%,transparent 72%);color:var(--ink);font:1rem/1.55 system-ui,-apple-system,"Segoe UI",sans-serif}
main{margin:auto;max-width:960px;min-height:100svh;display:grid;grid-template-columns:minmax(0,420px) minmax(0,1fr);gap:clamp(24px,5vw,60px);align-items:center;padding:32px 24px}
section{min-width:0}h1,h2,p{margin:0}h1,h2,#question{font-family:Georgia,"Iowan Old Style",serif;line-height:1.18;text-wrap:balance;letter-spacing:-.02em}
h1{font-size:1.28rem;color:#fff9ee}h2{font-size:1.9rem}a{color:inherit;text-underline-offset:3px}
:focus-visible{outline:3px solid var(--gold);outline-offset:3px}
#card{background:var(--paper);border:1.5px solid var(--brass);border-radius:22px;padding:0;display:flex;flex-direction:column;min-height:420px;overflow:hidden;box-shadow:var(--shadow)}
header,footer,.actions{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px}
header{padding:16px 22px 15px;background:var(--felt);color:#fff9ee;border-bottom:1.5px solid rgba(244,195,92,.36)}header svg{color:#f6cc6a;flex:none}
.date{color:rgba(255,248,236,.78);font-size:.82rem;font-weight:600;margin-top:2px}
footer,.note,[role=status]{color:var(--muted);font-size:.875rem}
#question{font-weight:700;font-size:1.68rem;margin:auto 0;padding:22px 22px 14px;overflow-wrap:anywhere}
#extra{margin:0 22px 6px;padding:0 12px;border-radius:12px;background:var(--well)}
summary,button,footer a,label{cursor:pointer;min-height:44px;display:flex;align-items:center;justify-content:center;gap:6px}
summary,label{justify-content:start;font-weight:650;list-style:none}summary::-webkit-details-marker{display:none}summary::before{content:'+';color:var(--gold);font-weight:700;font-size:1.15rem}details[open] summary::before{content:'−'}
#follow{margin:0 0 12px;color:var(--muted);font-size:.94rem;line-height:1.5}#question-status{min-height:1.4em;margin:8px 22px 10px;text-align:center}
.actions{flex-wrap:nowrap;padding:6px 22px 0}
button{font:650 .9375rem/1.3 system-ui,-apple-system,sans-serif;padding:9px 14px;border:1px solid var(--line);border-radius:13px;background:var(--paper);color:inherit;flex:1;transition:border-color .14s,filter .14s,transform .12s}
button:hover,button:focus-visible{border-color:var(--gold)}
.primary{background:linear-gradient(180deg,var(--red-hi) 0%,var(--red) 100%);color:#fffdf8;border-color:rgba(255,226,204,.28);box-shadow:inset 0 1px 0 rgba(255,232,212,.32),0 8px 18px -8px rgba(154,30,33,.48)}
.primary:hover{filter:brightness(1.06);border-color:rgba(255,232,212,.45)}
#copy-html{background:var(--felt);color:#fff9ee;border:1px solid var(--brass);box-shadow:0 10px 22px -10px rgba(13,57,43,.58)}
#copy-html:hover{filter:brightness(1.08)}
footer{min-height:46px;padding:0 22px;border-top:1px solid var(--line);background:var(--well)}footer a{font-weight:650;font-size:.85rem}#install{display:grid;gap:12px}
#open-embed{padding:0;border:0;background:transparent;font-size:inherit;flex:none;margin-left:auto;text-decoration:underline;text-underline-offset:3px}
textarea{width:100%;min-height:142px;resize:vertical;padding:13px 14px;border-radius:14px;background:var(--code);border:1.5px solid var(--line);color:inherit;font:.85rem/1.55 ui-monospace,Consolas,monospace;overflow-wrap:anywhere}
input{accent-color:var(--red);width:18px;height:18px;margin:0 3px 0 0}
#html-status:empty{display:none}.framed{background:transparent;background-image:none}.framed main{display:block;padding:0;max-width:420px;min-height:0}
.framed #card{box-shadow:none}.framed #install{padding:14px;background:var(--bg);border-radius:18px}.framed .intro{display:none}.framed h2{font-size:1.35rem}
.framed #question{font-size:1.45rem;padding:14px 18px 8px}
[hidden]{display:none!important}
@media(prefers-reduced-motion:reduce){button{transition:none}}
@media(max-width:760px){main{grid-template-columns:minmax(0,1fr);max-width:452px;padding:16px;align-content:start}}
@media(max-width:385px){header{padding:12px 14px}h1{font-size:1.14rem}#question,.framed #question{font-size:1.38rem;padding:14px 14px 8px}#extra{margin:0 14px 4px}.actions{padding:4px 14px 0}footer{padding:0 14px}button{padding:8px 6px;font-size:.875rem}}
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
