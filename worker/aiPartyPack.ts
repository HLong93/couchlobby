// CouchLobby AI Custom Party Pack & Inside-Joke Round Generator
// Zero-PII, PG-safe, stateless endpoint (POST /api/ai-party-pack) with pluggable
// OpenAI-compatible LLM integration and a rich deterministic parlor-engine fallback.

export type PartyTone = "cozy-pg" | "playful" | "roast-pg";
export type PartyLocale = "en" | "es" | "pt-BR";

export function normalizePartyLocale(raw: unknown): PartyLocale {
  if (typeof raw !== "string") return "en";
  const cleaned = raw.trim().toLowerCase().replace(/_/g, "-");
  if (!cleaned) return "en";
  if (cleaned === "es" || cleaned.startsWith("es-")) return "es";
  if (cleaned === "pt" || cleaned.startsWith("pt-")) return "pt-BR";
  return "en";
}

export interface AiPartyPackEnv {
  AI_API_KEY?: string;
  OPENAI_API_KEY?: string;
  DEEPSEEK_API_KEY?: string;
  AI_BASE_URL?: string;
  AI_MODEL?: string;
  AI_FALLBACK_MODEL?: string;
}

export interface PartyPackInput {
  occasion: string;
  groupVibe: string;
  insideJokes: string[];
  playerCount: number;
  tone: PartyTone;
  locale?: PartyLocale;
}

export interface TriviaCard {
  question: string;
  options: [string, string, string, string];
  answerIndex: number;
  barnabyQuip: string;
}

export interface SplitDilemmaCard {
  prompt: string;
  optionA: string;
  optionB: string;
  tableTwist: string;
}

export interface HotTakeCourtCard {
  motion: string;
  defenseBrief: string;
  prosecutionCurveball: string;
  verdictScale: string;
}

export interface PartyPack {
  packTitle: string;
  barnabyToast: string;
  pacingNote: string;
  rounds: {
    trivia: TriviaCard[];
    splitDilemma: SplitDilemmaCard[];
    hotTakeCourt: HotTakeCourtCard[];
  };
}

export interface LiveRoomWordPair {
  category: string;
  majority: string;
  decoy: string;
  majClues: string[];
  decClues: string[];
}

export interface LiveRoomDilemma {
  a: string;
  b: string;
  prompt: string;
}

export interface LiveRoomCards {
  deckName: string;
  tone: PartyTone;
  witPrompts: string[];
  dilemmas: LiveRoomDilemma[];
  hotTakes: string[];
  mostLikely: string[];
  wordPairs: LiveRoomWordPair[];
  drawWords: string[];
  categories: string[];
}

export interface AiPartyPackSuccess {
  ok: true;
  mode: "ai" | "deterministic";
  locale: PartyLocale;
  generatedAt: string;
  inputEcho: PartyPackInput;
  pack: PartyPack;
  liveRoomCards: LiveRoomCards;
}

const MAX_BODY_BYTES = 8192;
const MAX_RAW_OCCASION_CHARS = 240;
const MAX_RAW_VIBE_CHARS = 200;
const MAX_RAW_JOKE_CHARS = 120;
const LLM_MAX_TOKENS = 1800;
export const LLM_TIMEOUT_MS = 20_000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;
const MAX_BUCKETS = 4096;

const VALID_TONES = new Set<PartyTone>(["cozy-pg", "playful", "roast-pg"]);
const rateBuckets = new Map<string, { until: number; count: number }>();

// Strict zero-PII patterns (emails, URLs/domains, phone numbers, SSNs, card numbers)
const EMAIL_PATTERN = /\b[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}\b/i;
const URL_PATTERN = /\b(?:https?:\/\/|www\.)\S+|\b[a-z0-9-]+\.(?:com|net|org|io|co|app|dev|gg|tv|me|edu|gov)(?:\/\S*)?\b/i;
const PHONE_PATTERN = /(?<!\d)(?:(?:\+\d{1,3}|1)[\s().-]*)?\(?\d{3}[\s().-]*\d{3}[\s().-]*\d{4}(?!\d)|\+\d[\d\s().-]{7,15}\d\b/;
const SSN_PATTERN = /\b\d{3}-\d{2}-\d{4}\b/;
const CARD_PATTERN = /\b\d(?:[ -]?\d){12,15}\b/;

// Keep detection stateless: only the replacement copies use the global flag.
const PII_RULES = ([
  [EMAIL_PATTERN, "[redacted]"],
  [URL_PATTERN, "[link]"],
  [SSN_PATTERN, "[number]"],
  [PHONE_PATTERN, "[number]"],
  [CARD_PATTERN, "[number]"],
] as const).map(([pattern, replacement]) => ({
  pattern, replacement, all: new RegExp(pattern.source, pattern.flags + "g"),
}));

// PG-safe content filter with strict word boundaries to avoid false positives (EN + ES + PT-BR)
const UNSAFE_WORDS_PATTERN =
  /\b(?:(?:mother)?fuck(?:ing|ed|er|s)?|(?:bull|dip|horse)?shit(?:ty|ting|s)?|bitch(?:es|ing)?|asshole(?:s)?|bastard(?:s)?|cunt(?:s)?|dick(?:head|s)?|cock(?:sucker)?|pussy|whore(?:s)?|slut(?:s)?|porn(?:o|ography)?|nude(?:s)?|nsfw|fetish|bdsm|hentai|cocaine|heroin|methamphetamine|fentanyl|suicide|kill\s+yourself|self[\s-]?harm|rape|molest|nazi|hitler|faggot|retard(?:ed)?|nigger|chink|kike|spic|puta(?:s|zo)?|puto(?:s)?|pendej(?:o|a|os|as)|cabr[oó]n(?:es|a|as)?|chinga(?:r|da|do|dos)?|verga(?:s)?|coj[oó]n(?:es)?|joder|mierda(?:s)?|maric[oó]n(?:es)?|culero(?:s)?|zorra(?:s)?|suicidio|violaci[oó]n|porra|caralho|buceta|foder|foda-se|fodido(?:s)?|arrombado(?:s)?|desgra[çc]ado(?:s)?|viado(?:s)?|vagabunda(?:s)?|filho\s+da\s+puta|suic[ií]dio|estupro)\b/i;

const CONTROL_CHARS_RE = /[\u0000-\u001f\u007f-\u009f]/g;
const VERDICT_ARROW_RE = /\s*<[-=]>\s*/g;
const HTML_TAG_RE = /<[^>]*>/g;
const MULTI_SPACE_RE = /\s+/g;

// Anti-cliché guard: reject LLM packs containing generic AI filler words (EN + ES + PT-BR)
const BANNED_AI_CLICHES_RE =
  /\b(?:delve|tapestry|vibrant|embark|elevate|seamless(?:ly)?|unlock\s+the\s+power|revolutionize|game-changer|testament|symphony|unleash|streamline|synergy|in\s+today'?s\s+fast-paced)\b/i;

const BANNED_ES_PT_CLICHES_RE =
  /\b(?:sumergirse|revolucionar|sin\s+fisuras|desbloquear\s+el\s+poder|tapiz|elevar\s+tu\s+experiencia|mergulhar\s+na\s+tape[çc]aria|desbloquear\s+o\s+poder|perfeitamente\s+integrado|elevar\s+sua\s+experi[êe]ncia)\b/i;

// Strictly block Iberian vosotros forms when generating neutral Latin American Spanish packs
const ES_VOSOTROS_RE =
  /\b(?:vosotros|vosotras|vuestro|vuestra|vuestros|vuestras|conectad|probad|poned|dejad|echad|comprobad|abrid|elegid|pulsad|cont[eé]is|revisad|vais|sois|ten[eé]is|pod[eé]is|quer[eé]is|hac[eé]is|habl[aá]is|jug[aá]is)\b/i;

const EN_STOPWORD_LEAK_RE =
  /\b(?:the|and|with|your|for|that|this|from|have|what|who|when|which|about|into|their|would|should|everyone|tonight|without|before|after)\b/gi;

export function hasEnglishLeakage(pack: PartyPack, locale: PartyLocale): boolean {
  if (locale === "en") return false;
  const toastHits = (pack.barnabyToast.match(EN_STOPWORD_LEAK_RE) || []).length;
  if (toastHits >= 3) return true;
  const sample = [
    pack.barnabyToast,
    pack.pacingNote,
    pack.rounds.trivia[0]?.question || "",
    pack.rounds.splitDilemma[0]?.prompt || "",
    pack.rounds.hotTakeCourt[0]?.motion || "",
  ].join(" ");
  const totalHits = (sample.match(EN_STOPWORD_LEAK_RE) || []).length;
  return totalHits >= 5;
}

const BASE_HEADERS: Record<string, string> = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "x-robots-tag": "noindex, nofollow",
  "x-content-type-options": "nosniff",
  "x-couchlobby-version": "15.0.0",
};

function apiJson(data: unknown, status = 200, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...BASE_HEADERS, ...extraHeaders },
  });
}

export function resetAiPartyPackRateLimit(): void {
  rateBuckets.clear();
}

function withinRateLimit(headers: Headers): { allowed: true } | { allowed: false; retryAfterSec: number } {
  const now = Date.now();
  const rawIp = headers.get("cf-connecting-ip") || headers.get("x-forwarded-for") || "local";
  const key = "ai-pack:" + rawIp.split(",")[0].trim().slice(0, 64);
  const current = rateBuckets.get(key);
  if (current && current.until > now) {
    if (current.count >= RATE_LIMIT_MAX_REQUESTS) {
      return { allowed: false, retryAfterSec: Math.max(1, Math.ceil((current.until - now) / 1000)) };
    }
    current.count++;
    return { allowed: true };
  }
  if (rateBuckets.size >= MAX_BUCKETS) {
    for (const [bucketKey, bucket] of rateBuckets) {
      if (bucket.until <= now) rateBuckets.delete(bucketKey);
    }
    if (rateBuckets.size >= MAX_BUCKETS && !rateBuckets.has(key)) {
      return { allowed: false, retryAfterSec: Math.ceil(RATE_LIMIT_WINDOW_MS / 1000) };
    }
  }
  rateBuckets.set(key, { until: now + RATE_LIMIT_WINDOW_MS, count: 1 });
  return { allowed: true };
}

function isSameOriginAllowed(request: Request): boolean {
  const fetchSite = (request.headers.get("sec-fetch-site") || "").trim().toLowerCase();
  if (fetchSite === "cross-site") {
    return false;
  }
  const reqOrigin = new URL(request.url).origin;
  const originHeader = request.headers.get("origin");
  if (originHeader) {
    return originHeader === reqOrigin;
  }
  const refererHeader = request.headers.get("referer");
  if (refererHeader) {
    try {
      return new URL(refererHeader).origin === reqOrigin;
    } catch {
      return false;
    }
  }
  return false;
}

async function readBoundedBody(request: Request, limit = MAX_BODY_BYTES): Promise<string> {
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (Number.isFinite(contentLength) && contentLength > limit) {
    throw new RangeError("Payload too large");
  }
  const reader = request.body?.getReader();
  if (!reader) return "";
  const buffer = new Uint8Array(limit);
  let total = 0;
  try {
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) break;
      if (chunk.value.byteLength > limit - total) {
        await reader.cancel();
        throw new RangeError("Payload too large");
      }
      buffer.set(chunk.value, total);
      total += chunk.value.byteLength;
    }
  } finally {
    reader.releaseLock();
  }
  return new TextDecoder("utf-8", { fatal: true }).decode(buffer.subarray(0, total));
}

