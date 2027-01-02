export const wheelPath = '/icebreaker-wheel/';

export const decks = {
  'Remote Standup': [
    'What tiny win deserves a round of applause today?',
    'Which keyboard shortcut would you put on a coffee mug?',
    'What would the weather forecast say about your day so far?',
    'What’s one task that’s more fun with a teammate?',
    'Which sound would you pick for a finished task?',
    'What’s your go-to break between video calls?',
    'What would you name a café for remote workers?',
    'What’s one thing a great handoff always includes?',
    'Which everyday object deserves a mute button?',
    'What’s a small change that makes a meeting easier to join?',
    'Where would you put a virtual window in your workspace?',
    'If today had a progress bar, what would fill it up?',
    'Which emoji could replace a whole sentence in chat?',
    'What’s worth keeping on a sticky note this week?',
    'What’s one thing you’d happily let a friendly robot do?',
    'Which five-minute task makes the rest of your day easier?',
  ],
  'New Team Onboarding': [
    'What’s something you could teach us in two minutes?',
    'Which three links belong in a new teammate’s welcome note?',
    'What’s your favorite way to learn a new tool?',
    'What snack would you put in a first-day welcome box?',
    'Which fictional character would make a great mentor?',
    'When you’re learning something, do you sketch, take notes or dive in?',
    'What’s a friendly way to ask for a second opinion?',
    'What’s one question a new teammate should always feel free to ask?',
    'What would you put on the cover of our team handbook?',
    'What’s a hobby you’d enjoy trying for an afternoon?',
    'What makes a welcome message feel personal?',
    'If our team had a mascot, what would it be good at?',
    'What’s a small kindness that makes a first week easier?',
    'What kind of puzzle do you enjoy solving with other people?',
    'Which is more useful on day one: a map, a glossary or a buddy?',
    'What’s one topic you could recommend a good book or video about?',
  ],
  'Friday Fun': [
    'What title would you give this week’s blooper reel?',
    'Which animal would be the best weekend tour guide?',
    'What’s a highly underrated pizza topping?',
    'If Friday had a theme tune, what instrument would play it?',
    'Which tiny inconvenience would you ban for the weekend?',
    'What would you enter in a very low-stakes world championship?',
    'Which two snacks should team up to make a new flavor?',
    'What would you name a boat that never leaves the dock?',
    'What’s the best use of an unexpected free hour?',
    'Which chore would be better as an Olympic sport?',
    'If you could borrow one movie prop for a day, which would you pick?',
    'What’s the first exhibit in a museum of ordinary things?',
    'Which breakfast food deserves a spot on the dinner menu?',
    'What would a cloud put on its business card?',
    'Which imaginary holiday should we celebrate next Friday?',
    'What’s a small treat that feels like a big celebration?',
  ],
  'House Party': [
    'Which board game would make a great TV show?',
    'What’s the one snack you’d save a spot for on a crowded table?',
    'What would you call a band made up of kitchen utensils?',
    'Which room would you turn into a secret passage?',
    'What’s a good opening song for a living room dance floor?',
    'Which fictional place would you rent for a party?',
    'What’s the best game to play while waiting for pizza?',
    'What would you build with a hundred cardboard boxes?',
    'Which cartoon sound effect should a doorbell make?',
    'What’s the most useful thing to bring to a picnic besides food?',
    'Which two animals would make a great comedy duo?',
    'What’s a food you think tastes better the next day?',
    'If this party had a signature drink, what would you call it?',
    'What’s a house rule that would make a card game funnier?',
    'Which object in a living room would tell the best stories?',
    'What would you put in a time capsule from tonight?',
  ],
};

const faq = [
  ['How do I use the wheel on Zoom, Slack or Teams?', 'Share this tab on a call, or use Copy question and paste it into chat. Only the host needs to open the wheel. Nobody needs to sign in.'],
  ['Can I add my own icebreaker questions?', 'Yes. Before a round, open Edit questions to add or remove prompts for that deck. New prompts come up first. They stay in this tab and disappear on reload. Copy wheel link shares the blank tool, not your edits.'],
  ['Can I avoid repeats?', 'Keep No repeats on to use every question in the deck before reshuffling. Each deck has its own history in this tab. Turn it off to draw freely.'],
  ['Can we take longer than 90 seconds?', 'Yes. Pause for a good story, then resume when you’re ready. Switching tabs pauses the clock too. The wheel is free to replay as often as you like.'],
];

