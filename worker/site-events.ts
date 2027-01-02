// CouchLobby measures anonymous counts only. No browser identifier is stored.
export interface SiteEventEnv {
  DB?: {
    prepare(sql: string): {
      bind(...values: string[]): { run(): Promise<{ success?: boolean }> };
    };
  };
  ENVIRONMENT?: string;
  SHIPSITE_PREVIEW_ORIGIN?: string;
  SHIPSITE_VERSION_ID?: string;
  CF_VERSION_METADATA?: {
    id?: string;
    tag?: string;
  };
}

const PRODUCTION_ORIGIN = 'https://couchlobby.com';
const MAX_BYTES = 4096;
const EVENT_NAMES = new Set([
  'page_view',
  'task_start',
  'task_complete',
  'task_error',
  'export',
  'pricing_view',
  'sample_open',
  'checkout_click',
  'auth_wall_hit',
  'waffo_redirect',
  'pricing_exit_survey',
]);
const PRICING_FUNNEL_EVENTS = new Set([
  'pricing_view',
  'sample_open',
  'checkout_click',
  'auth_wall_hit',
  'waffo_redirect',
  'pricing_exit_survey',
]);
const ERROR_REASONS = new Set(['engine_unavailable', 'engine_mount_failed']);
const EXIT_SURVEY_REASONS = new Set([
  'too_expensive',
  'want_sample',
  'no_google_login',
  'one_time_only',
  'just_browsing',
]);
const ALLOWED_SKUS = new Set(['weekend']);
const ALLOWED_SURFACES = new Set([
  'pricing_page',
  'host_pass_modal',
  'post_round1',
  'ai_pack',
  'account_checkout',
]);
const CAMPAIGN_KEYS = new Set(['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']);
const ENVELOPE_KEYS = new Set(['name', 'path', 'props', 'sid']);
const VERSION = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/;

export function resolveSiteVersionId(env?: SiteEventEnv): string | undefined {
  const explicit = typeof env?.SHIPSITE_VERSION_ID === 'string' ? env.SHIPSITE_VERSION_ID.trim() : '';
  if (explicit && VERSION.test(explicit)) return explicit;
  const cfId = typeof env?.CF_VERSION_METADATA?.id === 'string'
    ? env.CF_VERSION_METADATA.id.replace(/[^a-zA-Z0-9]/g, '').slice(0, 12)
    : '';
  if (cfId) {
    const derived = 'ver_' + cfId;
    if (VERSION.test(derived)) return derived;
  }
  return undefined;
}

type JsonRecord = Record<string, unknown>;
type Props = Record<string, string | number | boolean>;

function isRecord(value: unknown): value is JsonRecord {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function reply(status: number): Response {
  return new Response(null, {
    status,
    headers: {
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      'x-couchlobby-version': '15.0.0',
      ...(status === 405 ? { allow: 'POST' } : {}),
    },
  });
}

// Bounded, isolate-local rate limits. Keys are transient and never enter D1.
const buckets = new Map<string, { until: number; count: number }>();
function withinLimit(headers: Headers): boolean {
  const now = Date.now();
  const qa = headers.get('x-shipsite-qa-visit');
  const key = qa && /^[a-zA-Z0-9_-]{1,96}$/.test(qa)
    ? 'qa:' + qa
    : 'ip:' + (headers.get('cf-connecting-ip') || 'unknown').slice(0, 64);
  const current = buckets.get(key);
  if (current && current.until > now) {
    if (current.count >= 120) return false;
    current.count++;
    return true;
  }
  if (buckets.size >= 4096) {
    for (const [id, bucket] of buckets) {
      if (bucket.until <= now) buckets.delete(id);
    }
    if (buckets.size >= 4096 && !buckets.has(key)) return false;
  }
  buckets.set(key, { until: now + 60000, count: 1 });
  return true;
}

async function readEvent(request: Request, limit = MAX_BYTES): Promise<unknown> {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const bytes = new Uint8Array(limit);
  let length = 0;
  try {
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) break;
      if (chunk.value.byteLength > limit - length) {
        await reader.cancel();
        throw new RangeError('Body too large');
      }
      bytes.set(chunk.value, length);
      length += chunk.value.byteLength;
    }
  } finally {
    reader.releaseLock();
  }
  return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(0, length)));
}

const FUNNEL_SURFACE_VARIANTS: Record<string, string> = {
  page: 'weekend_card_v1',
  panel: 'weekend_lobby_v1',
  post_round1: 'weekend_post_round1_v1',
  ai_pack: 'weekend_ai_pack_v1',
  pricing: 'weekend_pricing_v1',
};

