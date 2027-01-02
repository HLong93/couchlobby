import { test } from 'node:test'
import assert from 'node:assert/strict'
import { load, origin } from '../scripts/local-worker.mjs'
import { validateRoomRoute } from '../worker/room-relay.ts'

test('comparison is discoverable, canonical and offers pricing plus a deliberate one-click host action', async () => {
  const redirect = await load('/vs-jackbox?source=test')
  assert.equal(redirect.status, 308)
  assert.equal(redirect.headers.get('location'), origin + '/vs-jackbox/?source=test')
  const page = await load('/vs-jackbox/')
  assert.equal(page.status, 200)
  const source = await page.text()
  assert.match(source, /<form [^>]*action="\/vs-jackbox\/" method="post">/)
  assert.match(source, /<button [^>]*type="submit">Start a free room/)
  assert.doesNotMatch(source, /\?host=/)
  assert.match(source, /href="\/pricing">See host pricing/)
  assert.match(source, /\$4\.99/)
  assert.match(source, /72 hours/)
  assert.match(source, /not affiliated/)
  assert.match(await (await load('/pricing')).text(), /href="\/vs-jackbox\/"/)
  assert.equal((await load('/css/compare.css?v=1')).status, 200)
  const action = await load('/vs-jackbox/', { method: 'POST' })
  assert.equal(action.status, 303)
  assert.equal(action.headers.get('cache-control'), 'no-store')
  const route = action.headers.get('location')
  assert.match(route, /^\/\?host=[A-Z2-9]{4}$/)
  assert.ok(validateRoomRoute(route.slice(-4)))
  assert.equal((await load(route)).status, 200)
  assert.equal((await load('/vs-jackbox/', { method: 'PUT' })).status, 405)
})

test('unknown paths never enter the app, even with an HTML asset fallback or no assets', async () => {
  const fallback = { fetch: async () => new Response('<h1>Fallback</h1>', { headers: { 'content-type': 'text/html' } }) }
  for (const ASSETS of [undefined, fallback]) {
    for (const path of ['/no-such-game', '/room/bad-code', '/room/0000', '/join/AB01', '/room/ABCD/extra', '/unknown/path', '/missing.html', '/img/missing.svg', '/og/no-such-game.svg', '/api/unknown']) {
      const response = await load(path, {}, { ASSETS })
      assert.equal(response.status, 404, path)
      assert.doesNotMatch(await response.text(), /Fallback|id="clApp"/)
    }
  }
  assert.equal((await load('/', {}, { ASSETS: undefined })).status, 503)
  const asset = await load('/js/lobby.js?v=18')
  assert.match(asset.headers.get('cache-control'), /immutable/)
  assert.equal((await load('/indexnow-key.txt')).status, 404)
  assert.match((await load('/9b3d7f1a5e8c2046d9a1b7e3c5f8024e.txt')).headers.get('content-type'), /^text\/plain/)
  const logo = await load('/brand/logo.svg')
  assert.equal(logo.status, 200)
  assert.match(logo.headers.get('content-type'), /^image\/svg\+xml\b/i)
  assert.match(logo.headers.get('cache-control'), /public, max-age=86400/)
  for (const shot of ['/press/couchlobby-home.png', '/press/couchlobby-wheel.png', '/press/couchlobby-pricing.png']) {
    const res = await load(shot)
    assert.equal(res.status, 200, shot)
    assert.equal(res.headers.get('content-type'), 'image/png', shot)
    assert.match(res.headers.get('cache-control'), /public, max-age=86400/, shot)
  }
  assert.equal((await load('/press/missing.png')).status, 404)
})

test('room and join links retain the app shell without indexing or caching; game alias and TV still work', async () => {
  for (const path of ['/room/ABCD', '/room/ab23/', '/join/ABCD', '/?join=ABCD', '/?tv=ABCD', '/?host=ABCD']) {
    const response = await load(path)
    assert.equal(response.status, 200, path)
    assert.match(response.headers.get('cache-control'), /no-store/)
    assert.equal(response.headers.get('x-robots-tag'), 'noindex')
    const html = await response.text()
    assert.match(html, /id="roomView"/)
    assert.doesNotMatch(html, /<article class="cl-game-index"|"@type":"ItemList"/)
  }
  assert.equal((await load('/tv')).status, 200)
  assert.match(await (await load('/quiz-showdown')).text(), /rel="canonical" href="https:\/\/couchlobby.com\/relay-trivia"/)
})

test('the public game index survives campaign links but stays out of special app views', async () => {
  const index = /<article class="cl-game-index"/
  assert.match(await (await load('/?utm_source=directory')).text(), index)
  for (const path of ['/tv', '/?tab=room', '/?game=word-mole', '/?pass=weekend', '/?waffo=return']) {
    assert.doesNotMatch(await (await load(path)).text(), index, path)
  }
})

test('room creation, info and WS dispatch retain their API boundaries and server-side pass check', async () => {
  const created = await (await load('/api/room/create', { method: 'POST' })).json()
  assert.ok(validateRoomRoute(created.roomCode))
  assert.equal(created.wsUrl, `wss://couchlobby.com/api/room/${created.roomCode}/ws`)
  assert.equal((await load('/api/room/ABCD/ws')).status, 426)
  assert.equal((await load('/api/room/0000/ws')).status, 400)
  const forwarded = []
  const PARTY_ROOM = {
    idFromName: code => code,
    get: code => ({ fetch: async request => {
      assert.equal(code, 'ABCD')
      forwarded.push(new URL(request.url))
      return new Response(null, { status: 204 })
    } }),
  }
  await load('/api/room/abcd/info', {}, { PARTY_ROOM })
  await load('/api/room/abcd/ws?role=host&weekendUntil=9999999999999', { headers: { Upgrade: 'websocket' } }, { PARTY_ROOM })
  assert.equal(forwarded[0].href, origin + '/info?code=ABCD')
  assert.equal(forwarded[1].searchParams.get('code'), 'ABCD')
  assert.equal(forwarded[1].searchParams.get('role'), 'host')
  assert.equal(forwarded[1].searchParams.has('weekendUntil'), false)
})
