import type { ActionResult, GameAction, GameDefinition, GameEngine, GameState, PlayerInfo, PrivateView, PublicView } from "../types.ts";
import { createRng, pickOne, shuffle } from "../utils/safety.ts";

// E10: Icebreakers & Host Utilities Engine (8 games)
export const e10UtilitiesEngine: GameEngine = {
  id: "E10",
  name: "Icebreakers & Host Utilities",

  createState(gameDef: GameDefinition, players: PlayerInfo[], seed: number, decks: Record<string, unknown>): GameState {
    const rng = createRng(seed);
    const variant = String(gameDef.engineConfig.variant ?? "charades_deck");
    const ice = (decks["icebreakers"] ?? {}) as {
      charades?: string[];
      neverHaveIEver?: string[];
      truths?: string[];
      dares?: string[];
      wheelPresets?: Array<{ name: string; options: string[] }>;
    };
    const scores: Record<string, number> = {};
    players.forEach((p) => (scores[p.id] = 0));

    let currentCard = "Ready!";
    let options: string[] = [];
    if (variant === "charades_deck") currentCard = pickOne(ice.charades ?? ["Flipping a pancake"], rng);
    else if (variant === "never_ever") currentCard = pickOne(ice.neverHaveIEver ?? ["Never have I ever overslept."], rng);
    else if (variant === "truth_dare") currentCard = pickOne(ice.truths ?? ["Favorite comfort food?"], rng);
    else if (variant === "wheel_spinner") {
      const preset = pickOne(ice.wheelPresets ?? [{ name: "Quick Starter", options: ["Word Mole", "Mind Dial"] }], rng);
      options = preset.options;
      currentCard = preset.name;
    }

    return {
      engine: "E10",
      gameSlug: gameDef.slug,
      gameName: gameDef.name,
      phase: "ready",
      round: 1,
      maxRounds: 1,
      seed,
      players,
      scores,
      config: gameDef.engineConfig,
      internal: { deckData: ice },
      publicData: { variant, currentCard, options, teams: null as { A: string[]; B: string[] } | null, lastResult: null as unknown },
      history: [],
    };
  },

  applyAction(state: GameState, action: GameAction): ActionResult {
    const rng = createRng(state.seed + state.history.length + 7);
    const next: GameState = {
      ...state,
      scores: { ...state.scores },
      publicData: { ...state.publicData },
      history: state.history.slice(),
    };
    const ice = (next.internal.deckData ?? {}) as { charades?: string[]; neverHaveIEver?: string[]; truths?: string[]; dares?: string[] };

    if (action.type === "next_card") {
      const kind = String(action.payload?.kind ?? next.publicData.variant);
      if (kind === "dare") next.publicData.currentCard = pickOne(ice.dares ?? ["Hum a tune!"], rng);
      else if (kind === "truth" || kind === "truth_dare") next.publicData.currentCard = pickOne(ice.truths ?? ["Best trip ever?"], rng);
      else if (kind === "never_ever") next.publicData.currentCard = pickOne(ice.neverHaveIEver ?? ["Never have I ever overslept."], rng);
      else next.publicData.currentCard = pickOne(ice.charades ?? ["Walking a dog"], rng);
      next.history.push({ round: next.round, summary: "Drew next card" });
      return { state: next };
    }

    if (action.type === "spin_wheel") {
      const opts = (next.publicData.options as string[]) ?? [];
      const picked = opts.length > 0 ? pickOne(opts, rng) : "Wild choice!";
      next.publicData.lastResult = picked;
      next.history.push({ round: next.round, summary: `Wheel picked: ${picked}` });
      return { state: next };
    }

    if (action.type === "split_teams") {
      const shuffled = shuffle(next.players.map((p) => p.name), rng);
      const mid = Math.ceil(shuffled.length / 2);
      next.publicData.teams = { A: shuffled.slice(0, mid), B: shuffled.slice(mid) };
      next.history.push({ round: next.round, summary: "Teams split" });
      return { state: next };
    }

    if (action.type === "update_score") {
      const pid = String(action.payload?.targetId ?? action.playerId);
      const delta = Number(action.payload?.delta ?? 1);
      next.scores[pid] = (next.scores[pid] ?? 0) + delta;
      next.history.push({ round: next.round, summary: `Score ${delta >= 0 ? "+" : ""}${delta} for ${pid}` });
      return { state: next };
    }

    if (action.type === "roll_dice") {
      const sides = Math.max(2, Math.min(100, Number(action.payload?.sides ?? 6)));
      const value = 1 + Math.floor(rng() * sides);
      next.publicData.lastResult = { sides, value };
      next.history.push({ round: next.round, summary: `Rolled d${sides}: ${value}` });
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
    return { playerId, canAct: true, prompt: String(state.publicData.currentCard ?? "Ready!") };
  },
};
