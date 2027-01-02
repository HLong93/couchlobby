import { escapeHtml } from './markup.ts';
import { DEFAULT_PIVOT_INPUT, recommendPivotPlan } from '../public/js/vs-gartic-pivot.js';

export const vsGarticPhonePath = '/vs-gartic-phone/';

const faq: Array<[string, string]> = [
  [
    'Is CouchLobby free like Gartic Phone?',
    'Yes. All 100 original CouchLobby games and 8 daily puzzles are free, and free live rooms support up to 16 active players (including the host). The optional Weekend Party Pass is $4.99 once for 72 hours (no renewal) only if you want to open a new room for 17–32 active players.',
  ],
  [
    'When should we just stay on Gartic Phone?',
    'If your group wants a dedicated night of telephone-style drawing chains, animation replays, and nothing else, stay on Gartic Phone—it is free, runs in the browser, and offers both anonymous and signed-in entry.',
  ],
  [
    'What are the best CouchLobby alternatives to Gartic Phone?',
    'For drawing chains, start with Sketch Relay (4–12 players) or fast-paced Quick Sketch (2–12 players). When non-drawers want a turn without sketching, switch to Word Mole (3–12 players) or Mind Dial (2–16 players).',
  ],
  [
    'Can we keep the same room code when switching games?',
    'No. Switching from a drawing round to a non-drawing game means opening the next game inside CouchLobby—we do not promise automatic room migration across games or importing rooms from Gartic Phone.',
  ],
  [
    'Can we play with just one phone around the table?',
    'Yes, for games that support pass-and-play—including Word Mole, Mind Dial, Five-Sec Doodle, and Fake Stroke. Browse our one-phone pass-and-play collection when guests would rather put extra phones away.',
  ],
  [
    'How do privacy and age requirements compare?',
    'Gartic Phone’s published privacy policy notes device identifiers, session counts/duration, and ad interactions; its terms require users to be at least 16 and meet local digital consent age. CouchLobby is not marketed as a way to bypass age rules. In CouchLobby, local preferences can stay on your device, and live room state expires after four hours of inactivity.',
  ],
];

function renderRoundCard(round: {
  label: string;
  href: string;
  rulesHref: string;
  name: string;
  playerRange: string;
  duration: string;
  reason: string;
}): string {
  return `<article class="pivot-round-card">
    <div class="pivot-round-top">
      <span class="pivot-round-label">${escapeHtml(round.label)}</span>
      <span class="pivot-round-meta">${escapeHtml(round.playerRange)} · ${escapeHtml(round.duration)}</span>
    </div>
    <h3 class="pivot-round-title"><a href="${escapeHtml(round.href)}">${escapeHtml(round.name)}</a></h3>
    <p class="pivot-round-reason">${escapeHtml(round.reason)}</p>
    <div class="pivot-round-links">
      <a class="pivot-play-link" href="${escapeHtml(round.href)}">Open ${escapeHtml(round.name)} &rarr;</a>
      <a class="pivot-rules-link" href="${escapeHtml(round.rulesHref)}">Rules</a>
    </div>
  </article>`;
}

