import { googleGateway } from '../analytics/gateway.mjs';
import { payment } from '../billing/payment.mjs';
// Cloudflare Worker entry point for CouchLobby 14.0:
// Live Rooms (DO relay), Edge SSR SEO injection, Dynamic 1200x630 /og/*.svg cards,
// 100 /<slug>/rules pages, 16 /collections/* hubs, /guides/*, /about, /pricing, /privacy, /terms, /ads.txt.
// Public editorial routes use the same HTML layout and production CSP as the guides.

import { wheelPage, wheelPath } from './icebreaker-wheel.ts';
import { bracketPage, bracketPath } from './bracket-generator.ts';
import { renderRoomPlannerPage, roomPlannerPath } from './game-night-room-planner.ts';
import {
  renderTieBreakerCheatSheetEmailHtml,
  renderTieBreakerCheatSheetEmailText,
  renderTieBreakerPage,
  tieBreakerPath,
} from './tie-breaker-games.ts';
import { renderGarticPhoneComparison, vsGarticPhonePath } from './vs-gartic-phone.ts';
import { renderSkribblComparison, vsSkribblPath } from './vs-skribbl.ts';
import { PartyRoomDO, pickNewRoomCode, validateRoomRoute } from "./room-relay.ts";
import { GAMES_REGISTRY, getGameBySlug } from "../src/data/games-registry.ts";
import guidesData from "../src/content/guides-data.ts";
import { methodology, METHODOLOGY_PATH } from "../src/content/methodology.ts";
import { icebreakerResponse, ICEBREAKER_PATH } from "./icebreaker.ts";
import type { GameDefinition } from "../src/types.ts";
import { handleFunnel, handleSiteEvent, resolveSiteVersionId, type SiteEventEnv } from "./site-events.ts";
import { partyGuides, partyPage } from './party-guides.ts';
import { helpCenter, remoteTeams } from "./host-pages.ts";
import { analyticsConsent, escapeHtml, safeJsonLd } from "./markup.ts";
import { homeAlternates, homes, localizedHome, siteOrigin, withHomeLanguages } from "./localized-home.ts";
import { languages } from "../src/content/lobby-landings.ts";
import { renderLanding } from "./landing.ts";
import {
  WAVE1B_SUBPAGES,
  WAVE1B_SUBPAGE_PATHS,
  clusterForPath,
  findWave1bPage,
  findWave1bPageNoSlash,
} from "../src/content/wave1b-es-pt.ts";
import {
  clusterHreflangTags,
  ogLocaleMeta,
  renderEnglishClusterLanguageStrip,
  renderWave1bSubpage,
} from "./wave1b-pages.ts";
import { featuredGames, gameIndex, lobbyIndex } from "./game-index.ts";
import { handleAiPartyPack, type AiPartyPackEnv } from "./aiPartyPack.ts";

export { PartyRoomDO };

interface GuideSection {
  heading: string;
  body: string;
}

interface GuideEntry {
  slug: string;
  url: string;
  title: string;
  seoKeyword?: string;
  metaDescription: string;
  intro: string;
  recommendedGameSlugs?: string[];
  sections?: GuideSection[];
  approxWords?: number;
}

interface CollectionDef {
  slug: string;
  title: string;
  kicker: string;
  description: string;
  filter: (g: GameDefinition) => boolean;
}

interface AnalyticsEngineDatasetLike {
  writeDataPoint(event?: {
    blobs?: Array<string | ArrayBuffer | null>;
    doubles?: number[];
    indexes?: Array<string | ArrayBuffer | null>;
  }): void;
}

interface D1PreparedStatementLike {
  bind(...values: Array<string | number | null>): { run(): Promise<{ success?: boolean }> };
  run?: () => Promise<{ success?: boolean }>;
}

interface D1DatabaseLike {
  prepare(sql: string): D1PreparedStatementLike;
  exec?: (sql: string) => Promise<unknown>;
}

interface WorkerEnv extends SiteEventEnv, AiPartyPackEnv {
  DB?: D1DatabaseLike;
  PARTY_ROOM: {
    idFromName(name: string): unknown;
    get(id: unknown): { fetch(request: Request): Promise<Response> };
  };
  ASSETS?: {
    fetch(request: Request): Promise<Response>;
  };
  SITE_FUNNEL?: AnalyticsEngineDatasetLike;
  RESEND_API_KEY?: string;
  RESEND_FROM?: string;
  ENVIRONMENT?: string;
}

const INDEXNOW_KEY = "9b3d7f1a5e8c2046d9a1b7e3c5f8024e";
const EMAIL_LEADS_DDL =
  "CREATE TABLE IF NOT EXISTS email_leads (id TEXT PRIMARY KEY, email TEXT NOT NULL, source_path TEXT, summary_json TEXT, marketing_opt_in INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL)";
const EMAIL_REPORT_MAX_BYTES = 8192;
const EMAIL_RE = /^[^\s@<>()[\]\\,;:"']+@[^\s@<>()[\]\\,;:"']+\.[^\s@<>()[\]\\,;:"']{2,}$/;
const emailBuckets = new Map<string, { until: number; count: number }>();

function trackFunnel(
  env: WorkerEnv,
  event: string,
  path: string,
  status: string,
  count = 1,
  detail = ""
): void {
  try {
    env.SITE_FUNNEL?.writeDataPoint({
      blobs: [event, path, status, detail],
      doubles: [count],
      indexes: [event.slice(0, 96)],
    });
  } catch {
    // Telemetry must never disrupt user-facing endpoints.
  }
}

function isValidEmail(raw: string): boolean {
  if (!raw || raw.length > 254 || /[\r\n\0\s]/.test(raw)) return false;
  const parts = raw.split("@");
  if (parts.length !== 2) return false;
  const [local, domain] = parts;
  if (!local || local.length > 64 || local.startsWith(".") || local.endsWith(".") || local.includes("..")) return false;
  if (!domain || domain.startsWith(".") || domain.endsWith(".") || domain.includes("..")) return false;
  return EMAIL_RE.test(raw);
}

function withinEmailLimit(headers: Headers): boolean {
  const now = Date.now();
  const key = "ip:" + (headers.get("cf-connecting-ip") || "unknown").slice(0, 64);
  const current = emailBuckets.get(key);
  if (current && current.until > now) {
    if (current.count >= 20) return false;
    current.count++;
    return true;
  }
  if (emailBuckets.size >= 4096) {
    for (const [id, bucket] of emailBuckets) {
      if (bucket.until <= now) emailBuckets.delete(id);
    }
    if (emailBuckets.size >= 4096 && !emailBuckets.has(key)) return false;
  }
  emailBuckets.set(key, { until: now + 60000, count: 1 });
  return true;
}

async function readBoundedText(request: Request, limit = EMAIL_REPORT_MAX_BYTES): Promise<string> {
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (Number.isFinite(contentLength) && contentLength > limit) {
    throw new RangeError("Body too large");
  }
  const reader = request.body?.getReader();
  if (!reader) return "";
  const bytes = new Uint8Array(limit);
  let length = 0;
  try {
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) break;
      if (chunk.value.byteLength > limit - length) {
        await reader.cancel();
        throw new RangeError("Body too large");
      }
      bytes.set(chunk.value, length);
      length += chunk.value.byteLength;
    }
  } finally {
    reader.releaseLock();
  }
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes.subarray(0, length));
}

