import { escapeHtml } from './markup.ts';

export const vsSkribblPath = '/vs-skribbl/';

const faq: Array<[string, string]> = [
  [
    'Do my friends need to download an app or create an account to join CouchLobby?',
    'No. Guests just enter a 4-letter room code in their phone or laptop browser — zero installs and zero guest registration. (Only a host purchasing an optional $4.99 Weekend Pass signs in with Google at checkout.)',
  ],
  [
    'Which CouchLobby game is closest to skribbl.io?',
    'Start with Quick Sketch for classic timed drawing and guessing (2–12 players). When you want a twist, try Sketch Relay (drawing telephone, 4–12 players), Fake Stroke (hidden impostor drawing, 4–10 players), or Blind Canvas (invisible ink until you lift your finger, 2–10 players).',
  ],
  [
    'How many people can play for free?',
    'All 100 games and 8 daily puzzles are 100% free for rooms up to 16 active players (subject to each individual game’s player range). If you’re hosting a larger gathering of 17–32 players, the optional $4.99 one-time 72h Weekend Pass expands newly created rooms for 72 hours with no auto-renewal.',
  ],
  [
    'Is CouchLobby safe for work Zoom calls and family nights?',
    'Yes. Default decks are PG family- and workplace-safe, and quick rounds like Icebreaker Wheel or Two Facts One Fib wrap up cleanly in under five minutes.',
  ],
];