const FUNNEL_EVENT_RULES: Record<string, {
  surfaces: Set<string>;
  ctaKinds?: Record<string, Set<string>>;
}> = {
  paywall_impression: {
    surfaces: new Set(['page', 'panel']),
  },
  paywall_cta_click: {
    surfaces: new Set(['page', 'panel', 'post_round1', 'ai_pack', 'pricing']),
    ctaKinds: {
      page: new Set(['nav_pricing_click']),
      panel: new Set(['buy_cta_click']),
      post_round1: new Set(['buy_cta_click', 'free_continue']),
      ai_pack: new Set(['buy_cta_click', 'free_continue']),
      pricing: new Set(['nav_pricing_click', 'buy_cta_click', 'free_continue']),
    },
  },
  post_round1_host_card_impression: {
    surfaces: new Set(['post_round1']),
  },
  joke_live_preview_typed: {
    surfaces: new Set(['post_round1']),
  },
  ai_pack_push_prompt_impression: {
    surfaces: new Set(['ai_pack']),
  },
};

// HLO-379 / Wave 3 Weekend Pass funnel milestones. A login or JSON checkout URL is not evidence of
// checkout_redirect; that and purchase_confirmed are server-only milestones.
export async function handleFunnel(request: Request, env: SiteEventEnv): Promise<Response> {
  if (request.method !== 'POST') return reply(405);
  const url = new URL(request.url);
  const headers = request.headers;
  const production = env.ENVIRONMENT === 'production' && url.origin === PRODUCTION_ORIGIN;
  const isolated = (env.ENVIRONMENT === 'preview' || env.ENVIRONMENT === 'local') &&
    url.origin === env.SHIPSITE_PREVIEW_ORIGIN && url.origin !== PRODUCTION_ORIGIN;
  if ((!production && !isolated) || url.search || headers.get('origin') !== url.origin ||
      (headers.has('host') && headers.get('host')?.toLowerCase() !== url.host) ||
      (headers.has('sec-fetch-site') && headers.get('sec-fetch-site') !== 'same-origin') ||
      headers.get('x-shipsite-analytics-consent') !== '1' || headers.get('sec-gpc') === '1' ||
      /^(1|yes)$/i.test(headers.get('dnt') || '') || headers.has('cookie') || headers.has('referer')) return reply(403);
  if (production && (headers.has('x-shipsite-probe') || headers.has('x-shipsite-qa-visit') ||
      /HeadlessChrome|HeadlessShell|Playwright|Puppeteer|WebDriver|Selenium/i.test(headers.get('user-agent') || ''))) return reply(403);
  if (!withinLimit(headers)) return reply(429);
  if (!/^(?:text\/plain|application\/json)(?:;|$)/i.test(headers.get('content-type') || '')) return reply(415);
  if (Number(headers.get('content-length')) > 256) return reply(413);
  let hit: unknown;
  try {
    hit = await readEvent(request, 256);
  } catch (error) {
    return reply(error instanceof RangeError ? 413 : 400);
  }
  if (!isRecord(hit) || hit.v !== 1 || typeof hit.event !== 'string' || typeof hit.surface !== 'string') return reply(400);
  const { surface, event } = hit;
  const rule = FUNNEL_EVENT_RULES[event];
  const variant = FUNNEL_SURFACE_VARIANTS[surface];
  if (!rule || !variant || !rule.surfaces.has(surface)) return reply(400);
  const allowedKinds = rule.ctaKinds?.[surface];
  const click = Boolean(allowedKinds);
  const kind = click ? (typeof hit.cta_kind === 'string' ? hit.cta_kind : '') : '';
  if (click && !allowedKinds!.has(kind)) return reply(400);
  if (Object.keys(hit).length !== (click ? 4 : 3)) return reply(400);
  if (!env.DB) return reply(503);
  try {
    // The site has a dedicated DB. Attribute the only approved SKU/variant
    // here, never from a browser-supplied plan or a visitor's URL.
    const result = await env.DB.prepare(`
      INSERT INTO weekend_funnel_daily (day, release, variant, event, surface, cta_kind, hits)
      VALUES (date('now', '+8 hours'), 'weekend_v1', ?, ?, ?, ?, 1)
      ON CONFLICT(day, release, variant, event, surface, cta_kind) DO UPDATE SET hits = hits + 1
    `).bind(variant, event, surface, kind).run();
    return reply(result.success === false ? 503 : 204);
  } catch { return reply(503); }
}

function campaignLabel(key: string, value: unknown): value is string {
  if (typeof value !== 'string' || /[0-9]{7}|[a-f0-9]{16}/i.test(value)) return false;
  if (key === 'utm_content') return /^ss_[a-z0-9]{1,24}$/.test(value);
  return /^[a-z][a-z0-9_-]{0,31}$/i.test(value) || (key === 'utm_source' && value === 'chatgpt.com');
}