function sanitizeSourcePath(raw: unknown): string {
  if (typeof raw !== "string") return "/";
  const trimmed = raw.trim().split(/[?#]/)[0] || "/";
  if (!trimmed.startsWith("/")) return "/";
  return trimmed.slice(0, 160);
}

function renderPartyGuideEmailHtml(opts: {
  roomCode: string;
  hostUrl: string;
  joinUrl: string;
  guideUrl: string;
  marketingOptIn: boolean;
}): string {
  const { roomCode, hostUrl, joinUrl, guideUrl, marketingOptIn } = opts;
  return `<!doctype html>
<html lang="en">
<body style="margin:0;padding:24px;background:#F4EFE6;color:#18131F;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;line-height:1.55;">
  <div style="max-width:560px;margin:0 auto;background:#FFFDF9;border:1px solid #DFD4C2;border-radius:18px;padding:28px;">
    <div style="font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#B87914;font-weight:800;">&#10022; CouchLobby Weekend Host Pack</div>
    <h1 style="margin:8px 0 12px;font-family:Georgia,serif;font-size:24px;color:#18131F;">Your Weekend Party Game Guide &amp; Room Link</h1>
    <p style="margin:0 0 16px;color:#544B5E;">Zero downloads, no guest sign-ups. Open your host room below and share the 4-character code with your couch or video call.</p>
    <div style="background:#1B132A;color:#F9F3EA;border-radius:14px;padding:18px 20px;margin:0 0 20px;">
      <div style="font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:#F4C35C;font-weight:700;">Ready-to-Host Room Code</div>
      <div style="font-size:28px;font-weight:800;letter-spacing:.16em;margin:6px 0 12px;font-family:monospace;">${escapeHtml(roomCode)}</div>
      <p style="margin:0 0 10px;"><a href="${escapeHtml(hostUrl)}" style="display:inline-block;background:#B0251C;color:#FFFDF8;text-decoration:none;font-weight:700;padding:10px 18px;border-radius:10px;">Open Host Room &rarr;</a></p>
      <div style="font-size:13px;color:#D6CBE0;">Guest join link: <a href="${escapeHtml(joinUrl)}" style="color:#F4C35C;">${escapeHtml(joinUrl)}</a></div>
    </div>
    <h2 style="font-family:Georgia,serif;font-size:18px;margin:0 0 10px;">4-Game Weekend Lineup</h2>
    <ul style="margin:0 0 18px;padding-left:20px;color:#18131F;">
      <li><a href="${siteOrigin}/word-mole" style="color:#9E2119;font-weight:700;">Word Mole</a> — Social deduction for 3–12 players (5–10 min)</li>
      <li><a href="${siteOrigin}/wit-duel" style="color:#9E2119;font-weight:700;">Wit Duel</a> — Anonymous comedy prompts &amp; crowd vote</li>
      <li><a href="${siteOrigin}/mind-dial" style="color:#9E2119;font-weight:700;">Mind Dial</a> — Cozy wavelength clue reads for 2–12 players</li>
      <li><a href="${siteOrigin}/agent-grid" style="color:#9E2119;font-weight:700;">Agent Grid</a> — Team spymaster word clues</li>
    </ul>
    <p style="margin:0 0 16px;"><a href="${escapeHtml(guideUrl)}" style="color:#9E2119;font-weight:700;">Browse all 15 Party Hosting Guides &rarr;</a></p>
    <p style="margin:0;font-size:12px;color:#6F657A;">${marketingOptIn
      ? "You opted in to occasional new party game pack updates. Unsubscribe anytime by replying to hello@couchlobby.com."
      : "This is the one-time party guide you requested. You were not added to a marketing list."}</p>
  </div>
</body>
</html>`;
}

function renderPartyGuideEmailText(opts: {
  roomCode: string;
  hostUrl: string;
  joinUrl: string;
  guideUrl: string;
  marketingOptIn: boolean;
}): string {
  const { roomCode, hostUrl, joinUrl, guideUrl, marketingOptIn } = opts;
  return [
    "CouchLobby — Your Weekend Party Game Guide & Room Link",
    "",
    `Ready-to-Host Room Code: ${roomCode}`,
    `Host link: ${hostUrl}`,
    `Guest join link: ${joinUrl}`,
    "",
    "4-Game Weekend Lineup:",
    `- Word Mole (3-12 players): ${siteOrigin}/word-mole`,
    `- Wit Duel (comedy & crowd vote): ${siteOrigin}/wit-duel`,
    `- Mind Dial (2-12 wavelength reads): ${siteOrigin}/mind-dial`,
    `- Agent Grid (team word clues): ${siteOrigin}/agent-grid`,
    "",
    `All Hosting Guides: ${guideUrl}`,
    "",
    marketingOptIn
      ? "You opted in to new party game packs & updates. Unsubscribe anytime by emailing hello@couchlobby.com."
      : "This is the one-time party guide you requested. You were not added to a marketing list.",
  ].join("\n");
}

async function handleEmailReport(request: Request, env: WorkerEnv): Promise<Response> {
  if (request.method !== "POST") {
    return new Response(JSON.stringify({ ok: false, error: "Method not allowed." }), {
      status: 405,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "allow": "POST",
        "cache-control": "no-store",
        "x-couchlobby-version": "15.0.0",
      },
    });
  }

  if (!withinEmailLimit(request.headers)) {
    trackFunnel(env, "email_report", "/", "rate_limited", 1);
    return jsonResponse({ ok: false, error: "Too many requests. Please wait a minute and try again." }, 429);
  }

  let rawText: string;
  try {
    rawText = await readBoundedText(request, EMAIL_REPORT_MAX_BYTES);
  } catch (err) {
    const status = err instanceof RangeError ? 413 : 400;
    return jsonResponse({ ok: false, error: status === 413 ? "Request payload too large." : "Invalid request body." }, status);
  }

  const contentType = (request.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  let payload: Record<string, unknown> = {};
  try {
    if (contentType === "application/x-www-form-urlencoded") {
      const params = new URLSearchParams(rawText);
      payload = Object.fromEntries(params.entries());
    } else {
      const parsed: unknown = rawText ? JSON.parse(rawText) : null;
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return jsonResponse({ ok: false, error: "Expected a JSON object." }, 400);
      }
      payload = parsed as Record<string, unknown>;
    }
  } catch {
    return jsonResponse({ ok: false, error: "Invalid JSON payload." }, 400);
  }

  const sourcePath = sanitizeSourcePath(payload.source_path ?? payload.sourcePath);
  const honeypot = typeof payload.website === "string" ? payload.website.trim() : "";
  if (honeypot.length > 0) {
    trackFunnel(env, "email_report", sourcePath, "honeypot", 1);
    return jsonResponse({ ok: true }, 200);
  }

  const email = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
  if (!isValidEmail(email)) {
    trackFunnel(env, "email_report", sourcePath, "invalid_email", 1);
    return jsonResponse({ ok: false, error: "Please enter a valid email address." }, 400);
  }

  const rawOptIn = payload.marketing_opt_in ?? payload.marketingOptIn;
  const marketingOptIn =
    rawOptIn === true || rawOptIn === 1 || rawOptIn === "1" || rawOptIn === "true" || rawOptIn === "on"
      ? 1
      : 0;

  const roomCode = pickNewRoomCode();
  const hostUrl = `${siteOrigin}/?host=${roomCode}`;
  const joinUrl = `${siteOrigin}/join/${roomCode}`;
  const guideUrl = `${siteOrigin}/guides`;

  let summaryJson: string | null = null;
  if (typeof payload.summary_json === "string" && payload.summary_json.trim()) {
    summaryJson = payload.summary_json.trim().slice(0, 2000);
  } else if (payload.summary !== undefined && payload.summary !== null) {
    try {
      summaryJson = JSON.stringify(payload.summary).slice(0, 2000);
    } catch {
      summaryJson = null;
    }
  } else {
    summaryJson = JSON.stringify({ guide: "weekend-party-game-guide", roomCode });
  }

  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  let persisted = false;

  if (env.DB && typeof env.DB.prepare === "function") {
    try {
      const createStmt = env.DB.prepare(EMAIL_LEADS_DDL);
      if (typeof createStmt.run === "function") {
        await createStmt.run();
      } else {
        await createStmt.bind().run();
      }
      const insertRes = await env.DB.prepare(
        "INSERT INTO email_leads (id, email, source_path, summary_json, marketing_opt_in, created_at) VALUES (?, ?, ?, ?, ?, ?)"
      )
        .bind(id, email, sourcePath, summaryJson, marketingOptIn, createdAt)
        .run();
      if (insertRes?.success === false) {
        throw new Error("D1 insert failed");
      }
      persisted = true;
    } catch (err) {
      console.error(JSON.stringify({
        event: "email_report_db_error",
        error: err instanceof Error ? err.message : String(err),
      }));
      trackFunnel(env, "email_report", sourcePath, "db_error", 1);
      return jsonResponse({ ok: false, error: "Could not save your request right now. Please try again." }, 503);
    }
  }

  let emailed = false;
  const resendKey = typeof env.RESEND_API_KEY === "string" ? env.RESEND_API_KEY.trim() : "";
  if (resendKey) {
    try {
      const from =
        typeof env.RESEND_FROM === "string" && env.RESEND_FROM.trim()
          ? env.RESEND_FROM.trim()
          : "CouchLobby <hello@couchlobby.com>";
      const isTieBreakerSheet =
        sourcePath === tieBreakerPath ||
        Boolean(summaryJson && summaryJson.includes('tie-breaker-host-cheat-sheet'));
      const emailSubject = isTieBreakerSheet
        ? "Your 10-Round Adult Tie-Breaker Host Cheat Sheet & Room Link"
        : "Your CouchLobby Weekend Party Game Guide & Room Link";
      const emailHtml = isTieBreakerSheet
        ? renderTieBreakerCheatSheetEmailHtml({ roomCode, hostUrl, joinUrl, guideUrl, marketingOptIn: marketingOptIn === 1 })
        : renderPartyGuideEmailHtml({ roomCode, hostUrl, joinUrl, guideUrl, marketingOptIn: marketingOptIn === 1 });
      const emailText = isTieBreakerSheet
        ? renderTieBreakerCheatSheetEmailText({ roomCode, hostUrl, joinUrl, guideUrl, marketingOptIn: marketingOptIn === 1 })
        : renderPartyGuideEmailText({ roomCode, hostUrl, joinUrl, guideUrl, marketingOptIn: marketingOptIn === 1 });
      const resendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "authorization": `Bearer ${resendKey}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [email],
          subject: emailSubject,
          html: emailHtml,
          text: emailText,
        }),
      });
      if (resendRes.ok) {
        emailed = true;
      } else {
        console.error(JSON.stringify({ event: "email_report_resend_http_error", status: resendRes.status }));
      }
    } catch (err) {
      console.error(JSON.stringify({
        event: "email_report_resend_error",
        error: err instanceof Error ? err.message : String(err),
      }));
    }
  }

  trackFunnel(env, "email_report", sourcePath, emailed ? "sent" : "stored", 1, marketingOptIn ? "opt_in" : "transactional");
  return jsonResponse({ ok: true, persisted, emailed, roomCode, hostUrl, joinUrl, guideUrl }, 200);
}

const GUIDES: GuideEntry[] = Array.isArray((guidesData as { guides?: GuideEntry[] }).guides)
  ? (guidesData as { guides: GuideEntry[] }).guides
  : [];

const SLUG_ALIASES: Record<string, string> = { "quiz-showdown": "relay-trivia" };

const LIVE_SYNC_SET = new Set<string>([
  "word-mole", "place-sleuth", "night-village", "odd-question-out",
  "wit-duel", "bluffopedia", "most-likely-deck", "split-dilemma", "hot-take-court",
  "mind-dial", "majority-mind", "closer-year", "blind-top-ten",
  "relay-trivia", "flash-buzzer",
  "agent-grid", "single-clue-coop", "forbidden-words", "forehead-act",
  "daily-five", "daily-groups", "daily-stars", "daily-path",
  "daily-target", "daily-hive", "daily-rarity", "daily-mini",
  "choice-wheel",
]);

const ENGINE_LABELS: Record<string, { kicker: string; accent: string }> = {
  E01: { kicker: "SOCIAL DEDUCTION", accent: "#5CE0A8" },
  E02: { kicker: "COMEDY & CROWD VOTE", accent: "#FF8A7A" },
  E03: { kicker: "SKETCH & DRAWING", accent: "#A5B4FC" },
  E04: { kicker: "SPECTRUM & HERD MIND", accent: "#4FE3CE" },
  E05: { kicker: "BUZZER & SPEED TRIVIA", accent: "#FF707A" },
  E06: { kicker: "TEAM WORD GRIDS", accent: "#F6C860" },
  E07: { kicker: "CARDS & DICE", accent: "#FB8DA0" },
  E08: { kicker: "STRATEGY BOARDS", accent: "#5CE0B2" },
  E09: { kicker: "MORNING CHRONICLE DAILY", accent: "#C97D10" },
  E10: { kicker: "HOST & ICEBREAKERS", accent: "#FFA566" },
};

const COLLECTIONS: CollectionDef[] = [
  { slug: "two-player-games", title: "Best 2-Player Browser Games", kicker: "DUO DUELS", description: "Cozy head-to-head word clues, dial reads, and strategy boards built for two players on one couch or two phones.", filter: (g) => g.minPlayers <= 2 && g.maxPlayers >= 2 },
  { slug: "discord-games", title: "Free Browser Games for Voice Calls", kicker: "VOICE CHANNELS", description: "Zero-download deduction, bluffing, and word grids designed for lively voice-chat nights with friends.", filter: (g) => LIVE_SYNC_SET.has(g.slug) || g.engine === "E01" || g.engine === "E02" || g.engine === "E06" },
  { slug: "zoom-office-icebreakers", title: "5-Minute Team Video-Call Icebreakers", kicker: "REMOTE TEAMS", description: "PG workplace-safe prompts, consensus dials, and speed rounds that warm up distributed teams in minutes.", filter: (g) => g.modes.includes("room_code") && (g.engine === "E02" || g.engine === "E04" || g.engine === "E05" || g.engine === "E10") },
  { slug: "one-phone-pass-and-play", title: "One-Phone Pass-and-Play Party Games", kicker: "SINGLE DEVICE", description: "No Wi-Fi needed: pass one phone around the table with sealed hold-to-peek cards and crisp turns.", filter: (g) => g.modes.includes("pass_and_play") },
  { slug: "tv-couch-party-games", title: "Living-Room TV Couch Party Games", kicker: "10-FOOT CINEMA", description: "Cast the room to your TV while phones act as secret word cards, buzzers, and voting paddles.", filter: (g) => LIVE_SYNC_SET.has(g.slug) || g.engine === "E01" || g.engine === "E02" || g.engine === "E04" || g.engine === "E05" },
  { slug: "large-group-games", title: "Large Group Party Games (8–16+ Players)", kicker: "BIG CROWDS", description: "High-energy voting, crowd polls, and audience-enabled games built for reunions, clubs, and big rooms.", filter: (g) => g.maxPlayers >= 10 },
  { slug: "free-daily-puzzles", title: "8 Free Daily Brain Puzzles", kicker: "MORNING CHRONICLE", description: "Fresh daily word, logic, grouping, path, hive, math, trivia, and mini-grid puzzles with live race mode.", filter: (g) => g.engine === "E09" },
  { slug: "social-deduction-games", title: "Free Social Deduction & Bluffing Games", kicker: "PILLAR I · E01", description: "Hidden words, secret roles, village dawn reveals, and sly alibi checks for sharp-eyed circles.", filter: (g) => g.engine === "E01" },
  { slug: "word-association-games", title: "Clever Word Association & Team Clue Games", kicker: "PILLAR IV · E06", description: "Spymaster grids, single-clue co-op, rapid word sprints, and forbidden-word rounds.", filter: (g) => g.engine === "E06" },
  { slug: "family-game-night", title: "Family-Safe PG Game Night Favorites", kicker: "ALL AGES", description: "100% clean, witty, multigenerational browser games ready for grandparents, teens, and kids.", filter: (g) => g.batch === "P0" || g.engine === "E03" || g.engine === "E08" || g.engine === "E09" },
  { slug: "couples-games", title: "Cozy Couples Night Games & Mind Reads", kicker: "DATE NIGHT", description: "Playful spectrum dials, quick logic duels, and conversation sparks crafted for two.", filter: (g) => g.minPlayers <= 2 && (g.engine === "E04" || g.engine === "E08" || g.engine === "E09" || g.engine === "E10") },
  { slug: "classroom-games", title: "Classroom & Workshop Browser Games", kicker: "SCHOOL SAFE", description: "Zero-install, zero-signup PG games teachers run in ten seconds on a projector or smartboard.", filter: (g) => g.engine === "E05" || g.engine === "E06" || g.engine === "E09" || g.engine === "E10" },
  { slug: "holiday-party-games", title: "Holiday & Dinner Party Crowd Pleasers", kicker: "HOST PICKS", description: "Big-laugh prompts, rapid guessing, and easy one-round icebreakers for festive tables.", filter: (g) => g.engine === "E02" || g.engine === "E03" || g.engine === "E04" || g.engine === "E10" },
  { slug: "road-trip-games", title: "Offline-Ready Road Trip & Waiting-Room Games", kicker: "ZERO DOWNLOAD", description: "Fast verbal prompts, dice tables, and single-device rounds that keep everyone engaged anywhere.", filter: (g) => g.modes.includes("pass_and_play") && g.engine !== "E03" },
  { slug: "quick-5-minute-games", title: "Quick 5-Minute Spark Games", kicker: "FAST ROUNDS", description: "Jump straight into buzzers, quick sketches, and snap polls when you only have five minutes.", filter: (g) => g.engine === "E05" || g.engine === "E09" || g.engine === "E10" || g.batch === "P0" },
  { slug: "live-multiplayer-games", title: "Live Multi-Device Synced Party Games", kicker: "LIVE ROOMS", description: "Every game featuring real-time WebSocket phone controllers, secret card isolation, and TV sync.", filter: (g) => LIVE_SYNC_SET.has(g.slug) },
];

// Only public, known page paths may enter aggregate measurement. In particular,
// never retain room codes, arbitrary asset paths, queries or visitor-provided slugs.
const EVENT_PATHS = new Set<string>([
  "/", "/tv", "/about", "/pricing", "/host-pass", "/privacy", "/terms", "/collections", "/guides",
  "/vs-jackbox/", "/vs-gartic-phone/", "/vs-skribbl/", "/icebreaker-wheel/", "/bracket-generator/", "/help/", "/for-remote-teams/", "/methodology/",
  "/es/", "/de/", "/fr/", "/ja/", "/pt/",
  ...WAVE1B_SUBPAGE_PATHS,
  ...partyGuides.map(guide => guide.path),
  ...Object.keys(SLUG_ALIASES).map(slug => `/${slug}`),
  ...GAMES_REGISTRY.flatMap(game => [`/${game.slug}`, `/${game.slug}/rules`]),
  ...COLLECTIONS.map(collection => `/collections/${collection.slug}`),
  ...GUIDES.map(guide => `/guides/${guide.slug}`),
]);

function resolveGame(slug: string): GameDefinition | undefined {
  const s = String(slug ?? "").trim().toLowerCase();
  const canonical = SLUG_ALIASES[s] ?? s;
  return getGameBySlug(canonical);
}

function formatPlayersEn(g: GameDefinition): string {
  if (g.minPlayers === g.maxPlayers) return `${g.minPlayers} player${g.minPlayers === 1 ? "" : "s"}`;
  return `${g.minPlayers}–${g.maxPlayers} players`;
}

function formatDurationEn(g: GameDefinition): string {
  const m = String(g.durationLabel ?? "").match(/(\d+(?:[–-]\d+)?)/);
  return m ? `${m[1]} min` : "5–10 min";
}

function renderSectionBody(body: string): string {
  const escaped = escapeHtml(body);
  return escaped.replace(/\[([^\]]+)\]\((\/[a-z0-9/-]+)\)/gi, (_, label: string, path: string) => {
    const safePath = path.startsWith("/") && !path.startsWith("//") ? path : "/";
    return `<a class="cl-inline-link" href="${escapeHtml(safePath)}">${label}</a>`;
  });
}

function pageLayout(
  title: string,
  description: string,
  canonical: string,
  ogImage: string,
  jsonLd: unknown[],
  bodyHtml: string,
  options?: { localTool?: { css: string; script: string }; stylesheet?: string; moduleScript?: string; hostPage?: "help" | "teams"; staticOnly?: boolean; headExtra?: string }
): string {
  const localTool = options?.localTool;
  const stylesheet = options?.stylesheet;
  const moduleScript = options?.moduleScript;
  const hostPage = options?.hostPage;
  const staticOnly = Boolean(options?.staticOnly);
  const headExtra = options?.headExtra ?? "";
  const defaultOgLocale = headExtra.includes('property="og:locale"') ? "" : '<meta property="og:locale" content="en_US" />';
  const ldTags = jsonLd.map((item) => `<script type="application/ld+json">${safeJsonLd(item)}</script>`).join("\n");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}" />
<link rel="canonical" href="${escapeHtml(canonical)}" />
${headExtra}
${defaultOgLocale}
<meta property="og:title" content="${escapeHtml(title)}" />
<meta property="og:description" content="${escapeHtml(description)}" />
<meta property="og:type" content="website" />
<meta property="og:url" content="${escapeHtml(canonical)}" />
<meta property="og:image" content="${escapeHtml(ogImage)}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${escapeHtml(title)}" />
<meta name="twitter:description" content="${escapeHtml(description)}" />
<meta name="twitter:image" content="${escapeHtml(ogImage)}" />
${ldTags}
${localTool || staticOnly ? '' : analyticsConsent}
<style>
  :root{--bg:#F6F0E6;--ink:#1D1916;--muted:#5B524A;--card:#FFFBF5;--line:rgba(29,25,22,.12);--accent:#A82820;--accent-ink:#FFFDF8;--gold:#B8862B;}
  @media(prefers-color-scheme:dark){:root{--bg:#15111B;--ink:#F6F0E6;--muted:#C2B7C8;--card:#211B2A;--line:rgba(246,240,230,.14);--accent:#B93228;--accent-ink:#FFFDF8;--gold:#E8B95B;}}
  *{box-sizing:border-box}
  body{margin:0;background:var(--bg);color:var(--ink);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;line-height:1.65;}
  .wrap{max-width:920px;margin:0 auto;padding:24px 18px 64px;}
  header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 0 22px;border-bottom:1px solid var(--line);flex-wrap:wrap;}
  .brand{font-family:Georgia,"Iowan Old Style",serif;font-weight:700;font-size:1.3rem;text-decoration:none;color:var(--ink);display:inline-flex;align-items:center;gap:8px;}
  .brand-star{color:var(--gold);}
  .nav-links{display:flex;gap:14px;align-items:center;flex-wrap:wrap;}
  .nav-links a{color:var(--muted);text-decoration:none;font-size:.9rem;font-weight:600;}
  .nav-links a:hover{color:var(--ink);}
  .cta,.nav-links a.cta,.nav-links a.cta:hover,header a.cta,a.cta:hover{display:inline-flex;align-items:center;gap:8px;background:var(--accent);color:var(--accent-ink);text-decoration:none;font-weight:700;padding:10px 18px;border-radius:999px;font-size:.94rem;}
  .cta-sm,.nav-links a.cta-sm{padding:7px 14px;font-size:.85rem;}
  .cta-ghost,.nav-links a.cta-ghost,.nav-links a.cta-ghost:hover,header a.cta-ghost,a.cta-ghost:hover{background:transparent;color:var(--ink);border:1px solid var(--line);}
  .kicker{font-size:.76rem;letter-spacing:.12em;text-transform:uppercase;color:var(--gold);font-weight:800;margin-top:22px;}
  h1{font-family:Georgia,"Iowan Old Style",serif;font-size:clamp(1.75rem,3.6vw,2.45rem);line-height:1.18;margin:10px 0 12px;}
  h2{font-family:Georgia,"Iowan Old Style",serif;font-size:1.3rem;margin:28px 0 10px;}
  p{margin:0 0 14px;}
  ul,ol{margin:0 0 16px;padding-left:22px;}
  li{margin-bottom:6px;}
  .lead{font-size:1.06rem;color:var(--muted);margin-bottom:22px;}
  .card-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px;margin:20px 0;}
  .card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:8px;text-decoration:none;color:inherit;}
  .card:hover{border-color:var(--accent);}
  .card-title{font-family:Georgia,"Iowan Old Style",serif;font-weight:700;font-size:1.05rem;line-height:1.25;}
  .card-meta{font-size:.84rem;color:var(--muted);}
  .card-popular{border:2px solid var(--gold);}
  .price{font-family:Georgia,"Iowan Old Style",serif;font-size:2rem;font-weight:700;margin:4px 0;}
  .game-chips{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 24px;}
  .chip{display:inline-flex;align-items:center;gap:6px;background:var(--card);border:1px solid var(--line);border-radius:999px;padding:7px 13px;font-size:.88rem;font-weight:600;color:var(--ink);text-decoration:none;}
  .chip:hover{border-color:var(--accent);}
  .cl-inline-link{color:var(--accent);font-weight:600;text-decoration:underline;text-underline-offset:2px;}
  .cta-box{margin-top:34px;background:var(--card);border:1px solid var(--line);border-radius:20px;padding:24px;display:flex;flex-wrap:wrap;gap:16px;align-items:center;justify-content:space-between;}
  .crumb{font-size:.84rem;color:var(--muted);margin-top:16px;}
  .crumb a{color:var(--muted);text-decoration:none;}
  .meta-row{display:flex;flex-wrap:wrap;gap:10px;margin:10px 0 20px;font-size:.86rem;color:var(--muted);font-weight:600;}
  footer{margin-top:48px;padding-top:18px;border-top:1px solid var(--line);font-size:.84rem;color:var(--muted);display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;}
  footer a{color:var(--muted);text-decoration:none;margin-right:12px;}
  footer a:hover{color:var(--ink);}
  ${staticOnly ? `main{max-width:70ch;margin:34px auto;overflow-wrap:anywhere}header .nav-links a.cta{background:transparent;color:var(--ink);border:1px solid var(--line)}header .nav-links a.cta:hover{border-color:var(--gold);color:var(--ink)}main a{color:var(--accent);font-weight:600;text-underline-offset:3px}main h2{margin-top:34px;padding-top:18px;border-top:1px solid var(--line)}main h3{margin:0 0 4px}main .card-grid{grid-template-columns:repeat(auto-fit,minmax(min(250px,100%),1fr));gap:16px;margin:18px 0 22px}main .card{border-radius:18px;padding:18px 20px;border-top:3px solid var(--gold);box-shadow:0 14px 32px -20px rgba(24,19,31,.22)}main .card:first-child{border-top-color:#14563F}footer a{display:inline-flex;align-items:center;min-height:44px}` : ''}
</style>
${stylesheet ? `<link rel="stylesheet" href="/css/fonts.css?v=15"><link rel="stylesheet" href="${escapeHtml(stylesheet)}">` : ""}
${moduleScript ? `<script type="module" src="${escapeHtml(moduleScript)}"></script>` : ""}
${hostPage ? '<link rel="stylesheet" href="/css/fonts.css?v=15"><link rel="stylesheet" href="/css/host-pages.css?v=2">' : ""}
${hostPage === "help" ? '<script type="module" src="/js/help.js?v=1"></script>' : ""}
${localTool ? `<link rel="stylesheet" href="/css/fonts.css"><link rel="stylesheet" href="${localTool.css}"><script type="module" src="${localTool.script}"></script>` : staticOnly ? '' : '<link rel="stylesheet" href="/css/account-nav.css?v=3"><script defer src="/js/account-nav.js?v=4"></script>'}</head>
<body>
<div class="wrap">
  <header>
    <a class="brand" href="/"><span class="brand-star">&#10022;</span>CouchLobby</a>
    <nav class="nav-links">
      <a href="/collections">Collections</a>
      <a href="/guides">Guides</a>
      <a href="${bracketPath}">Brackets</a>
      <a href="/pricing">Host Pass</a>
      <a class="cta cta-sm" href="/">Open Lobby</a>
    </nav>
  </header>
  ${bodyHtml}
  <footer>
    <div>
      <a href="/collections">Collections</a>
      <a href="/guides">Guides</a>
      <a href="/about">About</a>
      <a href="/help/">Help center</a>
      <a href="/for-remote-teams/">Remote teams</a>
      ${partyGuides.map(guide => `<a href="${guide.path}">${guide.title}</a>`).join(' ')}
      <a href="${METHODOLOGY_PATH}">How rooms work</a>
      <a href="${ICEBREAKER_PATH}">Team icebreaker</a>
      <a href="${bracketPath}">Bracket generator</a>
      <a href="${roomPlannerPath}">Room capacity planner</a>
      <a href="${tieBreakerPath}">Tie-breaker games</a>
      <a href="/vs-jackbox/">vs Jackbox</a>
      <a href="${vsGarticPhonePath}">vs Gartic Phone</a>
      <a href="${vsSkribblPath}">vs Skribbl.io</a>
      <a href="/pricing">Host Pass</a>
      <a href="/privacy">Privacy</a>
      <a href="/terms">Terms and refunds</a> <a href="mailto:hello@couchlobby.com">hello@couchlobby.com</a>
    </div>
    <span>CouchLobby &middot; 100 Free Original Browser Party Games</span>
  </footer>
</div>
</body>
</html>`;
}

const escapeXml = escapeHtml;

function renderOgSvg(origin: string, slug: string): string {
  const isHome = slug === "home" || slug === "";
  const game = isHome ? undefined : resolveGame(slug);
  const isDaily = game?.engine === "E09";
  const engineMeta = game ? (ENGINE_LABELS[game.engine] ?? { kicker: "PARTY GAME", accent: "#F4C35C" }) : { kicker: "GRAND GAME SALON", accent: "#F4C35C" };

  const isWheel = slug === 'icebreaker-wheel';
  const isBracket = slug === 'bracket-generator';
  const isPlanner = slug === 'game-night-room-planner';
  const isTieBreaker = slug === 'tie-breaker-games-for-adults';
  const titleRaw = isWheel ? 'Icebreaker Wheel' : isBracket ? 'Tournament Bracket Generator' : isPlanner ? 'Party Game Room Planner' : isTieBreaker ? 'Tie-Breaker Games for Adults' : game ? game.name : "CouchLobby — 100 Free Party Games";
  const subRaw = isWheel ? 'Three questions · 90 seconds · No sign-in' : isBracket ? '4–32 teams · Shuffle seeds · Export PNG · No sign-in' : isPlanner ? '2–32 players · Free split rooms · 100-game live caps' : isTieBreaker ? '60-second duels · 2–16 players free · Host cheat sheet' : game
    ? `${formatPlayersEn(game)}  ·  ${formatDurationEn(game)}  ·  Zero Downloads`
    : "Zero Downloads · Play on Phones & TV · 8 Daily Puzzles";
  const kickerRaw = isWheel ? 'REMOTE TEAM WARM-UP' : isBracket ? 'FREE TOURNAMENT TOOL' : isPlanner ? 'CAPACITY PLANNER' : isTieBreaker ? '60-SECOND DECIDER' : game ? engineMeta.kicker : "100 ORIGINAL BROWSER GAMES";

  const titleSize = titleRaw.length > 26 ? 54 : titleRaw.length > 18 ? 64 : 74;
  const bg1 = isDaily ? "#FAF4E8" : "#140F1E";
  const bg2 = isDaily ? "#EFE4CE" : "#251A38";
  const ink = isDaily ? "#1B1410" : "#F8F2E6";
  const muted = isDaily ? "#5A4D41" : "#CFC3D9";
  const border = isDaily ? "#C99A3B" : "#E8B95B";
  const accent = isDaily ? "#B83B2A" : engineMeta.accent;

  const cleanOrigin = origin.replace(/^https?:\/\//i, "");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-label="${escapeXml(titleRaw)}">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${bg1}"/>
      <stop offset="100%" stop-color="${bg2}"/>
    </linearGradient>
    <radialGradient id="glow" cx="84%" cy="46%" r="48%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="${isDaily ? "0.14" : "0.22"}"/>
      <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <rect x="28" y="28" width="1144" height="574" rx="26" fill="none" stroke="${border}" stroke-opacity="0.65" stroke-width="2.5"/>
  <rect x="42" y="42" width="1116" height="546" rx="18" fill="none" stroke="${border}" stroke-opacity="0.28" stroke-width="1.2"/>

  <!-- Brand -->
  <g transform="translate(86,96)">
    <path d="M16,0 L19.5,10.5 L30,14 L19.5,17.5 L16,28 L12.5,17.5 L2,14 L12.5,10.5 Z" fill="#F4C35C"/>
    <text x="44" y="23" font-family="Georgia, serif" font-size="30" font-weight="700" fill="${ink}">CouchLobby</text>
  </g>

  <!-- Kicker Pill -->
  <g transform="translate(86,192)">
    <rect width="${Math.max(210, kickerRaw.length * 13 + 38)}" height="42" rx="21" fill="${accent}" fill-opacity="${isDaily ? "0.12" : "0.2"}" stroke="${accent}" stroke-opacity="0.6" stroke-width="1.5"/>
    <text x="20" y="27" font-family="system-ui, sans-serif" font-size="18" font-weight="800" letter-spacing="2" fill="${accent}">${escapeXml(kickerRaw)}</text>
  </g>

  <!-- Main Title -->
  <text x="86" y="330" font-family="Georgia, serif" font-size="${titleSize}" font-weight="700" fill="${ink}">${escapeXml(titleRaw)}</text>
  <text x="86" y="394" font-family="system-ui, sans-serif" font-size="28" font-weight="600" fill="${muted}">${escapeXml(subRaw)}</text>

  <!-- Bottom CTA bar -->
  <g transform="translate(86,478)">
    <rect width="340" height="64" rx="32" fill="${isDaily ? "#B83B2A" : "#E8B95B"}"/>
    <text x="170" y="41" text-anchor="middle" font-family="system-ui, sans-serif" font-size="24" font-weight="800" fill="${isDaily ? "#FFF9F5" : "#181122"}">Play Free Instantly &#8594;</text>
    <text x="372" y="40" font-family="system-ui, sans-serif" font-size="22" font-weight="600" fill="${muted}">${escapeXml(cleanOrigin)}</text>
  </g>

  <!-- Stylized Barnaby Brass Owl Crest -->
  <g transform="translate(915,175)">
    <circle cx="105" cy="135" r="118" fill="${border}" fill-opacity="0.1"/>
    <ellipse cx="105" cy="150" rx="76" ry="86" fill="#D99B2E" stroke="#7A4C08" stroke-width="4"/>
    <ellipse cx="105" cy="176" rx="48" ry="50" fill="#F8E2A6" fill-opacity="0.9"/>
    <polygon points="56,78 44,34 86,62" fill="#C9881E" stroke="#7A4C08" stroke-width="3.5" stroke-linejoin="round"/>
    <polygon points="154,78 166,34 124,62" fill="#C9881E" stroke="#7A4C08" stroke-width="3.5" stroke-linejoin="round"/>
    <circle cx="78" cy="116" r="24" fill="#FFFDF8" stroke="#1B1226" stroke-width="5"/>
    <circle cx="132" cy="116" r="24" fill="#FFFDF8" stroke="#1B1226" stroke-width="5"/>
    <circle cx="78" cy="116" r="9" fill="#1B1226"/>
    <circle cx="132" cy="116" r="9" fill="#1B1226"/>
    <circle cx="82" cy="112" r="3" fill="#FFF"/>
    <circle cx="136" cy="112" r="3" fill="#FFF"/>
    <polygon points="105,130 92,148 118,148" fill="#8C540B"/>
    <polygon points="84,218 105,228 84,238" fill="#A82127"/>
    <polygon points="126,218 105,228 126,238" fill="#A82127"/>
    <circle cx="105" cy="228" r="7" fill="#7D1419"/>
  </g>
</svg>`;
}

const ENGINE_WORLD_MAP: Record<string, string> = {
  E01: "noir-felt",
  E02: "comedy-club",
  E03: "atelier-wood",
  E04: "brass-studio",
  E05: "broadcast-neon",
  E06: "letterpress-oak",
  E07: "salon-felt",
  E08: "heirloom-wood",
  E09: "morning-paper",
  E10: "carnival-stage",
};

function stageMetaForGame(game: GameDefinition): { world: string; stageTheme: "noir" | "paper" | "velvet" } {
  const variant = game.engineConfig && typeof game.engineConfig === "object"
    ? String((game.engineConfig as { variant?: unknown }).variant || "")
    : "";
  const world = game.slug === "night-village" || variant === "micro_mafia"
    ? "moonlit-village"
    : (ENGINE_WORLD_MAP[game.engine] ?? "noir-felt");
  if (game.engine === "E01" || game.engine === "E06" || world === "noir-felt" || world === "moonlit-village" || world === "letterpress-oak") {
    return { world, stageTheme: "noir" };
  }
  if (game.engine === "E03" || game.engine === "E09") {
    return { world, stageTheme: "paper" };
  }
  return { world, stageTheme: "velvet" };
}

const FOUNDER_SAME_AS = [
  "https://www.youtube.com/@jamiehubuilds",
  "https://bsky.app/profile/jamiehubuilds.bsky.social",
  "https://x.com/jamiehubuilds",
  "https://dev.to/jamiehubuilds",
  "https://www.pinterest.com/jamiehubuilds/",
  "https://github.com/HLong93",
] as const;

const ORG_SAME_AS = [
  ...FOUNDER_SAME_AS,
  "https://hlongstudio.hashnode.dev/",
] as const;

function buildOrganizationJsonLd(origin: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${origin}/#organization`,
    name: "CouchLobby",
    url: `${origin}/`,
    logo: `${origin}/og/home.svg`,
    description: "Zero-install browser party games and daily puzzles for living-room screens and Zoom team nights.",
    sameAs: [...ORG_SAME_AS],
    founder: {
      "@type": "Person",
      "@id": `${origin}/#founder`,
      name: "Jamie Hu",
      alternateName: "@jamiehubuilds",
      sameAs: [...FOUNDER_SAME_AS],
    },
    parentOrganization: {
      "@type": "Organization",
      name: "HLong Studio",
      alternateName: "@jamiehubuilds",
      sameAs: [...ORG_SAME_AS],
    },
  };
}

function injectAppSeo(html: string, origin: string, isLobby: boolean, game?: GameDefinition): string {
  const isHome = !game;
  const pick = featuredGames.find(entry => entry.slug === game?.slug);
  const slug = game ? game.slug : "home";
  const canonical = isHome ? `${origin}/` : `${origin}/${encodeURIComponent(game.slug)}`;
  const title = isHome
    ? `CouchLobby — ${GAMES_REGISTRY.length} Free Browser Party Games & Daily Puzzles`
    : (game.seoTitle || `${game.name} — Free Online Party Game | CouchLobby`);
  const description = isHome
    ? `Choose from ${GAMES_REGISTRY.length} free browser games, including eight daily puzzles. Share one phone or join a live room for word games, trivia and team challenges. No download needed.`
    : (game.seoDescription || game.tagline || `Play ${game.name} free in your browser.`);
  const ogImage = `${origin}/og/${encodeURIComponent(slug)}.svg`;

  const jsonLdBlocks: unknown[] = isHome
    ? [
        { "@context": "https://schema.org", "@type": "WebSite", name: "CouchLobby", url: `${origin}/`, description },
        buildOrganizationJsonLd(origin),
        ...(isLobby ? [{
          "@context": "https://schema.org",
          "@type": ["VideoGame", "WebApplication"],
          name: "CouchLobby",
          description,
          applicationCategory: "GameApplication",
          operatingSystem: "Any",
          url: `${origin}/`,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }, {
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Six games to try first",
          numberOfItems: featuredGames.length,
          itemListElement: featuredGames.map(({ game: g, summary }, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: g.name,
            description: summary,
            url: `${origin}/${encodeURIComponent(g.slug)}`,
          })),
        }] : []),
      ]
    : [
        {
          "@context": "https://schema.org",
          "@type": ["VideoGame", "WebApplication"],
          name: game.name,
          description,
          url: canonical,
          image: ogImage,
          gamePlatform: "Web Browser",
          gameTip: { "@type": "CreativeWork", url: `${canonical}/rules` },
          applicationCategory: "GameApplication",
          operatingSystem: "Any",
          browserRequirements: "Requires JavaScript",
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          numberOfPlayers: { "@type": "QuantitativeValue", minValue: game.minPlayers, maxValue: game.maxPlayers },
        },
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "CouchLobby", item: `${origin}/` },
            { "@type": "ListItem", position: 2, name: game.name, item: canonical },
          ],
        },
        ...(Array.isArray(game.faqs) && game.faqs.length > 0
          ? [{
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: game.faqs.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            }]
          : []),
      ];

  const metaTags = [
    `<link rel="canonical" href="${escapeHtml(canonical)}" />`,
    `<meta property="og:type" content="${isHome ? "website" : "article"}" />`,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`,
    `<meta property="og:image" content="${escapeHtml(ogImage)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(ogImage)}" />`,
    ...jsonLdBlocks.map((b) => `<script type="application/ld+json">${safeJsonLd(b)}</script>`),
  ].join("\n");

  const related = game
    ? GAMES_REGISTRY.filter((g) => g.engine === game.engine && g.slug !== game.slug).slice(0, 8)
    : [];

  const ssrSpotlightHtml = !game || pick
    ? ""
    : game.slug === "bracket-board"
      ? `<section class="cl-bracket-banner" aria-label="Full tournament bracket website"><div class="cl-bracket-banner-copy"><span class="cl-bracket-banner-kicker">Full Bracket Website &middot; 4&ndash;32 Teams</span><p><strong>Need a full tournament bracket website?</strong> Build 4, 8, 16, or 32-team single-elimination brackets with custom rosters, shuffle seeds, share links, and PNG export &mdash; 100% free, no sign-in.</p></div><a class="cl-bracket-banner-cta" href="${bracketPath}">Open Tournament Bracket Generator</a></section>`
      : game.slug === "daily-mini"
        ? `<section class="cl-daily-ssr-card" aria-label="Play Daily Mini 5x5 crossword"><p><strong>Play today&rsquo;s free 5&times;5 Daily Mini crossword</strong> directly in your browser with keyboard or touch controls, local streak tracking, and spoiler-free result cards.</p><p><a href="/daily-mini/rules">Read Daily Mini rules &amp; solving tips</a> &middot; <a href="/collections/free-daily-puzzles">Browse all 8 free daily puzzles</a> &middot; <a href="/guides/daily-brain-puzzles-hub">Daily brain puzzles guide</a></p></section>`
        : "";

  const noscriptHtml = !game || pick
    ? ""
    : `<noscript class="cl-seo-noscript"><p>${escapeHtml(game.tagline)}</p><p>${escapeHtml(formatPlayersEn(game))} &middot; ${escapeHtml(formatDurationEn(game))}</p>${game.slug === "bracket-board" ? `<p><a href="${bracketPath}">Open the full 4&ndash;32 team Tournament Bracket Generator (share URLs &amp; export PNG)</a></p>` : ""}<h2>How to Play</h2><ol>${(game.howToPlay ?? []).map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ol>${game.tips?.length ? `<h2>Tips</h2><ul>${game.tips.map((t) => `<li>${escapeHtml(t)}</li>`).join("")}</ul>` : ""}${game.exampleRound ? `<h2>Example Round</h2><p>${escapeHtml(game.exampleRound.setup)}</p><p>${escapeHtml(game.exampleRound.outcome)}</p>` : ""}${game.faqs?.length ? `<h2>FAQ</h2>${game.faqs.map((f) => `<h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`).join("")}` : ""}<p><a href="/${encodeURIComponent(game.slug)}/rules">Read Full Printable Rulebook</a></p>${related.length ? `<h2>Related Games</h2><ul>${related.map((r) => `<li><a href="/${encodeURIComponent(r.slug)}">${escapeHtml(r.name)}</a></li>`).join("")}</ul>` : ""}</noscript>`;

  let out = html;
  // Remove existing canonical / OG / Twitter / static home JSON-LD tags we are replacing to avoid dupes
  out = out.replace(/<link[^>]+rel=["']canonical["'][^>]*>\s*/gi, "");
  out = out.replace(/<meta[^>]+property=["']og:[^"']+["'][^>]*>\s*/gi, "");
  out = out.replace(/<meta[^>]+name=["']twitter:[^"']+["'][^>]*>\s*/gi, "");
  out = out.replace(/<script[^>]+id=["']cl-home-jsonld["'][^>]*>[\s\S]*?<\/script>\s*/gi, "");
  out = out.replace(/<noscript[^>]+class=["']cl-seo-noscript["'][^>]*>[\s\S]*?<\/noscript>\s*/gi, "");

  if (/<title>[\s\S]*?<\/title>/i.test(out)) {
    out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  } else {
    out = out.replace(/<head([^>]*)>/i, `<head$1>\n<title>${escapeHtml(title)}</title>`);
  }

  if (/<meta[^>]+name=["']description["'][^>]*>/i.test(out)) {
    out = out.replace(/<meta[^>]+name=["']description["'][^>]*>/i, `<meta name="description" content="${escapeHtml(description)}" />`);
  } else {
    out = out.replace(/<\/head>/i, `<meta name="description" content="${escapeHtml(description)}" />\n</head>`);
  }

  out = out.replace(/<\/head>/i, `${metaTags}\n</head>`);
  // Only the public lobby gets the index, not TV, invite or payment flows.
  // lobby.js replaces these children when it renders the lobby or game engine.
  if (!game) {
    const content = isLobby ? lobbyIndex() : '<h1>CouchLobby — 100 Free Browser Party Games</h1>';
    return out.replace('<main id="lobbyView"></main>', () => `<main id="lobbyView">${content}</main>`);
  }
  const { world, stageTheme } = stageMetaForGame(game);
  const metaText = `${formatPlayersEn(game)} · ${formatDurationEn(game)}`;
  out = out
    .replace('<body>', `<body class="is-in-stage" data-stage-theme="${stageTheme}" data-world="${world}">`)
    .replace('<main id="lobbyView"></main>', '<main id="lobbyView" style="display:none;"></main>')
    .replace('<!-- gameTitle -->', `<h1 id="gameTitle">${escapeHtml(game.name)}</h1>`)
    .replace('<div id="gameMeta"></div>', `<div id="gameMeta">${escapeHtml(metaText)}</div>`)
    .replace(
      'id="stageView" style="display:none;"',
      `id="stageView" data-engine="${escapeHtml(game.engine)}" data-stage-theme="${stageTheme}" data-world="${world}"`
    );
  const content = pick
    ? gameIndex(pick, metaText, related)
    : `${ssrSpotlightHtml}${noscriptHtml}`;
  return out.replace('<div id="playArea"></div>', () => `<div id="playArea">${content}</div>`);
}

function describeRules(game: GameDefinition): string {
  const players = formatPlayersEn(game);
  if (game.maxPlayers === 1) return `Learn how to play ${game.name} solo. ${game.tagline}`;
  if (game.engine === "E10") return `See how to use ${game.name} for ${players}. ${game.tagline}`;
  return `Learn the rules of ${game.name} for ${players}. ${game.tagline}`;
}

function renderGameRulesPage(origin: string, game: GameDefinition): string {
  const canonical = `${origin}/${encodeURIComponent(game.slug)}/rules`;
  const ogImage = `${origin}/og/${encodeURIComponent(game.slug)}.svg`;
  const meta = ENGINE_LABELS[game.engine] ?? { kicker: "PARTY GAME", accent: "#F4C35C" };
  const related = GAMES_REGISTRY.filter((g) => g.engine === game.engine && g.slug !== game.slug).slice(0, 8);

  const jsonLd: unknown[] = [
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      url: canonical,
      name: `How to Play ${game.name}`,
      description: game.tagline,
      step: (game.howToPlay ?? []).map((text, idx) => ({
        "@type": "HowToStep",
        position: idx + 1,
        text,
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "CouchLobby", item: `${origin}/` },
        { "@type": "ListItem", position: 2, name: game.name, item: `${origin}/${encodeURIComponent(game.slug)}` },
        { "@type": "ListItem", position: 3, name: "Rules", item: canonical },
      ],
    },
    ...(Array.isArray(game.faqs) && game.faqs.length > 0
      ? [{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: game.faqs.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }]
      : []),
  ];

  const rulesActionsHtml = game.slug === "bracket-board"
    ? `<p style="display:flex;gap:12px;flex-wrap:wrap;">
      <a class="cta" href="${bracketPath}">Open Full 4&ndash;32 Team Bracket Generator &rarr;</a>
      <a class="cta cta-ghost" href="/bracket-board">Quick In-Lobby Bracket Board</a>
    </p>`
    : game.slug === "daily-mini"
      ? `<p>Looking to solve today&rsquo;s 5&times;5 grid right now? Launch the live <a class="cl-inline-link" href="/daily-mini">Daily Mini crossword puzzle</a> directly in your browser (free, no sign-in) &mdash; this page covers controls, streaks, and solving rules.</p>
    <p style="display:flex;gap:12px;flex-wrap:wrap;">
      <a class="cta" href="/daily-mini">Play Today&rsquo;s Daily Mini Crossword &rarr;</a>
      <a class="cta cta-ghost" href="/collections/free-daily-puzzles">All 8 Daily Puzzles</a>
    </p>`
      : `<p style="display:flex;gap:12px;flex-wrap:wrap;">
      <a class="cta" href="/${encodeURIComponent(game.slug)}">Play ${escapeHtml(game.name)} Free Now &rarr;</a>
      <a class="cta cta-ghost" href="/${encodeURIComponent(game.slug)}">Open &amp; Print Tabletop Kit</a>
    </p>`;

  const rulesContextNote = game.slug === "daily-mini"
    ? `<p>Building a morning streak? Read our <a class="cl-inline-link" href="/guides/daily-brain-puzzles-hub">Daily Brain Puzzles Hub guide</a> or jump straight back to <a class="cl-inline-link" href="/daily-mini">play Daily Mini</a>.</p>`
    : game.slug === "music-bingo-host"
      ? `<p>Hosting a full music bingo night? Read our <a class="cl-inline-link" href="/guides/music-bingo-hosting-guide">Music Bingo Hosting Guide</a> for printable card tips and playlist pacing.</p>`
      : "";

  const body = `
    <div class="crumb"><a href="/">CouchLobby</a> &rsaquo; <a href="/${encodeURIComponent(game.slug)}">${escapeHtml(game.name)}</a> &rsaquo; Official Rules</div>
    <div class="kicker">${escapeHtml(meta.kicker)}</div>
    <h1>How to Play ${escapeHtml(game.name)}</h1>
    <p class="lead">${escapeHtml(game.tagline)}</p>
    <div class="meta-row">
      <span>${escapeHtml(formatPlayersEn(game))}</span>
      <span>&middot;</span>
      <span>${escapeHtml(formatDurationEn(game))}</span>
      <span>&middot;</span>
      <span>Family-safe PG deck</span>
    </div>
    ${rulesActionsHtml}
    ${rulesContextNote}
    <h2>Step-by-Step Rules</h2>
    <ol>${(game.howToPlay ?? []).map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol>
    ${game.exampleRound ? `<h2>Example Round</h2><p><strong>Setup:</strong> ${escapeHtml(game.exampleRound.setup)}</p><ul>${(game.exampleRound.samplePrompts ?? []).map((p) => `<li>${escapeHtml(p)}</li>`).join("")}</ul><p><strong>Outcome:</strong> ${escapeHtml(game.exampleRound.outcome)}</p>` : ""}
    ${game.tips?.length ? `<h2>Host &amp; Strategy Tips</h2><ul>${game.tips.map((t) => `<li>${escapeHtml(t)}</li>`).join("")}</ul>` : ""}
    ${game.faqs?.length ? `<h2>Frequently Asked Questions</h2>${game.faqs.map((f) => `<p><strong>${escapeHtml(f.q)}</strong><br/>${escapeHtml(f.a)}</p>`).join("")}` : ""}
    ${related.length ? `<h2>Related ${escapeHtml(meta.kicker.toLowerCase())} games</h2><div class="game-chips">${related.map((r) => `<a class="chip" href="/${encodeURIComponent(r.slug)}">${escapeHtml(r.name)} &rarr;</a>`).join("")}</div>` : ""}`;

  const rulesTitle = game.slug === "daily-mini"
    ? "How to Play Daily Mini: 5×5 Grid Rules, Controls & Scoring | CouchLobby"
    : `${game.name} Rules & How to Play | CouchLobby`;
  const rulesDescription = game.slug === "category-sprint"
    ? "Learn the Category Sprint rules for a 90-second round. See how to use one letter across five categories and compare duplicate answers with a worked example."
    : game.slug === "daily-mini"
      ? "Step-by-step rules, arrow-key shortcuts, streak tracking, and solving tips for the 5×5 Daily Mini crossword. Ready to play today's grid? Launch the live Daily Mini puzzle."
      : describeRules(game);
  return pageLayout(rulesTitle, rulesDescription, canonical, ogImage, jsonLd, body);
}

function renderCollectionsIndex(origin: string): string {
  const canonical = `${origin}/collections`;
  const directory = [...GAMES_REGISTRY].sort((a, b) => a.name.localeCompare(b.name, 'en'))
    .map(game => `<li><a href="/${game.slug}">${escapeHtml(game.name)}</a> · <a href="/${game.slug}/rules" aria-label="${escapeHtml(game.name)} rules">Rules</a></li>`)
    .join('\n');
  const cards = COLLECTIONS.map((c) => {
    const count = GAMES_REGISTRY.filter(c.filter).length;
    return `<a class="card" href="/collections/${encodeURIComponent(c.slug)}">
      <div class="card-meta" style="color:var(--gold);font-weight:800;letter-spacing:.08em;">${escapeHtml(c.kicker)}</div>
      <div class="card-title">${escapeHtml(c.title)}</div>
      <div class="card-meta">${escapeHtml(c.description)}</div>
      <div class="card-meta" style="margin-top:auto;font-weight:700;">${count} games &rarr;</div>
    </a>`;
  }).join("\n");

  const jsonLd = [
    { "@context": "https://schema.org", "@type": "CollectionPage", name: "CouchLobby Game Collections", url: canonical },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      itemListElement: COLLECTIONS.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: c.title,
        url: `${origin}/collections/${c.slug}`,
      })),
    },
  ];
  return pageLayout(
    "Party Game Collections — 16 Curated Lineups | CouchLobby",
    "Browse 16 curated browser party game collections for couples, voice calls, remote teams, classrooms, TV nights, and large groups.",
    canonical,
    `${origin}/og/home.svg`,
    jsonLd,
    `<div class="kicker">CURATED LINEUPS</div><h1>Party Game Collections</h1><p class="lead">Pick the occasion and jump straight into free, zero-download games tuned for your crowd size.</p><div class="card-grid">${cards}</div>
    <h2>All games and rules A–Z</h2>
    <ul style="columns:16rem;line-height:2.4;list-style:none;padding:0">${directory}</ul>`
  );
}

const COLLECTION_CONTEXT_LINKS: Record<string, { guides: string[]; collections: string[] }> = {
  "two-player-games": { guides: ["two-player-browser-games", "pass-and-play-phone-games"], collections: ["couples-games", "quick-5-minute-games"] },
  "discord-games": { guides: ["games-to-play-on-discord-call", "virtual-game-night-guide"], collections: ["live-multiplayer-games", "social-deduction-games"] },
  "zoom-office-icebreakers": { guides: ["games-to-play-on-zoom", "5-minute-team-building-games", "icebreaker-games-for-adults"], collections: ["quick-5-minute-games", "word-association-games"] },
  "one-phone-pass-and-play": { guides: ["pass-and-play-phone-games", "party-games-without-tv", "road-trip-car-games"], collections: ["road-trip-games", "two-player-games"] },
  "tv-couch-party-games": { guides: ["best-browser-party-games", "holiday-party-games-online", "music-bingo-hosting-guide"], collections: ["large-group-games", "family-game-night"] },
  "large-group-games": { guides: ["virtual-game-night-guide", "icebreaker-games-for-adults", "holiday-party-games-online"], collections: ["tv-couch-party-games", "discord-games"] },
  "free-daily-puzzles": { guides: ["daily-brain-puzzles-hub"], collections: ["quick-5-minute-games", "classroom-games"] },
  "social-deduction-games": { guides: ["best-browser-party-games", "games-to-play-on-discord-call", "party-games-without-tv"], collections: ["discord-games", "large-group-games"] },
  "word-association-games": { guides: ["classroom-review-games", "best-browser-party-games"], collections: ["classroom-games", "social-deduction-games"] },
  "family-game-night": { guides: ["family-game-night-online", "holiday-party-games-online"], collections: ["holiday-party-games", "one-phone-pass-and-play"] },
  "couples-games": { guides: ["two-player-browser-games", "pass-and-play-phone-games"], collections: ["two-player-games", "quick-5-minute-games"] },
  "classroom-games": { guides: ["classroom-review-games", "5-minute-team-building-games"], collections: ["word-association-games", "free-daily-puzzles"] },
  "holiday-party-games": { guides: ["holiday-party-games-online", "music-bingo-hosting-guide", "family-game-night-online"], collections: ["family-game-night", "large-group-games"] },
  "road-trip-games": { guides: ["road-trip-car-games", "pass-and-play-phone-games", "party-games-without-tv"], collections: ["one-phone-pass-and-play", "family-game-night"] },
  "quick-5-minute-games": { guides: ["5-minute-team-building-games", "daily-brain-puzzles-hub"], collections: ["zoom-office-icebreakers", "two-player-games"] },
  "live-multiplayer-games": { guides: ["virtual-game-night-guide", "games-to-play-on-zoom", "games-to-play-on-discord-call"], collections: ["discord-games", "tv-couch-party-games"] },
};

const GUIDE_CONTEXT_LINKS: Record<string, { collections: string[]; guides: string[] }> = {
  "best-browser-party-games": { collections: ["tv-couch-party-games", "social-deduction-games", "word-association-games"], guides: ["party-games-without-tv", "virtual-game-night-guide"] },
  "games-to-play-on-zoom": { collections: ["zoom-office-icebreakers", "live-multiplayer-games"], guides: ["5-minute-team-building-games", "virtual-game-night-guide"] },
  "games-to-play-on-discord-call": { collections: ["discord-games", "social-deduction-games"], guides: ["best-browser-party-games", "virtual-game-night-guide"] },
  "5-minute-team-building-games": { collections: ["zoom-office-icebreakers", "quick-5-minute-games"], guides: ["games-to-play-on-zoom", "icebreaker-games-for-adults"] },
  "party-games-without-tv": { collections: ["one-phone-pass-and-play", "social-deduction-games"], guides: ["pass-and-play-phone-games", "best-browser-party-games"] },
  "pass-and-play-phone-games": { collections: ["one-phone-pass-and-play", "road-trip-games"], guides: ["party-games-without-tv", "road-trip-car-games", "two-player-browser-games"] },
  "two-player-browser-games": { collections: ["two-player-games", "couples-games"], guides: ["pass-and-play-phone-games", "best-browser-party-games"] },
  "classroom-review-games": { collections: ["classroom-games", "word-association-games"], guides: ["5-minute-team-building-games", "daily-brain-puzzles-hub"] },
  "family-game-night-online": { collections: ["family-game-night", "holiday-party-games"], guides: ["holiday-party-games-online", "pass-and-play-phone-games"] },
  "icebreaker-games-for-adults": { collections: ["large-group-games", "zoom-office-icebreakers"], guides: ["5-minute-team-building-games", "virtual-game-night-guide"] },
  "road-trip-car-games": { collections: ["road-trip-games", "one-phone-pass-and-play"], guides: ["pass-and-play-phone-games", "party-games-without-tv"] },
  "virtual-game-night-guide": { collections: ["large-group-games", "discord-games", "live-multiplayer-games"], guides: ["games-to-play-on-zoom", "music-bingo-hosting-guide"] },
  "music-bingo-hosting-guide": { collections: ["holiday-party-games", "tv-couch-party-games"], guides: ["virtual-game-night-guide", "holiday-party-games-online"] },
  "daily-brain-puzzles-hub": { collections: ["free-daily-puzzles", "quick-5-minute-games"], guides: ["two-player-browser-games", "classroom-review-games"] },
  "holiday-party-games-online": { collections: ["holiday-party-games", "family-game-night"], guides: ["family-game-night-online", "music-bingo-hosting-guide"] },
};

function renderContextualChips(collectionSlugs: string[], guideSlugs: string[]): string {
  const chips: string[] = [];
  for (const slug of collectionSlugs) {
    const col = COLLECTIONS.find((c) => c.slug === slug);
    if (col) chips.push(`<a class="chip" href="/collections/${encodeURIComponent(col.slug)}">${escapeHtml(col.title)} &rarr;</a>`);
  }
  for (const slug of guideSlugs) {
    const g = GUIDES.find((entry) => entry.slug === slug);
    if (g) chips.push(`<a class="chip" href="/guides/${encodeURIComponent(g.slug)}">${escapeHtml(g.title)} &rarr;</a>`);
  }
  if (!chips.length) return "";
  return `<section aria-label="Hosting playbooks and related collections"><h2>Hosting Playbooks &amp; Related Lineups</h2><div class="game-chips">${chips.join("\n")}</div></section>`;
}

function renderCollectionDetail(origin: string, col: CollectionDef): string {
  const canonical = `${origin}/collections/${col.slug}`;
  const games = GAMES_REGISTRY.filter(col.filter).slice(0, 32);
  const cards = games.map((g) => `<div class="card">
      <div class="card-title">${escapeHtml(g.name)}</div>
      <div class="card-meta">${escapeHtml(formatPlayersEn(g))} &middot; ${escapeHtml(formatDurationEn(g))}</div>
      <div class="card-meta">${escapeHtml(g.tagline)}</div>
      <div style="margin-top:auto;display:flex;gap:10px;flex-wrap:wrap;padding-top:6px;">
        <a class="cta cta-sm" href="/${encodeURIComponent(g.slug)}">Play</a>
        <a class="cta cta-sm cta-ghost" href="/${encodeURIComponent(g.slug)}/rules">Rules</a>
      </div>
    </div>`).join("\n");

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: col.title,
      description: col.description,
      numberOfItems: games.length,
      itemListElement: games.map((g, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: g.name,
        url: `${origin}/${encodeURIComponent(g.slug)}`,
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "CouchLobby", item: `${origin}/` },
        { "@type": "ListItem", position: 2, name: "Collections", item: `${origin}/collections` },
        { "@type": "ListItem", position: 3, name: col.title, item: canonical },
      ],
    },
  ];
  const ctxLinks = COLLECTION_CONTEXT_LINKS[col.slug];
  const relatedHtml = ctxLinks ? renderContextualChips(ctxLinks.collections, ctxLinks.guides) : "";
  const wave1bCluster = clusterForPath(`/collections/${col.slug}`);
  const clusterHead = wave1bCluster
    ? `${clusterHreflangTags(wave1bCluster, false, siteOrigin)}\n${ogLocaleMeta("en_US", ["es_419", "pt_BR"])}`
    : undefined;
  const clusterStrip = wave1bCluster ? renderEnglishClusterLanguageStrip(wave1bCluster) : "";

  return pageLayout(
    `${col.title} | CouchLobby`,
    col.description,
    canonical,
    `${origin}/og/home.svg`,
    jsonLd,
    `<div class="crumb"><a href="/">CouchLobby</a> &rsaquo; <a href="/collections">Collections</a> &rsaquo; ${escapeHtml(col.title)}</div>
     <div class="kicker">${escapeHtml(col.kicker)}</div>
     <h1>${escapeHtml(col.title)}</h1>
     <p class="lead">${escapeHtml(col.description)}</p>
     ${clusterStrip}
     ${col.slug === "quick-5-minute-games" ? `<p>Have 5–10 minutes? Try <a class="cl-inline-link" href="/lucky-seven">Lucky Seven</a>, a card game for 2–8 players.</p>` : ""}
     ${col.slug === "free-daily-puzzles" ? `<p>Short on time? Jump straight into today&rsquo;s 5&times;5 <a class="cl-inline-link" href="/daily-mini">Daily Mini crossword</a> or check the <a class="cl-inline-link" href="/guides/daily-brain-puzzles-hub">daily brain puzzles guide</a>.</p>` : ""}
     ${col.slug === "tv-couch-party-games" ? `<section aria-labelledby="host-device">
       <h2 id="host-device">Which device hosts the game?</h2>
       <p>Open CouchLobby on a laptop or tablet and connect it to the TV. Keep the host controls on that device. The TV is the shared display for prompts, scores and the room code.</p>
       <ol>
         <li>On the host, open <a class="cl-inline-link" href="/">CouchLobby</a>, select <strong>Room</strong> and choose <strong>Connect Live Table</strong>.</li>
         <li>Each player opens the lobby on their phone, taps <strong>Join Code</strong>, enters the four characters under <strong>Join Another Table</strong> and taps <strong>Enter room</strong>. Check the active player count on the host.</li>
         <li>On the host, return to Games and select <strong>Flash Buzzer</strong>, <strong>TV Host</strong> and <strong>Play Now</strong>. Press <strong>Arm Buzzer</strong>. Phones can buzz once the signal appears.</li>
       </ol>
       <p>Sharing just one device? Open <a class="cl-inline-link" href="/flash-buzzer">Flash Buzzer</a> directly and use the keys shown under the players. Games with private roles need separate views or a phone passed out of sight.</p>
       <p>Only mirror the shared host screen. Stop casting before a private word or role appears, and never mirror a player's phone.</p>
     </section>` : ""}
     <div class="card-grid">${cards}</div>
     ${relatedHtml}`,
    clusterHead ? { headExtra: clusterHead } : undefined
  );
}

function renderGuidesIndex(origin: string): string {
  const canonical = `${origin}/guides`;
  const cards = GUIDES.map((g) => {
    const count = Array.isArray(g.recommendedGameSlugs) ? g.recommendedGameSlugs.length : 0;
    return `<a class="card" href="/guides/${encodeURIComponent(g.slug)}">
      <div class="card-title">${escapeHtml(g.title)}</div>
      <div class="card-meta">${escapeHtml(g.metaDescription)}</div>
      <div class="card-meta" style="margin-top:auto;font-weight:700;">${count} recommended games &rarr;</div>
    </a>`;
  }).join("\n");

  const jsonLd = [
    { "@context": "https://schema.org", "@type": "CollectionPage", name: "CouchLobby Party Hosting Guides", url: canonical },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      itemListElement: GUIDES.map((g, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: g.title,
        url: `${origin}/guides/${g.slug}`,
      })),
    },
  ];

  return pageLayout(
    "Party Game Hosting Guides — CouchLobby",
    "15 free party game hosting guides covering browser game nights, video calls, classrooms, and family gatherings.",
    canonical,
    `${origin}/og/home.svg`,
    jsonLd,
    `<div class="kicker">PLAYBOOKS</div><h1>Party Hosting Guides</h1><p class="lead">Fast, family-safe lineups built around 100 free browser party games.</p><div class="game-chips"><a class="chip" href="${wheelPath}">Try the 90-second Icebreaker Wheel &rarr;</a><a class="chip" href="${tieBreakerPath}">60-Second Adult Tie-Breaker Games &rarr;</a><a class="chip" href="${bracketPath}">Tournament Bracket Generator &rarr;</a></div><div class="card-grid">${cards}</div>`
  );
}

function renderGuideDetail(origin: string, guide: GuideEntry): string {
  const canonical = `${origin}/guides/${guide.slug}`;
  const gameChips = (guide.recommendedGameSlugs ?? []).map((slug) => {
    const def = resolveGame(slug);
    const label = def ? def.name : slug.replace(/-/g, " ");
    return `<a class="chip" href="/${encodeURIComponent(slug)}">${escapeHtml(label)} &rarr;</a>`;
  }).join("\n");
  const sectionsHtml = (guide.sections ?? []).map((s) => `<section><h2>${escapeHtml(s.heading)}</h2><p>${renderSectionBody(s.body)}</p></section>`).join("\n");
  const firstSlug = guide.recommendedGameSlugs?.[0] ?? "";
  const launchHref = firstSlug ? `/${encodeURIComponent(firstSlug)}` : "/";

  const jsonLd = [
    { "@context": "https://schema.org", "@type": "Article", headline: guide.title, description: guide.metaDescription, mainEntityOfPage: canonical, publisher: { "@type": "Organization", name: "CouchLobby", url: origin } },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "CouchLobby", item: `${origin}/` },
        { "@type": "ListItem", position: 2, name: "Guides", item: `${origin}/guides` },
        { "@type": "ListItem", position: 3, name: guide.title, item: canonical },
      ],
    },
  ];

  const ctxLinks = GUIDE_CONTEXT_LINKS[guide.slug];
  const relatedHtml = ctxLinks ? renderContextualChips(ctxLinks.collections, ctxLinks.guides) : "";

  return pageLayout(
    `${guide.title} | CouchLobby`,
    guide.metaDescription,
    canonical,
    `${origin}/og/home.svg`,
    jsonLd,
    `<div class="crumb"><a href="/">CouchLobby</a> &rsaquo; <a href="/guides">Guides</a> &rsaquo; ${escapeHtml(guide.title)}</div>
     <h1>${escapeHtml(guide.title)}</h1>
     <p class="lead">${escapeHtml(guide.intro)}</p>
     ${gameChips ? `<div class="game-chips">${gameChips}</div>` : ""}
     ${sectionsHtml}
     ${relatedHtml}
     <div class="cta-box"><div><strong>Host this lineup in 10 seconds</strong><div class="card-meta">Zero downloads, no accounts, live room sync across phones and TV screens.</div></div><a class="cta" href="${launchHref}">Play in CouchLobby &rarr;</a></div>`
  );
}

function renderJackboxComparison(origin: string): string {
  const canonical = `${origin}/vs-jackbox/`;
  const headline = "CouchLobby vs Jackbox: Who’s hosting game night?";
  const description = "Compare browser hosting with a Jackbox Party Pack, from guest phones and Zoom or Teams setup to free rooms and the optional $4.99 Weekend Party Pass.";
  const faq = [
    ["Does everyone have to buy Jackbox?", "No. In the standard Party Pack setup, one host owns and runs the game. Guests generally use a browser at jackbox.tv and need to see the main screen."],
    ["Can I host without installing a game?", "Yes, with CouchLobby. Open a room in your browser and share the four-character code privately. For a standard Jackbox Party Pack, the host installs the game on a supported device."],
    ["Which would you pick for a Zoom or Teams call?", "For a quick icebreaker on work laptops, try a CouchLobby room first. If your team has a favorite Jackbox title, test screen sharing with game audio before the call. Neither setup requires a meeting integration."],
    ["Do I need a pass for a group of eight?", "No. Free CouchLobby rooms support up to 16 active players. Check the individual game too: Word Mole, for example, is for 3–12 players. Jackbox player and audience limits vary by title."],
    ["When does the Weekend Party Pass start?", "The optional $4.99 pass lasts 72 hours from payment and does not renew. Start a new room in the purchasing browser for up to 32 active players. The pass does not change individual game limits."],
    ["Can I play Jackbox titles on CouchLobby?", "No. CouchLobby has its own original games. If you want a specific Jackbox game, check which Party Pack includes it and whether it runs on your host device."],
  ];
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "Article", headline, description, mainEntityOfPage: canonical,
      author: { "@type": "Organization", name: "CouchLobby", url: `${origin}/` } },
    { "@context": "https://schema.org", "@type": "FAQPage", url: canonical, mainEntity: faq.map(([name, text]) => ({
      "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text },
    })) },
  ];
  const actions = `<form class="host-actions" action="/vs-jackbox/" method="post">
    <button class="cta" type="submit">Start a free room &rarr;</button>
    <a class="cta cta-ghost" href="/pricing">See host pricing</a>
  </form>`;
  const jbCluster = clusterForPath("/vs-jackbox/")!;
  const jbHeadExtra = `${clusterHreflangTags(jbCluster, false, siteOrigin)}\n${ogLocaleMeta("en_US", ["es_419", "pt_BR"])}`;
  return pageLayout("CouchLobby vs Jackbox: Setup, Cost & Remote Play", description, canonical, `${origin}/og/home.svg`, jsonLd, `
    <main class="compare"><article>
      <div class="host-choice">
        <div>
          <div class="kicker">A host’s guide by CouchLobby</div>
          <h1>${escapeHtml(headline)}</h1>
          <p class="lead">On a borrowed laptop? Start CouchLobby in a browser. If someone already owns the Jackbox game everyone came to play, put it on the big screen and use that pack.</p>
          ${actions}
        </div>
        <aside class="pass-stub" aria-label="Optional host upgrade">
          <strong>Weekend Party Pass</strong>
          <div class="price">$4.99 <small> / 72 hours</small></div>
          <p>Optional, paid once. Host-only, no renewal.</p>
          <div>Push custom/AI inside-joke decks live to phones, open the Host Control Deck, and host up to 32 active players (16 stay free).</div>
        </aside>
      </div>
      ${renderEnglishClusterLanguageStrip(jbCluster)}
      <table>
        <caption>What changes for the host?</caption>
        <thead><tr><th scope="col">CouchLobby</th><th scope="col">Jackbox Party Packs</th></tr></thead>
        <tbody><tr><th colspan="2" scope="rowgroup">Before the first round</th></tr>
          <tr><td>Host and guests open browsers. No game download. Guests enter the room code.</td><td>One host typically buys and installs a pack. Guests usually join at jackbox.tv on phones and watch the shared screen.</td></tr></tbody>
        <tbody><tr><th colspan="2" scope="rowgroup">What you pay for</th></tr>
          <tr><td>100 original games are free (up to 16 players). Optional $4.99 pass (72h) adds live custom/AI deck push, Host Control Deck, PG lock, and 17–32 player rooms on supported games.</td><td>Buy a pack once and replay the included titles (typically 5 games per pack). Other generations are sold separately or in bundles. Prices vary by store and platform.</td></tr></tbody>
        <tbody><tr><th colspan="2" scope="rowgroup">On Zoom or Microsoft Teams</th></tr>
          <tr><td>Keep the call open for conversation. Share the public host view if needed, never a private clue.</td><td>Share the main game window and audio. Guests need to follow the presentation while using their browser controllers.</td></tr></tbody>
      </table>
      <p class="card-meta">For pack setup, see <a href="https://www.jackboxgames.com/how-to-play">Jackbox’s official instructions</a>. Check the chosen title for device and player limits.</p>

      <section class="sk-cross-strip" aria-labelledby="jbSkribblStrip">
        <div class="sk-cross-head">
          <div>
            <div class="kicker">Also comparing free browser drawing sites?</div>
            <h2 id="jbSkribblStrip">Where Skribbl.io fits alongside Jackbox &amp; CouchLobby</h2>
          </div>
          <a class="sk-cross-link" href="${vsSkribblPath}">Full CouchLobby vs Skribbl.io guide &rarr;</a>
        </div>
        <div class="sk-cross-grid">
          <div class="sk-cross-item">
            <strong>Price &amp; ads</strong>
            <p>Jackbox charges ~$24.99–$34.99 per 5-game pack; Skribbl.io is free with display ads; CouchLobby keeps 100 games &amp; 16-player rooms free with an optional $4.99 one-time 72h Weekend Pass (ad-free TV stage).</p>
          </div>
          <div class="sk-cross-item">
            <strong>Whole-night variety</strong>
            <p>Skribbl.io runs one guess-the-drawing loop; Jackbox packs bundle 5 set titles; CouchLobby lets your crew jump from drawing to word bluffing, trivia, and courtroom roasts in one browser.</p>
          </div>
          <div class="sk-cross-item">
            <strong>Inside jokes &amp; host tools</strong>
            <p>Skribbl.io uses a manual comma-separated word list; CouchLobby deals a 15-card custom inside-joke pack free on one screen—or pushes it live to every phone with the Host Control Deck.</p>
          </div>
        </div>
      </section>

      <section class="studio-anchor-card" aria-labelledby="jbStudioAnchor">
        <div class="studio-anchor-copy">
          <div class="kicker">Zero-prep custom icebreaker</div>
          <h2 id="jbStudioAnchor">Build a 15-card custom inside-joke pack in 10 seconds</h2>
          <p>Type up to five PG inside jokes in the AI Custom Party Pack Studio to preview Trivia, Split Dilemma, and Hot-Take Court free on one screen—or push the deck live to every phone with Weekend Pass ($4.99 once / 72h).</p>
        </div>
        <a class="cta cta-gold-inline" href="/#clAiPartyPackStudio">Build Custom AI Pack &rarr;</a>
      </section>

      <h2>Eight people, ten minutes, one practice round</h2>
      <p>Try <a href="/word-mole/rules">Word Mole</a>. Send the room code in the meeting chat, then ask everyone to read their clue in private. Take turns giving a hint without saying the word. Vote on who was bluffing. If screen sharing is restricted, test one guest’s setup before inviting the rest.</p>
      <p>Prefer a vote to a bluff? Browse <a href="/collections/zoom-office-icebreakers">short games for video calls</a>.</p>
      <h2>Questions hosts ask</h2>
      ${faq.map(([q, a]) => `<details><summary>${escapeHtml(q)}</summary><p>${escapeHtml(a)}</p></details>`).join("\n")}
      <h2>Start with the free room</h2>
      <p>Choose a game that fits your headcount. You only need a pass if you want the extra hosting features. Planning a free browser drawing night instead? See <a href="${vsGarticPhonePath}">CouchLobby vs Gartic Phone</a> or <a href="${vsSkribblPath}">CouchLobby vs Skribbl.io</a>.</p>
      ${actions}
      <p class="card-meta disclosure">CouchLobby publishes this independent comparison. Jackbox and The Jackbox Party Pack are trademarks of Jackbox Games, Inc., used here only to identify the products being compared (nominative fair use). Skribbl.io and other marks belong to their respective owners. CouchLobby is not affiliated with, sponsored by or endorsed by Jackbox Games or skribbl.io.</p>
    </article></main>`, { stylesheet: "/css/compare.css?v=3", headExtra: jbHeadExtra });
}

function renderTrustPage(origin: string, kind: "about" | "pricing" | "privacy" | "terms"): string {
  const og = `${origin}/og/home.svg`;
  if (kind === "about") {
    return pageLayout(
      "About CouchLobby — Zero-Download Grand Game Salon",
      "Learn how CouchLobby delivers 100 original, family-safe browser party games and 8 daily brain puzzles with zero downloads and no forced signup.",
      `${origin}/about`,
      og,
      [{ "@context": "https://schema.org", "@type": "AboutPage", name: "About CouchLobby", url: `${origin}/about` }],
      `<div class="kicker">OUR SALON</div><h1>About CouchLobby</h1>
       <p class="lead">CouchLobby is a zero-download browser parlor hosting 100 original party games, 8 daily brain puzzles, and live multi-device room sync.</p>
       <h2>Built for Real Tables &amp; Real Calls</h2>
       <p>Great group nights stall when guests have to install apps, verify emails, or sit through ten-minute rule lectures. With CouchLobby, one host shares a 4-letter room code and every phone becomes a private controller—while the living-room TV stays pure spectacle.</p>
       <h2>Family-Safe &amp; Privacy-First</h2>
       <p>All default word decks, prompts, and Barnaby the Brass Owl host quips are PG family-safe for living rooms, offices, and classrooms. Core games run cleanly without mandatory accounts or external tracking CDNs.</p>
       <div class="cta-box"><div><strong>Start playing in ten seconds</strong><div class="card-meta">No download, no signup, up to 16 players free.</div></div><a class="cta" href="/">Open Lobby &rarr;</a></div>`
    );
  }
  if (kind === "pricing") {
    return pageLayout(
      "Host Pass Pricing — CouchLobby",
      "Free Forever for 100 games and 16-player rooms. Optional $4.99 one-time 72h Weekend Host Pass unlocks live custom/AI deck push, Host Control Deck, PG lock, and 17–32 player rooms.",
      `${origin}/pricing`,
      og,
      [{ "@context": "https://schema.org", "@type": "WebPage", name: "CouchLobby Host Pass Pricing", url: `${origin}/pricing` }],
      `<link rel="stylesheet" href="/css/fonts.css?v=15">
       <link rel="stylesheet" href="/css/weekend-pass.css?v=4">
       <main class="pass-pricing">
       <p class="lead">All 100 games, 8 daily puzzles, and rooms for up to 16 active players (including the host) stay free forever.</p>
       <div class="card-grid">
         <section class="card card-popular" id="weekend-pass" aria-labelledby="weekend-title">
           <div>
             <h1 id="weekend-title">Weekend Party Pass</h1>
             <p class="price">$4.99 <span>/ 72 hours</span></p>
             <p>Upgrade your host screen — for 6-friend game nights or 17–32 active players (including the host) in a new live room.</p>
             <ul>
               <li>Push custom &amp; AI inside-joke decks live to every phone</li>
               <li>Host Control Deck: 3-Act queue, timer boost, teams &amp; PG lock</li>
               <li>Up to 32 active players in a new room (including the host)</li>
               <li>Ad-free lobby, TV stage &amp; custom Gazette host crest</li>
             </ul>
           </div>
           <div class="pass-stub">
             <strong>One-Time Payment · No Auto-Renewal · Instant Room Unlock</strong>
             <p class="card-meta">Sign in with Google, pay via Waffo, and use the same browser after checkout. Only the host pays.</p>
             <a class="cta" href="/?pass=weekend">Open Weekend Party Pass — $4.99</a>
             <p class="card-meta">Applies to new rooms opened after confirmation (up to 32 active players including the host; rooms up to 16 stay free).</p>
           </div>
         </section>
       </div>
       <details class="planned-footnote">
         <summary>Future annual plans (not for sale yet): Pro Host ($29/yr) &amp; Team &amp; School ($49/yr)</summary>
         <div class="planned-footnote-body">
           <p><strong>PLANNED · Pro Host ($29/yr):</strong> Proposed annual plan — up to 50 active players, unlimited inside-joke decks, Grand Night Gazette themes, priority room relay.</p>
           <p><strong>PLANNED FOR ORGANIZATIONS · Team &amp; School ($49/yr):</strong> Proposed annual team license — up to 64 players / room, classroom-safe lock toggle, printable tabletop kits, multi-host seat sharing.</p>
         </div>
       </details>
       </main>
       <section class="pricing-extended" aria-label="Free Forever vs Weekend Host Pass and four-way competitor comparison">
         <div class="tier-compare-grid">
           <article class="tier-panel tier-panel-free">
             <div class="tier-kicker">Always $0 · No card needed</div>
             <h2>Free Forever</h2>
             <p class="tier-sub">100 games · 8 daily puzzles · up to 16 active players</p>
             <ul class="tier-list">
               <li>All 100 original browser party games &amp; 8 daily puzzles</li>
               <li>Live multi-device rooms up to 16 active players (including host)</li>
               <li>Free 15-card AI Party Pack preview &amp; printable host pack</li>
               <li>Local Deck Studio, Eyes-Up Bell, zero downloads &amp; zero guest accounts</li>
             </ul>
             <div class="tier-actions">
               <a class="tier-free-cta" href="/" data-pricing-free-cta="1">Keep hosting up to 16 players free &rarr;</a>
               <a class="tier-preview-link" href="/#clAiPartyPackStudio">Try a free 15-card custom pack preview first</a>
             </div>
           </article>
           <article class="tier-panel tier-panel-pass">
             <div class="tier-kicker">Optional Host Upgrade · $4.99 once / 72h</div>
             <h2>Weekend Host Pass · 4 Host Superpowers</h2>
             <p class="tier-sub">Only the host pays · No subscription or auto-renewal</p>
             <ul class="tier-list">
               <li><strong>1. Push Custom &amp; AI Jokes to Phones:</strong> Inject your 15-card AI inside-joke pack or Deck Studio prompts live to every connected phone.</li>
               <li><strong>2. Host Control Deck:</strong> 3-Act Night Queue (keep 1 room code), Eyes-Up Bell + +30s/pause/skip timer, 2–4 team shuffler, and Office-Safe PG Lock.</li>
               <li><strong>3. 17–32 Crowd Capacity:</strong> Open new live rooms for 17–32 active players (including host) on supported games.</li>
               <li><strong>4. Ad-Free TV Stage &amp; Gazette Crest:</strong> Clean living-room TV or Zoom share with your custom host seal.</li>
             </ul>
             <ul class="tier-trust-notes">
               <li><strong>Delivery:</strong> Unlocks in the purchasing browser for 72 hours after payment confirms; applies to new Weekend rooms.</li>
               <li><strong>Pricing &amp; Privacy:</strong> One payment of $4.99 USD before tax (no renewal). Use playful non-PII inside jokes; guests join via 4-character code with zero signup.</li>
             </ul>
           </article>
         </div>

         <div class="pricing-comp-block">
           <div class="tier-kicker">Honest 4-way host comparison</div>
           <h2>CouchLobby vs. Jackbox vs. Skribbl.io vs. Gartic Phone</h2>
           <p class="pricing-comp-lead">Compare public pricing, setup friction, active player limits, and custom inside-joke hosting across the four main browser &amp; living-room party picks.</p>
           <div class="pricing-comp-table-wrap">
             <table class="pricing-comp-table">
               <thead>
                 <tr>
                   <th scope="col">Platform</th>
                   <th scope="col">Price &amp; setup</th>
                   <th scope="col">Game variety</th>
                   <th scope="col">Active players</th>
                   <th scope="col">Custom jokes &amp; host deck</th>
                 </tr>
               </thead>
               <tbody>
                 <tr class="is-couchlobby">
                   <th scope="row">CouchLobby</th>
                   <td data-label="Price &amp; setup">100 games $0; optional $4.99 once (72h). Zero download.</td>
                   <td data-label="Game variety">100 multi-genre games + 8 daily puzzles</td>
                   <td data-label="Active players">Up to 16 free; up to 32 with pass (supported games)</td>
                   <td data-label="Custom jokes &amp; host deck">Live custom/AI 15-card phone push + Host Control Deck &amp; PG lock</td>
                 </tr>
                 <tr>
                   <th scope="row"><a href="/vs-jackbox/">Jackbox Party Packs</a></th>
                   <td data-label="Price &amp; setup">~$24.99–$34.99/pack; host installs on PC/console</td>
                   <td data-label="Game variety">5 games per pack (more packs sold separately)</td>
                   <td data-label="Active players">Typically 3–8 active (+ audience on select titles)</td>
                   <td data-label="Custom jokes &amp; host deck">Manual web custom episodes on select titles; built-in pause/family mode</td>
                 </tr>
                 <tr>
                   <th scope="row"><a href="${vsSkribblPath}">Skribbl.io</a></th>
                   <td data-label="Price &amp; setup">$0 browser play (display ads)</td>
                   <td data-label="Game variety">Single guess-the-drawing game</td>
                   <td data-label="Active players">Private rooms up to ~12–16</td>
                   <td data-label="Custom jokes &amp; host deck">Manual comma-separated custom word list only</td>
                 </tr>
                 <tr>
                   <th scope="row"><a href="${vsGarticPhonePath}">Gartic Phone</a></th>
                   <td data-label="Price &amp; setup">$0 browser play (ad-supported)</td>
                   <td data-label="Game variety">Telephone drawing-chain modes only</td>
                   <td data-label="Active players">4–50 (long drawing turns at high counts)</td>
                   <td data-label="Custom jokes &amp; host deck">Opening sentence prompts; no multi-game host control deck</td>
                 </tr>
               </tbody>
             </table>
           </div>
           <p class="pricing-trademark-note">Independent comparison published by CouchLobby using publicly available product facts. Jackbox (Jackbox Games, Inc.), Skribbl.io, and Gartic Phone (Onrizon) are trademarks of their respective owners (nominative fair use). CouchLobby is not affiliated with or endorsed by them.</p>
         </div>
       </section>
       <p class="pricing-footer-note">Deciding whether to buy a game pack? <a class="cl-inline-link" href="/vs-jackbox/">Compare CouchLobby and Jackbox</a> · <a class="cl-inline-link" href="${vsGarticPhonePath}">Compare CouchLobby and Gartic Phone</a> · <a class="cl-inline-link" href="${vsSkribblPath}">Compare CouchLobby and Skribbl.io</a> · <a class="cl-inline-link" href="/terms#refunds">Refund policy</a>.</p>
       <script src="/js/weekend-funnel.js?v=2"></script>`
    );
  }
  if (kind === "privacy") {
    return pageLayout(
      "Privacy Policy — CouchLobby",
      "CouchLobby is local-first and privacy-respecting: no forced signup, ephemeral room relays, and transparent browser storage.",
      `${origin}/privacy`,
      og,
      [{ "@context": "https://schema.org", "@type": "WebPage", name: "Privacy Policy", url: `${origin}/privacy` }],
      `<div class="kicker">PRIVACY</div><h1>Privacy Policy</h1>
       <p class="lead">We believe game night should never harvest personal contact lists or require an account just to play.</p>
       <h2>What Stays on Your Device</h2>
       <p>Your display name, avatar, custom decks, daily streaks, and Party Passport live directly in your browser's local storage. You can export or clear them anytime.</p>
       <h2>Ephemeral Live Rooms</h2>
       <p>When you open a 4-letter live room, temporary game state and reconnect tokens are held only to keep devices synchronized and automatically expire after four hours of inactivity.</p>
       <h2>Host Pass</h2><p>A local preview does not collect payment information. Waffo processes payments and a secure cookie links the purchasing browser to the order. We store order references and payment status for delivery and refunds.</p>
       <h2>Optional pass analytics</h2>
       <p>If you allow analytics, we count views and clicks on the Weekend Party Pass card and purchase panel. These counts exclude names, room codes and order details. You can change your choice in Analytics settings. We respect Global Privacy Control and Do Not Track.</p>
       <h2>Third-Party Trackers</h2>
       <p>CouchLobby ships zero external font CDNs and zero mandatory third-party trackers. Optional ad slots remain collapsed at 0px unless explicitly enabled by an operator.</p>`
    );
  }
  return pageLayout(
    "Terms of Use — CouchLobby",
    "Simple, family-safe terms for playing CouchLobby browser party games and hosting live rooms.",
    `${origin}/terms`,
    og,
    [{ "@context": "https://schema.org", "@type": "WebPage", name: "Terms of Use", url: `${origin}/terms` }],
    `<div class="kicker">TERMS</div><h1>Terms of Use</h1>
     <p class="lead">Welcome to CouchLobby. By playing or hosting a room, you agree to keep game nights welcoming, respectful, and family-safe.</p>
     <h2>Fees and billing cycles</h2>
     <p>All games are free. The optional Weekend Party Pass costs USD 4.99 once for 72 hours. Pro Host (USD 29 per year) and Team &amp; School (USD 49 per year) are proposals only.</p>
     <h2>Automatic renewal and cancellation</h2>
     <p>No plan currently bills or renews automatically. The Weekend Party Pass expires automatically after 72 hours without renewal. Close checkout before confirming payment to cancel. There are no active subscriptions to cancel. For a billing question or refund request, contact hello@couchlobby.com.</p>
     <h2 id="refunds">Weekend Party Pass and refunds</h2>
     <p>The $4.99 one-time pass lasts 72 hours from payment in the purchasing browser. Start a new room after purchase. Clearing cookies may remove access. Email <a href="mailto:hello@couchlobby.com">hello@couchlobby.com</a> with your order reference and issue, preferably during the pass period so we can restore access. Report duplicates and delivery failures even after expiry. We verify delivery and billing, reply by email and issue approved refunds via Waffo to the original method. Refunds end pass access. Mandatory consumer rights are unaffected.</p>
     <h2>Service limits</h2><p>Live rooms depend on network availability and may disconnect. Save results before leaving. We may remove disruptive content, close abusive rooms or suspend access for violations. Contact support to appeal. These limitations apply only where permitted by law.</p>
     <h2>Acceptable Use</h2>
     <p>Do not use custom decks, room names, or player display names to harass others, share unlawful content, or disrupt live room services. Hosts may remove disruptive guests at any time.</p>
     <h2>Original Content</h2>
     <p>CouchLobby games, visuals, Barnaby the Brass Owl artwork, and original word decks are provided as-is for personal, classroom, and workplace entertainment.</p>`
  );
}

const DEFAULT_SITE_VERSION_ID = "ver_cl_b2";

function htmlSiteVersionId(env: WorkerEnv): string {
  return resolveSiteVersionId(env) ?? DEFAULT_SITE_VERSION_ID;
}

function stampSiteVersion(html: string, versionId: string): string {
  return html.replace(/<html\b([^>]*)>/i, (match, attrs: string) =>
    /\bdata-shipsite-version-id=/i.test(attrs)
      ? match
      : `<html${attrs} data-shipsite-version-id="${escapeHtml(versionId)}">`
  );
}

async function withSiteVersion(response: Response, env: WorkerEnv, isHead: boolean): Promise<Response> {
  if (isHead || response.status !== 200) return response;
  if (!/^text\/html(?:;|$)/i.test(response.headers.get("content-type") || "")) return response;
  const html = await response.text();
  if (!html) return new Response(html, { status: response.status, statusText: response.statusText, headers: response.headers });
  const headers = new Headers(response.headers);
  headers.delete("content-length");
  return new Response(stampSiteVersion(html, htmlSiteVersionId(env)), {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function methodologyResponse(origin: string, head: boolean, env: WorkerEnv): Response {
  const url = origin + METHODOLOGY_PATH;
  const publisher = { "@type": "Organization", "@id": `${origin}/#publisher`, name: "CouchLobby", url: `${origin}/`, email: "hello@couchlobby.com" };
  const schema = {
    "@context": "https://schema.org", "@type": "AboutPage", "@id": `${url}#page`,
    url, name: methodology.title, description: methodology.description, inLanguage: "en",
    isPartOf: { "@type": "WebSite", "@id": `${origin}/#website`, name: "CouchLobby", url: `${origin}/` },
    publisher, about: { "@id": publisher["@id"] },
  };
  const html = stampSiteVersion(
    pageLayout(methodology.title, methodology.description, url, `${origin}/og/home.svg`, [schema], methodology.body, { staticOnly: true }),
    htmlSiteVersionId(env)
  );
  const response = htmlResponse(html, 200, "public, max-age=300, no-transform");
  response.headers.set("content-security-policy", "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
  response.headers.set("x-content-type-options", "nosniff");
  response.headers.set("strict-transport-security", "max-age=86400");
  response.headers.set("referrer-policy", "no-referrer");
  return head ? new Response(null, { headers: response.headers }) : response;
}

function renderRobots(origin: string): string {
  return [
    // Keep search agents in the same group so private-path rules still apply.
    "User-agent: *",
    "User-agent: OAI-SearchBot",
    "User-agent: ChatGPT-User",
    "User-agent: PerplexityBot",
    "User-agent: Perplexity-User",
    "User-agent: Claude-SearchBot",
    "User-agent: Claude-User",
    "Allow: /",
    "Disallow: /api/",
    "Disallow: /room/",
    "Disallow: /join/",
    ...["room", "play", "tab", "solo", "pass", "host", "join", "tv"].flatMap(key => [
      `Disallow: /*?${key}=`, `Disallow: /*?*&${key}=`,
    ]),
    "",
    `Sitemap: ${origin}/sitemap.xml`,
    "",
  ].join("\n");
}

function renderSitemap(origin: string): string {
  // Only publish dates verified against real repository changes. Never emit dynamic read-time timestamps.
  const urls: Array<{ loc: string; priority: string; freq: string; lastmod: string }> = [
    ...homes.map(({ path }) => ({
      loc: origin + path,
      priority: "1.0",
      freq: "weekly",
      lastmod: path === "/" || path === "/es/" || path === "/pt/" ? "2027-01-02" : "2026-12-30",
    })),
    ...WAVE1B_SUBPAGES.map(({ path }) => ({ loc: origin + path, priority: "0.8", freq: "monthly", lastmod: "2027-01-02" })),
    { loc: `${origin}/collections`, priority: "0.9", freq: "weekly", lastmod: "2027-01-01" },
    { loc: `${origin}/guides`, priority: "0.8", freq: "weekly", lastmod: "2027-01-02" },
    ...partyGuides.map(({ path }) => ({ loc: origin + path, priority: '0.8', freq: 'monthly', lastmod: "2027-01-02" })),
    { loc: origin + wheelPath, priority: "0.8", freq: "monthly", lastmod: "2027-01-02" },
    { loc: origin + bracketPath, priority: "0.8", freq: "monthly", lastmod: "2027-01-02" },
    { loc: origin + roomPlannerPath, priority: "0.8", freq: "monthly", lastmod: "2027-01-01" },
    { loc: origin + tieBreakerPath, priority: "0.8", freq: "monthly", lastmod: "2027-01-02" },
    { loc: `${origin}/about`, priority: "0.5", freq: "monthly", lastmod: "2026-12-30" },
    { loc: `${origin}/help/`, priority: "0.7", freq: "monthly", lastmod: "2026-12-30" },
    { loc: `${origin}/for-remote-teams/`, priority: "0.7", freq: "monthly", lastmod: "2027-01-02" },
    { loc: origin + METHODOLOGY_PATH, priority: "0.5", freq: "monthly", lastmod: "2026-12-30" },
    { loc: origin + ICEBREAKER_PATH, priority: "0.6", freq: "daily", lastmod: "2026-12-30" },
    { loc: `${origin}/pricing`, priority: "0.6", freq: "monthly", lastmod: "2027-01-01" },
    { loc: `${origin}/vs-jackbox/`, priority: "0.7", freq: "monthly", lastmod: "2027-01-01" },
    { loc: `${origin}${vsGarticPhonePath}`, priority: "0.7", freq: "monthly", lastmod: "2027-01-01" },
    { loc: `${origin}${vsSkribblPath}`, priority: "0.7", freq: "monthly", lastmod: "2027-01-02" },
    { loc: `${origin}/privacy`, priority: "0.3", freq: "yearly", lastmod: "2026-12-30" },
    { loc: `${origin}/terms`, priority: "0.3", freq: "yearly", lastmod: "2026-12-30" },
  ];
  for (const c of COLLECTIONS) {
    urls.push({ loc: `${origin}/collections/${encodeURIComponent(c.slug)}`, priority: "0.8", freq: "weekly", lastmod: "2027-01-02" });
  }
  for (const g of GUIDES) {
    urls.push({ loc: `${origin}/guides/${encodeURIComponent(g.slug)}`, priority: "0.7", freq: "monthly", lastmod: "2027-01-02" });
  }
  const updatedRules = new Set(["daily-mini", "bracket-board", "music-bingo-host"]);
  for (const game of GAMES_REGISTRY) {
    urls.push({ loc: `${origin}/${encodeURIComponent(game.slug)}`, priority: game.batch === "P0" ? "0.9" : "0.7", freq: "weekly", lastmod: "2027-01-02" });
    urls.push({ loc: `${origin}/${encodeURIComponent(game.slug)}/rules`, priority: "0.6", freq: "monthly", lastmod: updatedRules.has(game.slug) ? "2027-01-02" : "2026-12-29" });
  }
  const items = urls.map(({ loc, freq, priority, lastmod }) => {
    const path = new URL(loc).pathname;
    const cluster = clusterForPath(path);
    const links = homes.some(home => home.path === path)
      ? `\n${homeAlternates(true, origin)}`
      : cluster
        ? `\n${clusterHreflangTags(cluster, true, origin)}`
        : '';
    return `  <url>\n    <loc>${escapeHtml(loc)}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${freq}</changefreq>\n    <priority>${priority}</priority>${links}\n  </url>`;
  }).join('\n');
  return `<?xml version="1.0" encoding="utf-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${items}\n</urlset>\n`;
}

function jsonResponse(data: unknown, status = 200): Response {
  const headers: Record<string, string> = {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-couchlobby-version": "15.0.0",
  };
  if (status === 404) headers["x-robots-tag"] = "noindex";
  return new Response(JSON.stringify(data), { status, headers });
}

function htmlResponse(html: string, status = 200, cache = "public, max-age=300", assetHeaders?: Headers): Response {
  const headers = new Headers(assetHeaders);
  // The injected document is no longer byte-identical to the original asset.
  for (const key of ["content-length", "content-encoding", "etag", "last-modified", "content-md5", "digest"]) {
    headers.delete(key);
  }
  headers.set("content-type", "text/html; charset=utf-8");
  headers.set("cache-control", cache);
  headers.set("x-couchlobby-version", "15.0.0");
  return new Response(html, { status, headers });
}

function notFound(request: Request): Response {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
    <title>Page not found | CouchLobby</title>
    <style>
      :root{color-scheme:light dark;--bg:#F4EFE6;--card:#FFFDF9;--ink:#18131F;--muted:#564D5E;--line:rgba(24,19,31,.12);--gold:#B8862B;--red:#9E2119;--red-hi:#C73424}
      @media(prefers-color-scheme:dark){:root{--bg:#0D0914;--card:#1A1228;--ink:#F9F3EA;--muted:#C0B4CB;--line:rgba(249,243,234,.14);--gold:#F4C35C;--red:#A62320;--red-hi:#CF3B2A}}
      *{box-sizing:border-box}
      body{margin:0;min-height:100svh;display:grid;place-items:center;padding:24px;background:var(--bg);background-image:radial-gradient(ellipse 74% 46% at 50% 0%,rgba(244,195,92,.14) 0%,transparent 72%);color:var(--ink);font:1rem/1.55 system-ui,-apple-system,"Segoe UI",sans-serif}
      main{width:min(520px,100%);background:var(--card);border:1.5px solid rgba(184,134,43,.46);border-radius:24px;overflow:hidden;box-shadow:0 26px 56px -22px rgba(24,19,31,.28)}
      .top{display:flex;align-items:center;justify-content:space-between;padding:16px 24px;background:linear-gradient(155deg,#165D45 0%,#0D392B 100%);color:#FFF9EE;border-bottom:1.5px solid rgba(244,195,92,.36);font-family:Georgia,"Iowan Old Style",serif;font-weight:700;font-size:1.15rem}
      .top span{color:#F6CC6A;font:700 .82rem system-ui,sans-serif;letter-spacing:.08em}
      .body{padding:28px 26px 30px}
      h1{margin:0 0 10px;font:700 clamp(1.7rem,4vw,2.15rem)/1.15 Georgia,"Iowan Old Style",serif;letter-spacing:-.02em}
      p{margin:0 0 22px;color:var(--muted)}
      nav{display:flex;flex-wrap:wrap;align-items:center;gap:10px 18px}
      a{color:inherit;font-weight:650;text-underline-offset:3px}
      a:first-child{display:inline-flex;align-items:center;min-height:46px;padding:0 20px;border-radius:13px;background:linear-gradient(180deg,var(--red-hi) 0%,var(--red) 100%);color:#FFFDF8;text-decoration:none;border:1px solid rgba(255,226,204,.28);box-shadow:inset 0 1px 0 rgba(255,232,212,.32),0 10px 22px -10px rgba(154,30,33,.52)}
      a:first-child:hover{filter:brightness(1.06)}
      a:not(:first-child):hover{color:var(--gold)}
      :focus-visible{outline:3px solid var(--gold);outline-offset:3px}
    </style></head>
    <body><main><div class="top">&#10022; CouchLobby<span>404</span></div><div class="body"><h1>Page not found</h1><p>This link doesn't lead to a game or guide.</p>
    <nav><a href="/">Open the lobby</a><a href="/collections">Collections</a><a href="/guides">Guides</a></nav>
    </div></main></body></html>`;
  return new Response(request.method === "HEAD" ? null : html, {
    status: 404, statusText: "Not Found",
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" },
  });
}

const PLAUSIBLE_ORIGIN = "https://plausible.shipsolo.io";
// Cloudflare injects either the plain beacon or a version under this path.
const CF_BEACON = "https://static.cloudflareinsights.com/beacon.min.js";
const BEACON_SCRIPTS = [CF_BEACON, CF_BEACON + "/"];

function productionCsp(policy: string | null): string {
  if (!policy) {
    // Keep inline app bootstrap, Google analytics and the live room WebSocket working.
    return [
      `script-src 'self' https://www.clarity.ms https://scripts.clarity.ms 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com ${PLAUSIBLE_ORIGIN} ${BEACON_SCRIPTS.join(" ")}`,
      `connect-src 'self' https://*.clarity.ms wss://couchlobby.com https://www.googletagmanager.com https://www.google-analytics.com https://region1.google-analytics.com https://analytics.google.com ${PLAUSIBLE_ORIGIN}`,
    ].join("; ");
  }
  // Multiple enforced policies intersect. Extend each independently, inheriting
  // default-src where necessary, without changing unrelated directives.
  return policy.split(",").map(part => {
    const directives = part.split(";").map(item => item.trim()).filter(Boolean);
    const find = (name: string) => directives.findIndex(item => item.split(/\s+/)[0].toLowerCase() === name);
    for (const name of ["script-src", "script-src-elem", "connect-src"]) {
      const index = find(name);
      if (index < 0 && name === "script-src-elem") continue;
      const source = index >= 0 ? index : find("default-src");
      if (source < 0) continue;
      const values = directives[source].split(/\s+/).slice(1).filter(value => value !== "'none'");
      if (!values.includes(PLAUSIBLE_ORIGIN)) values.push(PLAUSIBLE_ORIGIN);
      values.push(...(name === "connect-src" ? ["https://*.clarity.ms"] : ["https://www.clarity.ms", "https://scripts.clarity.ms", ...BEACON_SCRIPTS]));
      const updated = [name, ...new Set(values)].join(" ");
      if (index < 0) directives.push(updated);
      else directives[index] = updated;
    }
    return directives.join("; ");
  }).join(", ");
}

function withProductionCsp(response: Response): Response {
  if (!/^text\/html(?:;|$)/i.test(response.headers.get("content-type") || "")) return response;
  const headers = new Headers(response.headers);
  headers.set("content-security-policy", productionCsp(headers.get("content-security-policy")));
  headers.set("strict-transport-security", "max-age=86400");
  headers.set("x-content-type-options", "nosniff");
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

function isVersionedStatic(pathname: string, url: URL): boolean {
  if (pathname === "/js/data-dict.js") return true;
  if (!url.searchParams.has("v")) return false;
  return /^\/(js|css|fonts|icons|stage-art)\//i.test(pathname);
}

function normalizeRequestHost(raw: string | null): string {
  if (!raw) return "";
  return raw.trim().toLowerCase().replace(/:\d+$/, "");
}

function resolveCanonicalOrigin(url: URL, request?: Request): string {
  const urlHost = url.hostname.toLowerCase();
  const headerHost = normalizeRequestHost(request?.headers.get("host") ?? null);
  if (
    urlHost === "couchlobby.com" ||
    urlHost === "www.couchlobby.com" ||
    headerHost === "couchlobby.com" ||
    headerHost === "www.couchlobby.com"
  ) {
    return siteOrigin;
  }
  return url.origin;
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    if (new URL(request.url).pathname.startsWith('/metrics/')) return googleGateway(request);
    if (new URL(request.url).pathname.startsWith('/api/pay/')) return payment(request, env);
    const url = new URL(request.url);
    const canonicalOrigin = resolveCanonicalOrigin(url, request);
    // Standalone pages have their own CSP. Never add the lobby's analytics allowlist.
    for (const path of [ICEBREAKER_PATH, METHODOLOGY_PATH]) {
      if (url.pathname !== path && url.pathname !== path.slice(0, -1)) continue;
      if (request.method !== "GET" && request.method !== "HEAD") {
        return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
      }
      if (url.pathname !== path) return Response.redirect(canonicalOrigin + path + url.search, 308);
      return path === ICEBREAKER_PATH ? icebreakerResponse(request.method === "HEAD") : methodologyResponse(canonicalOrigin, request.method === "HEAD", env);
    }
    const pathname = url.pathname.replace(/\/+$/, "") || "/";
    if (url.pathname === "/_funnel") {
      const funnelResp = await handleFunnel(request, env);
      if (funnelResp.status === 204) trackFunnel(env, "weekend_funnel", "/_funnel", "accepted", 1);
      return funnelResp;
    }
    if (pathname === "/api/_site/events") {
      const eventResp = await handleSiteEvent(request, env, path => EVENT_PATHS.has(path));
      if (eventResp.status === 204) trackFunnel(env, "site_event", "/api/_site/events", "accepted", 1);
      return eventResp;
    }
    const served = await serveSite(request, env, url, pathname);
    const response = await withSiteVersion(served, env, request.method === "HEAD");
    if (canonicalOrigin !== siteOrigin || pathname.startsWith("/api/") || response.status === 101) {
      return response;
    }
    return withProductionCsp(response);
  },
};

async function serveSite(request: Request, env: WorkerEnv, url: URL, pathname: string): Promise<Response> {
    const requestOrigin = url.origin;
    const origin = resolveCanonicalOrigin(url, request);

    // Match the untrimmed path. Never pass locale variants or missing translations
    // to the English SPA or to an asset binding that might return index.html.
    const home = homes.find(entry => entry.path === url.pathname);
    if (home && home.lang !== 'en') {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
      }
      if (home.lang === 'es' || home.lang === 'de') {
        return htmlResponse(request.method === 'HEAD' ? '' : localizedHome(home.lang));
      }
      const landing = languages.find(entry => entry.lang === home.lang);
      if (landing && landing.lang !== 'en') {
        return htmlResponse(request.method === 'HEAD' ? '' : renderLanding(origin, landing));
      }
    }
    const landingNoSlash = languages.find(entry => entry.lang !== 'en' && url.pathname + '/' === entry.path);
    if (landingNoSlash && landingNoSlash.lang !== 'en') {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
      }
      return htmlResponse(request.method === 'HEAD' ? '' : renderLanding(origin, landingNoSlash));
    }
    const wave1bNoSlash = findWave1bPageNoSlash(url.pathname);
    if (wave1bNoSlash) {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD, POST' } });
      }
      return Response.redirect(origin + wave1bNoSlash.path + url.search, 308);
    }
    const wave1bPage = findWave1bPage(url.pathname);
    if (wave1bPage) {
      if (request.method === 'POST') {
        trackFunnel(env, "room_host_redirect", wave1bPage.path, "ok", 1, "POST");
        return new Response(null, { status: 303, headers: {
          location: `/?host=${pickNewRoomCode()}`, "cache-control": "no-store",
        } });
      }
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD, POST' } });
      }
      return htmlResponse(request.method === 'HEAD' ? '' : renderWave1bSubpage(wave1bPage));
    }
    if (url.pathname.startsWith('//') || /^\/(en|es|de|fr|ja|pt)(?:[-_][a-z]{2})?(?:\/|$)/i.test(url.pathname)) {
      return notFound(request);
    }

    if (pathname === "/api/health") {
      return jsonResponse({
        ok: true,
        service: "couchlobby",
        version: "15.0.0",
        games: GAMES_REGISTRY.length,
        guides: GUIDES.length,
        collections: COLLECTIONS.length,
        environment: env.ENVIRONMENT ?? "production",
        ts: Date.now(),
      });
    }

    if (pathname === "/api/ai-party-pack") {
      return handleAiPartyPack(request, env);
    }

    if (pathname === "/api/email-report") {
      return handleEmailReport(request, env);
    }

    if (pathname === "/api/room/create" && (request.method === "POST" || request.method === "GET")) {
      const roomCode = pickNewRoomCode();
      const wsProto = url.protocol === "https:" ? "wss:" : "ws:";
      trackFunnel(env, "room_create", "/api/room/create", "ok", 1, request.method);
      return jsonResponse({
        ok: true,
        roomCode,
        joinUrl: `${origin}/?join=${roomCode}`,
        tvUrl: `${origin}/?tv=${roomCode}`,
        audienceUrl: `${origin}/?join=${roomCode}&role=audience`,
        wsUrl: `${wsProto}//${url.host}/api/room/${roomCode}/ws`,
      });
    }

    const roomWsMatch = /^\/api\/room\/([A-Za-z0-9]{4})\/ws$/i.exec(pathname);
    if (roomWsMatch) {
      const code = roomWsMatch[1].toUpperCase();
      if (!validateRoomRoute(code)) return jsonResponse({ ok: false, error: "Invalid room code." }, 400);
      if ((request.headers.get("Upgrade") ?? "").toLowerCase() !== "websocket") {
        return new Response("Expected WebSocket upgrade.", { status: 426 });
      }
      const doUrl = new URL(request.url);
      doUrl.searchParams.set("code", code);
      doUrl.searchParams.delete("weekendUntil");
      if (request.headers.get("Origin") === requestOrigin && request.headers.has("Cookie")) {
        const plan = await payment(new Request(requestOrigin + "/api/pay/plan", {headers: {cookie: request.headers.get("Cookie")!}}), env);
        const access = await plan.json() as {weekendUntil?: number};
        if (access.weekendUntil && access.weekendUntil > Date.now()) doUrl.searchParams.set("weekendUntil", String(access.weekendUntil));
      }
      return env.PARTY_ROOM.get(env.PARTY_ROOM.idFromName(code)).fetch(new Request(doUrl.toString(), request));
    }

    const roomInfoMatch = /^\/api\/room\/([A-Za-z0-9]{4})\/info$/i.exec(pathname);
    if (roomInfoMatch) {
      const code = roomInfoMatch[1].toUpperCase();
      if (!validateRoomRoute(code)) return jsonResponse({ ok: false, error: "Invalid room code." }, 400);
      return env.PARTY_ROOM.get(env.PARTY_ROOM.idFromName(code)).fetch(new Request(`${requestOrigin}/info?code=${code}`, { method: "GET" }));
    }

    if (pathname === "/api" || pathname.startsWith("/api/")) {
      return jsonResponse({ ok: false, error: "NOT_FOUND" }, 404);
    }

    if (pathname === "/robots.txt") {
      return new Response(renderRobots(origin), { status: 200, headers: { "content-type": "text/plain; charset=utf-8" } });
    }

    if (pathname === `/${INDEXNOW_KEY}.txt`) {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
      }
      return new Response(request.method === "HEAD" ? null : INDEXNOW_KEY, {
        status: 200,
        headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=86400" },
      });
    }

    if (pathname === "/ads.txt") {
      return new Response(
        "# CouchLobby ads.txt — ready for publisher authorization line.\n# Format: <ad-network-domain>, <publisher-id>, DIRECT|RESELLER, <cert-authority-id>\n",
        { status: 200, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=86400" } }
      );
    }

    if (pathname === "/sitemap.xml") {
      return new Response(renderSitemap(siteOrigin), { status: 200, headers: { "content-type": "application/xml; charset=utf-8" } });
    }

    const ogMatch = /^\/og\/([a-z0-9-]+)\.svg$/i.exec(pathname);
    if (ogMatch) {
      const slug = ogMatch[1].toLowerCase();
      if (slug !== "home" && slug !== "icebreaker-wheel" && slug !== "bracket-generator" && slug !== "game-night-room-planner" && slug !== "tie-breaker-games-for-adults" && !resolveGame(slug)) return notFound(request);
      return new Response(renderOgSvg(origin, slug), {
        status: 200,
        headers: { "content-type": "image/svg+xml; charset=utf-8", "cache-control": "public, max-age=86400" },
      });
    }

    if (pathname + '/' === wheelPath) {
      if (url.pathname !== wheelPath) return Response.redirect(origin + wheelPath + url.search, 308);
      const page = wheelPage(origin);
      return htmlResponse(pageLayout(page.title, page.description, page.canonical, `${origin}/og/icebreaker-wheel.svg`, page.schema, page.body, {
        localTool: { css: '/css/icebreaker-wheel.css', script: '/js/icebreaker-wheel.js' },
      }));
    }

    if (pathname + '/' === bracketPath) {
      if (url.pathname !== bracketPath) return Response.redirect(origin + bracketPath + url.search, 308);
      if (request.method === "POST") {
        trackFunnel(env, "room_host_redirect", bracketPath, "ok", 1, "POST");
        return new Response(null, { status: 303, headers: {
          location: `/?host=${pickNewRoomCode()}`, "cache-control": "no-store",
        } });
      }
      if (request.method !== "GET" && request.method !== "HEAD") {
        return new Response(null, { status: 405, headers: { allow: "GET, HEAD, POST" } });
      }
      const page = bracketPage(origin);
      return htmlResponse(pageLayout(page.title, page.description, page.canonical, `${origin}/og/bracket-generator.svg`, page.schema, page.body, {
        localTool: { css: '/css/bracket-generator.css?v=1', script: '/js/bracket-generator.js?v=1' },
      }));
    }

    if (pathname + '/' === roomPlannerPath) {
      if (url.pathname !== roomPlannerPath) return Response.redirect(`${origin}${roomPlannerPath}${url.search}`, 308);
      if (request.method === "POST") {
        trackFunnel(env, "room_host_redirect", roomPlannerPath, "ok", 1, "POST");
        return new Response(null, { status: 303, headers: {
          location: `/?host=${pickNewRoomCode()}`, "cache-control": "no-store",
        } });
      }
      if (request.method !== "GET" && request.method !== "HEAD") {
        return new Response(null, { status: 405, headers: { allow: "GET, HEAD, POST" } });
      }
      const page = renderRoomPlannerPage(origin, url.searchParams);
      return htmlResponse(pageLayout(page.title, page.description, page.canonical, `${origin}/og/game-night-room-planner.svg`, page.schema, page.body, {
        localTool: { css: '/css/room-planner.css?v=1', script: '/js/game-night-room-planner.js?v=1' },
      }));
    }

    if (pathname + '/' === tieBreakerPath) {
      if (url.pathname !== tieBreakerPath) return Response.redirect(`${origin}${tieBreakerPath}${url.search}`, 308);
      if (request.method === "POST") {
        trackFunnel(env, "room_host_redirect", tieBreakerPath, "ok", 1, "POST");
        return new Response(null, { status: 303, headers: {
          location: `/?host=${pickNewRoomCode()}`, "cache-control": "no-store",
        } });
      }
      if (request.method !== "GET" && request.method !== "HEAD") {
        return new Response(null, { status: 405, headers: { allow: "GET, HEAD, POST" } });
      }
      const page = renderTieBreakerPage(origin, url.searchParams);
      return htmlResponse(pageLayout(page.title, page.description, page.canonical, `${origin}/og/tie-breaker-games-for-adults.svg`, page.schema, page.body, {
        localTool: { css: '/css/tie-breaker.css?v=1', script: '/js/tie-breaker.js?v=1' },
      }));
    }

    if (pathname === "/vs-jackbox") {
      if (url.pathname !== "/vs-jackbox/") return Response.redirect(`${origin}/vs-jackbox/${url.search}`, 308);
      if (request.method === "POST") {
        // Generate only on a deliberate form submission, never in cached HTML.
        // The lobby's existing ?host= boot path opens the host WebSocket.
        trackFunnel(env, "room_host_redirect", "/vs-jackbox/", "ok", 1, "POST");
        return new Response(null, { status: 303, headers: {
          location: `/?host=${pickNewRoomCode()}`, "cache-control": "no-store",
        } });
      }
      if (request.method !== "GET" && request.method !== "HEAD") {
        return new Response(null, { status: 405, headers: { allow: "GET, HEAD, POST" } });
      }
      return htmlResponse(renderJackboxComparison(origin));
    }

    if (pathname === "/vs-gartic-phone") {
      if (url.pathname !== vsGarticPhonePath) return Response.redirect(`${origin}${vsGarticPhonePath}${url.search}`, 308);
      if (request.method === "POST") {
        trackFunnel(env, "room_host_redirect", vsGarticPhonePath, "ok", 1, "POST");
        return new Response(null, { status: 303, headers: {
          location: `/?host=${pickNewRoomCode()}`, "cache-control": "no-store",
        } });
      }
      if (request.method !== "GET" && request.method !== "HEAD") {
        return new Response(null, { status: 405, headers: { allow: "GET, HEAD, POST" } });
      }
      const page = renderGarticPhoneComparison(origin);
      return htmlResponse(pageLayout(page.title, page.description, page.canonical, `${origin}/og/home.svg`, page.schema, page.body, {
        stylesheet: "/css/compare.css?v=3",
        moduleScript: "/js/vs-gartic-phone.js?v=1",
      }));
    }

    if (pathname === "/vs-skribbl") {
      if (url.pathname !== vsSkribblPath) return Response.redirect(`${origin}${vsSkribblPath}${url.search}`, 308);
      if (request.method === "POST") {
        trackFunnel(env, "room_host_redirect", vsSkribblPath, "ok", 1, "POST");
        return new Response(null, { status: 303, headers: {
          location: `/?host=${pickNewRoomCode()}`, "cache-control": "no-store",
        } });
      }
      if (request.method !== "GET" && request.method !== "HEAD") {
        return new Response(null, { status: 405, headers: { allow: "GET, HEAD, POST" } });
      }
      const page = renderSkribblComparison(origin);
      return htmlResponse(pageLayout(page.title, page.description, page.canonical, `${origin}/og/home.svg`, page.schema, page.body, {
        stylesheet: "/css/compare.css?v=3",
      }));
    }

    const party = partyGuides.find(guide => guide.path === `${pathname}/`);
    if (party && url.pathname !== party.path) return Response.redirect(origin + party.path + url.search, 308);
    if ((party || pathname === "/for-remote-teams") && request.method === "POST") {
      // Allocate only on an explicit click. The existing lobby opens the host socket.
      trackFunnel(env, "room_host_redirect", party?.path ?? "/for-remote-teams/", "ok", 1, "POST");
      return new Response(null, { status: 303, headers: {
        location: `${origin}/?host=${pickNewRoomCode()}`, "cache-control": "no-store",
      } });
    }
    if (party) {
      if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405, headers: { allow: 'GET, HEAD, POST' } });
      const page = partyPage(party, origin, url.searchParams.get('players'));
      return htmlResponse(pageLayout(`${party.title} | CouchLobby`, party.description, page.canonical,
        `${origin}/og/home.svg`, [page.schema], page.body, {
          localTool: { css: '/css/party-guides.css?v=1', script: '/js/party-guides.js?v=1' },
        }));
    }
    if (pathname === "/help" || pathname === "/for-remote-teams") {
      const help = pathname === "/help";
      const page = help ? helpCenter() : remoteTeams();
      const rtCluster = help ? undefined : clusterForPath("/for-remote-teams/");
      const body = rtCluster
        ? page.body.replace('<div class="remote-guide">', `${renderEnglishClusterLanguageStrip(rtCluster)}\n      <div class="remote-guide">`)
        : page.body;
      const headExtra = rtCluster
        ? `${clusterHreflangTags(rtCluster, false, siteOrigin)}\n${ogLocaleMeta("en_US", ["es_419", "pt_BR"])}`
        : undefined;
      return htmlResponse(pageLayout(page.title, page.description, `${origin}${pathname}/`,
        `${origin}/og/${help ? "home" : "word-mole"}.svg`, [page.schema], body, { hostPage: help ? "help" : "teams", headExtra }));
    }

    if (pathname === "/about") return htmlResponse(renderTrustPage(origin, "about"));
    if (pathname === "/pricing" || pathname === "/host-pass") return htmlResponse(renderTrustPage(origin, "pricing"));
    if (pathname === "/privacy") return htmlResponse(renderTrustPage(origin, "privacy"));
    if (pathname === "/terms") return htmlResponse(renderTrustPage(origin, "terms"));
    if (pathname === "/refund") {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
      }
      return Response.redirect(`${origin}/terms#refunds`, 308);
    }

    if (pathname === "/collections") return htmlResponse(renderCollectionsIndex(origin));
    const colMatch = /^\/collections\/([a-z0-9-]+)$/i.exec(pathname);
    if (colMatch) {
      const col = COLLECTIONS.find((c) => c.slug === colMatch[1].toLowerCase());
      if (!col) return notFound(request);
      return htmlResponse(renderCollectionDetail(origin, col));
    }

    if (pathname === "/guides") return htmlResponse(renderGuidesIndex(origin));
    const guideMatch = /^\/guides\/([a-z0-9-]+)$/i.exec(pathname);
    if (guideMatch) {
      const guide = GUIDES.find((g) => g.slug === guideMatch[1].toLowerCase());
      if (!guide) return notFound(request);
      return htmlResponse(renderGuideDetail(origin, guide));
    }

    const isRoomRoute = /^\/room(?:\/[A-Za-z0-9]{4}(?:\/player)?)?$/i.test(pathname);
    const rulesMatch = /^\/([a-z0-9-]+)\/rules$/i.exec(pathname);
    if (rulesMatch && !isRoomRoute) {
      const game = resolveGame(rulesMatch[1]);
      if (!game) return notFound(request);
      return htmlResponse(renderGameRulesPage(origin, game));
    }

    // A missing asset is not a lobby route. Keep the app allowlist separate
    // from static files, including when an asset binding supplies SPA fallback.
    const matchedGame = pathname === "/" ? undefined : resolveGame(pathname.slice(1));
    const roomPath = /^\/(?:room|join)\/([A-Za-z0-9]{4})(?:\/(?:player|ws))?$/i.exec(pathname);
    const isRoom = (pathname === "/room") || (roomPath !== null && validateRoomRoute(roomPath[1]));
    const isAppRoute =
      pathname === "/" ||
      pathname === "/tv" ||
      pathname === "/play-100.html" ||
      isRoom ||
      Boolean(matchedGame);
    if (pathname === "/index.html") return Response.redirect(`${origin}/${url.search}`, 308);
    if (!isAppRoute) {
      if (env.ASSETS && /\.[a-z0-9]+$/i.test(pathname)) {
        const assetResp = await env.ASSETS.fetch(request);
        if (assetResp.status !== 404 && !/^text\/html\b/i.test(assetResp.headers.get("content-type") || "")) {
          if ((pathname === "/llms.txt" || pathname === "/llms-full.txt") && assetResp.ok) {
            const headers = new Headers(assetResp.headers);
            headers.set("content-type", "text/plain; charset=utf-8");
            return new Response(request.method === "HEAD" ? null : assetResp.body, { status: assetResp.status, headers });
          }
          if (pathname === "/pricing.md" && assetResp.ok) {
            const headers = new Headers(assetResp.headers);
            headers.set("content-type", "text/markdown; charset=utf-8");
            return new Response(request.method === "HEAD" ? null : assetResp.body, { status: assetResp.status, headers });
          }
          const isBrandOrPress = pathname === "/brand/logo.svg" || /^\/press\/[a-z0-9-]+\.png$/i.test(pathname);
          if (assetResp.ok && isBrandOrPress) {
            const headers = new Headers(assetResp.headers);
            headers.set("content-type", pathname.endsWith(".svg") ? "image/svg+xml; charset=utf-8" : "image/png");
            headers.set("cache-control", "public, max-age=86400");
            headers.set("x-content-type-options", "nosniff");
            headers.set("x-couchlobby-version", "15.0.0");
            return new Response(request.method === "HEAD" ? null : assetResp.body, { status: 200, headers });
          }
          if (assetResp.ok && isVersionedStatic(pathname, url)) {
            const headers = new Headers(assetResp.headers);
            headers.set("cache-control", "public, max-age=31536000, immutable");
            headers.set("x-couchlobby-version", "15.0.0");
            return new Response(assetResp.body, { status: assetResp.status, headers });
          }
          return assetResp;
        }
      }
      return notFound(request);
    }
    if (env.ASSETS) {
      let appResp = await env.ASSETS.fetch(new Request(new URL("/play-100.html", requestOrigin).toString(), { method: "GET" }));
      if (!appResp.ok) {
        appResp = await env.ASSETS.fetch(new Request(new URL("/index.html", requestOrigin).toString(), { method: "GET" }));
      }
      if (!appResp.ok) {
        appResp = await env.ASSETS.fetch(new Request(new URL("/", requestOrigin).toString(), { method: "GET" }));
      }
      if (appResp.ok) {
        const privateRoom = isRoom || ["host", "join", "tv", "room"].some(key => url.searchParams.has(key));
        if (request.method === "HEAD") {
          const response = htmlResponse("", 200, privateRoom ? "private, no-store" : "public, max-age=120", appResp.headers);
          if (privateRoom) response.headers.set("x-robots-tag", "noindex");
          return response;
        }
        const rawHtml = await appResp.text();
        const isLobby = home?.lang === "en" &&
          !["join", "tv", "host", "game", "room", "tab", "pass", "waffo", "play", "solo"].some(key => url.searchParams.has(key));
        const injected = injectAppSeo(rawHtml, isLobby ? siteOrigin : origin, isLobby, matchedGame);
        const response = htmlResponse(
          isLobby ? withHomeLanguages(injected) : injected,
          200,
          privateRoom ? "private, no-store" : "public, max-age=120",
          appResp.headers
        );
        if (privateRoom) response.headers.set("x-robots-tag", "noindex");
        return response;
      }
    }

    // A missing binding or unavailable app shell is an outage, not a successful page.
    return new Response(null, { status: 503, headers: { "cache-control": "no-store", "retry-after": "60" } });
}