export function renderSkribblComparison(origin: string): {
  title: string;
  description: string;
  canonical: string;
  schema: unknown[];
  body: string;
} {
  const canonical = `${origin}${vsSkribblPath}`;
  const headline = 'A Free Skribbl.io Alternative for When Half the Group Wants Something Beyond Drawing';
  const title = 'Best Skribbl.io Alternative Free (No Download, 100 Games) | CouchLobby';
  const description =
    'Looking for a free skribbl.io alternative with no download? Start with Quick Sketch or Sketch Relay, then pivot to 95+ word & deduction games in one browser lobby. Free up to 16 players.';

  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline,
      description,
      mainEntityOfPage: canonical,
      author: { '@type': 'Organization', name: 'CouchLobby', url: `${origin}/` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'CouchLobby', item: `${origin}/` },
        { '@type': 'ListItem', position: 2, name: 'CouchLobby vs Skribbl.io', item: canonical },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      url: canonical,
      mainEntity: faq.map(([name, text]) => ({
        '@type': 'Question',
        name,
        acceptedAnswer: { '@type': 'Answer', text },
      })),
    },
  ];

  const actions = `<div class="host-actions">
    <a class="cta sk-cta-primary" href="/quick-sketch">Play Quick Sketch free now &rarr;</a>
    <form action="${vsSkribblPath}" method="post">
      <button class="cta cta-ghost sk-room-btn" type="submit">Start a free room</button>
    </form>
    <a class="cta cta-ghost" href="/collections/one-phone-pass-and-play">Browse 1-phone &amp; group games</a>
  </div>`;

  const body = `<main class="compare"><article>
      <div class="host-choice">
        <div>
          <div class="kicker">Independent comparison by CouchLobby</div>
          <h1>${escapeHtml(headline)}</h1>
          <p class="lead">skribbl.io nails classic draw-and-guess in a private room. The hiccup hits twenty minutes in: someone hates drawing on a phone screen, another person wants a word or bluffing round, or your Zoom call has more than 20 people. CouchLobby gives your group <a href="/quick-sketch">Quick Sketch</a>, <a href="/sketch-relay">Sketch Relay</a>, <a href="/fake-stroke">Fake Stroke</a>, and 95+ other zero-install browser games under one clean roof — free for up to 16 players.</p>
          ${actions}
          <p class="card-meta sk-micro">100% free core play &amp; 8 daily puzzles. No app install or guest signup. Optional $4.99 one-time 72h Weekend Pass for 17–32 player rooms.</p>
        </div>
        <aside class="pass-stub" aria-label="CouchLobby free tier and optional pass">
          <strong>100 Free Browser Games</strong>
          <div class="price">$0 <small>/ up to 16 players</small></div>
          <p>Drawing twists, word deduction, trivia, and 1-phone pass-and-play — no app install or guest account.</p>
          <div>Optional $4.99 one-time 72h Weekend Pass (no renewal) expands newly created rooms to 17–32 active players. Individual game caps still apply.</div>
        </aside>
      </div>

      <h2>Why Groups Look Beyond Skribbl.io Mid-Game Night</h2>
      <p>Let’s be fair first: skribbl.io is already free, runs in a browser, and supports private rooms with custom word lists. You don’t need to leave skribbl.io if everyone at the table only wants straight Pictionary-style guessing for an hour.</p>
      <p>Most hosts look for a skribbl.io alternative when one of four things happens:</p>
      <ol class="sk-pain-grid">
        <li class="sk-pain-card">
          <h3>Non-drawers check out after two rounds</h3>
          <p>Not everyone wants to sketch on a tiny mobile screen — and when you switch websites mid-hangout, half the group wanders off.</p>
        </li>
        <li class="sk-pain-card">
          <h3>You want drawing twists, not only timed guessing</h3>
          <p>Sometimes the room wants drawing telephone (<a href="/sketch-relay">Sketch Relay</a>), hidden-impostor drawing (<a href="/fake-stroke">Fake Stroke</a>), or invisible-ink chaos (<a href="/blind-canvas">Blind Canvas</a>).</p>
        </li>
        <li class="sk-pain-card">
          <h3>Distracting page clutter &amp; workplace calls</h3>
          <p>Hosting a Friday Zoom icebreaker or family game night works smoother with PG-safe default decks and a clean screen-share layout.</p>
        </li>
        <li class="sk-pain-card">
          <h3>One-phone living-room nights</h3>
          <p>If you’re around a dinner table or on spotty cabin Wi-Fi, passing one phone around beats making eight guests join an online lobby.</p>
        </li>
      </ol>

      <table>
        <caption>CouchLobby vs. Skribbl.io at a Glance</caption>
        <thead>
          <tr><th scope="col">CouchLobby</th><th scope="col">skribbl.io</th></tr>
        </thead>
        <tbody>
          <tr><th colspan="2" scope="rowgroup">Core gameplay</th></tr>
          <tr>
            <td><strong>100 original browser games + 8 daily puzzles</strong> — drawing (<a href="/quick-sketch">Quick Sketch</a>, <a href="/sketch-relay">Sketch Relay</a>, <a href="/fake-stroke">Fake Stroke</a>, <a href="/blind-canvas">Blind Canvas</a>), word deduction (<a href="/word-mole">Word Mole</a>, <a href="/agent-grid">Agent Grid</a>), spectrum (<a href="/mind-dial">Mind Dial</a>), trivia &amp; icebreakers.</td>
            <td>Dedicated <strong>draw-and-guess</strong> game with timed rounds and letter hints.</td>
          </tr>
        </tbody>
        <tbody>
          <tr><th colspan="2" scope="rowgroup">Private rooms &amp; guest signup</th></tr>
          <tr>
            <td>Free 4-letter room code, zero app download, zero guest account required.</td>
            <td>Free private rooms, zero app download, zero account required.</td>
          </tr>
        </tbody>
        <tbody>
          <tr><th colspan="2" scope="rowgroup">Custom word lists</th></tr>
          <tr>
            <td>Built-in PG family &amp; workplace-safe decks across 100 games.</td>
            <td>Strong built-in custom word list feature for private drawing rooms.</td>
          </tr>
        </tbody>
        <tbody>
          <tr><th colspan="2" scope="rowgroup">1-phone pass-and-play mode</th></tr>
          <tr>
            <td>Yes — many games (including <a href="/fake-stroke">Fake Stroke</a>, <a href="/blind-canvas">Blind Canvas</a>, <a href="/word-mole">Word Mole</a>) run on <strong>one shared phone</strong> with zero Wi-Fi juggling.</td>
            <td>Multi-device online lobby only (each player needs their own screen).</td>
          </tr>
        </tbody>
        <tbody>
          <tr><th colspan="2" scope="rowgroup">Group size &amp; pricing</th></tr>
          <tr>
            <td><strong>100% free</strong> for all 100 games up to <strong>16 active players</strong>; optional <strong>$4.99 one-time 72h Weekend Pass</strong> unlocks newly created rooms up to <strong>32 players</strong> (individual games keep their own optimal caps; no subscription).</td>
            <td>Free to play (ad-supported; private rooms cap around 20 players).</td>
          </tr>
        </tbody>
        <tbody>
          <tr><th colspan="2" scope="rowgroup">Screen-share &amp; Zoom fit</th></tr>
          <tr>
            <td>Designed for living-room TVs and Zoom/Discord calls with quick 5-minute warmups like <a href="/icebreaker-wheel/">Icebreaker Wheel</a> and <a href="/for-remote-teams/">remote team play</a>.</td>
            <td>Works on calls when everyone opens their own browser tab.</td>
          </tr>
        </tbody>
      </table>

      <h2>A Zero-Stall 25-Minute Game Night Lineup (Zero Downloads)</h2>
      <p>Instead of playing five identical rounds of timed drawing until energy drops, here’s how hosts rotate in CouchLobby:</p>
      <div class="sk-lineup-grid">
        <article class="pivot-round-card">
          <div class="pivot-round-top">
            <span class="pivot-round-label">Warm-up · 6 min</span>
            <span class="pivot-round-meta">2–12 players</span>
          </div>
          <h3 class="pivot-round-title"><a href="/quick-sketch">Quick Sketch</a></h3>
          <p class="pivot-round-reason">Fast classic draw-and-guess right in the browser to get everyone laughing in under a minute.</p>
          <div class="pivot-round-links">
            <a class="pivot-play-link" href="/quick-sketch">Open Quick Sketch &rarr;</a>
            <a class="pivot-rules-link" href="/quick-sketch/rules">Rules</a>
          </div>
        </article>
        <article class="pivot-round-card">
          <div class="pivot-round-top">
            <span class="pivot-round-label">Twist round · 8 min</span>
            <span class="pivot-round-meta">4–12 players</span>
          </div>
          <h3 class="pivot-round-title"><a href="/sketch-relay">Sketch Relay</a> or <a href="/fake-stroke">Fake Stroke</a></h3>
          <p class="pivot-round-reason">Watch a prompt derail through telephone drawings, or spot the one player secretly faking their stroke on a shared canvas.</p>
          <div class="pivot-round-links">
            <a class="pivot-play-link" href="/sketch-relay">Open Sketch Relay &rarr;</a>
            <a class="pivot-rules-link" href="/fake-stroke">Try Fake Stroke</a>
          </div>
        </article>
        <article class="pivot-round-card">
          <div class="pivot-round-top">
            <span class="pivot-round-label">Non-drawer pivot · 8 min</span>
            <span class="pivot-round-meta">2–16 players</span>
          </div>
          <h3 class="pivot-round-title"><a href="/word-mole">Word Mole</a> or <a href="/mind-dial">Mind Dial</a></h3>
          <p class="pivot-round-reason">Put the stylus away and switch straight to secret-word social deduction or dial-guessing clues — works via room code or 1-phone pass-and-play.</p>
          <div class="pivot-round-links">
            <a class="pivot-play-link" href="/word-mole">Open Word Mole &rarr;</a>
            <a class="pivot-rules-link" href="/mind-dial">Try Mind Dial</a>
          </div>
        </article>
      </div>

      <h2>When to Stick with Skribbl.io vs. Switch to CouchLobby</h2>
      <div class="sk-decision-grid">
        <div class="sk-decision-card">
          <h3>Stick with skribbl.io if:</h3>
          <ul>
            <li>Your group specifically wants <strong>pure timed draw-and-guess with a custom inside-joke word list</strong> and nobody wants to switch game genres.</li>
          </ul>
        </div>
        <div class="sk-decision-card is-couchlobby">
          <h3>Switch to CouchLobby if:</h3>
          <ul>
            <li>You want <strong>multiple drawing twists</strong> (<a href="/quick-sketch">Quick Sketch</a>, <a href="/sketch-relay">Sketch Relay</a>, <a href="/fake-stroke">Fake Stroke</a>, <a href="/blind-canvas">Blind Canvas</a>) plus instant pivots to word, bluffing, and trivia games without hunting for a new website.</li>
            <li>You’re hosting a <strong>Zoom/Discord team event</strong> or mixed-age family night and want PG-safe default decks and clean screen-sharing (see <a href="/two-facts-one-fib">Two Facts One Fib</a> and <a href="/agent-grid">Agent Grid</a>).</li>
            <li>You’re sitting around one table and want <a href="/collections/one-phone-pass-and-play">1-phone pass-and-play</a> so guests can put extra phones away.</li>
            <li>You’re hosting a <strong>17–32 person party</strong> and want a simple <strong>$4.99 one-time 72h Weekend Pass</strong> instead of a monthly event-platform subscription.</li>
          </ul>
        </div>
      </div>

      <h2>Frequently Asked Questions</h2>
      ${faq.map(([q, a]) => `<details><summary>${escapeHtml(q)}</summary><p>${escapeHtml(a)}</p></details>`).join('\n')}

      <h2>Start With Quick Sketch — Keep 99 More Games Ready When the Room Shifts</h2>
      <p>Open a free room in seconds on phones, laptops, or a living-room TV. No downloads, no guest signups. Comparing other options too? Read <a href="/vs-gartic-phone/">CouchLobby vs Gartic Phone</a> or <a href="/vs-jackbox/">CouchLobby vs Jackbox</a>.</p>
      <div class="host-actions">
        <a class="cta sk-cta-primary" href="/quick-sketch">Launch Quick Sketch Free &rarr;</a>
        <a class="cta cta-ghost" href="/pricing">See Weekend Pass ($4.99 Once, 72h)</a>
      </div>

      <p class="card-meta disclosure">Disclosure: We publish CouchLobby. This independent comparison reflects publicly visible features of skribbl.io as of January 2027. skribbl.io is the trademark of its respective owner and is used solely to identify the service; CouchLobby is not affiliated with, sponsored by, or endorsed by skribbl.io.</p>
    </article></main>`;

  return { title, description, canonical, schema, body };
}
