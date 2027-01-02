// node --experimental-strip-types --test tests/localized-home.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import worker from '../worker/index.ts'
import { GAMES_REGISTRY } from '../src/data/games-registry.ts'
import { WAVE1B_CLUSTERS, clusterAlternateEntries, clusterForPath } from '../src/content/wave1b-es-pt.ts'

const site = 'https://couchlobby.com'
const shell = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8')
const assets = { fetch: async request => new URL(request.url).pathname === '/index.html'
  ? new Response(shell, { headers: { 'content-type': 'text/html' } })
  : new Response(null, { status: 404 }) }
const load = (path, options = {}, env = { ASSETS: assets }, origin = site) =>
  worker.fetch(new Request(origin + path, options), env)

// Independent release inventory: deleting a locale must not silently turn a
// six-way symmetry test into a passing smaller symmetry test.
const paths = { en: '/', es: '/es/', de: '/de/', fr: '/fr/', ja: '/ja/', pt: '/pt/' }
const expected = [
  ['en', site + '/'],
  ['es', site + '/es/'],
  ['de', site + '/de/'],
  ['fr', site + '/fr/'],
  ['ja', site + '/ja/'],
  ['pt-BR', site + '/pt/'],
  ['pt', site + '/pt/'],
  ['x-default', site + '/'],
]
const clusterPaths = new Set(WAVE1B_CLUSTERS.flatMap(c => [c.enPath, c.esPath, c.ptPath]))
const links = html => Array.from(html.matchAll(/<(?:xhtml:)?link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g), m => m.slice(1))
const canonicals = html => Array.from(html.matchAll(/<link rel="canonical" href="([^"]+)"/g), m => m[1])

test('each home has a self canonical, the identical seven alternates and native navigation before JS', async () => {
  for (const [lang, path] of Object.entries(paths)) {
    const response = await load(path)
    assert.equal(response.status, 200)
    assert.match(response.headers.get('content-security-policy'), /script-src 'self'/)
    const html = await response.text()
    const expectedHtmlLang = lang === 'pt' ? 'pt-BR' : lang
    assert.match(html, new RegExp(`<html lang="${expectedHtmlLang}"`))
    assert.deepEqual(canonicals(html), [site + path])
    assert.deepEqual(links(html.split('</head>')[0]), expected)
    const navMatch = html.match(/<(?:nav|details) class="cl-languages"[^>]*>([\s\S]*?)<\/(?:nav|details)>/)
    assert.ok(navMatch, path)
    const anchors = Array.from(navMatch[1].matchAll(/<a ([^>]+)>([^<]+)<\/a>/g)).map(([, attrs, label]) => ({
      lang: attrs.match(/\blang="(\w+)"/)?.[1],
      hreflang: attrs.match(/\bhreflang="(\w+)"/)?.[1],
      href: attrs.match(/\bhref="([^"]+)"/)?.[1],
      current: attrs.includes('aria-current="page"'),
      label,
    }))
    assert.deepEqual(anchors.map(a => [a.lang, a.href]), Object.entries(paths))
    assert.deepEqual(anchors.map(a => a.hreflang), Object.keys(paths))
    assert.deepEqual(anchors.map(a => a.label), ['English', 'Español', 'Deutsch', 'Français', '日本語', 'Português'])
    assert.deepEqual(anchors.filter(a => a.current).map(a => a.lang), [lang])
    assert.doesNotMatch(html, /http-equiv="refresh"/i)
    for (const headers of [{ 'accept-language': 'de-DE', 'user-agent': 'Googlebot' },
      { 'accept-language': 'es-MX', cookie: '__Host-siteLang=es', 'user-agent': 'Browser' }]) {
      const variant = await load(path + '?utm_source=example', { headers }, undefined, 'https://preview.example')
      assert.equal(variant.status, 200)
      assert.equal(variant.headers.has('location'), false)
      assert.equal(variant.headers.has('set-cookie'), false)
      assert.equal(await variant.text(), html)
    }
    const head = await load(path, { method: 'HEAD' })
    assert.equal(head.status, 200)
    assert.equal(await head.text(), '')
  }
})

