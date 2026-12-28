// Production Cloudflare Durable Objects room relay using the WebSocket Hibernation API.
// Idle rooms drop out of memory with zero GB-s duration billing; incoming WS messages bill at 20:1.
// V12 Protocol: reconnect tokens, soft disconnect, controller_input routing,
// strict per-player scrubbed stage_sync + replay cache, synced soundboard (1.2s cooldown), slug aliases.

import type { GameState, PlayerInfo } from "../src/types.ts";
import { getEngine } from "../src/engines/index.ts";
import { getGameBySlug } from "../src/data/games-registry.ts";
import {
  generateRoomCode,
  isValidRoomCode,
  sanitizeDisplayName,
  sanitizeText,
  SlidingWindowLimiter,
} from "../src/utils/safety.ts";

export type RoomRole = "host" | "player" | "tv" | "audience";

interface Attachment {
  weekendUntil?: number;
  playerId: string;
  name: string;
  isHost: boolean;
  role?: RoomRole;
  avatarIdx?: number;
  replayedSeq?: string;
}

interface RosterPlayer extends PlayerInfo {
  avatarIdx?: number;
  role?: RoomRole;
  connected?: boolean;
}

interface AudienceMember {
  id: string;
  name: string;
  avatarIdx?: number;
}

interface VoteCandidate {
  slug: string;
  name: string;
  nameZh: string;
}

interface VoteState {
  candidates: VoteCandidate[];
  votes: Record<string, string>;
  openedAt: number;
  openedBy: string;
}

interface AudiencePoll {
  pollId: string;
  choices: Record<string, string>;
  tally: Record<string, number>;
  updatedAt: number;
}

interface CachedStageSync {
  gameId: string;
  seq: number;
  state: Record<string, unknown>;
  privateByPlayer: Record<string, unknown> | null;
  fromHost: string;
  ts: number;
}

interface RoomSnapshot {
  roomCode: string;
  gameSlug: string;
  players: RosterPlayer[];
  audience: AudienceMember[];
  tvCount: number;
  voteState: VoteState | null;
  audiencePoll: AudiencePoll | null;
  state: GameState | null;
  tokens: Record<string, string>;
  lastStageSync: CachedStageSync | null;
  hostDisconnectedAt: number | null;
  updatedAt: number;
}

// Minimal structural interfaces so this file compiles cleanly without @cloudflare/workers-types installed locally.
interface DurableObjectStateLike {
  storage: {
    get<T>(key: string): Promise<T | undefined>;
    put<T>(key: string, value: T): Promise<void>;
    deleteAll(): Promise<void>;
    setAlarm(scheduledTime: number): Promise<void>;
  };
  acceptWebSocket(ws: WebSocketLike): void;
  getWebSockets(): WebSocketLike[];
}

interface WebSocketLike {
  send(data: string): void;
  close(code?: number, reason?: string): void;
  serializeAttachment(value: unknown): void;
  deserializeAttachment(): unknown;
}

const MAX_PLAYERS_FREE = 16;
const MAX_PLAYERS_HOST_PASS = 32;
const IDLE_EXPIRE_MS = 1000 * 60 * 60 * 4; // 4 hours
const HOST_GRACE_MS = 15000;
const MAX_CONTROLLER_PAYLOAD_BYTES = 16384; // 16 KB
const MAX_STAGE_SYNC_BYTES = 98304; // 96 KB
const SOUNDBOARD_COOLDOWN_MS = 1200;

const VALID_ROLES = new Set<RoomRole>(["host", "player", "tv", "audience"]);
const VALID_SOUNDBOARD_CLIPS = new Set<string>(["rimshot", "crickets", "gavel", "gasp", "airhorn", "tada"]);
const AUDIENCE_ACTIONS = new Set<string>([
  "vote_entry",
  "audience_vote",
  "nominate",
  "buzz_cheer",
  "vote_player",
  "pick_side",
  "court_verdict",
]);
const SLUG_ALIASES: Record<string, string> = {
  "quiz-showdown": "relay-trivia",
};

function resolveSlugAlias(slug: string): string {
  const s = String(slug ?? "").trim().toLowerCase();
  return SLUG_ALIASES[s] ?? s;
}

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return Boolean(val) && typeof val === "object" && !Array.isArray(val);
}

function makeHexToken(byteCount = 16): string {
  const bytes = new Uint8Array(byteCount);
  globalThis.crypto.getRandomValues(bytes);
  let out = "";
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, "0");
  }
  return out;
}

function normalizeRole(raw: unknown, fallback: RoomRole = "player"): RoomRole {
  const s = String(raw ?? "").toLowerCase() as RoomRole;
  return VALID_ROLES.has(s) ? s : fallback;
}

function normalizeAvatarIdx(raw: unknown): number {
  const n = Number(raw);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(20, Math.floor(n)));
}

