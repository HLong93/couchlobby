// node --experimental-strip-types --test tests/weekend-funnel.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { runInNewContext } from 'node:vm'
import worker from '../worker/index.ts'

const origin = 'https://couchlobby.com'
const script = readFileSync(new URL('../public/js/weekend-funnel.js', import.meta.url), 'utf8')
const migration = readFileSync(new URL('../migrations/0002_weekend_funnel_daily.sql', import.meta.url), 'utf8')
const wall = surface => ({ v: 1, event: 'paywall_impression', surface })
const click = (surface, cta_kind) => ({ v: 1, event: 'paywall_cta_click', surface, cta_kind })
const nav = click('page', 'nav_pricing_click')
const buy = click('panel', 'buy_cta_click')
const trusted = { isTrusted: true }

// Deterministic visibility transitions; the Playwright test exercises actual geometry and trusted clicks.
function browser({ consent = 'yes', navigator = {}, path = '/pricing', globals = {} } = {}) {
  const handlers = {}, sent = [], timers = new Map()
  const on = (name, fn) => { handlers[name] = fn }
  let observer, next = 0
  const card = {}
  const control = { isConnected: true, closest: () => card, addEventListener: on }
  const window = {
    ...globals, navigator, addEventListener: on, location: new URL(path, origin),
    localStorage: { getItem: () => consent },
    document: { visibilityState: 'visible', addEventListener: on, querySelector: () => control },
    fetch: async (url, options) => { sent.push({ url, ...options }) },
    IntersectionObserver: class {
      constructor(callback, options) { this.callback = callback; this.options = options; observer = this }
      observe() {}
      disconnect() { observer = null }
    },
    setTimeout(fn, delay) { timers.set(++next, { fn, delay }); return next },
    clearTimeout(id) { timers.delete(id) }
  }
  window.window = window
  runInNewContext(script, window)
  const api = window.CL_WEEKEND_FUNNEL
  return {
    api, window, handlers, sent, control, timers,
    hits: () => sent.map(item => JSON.parse(item.body)),
    visible(cardRatio = 1, buttonRatio = 1) {
      if (!observer) return
      assert.equal(observer.options.threshold, 0.5)
      observer.callback([card, control].map((target, i) => ({
        target, isIntersecting: true, intersectionRatio: i ? buttonRatio : cardRatio
      })), observer)
    },
    tick() {
      for (const { fn, delay } of [...timers.values()]) {
        assert.equal(delay, 1000)
        fn()
      }
    }
  }
}

test('the card and its CTA must overlap the viewport for a continuous foreground second', () => {
  const b = browser()
  b.api.pricingAvailable(true)
  b.visible(0.49, 1)
  assert.equal(b.timers.size, 0)
  b.visible(0.5, 0.5)
  assert.equal(b.timers.size, 1)
  b.visible(1, 0.49)
  assert.equal(b.timers.size, 0)
  b.visible()
  b.window.document.visibilityState = 'hidden'
  b.handlers.visibilitychange()
  assert.equal(b.timers.size, 0)
  b.window.document.visibilityState = 'visible'
  b.handlers.visibilitychange()
  b.visible()
  assert.deepEqual(b.hits(), [])
  b.tick()
  b.handlers.click(trusted)
  b.handlers.click(trusted)
  assert.deepEqual(b.hits(), [wall('page'), nav])
  for (const req of b.sent) {
    assert.equal(req.url, '/_funnel')
    assert.equal(req.method, 'POST')
    assert.equal(req.credentials, 'omit')
    assert.equal(req.referrerPolicy, 'no-referrer')
    assert.equal(req.redirect, 'error')
    assert.equal(req.keepalive, true)
    assert.equal(req.headers['X-Shipsite-Analytics-Consent'], '1')
  }
})

