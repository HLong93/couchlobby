// node --experimental-strip-types --test tests/public-pages.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import worker from '../worker/index.ts'
import { GAMES_REGISTRY } from '../src/data/games-registry.ts'
import { prices } from '../billing/catalog.mjs'

const origin = 'https://couchlobby.com'
const home = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8')
const file = 'https://static.cloudflareinsights.com/beacon.min.js'
const load = (path, policy = '', site = origin) => {
  const headers = { 'content-type': 'text/html; charset=utf-8' }
  if (policy) headers['content-security-policy'] = policy
  const env = { ASSETS: { fetch: async () => new Response(home, { headers }) } }
  return worker.fetch(new Request(site + path), env)
}
// Model real asset misses: only the root serves the app shell.
const assets = {
  fetch: async request => {
    const path = new URL(request.url).pathname
    if (path === '/') return new Response(home)
    if (path === '/sample-asset.txt') return new Response('fixture-key')
    if (path === '/js/lobby.js') return new Response('fixture-script')
    return new Response(null, { status: 404 })
  },
}
const route = (path, method = 'GET') => worker.fetch(new Request(origin + path, { method }), { ASSETS: assets })

const directive = (policy, name) =>
  policy.split(';').map(s => s.trim().split(/\s+/)).find(tokens => tokens[0] === name)?.slice(1) || []

test('allow just the Cloudflare beacon script and its versioned path on public game pages', async () => {
  for (const path of ['/', '/category-sprint', '/category-sprint/rules', '/collections/tv-couch-party-games']) {
    const response = await load(path)
    assert.equal(response.status, 200)
    const policy = response.headers.get('content-security-policy')
    const scripts = directive(policy, 'script-src')
    assert.deepEqual(scripts.filter(v => v.includes('cloudflareinsights.com')), [file, file + '/'], path)
    assert.ok(scripts.includes('https://www.clarity.ms'))
    assert.ok(directive(policy, 'connect-src').includes('wss://couchlobby.com'))
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff')
    assert.ok(!directive(policy, 'connect-src').some(v => v.includes('cloudflareinsights.com')))
  }
})

test('preserve unrelated restrictions and avoid changing preview headers', async () => {
  const original = "default-src 'self'; script-src-elem 'self'; object-src 'none'; frame-ancestors 'none'"
  const page = await load('/', original)
  const policy = page.headers.get('content-security-policy')
  for (const name of ['script-src', 'script-src-elem']) {
    assert.ok(directive(policy, name).includes(file + '/'))
  }
  assert.deepEqual(directive(policy, 'object-src'), ["'none'"])
  assert.deepEqual(directive(policy, 'frame-ancestors'), ["'none'"])
  const preview = await load('/', original, 'https://preview.example')
  assert.equal(preview.headers.get('content-security-policy'), original)
})

test('give Category Sprint and its rules separate descriptions and self-referencing canonicals', async () => {
  const descriptions = new Set()
  for (const path of ['/category-sprint', '/category-sprint/rules']) {
    const html = await (await load(path)).text()
    const link = [...html.matchAll(/<link[^>]*rel="canonical"[^>]*href="([^"]+)"/gi)]
    assert.deepEqual(link.map(x => x[1]), [origin + path])
    const desc = [...html.matchAll(/<meta[^>]*name="description"[^>]*content="([^"]+)"/gi)]
    assert.equal(desc.length, 1)
    descriptions.add(desc[0][1])
  }
  assert.equal(descriptions.size, 2)
})

