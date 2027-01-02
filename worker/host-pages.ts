import { helpArticles, topics } from "../src/content/help.ts";
import { escapeHtml } from "./html.ts";

// Only the reviewed, local help links are rich text. The same copy feeds the
// readable HTML and the plain-text answers in the server-rendered FAQ graph.
const localLink = /\[([^\]\n]+)\]\((\/(?:privacy|terms|pricing)?)\)/g;
function inline(text: string): string {
  return escapeHtml(text).replace(localLink, '<a href="$2">$1</a>');
}

function faq(entries: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org", "@type": "FAQPage",
    mainEntity: entries.map(({ question, answer }) => ({
      "@type": "Question", name: question,
      acceptedAnswer: { "@type": "Answer", text: answer.replace(localLink, "$1") },
    })),
  };
}

export function helpCenter() {
  const schema = faq(helpArticles.map(a => ({
    question: a.question,
    answer: [a.quick, ...a.steps.map((s, i) => `${i + 1}. ${s}`), a.heading, ...a.notes].join("\n\n"),
  })));
  const filters = Object.entries({ all: "All topics", ...topics }).map(([key, label]) =>
    `<button type="button" data-filter="${key}" aria-pressed="${key === "all"}" aria-controls="hc-results">${escapeHtml(label)}</button>`
  ).join("");
  const rows = helpArticles.map(a => `
    <details id="${a.slug}" data-category="${a.category}" data-contact="${escapeHtml(a.contact)}">
      <summary><span>${escapeHtml(a.question)}</span></summary>
      <div class="answer">
        <p class="quick">${inline(a.quick)}</p>
        <ol>${a.steps.map(s => `<li>${inline(s)}</li>`).join("")}</ol>
        <h3>${escapeHtml(a.heading)}</h3>
        ${a.notes.map(s => `<p>${inline(s)}</p>`).join("")}
      </div>
      <div class="answer-links"><a href="#${a.slug}">Link to this answer</a><a href="#hc-support">Support options</a></div>
    </details>`).join("");
  return {
    title: "CouchLobby Help Center | Rooms, TV, Phones & Weekend Pass",
    description: "Find answers about hosting, joining on a phone, casting to a TV, player limits, privacy, Weekend Party Pass receipts and refunds. Contact CouchLobby support.",
    schema,
    body: `<main class="hc-root">
      <h1>CouchLobby help center</h1>
      <div id="hc-tools" hidden>
        <label for="hc-search">Search questions and answers</label>
        <div class="search-line">
          <input id="hc-search" type="search" maxlength="128" autocomplete="off" spellcheck="false" data-clarity-mask="true"
            aria-controls="hc-results" placeholder="Try room code, TV or refund">
          <button type="button" id="hc-clear" hidden>Clear</button>
        </div>
        <div class="filters" role="group" aria-label="Filter by category">${filters}</div>
        <a class="skip-support" href="#hc-support">Go to support options</a>
      </div>
      <div class="hc-grid">
        <section aria-labelledby="hc-count">
          <h2 id="hc-count" aria-live="polite" aria-atomic="true">${helpArticles.length} answers</h2>
          <p id="hc-invalid" role="status" hidden>That answer link is no longer available. Search above or choose a topic.</p>
          <div id="hc-empty" hidden><p>Try a shorter word or search all topics.</p><button type="button">Reset search and filters</button></div>
          <div id="hc-results">${rows}</div>
        </section>
        <aside id="hc-support" tabindex="-1" aria-labelledby="hc-title">
          <p id="hc-step">Support</p><h2 id="hc-title" tabindex="-1">What do you need help with?</h2>
          <div id="hc-options"><a href="mailto:hello@couchlobby.com">hello@couchlobby.com</a>
            <p>Leave out room codes, guest details and invitations.</p></div>
        </aside>
      </div>
    </main>`,
  };
}

const remoteQuestions = [
  {
    question: "Do I need a Zoom, Google Meet or Microsoft Teams integration?",
    answer: "No. Run the meeting and the game side by side. The call carries the conversation and the browser handles the room. You do not need to install a meeting add-on to play Word Mole.",
  },
  {
    question: "Can people join from one laptop without a phone?",
    answer: "Yes. Try the game in a separate browser tab and keep the meeting audio connected. Read the code aloud as well as posting it so nobody has to keep switching tabs to find it.",
  },
  {
    question: "What if fourteen teammates want to play?",
    answer: "Choose a game that covers fourteen active players, such as Split Dilemma, or split into two smaller Word Mole groups with separate calls and room codes. Give both groups the same return time and a named host.",
  },
  {
    question: "Should we record the icebreaker for absent teammates?",
    answer: "Ask first and follow workplace policy. Leaving the game out of the recording is often simpler. Share a short written invitation for the next session rather than circulating private clues or clips of colleagues.",
  },
];