function cleanShortText(raw: unknown, maxLen: number): string {
  return String(raw ?? "")
    .replace(/[<>&"'`]/g, "")
    .replace(/[\x00-\x1F\x7F]/g, "")
    .trim()
    .slice(0, maxLen);
}

function cleanActionName(raw: unknown): string {
  const s = String(raw ?? "").trim();
  return /^[a-zA-Z0-9_-]{1,32}$/.test(s) ? s : "";
}

function cleanSoundKey(raw: unknown): string {
  return String(raw ?? "")
    .replace(/[^a-zA-Z0-9_-]/g, "")
    .slice(0, 32);
}

function sanitizePayloadValue(val: unknown, depth = 0): unknown {
  if (depth > 4) return null;
  if (typeof val === "string") {
    return sanitizeText(val)
      .replace(/[<>&"'`]/g, "")
      .replace(/[\x00-\x1F\x7F]/g, "")
      .slice(0, 1024);
  }
  if (typeof val === "number") {
    return Number.isFinite(val) ? val : 0;
  }
  if (typeof val === "boolean" || val === null || val === undefined) {
    return val ?? null;
  }
  if (Array.isArray(val)) {
    return val.slice(0, 128).map((item) => sanitizePayloadValue(item, depth + 1));
  }
  if (isPlainObject(val)) {
    const out: Record<string, unknown> = {};
    let count = 0;
    for (const key of Object.keys(val)) {
      if (count >= 48) break;
      if (key === "__proto__" || key === "constructor" || key === "prototype") continue;
      out[key] = sanitizePayloadValue(val[key], depth + 1);
      count += 1;
    }
    return out;
  }
  return null;
}

function computeVoteTally(voteState: VoteState): Record<string, number> {
  const tally: Record<string, number> = {};
  for (const c of voteState.candidates) tally[c.slug] = 0;
  for (const slug of Object.values(voteState.votes)) {
    if (slug in tally) tally[slug] += 1;
  }
  return tally;
}

function computeAudienceTally(choices: Record<string, string>): Record<string, number> {
  const tally: Record<string, number> = {};
  for (const choiceId of Object.values(choices)) {
    tally[choiceId] = (tally[choiceId] ?? 0) + 1;
  }
  return tally;
}

function inferRole(att: Attachment): RoomRole {
  if (att.role && VALID_ROLES.has(att.role)) return att.role;
  return att.isHost ? "host" : "player";
}

function safeSend(ws: WebSocketLike, payload: Record<string, unknown>): void {
  try {
    ws.send(JSON.stringify(payload));
  } catch {
    // Socket may already be closed
  }
}

export class PartyRoomDO {
  private readonly ctx: DurableObjectStateLike;
  private readonly limiter: SlidingWindowLimiter;
  private readonly reactLimiter: SlidingWindowLimiter;
  private readonly lastSoundboardAt: Map<string, number>;
  private readonly decks: Record<string, unknown>;

  constructor(ctx: DurableObjectStateLike, decks: Record<string, unknown> = {}) {
    this.ctx = ctx;
    this.decks = decks;
    this.limiter = new SlidingWindowLimiter(25, 5000); // 25 msgs / 5s per player
    this.reactLimiter = new SlidingWindowLimiter(10, 5000); // 10 reactions / 5s per sender
    this.lastSoundboardAt = new Map<string, number>();
  }

  private async loadRoom(): Promise<RoomSnapshot> {
    const existing = await this.ctx.storage.get<Partial<RoomSnapshot>>("room");
    if (existing) {
      return {
        roomCode: existing.roomCode ?? "NEW1",
        gameSlug: existing.gameSlug ?? "",
        players: Array.isArray(existing.players) ? existing.players : [],
        audience: Array.isArray(existing.audience) ? existing.audience : [],
        tvCount: typeof existing.tvCount === "number" ? existing.tvCount : 0,
        voteState: existing.voteState ?? null,
        audiencePoll: existing.audiencePoll ?? null,
        state: existing.state ?? null,
        tokens: isPlainObject(existing.tokens) ? (existing.tokens as Record<string, string>) : {},
        lastStageSync: existing.lastStageSync ?? null,
        hostDisconnectedAt: typeof existing.hostDisconnectedAt === "number" ? existing.hostDisconnectedAt : null,
        updatedAt: existing.updatedAt ?? Date.now(),
      };
    }
    return {
      roomCode: "NEW1",
      gameSlug: "",
      players: [],
      audience: [],
      tvCount: 0,
      voteState: null,
      audiencePoll: null,
      state: null,
      tokens: {},
      lastStageSync: null,
      hostDisconnectedAt: null,
      updatedAt: Date.now(),
    };
  }

  private async saveRoom(room: RoomSnapshot): Promise<void> {
    room.updatedAt = Date.now();
    await this.ctx.storage.put("room", room);
    await this.ctx.storage.setAlarm(Date.now() + IDLE_EXPIRE_MS);
  }

  private countLiveTv(): number {
    let count = 0;
    for (const ws of this.ctx.getWebSockets()) {
      const att = ws.deserializeAttachment() as Attachment | null;
      if (att && inferRole(att) === "tv") count += 1;
    }
    return count;
  }

  private hasLiveSocketFor(playerId: string, excludeWs?: WebSocketLike): boolean {
    for (const ws of this.ctx.getWebSockets()) {
      if (excludeWs && ws === excludeWs) continue;
      const att = ws.deserializeAttachment() as Attachment | null;
      if (att && att.playerId === playerId) return true;
    }
    return false;
  }

  private ensureToken(room: RoomSnapshot, playerId: string): string {
    if (!room.tokens[playerId]) {
      room.tokens[playerId] = makeHexToken(16);
    }
    return room.tokens[playerId];
  }

  private sendScrubbedStageSync(ws: WebSocketLike, att: Attachment, cached: CachedStageSync): void {
    const role = inferRole(att);
    // CRITICAL: NEVER include `privateByPlayer` in any outbound frame!
    // TV & audience sockets ALWAYS receive `privateState: null`.
    let privateState: unknown = null;
    if (
      role !== "tv" &&
      role !== "audience" &&
      cached.privateByPlayer &&
      Object.prototype.hasOwnProperty.call(cached.privateByPlayer, att.playerId)
    ) {
      privateState = cached.privateByPlayer[att.playerId];
    }
    safeSend(ws, {
      type: "stage_sync",
      gameId: cached.gameId,
      seq: cached.seq,
      state: cached.state,
      privateState,
      fromHost: cached.fromHost,
      ts: cached.ts,
    });
    att.replayedSeq = `${cached.gameId}:${cached.seq}`;
    ws.serializeAttachment(att);
  }

  private promoteNextHost(room: RoomSnapshot, preferPlayerId?: string): boolean {
    const candidate =
      (preferPlayerId
        ? room.players.find((p) => p.id === preferPlayerId && p.connected !== false)
        : undefined) ?? room.players.find((p) => p.connected !== false);
    if (!candidate) return false;

    for (const p of room.players) {
      const nextIsHost = p.id === candidate.id;
      p.isHost = nextIsHost;
      p.role = nextIsHost ? "host" : "player";
    }
    for (const s of this.ctx.getWebSockets()) {
      const sAtt = s.deserializeAttachment() as Attachment | null;
      if (!sAtt) continue;
      if (inferRole(sAtt) === "tv" || inferRole(sAtt) === "audience") continue;
      const nextIsHost = sAtt.playerId === candidate.id;
      sAtt.isHost = nextIsHost;
      sAtt.role = nextIsHost ? "host" : "player";
      s.serializeAttachment(sAtt);
    }
    room.hostDisconnectedAt = null;
    return true;
  }

  private broadcastAll(payload: Record<string, unknown>): void {
    const sockets = this.ctx.getWebSockets();
    const raw = JSON.stringify(payload);
    for (const ws of sockets) {
      try {
        ws.send(raw);
      } catch {
        // Socket may already be closed
      }
    }
  }

  private broadcast(room: RoomSnapshot): void {
    const sockets = this.ctx.getWebSockets();
    const eng = room.state ? getEngine(room.state.engine) : null;
    const publicView = room.state && eng ? eng.getPublicView(room.state) : null;
    const liveTv = this.countLiveTv();
    room.tvCount = liveTv;

    // Never expose room.tokens in sync payloads.
    const safePlayers = room.players.map((p) => ({
      id: p.id,
      name: p.name,
      isHost: Boolean(p.isHost),
      role: p.role ?? (p.isHost ? "host" : "player"),
      avatarIdx: p.avatarIdx ?? 0,
      connected: p.connected !== false,
    }));

    for (const ws of sockets) {
      const att = ws.deserializeAttachment() as Attachment | null;
      if (!att) continue;
      const role = inferRole(att);
      // CRITICAL: Privacy isolation! Public board + ONLY this player's private view.
      // TV & audience sockets NEVER receive private player state.
      const privateView =
        role !== "tv" && role !== "audience" && room.state && eng
          ? eng.getPrivateView(room.state, att.playerId)
          : null;
      safeSend(ws, {
        type: "sync",
        roomCode: room.roomCode,
        gameSlug: room.gameSlug,
        players: safePlayers,
        audience: room.audience,
        tvCount: liveTv,
        voteState: room.voteState,
        audiencePoll: room.audiencePoll,
        publicView,
        privateView,
      });
    }
  }

  private seatMember(
    room: RoomSnapshot,
    ws: WebSocketLike,
    att: Attachment,
    requestedRole: RoomRole,
    cleanName: string,
    avatarIdx: number,
    options: { allowAudience?: boolean } = {}
  ): { ok: true; role: RoomRole; autoSeatedAudience: boolean } | { ok: false; message: string } {
    const hasPass = this.ctx.getWebSockets().some(socket => {
      const host = socket.deserializeAttachment() as Attachment | null;
      return host?.isHost && (host.weekendUntil || 0) > Date.now();
    });
    const maxPlayers = hasPass ? MAX_PLAYERS_HOST_PASS : MAX_PLAYERS_FREE;
    const allowAudience = options.allowAudience !== false;
    let role: RoomRole = requestedRole;
    let autoSeatedAudience = false;

    if (role === "tv") {
      room.players = room.players.filter((p) => p.id !== att.playerId);
      room.audience = room.audience.filter((a) => a.id !== att.playerId);
      att.isHost = false;
      att.role = "tv";
      att.name = cleanName;
      att.avatarIdx = avatarIdx;
      ws.serializeAttachment(att);
      room.tvCount = this.countLiveTv();
      return { ok: true, role: "tv", autoSeatedAudience: false };
    }

    if (role === "audience") {
      room.players = room.players.filter((p) => p.id !== att.playerId);
      const existingAud = room.audience.find((a) => a.id === att.playerId);
      if (existingAud) {
        existingAud.name = cleanName;
        existingAud.avatarIdx = avatarIdx;
      } else {
        room.audience.push({ id: att.playerId, name: cleanName, avatarIdx });
      }
      att.isHost = false;
      att.role = "audience";
      att.name = cleanName;
      att.avatarIdx = avatarIdx;
      ws.serializeAttachment(att);
      room.tvCount = this.countLiveTv();
      return { ok: true, role: "audience", autoSeatedAudience: false };
    }

    const existingPlayer = room.players.find((p) => p.id === att.playerId);
    if (!existingPlayer && room.players.length >= maxPlayers) {
      if (!allowAudience) {
        return { ok: false, message: "Room is full." };
      }
      role = "audience";
      autoSeatedAudience = true;
      const existingAud = room.audience.find((a) => a.id === att.playerId);
      if (existingAud) {
        existingAud.name = cleanName;
        existingAud.avatarIdx = avatarIdx;
      } else {
        room.audience.push({ id: att.playerId, name: cleanName, avatarIdx });
      }
      att.isHost = false;
      att.role = "audience";
      att.name = cleanName;
      att.avatarIdx = avatarIdx;
      ws.serializeAttachment(att);
      room.tvCount = this.countLiveTv();
      return { ok: true, role: "audience", autoSeatedAudience };
    }

    room.audience = room.audience.filter((a) => a.id !== att.playerId);
    if (existingPlayer) {
      existingPlayer.name = cleanName;
      existingPlayer.avatarIdx = avatarIdx;
      existingPlayer.connected = true;
      if (existingPlayer.isHost) {
        room.hostDisconnectedAt = null;
      } else if (role === "host" && !room.players.some((p) => p.isHost && p.id !== att.playerId)) {
        existingPlayer.isHost = true;
        room.hostDisconnectedAt = null;
      }
      att.isHost = Boolean(existingPlayer.isHost);
      att.role = existingPlayer.isHost ? "host" : "player";
      existingPlayer.role = att.role;
    } else {
      const shouldBeHost = room.players.length === 0 || (role === "host" && !room.players.some((p) => p.isHost));
      att.isHost = shouldBeHost;
      att.role = shouldBeHost ? "host" : "player";
      if (shouldBeHost) room.hostDisconnectedAt = null;
      room.players.push({
        id: att.playerId,
        name: cleanName,
        isHost: shouldBeHost,
        role: att.role,
        avatarIdx,
        connected: true,
      });
    }

    att.name = cleanName;
    att.avatarIdx = avatarIdx;
    ws.serializeAttachment(att);
    room.tvCount = this.countLiveTv();
    return { ok: true, role: att.role, autoSeatedAudience: false };
  }

  private emitGameSwitch(room: RoomSnapshot, slug: string, by: string, reason: "host" | "majority"): void {
    const gameDef = getGameBySlug(slug);
    this.broadcastAll({
      type: "game_switch",
      gameSlug: slug,
      gameName: gameDef ? gameDef.name : slug,
      nameZh: gameDef ? gameDef.zhSummary : "",
      by,
      reason,
      ts: Date.now(),
    });
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const codeParam = url.searchParams.get("code")?.toUpperCase() ?? "";
    const room = await this.loadRoom();
    if (codeParam && isValidRoomCode(codeParam) && room.roomCode === "NEW1") {
      room.roomCode = codeParam;
      await this.saveRoom(room);
    }

    const upgrade = request.headers.get("Upgrade") ?? "";
    if (upgrade.toLowerCase() !== "websocket") {
      return new Response(
        JSON.stringify({
          ok: true,
          roomCode: room.roomCode,
          gameSlug: room.gameSlug,
          playerCount: room.players.length,
          audienceCount: room.audience.length,
          tvCount: this.countLiveTv(),
        }),
        {
          status: 200,
          headers: { "content-type": "application/json; charset=utf-8" },
        }
      );
    }

    const WebSocketPairCtor = (globalThis as unknown as {
      WebSocketPair?: new () => { 0: WebSocketLike; 1: WebSocketLike };
    }).WebSocketPair;

    if (!WebSocketPairCtor) {
      return new Response("WebSocketPair unavailable in this runtime.", { status: 501 });
    }

    const pair = new WebSocketPairCtor();
    const client = pair[0];
    const server = pair[1];

    let rawRole = normalizeRole(url.searchParams.get("role"), "player");
    const cleanName = sanitizeDisplayName(url.searchParams.get("name") ?? "Guest", rawRole === "tv" ? "TV Screen" : "Guest");
    const avatarIdx = normalizeAvatarIdx(url.searchParams.get("avatar") ?? url.searchParams.get("avatarIdx") ?? 0);
    const rawId = cleanShortText(url.searchParams.get("id") ?? "", 32);
    const rawToken = cleanShortText(url.searchParams.get("token") ?? "", 64);

    let playerId = "";
    let reconnectToken = "";

    const knownSeat =
      Boolean(rawId) &&
      (Object.prototype.hasOwnProperty.call(room.tokens, rawId) ||
        room.players.some((p) => p.id === rawId) ||
        room.audience.some((a) => a.id === rawId));

    if (knownSeat) {
      const expected = room.tokens[rawId];
      if (expected && rawToken && rawToken === expected) {
        // Verified reconnect! Preserve original identity and role if seated as host.
        playerId = rawId;
        reconnectToken = expected;
        const seatedPlayer = room.players.find((p) => p.id === playerId);
        if (seatedPlayer && seatedPlayer.isHost) {
          rawRole = "host";
        }
      } else {
        // Anti-spoofing: reject unverified ?id= claim and assign fresh non-host playerId.
        const freshRole = rawRole === "host" && room.players.some((p) => p.isHost) ? "player" : rawRole;
        rawRole = freshRole;
        playerId = `${freshRole}_${Date.now().toString(36)}_${makeHexToken(4)}`;
        reconnectToken = this.ensureToken(room, playerId);
      }
    } else {
      playerId = rawId || `${rawRole}_${Date.now().toString(36)}_${makeHexToken(4)}`;
      reconnectToken = this.ensureToken(room, playerId);
    }

    const att: Attachment = {
      weekendUntil: Number(url.searchParams.get("weekendUntil")) || 0,
      playerId,
      name: cleanName,
      isHost: false,
      role: rawRole,
      avatarIdx,
    };

    this.ctx.acceptWebSocket(server);
    server.serializeAttachment(att);

    const seated = this.seatMember(room, server, att, rawRole, cleanName, avatarIdx, {
      allowAudience: url.searchParams.get("allowAudience") !== "false",
    });

    if (!seated.ok) {
      safeSend(server, { type: "error", message: seated.message });
      server.close(4003, seated.message);
      return new Response(null, { status: 101, webSocket: client } as ResponseInit);
    }

    await this.saveRoom(room);
    safeSend(server, {
      type: "welcome",
      selfId: att.playerId,
      role: seated.role,
      reconnectToken,
      autoSeatedAudience: seated.autoSeatedAudience,
      roomCode: room.roomCode,
    });
    this.broadcast(room);

    // Late-join & reconnect replay of latest scrubbed stage_sync
    if (room.lastStageSync && room.lastStageSync.gameId === room.gameSlug) {
      this.sendScrubbedStageSync(server, att, room.lastStageSync);
    }

    return new Response(null, { status: 101, webSocket: client } as ResponseInit);
  }

  async webSocketMessage(ws: WebSocketLike, rawMessage: string | ArrayBuffer): Promise<void> {
    const att = ws.deserializeAttachment() as Attachment | null;
    if (!att) return;
    if (!this.limiter.allow(att.playerId)) {
      safeSend(ws, { type: "error", message: "Slow down — too many actions." });
      return;
    }

    const text = typeof rawMessage === "string" ? rawMessage : new TextDecoder().decode(rawMessage);
    let msg: Record<string, unknown>;
    try {
      msg = JSON.parse(text) as Record<string, unknown>;
    } catch {
      safeSend(ws, { type: "error", message: "Invalid JSON payload." });
      return;
    }

    const room = await this.loadRoom();
    const msgType = String(msg.type ?? "");

    if (msgType === "join") {
      // Initial binding compatibility for mock WS tests (verify-all.mjs) that bypass fetch().
      if (!room.tokens[att.playerId]) {
        room.tokens[att.playerId] = makeHexToken(16);
      }
      const requestedRole = normalizeRole(msg.role, inferRole(att));
      const cleanName = sanitizeDisplayName(String(msg.name ?? att.name), requestedRole === "tv" ? "TV Screen" : "Guest");
      const avatarIdx = msg.avatarIdx !== undefined ? normalizeAvatarIdx(msg.avatarIdx) : (att.avatarIdx ?? 0);
      const allowAudience = msg.allowAudience !== false;
      const seated = this.seatMember(room, ws, att, requestedRole, cleanName, avatarIdx, {

        allowAudience,
      });
      if (!seated.ok) {
        safeSend(ws, { type: "error", message: seated.message });
        return;
      }
      if (typeof msg.roomCode === "string" && isValidRoomCode(msg.roomCode.toUpperCase())) {
        room.roomCode = msg.roomCode.toUpperCase();
      }
      await this.saveRoom(room);
      if (seated.autoSeatedAudience) {
        safeSend(ws, { type: "seated", role: "audience", reason: "room_full" });
      }
      this.broadcast(room);

      if (
        room.lastStageSync &&
        room.lastStageSync.gameId === room.gameSlug &&
        att.replayedSeq !== `${room.lastStageSync.gameId}:${room.lastStageSync.seq}`
      ) {
        this.sendScrubbedStageSync(ws, att, room.lastStageSync);
      }
      return;
    }

    if (msgType === "leave") {
      const wasHost = att.isHost;
      room.players = room.players.filter((p) => p.id !== att.playerId);
      room.audience = room.audience.filter((a) => a.id !== att.playerId);
      delete room.tokens[att.playerId];
      if (wasHost) this.promoteNextHost(room);
      room.tvCount = this.countLiveTv();
      await this.saveRoom(room);
      this.broadcast(room);
      return;
    }

    if (msgType === "claim_host") {
      const role = inferRole(att);
      if (role === "tv" || role === "audience") {
        safeSend(ws, { type: "error", message: "Only seated players can claim host." });
        return;
      }
      const hostOfflineLongEnough =
        room.hostDisconnectedAt !== null && Date.now() - room.hostDisconnectedAt >= HOST_GRACE_MS;
      const noHostExists = !room.players.some((p) => p.isHost);
      if (!noHostExists && !hostOfflineLongEnough) {
        safeSend(ws, { type: "error", message: "Host is still active." });
        return;
      }
      if (this.promoteNextHost(room, att.playerId)) {
        await this.saveRoom(room);
        this.broadcast(room);
      }
      return;
    }

    if (msgType === "react") {
      if (!this.reactLimiter.allow(att.playerId)) {
        safeSend(ws, { type: "error", message: "Too many reactions — take a breath." });
        return;
      }
      const emoji = cleanShortText(msg.emoji, 12) || "🔥";
      const sound = cleanSoundKey(msg.sound);
      this.broadcastAll({
        type: "react",
        emoji,
        sound,
        senderName: att.name,
        senderId: att.playerId,
        ts: Date.now(),
      });
      return;
    }

    if (msgType === "soundboard") {
      const role = inferRole(att);
      if (role === "tv") {
        safeSend(ws, { type: "error", code: "forbidden_role", message: "TV screens cannot trigger soundboard clips." });
        return;
      }
      const clip = cleanShortText(msg.clip, 24).toLowerCase();
      if (!VALID_SOUNDBOARD_CLIPS.has(clip)) {
        safeSend(ws, { type: "error", code: "invalid_clip", message: "Unknown soundboard clip." });
        return;
      }
      const now = Date.now();
      const last = this.lastSoundboardAt.get(att.playerId) ?? 0;
      const elapsed = now - last;
      if (last > 0 && elapsed < SOUNDBOARD_COOLDOWN_MS) {
        safeSend(ws, {
          type: "error",
          code: "soundboard_cooldown",
          retryAfterMs: SOUNDBOARD_COOLDOWN_MS - elapsed,
          message: "Soundboard cooling down.",
        });
        return;
      }
      this.lastSoundboardAt.set(att.playerId, now);
      this.broadcastAll({
        type: "soundboard",
        clip,
        fromId: att.playerId,
        fromName: att.name,
        fromRole: role,
        ts: now,
      });
      return;
    }

    if (msgType === "controller_input") {
      const role = inferRole(att);
      if (role === "tv") {
        safeSend(ws, { type: "error", code: "forbidden_role", message: "TV screens cannot send controller inputs." });
        return;
      }
      const action = cleanActionName(msg.action);
      if (!action) {
        safeSend(ws, { type: "error", code: "invalid_action", message: "Invalid controller action." });
        return;
      }
      if (role === "audience" && !AUDIENCE_ACTIONS.has(action)) {
        safeSend(ws, { type: "error", code: "forbidden_action", message: "Audience cannot perform this action." });
        return;
      }
      const gameId = resolveSlugAlias(cleanShortText(msg.gameId ?? room.gameSlug, 48));
      const rawPayload = isPlainObject(msg.payload) ? msg.payload : {};
      const payloadStr = JSON.stringify(rawPayload);
      if (payloadStr.length > MAX_CONTROLLER_PAYLOAD_BYTES) {
        safeSend(ws, { type: "error", code: "payload_too_large", message: "Controller payload exceeds 16 KB limit." });
        return;
      }
      const cleanPayload = sanitizePayloadValue(rawPayload) as Record<string, unknown>;
      const packet = {
        type: "controller_input",
        gameId,
        action,
        payload: cleanPayload,
        fromId: att.playerId,
        fromName: att.name,
        fromRole: role,
        ts: Date.now(),
      };
      let delivered = 0;
      for (const s of this.ctx.getWebSockets()) {
        const sAtt = s.deserializeAttachment() as Attachment | null;
        if (sAtt && sAtt.isHost && inferRole(sAtt) === "host") {
          safeSend(s, packet);
          delivered += 1;
        }
      }
      if (delivered === 0) {
        safeSend(ws, { type: "error", code: "no_host", message: "Waiting for host…" });
      }
      return;
    }

    if (msgType === "propose_game") {
      const rawList = Array.isArray(msg.candidates) ? msg.candidates : [];
      const seen = new Set<string>();
      const candidates: VoteCandidate[] = [];
      for (const item of rawList) {
        if (candidates.length >= 3) break;
        const obj = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
        const slug = resolveSlugAlias(cleanShortText(typeof item === "string" ? item : obj.slug, 48));
        if (!slug || seen.has(slug)) continue;
        const def = getGameBySlug(slug);
        if (!def && !obj.name) continue;
        seen.add(slug);
        candidates.push({
          slug,
          name: cleanShortText(obj.name ?? def?.name ?? slug, 48),
          nameZh: cleanShortText(obj.nameZh ?? def?.zhSummary ?? "", 32),
        });
      }
      if (candidates.length === 0) {
        safeSend(ws, { type: "error", message: "Provide at least one valid game candidate." });
        return;
      }
      room.voteState = {
        candidates,
        votes: {},
        openedAt: Date.now(),
        openedBy: att.playerId,
      };
      await this.saveRoom(room);
      this.broadcastAll({
        type: "vote_update",
        voteState: room.voteState,
        tally: computeVoteTally(room.voteState),
        ts: Date.now(),
      });
      return;
    }

    if (msgType === "vote_game") {
      const role = inferRole(att);
      if (role === "tv") {
        safeSend(ws, { type: "error", message: "TV screens cannot vote." });
        return;
      }
      if (!room.voteState) {
        safeSend(ws, { type: "error", message: "No active game vote." });
        return;
      }
      const slug = resolveSlugAlias(cleanShortText(msg.slug ?? msg.gameSlug, 48));
      if (!room.voteState.candidates.some((c) => c.slug === slug)) {
        safeSend(ws, { type: "error", message: "Unknown vote candidate." });
        return;
      }
      room.voteState.votes[att.playerId] = slug;
      const tally = computeVoteTally(room.voteState);
      const topCount = tally[slug] ?? 0;
      const eligibleVoters = Math.max(1, room.players.length + room.audience.length);
      const majorityReached = topCount > eligibleVoters / 2 && (eligibleVoters >= 2 || att.isHost);

      if (majorityReached) {
        const chosen = slug;
        room.gameSlug = chosen;
        room.voteState = null;
        room.state = null;
        room.lastStageSync = null;
        await this.saveRoom(room);
        this.broadcastAll({
          type: "vote_update",
          voteState: null,
          tally,
          winnerSlug: chosen,
          ts: Date.now(),
        });
        this.emitGameSwitch(room, chosen, att.playerId, "majority");
        this.broadcast(room);
        return;
      }

      await this.saveRoom(room);
      this.broadcastAll({
        type: "vote_update",
        voteState: room.voteState,
        tally,
        ts: Date.now(),
      });
      return;
    }

    if (msgType === "return_to_room") {
      if (!att.isHost) return;
      room.gameSlug = "";
      room.state = null;
      room.lastStageSync = null;
      room.audiencePoll = null;
      room.voteState = null;
      await this.saveRoom(room);
      this.broadcast(room);
      return;
    }

    if (msgType === "switch_game") {
      if (!att.isHost) {
        safeSend(ws, { type: "error", message: "Only the host can switch games." });
        return;
      }
      const slug = resolveSlugAlias(cleanShortText(msg.slug ?? msg.gameSlug, 48));
      const gameDef = getGameBySlug(slug);
      if (!gameDef) {
        safeSend(ws, { type: "error", message: `Unknown game slug: ${slug}` });
        return;
      }
      room.gameSlug = slug;
      room.voteState = null;
      room.state = null;
      room.lastStageSync = null;
      await this.saveRoom(room);
      this.emitGameSwitch(room, slug, att.playerId, "host");
      this.broadcast(room);
      return;
    }

    if (msgType === "stage_sync") {
      if (!att.isHost) {
        safeSend(ws, { type: "error", code: "host_only", message: "Only the host can broadcast stage state." });
        return;
      }
      if (text.length > MAX_STAGE_SYNC_BYTES) {
        safeSend(ws, { type: "error", code: "payload_too_large", message: "Stage sync exceeds 96 KB limit." });
        return;
      }
      const gameId = resolveSlugAlias(cleanShortText(msg.gameId ?? msg.slug ?? room.gameSlug, 48));
      const stateObj = isPlainObject(msg.state)
        ? msg.state
        : isPlainObject(msg.publicPatch)
          ? msg.publicPatch
          : {};
      const privateByPlayer = isPlainObject(msg.privateByPlayer)
        ? (msg.privateByPlayer as Record<string, unknown>)
        : null;

      const prevSeq = room.lastStageSync && room.lastStageSync.gameId === gameId ? room.lastStageSync.seq : 0;
      const incomingSeq = typeof msg.seq === "number" && Number.isInteger(msg.seq) && msg.seq > 0 ? msg.seq : prevSeq + 1;
      if (room.lastStageSync && room.lastStageSync.gameId === gameId && incomingSeq < room.lastStageSync.seq) {
        // Drop stale out-of-order frame
        return;
      }

      const cached: CachedStageSync = {
        gameId,
        seq: incomingSeq,
        state: stateObj,
        privateByPlayer,
        fromHost: att.playerId,
        ts: Date.now(),
      };
      room.lastStageSync = cached;
      await this.saveRoom(room);

      for (const s of this.ctx.getWebSockets()) {
        const sAtt = s.deserializeAttachment() as Attachment | null;
        if (!sAtt) continue;
        // Skip originating Host socket on live broadcast (prevents self-echo render loops)
        if (s === ws || sAtt.playerId === att.playerId) continue;
        this.sendScrubbedStageSync(s, sAtt, cached);
      }
      return;
    }

    if (msgType === "eyes_up") {
      if (!att.isHost) {
        safeSend(ws, { type: "error", message: "Only the host can send eyes-up prompts." });
        return;
      }
      const headlineEn = cleanShortText(msg.headlineEn, 120) || "Eyes on the main screen!";
      const headlineZh = cleanShortText(msg.headlineZh, 80) || "请抬头看大屏幕！";
      const payload = {
        type: "eyes_up",
        headlineEn,
        headlineZh,
        ts: Date.now(),
      };
      for (const s of this.ctx.getWebSockets()) {
        const sAtt = s.deserializeAttachment() as Attachment | null;
        if (sAtt && inferRole(sAtt) === "player") {
          safeSend(s, payload);
        }
      }
      return;
    }

    if (msgType === "audience_vote") {
      const role = inferRole(att);
      if (msg.reset === true && att.isHost) {
        room.audiencePoll = {
          pollId: cleanShortText(msg.pollId, 40) || `poll_${Date.now().toString(36)}`,
          choices: {},
          tally: {},
          updatedAt: Date.now(),
        };
        await this.saveRoom(room);
        this.broadcastAll({
          type: "audience_vote",
          pollId: room.audiencePoll.pollId,
          tally: room.audiencePoll.tally,
          totalVotes: 0,
          ts: Date.now(),
        });
        return;
      }
      if (role !== "audience") {
        safeSend(ws, { type: "error", message: "Only audience members can cast audience poll votes." });
        return;
      }
      const choiceId = cleanShortText(msg.choiceId, 48);
      if (!choiceId) {
        safeSend(ws, { type: "error", message: "Missing choiceId." });
        return;
      }
      const pollId = cleanShortText(msg.pollId, 40) || room.audiencePoll?.pollId || "default";
      if (!room.audiencePoll || room.audiencePoll.pollId !== pollId) {
        room.audiencePoll = {
          pollId,
          choices: {},
          tally: {},
          updatedAt: Date.now(),
        };
      }
      room.audiencePoll.choices[att.playerId] = choiceId;
      room.audiencePoll.tally = computeAudienceTally(room.audiencePoll.choices);
      room.audiencePoll.updatedAt = Date.now();
      await this.saveRoom(room);
      this.broadcastAll({
        type: "audience_vote",
        pollId: room.audiencePoll.pollId,
        tally: room.audiencePoll.tally,
        totalVotes: Object.keys(room.audiencePoll.choices).length,
        ts: Date.now(),
      });
      return;
    }

    if (msgType === "select_game" || msgType === "start_game") {
      if (!att.isHost) {
        safeSend(ws, { type: "error", message: "Only the host can start or switch games." });
        return;
      }
      const slug = resolveSlugAlias(String(msg.gameSlug ?? room.gameSlug));
      const gameDef = getGameBySlug(slug);
      if (!gameDef) {
        safeSend(ws, { type: "error", message: `Unknown game slug: ${slug}` });
        return;
      }
      room.gameSlug = slug;
      room.voteState = null;
      room.lastStageSync = null;
      if (msgType === "start_game") {
        const eng = getEngine(gameDef.engine);
        room.state = eng.createState(gameDef, room.players, Date.now(), this.decks);
      } else {
        room.state = null;
      }
      await this.saveRoom(room);
      this.broadcast(room);
      return;
    }

    if (msgType === "kick") {
      if (!att.isHost) return;
      const targetId = String(msg.targetId ?? "");
      room.players = room.players.filter((p) => p.id !== targetId);
      room.audience = room.audience.filter((a) => a.id !== targetId);
      delete room.tokens[targetId];
      for (const s of this.ctx.getWebSockets()) {
        const sAtt = s.deserializeAttachment() as Attachment | null;
        if (sAtt?.playerId === targetId) s.close(4001, "Removed by host");
      }
      await this.saveRoom(room);
      this.broadcast(room);
      return;
    }

    if (msgType === "action" && room.state) {
      const eng = getEngine(room.state.engine);
      const result = eng.applyAction(room.state, {
        type: String(msg.actionType ?? ""),
        playerId: att.playerId,
        payload: (msg.payload as Record<string, unknown>) ?? {},
        ts: Date.now(),
      });
      if (result.error) {
        safeSend(ws, { type: "error", message: result.error });
        return;
      }
      room.state = result.state;
      await this.saveRoom(room);
      this.broadcast(room);
    }
  }

  async webSocketClose(ws: WebSocketLike): Promise<void> {
    const att = ws.deserializeAttachment() as Attachment | null;
    if (!att) return;
    this.limiter.prune(att.playerId);
    this.reactLimiter.prune(att.playerId);

    const role = inferRole(att);
    if (this.hasLiveSocketFor(att.playerId, ws)) return;

    const room = await this.loadRoom();
    if (role === "audience") {
      room.audience = room.audience.filter((a) => a.id !== att.playerId);
    } else if (role === "player" || role === "host") {
      // Soft disconnect: retain seat, score, and cached privateByPlayer for reconnect.
      const player = room.players.find((p) => p.id === att.playerId);
      if (player) {
        player.connected = false;
        if (player.isHost) {
          room.hostDisconnectedAt = Date.now();
        }
      }
    }
    room.tvCount = this.countLiveTv();
    await this.saveRoom(room);
    this.broadcast(room);
  }

  async webSocketError(ws: WebSocketLike): Promise<void> {
    ws.close(1011, "Connection error");
  }

  async alarm(): Promise<void> {
    if (this.ctx.getWebSockets().length === 0) {
      await this.ctx.storage.deleteAll();
    }
  }
}

export function pickNewRoomCode(): string {
  return generateRoomCode();
}

export function validateRoomRoute(code: string): boolean {
  return isValidRoomCode(code.toUpperCase());
}