test('panel re-renders do not duplicate hits; a fast purchase never implies a wall or redirect', () => {
  const b = browser({ path: '/?pass=weekend' })
  b.api.panel(b.control)
  b.visible()
  b.api.panel(null)
  b.tick()
  b.api.panel(b.control)
  b.visible()
  b.api.buy({ isTrusted: false }, b.control)
  b.api.buy({ ...trusted, defaultPrevented: true }, b.control)
  b.control.disabled = true
  b.api.buy(trusted, b.control)
  assert.deepEqual(b.hits(), [])
  b.control.disabled = false
  b.api.buy(trusted, b.control)
  b.tick()
  b.handlers.visibilitychange()
  b.visible(); b.tick()
  b.api.panel(null)
  const replacement = { ...b.control }
  b.api.panel(replacement)
  b.api.buy(trusted, replacement)
  assert.deepEqual(b.hits(), [buy])
})

test('unknown/withdrawn consent, GPC, DNT, automated production visits and private URLs suppress both steps', () => {
  for (const settings of [
    { consent: null }, { consent: 'no' }, { navigator: { globalPrivacyControl: true } },
    { navigator: { doNotTrack: '1' } }, { navigator: { msDoNotTrack: 'yes' } }, { globals: { doNotTrack: 1 } },
    { navigator: { webdriver: true } }, { globals: { __SHIPSITE_PROBE__: true } },
    { globals: { runtimePrivacy: { analytics: 'none' } } }, { globals: { __SHIPSITE_ANALYTICS_CONSENT__: false } },
    { globals: { dataLayer: [['consent', 'update', { analytics_storage: 'denied' }]] } },
    { path: '/room/ABCD' }, { path: '/?join=ABCD&name=private' }, { path: '/pricing#private' }
  ]) {
    const b = browser(settings)
    b.api.pricingAvailable(true)
    b.visible(); b.tick(); b.handlers.click(trusted)
    b.api.panel(null); b.api.panel(b.control)
    b.visible(); b.tick(); b.api.buy(trusted, b.control)
    assert.deepEqual(b.sent, [], JSON.stringify(settings))
  }
})

test('withdrawal cancels pending visibility and consent never backfills; GPC is checked at send time', () => {
  const b = browser()
  b.api.pricingAvailable(true)
  b.visible()
  b.handlers['cl:analytics-choice']({ detail: false })
  assert.equal(b.timers.size, 0)
  b.handlers.click(trusted)
  b.handlers['cl:analytics-choice']({ detail: true })
  b.tick()
  assert.deepEqual(b.hits(), [])
  b.visible(); b.tick()
  b.window.navigator.globalPrivacyControl = true
  b.handlers.click(trusted)
  assert.deepEqual(b.hits(), [wall('page')])
})

test('saved consent is insufficient for session-only tracking and a saved denial wins over a stale grant', () => {
  const b = browser({ globals: { runtimePrivacy: { analytics: 'session' } } })
  b.api.pricingAvailable(true)
  b.handlers.storage({ key: 'analytics-choice-v2', newValue: 'yes' })
  b.visible(); b.tick(); b.handlers.click(trusted)
  assert.deepEqual(b.hits(), [])
  b.handlers['cl:analytics-choice']({ detail: true })
  b.visible(); b.tick()
  b.window.localStorage.getItem = () => 'no'
  b.handlers.click(trusted)
  assert.deepEqual(b.hits(), [wall('page')])
})

test('no sale or detached button: no tracking; a broken transport cannot interrupt an action', () => {
  const b = browser()
  b.api.pricingAvailable(false)
  b.handlers.click(trusted)
  b.api.pricingAvailable(true)
  b.visible()
  b.control.isConnected = false
  b.tick(); b.handlers.click(trusted)
  assert.deepEqual(b.sent, [])
  let tries = 0
  b.control.isConnected = true
  b.window.fetch = () => { tries++; throw Error('offline') }
  b.handlers.click(trusted); b.handlers.click(trusted)
  assert.equal(tries, 1)
})

function post(hit, env, headers = {}, endpoint = origin + '/_funnel') {
  return worker.fetch(new Request(endpoint, {
    method: 'POST', body: typeof hit === 'string' ? hit : JSON.stringify(hit),
    headers: { origin, 'x-shipsite-analytics-consent': '1', ...headers }
  }), env)
}

