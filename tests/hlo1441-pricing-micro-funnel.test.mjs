// node --experimental-strip-types --test tests/hlo1441-pricing-micro-funnel.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { runInNewContext } from 'node:vm'
import worker from '../worker/index.ts'
import { prices, site, landing } from '../billing/catalog.mjs'
import { render as renderSignIn } from '../billing/sign-in.mjs'
import { load, origin } from '../scripts/local-worker.mjs'

const eventsMigration = readFileSync(new URL('../migrations/0001_shipsite_events.sql', import.meta.url), 'utf8')
const measurementJs = readFileSync(new URL('../public/js/site-measurement.js', import.meta.url), 'utf8')
const exitSurveyJs = readFileSync(new URL('../public/js/pricing-exit-survey.js', import.meta.url), 'utf8')
const wranglerToml = readFileSync(new URL('../wrangler.toml', import.meta.url), 'utf8')

function createEventsDb() {
  const db = new DatabaseSync(':memory:')
  db.exec(eventsMigration)
  const DB = {
    prepare(sql) {
      return {
        bind(...values) {
          return {
            async run() {
              db.prepare(sql).run(...values)
              return { success: true }
            },
          }
        },
      }
    },
  }
  return { db, DB }
}

function postSiteEvent(payload, env, headers = {}, endpoint = '/api/events') {
  return worker.fetch(new Request(origin + endpoint, {
    method: 'POST',
    headers: {
      origin,
      host: 'couchlobby.com',
      'sec-fetch-site': 'same-origin',
      'content-type': 'application/json',
      'cf-connecting-ip': '198.51.100.41',
      ...headers,
    },
    body: JSON.stringify(payload),
  }), { ENVIRONMENT: 'production', ...env })
}

test('Worker /api/events and /api/_site/events persist all 6 pricing micro-funnel events with probe=0 for real humans', async t => {
  const { db, DB } = createEventsDb()
  t.after(() => db.close())

  const cases = [
    { endpoint: '/api/_site/events', name: 'pricing_view', path: '/pricing', props: { sku: 'weekend', surface: 'pricing_page' } },
    { endpoint: '/api/events', name: 'pricing_view', path: '/pricing/', props: { sku: 'weekend', surface: 'pricing_page' } },
    { endpoint: '/api/_site/events', name: 'sample_open', path: '/pricing', props: { sku: 'weekend', surface: 'pricing_page' } },
    { endpoint: '/api/_site/events', name: 'checkout_click', path: '/pricing', props: { sku: 'weekend', surface: 'pricing_page' } },
    { endpoint: '/api/events', name: 'auth_wall_hit', path: '/api/pay/account', props: { sku: 'weekend', surface: 'account_checkout' } },
    { endpoint: '/api/events', name: 'waffo_redirect', path: '/api/pay/account', props: { sku: 'weekend', surface: 'account_checkout' } },
    { endpoint: '/api/events', name: 'pricing_exit_survey', path: '/pricing', props: { reason: 'too_expensive', sku: 'weekend', surface: 'pricing_page' } },
    { endpoint: '/api/events', name: 'pricing_exit_survey', path: '/pricing', props: { reason: 'want_sample', sku: 'weekend', surface: 'pricing_page' } },
    { endpoint: '/api/events', name: 'pricing_exit_survey', path: '/pricing', props: { reason: 'no_google_login', sku: 'weekend', surface: 'pricing_page' } },
    { endpoint: '/api/events', name: 'pricing_exit_survey', path: '/pricing', props: { reason: 'one_time_only', sku: 'weekend', surface: 'pricing_page' } },
    { endpoint: '/api/events', name: 'pricing_exit_survey', path: '/host-pass/', props: { reason: 'just_browsing', sku: 'weekend', surface: 'pricing_page' } },
  ]

  for (const item of cases) {
    const res = await postSiteEvent(
      { name: item.name, path: item.path, props: item.props, sid: '' },
      { DB },
      { 'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36' },
      item.endpoint,
    )
    assert.equal(res.status, 204, JSON.stringify(item))
  }

  // Matches scripts/cloudflare_rum_sync.py probe=0 aggregation queries exactly
  const realRows = db.prepare(
    "SELECT name, COUNT(*) AS cnt FROM shipsite_events WHERE COALESCE(props,'') NOT LIKE '%\"probe\":1%' GROUP BY name ORDER BY name"
  ).all()
  const counts = Object.fromEntries(realRows.map(r => [r.name, r.cnt]))
  assert.deepEqual(counts, {
    auth_wall_hit: 1,
    checkout_click: 1,
    pricing_exit_survey: 5,
    pricing_view: 2,
    sample_open: 1,
    waffo_redirect: 1,
  })

  const surveyReasons = db.prepare(
    "SELECT props FROM shipsite_events WHERE name = 'pricing_exit_survey' AND COALESCE(props,'') NOT LIKE '%\"probe\":1%'"
  ).all().map(r => JSON.parse(r.props).reason).sort()
  assert.deepEqual(surveyReasons, [
    'just_browsing',
    'no_google_login',
    'one_time_only',
    'too_expensive',
    'want_sample',
  ])
})

