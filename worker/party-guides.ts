import { GAMES_REGISTRY } from '../src/data/games-registry.ts';

export const partyGuides = [
  {
    path: '/party-games-for-4-players/', title: 'Party games for 4 players', count: 4,
    label: 'Four players', art: 'word_mole',
    description: 'Four friends, four browser tabs, no installs. Try a secret word, a shared puzzle or a two-against-two debate while dinner cooks.',
    games: ['word-mole', 'single-clue-coop', 'agent-grid', 'split-dilemma'],
    heading: 'A four-seat rotation',
    steps: [
      ['Start with one clue each', 'Choose Word Mole in the lobby. Keep phones angled down. If the word were “beach”, try “towel” rather than “sand”. Let everyone speak before anyone accuses.'],
      ['Give the quiet player a turn', 'Switch to Single Clue Co-op and make them the first guesser. The other three write independently: two matching hints cancel, so aim for something specific.'],
      ['Break a 2–2 tie', 'In Split Dilemma, swap sides and give each pair twenty seconds to defend the answer they didn’t pick. Take a fresh vote instead of appointing a judge.'],
    ],
  },
  {
    path: '/party-games-for-6-to-10-players/', title: 'Party games for 6 to 10 players', count: 8,
    label: '6–10 players', art: 'lounge',
    description: 'Put the lobby on the TV and let guests scan the QR code with their phones. Pick a game that fits the people already on the couch.',
    games: ['place-sleuth', 'night-village', 'majority-mind', 'split-dilemma', 'word-mole'],
    heading: 'Run the room without shouting over it',
    steps: [
      ['Before the doorbell', 'Open a room on the laptop connected to your TV. Enlarge the lobby until the QR code scans from the back seat. Keep the room code visible for anyone without camera access.'],
      ['Six to eight seated', 'Start Place Sleuth. Ask the person across the room a question like “What would you wear here?” Each speaker picks someone who hasn’t answered yet.'],
      ['Nine or ten ready', 'Count joined players before dealing roles in Night Village. Give each person one short defense before the vote. If guests are still drifting in, play Split Dilemma between rounds instead.'],
    ],
  },
  {
    path: '/remote-team-icebreaker-games/', title: 'Remote team icebreaker games', count: 6,
    label: 'Remote teams', art: 'mind_dial',
    description: 'Run a 15-minute icebreaker on Zoom or a Slack huddle. Share a browser room, keep cameras optional and finish with a question everyone can answer.',
    games: ['split-dilemma', 'closer-year', 'single-clue-coop', 'odd-question-out', 'majority-mind'],
    heading: 'Your 15-minute meeting opener',
    steps: [
      ['00:00–03:00 · Invite', 'Paste the room link in Zoom chat or the Slack thread. Share only the lobby window, not private answers. Tell the team: “Join in a browser. You can pass or reply in chat.”'],
      ['03:00–11:00 · Play one round', 'Pick Split Dilemma. Let everyone vote before hearing from the manager. Ask for one volunteer from each side to explain their choice. On a laggy call, skip speed contests.'],
      ['11:00–15:00 · Hand back the call', 'Ask “Which result surprised you?” Give everyone thirty seconds to type, then send together. Read two replies, stop sharing and move to the first agenda item.'],
    ],
  },
  {
    path: '/zoom-party-games/', title: 'Zoom party games that also work on Google Meet', count: 6,
    label: 'Zoom & Meet', art: 'lounge',
    description: 'Keep your video call open and play in a browser tab. Send one room link in Zoom or Google Meet chat so teammates can join without downloading a game.',
    games: ['quick-sketch', 'emoji-quiz', 'mind-dial', 'split-dilemma'],
    heading: 'Host a drawing round on a video call',
    steps: [
      ['Set up two windows', 'Put the call beside the game on a laptop. Guests with a small screen can leave the call on their computer and open the room on a phone. Only one device needs audio.'],
      ['Keep the prompt private', 'Stop screen sharing before the first artist sees the Quick Sketch prompt. Ask everyone to type guesses in the game so a delayed microphone won’t give away the answer.'],
      ['Switch from drawing to guessing', 'Count everyone again before the next round. If someone is drawing with a trackpad and wants a break, switch to Emoji Quiz and let the former artist solve the first riddle.'],
    ],
  },
  {
    path: '/discord-voice-call-games/', title: 'Discord voice call games', count: 8,
    label: 'Discord voice', art: 'word_mole',
    description: 'Play Word Mole or Place Sleuth while you talk in a Discord voice channel. Open the game in a browser with no bot, server permissions or extra install.',
    games: ['word-mole', 'place-sleuth', 'mind-dial', 'majority-mind', 'split-dilemma'],
    heading: 'Run a clue circle on push-to-talk',
    steps: [
      ['Keep the invite in the channel', 'Post the room link in the voice channel’s text chat rather than a public server channel. Ask players to use their Discord display names in the lobby.'],
      ['Pass the mic by name', 'In Word Mole, give one clue and name the next speaker. Try “crunchy” for a food clue. Keep the actual word off stream and out of chat, even after you’ve spoken.'],
      ['Leave a gap before voting', 'Wait for muted players to type a clue. Read it aloud once, then open discussion. For more than twelve voices, switch to Majority Mind and compare written answers instead.'],
    ],
  },
  {
    path: '/icebreaker-games-for-work/', title: 'Five-minute icebreaker games for work', count: 6,
    label: 'Work icebreakers', art: 'mind_dial',
    description: 'Start a remote stand-up with a five-minute browser game. Filter by team size and try a short puzzle or a single vote before project updates.',
    games: ['quick-ten', 'five-sec-doodle', 'anagram-blitz', 'split-dilemma', 'fact-or-myth'],
    heading: 'A five-minute stand-up opener',
    steps: [
      ['0:00–1:00 · Count volunteers', 'Paste the room link into the meeting chat. Count only people who want to play. Anyone can watch with their camera off, and nobody needs to share a personal story.'],
      ['1:00–4:00 · Try one prompt', 'With up to eight people, try finding two cards that add to ten in Quick Ten. For a bigger team, take one Split Dilemma vote. Set a three-minute timer rather than waiting for a full game.'],
      ['4:00–5:00 · Hand off', 'Ask for one sentence in chat: “What did you spot first?” Read one reply, close the game tab and invite the first project update at the five-minute mark.'],
    ],
  },
  {
    path: '/party-games-for-large-groups/', title: 'Party games for large groups of 8–20', count: 12,
    label: 'Large groups', art: 'lounge', maxCount: 20,
    description: 'Find party games for 8, 12, 16 or more players. Check which games fit your headcount, then choose a team contest or a vote everyone can join at once.',
    games: ['relay-trivia', 'word-mole', 'majority-mind', 'split-dilemma', 'fact-or-myth', 'rare-answer-dive'],
    heading: 'Plan for late arrivals',
    steps: [
      ['8–12 · Give each team a captain', 'For Relay Trivia, divide the call into red and blue teams. Ask one captain per side to repeat the team’s answer so the host can hear it over the chatter.'],
      ['13–16 · Collect answers together', 'Choose Majority Mind and have everyone write before anyone speaks. After the reveal, invite just two people with different answers to explain their reasoning.'],
      ['17 or more · Count seats per room', 'Free rooms hold up to 16 active players. The filter shows game limits, not room access. For 18 players, split into two rooms of nine with a host in each. Compare results back on the call. For groups above 20, filter by the size of each smaller room.'],
    ],
  },
  {
    path: '/online-games-for-couples/', title: 'Online games for couples', count: 2,
    label: 'Couples', art: 'mind_dial',
    description: 'Turn a long-distance date into a two-player game night. Open a room, text your partner the link and play in your browsers without downloading an app.',
    games: ['odd-spectrum', 'four-drop', 'tier-match', 'mind-dial'],
    heading: 'A date night across two time zones',
    steps: [
      ['Start with a guess', 'Keep your call open and pick Odd Spectrum. Before you compare sliders, guess where your partner landed. Take turns explaining the widest gap.'],
      ['Play for the next pick', 'Try Four Drop for a change of pace. Take turns dropping a token and watch the diagonals. Whoever connects four gets to pick the next movie.'],
      ['Plan the next date', 'Play Tier Match, then make a shortlist of your own on the call. Rank a walk with headphones, a shared recipe and a movie night separately. Put your highest shared pick on the calendar.'],
    ],
  },
  {
    path: '/family-game-night-online/', title: 'Host a family game night online', count: 6,
    label: 'Family night', art: 'lounge',
    description: 'Bring relatives in different cities together this weekend. Open a free browser room, share the link in the family chat and pick a game for everyone who joins.',
    games: ['emoji-quiz', 'quick-sketch', 'last-card', 'mind-dial'],
    heading: 'Make the first round easy to join',
    steps: [
      ['One call per household', 'Use one speaker for the family call in each home to avoid echoes. Open the room link on individual phones. Count players in the lobby, not faces on the call.'],
      ['Warm up with a picture', 'Try Emoji Quiz. For a practice puzzle, send 🍎🥧 in the family chat and ask everyone to say the answer together on three. Then start the first riddle in the room.'],
      ['Give the next host a turn', 'With up to eight players, try Last Card and keep hands off the shared screen. For a bigger gathering, play Mind Dial. Ask a different household to choose next weekend’s opener.'],
    ],
  },
  {
    path: '/college-dorm-party-games/', title: 'College dorm party games', count: 8,
    label: 'Dorm parties', art: 'word_mole',
    description: 'Count the roommates and friends in the lounge, then filter by player count. Everyone can join from a phone browser without installing a game.',
    games: ['five-sec-doodle', 'word-mole', 'emoji-act', 'split-dilemma'],
    heading: 'From two roommates to a full lounge',
    steps: [
      ['2–4 · Start at the desk', 'Open a room and show your roommate the QR code. Pick Five-Sec Doodle. Try drawing a desk fan in five seconds with one finger before the first round.'],
      ['5–10 · Make space for arrivals', 'Between rounds, count the new players and use Find games again. For Word Mole, keep screens angled away from neighbors and pass the clue turn around the couch.'],
      ['11–16 · Switch to quiet hours', 'Choose Split Dilemma and vote on phones. Instead of a loud debate, ask each side to send a single emoji in the group chat to explain its choice.'],
    ],
  },
];