function validatedProps(name: string, raw: JsonRecord, forcedProbe: boolean): Props | null {
  const props: Props = {};
  for (const [key, value] of Object.entries(raw)) {
    if (key === 'probe') {
      if (value !== 1 && value !== true && value !== 0 && value !== false) return null;
      if (value === 1 || value === true) props.probe = 1;
    } else if (key === 'site_version_id') {
      if (typeof value !== 'string' || !VERSION.test(value)) return null;
      props.site_version_id = value;
    } else if (key === 'entrance' && name === 'page_view' && value === true) {
      props.entrance = true;
    } else if (CAMPAIGN_KEYS.has(key) && name === 'page_view' && raw.entrance === true) {
      if (!campaignLabel(key, value)) return null;
      props[key] = value;
    } else if (key === 'retry' && name === 'task_start' && value === true) {
      props.retry = true;
    } else if (key === 'reason' && name === 'task_error' && typeof value === 'string' && ERROR_REASONS.has(value)) {
      props.reason = value;
    } else if (key === 'reason' && name === 'pricing_exit_survey' && typeof value === 'string' && EXIT_SURVEY_REASONS.has(value)) {
      props.reason = value;
    } else if (key === 'sku' && PRICING_FUNNEL_EVENTS.has(name) && typeof value === 'string' && ALLOWED_SKUS.has(value)) {
      props.sku = value;
    } else if (key === 'surface' && PRICING_FUNNEL_EVENTS.has(name) && typeof value === 'string' && ALLOWED_SURFACES.has(value)) {
      props.surface = value;
    } else {
      return null;
    }
  }
  if (name === 'task_error' && !props.reason) return null;
  if (name === 'pricing_exit_survey' && !props.reason) return null;
  if (forcedProbe) props.probe = 1;
  return props;
}

function eventId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return 'evt_' + Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

export async function handleSiteEvent(
  request: Request,
  env: SiteEventEnv,
  knownPath: (path: string) => boolean,
): Promise<Response> {
  if (request.method !== 'POST') return reply(405);
  const url = new URL(request.url);
  const headers = request.headers;
  const production = url.origin === PRODUCTION_ORIGIN;
  // Never infer a preview host from a visitor-controlled header or a version id.
  // Only the isolated preview runtime may supply its exact hosted origin and local DB.
  const isolated = env.ENVIRONMENT === 'preview' || env.ENVIRONMENT === 'local';
  const localLoopback = env.ENVIRONMENT === 'local' && url.protocol === 'http:' &&
    (url.hostname === '127.0.0.1' || url.hostname === 'localhost');
  const preview = !production && isolated && (url.protocol === 'https:' || localLoopback) &&
    !!env.SHIPSITE_PREVIEW_ORIGIN && url.origin === env.SHIPSITE_PREVIEW_ORIGIN;
  if ((!production && !preview) || (production && isolated) ||
      (headers.get('origin') !== url.origin &&
        !(!headers.has('origin') && !headers.has('sec-fetch-site') &&
          headers.get('x-shipsite-probe') === '1')) ||
      (headers.has('host') && headers.get('host')?.toLowerCase() !== url.host) ||
      (headers.has('sec-fetch-site') && headers.get('sec-fetch-site') !== 'same-origin')) {
    return reply(403);
  }
  if (/^(1|yes)$/i.test(headers.get('dnt') || '') || headers.get('sec-gpc') === '1' ||
      /^(0|false|denied|none)$/i.test(headers.get('x-shipsite-analytics-consent') || '')) {
    return reply(403);
  }
  if (!withinLimit(headers)) return reply(429);
  const type = (headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  if (type !== 'application/json' && type !== 'text/plain') return reply(415);
  if (Number(headers.get('content-length')) > MAX_BYTES) return reply(413);
  let body: unknown;
  try {
    body = await readEvent(request);
  } catch (error) {
    return reply(error instanceof RangeError ? 413 : 400);
  }
  if (!isRecord(body) || Object.keys(body).some(key => !ENVELOPE_KEYS.has(key))) return reply(400);
  const { name, path, props: raw = {}, sid = '' } = body;
  if (typeof name !== 'string' || !EVENT_NAMES.has(name) || typeof path !== 'string' ||
      path.length > 128 || !knownPath(path) || !isRecord(raw) || sid !== '') return reply(400);

  const forcedProbe = headers.get('x-shipsite-probe') === '1' || headers.has('x-shipsite-qa-visit') ||
    /HeadlessChrome|HeadlessShell|Playwright|Puppeteer|WebDriver|Selenium/i.test(headers.get('user-agent') || '');
  const props = validatedProps(name, raw, forcedProbe);
  if (!props) return reply(400);
  if (props.site_version_id === undefined) {
    const runtimeVersion = resolveSiteVersionId(env);
    if (runtimeVersion) props.site_version_id = runtimeVersion;
  }
  if (preview && props.probe !== 1) return reply(403);
  if (!env.DB || typeof env.DB.prepare !== 'function') return reply(503);
  try {
    const result = await env.DB.prepare(
      'INSERT INTO shipsite_events (id, name, path, props, occurred_at, sid) VALUES (?, ?, ?, ?, ?, ?)'
    ).bind(eventId(), name, path, JSON.stringify(props), new Date().toISOString(), '').run();
    if (result?.success === false) return reply(503);
    return reply(204);
  } catch {
    // A missing migration or unavailable D1 must not fall back to a different binding.
    return reply(503);
  }
}
