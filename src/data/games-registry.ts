import type { GameDefinition, EngineId } from "../types.ts";
import registryData from "./games-registry-data.ts";

export const GAMES_REGISTRY: GameDefinition[] = registryData.games as GameDefinition[];

export function getGameBySlug(slug: string): GameDefinition | undefined {
  return GAMES_REGISTRY.find((g) => g.slug === slug);
}

export function getGamesByEngine(engine: EngineId): GameDefinition[] {
  return GAMES_REGISTRY.filter((g) => g.engine === engine);
}

export const P0_FLAGSHIP_GAMES: GameDefinition[] = GAMES_REGISTRY.filter((g) => g.batch === "P0");