test('Worker auto-tags probe=1 on QA/Headless/probe headers even if client sends probe=0', async t => {
  const { db, DB } = createEventsDb()
  t.after(() => db.close())

  const probeCases = [
    { headers: { 'user-agent': 'Mozilla/5.0 HeadlessChrome/131.0.0.0 Safari/537.36' }, props: { reason: 'too_expensive', probe: 0 } },
    { headers: { 'user-agent': 'Playwright/1.50' }, props: { reason: 'want_sample' } },
    { headers: { 'x-shipsite-probe': '1' }, props: { reason: 'just_browsing', probe: false } },
    { headers: { 'x-shipsite-qa-visit': 'qa_hlo1441_run1' }, props: { reason: 'no_google_login' } },
  ]

  for (const item of probeCases) {
    const res = await postSiteEvent(
      { name: 'pricing_exit_survey', path: '/pricing', props: item.props, sid: '' },
      { DB },
      item.headers,
    )
    assert.equal(res.status, 204, JSON.stringify(item.headers))
  }

  const realCnt = db.prepare(
    "SELECT COUNT(*) AS cnt FROM shipsite_events WHERE COALESCE(props,'') NOT LIKE '%\"probe\":1%'"
  ).get().cnt
  const probeCnt = db.prepare(
    "SELECT COUNT(*) AS cnt FROM shipsite_events WHERE COALESCE(props,'') LIKE '%\"probe\":1%'"
  ).get().cnt
  assert.equal(realCnt, 0)
  assert.equal(probeCnt, 4)
})

test('Worker rejects invalid survey reasons, missing reasons, PII/free-text fields, bad skus, private paths, and privacy denials', async t => {
  let writes = 0
  const DB = { prepare() { writes++; throw new Error('must not write') } }

  const badPayloads = [
    // Missing or invalid pricing_exit_survey reason
    { name: 'pricing_exit_survey', path: '/pricing', props: {}, sid: '' },
    { name: 'pricing_exit_survey', path: '/pricing', props: { reason: '' }, sid: '' },
    { name: 'pricing_exit_survey', path: '/pricing', props: { reason: 'free_text_feedback' }, sid: '' },
    { name: 'pricing_exit_survey', path: '/pricing', props: { reason: 'too expensive!!!' }, sid: '' },
    { name: 'pricing_exit_survey', path: '/pricing', props: { reason: 123 }, sid: '' },
    // Reason not allowed on non-survey pricing events
    { name: 'pricing_view', path: '/pricing', props: { reason: 'too_expensive' }, sid: '' },
    // PII & free-text fields strictly forbidden
    { name: 'pricing_view', path: '/pricing', props: { email: 'a@b.com' }, sid: '' },
    { name: 'checkout_click', path: '/pricing', props: { name: 'Alice' }, sid: '' },
    { name: 'sample_open', path: '/pricing', props: { birthday: '1995-01-01' }, sid: '' },
    { name: 'auth_wall_hit', path: '/api/pay/account', props: { ip: '1.2.3.4' }, sid: '' },
    { name: 'waffo_redirect', path: '/api/pay/account', props: { text: 'custom note' }, sid: '' },
    { name: 'pricing_exit_survey', path: '/pricing', props: { reason: 'too_expensive', comment: 'lower price' }, sid: '' },
    // Invalid sku / surface / path / sid
    { name: 'pricing_view', path: '/pricing', props: { sku: 'pro_annual' }, sid: '' },
    { name: 'pricing_view', path: '/pricing', props: { surface: 'unknown_modal' }, sid: '' },
    { name: 'pricing_view', path: '/room/K7NP', props: { sku: 'weekend' }, sid: '' },
    { name: 'pricing_view', path: '/pricing?email=x@y.com', props: { sku: 'weekend' }, sid: '' },
    { name: 'pricing_view', path: '/pricing', props: { sku: 'weekend' }, sid: 'user-123' },
  ]

  for (const payload of badPayloads) {
    const res = await postSiteEvent(payload, { DB })
    assert.equal(res.status, 400, JSON.stringify(payload))
  }

  for (const headers of [
    { 'sec-gpc': '1' },
    { dnt: '1' },
    { dnt: 'yes' },
    { 'x-shipsite-analytics-consent': '0' },
    { origin: 'https://evil.example' },
    { 'sec-fetch-site': 'cross-site' },
  ]) {
    const res = await postSiteEvent(
      { name: 'pricing_view', path: '/pricing', props: { sku: 'weekend' }, sid: '' },
      { DB },
      headers,
    )
    assert.equal(res.status, 403, JSON.stringify(headers))
  }

  assert.equal(writes, 0, 'No rejected payload should ever touch D1')
})

