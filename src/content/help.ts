// CouchLobby C01–C10 from the approved English help library, adapted for local routes.
export const topics = {
  basics: "How it works",
  fixes: "Troubleshooting",
  privacy: "Privacy & data",
  orders: "Purchases & refunds",
};

export interface HelpArticle {
  slug: string;
  category: keyof typeof topics;
  question: string;
  quick: string;
  steps: string[];
  heading: string;
  notes: string[];
  contact: string;
}

export const helpArticles: HelpArticle[] = [
  {
    slug: "host-phone-game",
    category: "basics",
    question: "How do I host a CouchLobby game with a TV and phones?",
    quick: "Open CouchLobby in a browser, create a room and give guests the current join code. The TV can show the shared game while guests use their phones. You do not need a separate app install for each guest.",
    steps: [
      "Choose a host device you can keep awake for the game. To cast to a TV, use screen mirroring if your devices support it, or connect the host display with an HDMI cable. Close private windows and hide notifications first.",
      "Open [CouchLobby](/) on the host device and create a room. Leave that tab open. Put the shared view where everyone can see it, including people sitting farthest from the screen.",
      "Ask one guest to visit the site on a phone, enter the displayed room code and choose a nickname that the group can recognize. Check that the nickname appears in the intended lobby before inviting everyone else.",
      "Read the instructions for the selected game together. Run a short practice round so guests can tell which information belongs on the shared display and which actions happen on their phones."
    ],
    heading: "A useful rehearsal before guests arrive",
    notes: [
      "Stand where the last guest will sit. Can you read the prompt without leaning forward? Can you see the whole screen, including the edges where a timer or instructions might appear? If the image is cut off, adjust the TV picture size or browser zoom before starting.",
      "Now check the phone separately. A guest should be able to reach the room without taking control of the TV. If the phone joins but the television stays blank, check the display connection rather than creating another room. If the television works but the phone cannot join, compare the room code and network connection.",
      "Check phone compatibility before the party. Try a current browser such as Safari on iPhone or Chrome on Android in a free room. If the link opens inside a chat app and controls don’t respond, try the phone’s own browser before joining. A larger room allowance does not change whether a television can mirror a particular device."
    ],
    contact: "Email hello@couchlobby.com with the host device, phone browser and the step that failed. Leave out the live code."
  },
  {
    slug: "active-player-count",
    category: "basics",
    question: "Why does the lobby count differ from the number of people in the room?",
    quick: "How many players can join? The maximum is 16 active players in a free room and 32 in a qualifying pass room. CouchLobby counts guests who join, not spectators watching the shared screen. Individual games can have lower limits.",
    steps: [
      "Count the people who want their own place in the game. Someone watching the TV without joining does not need a separate player entry just to see the shared display.",
      "Compare the visible list with the people who joined. Ask guests to use distinct nicknames. Two people named Sam can look like a duplicate, while one person trying two phones can be hard to recognize.",
      "Ask anyone who lost connection to return to the original tab first. If an old entry remains visible, note what happened before asking the person to try another device. Avoid opening several new sessions at once.",
      "Check the player limit for your game as well as the room capacity. Buying a Weekend Party Pass does not turn an existing free room into a larger room. The host needs to create a new one in the purchasing browser while the pass is active."
    ],
    heading: "Plan for participation, not attendance",
    notes: [
      "Suppose 20 people come to dinner. Four prefer to watch and the other 16 want to play individually. A free room fits that plan. If two spectators later want to join at the same time, you now need space for 18 active players. Decide whether to rotate between games or start a qualifying larger room.",
      "A headcount also helps when the problem is not capacity. If only six entries are visible in a free room and the seventh person cannot get in, check their join message rather than assuming everyone needs to pay.",
      "When comparing counts, take them at the same moment. Someone may leave while another guest is reconnecting. A count copied from an earlier round is a poor guide to what the host sees now."
    ],
    contact: "Email hello@couchlobby.com with the displayed count, expected count and room type. Do not send a guest roster."
  },
  {
    slug: "invalid-room-code",
    category: "fixes",
    question: "Why does my phone say the room code is invalid?",
    quick: "Use the code currently displayed by the host. A photo from an earlier round, an old message or a code from a room created before a pass purchase can send you to the wrong place. Ask the host to confirm the room before you retry.",
    steps: [
      "Have the host look at the active game tab, not their browser history. Confirm that the room you want is still open and that the group has not moved to a new one.",
      "Open the join screen from [CouchLobby](/). Enter only the code. If you copied it from a chat, remove spaces, quotation marks and punctuation that may have come along with it.",
      "Compare the characters one at a time. Read them aloud privately or have the host show you the screen. Use the characters as displayed rather than guessing a replacement for a letter or number.",
      "Check the exact response. A full room calls for a capacity check. A page that never loads calls for a connection check. Neither is solved by repeatedly changing the code."
    ],
    heading: "If everyone has the same problem",
    notes: [
      "Ask the host to pause invitations for a moment. Have one guest type the current code directly while standing near the host. If that works, use the same current invitation for the rest of the group and mark earlier invitations as out of date.",
      "If nobody can enter, check whether the host is looking at an old screenshot, a disconnected tab or a different room on a second display. Compare the screen people are reading with the live tab on the host device.",
      "If you decide to start over, agree on the change first. A fresh room has a different code and may not carry over your current round. Send the replacement privately to the people who should be there. Avoid testing random codes; you could reach someone else’s gathering."
    ],
    contact: "Email hello@couchlobby.com with the message, device and whether other guests joined. Never post an active code publicly."
  },
  {
    slug: "rejoin-after-disconnect",
    category: "fixes",
    question: "How do I rejoin after my phone locks or loses connection?",
    quick: "Return to the same browser tab on the same phone first. A brief disconnection and a new join are different situations. Keeping your original session gives you the best chance of returning without creating another player entry.",
    steps: [
      "Wake the phone and check the connection. If the network changed while the screen was locked, wait until a normal webpage loads. Go back to the game tab rather than tapping the invitation again.",
      "Look for the current prompt or an option to reconnect. Ask the host whether your original nickname still appears and whether the group has moved to another round or room.",
      "If the original tab is gone, find out which browser opened the invitation. A link inside a messaging app may have opened a separate browser view. A new tab in your usual browser may not recognize that session.",
      "If you need to join again, coordinate with the host and use the current code once. Tell the host which entry is yours. Do not assume a fresh join will restore your score or an answer submitted just before the interruption."
    ],
    heading: "What to do about a missing answer",
    notes: [
      "First compare what you saw with what the host saw. You may have tapped an answer just as the connection dropped. Seeing it selected locally is not enough to establish that it reached the room before the round ended.",
      "If the round is still open, follow the current prompt on your phone. If it has ended, agree as a group whether to continue or play another round. Repeatedly opening the same invitation cannot turn back the timer.",
      "For the next round, keep the game in the foreground and connect the phone to power if needed. If several players drop at once, check the shared network and the host connection before changing settings on every phone. If only one phone drops, start with that device."
    ],
    contact: "Email hello@couchlobby.com with the phone model, browser and what happened immediately before the disconnect. Omit the room code."
  },
  {
    slug: "tv-frozen",
    category: "fixes",
    question: "Why is the TV frozen when answers still work on phones?",
    quick: "Compare the TV with the actual host tab. If the host tab advances while the TV stays behind, the display connection is the first thing to check. If both are stuck, investigate the host browser and network before restarting the game.",
    steps: [
      "Ask everyone to pause for one prompt. Compare the round or question on the host screen with the television. Phones can show different controls from the shared view, so compare the stage of play rather than expecting identical screens.",
      "If only the TV is behind, check the selected HDMI input, cable or wireless casting session. Reconnect the display without closing the host tab. Check that you are sharing the correct window and that private notifications remain hidden.",
      "If the host screen is also behind, bring the game tab to the foreground. Check whether the device went to sleep or changed networks. Confirm that the host can load a separate public page.",
      "Ask one player what they see before refreshing the host tab. If the room recovers, continue there. If it does not, warn guests before creating a replacement room so nobody keeps answering in the old one."
    ],
    heading: "How to keep the game moving during a display problem",
    notes: [
      "If the host laptop still shows the correct prompt, let players gather around that screen for a moment. This can keep the current room intact while someone checks the television. Avoid showing a guest’s private answer screen as a substitute for the host display.",
      "For a wireless connection, compare the movement of the pointer or a harmless window on both screens. If even that movement is delayed, the lag is not specific to the game. For a cable connection, check that the TV is showing the input connected to the active host device.",
      "If you switch to another host device, remember that a Weekend Party Pass belongs to the purchasing browser. Moving the picture to another screen and moving the game to another browser are different actions. Try changing the display connection first."
    ],
    contact: "Email hello@couchlobby.com with the display method, browser and which screens advanced. Do not attach a video of guests."
  },
  {
    slug: "room-privacy",
    category: "privacy",
    question: "Who can see my nickname, room code and custom prompts?",
    quick: "Treat the shared screen and anything you contribute to play as visible to the group when displayed. A room code is an invitation, not proof of someone’s identity. Keep it within the group and use a nickname you are comfortable having read aloud.",
    steps: [
      "Before inviting guests, check what the TV shows. Hide notifications and close unrelated tabs. If you are sharing a whole desktop, switch to a single window where your display setup allows it.",
      "Choose a short nickname that does not disclose a surname, school, workplace or contact information. Ask guests to do the same, particularly when people in the room do not all know each other.",
      "Review custom material before play. A deck saved on your device can contain a prompt that later appears to everyone. Remove private jokes about another person, personal disclosures and anything unsuitable for the intended group.",
      "Share the code directly. If it appears in a public stream or an unexpected player joins, stop displaying sensitive material. If necessary, move to a new room and invite only the people you recognize. Read the [privacy notice](/privacy)."
    ],
    heading: "Before posting a game-night photo",
    notes: [
      "Look beyond the faces in the picture. A television in the background might show a code, a nickname or an answer someone intended only for friends. A mirrored phone might show the sender of a message. Crop or cover those details in the copy you intend to share.",
      "Ask the people involved before publishing a photo or recording. Agreement to play a game does not imply agreement to appear in a public post. If anyone is uncomfortable, use a picture of the setup before guests arrive instead.",
      "If a photo has already circulated, remove your copy from the public location and ask recipients not to reshare it. Starting a new room can change the invitation your group uses, but it cannot erase a screenshot saved by someone else."
    ],
    contact: "Contact hello@couchlobby.com with the approximate time and a description of the concern. Avoid identifying children or sharing a live invitation."
  },
  {
    slug: "room-retention",
    category: "privacy",
    question: "Does CouchLobby erase everything four hours after a game?",
    quick: "No. The [privacy notice](/privacy) describes a four-hour inactivity period for temporary room state and reconnect information. That is not four hours from the first round, and it is not a deletion schedule for every browser setting, order or support message.",
    steps: [
      "Identify what you want to remove. A temporary room, your saved nickname, a custom deck and proof of a pass purchase are different records. Ending the game does not necessarily clear the other three.",
      "On a shared device, inspect the nickname, avatar, decks and progress that may remain locally. Remove or change personal details using the available controls. Save any original material you want to keep privately first.",
      "If you are considering clearing site data, check whether this is the browser that bought a Weekend Party Pass. Removing browser records can affect access. Keep the purchase reference and ask about recovery before making a destructive change.",
      "For questions about server logs, account details or transactions, ask about those categories directly. Do not rely on the room inactivity period to clear them. A receipt in an inbox also remains under the recipient’s control."
    ],
    heading: "Cleaning up after a game on a borrowed device",
    notes: [
      "Ask the device owner before deleting anything. A browser may contain decks and progress from earlier events that have nothing to do with your group. If you only need to remove your nickname, avoid wiping every saved setting for the site.",
      "Check the screen one last time after leaving the room. Look for a remembered avatar, a recent custom prompt or a saved invitation in a messaging app. If you connected to a shared display, disconnect it before opening private messages or checking your payment confirmation.",
      "For a concern involving a child or another guest, describe the category of information and when it appeared. Ask what can be removed and how to verify the request privately. You do not need to send a group photograph or identify every person who attended."
    ],
    contact: "Email hello@couchlobby.com with the record type and approximate date. Do not include a list of players."
  },
  {
    slug: "weekend-pass-start",
    category: "orders",
    question: "When does the $4.99 Weekend Party Pass start, and does it renew?",
    quick: "The 72 hours start at payment, not when the first guest joins. The $4.99 Weekend Pass is a one-time purchase with no automatic renewal. It lets the purchasing browser create new rooms for up to 32 active players. Existing free rooms do not expand.",
    steps: [
      "Estimate your largest simultaneous group. If you expect 16 active players or fewer, try a free room. Guests do not each need to buy a pass to join a host’s qualifying larger room.",
      "Choose the device and browser profile you will actually host from. Avoid a temporary private session. Review [pass pricing](/pricing) there and check the event schedule before paying.",
      "Count 72 elapsed hours from the payment time. For example, a Friday payment at 6 p.m. normally takes you to Monday at 6 p.m. in the same time zone if the clocks do not change. Buying several days early can leave the event outside that window.",
      "After confirmation, create a new room in the purchasing browser. Give everyone its new code. If you still see the free capacity, check the time and browser profile before trying another purchase."
    ],
    heading: "How to time a pass for two gatherings",
    notes: [
      "Suppose you want to host a large group on Saturday afternoon and another on Monday evening. A payment early Friday morning could expire before the second gathering. Count forward from the moment you plan to pay and compare the result with both start times, allowing for setup and delays.",
      "You can rehearse the TV connection and phone join process in a free room beforehand. When you are ready to use the pass, remember that the rehearsal code belongs to the old room. Replace it in any message you plan to send to guests.",
      "If the gatherings are at different venues, plan how to bring the purchasing browser with you. Changing the television is different from changing the browser that hosts the game. Ask about any device change before paying if that distinction affects your plans."
    ],
    contact: "Email hello@couchlobby.com with the payment time, time zone and whether the room was created afterward."
  },
  {
    slug: "party-pass-receipt",
    category: "orders",
    question: "How do I get a Weekend Party Pass receipt for an event expense?",
    quick: "Find the confirmation for the host’s payment, not a guest invitation. One Weekend Party Pass covers eligible new rooms during its 72-hour window. You do not need a receipt for each player or each room created under that purchase.",
    steps: [
      "Ask who paid and which address they used. The person operating the TV may not be the purchaser. Have the buyer check their inbox, spam folder and any filtered receipts folder for CouchLobby or Weekend Party Pass.",
      "Match the payment date to the event timeline. A pass purchased on Friday for a Saturday gathering will have a Friday purchase date. Use the payment date when searching, even if the event itself took place later.",
      "Check the amount and currency against the posted transaction. If two hosts bought separate passes, keep the order references separate. Do not assume that similarly priced purchases are the same payment.",
      "Ask the organizer whether a receipt is sufficient or whether an invoice with the organization’s registered details is required. A photo of the game screen is not proof of payment and may disclose guest information."
    ],
    heading: "How to document one pass used across several sessions",
    notes: [
      "An expense report may ask how many activities the purchase supported. List the relevant event dates in the expense description and attach the payment document once. Do not duplicate the same receipt as a separate charge for each game, team or room.",
      "If two organizers split the cost privately, keep that reimbursement separate from the payment to CouchLobby. The product receipt reflects the original transaction, not transfers made between friends afterward. Ask your finance team how it wants shared costs recorded.",
      "If a refund was issued after the event, keep that confirmation with the original receipt. Check the final amount before filing for reimbursement. For a corrected invoice, contact the issuer rather than editing the buyer name on the original document, and ask whether any additional information is needed through a private channel."
    ],
    contact: "Email hello@couchlobby.com with the purchase date, reference if available and document needed. Never send attendee names or a room code."
  },
  {
    slug: "party-pass-refund",
    category: "orders",
    question: "Can I request a refund after my Weekend Party Pass expires?",
    quick: "Yes, you can still report duplicate charges or a pass that was never delivered after expiry. Report problems during the active period when possible. The 72-hour access window is not a blanket deadline for bringing those issues to support.",
    steps: [
      "Find the payment time, time zone and reference. Explain whether the pass ever appeared active. If it did, say whether you created a new room in the purchasing browser or continued using the original free room.",
      "Describe the effect on your event. For example, “The new room still showed a limit of 16 after payment” gives more information than “The party did not work.” An approximate player count is enough; no names are needed.",
      "If two charges appeared, note which ones have posted and include both references if available. If a payment is still pending, describe it that way. You do not need to purchase another pass to demonstrate an access problem.",
      "Read the Weekend Party Pass section of the [terms](/terms). Ask for the outcome you want. An approved refund goes back to the original payment method and ends the pass benefits, so plan accordingly if the event is still underway."
    ],
    heading: "A timeline that helps distinguish expiry from failed delivery",
    notes: [
      "A short description is enough: “I paid at 6 p.m. local time on Friday, created a new room in the same browser ten minutes later and could not admit a seventeenth player.” Add the actual date, time zone and what the browser showed. If you reported the issue during the gathering, mention the earlier message.",
      "A pass that worked during the event and expired afterward is different from one that never enabled the larger room. If you are unsure which happened, ask for a review rather than trying to recreate the gathering or collecting statements from guests.",
      "Keep the request confirmation and any later decision. If a refund is approved, ask when it was submitted and retain the reference until the credit appears. Applicable legal rights are not limited by the event schedule."
    ],
    contact: "Email hello@couchlobby.com with your timeline and refund request. Do not include guest photos or private invitations."
  }
];
