// Pure type-erasable TypeScript interfaces (compatible with Node 22 strip-types, Vite, and Wrangler).

export type EngineId =
  | "E01"
  | "E02"
  | "E03"
  | "E04"
  | "E05"
  | "E06"
  | "E07"
  | "E08"
  | "E09"
  | "E10";

export type PlayMode = "pass_and_play" | "room_code" | "solo_daily" | "host_tool" | "vs_bot";

export type BatchTier = "P0" | "P1";

export interface FaqItem {
  q: string;
  a: string;
}

export interface ExampleRound {
  setup: string;
  samplePrompts: string[];
  outcome: string;
}

export interface GameDefinition {
  id: string;
  name: string;
  slug: string;
  zhSummary: string;
  engine: EngineId;
  engineName: string;
  modes: PlayMode[];
  minPlayers: number;
  maxPlayers: number;
  playersLabel: string;
  durationLabel: string;
  batch: BatchTier;
  seoKeyword: string;
  seoTitle: string;
  seoDescription: string;
  tagline: string;
  howToPlay: string[];
  tips: string[];
  exampleRound: ExampleRound;
  faqs: FaqItem[];
  tmNote: string;
  deckRef: string;
  engineConfig: Record<string, string | number | boolean | string[]>;
}

export interface PlayerInfo {
  id: string;
  name: string;
  isHost?: boolean;
  team?: "A" | "B";
}

export interface GameState {
  engine: EngineId;
  gameSlug: string;
  gameName: string;
  phase: string;
  round: number;
  maxRounds: number;
  seed: number;
  players: PlayerInfo[];
  scores: Record<string, number>;
  config: Record<string, string | number | boolean | string[]>;
  // Internal server/host-only fields. NEVER send directly to clients without getPublicView/getPrivateView.
  internal: Record<string, unknown>;
  publicData: Record<string, unknown>;
  history: Array<{ round: number; summary: string }>;
}

export interface GameAction {
  type: string;
  playerId: string;
  payload?: Record<string, unknown>;
  ts?: number;
}

export interface PublicView {
  engine: EngineId;
  gameSlug: string;
  gameName: string;
  phase: string;
  round: number;
  maxRounds: number;
  players: PlayerInfo[];
  scores: Record<string, number>;
  data: Record<string, unknown>;
  history: Array<{ round: number; summary: string }>;
}

export interface PrivateView {
  playerId: string;
  role?: string;
  secret?: unknown;
  hand?: unknown[];
  canAct: boolean;
  prompt?: string;
}

export interface ActionResult {
  state: GameState;
  error?: string;
}

export interface GameEngine {
  id: EngineId;
  name: string;
  createState: (
    gameDef: GameDefinition,
    players: PlayerInfo[],
    seed: number,
    decks: Record<string, unknown>
  ) => GameState;
  applyAction: (state: GameState, action: GameAction) => ActionResult;
  getPublicView: (state: GameState) => PublicView;
  getPrivateView: (state: GameState, playerId: string) => PrivateView;
}
