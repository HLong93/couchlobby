import type { EngineId, GameEngine } from "../types.ts";
import { e01DeductionEngine } from "./e01-deduction.ts";
import { e02PromptsEngine } from "./e02-prompts.ts";
import { e03DrawingEngine } from "./e03-drawing.ts";
import { e04SpectrumEngine } from "./e04-spectrum.ts";
import { e05BuzzerEngine } from "./e05-buzzer.ts";
import { e06TeamWordsEngine } from "./e06-teamwords.ts";
import { e07CardDiceEngine } from "./e07-carddice.ts";
import { e08BoardEngine } from "./e08-board.ts";
import { e09DailyEngine } from "./e09-daily.ts";
import { e10UtilitiesEngine } from "./e10-utilities.ts";

export const ENGINES: Record<EngineId, GameEngine> = {
  E01: e01DeductionEngine,
  E02: e02PromptsEngine,
  E03: e03DrawingEngine,
  E04: e04SpectrumEngine,
  E05: e05BuzzerEngine,
  E06: e06TeamWordsEngine,
  E07: e07CardDiceEngine,
  E08: e08BoardEngine,
  E09: e09DailyEngine,
  E10: e10UtilitiesEngine,
};

export function getEngine(id: EngineId): GameEngine {
  return ENGINES[id];
}