const relatedResources: Record<string, Array<[string, string]>> = {
  '/party-games-for-4-players/': [['/collections/social-deduction-games', 'Social deduction games collection'], ['/guides/best-browser-party-games', '25 best browser party games guide']],
  '/party-games-for-6-to-10-players/': [['/collections/social-deduction-games', 'Social deduction games collection'], ['/guides/party-games-without-tv', 'Party games without a TV guide']],
  '/remote-team-icebreaker-games/': [['/guides/5-minute-team-building-games', '5-minute virtual team building games'], ['/guides/icebreaker-games-for-adults', 'Icebreaker games for adults']],
  '/zoom-party-games/': [['/guides/games-to-play-on-zoom', '12 quick games to play on Zoom'], ['/collections/zoom-office-icebreakers', 'Video-call icebreakers collection']],
  '/discord-voice-call-games/': [['/collections/discord-games', 'Discord voice-call games collection'], ['/guides/games-to-play-on-discord-call', 'Best games for a Discord call']],
  '/icebreaker-games-for-work/': [['/guides/5-minute-team-building-games', '5-minute virtual team building games'], ['/collections/quick-5-minute-games', 'Quick 5-minute spark games']],
  '/party-games-for-large-groups/': [['/collections/large-group-games', 'Large group party games (8–16+)'], ['/guides/virtual-game-night-guide', 'Virtual game night hosting guide']],
  '/online-games-for-couples/': [['/collections/couples-games', 'Couples night games collection'], ['/collections/two-player-games', 'Best 2-player browser games'], ['/guides/two-player-browser-games', 'Two-player browser games guide']],
  '/family-game-night-online/': [['/collections/family-game-night', 'Family-safe game night collection'], ['/guides/family-game-night-online', 'Wholesome family game night guide']],
  '/college-dorm-party-games/': [['/guides/pass-and-play-phone-games', 'Pass-and-play phone games guide'], ['/guides/icebreaker-games-for-adults', 'Icebreaker games for adults']],
};

