import type { ActionResult, GameAction, GameDefinition, GameEngine, GameState, PlayerInfo, PrivateView, PublicView } from "../types.ts";
import { createRng, shuffle } from "../utils/safety.ts";

interface CardItem {
  color: string;
  value: string;
}

function makeStandardDeck(): CardItem[] {
  const colors = ["red", "blue", "green", "gold"];
  const values = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "skip", "rev"];
  const deck: CardItem[] = [];
  colors.forEach((c) => values.forEach((v) => deck.push({ color: c, value: v })));
  return deck;
}

// E07: Classic Card & Dice Table Engine (10 games, virtual points only)
export const e07CardDiceEngine: GameEngine = {
  id: "E07",
  name: "Classic Card & Dice Table",

  createState(gameDef: GameDefinition, players: PlayerInfo[], seed: number): GameState {
    const rng = createRng(seed);
    const variant = String(gameDef.engineConfig.variant ?? "color_match");
    const scores: Record<string, number> = {};
    players.forEach((p) => (scores[p.id] = 0));

    const deck = shuffle(makeStandardDeck(), rng);
    const hands: Record<string, CardItem[]> = {};
    const dice: Record<string, number[]> = {};
    players.forEach((p) => {
      hands[p.id] = deck.splice(0, variant === "color_match" ? 5 : 4);
      dice[p.id] = Array.from({ length: 5 }, () => 1 + Math.floor(rng() * 6));
    });
    const topDiscard = deck.pop() ?? { color: "red", value: "1" };

    return {
      engine: "E07",
      gameSlug: gameDef.slug,
      gameName: gameDef.name,
      phase: "playing",
      round: 1,
      maxRounds: Number(gameDef.engineConfig.defaultRounds ?? 1),
      seed,
      players,
      scores,
      config: gameDef.engineConfig,
      internal: { deck, hands, dice, virtualOnly: true },
      publicData: {
        variant,
        virtualPointsOnly: true,
        turnIndex: 0,
        activePlayerId: players[0]?.id ?? "p1",
        topDiscard,
        handCounts: Object.fromEntries(players.map((p) => [p.id, hands[p.id].length])),
        diceCounts: Object.fromEntries(players.map((p) => [p.id, dice[p.id].length])),
        lastBid: null as { playerId: string; count: number; face: number } | null,
      },
      history: [],
    };
  },

  applyAction(state: GameState, action: GameAction): ActionResult {
    const internal = state.internal as { deck: CardItem[]; hands: Record<string, CardItem[]>; dice: Record<string, number[]> };
    const next: GameState = {
      ...state,
      scores: { ...state.scores },
      internal: {
        deck: internal.deck.slice(),
        hands: Object.fromEntries(Object.entries(internal.hands).map(([k, v]) => [k, v.slice()])),
        dice: Object.fromEntries(Object.entries(internal.dice).map(([k, v]) => [k, v.slice()])),
      },
      publicData: {
        ...state.publicData,
        handCounts: { ...(state.publicData.handCounts as Record<string, number>) },
        diceCounts: { ...(state.publicData.diceCounts as Record<string, number>) },
      },
      history: state.history.slice(),
    };
    const nInt = next.internal as typeof internal;

    if (action.type === "play_card") {
      const idx = Number(action.payload?.cardIndex ?? 0);
      const hand = nInt.hands[action.playerId];
      if (!hand || !hand[idx]) return { state, error: "Invalid card index" };
      const [card] = hand.splice(idx, 1);
      next.publicData.topDiscard = card;
      (next.publicData.handCounts as Record<string, number>)[action.playerId] = hand.length;
      next.scores[action.playerId] = (next.scores[action.playerId] ?? 0) + 10;
      const ti = ((Number(next.publicData.turnIndex ?? 0) + 1) % Math.max(1, next.players.length));
      next.publicData.turnIndex = ti;
      next.publicData.activePlayerId = next.players[ti]?.id;
      if (hand.length === 0) {
        next.phase = "ended";
        next.publicData.winnerId = action.playerId;
      }
      next.history.push({ round: next.round, summary: `${action.playerId} played ${card.color} ${card.value}` });
      return { state: next };
    }

    if (action.type === "bid_dice") {
      const count = Math.max(1, Number(action.payload?.count ?? 1));
      const face = Math.max(1, Math.min(6, Number(action.payload?.face ?? 1)));
      next.publicData.lastBid = { playerId: action.playerId, count, face };
      next.scores[action.playerId] = (next.scores[action.playerId] ?? 0) + 5;
      next.history.push({ round: next.round, summary: `${action.playerId} bid ${count}x ${face}` });
      return { state: next };
    }

    if (action.type === "roll_dice") {
      const rng = createRng(next.seed + next.history.length + 1);
      const rolled = 1 + Math.floor(rng() * 6);
      next.scores[action.playerId] = (next.scores[action.playerId] ?? 0) + rolled;
      next.publicData.lastRoll = { playerId: action.playerId, value: rolled };
      next.history.push({ round: next.round, summary: `${action.playerId} rolled ${rolled}` });
      return { state: next };
    }

    if (action.type === "call_bluff") {
      next.phase = "reveal";
      next.publicData.revealedHands = nInt.hands;
      next.publicData.revealedDice = nInt.dice;
      next.history.push({ round: next.round, summary: `${action.playerId} challenged!` });
      return { state: next };
    }

    return { state, error: `Unsupported action ${action.type}` };
  },

  getPublicView(state: GameState): PublicView {
    return {
      engine: state.engine,
      gameSlug: state.gameSlug,
      gameName: state.gameName,
      phase: state.phase,
      round: state.round,
      maxRounds: state.maxRounds,
      players: state.players,
      scores: state.scores,
      // Private hands & dice cups NEVER appear in publicData until explicit challenge reveal
      data: state.publicData,
      history: state.history,
    };
  },

  getPrivateView(state: GameState, playerId: string): PrivateView {
    const hands = state.internal.hands as Record<string, CardItem[]>;
    const dice = state.internal.dice as Record<string, number[]>;
    const isDice = String(state.publicData.variant ?? "").includes("dice");
    return {
      playerId,
      hand: isDice ? dice[playerId] ?? [] : hands[playerId] ?? [],
      canAct: state.phase === "playing",
      prompt: state.publicData.activePlayerId === playerId ? "Your turn!" : "Waiting for table turn.",
    };
  },
};
