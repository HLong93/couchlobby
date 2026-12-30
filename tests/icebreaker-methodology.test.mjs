// node --experimental-strip-types --test
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import { gzipSync } from 'node:zlib'
import { icebreakers } from '../src/content/icebreakers.ts'
import worker from '../worker/index.ts'

const origin = 'https://couchlobby.com'
const card = '/embed/icebreaker/'
const method = '/methodology/'
const load = (path, init, env = {}) => worker.fetch(new Request(origin + path, init), env)
const inlineScript = html => html.match(/<script>([\s\S]*?)<\/script>/)[1]

test('both standalone pages have one canonical, one source H1, a footer entry and a sitemap entry', async () => {
  const sitemap = await (await load('/sitemap.xml')).text()
  const locations = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1])
  const about = await (await load('/about')).text()
  for (const path of [card, method]) {
    const response = await load(path + '?utm_source=test')
    assert.equal(response.status, 200)
    const html = await response.text()
    assert.equal(html.match(/<h1\b/gi)?.length, 1)
    assert.deepEqual([...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map(m => m[1]), [origin + path])
    assert.equal(locations.filter(loc => loc === origin + path).length, 1)
    assert.ok(!locations.includes(origin + path.slice(0, -1)))
    assert.ok(about.includes(`href="${path}"`))
    assert.doesNotMatch(html, /noindex|utm_source|<script[^>]*\bsrc=|clarity-consent|googletagmanager|site-measurement|account-nav/i)
    assert.equal(response.headers.has('set-cookie'), false)
    const head = await load(path, { method: 'HEAD' })
    assert.equal(head.status, 200)
    assert.equal(head.body, null)
    assert.equal(head.headers.get('content-security-policy'), response.headers.get('content-security-policy'))
    const alias = await load(path.slice(0, -1))
    assert.equal(alias.status, 308)
    assert.equal(alias.headers.get('location'), origin + path)
    assert.equal((await load(path, { method: 'POST' })).status, 405)
  }
})

test('methodology describes account, relay, display and measurement boundaries with connected AboutPage data', async () => {
  const response = await load(method)
  assert.match(response.headers.get('content-security-policy'), /frame-ancestors 'none'/)
  const html = await response.text()
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1])
  assert.equal(schema['@context'], 'https://schema.org')
  assert.equal(schema['@type'], 'AboutPage')
  assert.equal(schema.url, origin + method)
  assert.equal(schema.about['@id'], schema.publisher['@id'])
  assert.equal(schema.isPartOf.url, origin + '/')
  for (const term of ['WebSocket', 'BroadcastChannel', 'creating an account', 'TV', 'phone', 'optional Google Analytics', 'cookie', '/privacy', '/about']) {
    assert.ok(html.includes(term), term)
  }
})

