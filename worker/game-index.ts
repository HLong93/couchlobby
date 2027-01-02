import { GAMES_REGISTRY, getGameBySlug } from '../src/data/games-registry.ts';
import type { GameDefinition } from '../src/types.ts';
import { escapeHtml } from './markup.ts';
import { partyGuides } from './party-guides.ts';

// The five lobby headliners (public/js/lobby.js), plus the Category Sprint practice game.
// These are editorial picks, not a ranking based on player activity.
const picks = [
  {
    slug: 'word-mole',
    summary: 'Can you describe a waffle without saying its name? Most players see the same word, but one gets a different card. Listen for the clue that almost fits, then vote on who had the odd card.',
    advice: 'Give the first clue to a different player each round. Going first is harder because nobody has set the level of detail yet. If someone says “breakfast,” ask what else their clue could describe before you vote. A vague answer might come from a player protecting the word rather than the person trying to guess it.',
  },
  {
    slug: 'wit-duel',
    summary: 'Write a ridiculous slogan or a quick comeback, then vote on the anonymous answers. Pick this one when people would rather type a joke than perform it in front of the whole room.',
    advice: 'Read the prompt aloud once, then give everyone quiet time to write. For a slogan, try replacing one word in a familiar phrase with something specific to the business. A bakery that promises “Yesterday’s bread, tomorrow’s prices” paints a clearer picture than one that simply calls itself terrible. Read both entries in the same tone so your delivery does not give away your vote.',
  },
  {
    slug: 'mind-dial',
    summary: 'How overrated is waiting in line for brunch? One person sees a target on a scale and gives a clue. Everyone else decides where it falls. A good choice for two people who think they agree about everything.',
    advice: 'Before giving a clue, imagine an example for each end of the scale. On a scale from quiet to loud, a library and a stadium give you two anchors. Now try a dishwasher halfway through a cycle. After the reveal, ask whether everyone pictured the same kitchen. The difference often explains more than the score does.',
  },
  {
    slug: 'agent-grid',
    summary: 'Two teams share a board of words, but only the clue givers know which tiles belong to whom. Find one hint that connects several friendly tiles without steering your team toward the hazard.',
    advice: 'Try reading the board from the other team’s point of view. If your targets are anchor and ferry, “harbor” sounds safe until you notice that dock is also on the board. Check the hazard first, then look for an innocent word that could steal a guess. A precise clue for one tile can be better than a clever stretch for three.',
  },
  {
    slug: 'daily-stars',
    summary: 'Have a few minutes before everyone arrives? Solve a logic puzzle on your own. Each row, column and colored region needs one star, and even the corners of two stars cannot touch.',
    example: {
      setup: 'Imagine a star in the second row, third column. Which squares are now off limits?',
      samplePrompts: ['Cross out every other square in row two and column three.', 'Exclude the rest of that colored region, even if it extends across the board.', 'Mark the four diagonally adjacent squares too. A star cannot touch another at a corner.'],
      outcome: 'If those marks leave just one open square in another region, you have found your next star.',
    },
    advice: 'Look for a region with just two possible squares. If both sit in the same row, that row’s star must be in the region, even if you do not yet know which square it occupies. Cross out the rest of the row. Then check the neighboring rows for squares that would touch either possible star.',
  },
  {
    slug: 'category-sprint',
    summary: 'Roll a letter and race to fill five categories in 90 seconds. Two identical answers in the same row cancel out. Try the practice example first if your group disagrees about what should count.',
    advice: 'Agree on proper names, plurals and spelling before starting the clock. If the letter is B and the category is animals, bear is quick to type, but someone else may have the same idea. Try badger instead. When a row has you stuck, move to the next one and come back with whatever time you have left.',
  },
];

export const featuredGames = picks.map(pick => {
  const game = getGameBySlug(pick.slug);
  if (!game) throw new Error(`Unknown lobby pick: ${pick.slug}`);
  return { ...pick, game };
});

const link = (g: GameDefinition) => `<a href="/${encodeURIComponent(g.slug)}">${escapeHtml(g.name)}</a>`;

// Preserve direct paths to the titles previously linked from the no-script lobby.
const moreSlugs = new Set([
  ...GAMES_REGISTRY.slice(0, 20).map(g => g.slug),
  'lucky-seven', 'bluff-deck', 'climb-rank', 'quick-ten', 'bracket-board', 'daily-mini',
]);
const moreGames = [...moreSlugs].map(slug => getGameBySlug(slug)).filter(
  (g): g is GameDefinition => !!g && !featuredGames.some(pick => pick.slug === g.slug),
);