test('native landing copy: one H1, eight visible Q&As in JSON-LD order and working English exits', async () => {
  for (const [path, title, heading, hint] of [
    ['/es/', 'Juegos de fiesta en la tele con tu celular | CouchLobby', 'Juegos de fiesta en la tele, usando tu celular como control', 'En inglés'],
    ['/de/', 'Partyspiele am Fernseher mit dem Handy als Buzzer', 'Wer drückt zuerst? Spielt es auf dem Sofa aus.', 'Auf Englisch'],
  ]) {
    const html = await (await load(path)).text()
    assert.deepEqual([...html.matchAll(/<h1\b[^>]*>(.*?)<\/h1>/g)].map(m => m[1]), [heading])
    assert.deepEqual([...html.matchAll(/<title>(.*?)<\/title>/g)].map(m => m[1]), [title])
    const descriptions = [...html.matchAll(/<meta name="description" content="([^"]+)"/g)]
    assert.equal(descriptions.length, 1)
    assert.ok(descriptions[0][1].length > 100)
    const faq = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1])
    assert.equal(faq['@type'], 'FAQPage')
    const visible = html.match(/<section id="faq">([\s\S]*?)<\/section>/)[1]
    const pairs = [...visible.matchAll(/<article><h3>(.*?)<\/h3><p>(.*?)<\/p><\/article>/g)]
    assert.equal(pairs.length, 8)
    assert.deepEqual(faq.mainEntity, pairs.map(([, name, text]) => ({
      '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text },
    })))
    assert.match(html, /Weekend Party Pass: [^<]*(?:US\$4\.99|4,99 USD) [^<]*72/)
    for (const target of ['/?tab=room', '/?pass=weekend']) {
      assert.ok(html.includes(`<a class="local-cta" href="${target}" hreflang="en">`))
      assert.ok(html.split(`href="${target}"`)[1].split('</a>')[0].includes(hint))
    }
    for (const [, href] of html.matchAll(/<a [^>]*href="([^"]+)"/g)) {
      if (href.startsWith('#')) assert.ok(html.includes(`id="${href.slice(1)}"`))
      else assert.equal((await load(href)).status, 200, href)
    }
  }
})

test('sitemap keeps all English games and rules; canonical homes and Wave-1B clusters carry reciprocal xhtml links', async () => {
  const response = await load('/sitemap.xml', {}, undefined, 'https://preview.example')
  assert.match(response.headers.get('content-type'), /application\/xml/)
  const xml = await response.text()
  assert.match(xml, /xmlns:xhtml="http:\/\/www.w3.org\/1999\/xhtml"/)
  const seen = new Set()
  for (const [, entry] of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = new URL(entry.match(/<loc>(.*?)<\/loc>/)[1])
    assert.equal(loc.origin, site)
    assert.ok(!seen.has(loc.pathname), loc.href)
    seen.add(loc.pathname)
    const cluster = clusterForPath(loc.pathname)
    const expectedLinks = Object.values(paths).includes(loc.pathname)
      ? expected
      : cluster
        ? clusterAlternateEntries(cluster).map(({ hreflang, path }) => [hreflang, site + path])
        : []
    assert.deepEqual(links(entry), expectedLinks, loc.href)
  }
  assert.equal((xml.match(/<xhtml:link /g) || []).length, 6 * 8 + WAVE1B_CLUSTERS.length * 3 * 5)
  for (const path of [...Object.values(paths), ...clusterPaths, '/about', '/pricing', '/terms', '/privacy', '/collections', '/guides',
    ...GAMES_REGISTRY.flatMap(g => ['/' + g.slug, '/' + g.slug + '/rules'])]) assert.ok(seen.has(path), path)
  for (const path of seen) {
    const page = await load(path)
    assert.equal(page.status, 200, path)
    const html = await page.text()
    assert.deepEqual(canonicals(html), [site + path])
    if (!Object.values(paths).includes(path) && !clusterPaths.has(path)) {
      assert.doesNotMatch(html, /rel="alternate"|cl-languages|clLocaleHint/, path)
    }
  }
})

