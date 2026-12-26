import type { ActionResult, GameAction, GameDefinition, GameEngine, GameState, PlayerInfo, PrivateView, PublicView } from "../types.ts";

// E08: 2-Player / Turn-Based Micro Board Engine (8 games)
export const e08BoardEngine: GameEngine = {
  id: "E08",
  name: "2P Turn-Based Micro Board",

  createState(gameDef: GameDefinition, players: PlayerInfo[], seed: number): GameState {
    const variant = String(gameDef.engineConfig.variant ?? "ultimate_ttt");
    const scores: Record<string, number> = {};
    players.forEach((p) => (scores[p.id] = 0));
    const size = variant === "connect_four" ? 6 : variant === "five_in_row" ? 15 : variant === "ultimate_ttt" ? 9 : 8;
    const cols = variant === "connect_four" ? 7 : size;

    return {
      engine: "E08",
      gameSlug: gameDef.slug,
      gameName: gameDef.name,
      phase: "playing",
      round: 1,
      maxRounds: 1,
      seed,
      players,
      scores,
      config: gameDef.engineConfig,
      internal: { size, cols },
      publicData: {
        variant,
        rows: size,
        cols,
        board: Array(size * cols).fill(null) as Array<string | null>,
        turnIndex: 0,
        activePlayerId: players[0]?.id ?? "p1",
        forcedSubBoard: null as number | null,
        moveCount: 0,
      },
      history: [],
    };
  },

  applyAction(state: GameState, action: GameAction): ActionResult {
    const next: GameState = {
      ...state,
      scores: { ...state.scores },
      publicData: {
        ...state.publicData,
        board: ((state.publicData.board as Array<string | null>) ?? []).slice(),
      },
      history: state.history.slice(),
    };

    if (action.type === "place_move" && next.phase === "playing") {
      const board = next.publicData.board as Array<string | null>;
      const cols = Number(next.publicData.cols ?? 8);
      const cellIdx = Number(action.payload?.index ?? 0);
      if (cellIdx < 0 || cellIdx >= board.length) return { state, error: "Out of bounds" };
      if (board[cellIdx] !== null) return { state, error: "Cell occupied" };
      board[cellIdx] = action.playerId;

      const moves = Number(next.publicData.moveCount ?? 0) + 1;
      next.publicData.moveCount = moves;
      next.scores[action.playerId] = (next.scores[action.playerId] ?? 0) + 1;
      if (next.publicData.variant === "ultimate_ttt") {
        // Record next forced 3x3 sub-board index (0..8)
        const r = Math.floor(cellIdx / cols);
        const c = cellIdx % cols;
        next.publicData.forcedSubBoard = (r % 3) * 3 + (c % 3);
      }
      const ti = (Number(next.publicData.turnIndex ?? 0) + 1) % Math.max(1, next.players.length);
      next.publicData.turnIndex = ti;
      next.publicData.activePlayerId = next.players[ti]?.id;
      next.history.push({ round: next.round, summary: `${action.playerId} moved to cell ${cellIdx}` });
      return { state: next };
    }

    if (action.type === "resign") {
      next.phase = "ended";
      next.publicData.resignedBy = action.playerId;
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
      data: state.publicData,
      history: state.history,
    };
  },

  getPrivateView(state: GameState, playerId: string): PrivateView {
    return {
      playerId,
      canAct: state.phase === "playing" && state.publicData.activePlayerId === playerId,
      prompt: state.publicData.activePlayerId === playerId ? "Make your move." : "Opponent's turn.",
    };
  },
};