const icons = [
  'M3 17h18M6 21h12M6 14a6 6 0 0 1 12 0M12 2v3M4 6l2 2m14-2-2 2M2 13h1m18 0h1',
  'M2 20v-2a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5v2M12 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0M16 4a3.5 3.5 0 0 1 0 7M18 14q4 1 4 6',
  'M3 21 8 7l9 9zM6 13l5 5M12 7q-1-4 3-5M17 12q3-2 5 0M16 8l4-4M5 5H4M20 18h1',
  'M2 11l10-9 10 9M5 10v11h5v-7h4v7h5V10',
];
const icon = (d: string) => `<svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;

export function wheelPage(origin: string) {
  const canonical = origin + wheelPath;
  const name = '90-Second Icebreaker Wheel';
  const description = 'Spin a free icebreaker wheel for remote meetings or parties. Get three questions in 90 seconds, add your own and copy prompts to chat. No sign-in needed.';
  const schema = [
    { '@context': 'https://schema.org', '@type': 'SoftwareApplication', name, description, url: canonical,
      applicationCategory: 'EntertainmentApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([question, text]) => ({
      '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text },
    })) },
  ];
  const body = `<main>
    <div class="intro">
      <div><h1>Icebreaker Wheel</h1><p>Three questions in 90 seconds. Share your screen or paste a question into chat.</p></div>
      <button id="share" aria-label="Copy wheel link">${icon('M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2')}Copy wheel link</button>
    </div>
    <noscript>Turn on JavaScript to spin, or use the sample question and hosting guide below.</noscript>
    <script id="decks" type="application/json">${JSON.stringify(decks).replace(/</g, '\\u003c')}</script>
    <fieldset id="topics"><legend class="sr">Choose a question deck</legend>
      ${Object.keys(decks).map((label, i) => `<label><input type="radio" name="topic" value="${label}" ${i ? '' : 'checked'}>${icon(icons[i])}${label}</label>`).join('')}
    </fieldset>
    <section class="stage" aria-label="Play the icebreaker wheel">
      <div class="table" aria-hidden="true">
        <div class="wheel">
          <div id="disc"></div>
          <svg class="hub" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="48" fill="#f5bd57" stroke="#37212a" stroke-width="4"/>
            <circle cx="50" cy="50" r="41" fill="#fff7db" stroke="#825227" stroke-width="1.5"/>
            <g stroke="#37212a" stroke-width="3" stroke-linejoin="round">
              <path d="M64 43Q82 46 77 62L81 72 68 69Q53 74 44 62Z" fill="#69b9a9"/>
              <path d="M27 56C12 39 31 25 46 25S76 39 65 53Q57 64 39 61L24 68Z" fill="#ee7060"/>
            </g>
            <path d="M34 42h1m9 0h1m9 0h1" stroke="#37212a" stroke-width="5" stroke-linecap="round"/>
          </svg>
          <svg class="pin" viewBox="0 0 46 56"><path d="M4 18a19 16 0 0 1 38 0Q42 25 23 53Q4 25 4 18Z" fill="#b32b31" stroke="#37212a" stroke-width="4"/><circle cx="23" cy="17" r="7" fill="#ffda80" stroke="#37212a" stroke-width="3"/></svg>
        </div>
      </div>
      <div class="play">
        <div class="clock-row">
          <span id="clock" role="timer" aria-live="off">01:30</span>
          <div class="progress" aria-hidden="true"><i></i><i></i><i></i></div>
          <span id="step" aria-live="polite">3 × 30 sec</span>
        </div>
        <div class="face" aria-live="polite" aria-atomic="true">
          <span id="label">Sample question</span>
          <p id="question" dir="auto">${decks['Remote Standup'][0]}</p>
        </div>
        <div class="controls">
          <button class="primary" id="spin">${icon('M20 12a8 8 0 1 1-2-5.3L21 10m0-6v6h-6')}<span id="spin-label">Spin the wheel</span></button>
          <button id="pause" hidden>Pause</button><button id="skip" hidden>Skip</button><button id="end" hidden>End</button>
          <button id="copy" hidden>${icon('M9 9h12v12H9zM15 6V3H3v12h3')}Copy question</button>
        </div>
        <div class="settings" id="settings">
          <label><input type="checkbox" id="unique" checked> No repeats</label>
          <button id="edit">${icon('M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4')}Edit questions <span id="count">(16)</span></button>
        </div>
        <p id="pass" hidden>Pass is always fine. One skip per question.</p>
      </div>
    </section>
    <aside id="next" hidden>
      <div><h2>Keep the group together</h2><p>Open the lobby and choose Room to host up to 16 players free.</p><a class="cta" href="/">Open the lobby</a></div>
      <div><h2>Bringing 17–32 players?</h2><p>The Weekend Party Pass unlocks larger new rooms for 72 hours. Pay once, no renewal.</p><a href="/?pass=weekend">Weekend Party Pass · $4.99</a></div>
    </aside>
    <section class="guide" id="run-of-show">
      <h2>How to run a 90-second icebreaker</h2>
      <p>Pick a deck and invite a volunteer. Spin for the first question, then let someone new answer at 30 and 60 seconds. Short answers are welcome, and anyone can pass. Need to settle a close score? Jump to our <a href="/tie-breaker-games-for-adults/">Tie-Breaker Games for Adults</a> 60-second duel decider.</p>
      <h2>Frequently asked questions</h2>
      ${faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}
    </section>
    <dialog id="editor" aria-labelledby="deck-title">
      <form method="dialog"><button class="close" aria-label="Close editor">×</button></form>
      <h2 id="deck-title"></h2><p>Add up to eight of your own. New questions go first and disappear on reload.</p>
      <form id="add"><label for="draft">Your question</label><div><input id="draft" dir="auto" maxlength="160" autocomplete="off" required><button class="primary">Add</button></div></form>
      <div id="error" role="alert"></div><ol id="list"></ol>
      <form method="dialog"><button class="primary">Done</button></form>
    </dialog>
    <dialog id="manual" aria-labelledby="manual-title"><h2 id="manual-title">Select and copy manually</h2><textarea readonly aria-label="Text to copy"></textarea><form method="dialog"><button>Close</button></form></dialog>
    <div id="notice" role="status"></div>
  </main>`;
  return { title: `${name} for Remote Teams | CouchLobby`, description, canonical, schema, body };
}
