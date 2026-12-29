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
