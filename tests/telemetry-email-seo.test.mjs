// node --experimental-strip-types --test tests/telemetry-email-seo.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { runInNewContext } from 'node:vm'
import { load, origin } from '../scripts/local-worker.mjs'

const indexHtml = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8')
const indexNowFile = readFileSync(new URL('../public/9b3d7f1a5e8c2046d9a1b7e3c5f8024e.txt', import.meta.url), 'utf8')
const wranglerToml = readFileSync(new URL('../wrangler.toml', import.meta.url), 'utf8')
const emailReportJs = readFileSync(new URL('../public/js/email-report.js', import.meta.url), 'utf8')
const weekendMigration = readFileSync(new URL('../migrations/0002_weekend_funnel_daily.sql', import.meta.url), 'utf8')

function createMemoryD1(db) {
  return {
    prepare(sql) {
      return {
        run: async () => {
          db.prepare(sql).run()
          return { success: true }
        },
        bind(...values) {
          return {
            run: async () => {
              db.prepare(sql).run(...values)
              return { success: true }
            },
          }
        },
      }
    },
  }
}

test('homepage JSON-LD includes co-typed ["VideoGame", "WebApplication"] without fake rating and keeps existing blocks intact', async () => {
  // Static shell has the co-typed schema block
  const staticBlockMatch = indexHtml.match(/<script type="application\/ld\+json" id="cl-home-jsonld">([\s\S]*?)<\/script>/)
  assert.ok(staticBlockMatch, 'public/index.html should include #cl-home-jsonld')
  const staticBlock = JSON.parse(staticBlockMatch[1])
  assert.deepEqual(staticBlock['@type'], ['VideoGame', 'WebApplication'])
  assert.equal(staticBlock.name, 'CouchLobby')
  assert.equal(staticBlock.applicationCategory, 'GameApplication')
  assert.equal(staticBlock.operatingSystem, 'Any')
  assert.equal(staticBlock.url, 'https://couchlobby.com/')
  assert.deepEqual(staticBlock.offers, { '@type': 'Offer', price: '0', priceCurrency: 'USD' })
  assert.equal('aggregateRating' in staticBlock, false)

  // Worker-rendered homepage deduplicates and emits WebSite, Organization, ["VideoGame","WebApplication"], and ItemList
  const html = await (await load('/')).text()
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1]))
  const coTyped = blocks.filter(b => Array.isArray(b['@type']) && b['@type'].includes('VideoGame') && b['@type'].includes('WebApplication'))
  assert.equal(coTyped.length, 1, 'Expected exactly one co-typed VideoGame/WebApplication block on homepage')
  assert.equal(coTyped[0].name, 'CouchLobby')
  assert.equal(coTyped[0].applicationCategory, 'GameApplication')
  assert.equal(coTyped[0].operatingSystem, 'Any')
  assert.equal(coTyped[0].url, 'https://couchlobby.com/')
  assert.deepEqual(coTyped[0].offers, { '@type': 'Offer', price: '0', priceCurrency: 'USD' })
  assert.equal('aggregateRating' in coTyped[0], false)
  assert.ok(blocks.some(b => b['@type'] === 'WebSite'))
  assert.ok(blocks.some(b => b['@type'] === 'Organization'))
  assert.ok(blocks.some(b => b['@type'] === 'ItemList'))
  assert.doesNotMatch(html, /id="cl-home-jsonld"/, 'Static placeholder should be replaced without duplication')

  // Game page emits its own co-typed ["VideoGame", "WebApplication"] block without inheriting homepage name or fake ratings
  const gameHtml = await (await load('/word-mole')).text()
  const gameBlocks = [...gameHtml.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1]))
  const gameCoTyped = gameBlocks.filter(b => Array.isArray(b['@type']) && b['@type'].includes('VideoGame') && b['@type'].includes('WebApplication'))
  assert.equal(gameCoTyped.length, 1)
  assert.equal(gameCoTyped[0].name, 'Word Mole')
  assert.equal(gameCoTyped[0].url, 'https://couchlobby.com/word-mole')
  assert.equal(gameCoTyped[0].applicationCategory, 'GameApplication')
  assert.equal('aggregateRating' in gameCoTyped[0], false)
})