function createMockElement(tag) {
  const attrs = new Map()
  const listeners = new Map()
  const classes = new Set()
  const el = {
    tagName: tag.toUpperCase(),
    id: '',
    className: '',
    innerHTML: '',
    isConnected: false,
    open: false,
    dataset: {},
    children: [],
    classList: {
      add: (...cs) => cs.forEach(c => classes.add(c)),
      remove: (...cs) => cs.forEach(c => classes.delete(c)),
      contains: c => classes.has(c),
    },
    setAttribute(k, v) { attrs.set(k, String(v)) },
    getAttribute(k) { return attrs.get(k) ?? null },
    hasAttribute(k) { return attrs.has(k) },
    appendChild(child) {
      child.isConnected = true
      child.parentNode = el
      el.children.push(child)
      return child
    },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, [])
      listeners.get(type).push(fn)
    },
    dispatch(type, event = {}) {
      for (const fn of listeners.get(type) || []) fn(event)
    },
    remove() {
      el.isConnected = false
      if (el.parentNode?.children) {
        const i = el.parentNode.children.indexOf(el)
        if (i >= 0) el.parentNode.children.splice(i, 1)
      }
    },
    querySelector() { return null },
  }
  return el
}

function bootPricingBrowser({
  path = '/pricing',
  sessionStore = new Map(),
  webdriver = false,
  weekendActive = false,
  dwellMs = undefined,
} = {}) {
  const docListeners = new Map()
  const docElListeners = new Map()
  const winListeners = new Map()
  const timers = new Map()
  const requests = []
  let now = 1_700_000_000_000
  let nextTimerId = 1

  const buyCta = createMockElement('a')
  const sampleLink = createMockElement('a')
  const sampleDetails = createMockElement('details')
  const body = createMockElement('body')
  body.isConnected = true

  const document = {
    readyState: 'complete',
    referrer: '',
    scripts: [],
    head: { appendChild() {} },
    body,
    documentElement: {
      dataset: { shipsiteVersionId: 'ver_cl_b2' },
      addEventListener(type, fn) {
        if (!docElListeners.has(type)) docElListeners.set(type, [])
        docElListeners.get(type).push(fn)
      },
    },
    createElement: tag => createMockElement(tag),
    querySelector(sel) {
      if (sel === '#weekend-pass a[href="/?pass=weekend"]') return buyCta
      return null
    },
    querySelectorAll(sel) {
      if (sel === '[data-pricing-sample-open]') return [sampleLink, sampleDetails]
      return []
    },
    addEventListener(type, fn) {
      if (!docListeners.has(type)) docListeners.set(type, [])
      docListeners.get(type).push(fn)
    },
  }

  class FakeDate extends Date {
    static now() { return now }
  }

  const win = {
    Date: FakeDate,
    URL,
    URLSearchParams,
    Set,
    Array,
    Object,
    String,
    Number,
    Boolean,
    Math,
    isFinite,
    location: new URL(path, origin),
    navigator: { webdriver, globalPrivacyControl: false, doNotTrack: null },
    document,
    scrollY: 0,
    CL_V10: { weekendActive: () => weekendActive },
    sessionStorage: {
      getItem: k => sessionStore.get(k) ?? null,
      setItem: (k, v) => sessionStore.set(k, String(v)),
      removeItem: k => sessionStore.delete(k),
    },
    addEventListener(type, fn) {
      if (!winListeners.has(type)) winListeners.set(type, [])
      winListeners.get(type).push(fn)
    },
    setTimeout(fn, delay) {
      const id = nextTimerId++
      timers.set(id, { fn, at: now + delay, delay })
      return id
    },
    clearTimeout(id) {
      timers.delete(id)
    },
    fetch: async (url, init) => {
      requests.push({ url, init, body: JSON.parse(init.body) })
      return { ok: true, status: 204 }
    },
  }
  if (dwellMs !== undefined) win.__CL_EXIT_SURVEY_DWELL_MS__ = dwellMs
  win.window = win
  win.globalThis = win

  runInNewContext(measurementJs, win)
  runInNewContext(exitSurveyJs, win)

  const advance = ms => {
    const target = now + ms
    for (;;) {
      let nextId = null
      let nextEntry = null
      for (const [id, entry] of timers.entries()) {
        if (entry.at <= target && (!nextEntry || entry.at < nextEntry.at)) {
          nextId = id
          nextEntry = entry
        }
      }
      if (!nextEntry) break
      now = nextEntry.at
      timers.delete(nextId)
      nextEntry.fn()
    }
    now = target
  }
  const triggerDesktopExit = (clientY = 0) => {
    for (const fn of docListeners.get('mouseout') || []) fn({ relatedTarget: null, clientY })
  }
  const triggerScroll = y => {
    win.scrollY = y
    for (const fn of winListeners.get('scroll') || []) fn({})
  }

  return { win, body, buyCta, sampleLink, sampleDetails, requests, sessionStore, advance, triggerDesktopExit, triggerScroll }
}

