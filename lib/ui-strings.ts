// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: a tool's labels, buttons, placeholders, progress and result
// states, error messages and their fixes, aria-labels, the header's and the
// footer's own words. A component never writes a sentence inline.
//
// How a page uses it: the page (a server component) knows its language
// (the resolved locale's code, or siteConfig.language) and passes
// `uiStringsFor(language)` to its "use client" tool as a prop; the tool
// renders `t.someKey`. This module imports nothing, so a client component
// that does import it ships only these strings, never lib/site-config.json.
// A new language is then a data change: add its entry below and its pages
// under /{code}/, and no component changes.
//
// The site's to write and extend: the starter ships it empty.

/** Every string the site's code uses, in the primary language. */
const primary = {
 badPlayers:"Choose 1–8 players.",badTime:"Choose at least 5 whole minutes.",badDevice:"Choose one phone for solo play.",otherGames:"Change game",approxTime:"min estimate",dailyHint:"Solo puzzle. A new challenge at midnight UTC.",dailyNext:"Come back tomorrow for a new puzzle at midnight UTC.",dailyGuess:"Guess",dailyFive:"Guess a five-letter word in six tries. ✓ means right place, ~ means misplaced, × means absent.",dailyGroup:"Make four sets of four. Four wrong guesses end the game.",dailyMiss:"Mistakes",dailyRare:"Name an item in the category. Points use a fixed answer list (edition 1), not a popularity survey.",dailyAnswer:"Answer",dailyDone:"Complete",dailyOut:"Out of tries",dailyLetters:"Enter five letters.",dailyFour:"Select four words",dailyCheck:"Check answer",dailyEmpty:"Enter an answer",dailyZero:"Unlisted answers score zero.",
 winRound:"Win",lossRound:"Loss",bluffs:"Aglet:The tip of a shoelace|Petrichor:The scent after rain|Glabella:The space between the eyebrows",dials:"From frozen to boiling water, where is normal body temperature?:37|From midnight to midnight, where is noon?:50|From zero to a dollar, how much are three quarters?:75",sizes:"Ant|Mouse|Cat|Wolf|Horse|Elephant|Moon|Earth|Jupiter|Sun",jokes:"Worst slogan for a dentist?|A terrible name for a ship?|What did the last dinosaur say?",likely:"Who would sleep through a parade?|Who would befriend a ghost?|Who would start a moon colony?",rankRule:"Lock each item into a slot from lightest (1) to heaviest (10). Earn a point per correctly ordered pair.",majorRule:"Predict the majority. Ties earn nothing.",sides:"Mountain cabin|Beach house",fakeDef:"Write a believable fake definition",witAnswer:"Write a punchline",changeDef:"Already taken. Try another definition.",dialRule:"Guess a percentage from 0 to 100. Closest wins.",findTruth:"Pick the real definition. Earn a point for a correct guess or each person you fool.",pickWit:"Vote for the funniest answer.",openTurn:"Start my turn",
 replyEmail:"Reply email",contactMessage:"Message",sendNote:"Send message",sendingNote:"Sending…",sentNote:"Message saved. Look for a reply by email.",failedNote:"Your message could not be saved. Check your details and try again.",
 freePlay:"Play browser party games",monthChoice:"Monthly",yearChoice:"Yearly",pausedHost:"New subscriptions are paused.",
 boardDraw:"Draw",botMove:"Computer is choosing a square…",metaRule:"Play a highlighted square. Its position sends the next player to that board. Win three boards in line.",cardMatch:"Match the symbol or number. Empty your hand first. Top card:",diceRule:"Bid how many dice show one face across all hands. Raise the count or keep it and raise the face. Challenge a bid you think is too high.",loseDie:"loses one die. Roll again",drawCard:"Draw one and pass",howMany:"Dice count",dieFace:"Face",raiseBid:"Make bid",challengeBid:"Challenge",songList:"Enter at least nine different song titles, one per line", dealSongs:"Deal bingo boards",callSong:"Call a title to mark it on every board. First line wins.", actDeck:"Opening an umbrella|Riding a unicycle|Brushing a lion’s teeth|Changing a tire|Flying a kite|Landing a plane|Rowing a boat|Making a snow angel|Playing the flute|Walking on the moon|Baking bread|Taming a dragon|Winning a race|Swatting a fly|Juggling eggs|Building a tent|Surfing|Walking a dog|Taking a selfie|Putting on skis",rushCategories:"Fruit|Sports|Birds|Instruments|Countries|Things in a kitchen|Vehicles|Vegetables",rareAsk:"Name a planet in our solar system",rareBank:"earth,mars,jupiter|venus,saturn,mercury|uranus,neptune",rushRules:"Answer the multiplication question. Fastest correct answer wins.|List examples separated by commas. Count each valid item once. Check with the table before submitting.|Say three examples in five seconds.|Enter a new word containing the letters shown and pass quickly. The clock keeps running until a player drops out.|Call a song.|Less common answers in our answer key earn up to three points.|Act silently. The host marks each correct guess before time runs out.",startRush:"Start timer",resumeRush:"Resume",pauseRush:"Pause",judgeDash:"Did the player name three in time?",yesRush:"Got it",missedRush:"Missed",endRush:"Finish turn",skipRush:"Skip",timeUp:"Time’s up",bombOut:"Out of time! You’re eliminated.",rushInput:"Enter your answer",passRush:"Pass",lockRush:"Submit answer",
 placeDeck:"Zoo|Airport|Bank|Campground|Farm|Museum|Hospital|Library|School|Gym|Circus|Bakery",artDeck:"Boat|Cat|Clock|Piano|Pizza|Moon|Train|Castle|Tree|Cloud|Bridge|Kite",banDeck:"water, sail|pet, meow|time, hands|keys, music|slice, cheese|night, sky|tracks, station|king, tower|leaf, wood|rain, sky|road, river|fly, wind",oneClue:"Give one word, not the answer",hiddenSeat:"Hidden role: Seat",askJudge:"Ask Seat 1 yes or no questions. Did the group find the word?",voteSpy:"Discuss, then vote privately for the hidden player.",agentRules:"Odd seats vs even. Leaders give one clue, then pass for a guess. Find all four for team",noClues:"No unique clues survived.",banRules:"Describe this to odd seats. Even seats judge.",forbid:"Do not say:",banFail:"Violation or miss",artistRules:"Draw and tap the first seat to guess correctly.",relayGuess:"Name the sketch",judge:"You are the judge. Answer yes or no.",insider:"Guide guesses without being detected.",seeker:"Find the word, then spot the insider.",blendIn:"You have no word. Blend in.",keepSecret:"Keep this secret.",gridRules:"Pick a related square, not the target. Repeats allowed.",drawOnce:"Add one stroke.",placeAsk:"After the handoffs, question each other about the location.",gameNames:"Word Mole|Hidden Insider|Place Sleuth|Grid Mimic|Bluffopedia|Wit Duel|Most Likely Deck|Fake Stroke|Sketch Relay|Quick Sketch|Mind Dial|Blind Top Ten|Majority Mind|Flash Buzzer|Category Sprint|Five-Sec Dash|Word Bomb|Music Bingo Host|Rare Answer Dive|Agent Grid|Single Clue Co-op|Forbidden Words|Last Card|Liar Dice Table|Meta Tic-Tac|Daily Five|Daily Groups|Daily Rarity|Act It Deck", voteUnit:"vote", votesUnit:"votes",
roomLink:"Join or host Word Mole",roomCode:"Four-letter room code",roomJoin:"Join room",roomCreate:"Host Word Mole",roomError:"Check the code or ask the host if the room is still open.",roomWait:"Waiting for the other seats…",roomBusy:"Connecting…",roomRetry:"Reconnect",roomClosed:"Connection lost or room expired.",roomReady:"Hide card and get ready",roomStart:"Deal cards",roomPrompt:"Optional first word (the host will know it)",roomLimit:"Host requires an active plan, 4–8 seats and one available room. New subscriptions are paused.",roomJson:"Download round (.json)",roomSeats:"Seats filled:",roomLeft:"Rooms remaining:",roomExpiry:"Room closes at",
 skipGame:"Skip to content",playersLabel:"Players",devicesLabel:"Devices",onePhone:"One phone",oneEach:"One each",minutesLabel:"Minutes",playHere:"Play locally",matchName:"Word Mole",matchHint:"4–8 players, about 8 minutes. Pass one phone for free.",fixMatch:"Choose 4–8 players and at least 8 minutes.",pointUnit:"point",pointsUnit:"points",exportResult:"Export result",closeExport:"Close export",tryRound:"Try example",sampleHint:"Sample: Three players know Lighthouse. Seat 4 has a blank card and gets three votes.",findGame:"Find a game",
 seat:"Seat", reveal:"Reveal my card", hide:"Hide and pass", blank:"You are the mole. Blend in.", secret:"Remember your word. Keep it hidden.", clue:"Take turns giving one clue aloud, starting with Seat 1. Do not say the word.", vote:"Start voting", pick:"Who is the mole?", confirm:"Lock vote", readyVote:"Show my ballot", caught:"The group caught the mole!", escaped:"The mole escaped!", was:"Mole:", votes:"Votes", points:"Points", save:"Download scores (.txt)", replay:"Play another round", quit:"Back to games", pass:"Pass to", chooseSeat:"Choose a seat", practice:"Practice round",
  // toolStart: "Start",
  // toolErrorTooLarge: "This file is over {limit}. Trim it or pick a smaller one.",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). Written
 * for that market, not translated word for word: its examples, units and
 * genres are the ones its visitors know. A key left out shows the primary
 * text, which QA reports on that locale's pages. */
const translations: Record<string, Partial<UiStrings>> = {
};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.toolErrorTooLarge, { limit: "50 MB" }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it (R$ 29,90, 9,99 €). */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}