test('GET and HEAD for unregistered pages never reach assets, redirect, or leak an English lobby', async () => {
  const env = { ASSETS: { fetch: () => assert.fail('unexpected asset lookup') } }
  for (const path of ['/es/nonexistent', '/de/nonexistent', '/de/flash-buzzer', '/es/room/ABCD', '/de/api/room/create',
    '/es/index.html', '/de/missing.css', '/es', '/de', '/es//', '/DE/', '/es-MX/', '/en/', '/ja/nonexistent', '/fr/nonexistent', '/pt/nonexistent',
    '//', '//es/', '/%65s/', '/de%2F', '/es%2Fnonexistent', '/og/nonexistent.svg',
    '/zz/missing', '/unregistered', '/es/unknown?join=ABCD']) {
    for (const method of ['GET', 'HEAD']) {
      const response = await load(path, { method, headers: { 'accept-language': 'es' } }, env)
      assert.equal(response.status, 404, path)
      assert.equal(response.headers.has('location'), false)
      const html = await response.text()
      if (method === 'HEAD') assert.equal(html, '')
      else assert.match(html, /content="noindex"/)
      assert.doesNotMatch(html, /clApp|rel="alternate"|rel="canonical"/)
    }
  }
  for (const path of ['/es/', '/de/']) {
    const response = await load(path, { method: 'POST' })
    assert.equal(response.status, 405)
    assert.equal(response.headers.get('allow'), 'GET, HEAD')
  }
  for (const path of ['/og/home.svg', '/og/flash-buzzer.svg', '/og/quiz-showdown.svg']) {
    const response = await load(path)
    assert.equal(response.status, 200)
    assert.match(response.headers.get('content-type'), /image\/svg\+xml/)
  }
  assert.equal((await load('/js/missing.js')).status, 404)
  assert.equal((await load('/', {}, {})).status, 503)
})

test('room, TV, game aliases and payment deep links keep the app and omit language UI', async () => {
  for (const path of ['/room/ABCD', '/room/ABCD/ws', '/join/ABCD', '/tv', '/play-100.html', '/quiz-showdown',
    '/?join=ABCD', '/?host=ABCD', '/?tv=ABCD', '/?game=word-mole', '/?pass=weekend', '/?waffo=return', '/?tab=room']) {
    const response = await load(path)
    assert.equal(response.status, 200, path)
    const html = await response.text()
    assert.match(html, /id="clApp"/)
    assert.doesNotMatch(html, /clLocaleHint|cl-languages|rel="alternate"|home-languages/)
  }
})

test('room creation, info and WebSocket upgrades still use the original room binding', async () => {
  const { roomCode, wsUrl, joinUrl } = await (await load('/api/room/create', { method: 'POST' })).json()
  assert.equal(joinUrl, `${site}/?join=${roomCode}`)
  const path = `/api/room/${roomCode}/ws`
  assert.equal(wsUrl, 'wss://couchlobby.com' + path)
  assert.equal((await load(path)).status, 426)
  const forwarded = []
  const env = { PARTY_ROOM: {
    idFromName: name => name,
    get: id => {
      assert.equal(id, roomCode)
      return { fetch: async request => { forwarded.push(request); return new Response('relay') } }
    },
  } }
  const upgrade = await load(path, { headers: { Upgrade: 'websocket' } }, env)
  assert.equal(await upgrade.text(), 'relay')
  assert.equal(forwarded[0].headers.get('upgrade'), 'websocket')
  assert.equal(forwarded[0].url, site + path + '?code=' + roomCode)
  await load(`/api/room/${roomCode}/info`, {}, env)
  assert.equal(forwarded[1].url, site + '/info?code=' + roomCode)
})