test('robots.txt explicitly allows all six AI search crawlers while keeping Disallow and Sitemap rules', async () => {
  const res = await load('/robots.txt')
  assert.equal(res.status, 200)
  assert.match(res.headers.get('content-type') || '', /^text\/plain/)
  const text = await res.text()
  for (const bot of ['OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Perplexity-User', 'Claude-SearchBot', 'Claude-User']) {
    assert.ok(text.includes(`User-agent: ${bot}`), `Missing ${bot}`)
  }
  assert.ok(text.includes('Allow: /'))
  for (const rule of ['Disallow: /api/', 'Disallow: /room/', 'Disallow: /join/', 'Disallow: /*?room=', 'Disallow: /*?pass=']) {
    assert.ok(text.includes(rule), `Missing ${rule}`)
  }
  assert.ok(text.includes(`Sitemap: ${origin}/sitemap.xml`))
})

test('IndexNow key file exists in public/ and is served by Worker with 200 text/plain', async () => {
  const key = '9b3d7f1a5e8c2046d9a1b7e3c5f8024e'
  assert.equal(indexNowFile, key)

  const res = await load(`/${key}.txt`)
  assert.equal(res.status, 200)
  assert.match(res.headers.get('content-type') || '', /^text\/plain/)
  assert.equal(await res.text(), key)

  const headRes = await load(`/${key}.txt`, { method: 'HEAD' })
  assert.equal(headRes.status, 200)
  assert.equal(await headRes.text(), '')

  // Works even if ASSETS binding is absent (run_worker_first = true)
  const noAssets = await load(`/${key}.txt`, {}, { ASSETS: undefined })
  assert.equal(noAssets.status, 200)
  assert.equal(await noAssets.text(), key)
})

test('wrangler.toml configures Cloudflare observability, logs, and SITE_FUNNEL WAE dataset without send_email', () => {
  assert.match(wranglerToml, /\[observability\]\s*\r?\nenabled\s*=\s*true/)
  assert.match(wranglerToml, /\[observability\.logs\]\s*\r?\nenabled\s*=\s*true/)
  assert.match(wranglerToml, /\[\[analytics_engine_datasets\]\]\s*\r?\nbinding\s*=\s*"SITE_FUNNEL"\s*\r?\ndataset\s*=\s*"couchlobby_funnel"/)
  assert.doesNotMatch(wranglerToml, /\[\[send_email\]\]/)
  assert.match(wranglerToml, /WAFFO_CHECKOUT\s*=/)
})

