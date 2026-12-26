// Production Cloudflare Durable Objects room relay using the WebSocket Hibernation API.
// Idle rooms drop out of memory with zero GB-s duration billing; incoming WS messages bill at 20:1.
// Drop into a Cloudflare Workers project and wire wrangler.toml accordingly.

import type { GameState, PlayerInfo } from "../src/types.ts";
import { getEngine } from "../src/engines/index.ts";
import { getGameBySlug } from "../src/data/games-registry.ts";
import { generateRoomCode, isValidRoomCode, sanitizeDisplayName, SlidingWindowLimiter } from "../src/utils/safety.ts";

export type RoomRole = "host" | "player" | "tv" | "audience";

interface Attachment {
  playerId: string;
  name: string;
  isHost: boolean;
  role?: RoomRole;
  avatarIdx?: number;
}

interface RosterPlayer extends PlayerInfo {
  avatarIdx?: number;
  role?: RoomRole;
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

interface RoomSnapshot {
  roomCode: string;
  gameSlug: string;
  players: RosterPlayer[];
  audience: AudienceMember[];
  tvCount: number;
  voteState: VoteState | null;
  audiencePoll: AudiencePoll | null;
  state: GameState | null;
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
const MAX_PLAYERS_HOST_PASS = 50;
const IDLE_EXPIRE_MS = 1000 * 60 * 60 * 4; // 4 hours
const VALID_ROLES = new Set<RoomRole>(["host", "player", "tv", "audience"]);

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

function cleanSoundKey(raw: unknown): string {
  return String(raw ?? "")
    .replace(/[^a-zA-Z0-9_-]/g, "")
    .slice(0, 32);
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
  private readonly decks: Record<string, unknown>;

  constructor(ctx: DurableObjectStateLike, decks: Record<string, unknown> = {}) {
    this.ctx = ctx;
    this.decks = decks;
    this.limiter = new SlidingWindowLimiter(25, 5000); // 25 msgs / 5s per player
    this.reactLimiter = new SlidingWindowLimiter(10, 5000); // 10 reactions / 5s per sender
  }

  private async loadRoom(): Promise<RoomSnapshot> {
    const existing = await this.ctx.storage.get<Partial<RoomSnapshot>>("room");
    if (existing) {
      return {
        roomCode: existing.roomCode ?? "NEW1",
        gameSlug: existing.gameSlug ?? "word-mole",
        players: Array.isArray(existing.players) ? existing.players : [],
        audience: Array.isArray(existing.audience) ? existing.audience : [],
        tvCount: typeof existing.tvCount === "number" ? existing.tvCount : 0,
        voteState: existing.voteState ?? null,
        audiencePoll: existing.audiencePoll ?? null,
        state: existing.state ?? null,
        updatedAt: existing.updatedAt ?? Date.now(),
      };
    }
    return {
      roomCode: "NEW1",
      gameSlug: "word-mole",
      players: [],
      audience: [],
      tvCount: 0,
      voteState: null,
      audiencePoll: null,
      state: null,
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
        players: room.players,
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
    options: { hostPass?: boolean; allowAudience?: boolean } = {}
  ): { ok: true; role: RoomRole; autoSeatedAudience: boolean } | { ok: false; message: string } {
    const maxPlayers = options.hostPass === true ? MAX_PLAYERS_HOST_PASS : MAX_PLAYERS_FREE;
    const allowAudience = options.allowAudience !== false;
    let role: RoomRole = requestedRole;
    let autoSeatedAudience = false;

    if (role === "tv") {
      // Remove from players/audience if switching role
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

    // Player or host seat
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
      if (role === "host" && !room.players.some((p) => p.isHost && p.id !== att.playerId)) {
        existingPlayer.isHost = true;
      }
      att.isHost = Boolean(existingPlayer.isHost);
      att.role = existingPlayer.isHost ? "host" : "player";
      existingPlayer.role = att.role;
    } else {
      const shouldBeHost = room.players.length === 0 || (role === "host" && !room.players.some((p) => p.isHost));
      att.isHost = shouldBeHost;
      att.role = shouldBeHost ? "host" : "player";
      room.players.push({
        id: att.playerId,
        name: cleanName,
        isHost: shouldBeHost,
        role: att.role,
        avatarIdx,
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

    const rawRole = normalizeRole(url.searchParams.get("role"), "player");
    const cleanName = sanitizeDisplayName(url.searchParams.get("name") ?? "Guest", rawRole === "tv" ? "TV Screen" : "Guest");
    const avatarIdx = normalizeAvatarIdx(url.searchParams.get("avatar") ?? url.searchParams.get("avatarIdx") ?? 0);
    const rawId = cleanShortText(url.searchParams.get("id") ?? "", 32);
    const playerId = rawId || `${rawRole}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;

    const att: Attachment = {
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
      autoSeatedAudience: seated.autoSeatedAudience,
      roomCode: room.roomCode,
    });
    this.broadcast(room);

    return new Response(null, { status: 101, webSocket: client } as ResponseInit);
  }

  async webSocketMessage(ws: WebSocketLike, rawMessage: string | ArrayBuffer): Promise<void> {
    const att = ws.deserializeAttachment() as Attachment | null;
    if (!att) return;
    if (!this.limiter.allow(att.playerId)) {
      safeSend(ws, { type: "error", message: "Slow down — too many actions." });
      return;
    }

    let msg: Record<string, unknown>;
    try {
      const text = typeof rawMessage === "string" ? rawMessage : new TextDecoder().decode(rawMessage);
      msg = JSON.parse(text) as Record<string, unknown>;
    } catch {
      safeSend(ws, { type: "error", message: "Invalid JSON payload." });
      return;
    }

    const room = await this.loadRoom();
    const msgType = String(msg.type ?? "");

    if (msgType === "join") {
      const requestedRole = normalizeRole(msg.role, inferRole(att));
      const cleanName = sanitizeDisplayName(String(msg.name ?? att.name), requestedRole === "tv" ? "TV Screen" : "Guest");
      const avatarIdx = msg.avatarIdx !== undefined ? normalizeAvatarIdx(msg.avatarIdx) : (att.avatarIdx ?? 0);
      const allowAudience = msg.allowAudience !== false;
      const seated = this.seatMember(room, ws, att, requestedRole, cleanName, avatarIdx, {
        hostPass: msg.hostPass === true,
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

    if (msgType === "propose_game") {
      const rawList = Array.isArray(msg.candidates) ? msg.candidates : [];
      const seen = new Set<string>();
      const candidates: VoteCandidate[] = [];
      for (const item of rawList) {
        if (candidates.length >= 3) break;
        const obj = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
        const slug = cleanShortText(typeof item === "string" ? item : obj.slug, 48);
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
      const slug = cleanShortText(msg.slug ?? msg.gameSlug, 48);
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

    if (msgType === "switch_game") {
      if (!att.isHost) {
        safeSend(ws, { type: "error", message: "Only the host can switch games." });
        return;
      }
      const slug = cleanShortText(msg.slug ?? msg.gameSlug, 48);
      const gameDef = getGameBySlug(slug);
      if (!gameDef) {
        safeSend(ws, { type: "error", message: `Unknown game slug: ${slug}` });
        return;
      }
      room.gameSlug = slug;
      room.voteState = null;
      room.state = null;
      await this.saveRoom(room);
      this.emitGameSwitch(room, slug, att.playerId, "host");
      this.broadcast(room);
      return;
    }

    if (msgType === "stage_sync") {
      if (!att.isHost) {
        safeSend(ws, { type: "error", message: "Only the host can broadcast stage state." });
        return;
      }
      const slug = cleanShortText(msg.slug ?? room.gameSlug, 48);
      const publicPatch =
        msg.publicPatch && typeof msg.publicPatch === "object" ? msg.publicPatch : {};
      const privateByPlayer =
        msg.privateByPlayer && typeof msg.privateByPlayer === "object"
          ? (msg.privateByPlayer as Record<string, unknown>)
          : null;
      const ts = Date.now();

      for (const s of this.ctx.getWebSockets()) {
        const sAtt = s.deserializeAttachment() as Attachment | null;
        if (!sAtt) continue;
        const sRole = inferRole(sAtt);
        // STRICT privacy isolation: tv & audience NEVER receive privateByPlayer data!
        if (sRole === "tv" || sRole === "audience") {
          safeSend(s, {
            type: "stage_sync",
            slug,
            publicPatch,
            fromHost: att.playerId,
            ts,
          });
        } else {
          const privatePatch =
            privateByPlayer && Object.prototype.hasOwnProperty.call(privateByPlayer, sAtt.playerId)
              ? privateByPlayer[sAtt.playerId]
              : null;
          safeSend(s, {
            type: "stage_sync",
            slug,
            publicPatch,
            privatePatch,
            fromHost: att.playerId,
            ts,
          });
        }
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
      const slug = String(msg.gameSlug ?? room.gameSlug);
      const gameDef = getGameBySlug(slug);
      if (!gameDef) {
        safeSend(ws, { type: "error", message: `Unknown game slug: ${slug}` });
        return;
      }
      room.gameSlug = slug;
      room.voteState = null;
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
    if (role === "audience" || role === "tv") {
      const room = await this.loadRoom();
      if (role === "audience") {
        room.audience = room.audience.filter((a) => a.id !== att.playerId);
      }
      room.tvCount = this.countLiveTv();
      await this.saveRoom(room);
      this.broadcast(room);
    }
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
