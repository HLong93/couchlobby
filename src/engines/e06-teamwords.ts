import type { ActionResult, GameAction, GameDefinition, GameEngine, GameState, PlayerInfo, PrivateView, PublicView } from "../types.ts";
import { createRng, pickOne, sanitizeText, shuffle } from "../utils/safety.ts";

// E06: Team Word Association & Cues Engine (10 games)
export const e06TeamWordsEngine: GameEngine = {
  id: "E06",
  name: "Team Word Association & Cues",

  createState(gameDef: GameDefinition, players: PlayerInfo[], seed: number, decks: Record<string, unknown>): GameState {
    const rng = createRng(seed);
    const variant = String(gameDef.engineConfig.variant ?? "spy_grid_25");
    const gt = (decks["grid-topics"] ?? {}) as { agentWords?: string[] };
    const tr = (decks["trivia-categories"] ?? {}) as { tabooCards?: Array<{ word: string; forbidden: string[] }> };
    const scores: Record<string, number> = {};
    players.forEach((p) => (scores[p.id] = 0));

    const captainId = players[0]?.id ?? "p1";
    let publicBoard: Record<string, unknown> = { variant, captainId };
    let internalSecret: Record<string, unknown> = { captainId };

    if (variant === "taboo_timer") {
      const card = pickOne(tr.tabooCards ?? [{ word: "PIZZA", forbidden: ["cheese", "slice", "crust", "oven", "tomato"] }], rng);
      internalSecret = { captainId, targetCard: card };
      publicBoard = { variant, captainId, status: "Clue-giver describes without forbidden words" };
    } else if (variant === "unique_one_clue") {
      const target = pickOne(gt.agentWords ?? ["ANCHOR", "BRIDGE", "COMPASS"], rng);
      internalSecret = { captainId, targetWord: target, oneWordClues: {} as Record<string, string> };
      publicBoard = { variant, captainId, clueCount: 0, filteredClues: [] as string[] };
    } else {
      const pool = shuffle(gt.agentWords ?? Array.from({ length: 25 }, (_, i) => `WORD${i + 1}`), rng).slice(0, 25);
      const colors = shuffle(
        [
          ...Array(9).fill("A"),
          ...Array(8).fill("B"),
          ...Array(7).fill("neutral"),
          "trap",
        ],
        rng
      );
      internalSecret = { captainId, keyMap: colors };
      publicBoard = {
        variant,
        captainId,
        activeTeam: "A",
        tiles: pool.map((w, idx) => ({ idx, word: w, revealed: false, team: null as string | null })),
        clue: null as { word: string; count: number } | null,
      };
    }

    return {
      engine: "E06",
      gameSlug: gameDef.slug,
      gameName: gameDef.name,
      phase: "active",
      round: 1,
      maxRounds: Number(gameDef.engineConfig.defaultRounds ?? 1),
      seed,
      players,
      scores,
      config: gameDef.engineConfig,
      internal: internalSecret,
      publicData: publicBoard,
      history: [],
    };
  },

  applyAction(state: GameState, action: GameAction): ActionResult {
    const next: GameState = {
      ...state,
      scores: { ...state.scores },
      internal: { ...state.internal },
      publicData: { ...state.publicData },
      history: state.history.slice(),
    };

    if (action.type === "give_clue") {
      const word = sanitizeText(String(action.payload?.word ?? ""), 24).toUpperCase();
      const count = Math.max(1, Math.min(9, Number(action.payload?.count ?? 1)));
      if (!word) return { state, error: "Empty clue" };
      next.publicData.clue = { word, count };
      if (next.internal.oneWordClues) {
        const clues = { ...(next.internal.oneWordClues as Record<string, string>) };
        clues[action.playerId] = word;
        next.internal.oneWordClues = clues;
        next.publicData.clueCount = Object.keys(clues).length;
        // Deduplicate colliding clues automatically (like co-op one-word clue games)
        const freq: Record<string, number> = {};
        Object.values(clues).forEach((c) => (freq[c] = (freq[c] ?? 0) + 1));
        next.publicData.filteredClues = Object.values(clues).filter((c) => freq[c] === 1);
      }
      return { state: next };
    }

    if (action.type === "reveal_tile") {
      const idx = Number(action.payload?.idx);
      const tiles = ((next.publicData.tiles as Array<{ idx: number; word: string; revealed: boolean; team: string | null }>) ?? []).map((t) => ({ ...t }));
      const keyMap = next.internal.keyMap as string[] | undefined;
      if (!keyMap || !tiles[idx] || tiles[idx].revealed) return { state, error: "Invalid tile" };
      const team = keyMap[idx];
      tiles[idx].revealed = true;
      tiles[idx].team = team;
      next.publicData.tiles = tiles;
      if (team === "trap") {
        next.phase = "ended";
        next.publicData.winner = "other";
        next.history.push({ round: next.round, summary: `Trap hit on ${tiles[idx].word}!` });
      } else if (team === "A" || team === "B") {
        next.scores[action.playerId] = (next.scores[action.playerId] ?? 0) + 1;
        next.history.push({ round: next.round, summary: `Revealed ${tiles[idx].word} (${team})` });
      }
      return { state: next };
    }

    if (action.type === "score_card") {
      next.scores[action.playerId] = (next.scores[action.playerId] ?? 0) + (action.payload?.correct ? 1 : 0);
      next.phase = "ended";
      next.history.push({ round: next.round, summary: action.payload?.correct ? "Card guessed!" : "Card skipped." });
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
      // Strictly excludes keyMap / targetCard / targetWord
      data: state.publicData,
      history: state.history,
    };
  },

  getPrivateView(state: GameState, playerId: string): PrivateView {
    const captainId = String(state.internal.captainId ?? "");
    const isCaptain = playerId === captainId;
    const isOneClue = state.publicData.variant === "unique_one_clue";
    return {
      playerId,
      role: isCaptain ? "captain" : "teammate",
      secret: isCaptain
        ? (state.internal.keyMap ?? state.internal.targetCard ?? null)
        : isOneClue
        ? state.internal.targetWord ?? null
        : null,
      canAct: true,
      prompt: isCaptain ? "Guide your team using the private key." : "Coordinate and submit your guess!",
    };
  },
};
