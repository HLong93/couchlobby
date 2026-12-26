import type { ActionResult, GameAction, GameDefinition, GameEngine, GameState, PlayerInfo, PrivateView, PublicView } from "../types.ts";
import { createRng, pickOne, sanitizeText, shuffle } from "../utils/safety.ts";

// E02: Prompt, Bluff & Voting Party Engine (12 games)
export const e02PromptsEngine: GameEngine = {
  id: "E02",
  name: "Prompt, Bluff & Voting Party",

  createState(gameDef: GameDefinition, players: PlayerInfo[], seed: number, decks: Record<string, unknown>): GameState {
    const rng = createRng(seed);
    const variant = String(gameDef.engineConfig.variant ?? "head_to_head");
    const pb = (decks["prompts-bluff"] ?? {}) as {
      bluffTrivia?: Array<{ q: string; a: string; decoys: string[] }>;
      witPrompts?: string[];
      hotTakes?: string[];
      mostLikely?: string[];
      dilemmas?: Array<{ a: string; b: string }>;
      acronyms?: string[];
      wildPitches?: string[];
      excuses?: string[];
    };

    const scores: Record<string, number> = {};
    players.forEach((p) => (scores[p.id] = 0));

    let prompt = "Write your funniest response!";
    let correctAnswer: string | null = null;
    let options: string[] | null = null;

    if (variant === "bluff_trivia") {
      const item = pickOne(pb.bluffTrivia ?? [{ q: "National animal of Scotland?", a: "Unicorn", decoys: ["Lion"] }], rng);
      prompt = item.q;
      correctAnswer = item.a;
    } else if (variant === "debate_vote") {
      prompt = pickOne(pb.hotTakes ?? ["Waffles beat pancakes."], rng);
    } else if (variant === "room_poll") {
      prompt = pickOne(pb.mostLikely ?? ["Most likely to bring extra snacks"], rng);
      options = players.map((p) => p.name);
    } else if (variant === "binary_poll") {
      const d = pickOne(pb.dilemmas ?? [{ a: "Mountains", b: "Beach" }], rng);
      prompt = `Choose: ${d.a} vs ${d.b}`;
      options = [d.a, d.b];
    } else if (variant === "acronym_vote") {
      prompt = `Expand this acronym: ${pickOne(pb.acronyms ?? ["COZY"], rng)}`;
    } else if (variant === "pitch_vote") {
      prompt = `Pitch this product in 1 sentence: ${pickOne(pb.wildPitches ?? ["Solar umbrella"], rng)}`;
    } else if (variant === "excuse_vote") {
      prompt = `Give your best excuse: ${pickOne(pb.excuses ?? ["Missed the call"], rng)}`;
    } else {
      prompt = pickOne(pb.witPrompts ?? ["Worst slogan for a bakery"], rng);
    }

    return {
      engine: "E02",
      gameSlug: gameDef.slug,
      gameName: gameDef.name,
      phase: options ? "vote" : "submit",
      round: 1,
      maxRounds: Number(gameDef.engineConfig.defaultRounds ?? 3),
      seed,
      players,
      scores,
      config: gameDef.engineConfig,
      internal: {
        correctAnswer,
        submissions: {} as Record<string, string>,
        votes: {} as Record<string, string>,
        ballot: options ? options.map((txt, i) => ({ id: `opt_${i}`, text: txt, authorId: null as string | null })) : [],
      },
      publicData: {
        variant,
        prompt,
        submittedCount: 0,
        ballot: options ? options.map((txt, i) => ({ id: `opt_${i}`, text: txt })) : [],
      },
      history: [],
    };
  },

  applyAction(state: GameState, action: GameAction): ActionResult {
    const internal = state.internal as {
      correctAnswer: string | null;
      submissions: Record<string, string>;
      votes: Record<string, string>;
      ballot: Array<{ id: string; text: string; authorId: string | null }>;
    };
    const next: GameState = {
      ...state,
      scores: { ...state.scores },
      internal: {
        ...internal,
        submissions: { ...internal.submissions },
        votes: { ...internal.votes },
        ballot: internal.ballot.slice(),
      },
      publicData: { ...state.publicData },
      history: state.history.slice(),
    };
    const nInt = next.internal as typeof internal;

    if (action.type === "submit_answer" && next.phase === "submit") {
      const text = sanitizeText(String(action.payload?.text ?? ""), 120);
      if (!text) return { state, error: "Empty answer" };
      nInt.submissions[action.playerId] = text;
      next.publicData.submittedCount = Object.keys(nInt.submissions).length;
      if (Object.keys(nInt.submissions).length >= next.players.length) {
        const entries = Object.entries(nInt.submissions).map(([pid, txt], idx) => ({
          id: `sub_${idx}`,
          text: txt,
          authorId: pid as string | null,
        }));
        if (nInt.correctAnswer) {
          entries.push({ id: "real_ans", text: nInt.correctAnswer, authorId: "__REAL__" });
        }
        nInt.ballot = shuffle(entries, createRng(next.seed + next.round));
        // Public ballot intentionally hides authorId during voting!
        next.publicData.ballot = nInt.ballot.map((b) => ({ id: b.id, text: b.text }));
        next.phase = "vote";
      }
      return { state: next };
    }

    if (action.type === "cast_vote" && next.phase === "vote") {
      const choiceId = String(action.payload?.choiceId ?? "");
      const choice = nInt.ballot.find((b) => b.id === choiceId);
      if (!choice) return { state, error: "Invalid vote choice" };
      nInt.votes[action.playerId] = choiceId;
      if (Object.keys(nInt.votes).length >= next.players.length) {
        const tally: Record<string, number> = {};
        Object.entries(nInt.votes).forEach(([voterId, cid]) => {
          tally[cid] = (tally[cid] ?? 0) + 1;
          const picked = nInt.ballot.find((b) => b.id === cid);
          if (picked?.authorId === "__REAL__") {
            next.scores[voterId] = (next.scores[voterId] ?? 0) + 200;
          } else if (picked?.authorId && picked.authorId !== voterId) {
            next.scores[picked.authorId] = (next.scores[picked.authorId] ?? 0) + 100;
          }
        });
        next.phase = "results";
        next.publicData.results = {
          tally,
          revealedBallot: nInt.ballot,
          correctAnswer: nInt.correctAnswer,
        };
        next.history.push({ round: next.round, summary: `Round ${next.round} voting complete.` });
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
      data: state.publicData,
      history: state.history,
    };
  },

  getPrivateView(state: GameState, playerId: string): PrivateView {
    const subs = state.internal.submissions as Record<string, string>;
    return {
      playerId,
      secret: subs[playerId] ?? null,
      canAct: state.phase === "submit" || state.phase === "vote",
      prompt: String(state.publicData.prompt ?? ""),
    };
  },
};