test('POST /api/email-report validates email, handles honeypot silently, persists lazily to D1, calls Resend when configured, and emits WAE', async t => {
  const db = new DatabaseSync(':memory:')
  t.after(() => db.close())
  const DB = createMemoryD1(db)
  const waePoints = []
  const SITE_FUNNEL = { writeDataPoint: pt => waePoints.push(pt) }

  // 405 on GET
  const getRes = await load('/api/email-report', { method: 'GET' }, { DB, SITE_FUNNEL })
  assert.equal(getRes.status, 405)
  assert.equal(getRes.headers.get('allow'), 'POST')

  // 400 on invalid email
  const badRes = await load('/api/email-report', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.10' },
    body: JSON.stringify({ email: 'not-an-email' }),
  }, { DB, SITE_FUNNEL })
  assert.equal(badRes.status, 400)
  assert.equal(waePoints.at(-1).blobs[2], 'invalid_email')

  // Silent 200 on honeypot without touching D1 or Resend
  const origFetch = globalThis.fetch
  let resendCalls = []
  globalThis.fetch = async (url, init) => {
    resendCalls.push({ url, init })
    return new Response(JSON.stringify({ id: 're_test_123' }), { status: 200, headers: { 'content-type': 'application/json' } })
  }
  t.after(() => { globalThis.fetch = origFetch })

  const hpRes = await load('/api/email-report', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.11' },
    body: JSON.stringify({ email: 'bot@spam.example', website: 'https://spam.example' }),
  }, { DB, SITE_FUNNEL, RESEND_API_KEY: 're_secret_test' })
  assert.equal(hpRes.status, 200)
  assert.deepEqual(await hpRes.json(), { ok: true })
  assert.equal(resendCalls.length, 0)
  assert.equal(waePoints.at(-1).blobs[2], 'honeypot')

  // Valid lead without RESEND_API_KEY (default opt-in = 0)
  const storedRes = await load('/api/email-report', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.12' },
    body: JSON.stringify({
      email: 'Host.One@Example.COM',
      source_path: '/?utm_source=test',
      summary: { guide: 'weekend-party-game-guide', groupSize: '5-8' },
    }),
  }, { DB, SITE_FUNNEL })
  assert.equal(storedRes.status, 200)
  const storedBody = await storedRes.json()
  assert.equal(storedBody.ok, true)
  assert.equal(storedBody.persisted, true)
  assert.equal(storedBody.emailed, false)
  assert.match(storedBody.roomCode, /^[A-HJ-NP-Z2-9]{4}$/)
  assert.equal(storedBody.hostUrl, `https://couchlobby.com/?host=${storedBody.roomCode}`)
  assert.equal(storedBody.joinUrl, `https://couchlobby.com/join/${storedBody.roomCode}`)
  assert.equal(resendCalls.length, 0)
  assert.equal(waePoints.at(-1).blobs[2], 'stored')
  assert.equal(waePoints.at(-1).blobs[3], 'transactional')

  // Valid lead WITH RESEND_API_KEY + marketing_opt_in = true
  const sentRes = await load('/api/email-report', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.13' },
    body: JSON.stringify({
      email: 'partyhost@example.com',
      website: '',
      source_path: '/',
      marketing_opt_in: true,
    }),
  }, { DB, SITE_FUNNEL, RESEND_API_KEY: 're_secret_test' })
  assert.equal(sentRes.status, 200)
  const sentBody = await sentRes.json()
  assert.equal(sentBody.ok, true)
  assert.equal(sentBody.persisted, true)
  assert.equal(sentBody.emailed, true)
  assert.equal(resendCalls.length, 1)
  assert.equal(resendCalls[0].url, 'https://api.resend.com/emails')
  assert.equal(resendCalls[0].init.headers.authorization, 'Bearer re_secret_test')
  const sentPayload = JSON.parse(resendCalls[0].init.body)
  assert.deepEqual(sentPayload.to, ['partyhost@example.com'])
  assert.match(sentPayload.html, new RegExp(sentBody.roomCode))
  assert.equal(waePoints.at(-1).blobs[2], 'sent')
  assert.equal(waePoints.at(-1).blobs[3], 'opt_in')

  // Verify exact D1 schema and persisted rows
  const rows = db.prepare('SELECT id, email, source_path, summary_json, marketing_opt_in, created_at FROM email_leads ORDER BY created_at ASC').all()
  assert.equal(rows.length, 2)
  assert.equal(rows[0].email, 'host.one@example.com')
  assert.equal(rows[0].source_path, '/')
  assert.equal(rows[0].marketing_opt_in, 0)
  assert.equal(JSON.parse(rows[0].summary_json).groupSize, '5-8')
  assert.equal(rows[1].email, 'partyhost@example.com')
  assert.equal(rows[1].marketing_opt_in, 1)
  assert.ok(rows[0].id && rows[0].created_at)

  // D1 failure returns 503 cleanly
  const brokenDB = { prepare: () => ({ run: async () => { throw new Error('db down') }, bind: () => ({ run: async () => { throw new Error('db down') } }) }) }
  const errRes = await load('/api/email-report', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.14' },
    body: JSON.stringify({ email: 'fail@example.com' }),
  }, { DB: brokenDB, SITE_FUNNEL })
  assert.equal(errRes.status, 503)
  assert.equal(waePoints.at(-1).blobs[2], 'db_error')
})

test('WAE SITE_FUNNEL fires safely on room-creation and funnel routes and never breaks requests when writeDataPoint throws', async t => {
  const db = new DatabaseSync(':memory:')
  t.after(() => db.close())
  db.exec(weekendMigration)
  const DB = createMemoryD1(db)

  const points = []
  const SITE_FUNNEL = { writeDataPoint: pt => points.push(pt) }

  const roomRes = await load('/api/room/create', { method: 'POST' }, { SITE_FUNNEL })
  assert.equal(roomRes.status, 200)
  const roomJson = await roomRes.json()
  assert.equal(points.at(-1).blobs[0], 'room_create')
  assert.ok(!points.at(-1).blobs.includes(roomJson.roomCode), 'Must never log room codes to WAE')

  const jbRes = await load('/vs-jackbox/', { method: 'POST' }, { SITE_FUNNEL })
  assert.equal(jbRes.status, 303)
  assert.equal(points.at(-1).blobs[0], 'room_host_redirect')
  assert.equal(points.at(-1).blobs[1], '/vs-jackbox/')

  const teamRes = await load('/for-remote-teams/', { method: 'POST' }, { SITE_FUNNEL })
  assert.equal(teamRes.status, 303)
  assert.equal(points.at(-1).blobs[0], 'room_host_redirect')
  assert.equal(points.at(-1).blobs[1], '/for-remote-teams/')

  const funnelRes = await load('/_funnel', {
    method: 'POST',
    headers: {
      origin,
      'content-type': 'application/json',
      'x-shipsite-analytics-consent': '1',
      'cf-connecting-ip': '203.0.113.55',
    },
    body: JSON.stringify({ v: 1, event: 'paywall_impression', surface: 'page' }),
  }, { ENVIRONMENT: 'production', DB, SITE_FUNNEL })
  assert.equal(funnelRes.status, 204)
  assert.equal(points.at(-1).blobs[0], 'weekend_funnel')

  // Throwing SITE_FUNNEL must never break any endpoint
  const throwingWae = { writeDataPoint() { throw new Error('WAE outage') } }
  assert.equal((await load('/api/room/create', { method: 'POST' }, { SITE_FUNNEL: throwingWae })).status, 200)
  assert.equal((await load('/api/email-report', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.56' },
    body: JSON.stringify({ email: 'safe@example.com' }),
  }, { DB, SITE_FUNNEL: throwingWae })).status, 200)
})