function cleanText(raw: string, maxLen: number): string {
  return raw
    .replace(CONTROL_CHARS_RE, " ")
    .replace(VERDICT_ARROW_RE, " ↔ ")
    .replace(HTML_TAG_RE, " ")
    .replace(/[`{}<>]/g, "")
    .replace(MULTI_SPACE_RE, " ")
    .trim()
    .slice(0, maxLen);
}

export function containsPii(text: string): boolean {
  return PII_RULES.some(({ pattern }) => pattern.test(text));
}

export function containsUnsafeContent(text: string): boolean {
  return UNSAFE_WORDS_PATTERN.test(text);
}

function scrubResidualPatterns(text: string, maxLen: number): string {
  for (const { all, replacement } of PII_RULES) {
    text = text.replace(all, replacement);
  }
  return cleanText(text, maxLen);
}

export function sanitizeAndValidateInput(
  raw: unknown
): { ok: true; input: PartyPackInput } | { ok: false; status: number; code: string; error: string } {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, status: 400, code: "INVALID_BODY", error: "Expected a JSON object." };
  }
  const obj = raw as Record<string, unknown>;

  if (typeof obj.occasion !== "string") {
    return { ok: false, status: 400, code: "INVALID_OCCASION", error: "Add an occasion to build your pack." };
  }
  const rawOccasion = obj.occasion.trim();
  const occasion = cleanText(rawOccasion, 90);
  if (containsPii(rawOccasion) || containsPii(occasion)) {
    return {
      ok: false,
      status: 400,
      code: "PII_BLOCKED",
      error: "Remove emails, phone numbers, or links — use nicknames or fun moments instead.",
    };
  }
  if (containsUnsafeContent(rawOccasion) || containsUnsafeContent(occasion)) {
    return {
      ok: false,
      status: 400,
      code: "UNSAFE_CONTENT",
      error: "Keep your party brief PG-safe and salon-friendly.",
    };
  }
  if (rawOccasion.length > MAX_RAW_OCCASION_CHARS) {
    return {
      ok: false,
      status: 400,
      code: "FIELD_TOO_LONG",
      error: "Occasion must be 240 characters or fewer.",
    };
  }
  if (occasion.length < 2) {
    return {
      ok: false,
      status: 400,
      code: "INVALID_OCCASION",
      error: "Occasion must be at least 2 characters.",
    };
  }

  const hasExplicitLocale = obj.locale !== undefined && obj.locale !== null;
  if (hasExplicitLocale && typeof obj.locale !== "string") {
    return { ok: false, status: 400, code: "INVALID_LOCALE", error: "Locale must be a language code such as en, es, or pt-BR." };
  }
  const normalizedLocale = normalizePartyLocale(obj.locale);

  let groupVibe =
    normalizedLocale === "es"
      ? "Grupo de Amigos"
      : normalizedLocale === "pt-BR"
        ? "Turma Animada"
        : "Lively Living Room";
  if (obj.groupVibe !== undefined) {
    if (typeof obj.groupVibe !== "string") {
      return { ok: false, status: 400, code: "INVALID_VIBE", error: "Group vibe must be text." };
    }
    const rawVibe = obj.groupVibe.trim();
    const cleanedVibe = cleanText(rawVibe, 80);
    if (containsPii(rawVibe) || containsPii(cleanedVibe)) {
      return {
        ok: false,
        status: 400,
        code: "PII_BLOCKED",
        error: "Remove emails, phone numbers, or links — use nicknames or fun moments instead.",
      };
    }
    if (containsUnsafeContent(rawVibe) || containsUnsafeContent(cleanedVibe)) {
      return {
        ok: false,
        status: 400,
        code: "UNSAFE_CONTENT",
        error: "Keep your party brief PG-safe and salon-friendly.",
      };
    }
    if (rawVibe.length > MAX_RAW_VIBE_CHARS) {
      return {
        ok: false,
        status: 400,
        code: "FIELD_TOO_LONG",
        error: "Group vibe must be 200 characters or fewer.",
      };
    }
    if (cleanedVibe.length >= 2) {
      groupVibe = cleanedVibe;
    }
  }

  let insideJokes: string[] = [];
  if (obj.insideJokes !== undefined) {
    if (!Array.isArray(obj.insideJokes)) {
      return { ok: false, status: 400, code: "INVALID_JOKES", error: "Inside jokes must be a list of short phrases." };
    }
    if (obj.insideJokes.length > 8) {
      return { ok: false, status: 400, code: "TOO_MANY_JOKES", error: "Use up to 5 inside-joke tags per pack." };
    }
    const seen = new Set<string>();
    for (const item of obj.insideJokes) {
      if (typeof item !== "string") {
        return { ok: false, status: 400, code: "INVALID_JOKES", error: "Each inside-joke tag must be text." };
      }
      const rawTag = item.trim();
      if (!rawTag) continue;
      const cleaned = cleanText(rawTag, 60);
      if (containsPii(rawTag) || containsPii(cleaned)) {
        return {
          ok: false,
          status: 400,
          code: "PII_BLOCKED",
          error: "Remove emails, phone numbers, or links from inside jokes — use nicknames or fun moments instead.",
        };
      }
      if (containsUnsafeContent(rawTag) || containsUnsafeContent(cleaned)) {
        return {
          ok: false,
          status: 400,
          code: "UNSAFE_CONTENT",
          error: "Keep inside-joke tags PG-safe and party-friendly.",
        };
      }
      if (rawTag.length > MAX_RAW_JOKE_CHARS) {
        return {
          ok: false,
          status: 400,
          code: "FIELD_TOO_LONG",
          error: "Each inside-joke tag must be 120 characters or fewer.",
        };
      }
      if (cleaned.length < 2 || insideJokes.length >= 5) continue;
      const dedupeKey = cleaned.toLowerCase();
      if (!seen.has(dedupeKey)) {
        seen.add(dedupeKey);
        insideJokes.push(cleaned);
      }
    }
  }

  const rawCount = typeof obj.playerCount === "string" ? Number(obj.playerCount) : obj.playerCount;
  if (typeof rawCount !== "number" || !Number.isFinite(rawCount) || !Number.isInteger(rawCount)) {
    return { ok: false, status: 400, code: "INVALID_PLAYERS", error: "Player count must be a whole number from 2 to 32." };
  }
  if (rawCount < 2 || rawCount > 32) {
    return { ok: false, status: 400, code: "INVALID_PLAYERS", error: "Player count must be between 2 and 32." };
  }

  const rawTone = obj.tone === undefined ? "playful" : obj.tone;
  if (typeof rawTone !== "string" || !VALID_TONES.has(rawTone as PartyTone)) {
    return {
      ok: false,
      status: 400,
      code: "INVALID_TONE",
      error: "Tone must be one of cozy-pg, playful, or roast-pg.",
    };
  }

  const input: PartyPackInput = {
    occasion,
    groupVibe,
    insideJokes,
    playerCount: rawCount,
    tone: rawTone as PartyTone,
  };
  if (hasExplicitLocale) {
    input.locale = normalizedLocale;
  }

  return {
    ok: true,
    input,
  };
}

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pick<T>(arr: readonly T[], seed: number, offset: number): T {
  return arr[(seed + offset) % arr.length];
}

function rotateOptions(
  correct: string,
  decoys: [string, string, string],
  seed: number,
  cardIndex: number
): { options: [string, string, string, string]; answerIndex: number } {
  const answerIndex = (seed + cardIndex * 3 + 1) % 4;
  const slots: string[] = [];
  let d = 0;
  for (let i = 0; i < 4; i++) {
    if (i === answerIndex) {
      slots.push(correct);
    } else {
      slots.push(decoys[d++]);
    }
  }
  return {
    options: [slots[0], slots[1], slots[2], slots[3]],
    answerIndex,
  };
}

function defaultMomentsForOccasion(occasion: string, groupVibe: string): string[] {
  const combined = `${occasion} ${groupVibe}`.toLowerCase();
  if (/new[- ]?hire|onboarding|welcome|icebreaker|orientation/.test(combined)) {
    return [
      "first-week acronym overload",
      "finding the mystery coffee mug",
      "calendar invite bingo",
      "remembering everyone's Slack emoji",
      "pretending to know which door is the exit",
    ];
  }
  if (/birthday|30th|21st|40th|50th|bday|rooftop|cake/.test(combined)) {
    return [
      "the surprise cake rescue",
      "arriving fashionably late with iced coffee",
      "the midnight playlist takeover",
      "the over-ambitious group photo",
      "claiming it is still early at 11:45 PM",
    ];
  }
  if (/remote|team|design|office|work|friday|offsite|sprint|slack|zoom/.test(combined)) {
    return [
      "talking passionately while muted",
      "the 4:58 PM quick question",
      "the overly dramatic figma cursor chase",
      "accidentally sharing the wrong tab",
      "three consecutive coffee refills before noon",
    ];
  }
  if (/holiday|sibling|family|thanksgiving|christmas|dinner|reunion/.test(combined)) {
    return [
      "guarding the last warm dinner roll",
      "retelling the exact same childhood story",
      "secretly turning up the thermostat",
      "the competitive board-game rules debate",
      "disappearing right when dishes start",
    ];
  }
  if (/college|dorm|campus|roommate|reunion|friends/.test(combined)) {
    return [
      "the 2 AM diner detour",
      "borrowing a hoodie permanently",
      "losing track of the aux cord",
      "the mystery fridge container",
      "pretending to know every lyric",
    ];
  }
  return [
    "the legendary snack-table raid",
    "turning a casual round into a championship",
    "the group chat that never sleeps",
    "insisting on one more tiebreaker",
    "the dramatic victory speech",
  ];
}

function quoteMoment(moment: string): string {
  const trimmed = moment.trim().replace(/^["'“”]+|["'“”]+$/g, "");
  return `"${trimmed}"`;
}

function defaultMomentsForLocale(occasion: string, groupVibe: string, locale: PartyLocale): string[] {
  if (locale === "es") {
    const combined = `${occasion} ${groupVibe}`.toLowerCase();
    if (/zoom|meet|teams|remot|oficin|equip|trabaj|viernes|sprint|onboarding/.test(combined)) {
      return [
        "hablar apasionadamente con el micrófono apagado",
        "la pregunta rápida a las 4:58 p. m.",
        "compartir la pestaña equivocada en pantalla",
        "perseguir el cursor en el documento compartido",
        "el tercer café antes del mediodía",
      ];
    }
    if (/cumple|fiesta|terraza|aniversario|pastel|torta/.test(combined)) {
      return [
        "el rescate heroico del pastel",
        "llegar tarde pero con café helado",
        "tomar el control de la música a medianoche",
        "la foto grupal que nadie coordinó",
        "decir que todavía es temprano a la 1 a. m.",
      ];
    }
    if (/famili|navidad|cena|viaje|primos|sobremesa|celular/.test(combined)) {
      return [
        "pelear por el último pan calientito",
        "repetir la misma anécdota de hace diez años",
        "tomar la salida equivocada en la carretera",
        "discutir las reglas oficiales del juego",
        "desaparecer justo cuando toca lavar los platos",
      ];
    }
    return [
      "el asalto legendario a la mesa de botanas",
      "convertir una ronda tranquila en final de mundial",
      "el chat grupal que nunca duerme",
      "pedir siempre un desempate más",
      "el discurso dramático de victoria",
    ];
  }
  if (locale === "pt-BR") {
    const combined = `${occasion} ${groupVibe}`.toLowerCase();
    if (/zoom|meet|teams|remot|equip|time|trabalh|sexta|sprint|onboarding|happy\s*hour/.test(combined)) {
      return [
        "falar com empolgação no mudo",
        "a perguntinha rápida às 17h58",
        "compartilhar a aba errada na call",
        "reunião que podia ter sido um áudio curto",
        "o terceiro café antes do almoço",
      ];
    }
    if (/anivers[aá]rio|festa|bolo|churrasco|balada/.test(combined)) {
      return [
        "o churrasco que atrasou duas horas",
        "chegar atrasado segurando café gelado",
        "trocar a música no meio do refrão",
        "a foto em grupo que ninguém olhou para a câmera",
        "dizer que ainda está cedo à 1h da manhã",
      ];
    }
    if (/fam[ií]lia|natal|viagem|primos|estrada|celular|roda/.test(combined)) {
      return [
        "disputar o último pão de alho",
        "contar pela décima vez a mesma história antiga",
        "errar a saída da estrada no GPS",
        "inventar regra nova no meio da partida",
        "sumir bem na hora de lavar a louça",
      ];
    }
    return [
      "o ataque relâmpago à mesa de petiscos",
      "transformar rodada leve em final de campeonato",
      "o grupo de mensagens que nunca dorme",
      "pedir sempre só mais um desempate",
      "o discurso dramático de campeão da sala",
    ];
  }
  return defaultMomentsForOccasion(occasion, groupVibe);
}

function generateDeterministicPartyPackEs(input: PartyPackInput): PartyPack {
  const seed = hashSeed(
    `es|${input.occasion}|${input.groupVibe}|${input.insideJokes.join("|")}|${input.playerCount}|${input.tone}`
  );
  const fallbackMoments = defaultMomentsForLocale(input.occasion, input.groupVibe, "es");
  const moments: string[] = [];
  for (let i = 0; i < 5; i++) {
    moments.push(input.insideJokes.length > 0 ? input.insideJokes[i % input.insideJokes.length] : fallbackMoments[i]);
  }
  const m0 = quoteMoment(moments[0]);
  const m1 = quoteMoment(moments[1]);
  const m2 = quoteMoment(moments[2]);
  const m3 = quoteMoment(moments[3]);
  const m4 = quoteMoment(moments[4]);

  const toneProfile = {
    "cozy-pg": {
      titlePrefix: pick(["Edición Especial:", "Velada en la Sala:", "Crónica del Grupo:"], seed, 1),
      toastOpen: `¡Salud por ${input.occasion}! Barnaby encendió las luces para ${input.playerCount} personas geniales: risas sanas, cero dramas y mucho cariño por ${m0}.`,
      gavelLabel: "Aplauso cálido ↔ Medalla de honor",
      verdictLow: "Perdonado con postre incluido",
      verdictHigh: "Inmortalizado en la historia del grupo",
    },
    playful: {
      titlePrefix: pick(["Función Estelar:", "Remix de la Sala:", "Noche en Vivo:"], seed, 2),
      toastOpen: `¡Bienvenidos a ${input.occasion}! Con ${input.playerCount} personas listas y el expediente de ${m0} todavía abierto, Barnaby pronostica carcajadas antes de la tercera carta.`,
      gavelLabel: "Risa cómplice ↔ Ovación en el sofá",
      verdictLow: "Absuelto con sonrisa pícara",
      verdictHigh: "Culpable — se exige repetición",
    },
    "roast-pg": {
      titlePrefix: pick(["Tribunal de Comedia:", "Juicio Amistoso:", "Expediente Secreto:"], seed, 3),
      toastOpen: `Tomen asiento para ${input.occasion}. Barnaby revisó los archivos sobre ${m0} y ${m1}: este tribunal de ${input.playerCount} personas es 100% familiar, filoso y jurado a decir la verdad graciosa.`,
      gavelLabel: "Ceja levantada ↔ Martillazo épico",
      verdictLow: "Caso cerrado por puro carisma",
      verdictHigh: "Culpable — sirve la siguiente ronda",
    },
  }[input.tone];

  const pacingNote =
    input.playerCount <= 4
      ? `Ritmo íntimo para ${input.playerCount} personas: pasen un solo celular o lean en voz alta con 20 segundos por réplica (~12 min).`
      : input.playerCount <= 10
        ? `Ritmo clásico de sala para ${input.playerCount} jugadores: proyecta en la tele, cuenten 3-2-1 para votar a la vez y dejen defender cada moción (~18 min).`
        : `Ritmo de grupo grande (${input.playerCount} personas): dividan la sala en dos bandos y hagan votaciones relámpago de 10 segundos en cada dilema (~20 min).`;

  const triviaSpecs: Array<{ question: string; correct: string; decoys: [string, string, string]; barnabyQuip: string }> = [
    {
      question: `En la leyenda oficial de ${input.occasion}, ¿qué pasa al segundo de mencionar ${m0}?`,
      correct: `Al menos dos personas gritan «¡Eso NO pasó así!» al mismo tiempo`,
      decoys: [
        `Un minuto solemne de silencio respetuoso`,
        `Alguien saca una línea del tiempo impresa y plastificada`,
        `Todos cambian de tema al pronóstico del clima`,
      ],
      barnabyQuip: `Archivo de Barnaby: la historia de ${m0} crece un 15% más dramática cada vez que ${input.groupVibe} la cuenta.`,
    },
    {
      question: `Si ${input.groupVibe} publicara un manual de emergencia para ${input.occasion}, ¿en qué capítulo entraría ${m1}?`,
      correct: `Capítulo 1: «Juramos que estaba planeado (y otros cuentos)»`,
      decoys: [
        `Apéndice Z: «Detalles menores que nadie recuerda»`,
        `Capítulo 9: «Cómo fingir que todo salió puntual»`,
        `Prólogo: «Culpar al Wi-Fi con una sonrisa tranquila»`,
      ],
      barnabyQuip: `Nota del anfitrión: quien se rió primero con ${m1} debe contar la versión sin censura.`,
    },
    {
      question: `Un estudio compra los derechos de ${input.occasion} con ${m2} como escena clave. ¿Qué género estrenan?`,
      correct: `Una comedia caótica donde nadie recuerda quién tuvo la idea original`,
      decoys: [
        `Un documental minimalista en silencio de cuatro horas`,
        `Un thriller legal con narrador demasiado serio`,
        `Un musical con tres cambios de vestuario improvisados`,
      ],
      barnabyQuip: `La crítica le dio a ${m2} diez estrellas en improvisación y cero en puntualidad.`,
    },
    {
      question: `Con ${input.playerCount} invitados celebrando ${input.occasion}, ¿cómo arrancas un debate de 10 minutos sobre ${m3}?`,
      correct: `Preguntando: «Con honestidad, ¿quién estaba realmente a cargo?»`,
      decoys: [
        `Susurrando la frase y caminando lento hacia la comida`,
        `Regalando una estrellita a quien recuerde la fecha exacta`,
        `Leyendo en voz alta los mensajes del chat de aquella semana`,
      ],
      barnabyQuip: `Consejo de Barnaby: ten las botanas cerca antes de abrir el historial de ${m3}.`,
    },
    {
      question: `En la premiación final de ${input.occasion}, ¿qué trofeo entra a la cápsula del tiempo junto a ${m4}?`,
      correct: `Una placa dorada: «Contra todo pronóstico, nuestra historia favorita»`,
      decoys: [
        `Un diploma que dice «Técnicamente no rompimos ninguna regla»`,
        `Un cupón oficial válido por una revancha sin excusas`,
        `Una captura enmarcada de la mejor cara de sorpresa de la noche`,
      ],
      barnabyQuip: `Cinco cartas completas: la crónica de ${input.occasion} ya está lista para Dilema Dividido.`,
    },
  ];

  const trivia: TriviaCard[] = triviaSpecs.map((spec, idx) => {
    const { options, answerIndex } = rotateOptions(spec.correct, spec.decoys, seed, idx);
    return {
      question: cleanText(spec.question, 220),
      options: [cleanText(options[0], 130), cleanText(options[1], 130), cleanText(options[2], 130), cleanText(options[3], 130)],
      answerIndex,
      barnabyQuip: cleanText(spec.barnabyQuip, 210),
    };
  });

  const splitDilemma: SplitDilemmaCard[] = [
    {
      prompt: `En ${input.occasion}, Barnaby te presta una máquina del tiempo solo para ${m0}. ¿Qué elige la mesa?`,
      optionA: `Repetir ${m0} en cámara lenta con narración deportiva en vivo`,
      optionB: `Borrar ${m0} para siempre, pero perder el mejor chiste del grupo`,
      tableTwist: `Giro: si la votación queda empatada por 1 voto, la persona más callada decide el desempate.`,
    },
    {
      prompt: `Para definir el título de la noche en ${input.groupVibe}, elijan la regla obligatoria de la próxima hora:`,
      optionA: `Cada brindis tiene que mencionar ${m1} con tono dramático`,
      optionB: `Nadie puede nombrar ${m1}; quien se equivoque hace un baile de 5 segundos`,
      tableTwist: `Giro: quienes queden en minoría inventan el lema oficial de esta reunión en 10 segundos.`,
    },
    {
      prompt: `Si organizan la segunda parte de ${input.occasion} el próximo año, ¿qué mejora gana el voto?`,
      optionA: `Hacer portavasos conmemorativos dedicados a ${m2}`,
      optionB: `Presentar a cada invitado en la puerta recordando su rol en ${m2}`,
      tableTwist: `Giro: miren alrededor — quien sonría más al votar elige al siguiente moderador.`,
    },
    {
      prompt: `Una revista local le pide a ${input.groupVibe} una frase sincera sobre ${m3}. ¿Qué titular publican?`,
      optionA: `«Lo volveríamos a hacer igual, solo con mejores botanas»`,
      optionB: `«Sin comentarios, pero la pasamos increíble»`,
      tableTwist: `Giro: una persona de la Opción A y otra de la Opción B tienen 15 segundos para defender su titular.`,
    },
    {
      prompt: `Apuesta final para los ${input.playerCount} jugadores: cierren la leyenda de ${m4} hoy mismo.`,
      optionA: `Dar la Medalla del Búho a quien sobrevivió a ${m4} sin perder la calma`,
      optionB: `Convertir ${m4} en el tema oficial de desempate en futuras reuniones`,
      tableTwist: `Giro: ¿votación unánime? Todo el grupo se lleva doble gloria para la ronda final.`,
    },
  ].map(card => ({
    prompt: cleanText(card.prompt, 220),
    optionA: cleanText(card.optionA, 150),
    optionB: cleanText(card.optionB, 150),
    tableTwist: cleanText(card.tableTwist, 200),
  }));

  const hotTakeCourt: HotTakeCourtCard[] = [
    {
      motion: `Orden en la sala: ${m0} fue en realidad el momento que volvió inolvidable ${input.occasion}.`,
      defenseBrief: `Sin ${m0}, la noche habría sido demasiado ordenada. El caos sano crea las mejores historias.`,
      prosecutionCurveball: `Objeción: medio grupo envejeció tres años durante los primeros cinco minutos de ${m0}.`,
      verdictScale: `Veredicto: ${toneProfile.verdictLow} ↔ ${toneProfile.verdictHigh}`,
    },
    {
      motion: `Ley de botanas: quien en ${input.groupVibe} vuelva a sacar ${m1} después de medianoche invita el postre.`,
      defenseBrief: `Una regla justa protege la paz del grupo y asegura comida rica antes del cierre.`,
      prosecutionCurveball: `Protesto: ${m1} ya es patrimonio público del grupo y no se puede censurar con postres.`,
      verdictScale: `Veredicto: ${toneProfile.gavelLabel}`,
    },
    {
      motion: `¿La mente maestra detrás de ${m2} merece asiento VIP durante el resto de ${input.occasion}?`,
      defenseBrief: `Improvisar bajo presión con tanta seguridad merece el mejor lugar del sofá y control de la música.`,
      prosecutionCurveball: `Momento: ¿de verdad fue improvisación brillante o pura suerte con cara de póquer?`,
      verdictScale: `Veredicto: Aprobación tibia ↔ Realeza de la sala`,
    },
    {
      motion: `Se declara cerrado el archivo: ${m3} queda oficialmente retirado como excusa a partir de mañana.`,
      defenseBrief: `Temporada nueva, historias nuevas: un grupo así necesita espacio para anécdotas frescas.`,
      prosecutionCurveball: `Prueba B: si retiramos ${m3}, perdemos la mitad de nuestros mejores remates.`,
      verdictScale: `Veredicto: Libertad condicional ↔ Enmarcado en la pared`,
    },
    {
      motion: `Fallo final: este jurado de ${input.playerCount} personas confirma que ${input.occasion} ya superó a ${m4}.`,
      defenseBrief: `Solo miren el ambiente: excelente compañía, buenas risas y cero desvíos desastrosos por ahora.`,
      prosecutionCurveball: `Última pregunta: la noche todavía no termina, ¿cuánto falta para que nazca una leyenda nueva?`,
      verdictScale: `Veredicto: Piden recuento ↔ Noche histórica unánime`,
    },
  ].map(card => ({
    motion: cleanText(card.motion, 220),
    defenseBrief: cleanText(card.defenseBrief, 200),
    prosecutionCurveball: cleanText(card.prosecutionCurveball, 200),
    verdictScale: cleanText(card.verdictScale, 140),
  }));

  return {
    packTitle: cleanText(`${toneProfile.titlePrefix} ${input.occasion}`, 110),
    barnabyToast: cleanText(toneProfile.toastOpen, 280),
    pacingNote: cleanText(pacingNote, 220),
    rounds: { trivia, splitDilemma, hotTakeCourt },
  };
}

function generateDeterministicPartyPackPtBr(input: PartyPackInput): PartyPack {
  const seed = hashSeed(
    `pt-BR|${input.occasion}|${input.groupVibe}|${input.insideJokes.join("|")}|${input.playerCount}|${input.tone}`
  );
  const fallbackMoments = defaultMomentsForLocale(input.occasion, input.groupVibe, "pt-BR");
  const moments: string[] = [];
  for (let i = 0; i < 5; i++) {
    moments.push(input.insideJokes.length > 0 ? input.insideJokes[i % input.insideJokes.length] : fallbackMoments[i]);
  }
  const m0 = quoteMoment(moments[0]);
  const m1 = quoteMoment(moments[1]);
  const m2 = quoteMoment(moments[2]);
  const m3 = quoteMoment(moments[3]);
  const m4 = quoteMoment(moments[4]);

  const toneProfile = {
    "cozy-pg": {
      titlePrefix: pick(["Edição Especial:", "Noite na Sala:", "Crônica da Turma:"], seed, 1),
      toastOpen: `Brinde levantado para ${input.occasion}! Barnaby acendeu as luzes para ${input.playerCount} pessoas queridas: risada leve, zero climão e muito carinho por ${m0}.`,
      gavelLabel: "Aplauso caloroso ↔ Medalha de ouro",
      verdictLow: "Perdoado com sobremesa na mesa",
      verdictHigh: "Eternizado no mural da turma",
    },
    playful: {
      titlePrefix: pick(["Edição Resenha:", "Remix da Sala:", "Noite ao Vivo:"], seed, 2),
      toastOpen: `Bem-vindos a ${input.occasion}! Com ${input.playerCount} pessoas afiadas na roda e o caso de ${m0} ainda rendendo história, Barnaby prevê caos divertido antes da terceira carta.`,
      gavelLabel: "Risada cúmplice ↔ Aplauso de pé",
      verdictLow: "Absolvido com sorriso maroto",
      verdictHigh: "Culpado — merece bis na hora",
    },
    "roast-pg": {
      titlePrefix: pick(["Tribunal da Zoeira:", "Julgamento Amigável:", "Dossiê da Turma:"], seed, 3),
      toastOpen: `Sentem-se para ${input.occasion}. Barnaby puxou os arquivos de ${m0} e ${m1}: este tribunal com ${input.playerCount} pessoas é 100% família, afiado e jurado a contar a verdade engraçada.`,
      gavelLabel: "Olhar desconfiado ↔ Martelada máxima",
      verdictLow: "Processo arquivado por puro carisma",
      verdictHigh: "Culpado — serve a próxima rodada",
    },
  }[input.tone];

  const pacingNote =
    input.playerCount <= 4
      ? `Ritmo de roda pequena (${input.playerCount} pessoas): passem um só celular ou leiam em voz alta com 20 segundos por resposta (~12 min).`
      : input.playerCount <= 10
        ? `Ritmo clássico de sofá para ${input.playerCount} jogadores: coloquem na TV, contem 3-2-1 para votar juntos e defendam cada polêmica (~18 min).`
        : `Ritmo de turma grande (${input.playerCount} pessoas): dividam a sala em dois lados e façam votações rápidas de 10 segundos em cada dilema (~20 min).`;

  const triviaSpecs: Array<{ question: string; correct: string; decoys: [string, string, string]; barnabyQuip: string }> = [
    {
      question: `Na história oficial de ${input.occasion}, o que acontece no segundo em que alguém cita ${m0}?`,
      correct: `Pelo menos duas pessoas gritam «Não foi bem assim!» ao mesmo tempo`,
      decoys: [
        `Um minuto solene de silêncio absoluto na sala`,
        `Alguém puxa uma linha do tempo plastificada no bolso`,
        `Todo mundo muda de assunto para a previsão do tempo`,
      ],
      barnabyQuip: `Registro do Barnaby: o relato de ${m0} fica 15% mais exagerado toda vez que ${input.groupVibe} conta de novo.`,
    },
    {
      question: `Se ${input.groupVibe} lançasse um manual de sobrevivência para ${input.occasion}, qual capítulo falaria de ${m1}?`,
      correct: `Capítulo 1: «Juramos que estava tudo planejado (e outras lendas)»`,
      decoys: [
        `Apêndice Z: «Detalhes que ninguém nunca menciona»`,
        `Capítulo 9: «Como fingir que tudo seguiu o horário»`,
        `Prefácio: «Coloque a culpa no Wi-Fi e sorria»`,
      ],
      barnabyQuip: `Recado do anfitrião: quem riu primeiro com ${m1} precisa contar os bastidores para a roda.`,
    },
    {
      question: `Um estúdio compra os direitos de ${input.occasion} destacando ${m2}. Qual gênero aparece no cartaz?`,
      correct: `Uma comédia agitada onde ninguém lembra quem teve o plano inicial`,
      decoys: [
        `Um documentário silencioso de quatro horas`,
        `Um drama de tribunal com narrador excessivamente calmo`,
        `Um musical com três trocas de figurino no improviso`,
      ],
      barnabyQuip: `A crítica deu nota 10 para ${m2} em entretenimento e nota zero em pontualidade.`,
    },
    {
      question: `Com ${input.playerCount} convidados em ${input.occasion}, qual é o jeito mais rápido de abrir um debate de 10 minutos sobre ${m3}?`,
      correct: `Perguntar: «Falando sério, quem estava no comando nessa hora?»`,
      decoys: [
        `Sussurrar o tema e caminhar devagar até a mesa de petiscos`,
        `Dar uma estrelinha para quem acertar o dia exato`,
        `Ler em voz alta os prints antigos do grupo daquela semana`,
      ],
      barnabyQuip: `Dica do Barnaby: garanta seu petisco antes de abrir os arquivos de ${m3}.`,
    },
    {
      question: `Na premiação final de ${input.occasion}, que troféu entra na cápsula do tempo junto com ${m4}?`,
      correct: `Uma placa dourada: «Contra todas as chances, nossa história favorita»`,
      decoys: [
        `Um certificado escrito «Tecnicamente dentro das regras»`,
        `Um vale oficial para uma revanche sem desculpas`,
        `Um quadro com a melhor reação de surpresa da sala`,
      ],
      barnabyQuip: `Cinco cartas fechadas: o dossiê de ${input.occasion} está aquecido para o Dilema Dividido.`,
    },
  ];

  const trivia: TriviaCard[] = triviaSpecs.map((spec, idx) => {
    const { options, answerIndex } = rotateOptions(spec.correct, spec.decoys, seed, idx);
    return {
      question: cleanText(spec.question, 220),
      options: [cleanText(options[0], 130), cleanText(options[1], 130), cleanText(options[2], 130), cleanText(options[3], 130)],
      answerIndex,
      barnabyQuip: cleanText(spec.barnabyQuip, 210),
    };
  });

  const splitDilemma: SplitDilemmaCard[] = [
    {
      prompt: `Em ${input.occasion}, Barnaby oferece uma máquina do tempo só para ${m0}. O que a turma escolhe?`,
      optionA: `Rever ${m0} em câmera lenta com narração esportiva ao vivo`,
      optionB: `Apagar ${m0} da memória, mas perder a melhor piada do grupo`,
      tableTwist: `Virada: se der empate por 1 voto, a pessoa mais quieta da roda decide o placar.`,
    },
    {
      prompt: `Para valer o troféu moral em ${input.groupVibe}, escolham a regra obrigatória da próxima hora:`,
      optionA: `Todo brinde precisa citar ${m1} com emoção dramática`,
      optionB: `Ninguém pode falar de ${m1}; quem escapar faz uma dancinha de 5 segundos`,
      tableTwist: `Virada: o lado que perder a votação cria o slogan oficial da noite em 10 segundos.`,
    },
    {
      prompt: `Na edição do ano que vem de ${input.occasion}, qual novidade recebe seu voto?`,
      optionA: `Fazer porta-copos comemorativos homenageando ${m2}`,
      optionB: `Anunciar na porta a participação de cada pessoa em ${m2}`,
      tableTwist: `Virada: quem abrir o maior sorriso na votação escolhe quem lê a próxima carta.`,
    },
    {
      prompt: `Um jornal local pede para ${input.groupVibe} uma frase honesta sobre ${m3}. Qual manchete vai para a capa?`,
      optionA: `«Faríamos tudo de novo — só com mais petiscos na mesa»`,
      optionB: `«Sem comentários, mas a resenha foi nota dez»`,
      tableTwist: `Virada: um representante da Opção A e um da Opção B têm 15 segundos para defender sua capa.`,
    },
    {
      prompt: `Aposta final para todos os ${input.playerCount} jogadores: encerrem a lenda de ${m4} de uma vez.`,
      optionA: `Dar a Medalha da Coruja para quem encarou ${m4} sem perder a pose`,
      optionB: `Transformar ${m4} no tema oficial de desempate das próximas noites`,
      tableTwist: `Virada: votação unânime? A sala inteira ganha glória dobrada para o tribunal final.`,
    },
  ].map(card => ({
    prompt: cleanText(card.prompt, 220),
    optionA: cleanText(card.optionA, 150),
    optionB: cleanText(card.optionB, 150),
    tableTwist: cleanText(card.tableTwist, 200),
  }));

  const hotTakeCourt: HotTakeCourtCard[] = [
    {
      motion: `Ordem na sala: ${m0} foi na verdade o ponto alto que deixou ${input.occasion} inesquecível.`,
      defenseBrief: `Sem ${m0}, o encontro teria sido comum demais. Um pouco de caos faz a resenha durar anos.`,
      prosecutionCurveball: `Contestação: metade da turma perdeu cinco anos de calma nos primeiros minutos de ${m0}.`,
      verdictScale: `Veredito: ${toneProfile.verdictLow} ↔ ${toneProfile.verdictHigh}`,
    },
    {
      motion: `Lei da mesa: quem em ${input.groupVibe} puxar o assunto ${m1} depois da meia-noite paga a sobremesa.`,
      defenseBrief: `Uma regra justa mantém a paz na sala e garante comida boa até o fim da noite.`,
      prosecutionCurveball: `Protesto: ${m1} já virou patrimônio cultural da turma e não pode ser censurado.`,
      verdictScale: `Veredito: ${toneProfile.gavelLabel}`,
    },
    {
      motion: `A mente por trás de ${m2} merece lugar VIP no sofá pelo resto de ${input.occasion}?`,
      defenseBrief: `Improvisar sob pressão com tanta confiança merece o melhor lugar e o controle da playlist.`,
      prosecutionCurveball: `Espera aí: ${m2} foi genialidade pura ou só blefe confiante que deu certo por sorte?`,
      verdictScale: `Veredito: Aceno educado ↔ Realeza da sala`,
    },
    {
      motion: `Decreto oficial: ${m3} está aposentado como desculpa a partir de amanhã às 9h.`,
      defenseBrief: `Nova temporada pede histórias novas! Essa turma merece espaço para novos clássicos.`,
      prosecutionCurveball: `Prova B: se aposentarmos ${m3}, metade das nossas melhores piadas perde a graça na hora.`,
      verdictScale: `Veredito: Aviso leve ↔ Emoldurado na parede`,
    },
    {
      motion: `Sentença final: este júri de ${input.playerCount} pessoas concorda que ${input.occasion} já superou ${m4}.`,
      defenseBrief: `Olhem em volta: ótima companhia, risadas sinceras e nenhum imprevisto grave até agora.`,
      prosecutionCurveball: `Pergunta final ao júri: a noite ainda não acabou — qual a chance de nascer outra lenda hoje?`,
      verdictScale: `Veredito: Pedem recontagem ↔ Noite lendária unânime`,
    },
  ].map(card => ({
    motion: cleanText(card.motion, 220),
    defenseBrief: cleanText(card.defenseBrief, 200),
    prosecutionCurveball: cleanText(card.prosecutionCurveball, 200),
    verdictScale: cleanText(card.verdictScale, 140),
  }));

  return {
    packTitle: cleanText(`${toneProfile.titlePrefix} ${input.occasion}`, 110),
    barnabyToast: cleanText(toneProfile.toastOpen, 280),
    pacingNote: cleanText(pacingNote, 220),
    rounds: { trivia, splitDilemma, hotTakeCourt },
  };
}

export function generateDeterministicPartyPack(input: PartyPackInput): PartyPack {
  const locale = normalizePartyLocale(input.locale);
  if (locale === "es") return generateDeterministicPartyPackEs(input);
  if (locale === "pt-BR") return generateDeterministicPartyPackPtBr(input);
  const seed = hashSeed(
    `${input.occasion}|${input.groupVibe}|${input.insideJokes.join("|")}|${input.playerCount}|${input.tone}`
  );
  const fallbackMoments = defaultMomentsForOccasion(input.occasion, input.groupVibe);
  const moments: string[] = [];
  for (let i = 0; i < 5; i++) {
    if (input.insideJokes.length > 0) {
      moments.push(input.insideJokes[i % input.insideJokes.length]);
    } else {
      moments.push(fallbackMoments[i]);
    }
  }
  const uniqueMomentCount = input.insideJokes.length;
  const m0 = quoteMoment(moments[0]);
  const m1 = quoteMoment(moments[1]);
  const m2 = quoteMoment(moments[2]);
  const m3 = quoteMoment(moments[3]);
  const m4 = quoteMoment(moments[4]);

  const toneProfile = {
    "cozy-pg": {
      titlePrefix: pick(["The Velvet Edition:", "Golden-Hour Salon:", "Parlor Chronicle:"], seed, 1),
      toastOpen: `Glasses raised for ${input.occasion}. Barnaby has polished the brass lamps for ${input.playerCount} favorite people — warm laughs, zero sharp elbows, and full fondness for ${m0}.`,
      roastFlavor: "gentle affection",
      gavelLabel: "Warm Applause ↔ Friendly Brass Chime",
      stakesWord: "cozy bragging rights",
      verdictLow: "Officially Forgiven Over Dessert",
      verdictHigh: "Immortalized in the Group Scrapbook",
    },
    playful: {
      titlePrefix: pick(["Tonight's Special Bill:", "The Parlor Remix:", "Live Salon Edition:"], seed, 2),
      toastOpen: `Welcome to the parlor for ${input.occasion}. With ${input.playerCount} sharp minds in the room and ${m0} still on the record, Barnaby predicts joyful chaos by card three.`,
      roastFlavor: "spirited mischief",
      gavelLabel: "Table Chuckle ↔ Standing Ovation",
      stakesWord: "uncontested living-room glory",
      verdictLow: "Dismissed With a Smirk",
      verdictHigh: "Guilty as Charged — Encore Required",
    },
    "roast-pg": {
      titlePrefix: pick(["The Comedy Docket:", "Barnaby's Friendly Roast:", "Velvet Tribunal:"], seed, 3),
      toastOpen: `Take your seats for ${input.occasion}. Barnaby checked the archives on ${m0} and ${m1} — tonight's ${input.playerCount}-seat tribunal is strictly PG, mercilessly witty, and sworn to tell the funny truth.`,
      roastFlavor: "friendly courtroom heat",
      gavelLabel: "Mild Eyebrow Raise ↔ Maximum Brass Gavel",
      stakesWord: "undisputed roast-night immunity",
      verdictLow: "Case Dismissed on Charm Alone",
      verdictHigh: "Guilty — Must Pour the Next Round",
    },
  }[input.tone];

  const pacingNote =
    input.playerCount <= 4
      ? `Intimate ${input.playerCount}-player parlor pace: pass one screen or read aloud, give 20 seconds per banter reply, and crown the table champion after all 15 cards (~12 min).`
      : input.playerCount <= 10
        ? `Classic ${input.playerCount}-player couch rotation: flip TV Big-Type on, count down 3-2-1 for simultaneous votes, and let the loudest defender argue each Hot-Take Court motion (~18 min).`
        : `Big-room ${input.playerCount}-player showrunner pace: cast to the TV, split the room into left-couch vs right-couch benches, and use rapid 10-second shout-votes on every Split Dilemma (~20 min).`;

  const packTitle = cleanText(`${toneProfile.titlePrefix} ${input.occasion}`, 110);

  // Round 1: 5 Custom Trivia cards (non-generic, varied structure, rotated answerIndex)
  const triviaSpecs: Array<{
    question: string;
    correct: string;
    decoys: [string, string, string];
    barnabyQuip: string;
  }> = [
    {
      question: `In the official ${input.occasion} folklore, what immediately follows any mention of ${m0}?`,
      correct: `At least two people shout "That is NOT how it happened!" in unison`,
      decoys: [
        `A respectful 30-second moment of silence`,
        `Someone pulls out a laminated timeline chart`,
        `Everyone calmly changes the subject to local weather`,
      ],
      barnabyQuip: `Barnaby's ledger confirms: the story of ${m0} grows 14% more dramatic every time ${input.groupVibe} retells it.`,
    },
    {
      question: `If ${input.groupVibe} published an emergency handbook for ${input.occasion}, which chapter would cover ${m1}?`,
      correct: `Chapter 1: "We Swore We Planned Ahead (And Other Tall Tales)"`,
      decoys: [
        `Appendix Z: "Minor Details Nobody Ever Brings Up"`,
        `Chapter 9: "How to Pretend Everything Went Strictly to Schedule"`,
        `Preface: "Quietly Blame the Wi-Fi and Smile"`,
      ],
      barnabyQuip: `Note for the host: whoever laughed first at ${m1} owes the table the director's commentary.`,
    },
    {
      question: `A film studio buys the rights to ${input.occasion} featuring ${m2}. What genre lands on the marquee?`,
      correct: `A heist-comedy where nobody remembers who had the original plan`,
      decoys: [
        `A hushed 4-hour minimalist art documentary`,
        `A courtroom thriller starring a suspiciously calm narrator`,
        `A musical with three unplanned costume changes`,
      ],
      barnabyQuip: `Rotten Tomatoes gave ${m2} 98% for ${toneProfile.roastFlavor} and 100% for comedic timing.`,
    },
    {
      question: `For ${input.playerCount} guests celebrating ${input.occasion}, what is the fastest way to spark a 10-minute debate about ${m3}?`,
      correct: `Ask "Be honest — who was actually in charge when that started?"`,
      decoys: [
        `Whisper the phrase once and walk calmly toward the snacks`,
        `Offer a single gold star to whoever remembers the exact date`,
        `Read the group-chat receipts from that week out loud`,
      ],
      barnabyQuip: `Barnaby recommends keeping snacks within arm's reach before reading the receipts on ${m3}.`,
    },
    {
      question: `At tonight's ${input.occasion} awards ceremony, what prize goes into the time capsule alongside ${m4}?`,
      correct: `A brass plaque reading "Against All Odds, Still Our Favorite Story"`,
      decoys: [
        `A tiny trophy engraved with "Technically Not Against the Rules"`,
        `An official voucher good for one guilt-free rematch`,
        `A framed screenshot of the best reaction face in the room`,
      ],
      barnabyQuip:
        uniqueMomentCount > 0
          ? `Five cards down and all ${uniqueMomentCount} inside jokes are officially entered into the CouchLobby Salon Chronicle.`
          : `Five cards down — your ${input.occasion} chronicle is officially warmed up for Split Dilemma.`,
    },
  ];

  const trivia: TriviaCard[] = triviaSpecs.map((spec, idx) => {
    const { options, answerIndex } = rotateOptions(spec.correct, spec.decoys, seed, idx);
    return {
      question: cleanText(spec.question, 220),
      options: [
        cleanText(options[0], 130),
        cleanText(options[1], 130),
        cleanText(options[2], 130),
        cleanText(options[3], 130),
      ],
      answerIndex,
      barnabyQuip: cleanText(spec.barnabyQuip, 210),
    };
  });

  // Round 2: 5 Split Dilemma cards (hilarious tailored A-vs-B couch dilemmas)
  const splitDilemma: SplitDilemmaCard[] = [
    {
      prompt: `Tonight at ${input.occasion}, Barnaby offers a brass time-turner for ${m0}. What does the table choose?`,
      optionA: `Replay ${m0} in slow motion with live sports commentary`,
      optionB: `Erase ${m0} from history — but lose your funniest group story forever`,
      tableTwist: `Twist: If the room splits within 1 vote, the quietest guest at the table casts the tie-breaking vote.`,
    },
    {
      prompt: `To lock in ${toneProfile.stakesWord} for ${input.groupVibe}, pick the mandatory house rule for the next hour:`,
      optionA: `Every toast must sneak in a dramatic reference to ${m1}`,
      optionB: `Nobody may mention ${m1} — anyone who slips does a 5-second victory dance`,
      tableTwist: `Twist: Voters on the losing side must invent tonight's official team slogan in 10 seconds.`,
    },
    {
      prompt: `You are planning the sequel to ${input.occasion} next year. Which bold upgrade gets your vote?`,
      optionA: `Design matching commemorative coasters celebrating ${m2}`,
      optionB: `Hire a formal herald to announce every guest's ${m2} origin story at the door`,
      tableTwist: `Twist: Poll the room — whoever grins widest while voting has to nominate the volunteer host.`,
    },
    {
      prompt: `A neighborhood newsletter asks ${input.groupVibe} for one honest quote about ${m3}. Which headline runs?`,
      optionA: `"We Would Totally Do It Again — Just With Better Snacks"`,
      optionB: `"No Comment, Except Everyone Had a Sensational Time"`,
      tableTwist: `Twist: One volunteer from Option A and one from Option B get 15 seconds to pitch their headline.`,
    },
    {
      prompt: `Final couch wager for all ${input.playerCount} players: settle the legend of ${m4} once and for all.`,
      optionA: `Award an honorary Golden Owl Medal to whoever survived ${m4} with a straight face`,
      optionB: `Make ${m4} the official tiebreaker theme for every future CouchLobby night`,
      tableTwist: `Twist: Unanimous vote? Barnaby grants the entire sofa double bragging rights for the next round.`,
    },
  ].map((card) => ({
    prompt: cleanText(card.prompt, 220),
    optionA: cleanText(card.optionA, 150),
    optionB: cleanText(card.optionB, 150),
    tableTwist: cleanText(card.tableTwist, 200),
  }));

  // Round 3: 5 Hot-Take Court cards (varied openings, clear ↔ verdict scale)
  const hotTakeCourt: HotTakeCourtCard[] = [
    {
      motion: `Order in the parlor: ${m0} was actually the highlight that made ${input.occasion} unforgettable.`,
      defenseBrief: `Without ${m0}, tonight would have been politely forgettable. Chaos is the spice of great hospitality.`,
      prosecutionCurveball: `Counter-exhibit: at least half the room aged three years during the first five minutes of ${m0}.`,
      verdictScale: `Gavel Scale: ${toneProfile.verdictLow} ↔ ${toneProfile.verdictHigh}`,
    },
    {
      motion: `Snack-law proposal: anyone in ${input.groupVibe} who brings up ${m1} after midnight owes the table pretzels.`,
      defenseBrief: `A fair statute of limitations keeps morale high and guarantees fresh pretzels before the finale.`,
      prosecutionCurveball: `Objection: ${m1} is public-domain folklore now and cannot be silenced by snack diplomacy.`,
      verdictScale: `Gavel Scale: ${toneProfile.gavelLabel}`,
    },
    {
      motion: `Should the mastermind behind ${m2} get automatic VIP seating for the rest of ${input.occasion}?`,
      defenseBrief: `Bold improvisation under pressure deserves the best cushion and prime control of the playlist.`,
      prosecutionCurveball: `Wait — was ${m2} truly "bold improvisation," or just confident bluffing that somehow worked?`,
      verdictScale: `Gavel Scale: Polite Nod ↔ Crowned Parlor Royalty`,
    },
    {
      motion: `Hear ye: ${m3} must be retired as an excuse starting tomorrow morning at 9:00 AM.`,
      defenseBrief: `New season, fresh material! Every great crew needs room for brand-new legendary blunders.`,
      prosecutionCurveball: `Exhibit B: if we retire ${m3}, half of our best inside jokes instantly lose their punchline.`,
      verdictScale: `Gavel Scale: Probation Only ↔ Permanently Framed on the Wall`,
    },
    {
      motion: `Grand Finale Ruling: This ${input.playerCount}-person jury agrees tonight's ${input.occasion} tops the infamous ${m4} chapter.`,
      defenseBrief: `Look around the room — peak company, sharp wit, and zero disastrous detours so far.`,
      prosecutionCurveball: `Final question for the jury: the night isn't over yet — what are the odds a new legend happens before midnight?`,
      verdictScale: `Gavel Scale: Recount Demanded ↔ Unanimous Hall-of-Fame Night`,
    },
  ].map((card) => ({
    motion: cleanText(card.motion, 220),
    defenseBrief: cleanText(card.defenseBrief, 200),
    prosecutionCurveball: cleanText(card.prosecutionCurveball, 200),
    verdictScale: cleanText(card.verdictScale, 140),
  }));

  return {
    packTitle,
    barnabyToast: cleanText(toneProfile.toastOpen, 280),
    pacingNote: cleanText(pacingNote, 220),
    rounds: {
      trivia,
      splitDilemma,
      hotTakeCourt,
    },
  };
}

