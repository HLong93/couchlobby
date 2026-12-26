// Zero-dependency safety, room code, profanity filter, and deterministic PRNG helpers.

const SAFE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // Excludes I, O, 0, 1

const BANNED_ROOM_CODES = new Set<string>([
  "FUCK", "SHIT", "CUNT", "DICK", "COCK", "PISS", "DAMN", "HELL",
  "SLUT", "WHOR", "NAZI", "RAPE", "PORN", "TWAT", "BICH", "JIZZ",
  "POOP", "CRAP", "SUCK", "KILL", "DEAD", "DOOM", "SEXY", "ANUS",
  "ARSE", "BOOB", "FART", "TURD", "WANK", "KYSX", "FAGS", "NIGG",
]);

const PROFANITY_LIST = [
  "fuck", "shit", "bitch", "asshole", "bastard", "cunt", "dick", "cock",
  "pussy", "slut", "whore", "nigger", "faggot", "retard", "nazi", "hitler",
  "rape", "porn", "sexting", "kill yourself", "kys",
];

const PROFANITY_RE = new RegExp(
  "\\b(" + PROFANITY_LIST.map((w) => w.replace(/\s+/g, "\\s+")).join("|") + ")\\b",
  "gi"
);

export function createRng(seed: number): () => number {
  let state = (seed >>> 0) || 0x6d2b79f5;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

export function pickOne<T>(items: T[], rng: () => number): T {
  return items[Math.floor(rng() * items.length) % items.length];
}

export function shuffle<T>(items: T[], rng: () => number): T[] {
  const arr = items.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export function isValidRoomCode(code: string): boolean {
  if (!/^[A-HJ-NP-Z2-9]{4}$/.test(code)) return false;
  return !BANNED_ROOM_CODES.has(code);
}

export function generateRoomCode(rng: () => number = Math.random): string {
  for (let attempt = 0; attempt < 128; attempt++) {
    let code = "";
    for (let i = 0; i < 4; i++) {
      code += SAFE_ALPHABET[Math.floor(rng() * SAFE_ALPHABET.length)];
    }
    if (isValidRoomCode(code)) return code;
  }
  return "CL25";
}

export function sanitizeText(raw: string, maxLen = 80): string {
  const cleaned = String(raw ?? "")
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
  return cleaned.replace(PROFANITY_RE, (m) => "*".repeat(m.length));
}

export function sanitizeDisplayName(raw: string, fallback = "Player"): string {
  const s = sanitizeText(raw, 20).replace(/[<>{}[\]\\/]/g, "");
  return s.length > 0 ? s : fallback;
}

export function dailySeed(dateIso = new Date().toISOString().slice(0, 10), gameSlug = "daily"): number {
  return hashString(`${dateIso}:${gameSlug}`);
}

export class SlidingWindowLimiter {
  private readonly maxHits: number;
  private readonly windowMs: number;
  private readonly hits: Map<string, number[]>;

  constructor(maxHits: number, windowMs: number) {
    this.maxHits = maxHits;
    this.windowMs = windowMs;
    this.hits = new Map();
  }

  allow(key: string, nowMs = Date.now()): boolean {
    const cutoff = nowMs - this.windowMs;
    const prev = this.hits.get(key) ?? [];
    const kept = prev.filter((ts) => ts > cutoff);
    if (kept.length >= this.maxHits) {
      this.hits.set(key, kept);
      return false;
    }
    kept.push(nowMs);
    this.hits.set(key, kept);
    return true;
  }

  prune(key: string): void {
    this.hits.delete(key);
  }
}
