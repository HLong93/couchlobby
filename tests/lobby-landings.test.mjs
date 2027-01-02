// node --experimental-strip-types --test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import worker from '../worker/index.ts'
import { GAMES_REGISTRY } from '../src/data/games-registry.ts'

const origin = 'https://couchlobby.com'
const allPaths = { en: '/', es: '/es/', de: '/de/', fr: '/fr/', ja: '/ja/', pt: '/pt/' }
const paths = { en: '/', fr: '/fr/', ja: '/ja/', pt: '/pt/' }
const shell = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8')
// Deliberately return a successful SPA shell for unknown paths as well.
const ASSETS = { fetch: async () => new Response(shell, { headers: { 'Content-Type': 'text/html' } }) }
const load = (path, init, env = { ASSETS }) => worker.fetch(new Request(origin + path, init), env)
const matches = (html, regex) => [...html.matchAll(regex)].map(m => m[1])

for (const [lang, path] of Object.entries(paths)) {
  test(`${path} is direct, crawlable, canonical and reciprocal regardless of Accept-Language`, async () => {
    const response = await load(path, { headers: { 'Accept-Language': 'de,ja;q=0.9,fr;q=0.5' } })
    assert.equal(response.status, 200)
    assert.equal(response.headers.get('location'), null)
    assert.match(response.headers.get('content-type'), /text\/html/)
    assert.match(response.headers.get('content-security-policy'), /wss:\/\/couchlobby.com/)
    const html = await response.text()
    assert.equal(await (await load(path + '?utm_source=test')).text(), html)
    const expectedHtmlLang = lang === 'pt' ? 'pt-BR' : lang
    assert.match(html, new RegExp(`<html lang="${expectedHtmlLang}"`))
    assert.equal(html.match(/<h1\b/gi)?.length, 1)
    assert.deepEqual(matches(html, /<link rel="canonical" href="([^"]+)"/g), [origin + path])
    const alternate = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)]
    assert.equal(alternate.length, 8)
    const expected = { ...allPaths, 'pt-BR': '/pt/', 'x-default': '/' }
    for (const [, code, href] of alternate) {
      assert.equal(href, origin + expected[code])
      delete expected[code]
    }
    assert.deepEqual(expected, {})
    const bar = html.match(/<(?:nav|details) class="cl-languages"[\s\S]*?<\/(?:nav|details)>/)[0]
    assert.deepEqual(matches(bar, /<a [^>]*href="([^"]+)"/g), Object.values(allPaths))
    assert.match(bar, new RegExp(`lang="${lang}"[^>]*aria-current="page"`))
    if (lang === 'en') return
    assert.equal((await load(path.slice(0, -1))).status, 200)
    assert.match(html, /id="open-room"/)
    assert.equal(html.match(/<li>/g)?.length, 3)
    assert.match(html, /Weekend Party Pass/)
    assert.match(html, /4,99 USD|4\.99米ドル|US\$ 4,99/)
    assert.match(html, /sans renouvellement automatique|自動更新はありません|sem renovação automática/)
    assert.match(html, /href="\/pricing"/)
    const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])
    assert.equal(schema.inLanguage, expectedHtmlLang)
    assert.equal(schema.mainEntity.length, 8)
    for (const question of schema.mainEntity) {
      assert.ok(html.includes(`<summary>${question.name}</summary><p>${question.acceptedAnswer.text}</p>`))
    }
    for (const href of new Set(matches(html, /<a [^>]*href="([^"]+)"/g))) {
      assert.equal((await load(href)).status, 200, href)
    }
  })
}

test('nonexistent paths return real 404s even when ASSETS falls back to the lobby', async () => {
  for (const prefix of ['/', '/fr/', '/ja/', '/pt/']) {
    for (const suffix of ['nonexistent', 'nonexistent/', 'nonexistent/rules', 'other/path', 'missing.html']) {
      const path = prefix + suffix
      const response = await load(path, { headers: { 'Accept-Language': 'fr' } })
      assert.equal(response.status, 404, path)
      assert.doesNotMatch(await response.text(), /hreflang=|id="clApp"/)
    }
  }
  for (const path of ['/fr/word-mole', '/pt/rules', '/ja/room/ABCD', '/ja//', '/fr/unknown.html']) {
    assert.equal((await load(path, {}, {})).status, 404, path)
  }
  const missing = { ASSETS: { fetch: async () => new Response(null, { status: 404 }) } }
  assert.equal((await load('/missing.js', {}, missing)).status, 404)
})

