import type { ActionResult, GameAction, GameDefinition, GameEngine, GameState, PlayerInfo, PrivateView, PublicView } from "../types.ts";
import { createRng, pickOne, sanitizeText } from "../utils/safety.ts";

// E04: Dial Spectrum & Blind Ranking Engine (10 games)
export const e04SpectrumEngine: GameEngine = {
  id: "E04",
  name: "Dial Spectrum & Blind Ranking",

  createState(gameDef: GameDefinition, players: PlayerInfo[], seed: number, decks: Record<string, unknown>): GameState {
    const rng = createRng(seed);
    const variant = String(gameDef.engineConfig.variant ?? "dial_spectrum");
    const sc = (decks["spectrum-scales"] ?? {}) as {
      scales?: Array<{ left: string; right: string }>;
      blindRankTopics?: string[];
      facts?: Array<{ item: string; year: number; metric: number; unit: string }>;
    };
    const scores: Record<string, number> = {};
    players.forEach((p) => (scores[p.id] = 0));

    const clueGiverId = players[0]?.id ?? "p1";
    let scale = { left: "Underrated", right: "Overrated" };
    let targetValue = Math.floor(rng() * 101);
    let topic = "";

    if (variant === "blind_rank") {
      topic = pickOne(sc.blindRankTopics ?? ["Breakfast Foods"], rng);
    } else if (variant === "year_estimate") {
      const f = pickOne(sc.facts ?? [{ item: "First Moon landing", year: 1969, metric: 1969, unit: "year" }], rng);
      topic = f.item;
      targetValue = f.year;
      scale = { left: "1400", right: "2026" };
    } else {
      scale = pickOne(sc.scales ?? [scale], rng);
    }

    return {
      engine: "E04",
      gameSlug: gameDef.slug,
      gameName: gameDef.name,
      phase: "clue",
      round: 1,
      maxRounds: Number(gameDef.engineConfig.defaultRounds ?? 4),
      seed,
      players,
      scores,
      config: gameDef.engineConfig,
      internal: {
        clueGiverId,
        targetValue,
        guesses: {} as Record<string, number>,
      },
      publicData: {
        variant,
        clueGiverId,
        scale,
        topic,
        clueText: "",
        guessesSubmitted: [] as string[],
      },
      history: [],
    };
  },

  applyAction(state: GameState, action: GameAction): ActionResult {
    const internal = state.internal as { clueGiverId: string; targetValue: number; guesses: Record<string, number> };
    const next: GameState = {
      ...state,
      scores: { ...state.scores },
      internal: { ...internal, guesses: { ...internal.guesses } },
      publicData: { ...state.publicData },
      history: state.history.slice(),
    };
    const nInt = next.internal as typeof internal;

    if (action.type === "set_clue" && next.phase === "clue") {
      next.publicData.clueText = sanitizeText(String(action.payload?.clue ?? ""), 50);
      next.phase = "guess";
      return { state: next };
    }

    if (action.type === "submit_dial" && (next.phase === "guess" || next.phase === "clue")) {
      const val = Number(action.payload?.value);
      if (!Number.isFinite(val)) return { state, error: "Numeric guess required" };
      nInt.guesses[action.playerId] = val;
      next.publicData.guessesSubmitted = Object.keys(nInt.guesses);
      if (Object.keys(nInt.guesses).length >= Math.max(1, next.players.length - (next.players.length > 1 ? 1 : 0))) {
        next.phase = "reveal";
        const results: Record<string, { guess: number; diff: number; points: number }> = {};
        Object.entries(nInt.guesses).forEach(([pid, g]) => {
          const diff = Math.abs(g - nInt.targetValue);
          const pts = diff <= 5 ? 4 : diff <= 12 ? 3 : diff <= 20 ? 2 : diff <= 30 ? 1 : 0;
          next.scores[pid] = (next.scores[pid] ?? 0) + pts;
          results[pid] = { guess: g, diff, points: pts };
        });
        next.publicData.revealed = { targetValue: nInt.targetValue, results };
        next.history.push({ round: next.round, summary: `Target revealed: ${nInt.targetValue}` });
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
      // targetValue stays hidden in internal until reveal
      data: state.publicData,
      history: state.history,
    };
  },

  getPrivateView(state: GameState, playerId: string): PrivateView {
    const { clueGiverId, targetValue } = state.internal as { clueGiverId: string; targetValue: number };
    const isGiver = playerId === clueGiverId;
    return {
      playerId,
      role: isGiver ? "clue_giver" : "guesser",
      secret: isGiver ? targetValue : null,
      canAct: state.phase === "clue" ? isGiver : state.phase === "guess",
      prompt: isGiver ? `Give a hint for target ${targetValue}.` : "Slide your dial to match the clue!",
    };
  },
};