test('Frontend exit survey bubble enforces >=15s dwell, max 1x/session, non-blocking CTA, and sends exact /api/events payload', () => {
  const sessionStore = new Map()
  const b = bootPricingBrowser({ sessionStore })

  // Page load emits page_view + pricing_view without requiring cookie consent
  assert.deepEqual(
    b.requests.map(r => [r.url, r.body.name, r.body.path]),
    [
      ['/api/_site/events', 'page_view', '/pricing'],
      ['/api/_site/events', 'pricing_view', '/pricing'],
    ]
  )

  // Sample open emits sample_open once even if both controls are interacted with
  b.sampleDetails.open = true
  b.sampleDetails.dispatch('toggle')
  b.sampleLink.dispatch('click')
  assert.equal(b.requests.filter(r => r.body.name === 'sample_open').length, 1)

  // Before 15s dwell: desktop exit-intent & scroll-up MUST NOT show the bubble
  b.advance(14_999)
  b.triggerDesktopExit(0)
  b.triggerScroll(240)
  b.triggerScroll(40)
  assert.equal(b.win.CL_PRICING_SURVEY.isVisible(), false)
  assert.equal(b.body.children.length, 0)

  // At 15s dwell: desktop exit-intent opens the non-blocking floating card
  b.advance(1)
  b.triggerDesktopExit(2)
  assert.equal(b.win.CL_PRICING_SURVEY.isVisible(), true)
  const bubble = b.body.children[0]
  assert.equal(bubble.id, 'clPricingExitSurvey')
  assert.equal(bubble.getAttribute('role'), 'dialog')
  assert.equal(bubble.getAttribute('aria-modal'), 'false')
  assert.equal(b.buyCta.disabled, undefined) // primary CTA stays completely unblocked

  const innerHtml = bubble.children[0].innerHTML
  assert.ok(innerHtml.includes('Quick 1-tap question: What held you back?'))
  for (const [reason, label] of [
    ['too_expensive', 'Price feels high'],
    ['want_sample', 'Want to see a full sample first'],
    ['no_google_login', "Don't want to sign in first"],
    ['just_browsing', 'Just exploring for now'],
  ]) {
    assert.ok(innerHtml.includes(`data-exit-reason="${reason}"`), reason)
    assert.ok(innerHtml.includes(label), label)
  }

  // Tapping a capsule button immediately POSTs pricing_exit_survey to /api/events, shows confirmation, and auto-hides
  const fakePill = {
    closest: sel => (sel === 'button' ? fakePill : null),
    hasAttribute: () => false,
    getAttribute: k => (k === 'data-exit-reason' ? 'too_expensive' : null),
  }
  bubble.dispatch('click', { target: fakePill })
  // Second tap must be ignored (no duplicate events)
  bubble.dispatch('click', { target: fakePill })

  const surveyReqs = b.requests.filter(r => r.body.name === 'pricing_exit_survey')
  assert.equal(surveyReqs.length, 1)
  assert.equal(surveyReqs[0].url, '/api/events')
  assert.equal(surveyReqs[0].init.credentials, 'omit')
  assert.deepEqual(surveyReqs[0].body, {
    name: 'pricing_exit_survey',
    path: '/pricing',
    props: {
      sku: 'weekend',
      surface: 'pricing_page',
      reason: 'too_expensive',
      site_version_id: 'ver_cl_b2',
    },
    sid: '',
  })
  assert.match(bubble.children[0].innerHTML, /Thanks &mdash; noted!/)

  b.advance(1800)
  assert.equal(b.win.CL_PRICING_SURVEY.isVisible(), false)
  assert.equal(b.body.children.length, 0)

  // Max 1x per browser session: reloading /pricing with same sessionStorage NEVER opens it again
  const reload = bootPricingBrowser({ sessionStore })
  reload.advance(20_000)
  reload.triggerDesktopExit(0)
  reload.triggerScroll(300)
  reload.triggerScroll(10)
  assert.equal(reload.win.CL_PRICING_SURVEY.isVisible(), false)
  assert.equal(reload.body.children.length, 0)
})

