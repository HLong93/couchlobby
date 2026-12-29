export const METHODOLOGY_PATH = '/methodology/';
export const methodology = {
  title: 'How CouchLobby Rooms Sync and What Players Share | CouchLobby',
  description: 'Trace a move between phones and a shared screen, check what other players can see and learn where room traffic ends and analytics begins.',
  body: `<main class="methodology">
    <h1>How a CouchLobby room keeps everyone on the same turn</h1>
    <p class="lead">One player taps an answer on a phone. The TV shows that someone has played, but not necessarily what they chose. How do the screens agree on the round without giving away the answer?</p>

    <h2>What “no download” means</h2>
    <p>You can play in a browser without installing an app or creating an account. Your browser still downloads scripts, images and game instructions, and may cache them. A live room needs a connection. A game you pass around on one phone works differently from a game with a controller for every player.</p>
    <p>Start by checking the game’s rules. For a pass-and-play game, agree on who should look away. For a <a href="/collections/live-multiplayer-games">live game</a>, have one person open a room and share its invitation. Opening the same game separately on two devices won’t put you in the same round.</p>

    <h2>Which screen should you share?</h2>
    <div class="card-grid">
      <section class="card"><h3 class="card-title">TV or shared screen</h3>Show the public board, the current round and any results the game has revealed. Check what’s visible before dealing hidden roles.</section>
      <section class="card"><h3 class="card-title">Player’s phone</h3>Make a choice or read a private prompt here. Casting your phone can show the whole screen, including your role and notifications.</section>
    </div>
    <p>For games with hidden information, the room relay sends the public board and the view intended for each player separately. The game’s rules determine when an answer becomes public. A private view is a way to play a game, not a secure place to share sensitive information.</p>

    <h2>From a tap to a room update</h2>
    <p>The live client opens a WebSocket to a room relay. That connection carries messages both ways while the page stays open. The relay groups connections by room code so the host and players can exchange moves and board updates without reloading the page.</p>
    <p>A button lighting up means your phone registered a tap. It doesn’t prove the host received the move or that everyone else has seen the result. A phone on mobile data and a laptop on Wi-Fi can show slightly different moments in the same round. For a close call, use the result the game shows after the update rather than comparing when animations began.</p>

    <h2>Why two tabs can be misleading</h2>
    <p>CouchLobby can fall back to a browser feature called BroadcastChannel. Compatible tabs in the same browser on the same site can exchange messages locally. That doesn’t connect a friend’s phone to your laptop. To check a live setup, use two different devices and play a practice round with invented names.</p>
    <p>If a screen stops updating, bring the tab back to the foreground. Check the connection and compare the room code with the host’s. The client makes a limited number of reconnection attempts. Compare the current round before repeating a move: reconnecting won’t necessarily recover an action made while offline.</p>

    <h2>What leaves your browser?</h2>
    <p>Joining a room sends information such as your display name, role and player identifier to the relay. During play, the room exchanges actions and game state. Pick a nickname you’re comfortable saying aloud. Share the invitation only with your group. A room code isn’t proof of anyone’s identity.</p>
    <p>Playing without an account doesn’t mean nothing is stored. The lobby can remember preferences and progress in your browser. An optional Host Pass purchase uses a cookie to recognize the purchasing browser. Hosting infrastructure also processes connection information when a page loads.</p>
    <p>This explanation and the <a href="/embed/icebreaker/">team icebreaker</a> run without analytics or session replay. The card doesn’t collect answers. Other pages can measure visits and game events, and eligible pages offer optional Google Analytics and Microsoft Clarity. The measurement code checks Global Privacy Control and Do Not Track. Declining optional analytics doesn’t switch off the room connection. See the <a href="/privacy">Privacy Policy</a> for storage and payment details.</p>

    <h2>How to report a sync problem</h2>
    <p>If a private view appears on the public board, stop sharing that screen first. Note the game, browser versions, which device hosted and whether a tab just returned from the background. Describe what each screen showed to <a href="mailto:hello@couchlobby.com">hello@couchlobby.com</a>. Leave out the live invitation, private answers and screenshots of other players.</p>
    <p><a href="/about">About CouchLobby</a> · <a href="/terms">Terms and refunds</a></p>
  </main>`,
};
