import type { ActionResult, GameAction, GameDefinition, GameEngine, GameState, PlayerInfo, PrivateView, PublicView } from "../types.ts";
import { createRng, pickOne, sanitizeText } from "../utils/safety.ts";

// E05: Live Buzzer & Timed Trivia Engine (12 games)
export const e05BuzzerEngine: GameEngine = {
  id: "E05",
  name: "Live Buzzer & Timed Trivia",

  createState(gameDef: GameDefinition, players: PlayerInfo[], seed: number, decks: Record<string, unknown>): GameState {
    const rng = createRng(seed);
    const variant = String(gameDef.engineConfig.variant ?? "buzzer_only");
    const tr = (decks["trivia-categories"] ?? {}) as {
      categories?: string[];
      factMyth?: Array<{ statement: string; isTrue: boolean; why: string }>;
      rarityQuestions?: Array<{ prompt: string; tiers: { common: string[]; uncommon: string[]; rare: string[] } }>;
    };
    const scores: Record<string, number> = {};
    players.forEach((p) => (scores[p.id] = 0));

    let prompt = "Ready to buzz!";
    let answerMeta: unknown = null;
    if (variant === "letter_categories" || variant === "five_sec_three") {
      prompt = pickOne(tr.categories ?? ["Fruits"], rng);
    } else if (variant === "true_false") {
      const fm = pickOne(tr.factMyth ?? [{ statement: "Honey lasts centuries.", isTrue: true, why: "Low moisture." }], rng);
      prompt = fm.statement;
      answerMeta = { isTrue: fm.isTrue, why: fm.why };
    } else if (variant === "rare_scoring") {
      const rq = pickOne(tr.rarityQuestions ?? [{ prompt: "Name a green fruit", tiers: { common: ["apple"], uncommon: ["kiwi"], rare: ["feijoa"] } }], rng);
      prompt = rq.prompt;
      answerMeta = rq.tiers;
    } else if (variant === "syllable_bomb") {
      prompt = pickOne(["AN", "ER", "IN", "ST", "CH", "ON", "AL", "OR", "AR"], rng);
    }

    return {
      engine: "E05",
      gameSlug: gameDef.slug,
      gameName: gameDef.name,
      phase: "armed",
      round: 1,
      maxRounds: Number(gameDef.engineConfig.defaultRounds ?? 5),
      seed,
      players,
      scores,
      config: gameDef.engineConfig,
      internal: {
        answerMeta,
        lockedBy: null as string | null,
        lockedAt: null as number | null,
        answers: {} as Record<string, string>,
      },
      publicData: {
        variant,
        prompt,
        lockedBy: null as string | null,
        buzzedOrder: [] as Array<{ playerId: string; ts: number }>,
        answersSubmitted: [] as string[],
      },
      history: [],
    };
  },

  applyAction(state: GameState, action: GameAction): ActionResult {
    const internal = state.internal as {
      answerMeta: unknown;
      lockedBy: string | null;
      lockedAt: number | null;
      answers: Record<string, string>;
    };
    const next: GameState = {
      ...state,
      scores: { ...state.scores },
      internal: { ...internal, answers: { ...internal.answers } },
      publicData: {
        ...state.publicData,
        buzzedOrder: ((state.publicData.buzzedOrder as Array<{ playerId: string; ts: number }>) ?? []).slice(),
      },
      history: state.history.slice(),
    };
    const nInt = next.internal as typeof internal;

    if (action.type === "buzz" && next.phase === "armed") {
      const ts = action.ts ?? Date.now();
      nInt.lockedBy = action.playerId;
      nInt.lockedAt = ts;
      next.phase = "locked";
      next.publicData.lockedBy = action.playerId;
      (next.publicData.buzzedOrder as Array<{ playerId: string; ts: number }>).push({ playerId: action.playerId, ts });
      return { state: next };
    }

    if (action.type === "submit_answer" && (next.phase === "armed" || next.phase === "locked")) {
      const ans = sanitizeText(String(action.payload?.answer ?? ""), 40);
      nInt.answers[action.playerId] = ans;
      next.publicData.answersSubmitted = Object.keys(nInt.answers);
      if (next.publicData.variant === "rare_scoring" && nInt.answerMeta) {
        const tiers = nInt.answerMeta as { common: string[]; uncommon: string[]; rare: string[] };
        const low = ans.toLowerCase();
        const pts = tiers.rare.includes(low) ? 5 : tiers.uncommon.includes(low) ? 3 : tiers.common.includes(low) ? 1 : 0;
        next.scores[action.playerId] = (next.scores[action.playerId] ?? 0) + pts;
        next.history.push({ round: next.round, summary: `${action.playerId} scored ${pts} (${ans})` });
      }
      if (Object.keys(nInt.answers).length >= next.players.length) {
        next.phase = "revealed";
        next.publicData.answerMeta = nInt.answerMeta;
        next.publicData.answers = { ...nInt.answers };
      }
      return { state: next };
    }

    if (action.type === "award_points") {
      const targetId = String(action.payload?.targetId ?? nInt.lockedBy ?? "");
      const delta = Number(action.payload?.points ?? 100);
      if (!targetId) return { state, error: "No player to award" };
      next.scores[targetId] = (next.scores[targetId] ?? 0) + delta;
      next.phase = "armed";
      nInt.lockedBy = null;
      next.publicData.lockedBy = null;
      next.history.push({ round: next.round, summary: `Awarded ${delta} to ${targetId}` });
      return { state: next };
    }

    if (action.type === "reset_buzzer") {
      next.phase = "armed";
      nInt.lockedBy = null;
      next.publicData.lockedBy = null;
      next.publicData.buzzedOrder = [];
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
      data: state.publicData,
      history: state.history,
    };
  },

  getPrivateView(state: GameState, playerId: string): PrivateView {
    const ans = state.internal.answers as Record<string, string>;
    return {
      playerId,
      secret: ans[playerId] ?? null,
      canAct: state.phase === "armed" || state.phase === "locked",
      prompt: String(state.publicData.prompt ?? "Buzz in!"),
    };
  },
};
