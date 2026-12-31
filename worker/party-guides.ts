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
];

export function partyPage(guide: typeof partyGuides[number], origin: string, requested: string | null) {
  const count = requested && /^(?:[2-9]|1[0-6])$/.test(requested) ? Number(requested) : guide.count;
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
      <small>Choose your game inside the lobby.</small></div>
      <img src="/stage-art/hero_${guide.art}.webp" alt=""></section>
    <section id="picks"><form method="get" action="${guide.path}#picks">
      <label for="players">How many are playing?</label>
      <select name="players" id="players">${Array.from({length: 15}, (_, i) => `<option value="${i+2}"${i+2 === count ? ' selected' : ''}>${i+2}</option>`).join('')}</select>
      <button class="cta">Find games</button></form>
      <h2>${games.length} ${games.length === 1 ? 'pick' : 'picks'} for ${count} players</h2>
      <div class="party-list">${games.map(game => `<article data-game="${game.slug}">
        <small>${game.minPlayers}–${game.maxPlayers} players · ${game.durationLabel.replace('分', ' min')}</small>
        <h3><a href="/${game.slug}">${game.name} ↗</a></h3><p>${game.tagline}</p>
        <a href="/${game.slug}/rules">Read the rules</a></article>`).join('')}</div></section>
    <section class="party-plan"><h2>${guide.heading}</h2>${guide.steps.map(([title, text]) => `<h3>${title}</h3><p>${text}</p>`).join('')}</section>
    <p><a href="/pricing">Weekend Party Pass</a> · $4.99 for 72 hours · No auto-renewal.</p>
    <nav aria-label="More party guides">${partyGuides.filter(other => other !== guide).map(other => `<a href="${other.path}">${other.label} →</a>`).join(' ')}</nav>
  </main>`;
  return { canonical, schema, body };
}