test('Worker and migration roll up only the four approved combinations into daily counts', async t => {
  const db = new DatabaseSync(':memory:')
  t.after(() => db.close())
  db.exec(migration)
  const env = { ENVIRONMENT: 'production', DB: { prepare(sql) {
    return { bind: (...args) => ({ run: () => db.prepare(sql).run(...args) }) }
  } } }
  for (const hit of [wall('page'), nav, wall('panel'), buy, buy]) {
    assert.equal((await post(hit, env)).status, 204)
  }
  const rows = db.prepare('SELECT * FROM weekend_funnel_daily ORDER BY surface, event').all()
  assert.deepEqual(Object.keys(rows[0]), ['day', 'release', 'variant', 'event', 'surface', 'cta_kind', 'hits'])
  assert.deepEqual(rows.map(r => [r.variant, r.event, r.surface, r.cta_kind, r.hits]), [
    ['weekend_card_v1', nav.event, 'page', nav.cta_kind, 1],
    ['weekend_card_v1', 'paywall_impression', 'page', '', 1],
    ['weekend_lobby_v1', buy.event, 'panel', buy.cta_kind, 2],
    ['weekend_lobby_v1', 'paywall_impression', 'panel', '', 1]
  ])
})

test('Worker rejects forged redirects/purchases, invalid variants, PII, oversized and cross-site posts before persistence', async () => {
  let writes = 0
  const env = { ENVIRONMENT: 'production', DB: { prepare() { writes++; throw Error() } } }
  for (const invalid of [
    'invalid', null, [], { ...nav, v: 2 }, { ...nav, surface: 'panel' }, { ...buy, surface: 'page' },
    { ...nav, event: 'paywall_impression' }, { ...buy, cta_kind: null }, wall('room'),
    ...['checkout_redirect', 'checkout_started', 'purchase_confirmed', 'nav_pricing_click', 'buy_cta_click'].map(event => ({ ...wall('page'), event })),
    ...['name', 'email', 'room', 'sid', 'order_id', 'url', 'sku', 'variant'].map(k => ({ ...nav, [k]: 'private' }))
  ]) assert.equal((await post(invalid, env)).status, 400)
  for (const headers of [
    { 'sec-gpc': '1' }, { dnt: 'yes' }, { dnt: '1' }, { 'x-shipsite-analytics-consent': '0' },
    { origin: 'https://other.example' }, { 'sec-fetch-site': 'cross-site' }, { cookie: 'a=b' },
    { referer: origin }, { 'x-shipsite-probe': '1' }, { 'user-agent': 'HeadlessChrome' }
  ]) assert.equal((await post(nav, env, headers)).status, 403)
  const noConsent = new Request(origin + '/_funnel', { method: 'POST', headers: { origin }, body: JSON.stringify(nav) })
  assert.equal((await worker.fetch(noConsent, env)).status, 403)
  assert.equal((await post(nav, env, {}, origin + '/_funnel?room=ABCD')).status, 403)
  assert.equal((await post(nav, env, { 'content-type': 'text/html' })).status, 415)
  assert.equal((await post('x'.repeat(257), env)).status, 413)
  assert.equal((await worker.fetch(new Request(origin + '/_funnel'), env)).status, 405)
  assert.equal(writes, 0)
  assert.equal((await post(nav, env)).status, 503)
  assert.equal(writes, 1)
})

test('preview and production are isolated; throttled requests never reach the database', async () => {
  const preview = 'https://preview.example'
  let writes = 0
  const DB = { prepare: () => ({ bind: () => ({ run() { writes++; return { success: true } } }) }) }
  const env = { ENVIRONMENT: 'preview', SHIPSITE_PREVIEW_ORIGIN: preview, DB }
  assert.equal((await post(nav, env)).status, 403)
  const url = preview + '/_funnel'
  const headers = { origin: preview, 'cf-connecting-ip': '192.0.2.1' }
  assert.equal((await post(nav, { ...env, ENVIRONMENT: 'production' }, headers, url)).status, 403)
  assert.equal((await post(nav, { ...env, SHIPSITE_PREVIEW_ORIGIN: undefined }, headers, url)).status, 403)
  for (let i = 0; i < 120; i++) assert.equal((await post(nav, env, headers, url)).status, 204)
  assert.equal((await post(nav, env, headers, url)).status, 429)
  assert.equal(writes, 120)
})