test('every game and rules URL has its own description, also used in link previews', async () => {
  const seen = new Set()
  for (const game of GAMES_REGISTRY) {
    for (const suffix of ['', '/rules']) {
      const path = '/' + game.slug + suffix
      const response = await load(path)
      assert.equal(response.status, 200, path)
      const html = await response.text()
      const descriptions = [...html.matchAll(/<meta[^>]*name="description"[^>]*content="([^"]+)"/gi)]
      assert.equal(descriptions.length, 1, path)
      const description = descriptions[0][1]
      assert.ok(!seen.has(description), 'Duplicate description at ' + path)
      seen.add(description)
      if (suffix) {
        assert.ok(html.includes('property="og:description" content="' + description + '"'), path)
        assert.ok(html.includes('name="twitter:description" content="' + description + '"'), path)
        assert.ok(html.includes('rel="canonical" href="' + origin + path + '"'), path)
      }
    }
  }
  assert.equal(seen.size, GAMES_REGISTRY.length * 2)
})

test('unknown pages and assets never fall through to the lobby or inherit its cache policy', async () => {
  for (const path of ['/nonexistent-check-404?game=word-mole', '/roommate', '/unknown/nested/', '/join/ABC',
    '/guides/missing', '/collections/missing', '/missing/rules', '/og/missing.svg', '/js/missing.js?v=18']) {
    for (const method of ['GET', 'HEAD']) {
      const response = await route(path, method)
      assert.equal(response.status, 404, path)
      assert.equal(response.headers.get('cache-control'), 'no-store')
      assert.match(response.headers.get('x-robots-tag'), /noindex/)
      const body = await response.text()
      if (method === 'HEAD') assert.equal(body, '')
      else {
        assert.match(body, /<h1>Page not found<\/h1>/)
        assert.doesNotMatch(body, /canonical|stageView|<script|nonexistent-check/)
      }
    }
  }
  const api = await route('/api/missing')
  assert.equal(api.status, 404)
  assert.deepEqual(await api.json(), { ok: false, error: 'NOT_FOUND' })
  assert.equal((await worker.fetch(new Request(origin), {})).status, 503)
  assert.equal((await worker.fetch(new Request(origin + '/word-mole'), {
    ASSETS: { fetch: async () => new Response(null, { status: 404 }) },
  })).status, 503)
})

test('keep room, alias, API, card, and static asset routes ahead of the 404', async () => {
  for (const path of ['/tv', '/join/ABCD', '/room/ABCD', '/room/ABCD/player', '/?join=ABCD', '/play-100.html', '/quiz-showdown']) {
    const response = await route(path)
    assert.equal(response.status, 200, path)
    const body = await response.text()
    assert.match(body, /id="stageView"/)
    if (path === '/quiz-showdown') assert.match(body, /rel="canonical" href="https:\/\/couchlobby.com\/relay-trivia"/)
  }
  for (const path of ['/host-pass', '/quiz-showdown/rules', '/og/home.svg', '/og/quiz-showdown.svg', '/api/health']) {
    assert.equal((await route(path)).status, 200, path)
  }
  assert.equal((await route('/api/room/ABCD/ws')).status, 426)
  assert.equal((await route('/indexnow-key.txt')).status, 404)
  assert.equal(await (await route('/9b3d7f1a5e8c2046d9a1b7e3c5f8024e.txt')).text(), '9b3d7f1a5e8c2046d9a1b7e3c5f8024e')
  assert.equal(await (await route('/sample-asset.txt')).text(), 'fixture-key')
  const script = await route('/js/lobby.js?v=18')
  assert.match(script.headers.get('cache-control'), /immutable/)
  assert.equal(await script.text(), 'fixture-script')
})

test('every sitemap page has one real source H1 and games retain their structured data', async () => {
  const xml = await (await route('/sitemap.xml')).text()
  const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => new URL(match[1]).pathname)
  const games = new Map(GAMES_REGISTRY.map(game => ['/' + game.slug, game.name]))
  assert.ok(paths.includes('/') && [...games.keys()].every(path => paths.includes(path)))
  for (const path of paths) {
    const response = await route(path)
    assert.equal(response.status, 200, path)
    const html = await response.text()
    const headings = [...html.matchAll(/<h1\b[^>]*>(.*?)<\/h1>/gis)]
    assert.equal(headings.length, 1, path)
    assert.ok(headings[0][1].trim(), path)
    assert.doesNotMatch(html, /Game Name/, path)
    if (games.has(path)) {
      assert.equal(headings[0][1].replaceAll('&amp;', '&'), games.get(path), path)
      assert.match(html, /"@type"\s*:\s*\["VideoGame"\s*,\s*"WebApplication"\]/, path)
    } else if (path.endsWith('/rules')) {
      assert.match(html, /"@type"\s*:\s*"HowTo"/, path)
    }
  }
})