test('Frontend bubble never bothers buyers, pass owners, or users who already dismissed it; mobile scroll-up works', () => {
  // 1. Clicking buy CTA fires checkout_click and permanently suppresses the bubble for this session
  const buyer = bootPricingBrowser()
  buyer.buyCta.dispatch('click')
  assert.equal(buyer.requests.filter(r => r.body.name === 'checkout_click').length, 1)
  buyer.advance(20_000)
  buyer.triggerDesktopExit(0)
  assert.equal(buyer.win.CL_PRICING_SURVEY.isVisible(), false)

  // 2. Existing Weekend Pass owner never sees the bubble
  const owner = bootPricingBrowser({ weekendActive: true })
  owner.advance(20_000)
  owner.triggerDesktopExit(0)
  assert.equal(owner.win.CL_PRICING_SURVEY.isVisible(), false)

  // 3. Mobile upward scroll return intent triggers bubble after >=15s and 1-tap close suppresses repeat
  const mobileStore = new Map()
  const mobile = bootPricingBrowser({ sessionStore: mobileStore })
  mobile.advance(15_000)
  mobile.triggerScroll(260)
  mobile.triggerScroll(120)
  assert.equal(mobile.win.CL_PRICING_SURVEY.isVisible(), true)
  const bubble = mobile.body.children[0]
  const closeBtn = {
    closest: sel => (sel === 'button' ? closeBtn : null),
    hasAttribute: k => k === 'data-exit-close',
    getAttribute: () => null,
  }
  bubble.dispatch('click', { target: closeBtn })
  assert.equal(mobile.win.CL_PRICING_SURVEY.isVisible(), false)
  assert.equal(mobileStore.get('cl_pricing_exit_survey_v1'), 'dismissed')
})