export function lobbyIndex(): string {
  return `<article class="cl-game-index">
    <h1>CouchLobby — ${GAMES_REGISTRY.length} Free Browser Party Games</h1>
    <p>Choose a game for the people and devices you have. Pass one phone around the table, invite friends to a live room, or play a daily puzzle on your own. You can play in a browser without installing an app. Turn on JavaScript to start a round.</p>
    <h2>How to set up game night</h2>
    <p>Sharing a phone? Start with a <a href="/collections/one-phone-pass-and-play">pass-and-play game</a> or read our <a href="/guides/pass-and-play-phone-games">pass-and-play phone games guide</a>. Let each person read their card in private and cover it before passing the phone. Keep the device off the big screen when it shows a secret.</p>
    <p>On a call, choose a <a href="/collections/live-multiplayer-games">live room game</a>. Have one person host and send the room code to the group. Keep your call open for conversation. If you share a screen, show the public board rather than a player’s hand.</p>
    <h2>Six games to try first</h2>
    ${featuredGames.map(({ game, summary }) => `<section><h3>${link(game)}</h3><p>${escapeHtml(summary)} <a href="/${game.slug}/rules">${escapeHtml(game.name)} rules</a></p></section>`).join('\n')}
    <h2>More ways to play</h2>
    <p>Browse <a href="/collections">collections</a> by group size (including <a href="/collections/two-player-games">2-player games</a>), use the <a href="/free-browser-party-games/">instant stay-home &amp; Zoom party game picker</a> (2–4, 5–8, or 9+ players with zero downloads), read our <a href="/guides">party guides</a> — such as <a href="/guides/two-player-browser-games">two-player browser games</a>, <a href="/guides/icebreaker-games-for-adults">icebreaker games for adults</a>, and <a href="/guides/5-minute-team-building-games">5-minute team building games</a> — or choose from <a href="/collections/free-daily-puzzles">eight daily puzzles</a> including today’s 5×5 <a href="/daily-mini">Daily Mini crossword</a>. Plan splits with the <a href="/game-night-room-planner/">room capacity planner</a>, organize a playoff with the <a href="/bracket-generator/">tournament bracket generator</a>, settle close finishes with <a href="/tie-breaker-games-for-adults/">60-second adult tie-breaker games</a> or warm up with the <a href="/icebreaker-wheel/">90-second icebreaker wheel</a>. For a work call, see the <a href="/for-remote-teams/">remote team guide</a>.</p>
    <div class="cl-lobby-links">
    <nav aria-label="Party guides by group">${partyGuides.map(guide => `<a href="${guide.path}">${escapeHtml(guide.title)}</a>`).join(' · ')}</nav>
    <nav aria-label="More party games">${moreGames.map(link).join(' · ')}</nav>
    </div>
    <nav aria-label="Hosting and support"><a href="/help/">Help center</a> · <a href="/vs-jackbox/">CouchLobby vs Jackbox</a> · <a href="/vs-gartic-phone/">CouchLobby vs Gartic Phone</a> · <a href="/vs-skribbl/">CouchLobby vs Skribbl.io</a> · <a href="/pricing">Host Pass</a> · <a href="/about">About</a></nav>
  </article>`;
}

export function gameIndex(pick: typeof featuredGames[number], meta: string, related: GameDefinition[]): string {
  const { game, advice } = pick;
  const round = pick.example ?? game.exampleRound;
  return `<article class="cl-game-index">
    <p>${escapeHtml(game.tagline)} <strong>${escapeHtml(meta)}</strong></p>
    <p>Enable JavaScript to play, or read the <a href="/${game.slug}/rules">${escapeHtml(game.name)} rules</a> before you start.</p>
    <h2>How to play a round</h2>
    <ol>${game.howToPlay.map(step => `<li>${escapeHtml(step)}</li>`).join('')}</ol>
    <h2>What to try first</h2><p>${escapeHtml(advice)}</p>
    <h2>Example round</h2><p>${escapeHtml(round.setup)}</p>
    <ul>${round.samplePrompts.map(prompt => `<li>${escapeHtml(prompt)}</li>`).join('')}</ul>
    <p>${escapeHtml(round.outcome)}</p>
    <h2>Tips</h2>${game.tips.map(tip => `<p>${escapeHtml(tip)}</p>`).join('')}
    <h2>Common questions</h2>${game.faqs.map(f => `<h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`).join('')}
    <h2>What to play next</h2>
    <ul>${related.slice(0, 3).map(g => `<li>${link(g)} — ${escapeHtml(g.tagline)}</li>`).join('')}</ul>
    <a href="/">Browse all CouchLobby games</a>
  </article>`;
}