function isSafeString(val: unknown, minLen: number, maxLen: number, locale: PartyLocale = "en"): string | null {
  let raw: string;
  if (typeof val === "string") {
    raw = val;
  } else if (Array.isArray(val) && val.length === 1 && typeof val[0] === "string") {
    raw = val.join(" ");
  } else {
    return null;
  }
  const cleaned = scrubResidualPatterns(raw, maxLen);
  if (cleaned.length < minLen) return null;
  // Cleaning or clipping can expose a new match. Discard the whole model pack if so.
  if (containsPii(cleaned) || containsUnsafeContent(cleaned)) return null;
  if (BANNED_AI_CLICHES_RE.test(cleaned)) return null;
  if (locale !== "en" && BANNED_ES_PT_CLICHES_RE.test(cleaned)) return null;
  if (locale === "es" && ES_VOSOTROS_RE.test(cleaned)) return null;
  return cleaned;
}

function parseAnswerIndex(val: unknown): number | null {
  if (typeof val === "number") {
    return Number.isInteger(val) && val >= 0 && val <= 3 ? val : null;
  }
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (!/^[0-3]$/.test(trimmed)) return null;
    return Number(trimmed);
  }
  return null;
}

function shortWordLabel(raw: string, fallback: string, maxLen = 40): string {
  const cleaned = cleanText(String(raw || "").replace(/^["'“”]+|["'“”]+$/g, ""), maxLen);
  return cleaned.length >= 2 ? cleaned : fallback;
}

export function buildLiveRoomCards(pack: PartyPack, input: PartyPackInput): LiveRoomCards {
  const locale = normalizePartyLocale(input.locale);
  const fallbackMoments = defaultMomentsForLocale(input.occasion, input.groupVibe, locale);
  const moments: string[] = [];
  for (let i = 0; i < 5; i++) {
    moments.push(input.insideJokes.length > 0 ? input.insideJokes[i % input.insideJokes.length] : fallbackMoments[i]);
  }
  const occShort = shortWordLabel(
    input.occasion,
    locale === "es" ? "Noche de Juegos" : locale === "pt-BR" ? "Noite de Jogos" : "Game Night",
    32
  );
  const vibeShort = shortWordLabel(
    input.groupVibe,
    locale === "es" ? "El Grupo" : locale === "pt-BR" ? "A Turma" : "The Crew",
    28
  );

  const witPrompts = pack.rounds.trivia.slice(0, 5).map((card, i) => {
    const q = cleanText(card.question, 110);
    if (q) return q;
    if (locale === "es") return `Escribe la excusa más graciosa para ${quoteMoment(moments[i])} en ${occShort}.`;
    if (locale === "pt-BR") return `Escreva a desculpa mais engraçada para ${quoteMoment(moments[i])} em ${occShort}.`;
    return `Write the funniest excuse for ${quoteMoment(moments[i])} at ${occShort}.`;
  });

  const dilemmas: LiveRoomDilemma[] = pack.rounds.splitDilemma.slice(0, 5).map((card) => ({
    a: cleanText(card.optionA, 96),
    b: cleanText(card.optionB, 96),
    prompt: cleanText(card.prompt, 120),
  }));

  const hotTakes = pack.rounds.hotTakeCourt.slice(0, 5).map((card) => cleanText(card.motion, 140));

  if (locale === "es") {
    const mostLikely = [
      `Más probable que mencione ${quoteMoment(moments[0])} antes de la comida`,
      `Más probable que convierta ${occShort} en una final competitiva`,
      `Más probable que defienda ${quoteMoment(moments[1])} como abogado en juicio`,
      `Más probable que llegue tarde a ${occShort} con café helado`,
      `Más probable que repita ${quoteMoment(moments[2])} esta misma noche`,
    ].map((s) => cleanText(s, 120));

    const wordPairs: LiveRoomWordPair[] = [
      {
        category: occShort,
        majority: shortWordLabel(moments[0], "Leyenda del grupo", 36),
        decoy: shortWordLabel(moments[1], "Giro inesperado", 36),
        majClues: [`Un clásico de ${occShort}`, `Cada quien tiene su versión`, `Risa segura en la mesa`],
        decClues: [`Ocurre el doble de rápido`, `Prima más caótica`, `Suele pasar tras las 9 p. m.`],
      },
      {
        category: vibeShort,
        majority: shortWordLabel(moments[2], "Chiste interno", 36),
        decoy: shortWordLabel(moments[3], "Comodín", 36),
        majClues: [`Energía pura de ${vibeShort}`, `Sigue vivo en el chat grupal`, `Todos captan la referencia`],
        decClues: [`Siempre abre debate`, `Aparece justo a tiempo`, `Imposible no reírse`],
      },
      {
        category: "Noche de Sala",
        majority: "Discurso de Victoria",
        decoy: "Ronda de Desempate",
        majClues: [`Incluye pausa dramática`, `Mejor con botanas cerca`, `Orgullo del grupo asegurado`],
        decClues: [`Duelo relámpago`, `Cambia el marcador`, `Nervios en el sofá`],
      },
      {
        category: "Hábitos de Mesa",
        majority: "Asalto a Botanas",
        decoy: "Cambio de Canción",
        majClues: [`Pasa entre rondas`, `Misión silenciosa a la cocina`, `Plato vacío misterioso`],
        decClues: [`¿Quién cambió la música?`, `Coro nostálgico sorpresa`, `Guerra por la playlist`],
      },
      {
        category: "Roles del Grupo",
        majority: "Juez de Reglas",
        decoy: "Maestro del Blef",
        majClues: [`Lee la letra chica`, `Cuida cada punto`, `Ama las aclaraciones`],
        decClues: [`Cero dudas`, `Cara de póquer`, `Convence a toda la mesa`],
      },
    ];

    const drawWords = [
      ...moments.map((m) => shortWordLabel(m, "Trofeo de Fiesta", 32)),
      "Martillo Dorado",
      "Corona del Sofá",
      "Botana Nocturna",
    ].slice(0, 8);

    const categories = [
      `Frases que se oyen en ${occShort}`,
      `Excusas para ${shortWordLabel(moments[0], "llegar tarde", 28)}`,
      `Botanas dignas de ${vibeShort}`,
      `Premios que daría Barnaby`,
      `Canciones que levantan la fiesta`,
    ].map((c) => cleanText(c, 64));

    return {
      deckName: cleanText(pack.packTitle, 64),
      tone: input.tone,
      witPrompts,
      dilemmas,
      hotTakes,
      mostLikely,
      wordPairs,
      drawWords,
      categories,
    };
  }

  if (locale === "pt-BR") {
    const mostLikely = [
      `Mais provável de puxar ${quoteMoment(moments[0])} antes dos petiscos`,
      `Mais provável de transformar ${occShort} em final de campeonato`,
      `Mais provável de defender ${quoteMoment(moments[1])} como advogado`,
      `Mais provável de chegar atrasado a ${occShort} com café gelado`,
      `Mais provável de repetir ${quoteMoment(moments[2])} hoje mesmo`,
    ].map((s) => cleanText(s, 120));

    const wordPairs: LiveRoomWordPair[] = [
      {
        category: occShort,
        majority: shortWordLabel(moments[0], "Lenda da turma", 36),
        decoy: shortWordLabel(moments[1], "Reviravolta", 36),
        majClues: [`Clássico de ${occShort}`, `Cada pessoa tem uma versão`, `Risada garantida na roda`],
        decClues: [`Acontece bem mais rápido`, `Versão mais caótica`, `Costuma rolar depois das 21h`],
      },
      {
        category: vibeShort,
        majority: shortWordLabel(moments[2], "Piada interna", 36),
        decoy: shortWordLabel(moments[3], "Carta surpresa", 36),
        majClues: [`Energia total de ${vibeShort}`, `Sempre volta no grupo`, `Dispensa explicação`],
        decClues: [`Sempre gera debate`, `Chega na hora certa`, `Impossível segurar o riso`],
      },
      {
        category: "Noite na Sala",
        majority: "Discurso de Campeão",
        decoy: "Rodada de Desempate",
        majClues: [`Pausa dramática incluída`, `Melhor com petisco na mão`, `Glória garantida na sala`],
        decClues: [`Duelo relâmpago`, `Vira o placar`, `Coração acelerado no sofá`],
      },
      {
        category: "Costumes da Roda",
        majority: "Ataque aos Petiscos",
        decoy: "Troca de Playlist",
        majClues: [`Rola entre rodadas`, `Missão discreta na cozinha`, `Tigela vazia misteriosa`],
        decClues: [`Quem mudou a música?`, `Refrão nostálgico surpresa`, `Disputa pelo som`],
      },
      {
        category: "Perfis da Turma",
        majority: "Fiscal de Regras",
        decoy: "Rei do Blefe",
        majClues: [`Lê cada detalhe`, `Defende cada ponto`, `Conhece o regulamento`],
        decClues: [`Zero hesitação`, `Cara de paisagem`, `Convence a sala inteira`],
      },
    ];

    const drawWords = [
      ...moments.map((m) => shortWordLabel(m, "Troféu da Festa", 32)),
      "Martelo Dourado",
      "Coroa do Sofá",
      "Lanche da Madrugada",
    ].slice(0, 8);

    const categories = [
      `Coisas ouvidas em ${occShort}`,
      `Desculpas para ${shortWordLabel(moments[0], "chegar atrasado", 28)}`,
      `Petiscos dignos de ${vibeShort}`,
      `Prêmios que o Barnaby daria`,
      `Músicas que salvam a festa`,
    ].map((c) => cleanText(c, 64));

    return {
      deckName: cleanText(pack.packTitle, 64),
      tone: input.tone,
      witPrompts,
      dilemmas,
      hotTakes,
      mostLikely,
      wordPairs,
      drawWords,
      categories,
    };
  }

  const mostLikely = [
    `Most likely to bring up ${quoteMoment(moments[0])} before the appetizers arrive`,
    `Most likely to turn ${occShort} into a friendly championship rematch`,
    `Most likely to defend ${quoteMoment(moments[1])} like a courtroom lawyer`,
    `Most likely to arrive late to ${occShort} holding iced coffee`,
    `Most likely to accidentally start ${quoteMoment(moments[2])} all over again`,
  ].map((s) => cleanText(s, 120));

  const wordPairs: LiveRoomWordPair[] = [
    {
      category: occShort,
      majority: shortWordLabel(moments[0], "Party Legend", 36),
      decoy: shortWordLabel(moments[1], "Plot Twist", 36),
      majClues: [`A classic ${occShort} callback`, `Everyone has a different version`, `Guaranteed table laugh`],
      decClues: [`Happens twice as fast`, `Slightly more chaotic cousin`, `Usually starts after 9 PM`],
    },
    {
      category: vibeShort,
      majority: shortWordLabel(moments[2], "Inside Joke", 36),
      decoy: shortWordLabel(moments[3], "Wild Card", 36),
      majClues: [`Peak ${vibeShort} energy`, `Still discussed in group chat`, `Needs zero context for vets`],
      decClues: [`Always sparks a debate`, `Happens right on cue`, `Impossible to keep a straight face`],
    },
    {
      category: "Parlor Night",
      majority: "Victory Speech",
      decoy: "Tiebreaker Round",
      majClues: [`Dramatic pause included`, `Best held with snacks`, `Bragging rights locked`],
      decClues: [`One sudden showdown`, `Changes the scoreboard`, `Hands start shaking`],
    },
    {
      category: "Table Habits",
      majority: "Snack Raid",
      decoy: "Playlist Hijack",
      majClues: [`Happens between rounds`, `Quiet kitchen mission`, `Empty bowl culprit`],
      decClues: [`Wait who changed the song`, `Sudden throwback chorus`, `Aux cord politics`],
    },
    {
      category: "Guest Roles",
      majority: "Rule Lawyer",
      decoy: "Smooth Bluffer",
      majClues: [`Reads the fine print`, `Loves technicalities`, `Defends every point`],
      decClues: [`Zero hesitation`, `Poker face master`, `Makes wild claims sound real`],
    },
  ];

  const drawWords = [
    ...moments.map((m) => shortWordLabel(m, "Party Trophy", 32)),
    "Brass Gavel",
    "Couch Crown",
    "Midnight Snack",
  ].slice(0, 8);

  const categories = [
    `Things heard at ${occShort}`,
    `Excuses for ${shortWordLabel(moments[0], "running late", 28)}`,
    `Snacks worthy of ${vibeShort}`,
    `Awards barnaby would hand out`,
    `Songs that save a quiet room`,
  ].map((c) => cleanText(c, 64));

  return {
    deckName: cleanText(pack.packTitle, 64),
    tone: input.tone,
    witPrompts,
    dilemmas,
    hotTakes,
    mostLikely,
    wordPairs,
    drawWords,
    categories,
  };
}

export function validatePartyPack(raw: unknown, locale: PartyLocale = "en"): PartyPack | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  const packTitle = isSafeString(obj.packTitle, 4, 110, locale);
  const barnabyToast = isSafeString(obj.barnabyToast, 12, 280, locale);
  const pacingNote = isSafeString(obj.pacingNote, 10, 220, locale);
  if (!packTitle || !barnabyToast || !pacingNote) return null;

  const rounds = obj.rounds as Record<string, unknown> | undefined;
  if (!rounds || typeof rounds !== "object" || Array.isArray(rounds)) return null;

  if (!Array.isArray(rounds.trivia) || rounds.trivia.length !== 5) return null;
  if (!Array.isArray(rounds.splitDilemma) || rounds.splitDilemma.length !== 5) return null;
  if (!Array.isArray(rounds.hotTakeCourt) || rounds.hotTakeCourt.length !== 5) return null;

  const trivia: TriviaCard[] = [];
  for (const item of rounds.trivia) {
    if (!item || typeof item !== "object" || Array.isArray(item)) return null;
    const card = item as Record<string, unknown>;
    const question = isSafeString(card.question, 8, 220, locale);
    const barnabyQuip = isSafeString(card.barnabyQuip, 6, 210, locale);
    if (!question || !barnabyQuip) return null;
    if (!Array.isArray(card.options) || card.options.length !== 4) return null;
    const opts: string[] = [];
    for (const o of card.options) {
      const safeOpt = isSafeString(o, 2, 140, locale);
      if (!safeOpt) return null;
      opts.push(safeOpt);
    }
    const idx = parseAnswerIndex(card.answerIndex);
    if (idx === null) return null;
    trivia.push({
      question,
      options: [opts[0], opts[1], opts[2], opts[3]],
      answerIndex: idx,
      barnabyQuip,
    });
  }

  const splitDilemma: SplitDilemmaCard[] = [];
  for (const item of rounds.splitDilemma) {
    if (!item || typeof item !== "object" || Array.isArray(item)) return null;
    const card = item as Record<string, unknown>;
    const prompt = isSafeString(card.prompt, 8, 220, locale);
    const optionA = isSafeString(card.optionA, 3, 150, locale);
    const optionB = isSafeString(card.optionB, 3, 150, locale);
    const tableTwist = isSafeString(card.tableTwist, 6, 200, locale);
    if (!prompt || !optionA || !optionB || !tableTwist) return null;
    splitDilemma.push({ prompt, optionA, optionB, tableTwist });
  }

  const hotTakeCourt: HotTakeCourtCard[] = [];
  for (const item of rounds.hotTakeCourt) {
    if (!item || typeof item !== "object" || Array.isArray(item)) return null;
    const card = item as Record<string, unknown>;
    const motion = isSafeString(card.motion, 8, 220, locale);
    const defenseBrief = isSafeString(card.defenseBrief, 6, 200, locale);
    const prosecutionCurveball = isSafeString(card.prosecutionCurveball, 6, 200, locale);
    const verdictScale = isSafeString(card.verdictScale, 6, 140, locale);
    if (!motion || !defenseBrief || !prosecutionCurveball || !verdictScale) return null;
    hotTakeCourt.push({ motion, defenseBrief, prosecutionCurveball, verdictScale });
  }

  const validatedPack: PartyPack = {
    packTitle,
    barnabyToast,
    pacingNote,
    rounds: { trivia, splitDilemma, hotTakeCourt },
  };
  if (hasEnglishLeakage(validatedPack, locale)) return null;
  return validatedPack;
}

function resolveLlmConfig(
  env: AiPartyPackEnv
): { apiKey: string; baseUrl: string; model: string; fallbackModel?: string } | null {
  const aiKey = typeof env.AI_API_KEY === "string" ? env.AI_API_KEY.trim() : "";
  const openAiKey = typeof env.OPENAI_API_KEY === "string" ? env.OPENAI_API_KEY.trim() : "";
  const deepSeekKey = typeof env.DEEPSEEK_API_KEY === "string" ? env.DEEPSEEK_API_KEY.trim() : "";
  const apiKey = aiKey || openAiKey || deepSeekKey;
  if (!apiKey) return null;

  const isDeepSeekDefault = !aiKey && !openAiKey && Boolean(deepSeekKey);
  const rawBase =
    typeof env.AI_BASE_URL === "string" && env.AI_BASE_URL.trim()
      ? env.AI_BASE_URL.trim()
      : isDeepSeekDefault
        ? "https://api.deepseek.com/v1"
        : "https://api.openai.com/v1";
  const baseUrl = rawBase.replace(/\/+$/, "");
  const model =
    typeof env.AI_MODEL === "string" && env.AI_MODEL.trim()
      ? env.AI_MODEL.trim()
      : baseUrl.includes("deepseek")
        ? "deepseek-chat"
        : "gpt-4o-mini";
  const rawFallback = typeof env.AI_FALLBACK_MODEL === "string" ? env.AI_FALLBACK_MODEL.trim() : "";
  const fallbackModel = rawFallback && rawFallback !== model ? rawFallback : undefined;

  return { apiKey, baseUrl, model, fallbackModel };
}

const SYSTEM_PROMPT_ES = [
  "Eres Barnaby, el anfitrión cómico de CouchLobby. Escribe TODO el contenido natural en español latinoamericano neutro y cercano (usa tú y ustedes; PROHIBIDO usar vosotros o formas de España como conectad, abrid, elegid, móvil o portátil).",
  "Devuelve UN solo objeto JSON minificado válido para un paquete de 15 cartas con las MISMAS claves JSON en inglés exactas. Cero bloques markdown ni texto extra.",
  "PRESUPUESTO CONCISO (~20% MÁS ÁGIL PARA LEER EN VOZ ALTA):",
  "- packTitle <=8 palabras; barnabyToast y pacingNote <=20 palabras cada uno.",
  "- trivia: question <=15 palabras; 4 options de 3-7 palabras; answerIndex entero 0..3; barnabyQuip <=13 palabras.",
  "- splitDilemma: prompt <=15 palabras; optionA y optionB <=10 palabras; tableTwist <=13 palabras.",
  "- hotTakeCourt: motion <=15 palabras; defenseBrief y prosecutionCurveball <=13 palabras; verdictScale <=7 palabras usando ' ↔ ' o ' vs. ' (nunca '<->').",
  "HUMOR AUTÉNTICO Y CERO INGLÉS EN VALORES:",
  "- Integra los chistes internos con giros divertidos y variados; nunca repitas la misma frase de apertura en una ronda.",
  "- Cero oraciones en inglés en los valores de texto. 100% PG familiar, cero PII, cero clichés de IA (sumergirse, revolucionar, sin fisuras, tapiz, desbloquear el poder).",
  'EXACT JSON SHAPE: {"packTitle":string,"barnabyToast":string,"pacingNote":string,"rounds":{"trivia":[5 items of {"question":string,"options":[4 strings],"answerIndex":0..3,"barnabyQuip":string}],"splitDilemma":[5 items of {"prompt":string,"optionA":string,"optionB":string,"tableTwist":string}],"hotTakeCourt":[5 items of {"motion":string,"defenseBrief":string,"prosecutionCurveball":string,"verdictScale":string}]}}.',
].join("\n");

const SYSTEM_PROMPT_PT_BR = [
  "Você é Barnaby, o apresentador bem-humorado do CouchLobby. Escreva TODO o conteúdo natural em português do Brasil autêntico e leve (use você e vocês, clima natural de resenha/turma; PROIBIDO usar português de Portugal como telemóvel, ecrã ou descarregar).",
  "Retorne UM único objeto JSON minificado válido para um pacote de 15 cartas mantendo EXATAMENTE as mesmas chaves JSON em inglês. Sem cercas markdown nem texto extra.",
  "ORÇAMENTO CONCISO (~20% MAIS ÁGIL PARA LER EM VOZ ALTA):",
  "- packTitle <=8 palavras; barnabyToast e pacingNote <=20 palavras cada.",
  "- trivia: question <=15 palavras; 4 options de 3-7 palavras; answerIndex inteiro 0..3; barnabyQuip <=13 palavras.",
  "- splitDilemma: prompt <=15 palavras; optionA e optionB <=10 palavras; tableTwist <=13 palavras.",
  "- hotTakeCourt: motion <=15 palavras; defenseBrief e prosecutionCurveball <=13 palavras; verdictScale <=7 palavras usando ' ↔ ' ou ' vs. ' (nunca '<->').",
  "HUMOR AUTÊNTICO E ZERO INGLÊS NOS VALORES:",
  "- Transforme cada piada interna em contraste engraçado e variado; nunca repita a mesma abertura dentro da mesma rodada.",
  "- Zero frases em inglês nos valores de texto. 100% PG família, zero PII, zero clichês de IA (mergulhar na tapeçaria, revolucionar, desbloquear o poder, perfeitamente integrado).",
  'EXACT JSON SHAPE: {"packTitle":string,"barnabyToast":string,"pacingNote":string,"rounds":{"trivia":[5 items of {"question":string,"options":[4 strings],"answerIndex":0..3,"barnabyQuip":string}],"splitDilemma":[5 items of {"prompt":string,"optionA":string,"optionB":string,"tableTwist":string}],"hotTakeCourt":[5 items of {"motion":string,"defenseBrief":string,"prosecutionCurveball":string,"verdictScale":string}]}}.',
].join("\n");

function buildLlmPrompts(input: PartyPackInput): { system: string; user: string } {
  const locale = normalizePartyLocale(input.locale);
  const toneGuide =
    input.tone === "cozy-pg"
      ? "Cozy PG: warm, affectionate, celebratory, gentle humor, zero bite."
      : input.tone === "roast-pg"
        ? "Friendly Roast (PG): sharp comedic banter, theatrical parlor courtroom flair, witty teasing — strictly PG and kind-hearted."
        : "Playful Chaos: lively living-room mischief, unexpected twists, high-laugh debate prompts, PG-safe.";

  // KV-Cache friendly 100% static system prefix per locale (concise comedy direction v2.1)
  const system =
    locale === "es"
      ? SYSTEM_PROMPT_ES
      : locale === "pt-BR"
        ? SYSTEM_PROMPT_PT_BR
        : [
            "You are Barnaby, the sharp live-comedy writer and brass-owl host of CouchLobby's Grand Game Salon.",
            "Output ONE valid minified JSON object for a 15-card party pack matching the exact schema. Zero markdown fences or extra text.",
            "CONCISE CARD BUDGET (~20% TIGHTER, FAST READ-ALOUD):",
            "- Keep every line punchy and brief: packTitle <=8 words; barnabyToast & pacingNote <=20 words each.",
            "- trivia: question <=15 words; each of 4 options 3-7 words; answerIndex integer 0..3; barnabyQuip <=13 words.",
            "- splitDilemma: prompt <=15 words; optionA & optionB <=10 words each; tableTwist <=13 words.",
            "- hotTakeCourt: motion <=15 words; defenseBrief & prosecutionCurveball <=13 words each; verdictScale <=7 words using ' ↔ ' or ' vs. ' (never '<->').",
            "COMEDY CRAFT (ANTI-TEMPLATE):",
            "- Twist every inside-joke tag into a specific comedic contrast or absurd escalation; never use fill-in-the-blank stems.",
            "- Vary openings across all 5 cards in EVERY round — never repeat an opening phrase twice in one round.",
            "- Tailor pacing and banter to the player count (intimate sofa vs big crowd). Use plain strings for all text fields.",
            "SAFETY & ANTI-CLICHE:",
            "- 100% PG-safe, zero PII (no emails, phones, URLs, addresses).",
            "- BANNED WORDS (never use): delve, tapestry, vibrant, embark, elevate, seamless, seamlessly, unlock the power, revolutionize, game-changer, testament, symphony, unleash, streamline, synergy, in today's fast-paced.",
            'EXACT JSON SHAPE: {"packTitle":string,"barnabyToast":string,"pacingNote":string,"rounds":{"trivia":[5 items of {"question":string,"options":[4 strings],"answerIndex":0..3,"barnabyQuip":string}],"splitDilemma":[5 items of {"prompt":string,"optionA":string,"optionB":string,"tableTwist":string}],"hotTakeCourt":[5 items of {"motion":string,"defenseBrief":string,"prosecutionCurveball":string,"verdictScale":string}]}}.',
          ].join("\n");

  const user = JSON.stringify({
    locale,
    toneDirection: toneGuide,
    occasion: input.occasion,
    groupVibe: input.groupVibe,
    insideJokes: input.insideJokes,
    playerCount: input.playerCount,
    tone: input.tone,
  });

  return { system, user };
}

function extractJsonContent(rawText: string): unknown {
  const trimmed = rawText.trim();
  const unfenced = trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  try {
    return JSON.parse(unfenced);
  } catch (err) {
    const firstBrace = unfenced.indexOf("{");
    const lastBrace = unfenced.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(unfenced.slice(firstBrace, lastBrace + 1));
    }
    throw err;
  }
}

async function requestLlmPack(
  cfg: { apiKey: string; baseUrl: string },
  model: string,
  system: string,
  user: string,
  timeoutMs: number,
  fetchImpl: typeof fetch,
  locale: PartyLocale
): Promise<PartyPack | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetchImpl(`${cfg.baseUrl}/chat/completions`, {
      method: "POST",
      signal: controller.signal,
      headers: {
        authorization: `Bearer ${cfg.apiKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: 0.85,
        max_tokens: LLM_MAX_TOKENS,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      }),
    });

    if (!res.ok) return null;
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = data?.choices?.[0]?.message?.content;
    if (typeof content !== "string" || !content.trim()) return null;
    const parsed = extractJsonContent(content);
    return validatePartyPack(parsed, locale);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function tryGenerateWithLlm(
  input: PartyPackInput,
  env: AiPartyPackEnv,
  fetchImpl: typeof fetch
): Promise<PartyPack | null> {
  const cfg = resolveLlmConfig(env);
  if (!cfg) return null;

  const locale = normalizePartyLocale(input.locale);
  const { system, user } = buildLlmPrompts(input);
  const startedAt = Date.now();
  const primary = await requestLlmPack(cfg, cfg.model, system, user, LLM_TIMEOUT_MS, fetchImpl, locale);
  if (primary || !cfg.fallbackModel) return primary;

  const elapsed = Math.max(0, Date.now() - startedAt);
  const fallbackTimeoutMs = Math.min(LLM_TIMEOUT_MS, Math.max(8_000, LLM_TIMEOUT_MS - elapsed));
  return await requestLlmPack(cfg, cfg.fallbackModel, system, user, fallbackTimeoutMs, fetchImpl, locale);
}

export async function handleAiPartyPack(
  request: Request,
  env: AiPartyPackEnv,
  fetchImpl: typeof fetch = globalThis.fetch
): Promise<Response> {
  if (request.method !== "POST") {
    return apiJson(
      { ok: false, error: "Method not allowed. Send a POST request with your party brief." },
      405,
      { allow: "POST" }
    );
  }

  if (!isSameOriginAllowed(request)) {
    return apiJson({ ok: false, code: "FORBIDDEN_ORIGIN", error: "Cross-origin requests are not allowed." }, 403);
  }

  const contentType = (request.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  if (contentType !== "application/json") {
    return apiJson(
      { ok: false, code: "UNSUPPORTED_MEDIA_TYPE", error: "Content-Type must be application/json." },
      415
    );
  }

  const rateCheck = withinRateLimit(request.headers);
  if (!rateCheck.allowed) {
    return apiJson(
      { ok: false, code: "RATE_LIMITED", error: "Too many packs dealt in a minute. Wait a moment and deal again." },
      429,
      { "retry-after": String(rateCheck.retryAfterSec) }
    );
  }

  let rawBody: string;
  try {
    rawBody = await readBoundedBody(request, MAX_BODY_BYTES);
  } catch (err) {
    const tooLarge = err instanceof RangeError;
    return apiJson(
      {
        ok: false,
        code: tooLarge ? "PAYLOAD_TOO_LARGE" : "INVALID_BODY",
        error: tooLarge ? "Party brief exceeds the 8 KB limit." : "Invalid request body.",
      },
      tooLarge ? 413 : 400
    );
  }

  let parsedBody: unknown;
  try {
    parsedBody = rawBody ? JSON.parse(rawBody) : null;
  } catch {
    return apiJson({ ok: false, code: "INVALID_JSON", error: "Invalid JSON payload." }, 400);
  }

  const validated = sanitizeAndValidateInput(parsedBody);
  if (!validated.ok) {
    return apiJson({ ok: false, code: validated.code, error: validated.error }, validated.status);
  }

  const locale = normalizePartyLocale(validated.input.locale);
  const aiPack = await tryGenerateWithLlm(validated.input, env, fetchImpl);
  const mode: "ai" | "deterministic" = aiPack ? "ai" : "deterministic";
  const pack = aiPack ?? generateDeterministicPartyPack(validated.input);
  const liveRoomCards = buildLiveRoomCards(pack, validated.input);

  const responsePayload: AiPartyPackSuccess = {
    ok: true,
    mode,
    locale,
    generatedAt: new Date().toISOString(),
    inputEcho: validated.input,
    pack,
    liveRoomCards,
  };

  return apiJson(responsePayload, 200);
}