test('billing/sign-in.mjs reports auth_wall_hit when unauthenticated and waffo_redirect only on validated Waffo URL', async () => {
  const sku = Object.keys(prices)[0]
  const html = renderSignIn({ site, prices, sku, landing, route: 'account', nonce: 'testnonce' })
  const script = html.match(/<script nonce="testnonce">([\s\S]*?)<\/script>/)[1]

  // Case 1: unauthenticated visitor hits Google sign-in auth wall
  const authEvents = []
  const authEls = {}
  const authCtx = {
    URL, AbortSignal, addEventListener() {}, navigator: {},
    location: { origin: 'https://' + site, assign() {} },
    document: {
      getElementById: id => (authEls[id] ??= {}),
      createElement: () => ({}),
      head: { append() {} },
    },
    sessionStorage: { removeItem() {}, setItem() {} },
    localStorage: { getItem: () => null },
    fetch: async (url, init) => {
      if (url === '/api/events') {
        authEvents.push(JSON.parse(init.body))
        return { ok: true, status: 204 }
      }
      return { ok: true, json: async () => ({ account: null, products: [sku], grants: [] }) }
    },
  }
  authCtx.window = authCtx
  await runInNewContext(script, authCtx)
  assert.deepEqual(authEvents, [{
    name: 'auth_wall_hit',
    path: '/api/pay/account',
    props: { sku: 'weekend', surface: 'account_checkout' },
    sid: '',
  }])

  // Case 2: authenticated visitor receives valid Waffo redirect -> waffo_redirect emitted before leaving
  const redirectEvents = []
  const destinations = []
  const payEls = {}
  const payCtx = {
    URL, AbortSignal, addEventListener() {}, navigator: {},
    location: { origin: 'https://' + site, assign: u => destinations.push(u) },
    document: { getElementById: id => (payEls[id] ??= {}) },
    sessionStorage: { removeItem() {}, setItem() {} },
    localStorage: { getItem: () => null },
    fetch: async (url, init) => {
      if (url === '/api/events') {
        redirectEvents.push(JSON.parse(init.body))
        return { ok: true, status: 204 }
      }
      if (url === '/api/pay/checkout') {
        return { ok: true, json: async () => ({ redirect: 'https://checkout.waffo.ai/pay?s=1', ref: '12345678-1234-1234-1234-123456789abc' }) }
      }
      return { ok: true, json: async () => ({ account: { label: 't***@example.com', confirmation: 'tok' }, products: [sku], grants: [], receiptStatus: 'pending' }) }
    },
  }
  payCtx.window = payCtx
  await runInNewContext(script, payCtx)
  await payEls.pay.onclick()
  assert.deepEqual(destinations, ['https://checkout.waffo.ai/pay?s=1'])
  assert.deepEqual(redirectEvents, [{
    name: 'waffo_redirect',
    path: '/api/pay/account',
    props: { sku: 'weekend', surface: 'account_checkout' },
    sid: '',
  }])

  // Case 3: invalid redirect host must NOT emit waffo_redirect
  const blockedEvents = []
  const blockedEls = {}
  const blockedCtx = {
    URL, AbortSignal, addEventListener() {}, navigator: {},
    location: { origin: 'https://' + site, assign() {} },
    document: { getElementById: id => (blockedEls[id] ??= {}) },
    sessionStorage: { removeItem() {}, setItem() {} },
    localStorage: { getItem: () => null },
    fetch: async (url, init) => {
      if (url === '/api/events') {
        blockedEvents.push(JSON.parse(init.body))
        return { ok: true, status: 204 }
      }
      if (url === '/api/pay/checkout') {
        return { ok: true, json: async () => ({ redirect: 'https://evil.example/pay', ref: '12345678-1234-1234-1234-123456789abc' }) }
      }
      return { ok: true, json: async () => ({ account: { label: 't***@example.com', confirmation: 'tok' }, products: [sku], grants: [], receiptStatus: 'pending' }) }
    },
  }
  blockedCtx.window = blockedCtx
  await runInNewContext(script, blockedCtx)
  await blockedEls.pay.onclick()
  assert.deepEqual(blockedEvents, [])
})

test('/pricing serves new assets cleanly and keeps pricing redline ($4.99) & wrangler.toml intact', async () => {
  assert.equal(prices.weekend, 499)
  assert.match(wranglerToml, /WAFFO_CHECKOUT\s*=/)

  const pricingHtml = await (await load('/pricing')).text()
  assert.match(pricingHtml, /\/css\/pricing-exit-survey\.css\?v=1/)
  assert.match(pricingHtml, /\/js\/site-measurement\.js\?v=3/)
  assert.match(pricingHtml, /\/js\/pricing-exit-survey\.js\?v=1/)
  assert.match(pricingHtml, /data-pricing-sample-open="1"/)

  assert.equal((await load('/css/pricing-exit-survey.css?v=1')).status, 200)
  assert.equal((await load('/js/pricing-exit-survey.js?v=1')).status, 200)
})

test('/ serves /js/site-measurement.js?v=3 (never stale ?v=2) and immutable versioned script', async () => {
  const homeRes = await load('/')
  assert.equal(homeRes.status, 200)
  const homeHtml = await homeRes.text()
  assert.match(homeHtml, /\/js\/site-measurement\.js\?v=3/)
  assert.doesNotMatch(homeHtml, /site-measurement\.js\?v=2/)
  assert.match(homeHtml, /\/css\/pricing-exit-survey\.css\?v=1/)
  assert.match(homeHtml, /\/js\/pricing-exit-survey\.js\?v=1/)

  const measurementRes = await load('/js/site-measurement.js?v=3')
  assert.equal(measurementRes.status, 200)
  assert.match(measurementRes.headers.get('cache-control') || '', /immutable/)
})