export function remoteTeams() {
  return {
    title: "Browser Icebreakers for Remote Teams | CouchLobby",
    description: "Run a short Word Mole icebreaker alongside Zoom, Google Meet or Microsoft Teams. Share a room code, keep clues private and give remote teammates an easy way to join.",
    schema: faq(remoteQuestions),
    body: `<main class="remote">
      <div class="remote-hero">
        <div>
          <h1>Get the team talking before anyone opens the sprint board</h1>
          <p>Give everyone a small mystery to solve instead of asking the newest engineer to share a fun fact. Play alongside Zoom, Google Meet or Microsoft Teams.</p>
          <form method="post" action="/for-remote-teams/">
            <button class="cta" type="submit">Start a free room</button>
            <a href="/word-mole">Try Word Mole first</a>
          </form>
        </div>
      </div>
      <div class="remote-guide">
        <section>
          <h2>One call, one room code, no new app</h2>
          <ol>
            <li><strong>Keep the call open for audio.</strong> Start a room and share its four-character code in the private meeting chat. Teammates can join from a phone or another tab without registering.</li>
            <li><strong>Pick <a href="/word-mole/rules">Word Mole</a> for 3–12 players.</strong> Allow 5–10 minutes plus time to join. Stop screen sharing before anyone opens a private card.</li>
            <li><strong>Give one clue each.</strong> Post the speaking order, take a vote and ask which clue gave the bluff away. Close the game before sharing your work screen again.</li>
          </ol>
        </section>
        <section>
          <h2>Three ways to open a distributed meeting</h2>
          <h3>A standup with a new teammate</h3>
          <p>Ask a regular teammate to model the first clue. Put the newcomer near the middle of the order so they can hear a few examples. If someone makes an obscure reference to an internal project, ask for a version a visitor could understand.</p>
          <p>Try this introduction: “We’re playing one short guessing game before updates. Your card stays private. Give a clue without saying the answer. If you’d rather listen, that’s fine too. I’ll tell you when it’s your turn.”</p>
          <h3>A hybrid retro where the office usually wins the conversation</h3>
          <p>Use one live microphone in the conference room. Alternate between the office and remote players, leaving a pause for audio delay. Offer to read typed clues aloud. Keep that same order for the first retro question.</p>
          <h3>A Friday social across time zones</h3>
          <p>It’s breakfast for one group and the end of a long workday for another. Try <a href="/split-dilemma">Split Dilemma</a> if a simultaneous choice sounds easier than inventing clues. Ask who guessed the split differently. Explanations are optional.</p>
          <p>Set a finish time before the first choice. Catch up late arrivals between rounds, and offer a second round only after people who need to leave have had a clean exit.</p>
          <p>Need more short formats? Browse our <a href="/guides/5-minute-team-building-games">5-minute virtual team building games</a>, <a href="/guides/games-to-play-on-zoom">quick Zoom games guide</a>, or the <a href="/collections/zoom-office-icebreakers">video-call icebreakers collection</a>.</p>
        </section>
        <section class="invite">
          <h2>A host note to paste into the invite</h2>
          <blockquote>“We’ll start with a short optional browser game. Stay on this call for audio. You can use another tab or a phone to play, and I’ll share the room code in chat. Cameras are optional. If you’re on a restricted device or just want to watch, come as you are.”</blockquote>
          <p>Try the game on an approved device first. If workplace policy restricts access, use a spoken warmup instead.</p>
        </section>
        <section>
          <h2>A graceful exit when the meeting runs late</h2>
          <p>Agree on the cutoff with the meeting owner before you open a room. If a production incident takes the first part of the call, tell everyone you are saving the round for another day. If the group has already joined, give people a moment to close their tabs before sharing a work screen.</p>
        </section>
        <section>
          <h2>Remote host questions</h2>
          ${remoteQuestions.map(q => `<details><summary>${escapeHtml(q.question)}</summary><p>${escapeHtml(q.answer)}</p></details>`).join("")}
        </section>
        <section class="pass-note">
          <h2>Planning a bigger Friday game?</h2>
          <p>Free rooms hold up to 16 active players. The optional Weekend Party Pass costs $4.99 once for 72 hours from payment, with no automatic renewal. Start a new room in the purchasing browser for up to 32 active players. Each game still has its own player range.</p>
          <a class="cta" href="/pricing">See Weekend Pass details</a>
          <a href="/help/#active-player-count">Check player limits</a>
        </section>
      </div>
    </main>`,
  };
}