test('homepage email capture card has email input, hidden honeypot, unchecked opt-in checkbox, and working submit script', async () => {
  assert.match(indexHtml, /id="clEmailGuideCard"/)
  assert.match(indexHtml, /id="clEmailGuideForm"[^>]*action="\/api\/email-report"/)
  assert.match(indexHtml, /<input[^>]*id="clEmailGuideInput"[^>]*name="email"[^>]*type="email"/)
  assert.match(indexHtml, /<input[^>]*id="clEmailGuideWebsite"[^>]*name="website"[^>]*tabindex="-1"/)
  const checkboxTag = indexHtml.match(/<input[^>]*id="clEmailGuideOptIn"[^>]*>/)?.[0]
  assert.ok(checkboxTag, 'Missing opt-in checkbox')
  assert.match(checkboxTag, /type="checkbox"/)
  assert.match(checkboxTag, /name="marketing_opt_in"/)
  assert.doesNotMatch(checkboxTag, /\bchecked\b/i, 'Opt-in checkbox MUST be unchecked by default')
  assert.ok(indexHtml.includes('Send me new party game packs &amp; updates (unsubscribe anytime)'))

  // Asset route serves email-report.js with immutable cache header
  const scriptRes = await load('/js/email-report.js?v=1')
  assert.equal(scriptRes.status, 200)
  assert.match(scriptRes.headers.get('cache-control') || '', /immutable/)

  // Exercise client submission script in sandbox
  const listeners = {}
  const emailInput = { value: 'host@couchlobby.test', focus() {} }
  const hpInput = { value: '' }
  const optIn = { checked: false }
  const submitBtn = { disabled: false, textContent: 'Send Guide & Link' }
  const statusChildren = []
  const statusEl = {
    className: '',
    set textContent(v) { statusChildren.length = 0; if (v) statusChildren.push(v) },
    appendChild(node) { statusChildren.push(node) },
  }
  const elements = {
    clEmailGuideForm: { addEventListener(ev, fn) { listeners[ev] = fn } },
    clEmailGuideInput: emailInput,
    clEmailGuideWebsite: hpInput,
    clEmailGuideOptIn: optIn,
    clEmailGuideSubmit: submitBtn,
    clEmailGuideStatus: statusEl,
  }
  const sent = []
  const sandbox = {
    document: {
      readyState: 'complete',
      getElementById: id => elements[id] || null,
      createTextNode: text => ({ text }),
      createElement: tag => ({ tag }),
    },
    location: { pathname: '/' },
    fetch: async (url, init) => {
      sent.push({ url, body: JSON.parse(init.body) })
      return {
        ok: true,
        status: 200,
        json: async () => ({ ok: true, emailed: true, hostUrl: 'https://couchlobby.com/?host=K7NP' }),
      }
    },
  }
  runInNewContext(emailReportJs, sandbox)
  let prevented = false
  listeners.submit({ preventDefault() { prevented = true } })
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(prevented, true)
  assert.equal(sent.length, 1)
  assert.equal(sent[0].url, '/api/email-report')
  assert.equal(sent[0].body.email, 'host@couchlobby.test')
  assert.equal(sent[0].body.marketing_opt_in, false)
  assert.equal(emailInput.value, '')
  assert.equal(submitBtn.disabled, false)
  assert.match(statusEl.className, /is-ok/)
})