export function renderGarticPhoneComparison(origin: string): {
  title: string;
  description: string;
  canonical: string;
  schema: unknown[];
  body: string;
} {
  const canonical = `${origin}${vsGarticPhonePath}`;
  const headline = 'CouchLobby vs Gartic Phone: What happens after round one?';
  const title = 'CouchLobby vs Gartic Phone: Drawing Rounds & Beyond';
  const description =
    'Looking for a Gartic Phone alternative when non-drawers want to switch games? Compare free browser drawing rounds, pass-and-play options, and no-download party lineups.';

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
      '@type': 'FAQPage',
      url: canonical,
      mainEntity: faq.map(([name, text]) => ({
        '@type': 'Question',
        name,
        acceptedAnswer: { '@type': 'Answer', text },
      })),
    },
  ];

  const defaultPlan = recommendPivotPlan(DEFAULT_PIVOT_INPUT);

  const actions = `<form class="host-actions" action="${vsGarticPhonePath}" method="post">
    <button class="cta" type="submit">Start a free room &rarr;</button>
    <a class="cta cta-ghost" href="/pricing">See host pricing</a>
  </form>`;

  const body = `<main class="compare"><article>
      <div class="host-choice">
        <div>
          <div class="kicker">A host’s guide by CouchLobby</div>
          <h1>${escapeHtml(headline)}</h1>
          <p class="lead">Gartic Phone is free, fast, and great for dedicated telephone-style drawing chains. CouchLobby is built for the moment after round one—when a friend who hates drawing asks to switch to word bluffing, spectrum clues, or one-phone pass-and-play without leaving the browser.</p>
          ${actions}
        </div>
        <aside class="pass-stub" aria-label="CouchLobby free tier and optional pass">
          <strong>Free Browser Lobby</strong>
          <div class="price">$0 <small>/ 100 games</small></div>
          <p>Free live rooms fit up to 16 active players (including the host). No download required.</p>
          <div>Optional $4.99 Weekend Party Pass (72 hours, one-time, no renewal) opens a new room for 17–32 active players. Individual game limits still apply.</div>
        </aside>
      </div>

      <section class="pivot-picker" aria-labelledby="pivotPickerTitle">
        <div class="pivot-picker-head">
          <div class="kicker">Interactive planner</div>
          <h2 id="pivotPickerTitle">2-Round Party Pivot Picker</h2>
          <p>Pick your headcount, whether anyone prefers not to draw, and how many phones are on the table to generate a free two-round plan.</p>
        </div>

        <form id="pivotForm" class="pivot-controls" action="${vsGarticPhonePath}" method="get">
          <div class="pivot-field">
            <div class="pivot-label-row">
              <label for="pivotPlayers">Players at your table or call</label>
              <span id="pivotPlayersValue" class="pivot-value-pill" aria-live="polite">${defaultPlan.input.players} players</span>
            </div>
            <div class="pivot-range-row">
              <input id="pivotPlayers" name="players" type="range" min="2" max="32" step="1" value="${defaultPlan.input.players}" />
              <input id="pivotPlayersNum" type="number" min="2" max="32" step="1" value="${defaultPlan.input.players}" aria-label="Exact player count (2 to 32)" />
            </div>
            <div class="pivot-presets" role="group" aria-label="Quick player count presets">
              ${[4, 6, 10, 16, 24]
                .map(
                  (n) =>
                    `<button type="button" class="pivot-preset${n === defaultPlan.input.players ? ' is-active' : ''}" data-player-preset="${n}" aria-pressed="${n === defaultPlan.input.players ? 'true' : 'false'}">${n}</button>`
                )
                .join('')}
            </div>
          </div>

          <fieldset class="pivot-field">
            <legend>Who wants to draw?</legend>
            <div class="pivot-segmented">
              <label class="pivot-option">
                <input type="radio" name="groupMix" value="mixed" checked />
                <span>Includes non-drawers</span>
              </label>
              <label class="pivot-option">
                <input type="radio" name="groupMix" value="drawers" />
                <span>Everyone wants to draw</span>
              </label>
              <label class="pivot-option">
                <input type="radio" name="groupMix" value="no-drawing" />
                <span>Skip drawing completely</span>
              </label>
            </div>
          </fieldset>

          <fieldset class="pivot-field">
            <legend>Phones on the table</legend>
            <div class="pivot-segmented">
              <label class="pivot-option">
                <input type="radio" name="phones" value="multiple" checked />
                <span>Everyone has a phone / browser</span>
              </label>
              <label class="pivot-option">
                <input type="radio" name="phones" value="one" />
                <span>1 shared phone (pass-and-play)</span>
              </label>
            </div>
          </fieldset>
        </form>

        <div id="pivotOutput" class="pivot-output" aria-live="polite">
          <p class="pivot-plan-headline">${escapeHtml(defaultPlan.headline)}</p>
          <div class="pivot-room-badge">${escapeHtml(defaultPlan.roomBadge)}</div>
          ${defaultPlan.capNote ? `<p class="pivot-cap-note">${escapeHtml(defaultPlan.capNote)}</p>` : ''}
          <div class="pivot-rounds">
            ${renderRoundCard(defaultPlan.round1)}
            ${renderRoundCard(defaultPlan.round2)}
          </div>
          <div class="pivot-foot">
            <p class="pivot-switch-note">${escapeHtml(defaultPlan.switchNote)}</p>
            <a class="pivot-secondary-link" href="${escapeHtml(defaultPlan.secondaryLink.href)}">${escapeHtml(defaultPlan.secondaryLink.label)}</a>
          </div>
        </div>
      </section>

      <table>
        <caption>CouchLobby vs Gartic Phone at a glance</caption>
        <thead>
          <tr><th scope="col">CouchLobby</th><th scope="col">Gartic Phone</th></tr>
        </thead>
        <tbody>
          <tr><th colspan="2" scope="rowgroup">Price &amp; sign-in</th></tr>
          <tr>
            <td>100 original browser games and 8 daily puzzles are free; free live rooms fit up to 16 active players (including the host). Optional $4.99 Weekend Party Pass (72 hours, one-time, no renewal) requires Google sign-in in the purchasing browser and unlocks new 17–32 player rooms.</td>
            <td>Free to start in a browser with anonymous or signed-in entry; no mandatory payment shown on the Gartic Phone entry screen. This comparison covers Gartic Phone only, not other Gartic products.</td>
          </tr>
        </tbody>
        <tbody>
          <tr><th colspan="2" scope="rowgroup">Best-fit game loop</th></tr>
          <tr>
            <td>Drawing chains (<a href="/sketch-relay">Sketch Relay</a>, <a href="/quick-sketch">Quick Sketch</a>) plus word bluffing, spectrum dials, trivia, and daily puzzles in one browser lobby.</td>
            <td>Dedicated write-a-sentence, draw-the-chain, and watch-the-replay telephone drawing sessions with multiple drawing presets.</td>
          </tr>
        </tbody>
        <tbody>
          <tr><th colspan="2" scope="rowgroup">Non-drawers &amp; one-phone tables</th></tr>
          <tr>
            <td>Pivot to zero-drawing games like <a href="/word-mole">Word Mole</a> (3–12) or <a href="/mind-dial">Mind Dial</a> (2–16), or pass one phone with <a href="/collections/one-phone-pass-and-play">pass-and-play games</a>.</td>
            <td>Built around every player writing and drawing across their own browser screens rather than non-drawing bluff games or single-phone card passing.</td>
          </tr>
        </tbody>
        <tbody>
          <tr><th colspan="2" scope="rowgroup">Switching games &amp; room limits</th></tr>
          <tr>
            <td>Open a fresh game in CouchLobby for Round 2—we do not promise automatic room migration across games. Individual game player limits still apply (e.g., Sketch Relay is 4–12; Quick Sketch is 2–12).</td>
            <td>Swap presets and modes inside the Gartic Phone drawing format without changing sites. Great when the whole group wants to keep sketching.</td>
          </tr>
        </tbody>
        <tbody>
          <tr><th colspan="2" scope="rowgroup">Privacy &amp; age notes</th></tr>
          <tr>
            <td>Preferences and decks can stay in local browser storage. Temporary live room state and reconnect tokens expire after four hours of inactivity. CouchLobby does not claim to bypass age or consent rules.</td>
            <td>Published <a href="https://garticphone.com/privacy" rel="noopener noreferrer">privacy policy</a> notes possible collection of device identifiers, play counts/duration, and ad interactions; <a href="https://garticphone.com/terms" rel="noopener noreferrer">terms</a> state a minimum age of 16 and local digital consent age.</td>
          </tr>
        </tbody>
      </table>
      <p class="card-meta">For Gartic Phone’s latest modes and rules, visit <a href="https://garticphone.com/" rel="noopener noreferrer">garticphone.com</a>.</p>

      <h2>Six friends, one drawing round, zero awkward sit-outs</h2>
      <p>Start with <a href="/sketch-relay">Sketch Relay</a> (4–12 players) or <a href="/quick-sketch">Quick Sketch</a> (2–12 players) for the classic write-and-draw laugh loop. When the friend who hates drawing asks for a break, open <a href="/word-mole">Word Mole</a> (3–12 players) or <a href="/mind-dial">Mind Dial</a> (2–16 players) in the same browser—no download, no new account. Sitting around a dinner table? Put extra phones away and browse our <a href="/collections/one-phone-pass-and-play">one-phone pass-and-play collection</a>. Switching games opens a fresh room, so it takes about ten seconds to share the next four-letter code.</p>
      <p>If everyone genuinely wants to keep drawing telephone chains all evening, stay on Gartic Phone and enjoy it—we built this guide for mixed-interest game nights.</p>

      <section class="sk-cross-strip" aria-labelledby="gpSkribblStrip">
        <div class="sk-cross-head">
          <div>
            <div class="kicker">Also comparing Skribbl.io?</div>
            <h2 id="gpSkribblStrip">How Skribbl.io compares with Gartic Phone &amp; CouchLobby</h2>
          </div>
          <a class="sk-cross-link" href="/vs-skribbl/">Full CouchLobby vs Skribbl.io guide &rarr;</a>
        </div>
        <div class="sk-cross-grid">
          <div class="sk-cross-item">
            <strong>Drawing-only vs. 100-game pivot</strong>
            <p>Gartic Phone excels at telephone drawing chains and Skribbl.io excels at classic speed Pictionary, while CouchLobby pairs drawing games (<a href="/quick-sketch">Quick Sketch</a>, <a href="/sketch-relay">Sketch Relay</a>) with 90+ word, bluff, and trivia games.</p>
          </div>
          <div class="sk-cross-item">
            <strong>Ads &amp; living-room TV stage</strong>
            <p>Skribbl.io and Gartic Phone are free ad-supported sites. CouchLobby keeps 100 games &amp; 16-player rooms free, with an optional $4.99 one-time 72h Weekend Pass for an ad-free TV stage and Host Control Deck.</p>
          </div>
          <div class="sk-cross-item">
            <strong>Custom inside-joke packs</strong>
            <p>Skip manually typing long comma-separated word lists like Skribbl.io: build a 15-card custom inside-joke pack free on one screen—or push it live to every guest phone with Weekend Pass.</p>
          </div>
        </div>
      </section>

      <section class="studio-anchor-card" aria-labelledby="gpStudioAnchor">
        <div class="studio-anchor-copy">
          <div class="kicker">Turn non-drawers into the loudest players</div>
          <h2 id="gpStudioAnchor">Build a 15-card custom inside-joke pack in 10 seconds</h2>
          <p>Drop up to five PG group moments into the AI Custom Party Pack Studio for free Trivia, Split Dilemma, and Hot-Take Court cards—ready to read aloud free or push live to phones with the optional $4.99 Weekend Pass (72h, no renewal).</p>
        </div>
        <a class="cta cta-gold-inline" href="/#clAiPartyPackStudio">Build Custom AI Pack &rarr;</a>
      </section>

      <h2>Questions hosts ask</h2>
      ${faq.map(([q, a]) => `<details><summary>${escapeHtml(q)}</summary><p>${escapeHtml(a)}</p></details>`).join('\n')}

      <h2>Start with the free room</h2>
      <p>Pick a lineup that includes every seat at the table. Comparing other options too? See <a href="/vs-skribbl/">CouchLobby vs Skribbl.io</a> or <a href="/vs-jackbox/">CouchLobby vs Jackbox</a>.</p>
      ${actions}
      <p class="card-meta disclosure">CouchLobby publishes this independent comparison focused specifically on Gartic Phone (not other Gartic products). Gartic Phone and Gartic are trademarks of their respective owners (Onrizon), and skribbl.io is a trademark of its respective owner, used here only to identify the products being compared (nominative fair use). CouchLobby is not affiliated with, sponsored by, or endorsed by Gartic Phone, Onrizon, or skribbl.io.</p>
    </article></main>`;

  return { title, description, canonical, schema, body };
}
