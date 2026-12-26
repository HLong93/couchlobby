import type { ActionResult, GameAction, GameDefinition, GameEngine, GameState, PlayerInfo, PrivateView, PublicView } from "../types.ts";
import { createRng, pickOne, sanitizeText, shuffle } from "../utils/safety.ts";

// E01: Secret Word & Social Deduction Engine (12 games)
export const e01DeductionEngine: GameEngine = {
  id: "E01",
  name: "Secret Word & Social Deduction",

  createState(gameDef: GameDefinition, players: PlayerInfo[], seed: number, decks: Record<string, unknown>): GameState {
    const rng = createRng(seed);
    const variant = String(gameDef.engineConfig.variant ?? "word_pair");
    const scores: Record<string, number> = {};
    players.forEach((p) => (scores[p.id] = 0));

    const outsiderIdx = Math.floor(rng() * Math.max(1, players.length));
    const outsiderId = players[outsiderIdx]?.id ?? players[0]?.id ?? "p1";

    let category = "General";
    let majoritySecret: unknown = "Waffle";
    let outsiderSecret: unknown = "Pancake";
    let publicBoard: Record<string, unknown> = { variant };

    if (variant === "location_spy" || variant === "alibi_court") {
      const lr = (decks["locations-roles"] ?? {}) as { locations?: Array<{ name: string; roles: string[] }>; alibis?: string[] };
      const loc = pickOne(lr.locations ?? [{ name: "Bakery", roles: ["Baker", "Cashier"] }], rng);
      category = "Location";
      majoritySecret = { location: loc.name, rolePool: loc.roles };
      outsiderSecret = { location: null, role: variant === "location_spy" ? "Outsider" : "Suspect" };
      publicBoard = {
        variant,
        locationList: (lr.locations ?? []).slice(0, 12).map((l) => l.name),
        alibiCase: variant === "alibi_court" ? pickOne(lr.alibis ?? ["Mystery case"], rng) : undefined,
      };
    } else if (variant === "grid_coordinate") {
      const gt = (decks["grid-topics"] ?? {}) as { grids?: Array<{ topic: string; words: string[] }> };
      const g = pickOne(gt.grids ?? [{ topic: "Table", words: Array.from({ length: 16 }, (_, i) => `Word${i + 1}`) }], rng);
      const targetWord = pickOne(g.words, rng);
      category = g.topic;
      majoritySecret = targetWord;
      outsiderSecret = null;
      publicBoard = { variant, topic: g.topic, gridWords: g.words };
    } else if (variant === "odd_question" || variant === "two_truths" || variant === "secret_traitor") {
      const pb = (decks["prompts-bluff"] ?? {}) as { oddQuestions?: Array<{ majority: string; decoy: string }> };
      const oq = pickOne(pb.oddQuestions ?? [{ majority: "Favorite fruit?", decoy: "Least favorite vegetable?" }], rng);
      category = "Prompt";
      majoritySecret = oq.majority;
      outsiderSecret = oq.decoy;
      publicBoard = { variant, modeLabel: "Discuss & Vote" };
    } else {
      const wp = (decks["word-pairs"] ?? {}) as { pairs?: Array<{ category: string; majority: string; decoy: string }> };
      const pair = pickOne(wp.pairs ?? [{ category: "Food", majority: "Pizza", decoy: "Flatbread" }], rng);
      category = pair.category;
      majoritySecret = pair.majority;
      outsiderSecret = variant === "blank_role" || variant === "timed_insider" ? null : pair.decoy;
      publicBoard = { variant, category };
    }

    const secretsByPlayer: Record<string, { role: string; secret: unknown }> = {};
    players.forEach((p) => {
      const isOut = p.id === outsiderId;
      secretsByPlayer[p.id] = {
        role: isOut ? "outsider" : "crew",
        secret: isOut ? outsiderSecret : majoritySecret,
      };
    });

    return {
      engine: "E01",
      gameSlug: gameDef.slug,
      gameName: gameDef.name,
      phase: "clue",
      round: 1,
      maxRounds: Number(gameDef.engineConfig.defaultRounds ?? 1),
      seed,
      players,
      scores,
      config: gameDef.engineConfig,
      internal: {
        outsiderId,
        majoritySecret,
        outsiderSecret,
        secretsByPlayer,
        clues: {} as Record<string, string>,
        votes: {} as Record<string, string>,
      },
      publicData: {
        ...publicBoard,
        cluesSubmitted: [] as string[],
        votesSubmitted: [] as string[],
      },
      history: [],
    };
  },

  applyAction(state: GameState, action: GameAction): ActionResult {
    const internal = state.internal as {
      outsiderId: string;
      majoritySecret: unknown;
      outsiderSecret: unknown;
      clues: Record<string, string>;
      votes: Record<string, string>;
    };
    const next: GameState = {
      ...state,
      scores: { ...state.scores },
      internal: { ...internal, clues: { ...internal.clues }, votes: { ...internal.votes } },
      publicData: { ...state.publicData },
      history: state.history.slice(),
    };
    const nInt = next.internal as typeof internal;

    if (action.type === "submit_clue" && next.phase === "clue") {
      const clue = sanitizeText(String(action.payload?.clue ?? ""), 60);
      if (!clue) return { state, error: "Empty clue" };
      nInt.clues[action.playerId] = clue;
      next.publicData.cluesSubmitted = Object.keys(nInt.clues);
      if (Object.keys(nInt.clues).length >= next.players.length) {
        next.phase = "vote";
        next.publicData.clues = { ...nInt.clues };
      }
      return { state: next };
    }

    if (action.type === "advance_to_vote" && next.phase === "clue") {
      next.phase = "vote";
      next.publicData.clues = { ...nInt.clues };
      return { state: next };
    }

    if (action.type === "cast_vote" && next.phase === "vote") {
      const targetId = String(action.payload?.targetId ?? "");
      if (!next.players.some((p) => p.id === targetId)) return { state, error: "Invalid vote target" };
      nInt.votes[action.playerId] = targetId;
      next.publicData.votesSubmitted = Object.keys(nInt.votes);
      if (Object.keys(nInt.votes).length >= next.players.length) {
        const tally: Record<string, number> = {};
        Object.values(nInt.votes).forEach((tid) => (tally[tid] = (tally[tid] ?? 0) + 1));
        const ranked = shuffle(Object.entries(tally), createRng(next.seed + next.round)).sort((a, b) => b[1] - a[1]);
        const accusedId = ranked[0]?.[0] ?? "";
        const crewWon = accusedId === nInt.outsiderId;
        if (crewWon) {
          next.players.forEach((p) => {
            if (p.id !== nInt.outsiderId) next.scores[p.id] = (next.scores[p.id] ?? 0) + 2;
          });
        } else {
          next.scores[nInt.outsiderId] = (next.scores[nInt.outsiderId] ?? 0) + 3;
        }
        next.phase = "reveal";
        next.publicData.revealed = {
          outsiderId: nInt.outsiderId,
          accusedId,
          crewWon,
          majoritySecret: nInt.majoritySecret,
          outsiderSecret: nInt.outsiderSecret,
          tally,
        };
        next.history.push({ round: next.round, summary: crewWon ? "Crew caught the outsider!" : "Outsider escaped!" });
      }
      return { state: next };
    }

    return { state, error: `Unsupported action ${action.type} in phase ${next.phase}` };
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
      // Explicitly exclude secretsByPlayer and outsiderId until phase === "reveal"
      data: state.publicData,
      history: state.history,
    };
  },

  getPrivateView(state: GameState, playerId: string): PrivateView {
    const map = state.internal.secretsByPlayer as Record<string, { role: string; secret: unknown }>;
    const own = map[playerId];
    return {
      playerId,
      role: own?.role,
      secret: own?.secret,
      canAct: state.phase === "clue" || state.phase === "vote",
      prompt: state.phase === "clue" ? "Give one concise clue without naming the word." : "Vote for who seems out of place.",
    };
  },
};