test('the language bar assets retain immutable caching and do not fall back to HTML', async () => {
  const assets = { fetch: async request => {
    const url = new URL(request.url)
    const file = readFileSync(new URL('../public' + url.pathname, import.meta.url))
    return new Response(file, { headers: { 'content-type': url.pathname.endsWith('.js') ? 'text/javascript' : 'text/css' } })
  } }
  const html = await (await load('/fr/')).text()
  const paths = matches(html, /(?:src|href)="(\/(?:css|js)\/lobby-[^"]+)"/g)
  assert.equal(paths.length, 3)
  for (const path of paths) {
    const response = await load(path, {}, { ASSETS: assets })
    assert.equal(response.status, 200)
    assert.match(response.headers.get('cache-control'), /immutable/)
    assert.match(response.headers.get('content-type'), /^text\/(css|javascript)$/)
    assert.ok((await response.text()).length > 0)
  }
})

test('sitemap lists only canonical landings, retains all games and excludes rooms', async () => {
  const xml = await (await load('/sitemap.xml')).text()
  const urls = matches(xml, /<loc>([^<]+)<\/loc>/g)
  const unique = new Set(urls)
  assert.equal(unique.size, urls.length)
  for (const path of Object.values(paths)) assert.ok(unique.has(origin + path), path)
  for (const game of GAMES_REGISTRY) {
    for (const suffix of ['', '/rules']) {
      const path = '/' + game.slug + suffix
      assert.ok(unique.has(origin + path), path)
      const response = await load(path)
      assert.equal(response.status, 200)
      const html = await response.text()
      assert.doesNotMatch(html, /hreflang=|cl-languages/, path)
      assert.deepEqual(matches(html, /<link rel="canonical" href="([^"]+)"/g), [origin + path])
    }
  }
  assert.doesNotMatch(xml, /<loc>[^<]*(?:\.com\/(?:api|room|join)\/|\?)/)
})

test('English deep links and non-landing pages do not acquire lobby language controls', async () => {
  for (const path of ['/room/ABCD', '/tv', '/join/ABCD', '/?host=ABCD', '/?join=ABCD', '/?tv=ABCD', '/?game=word-mole', '/pricing', '/collections', '/guides']) {
    const response = await load(path)
    assert.equal(response.status, 200, path)
    assert.doesNotMatch(await response.text(), /hreflang=|cl-languages/, path)
  }
})

test('room creation, info and upgrade still use the existing room relay and entitlement checks', async () => {
  const created = await load('/api/room/create', { method: 'POST' })
  const { roomCode, wsUrl, joinUrl } = await created.json()
  assert.match(roomCode, /^[A-HJ-NP-Z2-9]{4}$/)
  assert.equal(wsUrl, `wss://couchlobby.com/api/room/${roomCode}/ws`)
  assert.equal(joinUrl, `${origin}/?join=${roomCode}`)
  const room = `/api/room/${roomCode}`
  assert.equal((await load(room + '/ws')).status, 426)
  assert.equal((await load('/api/room/0000/ws')).status, 400)
  const PARTY_ROOM = {
    idFromName: code => code,
    get: id => ({ fetch: async request => Response.json({ id, url: request.url }) }),
  }
  const info = await (await load(room + '/info', {}, { PARTY_ROOM })).json()
  assert.deepEqual(info, { id: roomCode, url: `${origin}/info?code=${roomCode}` })
  const upgrade = await load(room + '/ws?weekendUntil=9999999999999', { headers: { Upgrade: 'websocket' } }, { PARTY_ROOM })
  assert.deepEqual(await upgrade.json(), { id: roomCode, url: `${origin}${room}/ws?code=${roomCode}` })
})