test('only the card permits third-party framing; hash sources match delivered bytes, with no tracking or app access', async () => {
  const response = await load(card, { headers: { Cookie: 'fixture=unused' } })
  const html = await response.text()
  assert.equal(html, await (await load(card)).text())
  const policy = response.headers.get('content-security-policy')
  assert.match(policy, /frame-ancestors \*/)
  assert.match(policy, /connect-src 'none'/)
  assert.match(policy, /sandbox allow-scripts/)
  assert.doesNotMatch(policy, /allow-same-origin|allow-top-navigation|unsafe-|https?:/)
  assert.equal(response.headers.get('referrer-policy'), 'no-referrer')
  assert.equal(response.headers.has('x-frame-options'), false)
  assert.equal(response.headers.has('set-cookie'), false)
  const js = inlineScript(html)
  assert.doesNotMatch(js, /document\.cookie|localStorage|sessionStorage|indexedDB|fetch\(|postMessage|sendBeacon|clipboard\.read|XMLHttpRequest|WebSocket/)
  for (const [kind, text] of [['script', js], ['style', html.match(/<style>([\s\S]*?)<\/style>/)[1]]]) {
    const hash = createHash('sha256').update(text).digest('base64')
    assert.ok(policy.includes(`${kind}-src 'sha256-${hash}';`))
  }
  assert.ok(gzipSync(html).length <= 40 * 1024 && gzipSync(js).length <= 12 * 1024)
  assert.match(html, /href="https:\/\/couchlobby\.com\/" target="_blank" rel="nofollow noopener noreferrer">couchlobby\.com/)
  assert.match(html, /&lt;iframe src="https:\/\/couchlobby\.com\/embed\/icebreaker\/"[^>]*credentialless/)
})

test('daily deck: unique short pairs, UTC rollover, no immediate repeats, and accessible copy fallback', async () => {
  assert.equal(icebreakers.length, 56)
  assert.equal(new Set(icebreakers.map(([q]) => q)).size, 56)
  for (const [q, follow] of icebreakers) assert.ok(q && q.length <= 110 && follow && follow.length <= 90)
  const html = await (await load(card)).text()
  // Exercise the exact client script in the response without a browser dependency.
  const nodes = Object.fromEntries([...html.matchAll(/\bid="([\w-]+)"/g)].map(m => [m[1], {}]))
  nodes.brand = { isConnected: true, remove() { this.isConnected = false } }
  nodes.code.value = html.match(/<textarea[^>]+>(.*?)<\/textarea>/)[1].replaceAll('&lt;', '<')
  let now = '2026-01-01T23:59:59Z', onMidnight, copied, selected
  const window = { addEventListener() {}, getSelection: () => ({ selectAllChildren: el => { selected = el } }) }
  const navigator = { clipboard: { writeText: async value => { copied = value } } }
  runInNewContext(inlineScript(html), {
    self: window, top: window, window, navigator, location: { hash: '' },
    document: { getElementById: id => nodes[id], addEventListener() {} },
    Date: class extends Date { constructor() { super(now) } },
    setTimeout: fn => { onMidnight = fn }, clearTimeout() {},
  })
  assert.equal(nodes.question.textContent, icebreakers[0][0])
  assert.equal(nodes.follow.textContent, icebreakers[0][1])
  nodes.extra.open = true
  now = '2026-01-02T00:00:00Z'
  onMidnight()
  assert.equal(nodes.question.textContent, icebreakers[1][0])
  assert.equal(nodes.extra.open, false)
  for (let i = 0; i < 100; i++) {
    const last = nodes.question.textContent
    nodes.next.onclick()
    assert.notEqual(nodes.question.textContent, last)
    assert.ok(icebreakers.some(([q, f]) => q === nodes.question.textContent && f === nodes.follow.textContent))
  }
  await nodes['copy-question'].onclick()
  assert.equal(copied, nodes.question.textContent)
  nodes.credit.checked = false
  nodes.credit.onchange()
  await nodes['copy-html'].onclick()
  assert.equal(nodes.brand.isConnected, false)
  assert.equal(copied, nodes.code.value)
  assert.ok(copied.includes(card + '#credit=off'))
  navigator.clipboard.writeText = async () => { throw new Error('denied') }
  await nodes['copy-question'].onclick()
  assert.equal(selected, nodes.question)
  assert.match(nodes['question-status'].textContent, /Ctrl\/Cmd\+C/)
})

test('unknown routes and missing assets stay 404; lobby, games, static caching and room links stay live', async () => {
  const home = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8')
  const env = { ASSETS: { fetch: async req => {
    const path = new URL(req.url).pathname
    if (path === '/index.html') return new Response(home, { headers: { 'content-type': 'text/html' } })
    if (path === '/js/lobby.js') return new Response('asset')
    return new Response(null, { status: 404 })
  } } }
  for (const path of ['/missing', '/unknown/path/', '/embed/', card + 'other', card + '/', '/embed/other', method + 'extra', '/js/missing.js', '/api/room/ABCD/unrecognized']) {
    for (const bindings of [env, {}]) {
      const response = await load(path, {}, bindings)
      assert.equal(response.status, 404, path)
      assert.doesNotMatch(response.headers.get('content-security-policy') || '', /frame-ancestors \*/)
    }
  }
  for (const path of ['/', '/tv', '/join/ABCD', '/room/ABCD', '/?join=ABCD', '/?tv=ABCD', '/word-mole', '/word-mole/rules', '/about']) {
    const response = await load(path, {}, env)
    assert.equal(response.status, 200, path)
    assert.doesNotMatch(response.headers.get('content-security-policy'), /frame-ancestors \*/)
    assert.ok((await response.text()).includes('CouchLobby'))
  }
  assert.match((await load('/js/lobby.js?v=17', {}, env)).headers.get('cache-control'), /immutable/)
})

test('room creation, info, WebSocket upgrade and entitlement filtering still reach the room handler', async () => {
  const { roomCode, wsUrl } = await (await load('/api/room/create', { method: 'POST' })).json()
  const room = '/api/room/' + roomCode
  assert.equal(wsUrl, 'wss://couchlobby.com' + room + '/ws')
  assert.equal((await load(room + '/ws')).status, 426)
  const relay = { PARTY_ROOM: { idFromName: id => id, get: id => ({ fetch: async req => {
    assert.equal(id, roomCode)
    return Response.json({ url: req.url, upgrade: req.headers.get('upgrade') })
  } }) } }
  const info = await load(room + '/info', {}, relay)
  assert.equal((await info.json()).url, `${origin}/info?code=${roomCode}`)
  const ws = await load(room + '/ws?weekendUntil=123', { headers: { Upgrade: 'websocket' } }, relay)
  assert.deepEqual(await ws.json(), { url: `${origin}${room}/ws?code=${roomCode}`, upgrade: 'websocket' })
})