test('only the actual weekend SKU has an emphasized, actionable pricing card', async () => {
  assert.equal(prices.weekend, 499)
  for (const path of ['/pricing', '/host-pass']) {
    const html = await (await load(path)).text()
    const card = html.match(/<section class="card card-popular"[\s\S]*?<\/section>/)?.[0]
    assert.ok(card)
    assert.match(card, /\$4\.99 <span>\/ 72 hours/)
    assert.ok(card.includes('One-Time Payment · No Auto-Renewal · Instant Room Unlock'))
    assert.ok(card.includes('href="/?pass=weekend">Open Weekend Party Pass — $4.99</a>'))
    assert.equal(html.split('href="/?pass=weekend"').length, 2)
    assert.equal(html.split('class="card card-popular"').length, 2)
    const planned = html.split('</section>')[1].split('</main>')[0]
    assert.match(planned, /<details class="planned-footnote">/)
    assert.doesNotMatch(planned, /<details[^>]*\bopen\b/)
    assert.doesNotMatch(planned, /class="card\b/)
    assert.match(planned, /PLANNED[\s\S]+\$29\/yr[\s\S]+PLANNED FOR ORGANIZATIONS[\s\S]+\$49\/yr/)
    assert.doesNotMatch(planned, /<a |<button/)
  }
})

test('unknown routes and asset misses stay 404; valid games, TV, room and join routes retain the app', async () => {
  const env = { ASSETS: { fetch: async req => new URL(req.url).pathname === '/index.html'
    ? new Response(home) : new Response(null, { status: 404 }) } }
  for (const path of ['/unknown-game', '/unknown-game/rules', '/missing/nested', '/css/missing.css', '/room/too-long', '/api/room/ABCD/unknown']) {
    const r = await worker.fetch(new Request(origin + path), env)
    assert.equal(r.status, 404, path)
    assert.doesNotMatch(await r.text(), /js\/lobby\.js/)
  }
  for (const path of ['/', '/tv', '/join/ABCD', '/room/ABCD', '/category-sprint', '/?join=ABCD']) {
    const r = await worker.fetch(new Request(origin + path), env)
    assert.equal(r.status, 200, path)
    assert.match(await r.text(), /js\/lobby\.js/)
  }
})

test('room creation, info and WebSocket forwarding remain independent of paywall tracking', async () => {
  const forwarded = []
  const env = { PARTY_ROOM: {
    idFromName: name => name,
    get: id => ({ fetch(req) { forwarded.push([id, new URL(req.url), req.headers.get('upgrade')]); return new Response() } })
  } }
  const get = (path, headers) => worker.fetch(new Request(origin + path, { headers }), env)
  const room = await (await get('/api/room/create')).json()
  assert.equal(room.wsUrl, `wss://couchlobby.com/api/room/${room.roomCode}/ws`)
  assert.equal((await get('/api/room/ABCD/ws')).status, 426)
  assert.equal((await get('/api/room/ABCD/info')).status, 200)
  await get('/api/room/abcd/ws?weekendUntil=9999999999999', { upgrade: 'websocket' })
  assert.equal(forwarded.length, 2)
  assert.equal(forwarded[0][1].pathname, '/info')
  const [id, url, upgrade] = forwarded[1]
  assert.equal(id, 'ABCD')
  assert.equal(url.searchParams.get('code'), 'ABCD')
  assert.equal(url.searchParams.has('weekendUntil'), false)
  assert.equal(upgrade, 'websocket')
})