export function partyPage(guide: typeof partyGuides[number], origin: string, requested: string | null) {
  const sizes = Array.from({ length: (guide.maxCount ?? 16) - 1 }, (_, i) => i + 2);
  const count = sizes.find(size => String(size) === requested) ?? guide.count;
  const games = guide.games.map(slug => GAMES_REGISTRY.find(game => game.slug === slug)!)
    .filter(game => game.minPlayers <= count && count <= game.maxPlayers);
  const canonical = origin + guide.path;
  const schema = {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: guide.title, url: canonical,
    description: guide.description, inLanguage: 'en', mainEntity: {
      '@type': 'ItemList', itemListElement: games.map((game, i) => ({
        '@type': 'ListItem', position: i + 1, name: game.name, url: `${origin}/${game.slug}`,
      })),
    },
  };
  const body = `<main>
    <section class="party-intro"><div><button id="party-theme" hidden type="button">Midnight Velvet</button>
      <h1>${guide.title}</h1><p class="lead">${guide.description}</p>
      <form method="post" action="${guide.path}"><button class="cta">Open a room →</button></form>
      <small>${count > 16 ? 'Free rooms seat 16. Split into smaller rooms or check your room access first.' : 'Choose your game inside the lobby.'}</small></div>
      <img src="/stage-art/hero_${guide.art}.webp" alt=""></section>
    <section id="picks"><form method="get" action="${guide.path}#picks">
      <label for="players">How many are playing?</label>
      <select name="players" id="players">${sizes.map(size => `<option value="${size}"${size === count ? ' selected' : ''}>${size}</option>`).join('')}</select>
      <button class="cta">Find games</button></form>
      <h2>${games.length} ${games.length === 1 ? 'pick' : 'picks'} for ${count} players</h2>
      <div class="party-list">${games.map(game => `<article data-game="${game.slug}">
        <small>${game.minPlayers}–${game.maxPlayers} players · ${game.durationLabel.replace('分', ' min')}</small>
        <h3><a href="/${game.slug}">${game.name} ↗</a></h3><p>${game.tagline}</p>
        <a href="/${game.slug}/rules">Read the rules</a></article>`).join('')}</div></section>
    <section class="party-plan"><h2>${guide.heading}</h2>${guide.steps.map(([title, text]) => `<h3>${title}</h3><p>${text}</p>`).join('')}</section>
    ${guide.path === '/party-games-for-large-groups/' ? '<p><a href="/game-night-room-planner/">Need exact room splits for 17–32 players? Use the Party Game Room Capacity Planner →</a></p>' : ''}
    ${guide.path === '/zoom-party-games/' || guide.path === '/party-games-for-6-to-10-players/' ? '<p><a href="/free-browser-party-games/">Want an instant 2–4, 5–8, or 9+ stay-home &amp; Zoom game picker? Open the Free Browser Party Games Picker →</a></p>' : ''}
    ${relatedResources[guide.path] ? `<p class="party-related">Related playbooks: ${relatedResources[guide.path].map(([href, label]) => `<a href="${href}">${label}</a>`).join(' · ')}</p>` : ''}
    <p><a href="/pricing">Weekend Party Pass</a> · $4.99 for 72 hours · No auto-renewal.</p>
    <nav aria-label="More party guides">${partyGuides.filter(other => other !== guide).map(other => `<a href="${other.path}">${other.label} →</a>`).join(' ')}</nav>
  </main>`;
  return { canonical, schema, body };
}
