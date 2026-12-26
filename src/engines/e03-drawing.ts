import type { ActionResult, GameAction, GameDefinition, GameEngine, GameState, PlayerInfo, PrivateView, PublicView } from "../types.ts";
import { createRng, pickOne, sanitizeText } from "../utils/safety.ts";

// E03: Canvas Drawing & Guessing Engine (10 games)
export const e03DrawingEngine: GameEngine = {
  id: "E03",
  name: "Canvas Drawing & Guessing",

  createState(gameDef: GameDefinition, players: PlayerInfo[], seed: number, decks: Record<string, unknown>): GameState {
    const rng = createRng(seed);
    const variant = String(gameDef.engineConfig.variant ?? "speed_guess");
    const dw = (decks["drawing-words"] ?? {}) as {
      easy?: string[];
      medium?: string[];
      emojiClues?: Array<{ emojis: string; answer: string }>;
    };
    const scores: Record<string, number> = {};
    players.forEach((p) => (scores[p.id] = 0));

    const drawerId = players[0]?.id ?? "p1";
    const fakeId = variant === "fake_stroke" && players.length > 2 ? players[players.length - 1].id : null;
    let secretWord = pickOne([...(dw.easy ?? ["Apple"]), ...(dw.medium ?? ["Lighthouse"])], rng);
    let emojiHint: string | null = null;
    if (variant === "emoji_only") {
      const ec = pickOne(dw.emojiClues ?? [{ emojis: "🌧️🌈", answer: "Rainbow" }], rng);
      secretWord = ec.answer;
      emojiHint = ec.emojis;
    }

    return {
      engine: "E03",
      gameSlug: gameDef.slug,
      gameName: gameDef.name,
      phase: "drawing",
      round: 1,
      maxRounds: Number(gameDef.engineConfig.defaultRounds ?? 3),
      seed,
      players,
      scores,
      config: gameDef.engineConfig,
      internal: {
        secretWord,
        drawerId,
        fakeId,
        strokes: [] as Array<{ playerId: string; points: Array<[number, number]>; color: string }>,
        correctGuessers: [] as string[],
      },
      publicData: {
        variant,
        drawerId,
        wordLength: secretWord.replace(/\s+/g, "").length,
        blindMode: variant === "blind_ink",
        emojiHint,
        strokeCount: 0,
        strokes: [] as Array<{ playerId: string; points: Array<[number, number]>; color: string }>,
        guesses: [] as Array<{ playerId: string; text: string; correct: boolean }>,
      },
      history: [],
    };
  },

  applyAction(state: GameState, action: GameAction): ActionResult {
    const internal = state.internal as {
      secretWord: string;
      drawerId: string;
      fakeId: string | null;
      strokes: Array<{ playerId: string; points: Array<[number, number]>; color: string }>;
      correctGuessers: string[];
    };
    const next: GameState = {
      ...state,
      scores: { ...state.scores },
      internal: { ...internal, strokes: internal.strokes.slice(), correctGuessers: internal.correctGuessers.slice() },
      publicData: {
        ...state.publicData,
        guesses: ((state.publicData.guesses as Array<{ playerId: string; text: string; correct: boolean }>) ?? []).slice(),
      },
      history: state.history.slice(),
    };
    const nInt = next.internal as typeof internal;

    if (action.type === "add_stroke" && next.phase === "drawing") {
      const points = Array.isArray(action.payload?.points) ? (action.payload.points as Array<[number, number]>).slice(0, 200) : [];
      const color = String(action.payload?.color ?? "#111827").slice(0, 16);
      const stroke = { playerId: action.playerId, points, color };
      nInt.strokes.push(stroke);
      next.publicData.strokeCount = nInt.strokes.length;
      if (!next.publicData.blindMode) {
        next.publicData.strokes = nInt.strokes.slice();
      }
      return { state: next };
    }

    if (action.type === "submit_guess" && next.phase === "drawing") {
      const guess = sanitizeText(String(action.payload?.guess ?? ""), 40);
      if (!guess) return { state, error: "Empty guess" };
      const correct = guess.toLowerCase() === nInt.secretWord.toLowerCase();
      (next.publicData.guesses as Array<{ playerId: string; text: string; correct: boolean }>).push({
        playerId: action.playerId,
        text: correct ? "*** CORRECT ***" : guess,
        correct,
      });
      if (correct && !nInt.correctGuessers.includes(action.playerId)) {
        nInt.correctGuessers.push(action.playerId);
        const pts = Math.max(50, 150 - (nInt.correctGuessers.length - 1) * 25);
        next.scores[action.playerId] = (next.scores[action.playerId] ?? 0) + pts;
        next.scores[nInt.drawerId] = (next.scores[nInt.drawerId] ?? 0) + 50;
      }
      if (nInt.correctGuessers.length >= Math.max(1, next.players.length - 1)) {
        next.phase = "reveal";
        next.publicData.strokes = nInt.strokes.slice();
        next.publicData.revealedWord = nInt.secretWord;
        next.history.push({ round: next.round, summary: `Round solved: ${nInt.secretWord}` });
      }
      return { state: next };
    }

    if (action.type === "finish_drawing" && next.phase === "drawing") {
      next.phase = "reveal";
      next.publicData.strokes = nInt.strokes.slice();
      next.publicData.revealedWord = nInt.secretWord;
      next.history.push({ round: next.round, summary: `Drawing revealed: ${nInt.secretWord}` });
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
    const { secretWord, drawerId, fakeId } = state.internal as { secretWord: string; drawerId: string; fakeId: string | null };
    const isFake = fakeId !== null && playerId === fakeId;
    const canSeeWord = (playerId === drawerId || (fakeId !== null && !isFake)) && !isFake;
    return {
      playerId,
      role: isFake ? "fake_artist" : playerId === drawerId ? "drawer" : "guesser",
      secret: canSeeWord ? secretWord : null,
      canAct: true,
      prompt: canSeeWord ? `Draw or clue: ${secretWord}` : isFake ? "Blend in without knowing the word!" : "Guess the drawing!",
    };
  },
};
