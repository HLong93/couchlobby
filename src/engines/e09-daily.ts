import type { ActionResult, GameAction, GameDefinition, GameEngine, GameState, PlayerInfo, PrivateView, PublicView } from "../types.ts";

function evaluateFiveGuess(target: string, guess: string): string[] {
  const res = Array(5).fill("absent");
  const pool = target.split("");
  for (let i = 0; i < 5; i++) {
    if (guess[i] === target[i]) {
      res[i] = "correct";
      pool[i] = "_";
    }
  }
  for (let i = 0; i < 5; i++) {
    if (res[i] === "correct") continue;
    const idx = pool.indexOf(guess[i]);
    if (idx !== -1) {
      res[i] = "present";
      pool[idx] = "_";
    }
  }
  return res;
}

// E09: Daily Solo Retention Puzzle Engine (8 games)
export const e09DailyEngine: GameEngine = {
  id: "E09",
  name: "Daily Solo Retention Puzzles",

  createState(gameDef: GameDefinition, players: PlayerInfo[], seed: number, decks: Record<string, unknown>): GameState {
    const variant = String(gameDef.engineConfig.variant ?? "daily_five");
    const dp = (decks["daily-puzzles-seed"] ?? {}) as Record<string, unknown>;
    const dayIdx = Math.abs(seed) % 30;
    const scores: Record<string, number> = {};
    players.forEach((p) => (scores[p.id] = 0));

    let internalAnswer: unknown = null;
    let publicPuzzle: Record<string, unknown> = { variant, day: dayIdx + 1, attempts: [] as unknown[] };

    if (variant === "daily_five") {
      const df = (dp.dailyFive ?? { targets: ["APPLE"] }) as { targets: string[] };
      internalAnswer = df.targets[dayIdx % df.targets.length];
      publicPuzzle = { ...publicPuzzle, wordLength: 5, maxAttempts: 6 };
    } else if (variant === "daily_groups") {
      const list = (dp.dailyGroups ?? []) as Array<{ categories: Array<{ name: string; words: string[] }> }>;
      const day = list[dayIdx % Math.max(1, list.length)];
      internalAnswer = day?.categories ?? [];
      publicPuzzle = {
        ...publicPuzzle,
        words: (day?.categories ?? []).flatMap((c) => c.words),
        solvedGroups: [] as string[],
      };
    } else if (variant === "daily_path") {
      const list = (dp.dailyPath ?? []) as Array<{ size: number; clues: unknown[]; solution: number[][] }>;
      const day = list[dayIdx % Math.max(1, list.length)];
      internalAnswer = day?.solution ?? [];
      publicPuzzle = { ...publicPuzzle, size: day?.size ?? 5, clues: day?.clues ?? [] };
    } else if (variant === "daily_stars") {
      const list = (dp.dailyStars ?? []) as Array<{ size: number; regions: number[][]; solution: number[][] }>;
      const day = list[dayIdx % Math.max(1, list.length)];
      internalAnswer = day?.solution ?? [];
      publicPuzzle = { ...publicPuzzle, size: day?.size ?? 6, regions: day?.regions ?? [] };
    } else if (variant === "daily_target") {
      const list = (dp.dailyTarget ?? []) as Array<{ numbers: number[]; target: number; sampleSolution: string }>;
      const day = list[dayIdx % Math.max(1, list.length)];
      internalAnswer = day?.sampleSolution ?? "";
      publicPuzzle = { ...publicPuzzle, numbers: day?.numbers ?? [25, 50, 2, 4, 6, 8], target: day?.target ?? 100 };
    } else if (variant === "daily_hive") {
      const list = (dp.dailyHive ?? []) as Array<{ center: string; letters: string[]; pangram: string; validWords: string[] }>;
      const day = list[dayIdx % Math.max(1, list.length)];
      internalAnswer = day?.validWords ?? [];
      publicPuzzle = { ...publicPuzzle, center: day?.center ?? "A", letters: day?.letters ?? [], foundWords: [] as string[] };
    } else if (variant === "daily_rarity") {
      const list = (dp.dailyRarity ?? []) as Array<{ prompt: string; tiers: { common: string[]; uncommon: string[]; rare: string[] } }>;
      const day = list[dayIdx % Math.max(1, list.length)];
      internalAnswer = day?.tiers ?? { common: [], uncommon: [], rare: [] };
      publicPuzzle = { ...publicPuzzle, prompt: day?.prompt ?? "Name a green fruit" };
    } else {
      const list = (dp.dailyMini ?? []) as Array<{ size: number; grid: string[]; acrossClues: string[]; downClues: string[] }>;
      const day = list[dayIdx % Math.max(1, list.length)];
      internalAnswer = day?.grid ?? [];
      publicPuzzle = { ...publicPuzzle, size: day?.size ?? 5, acrossClues: day?.acrossClues ?? [], downClues: day?.downClues ?? [] };
    }

    return {
      engine: "E09",
      gameSlug: gameDef.slug,
      gameName: gameDef.name,
      phase: "solving",
      round: 1,
      maxRounds: 1,
      seed,
      players,
      scores,
      config: gameDef.engineConfig,
      internal: { answer: internalAnswer },
      publicData: publicPuzzle,
      history: [],
    };
  },

  applyAction(state: GameState, action: GameAction): ActionResult {
    const next: GameState = {
      ...state,
      scores: { ...state.scores },
      publicData: {
        ...state.publicData,
        attempts: ((state.publicData.attempts as unknown[]) ?? []).slice(),
      },
      history: state.history.slice(),
    };

    if (action.type === "submit_attempt" && next.phase === "solving") {
      const variant = String(next.publicData.variant ?? "");
      const value = action.payload?.value;

      if (variant === "daily_five") {
        const target = String(next.internal.answer ?? "APPLE").toUpperCase();
        const guess = String(value ?? "").trim().toUpperCase();
        if (guess.length !== 5) return { state, error: "Guess must be 5 letters" };
        const feedback = evaluateFiveGuess(target, guess);
        (next.publicData.attempts as unknown[]).push({ guess, feedback });
        if (guess === target) {
          next.phase = "solved";
          next.scores[action.playerId] = 100;
          next.history.push({ round: 1, summary: `Solved ${target}!` });
        }
        return { state: next };
      }

      if (variant === "daily_target") {
        const num = Number(value);
        const target = Number(next.publicData.target);
        const diff = Math.abs(num - target);
        (next.publicData.attempts as unknown[]).push({ value: num, diff });
        if (diff === 0) {
          next.phase = "solved";
          next.scores[action.playerId] = 100;
        }
        return { state: next };
      }

      if (variant === "daily_rarity") {
        const ans = String(value ?? "").trim().toLowerCase();
        const tiers = next.internal.answer as { common: string[]; uncommon: string[]; rare: string[] };
        const pts = tiers.rare.includes(ans) ? 100 : tiers.uncommon.includes(ans) ? 60 : tiers.common.includes(ans) ? 25 : 0;
        next.scores[action.playerId] = pts;
        next.phase = "solved";
        next.publicData.result = { answer: ans, points: pts };
        return { state: next };
      }

      // Generic attempt tracking for groups/path/stars/hive/mini
      (next.publicData.attempts as unknown[]).push(value);
      next.phase = "solved";
      next.scores[action.playerId] = 100;
      next.history.push({ round: 1, summary: `Daily puzzle submitted (${variant})` });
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
      // Keep daily solution strictly in internal so client cannot peek before solving
      data: state.publicData,
      history: state.history,
    };
  },

  getPrivateView(state: GameState, playerId: string): PrivateView {
    return {
      playerId,
      canAct: state.phase === "solving",
      prompt: state.phase === "solved" ? "Puzzle complete — share your spoiler-free score!" : "Solve today's puzzle.",
    };
  },
};
