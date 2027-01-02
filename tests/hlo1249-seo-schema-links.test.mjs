// node --experimental-strip-types --test tests/hlo1249-seo-schema-links.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { parse } from 'parse5'
import worker from '../worker/index.ts'
import { GAMES_REGISTRY } from '../src/data/games-registry.ts'
import { load, origin } from '../scripts/local-worker.mjs'

const indexHtml = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8')
const tabletopJs = readFileSync(new URL('../public/js/ui-engines-tabletop.js', import.meta.url), 'utf8')

const mockAssets = {
  async fetch(request) {
    const pathname = new URL(request.url).pathname
    if (pathname === '/' || pathname === '/index.html' || pathname === '/play-100.html') {
      return new Response(indexHtml, { headers: { 'content-type': 'text/html; charset=utf-8' } })
    }
    return new Response(null, { status: 404 })
  },
}

function* elements(node) {
  if (node.tagName) yield node
  for (const child of node.childNodes || []) yield* elements(child)
}
const attr = (node, name) => node.attrs.find(a => a.name === name)?.value
const text = node => node.value ?? (node.childNodes || []).map(text).join('')

function collectUrlsFromJsonLd(value, out = []) {
  if (!value || typeof value !== 'object') return out
  if (Array.isArray(value)) {
    for (const item of value) collectUrlsFromJsonLd(item, out)
    return out
  }
  for (const [k, v] of Object.entries(value)) {
    if (typeof v === 'string' && /^(?:https?:)?\/\//i.test(v)) out.push([k, v])
    else if (v && typeof v === 'object') collectUrlsFromJsonLd(v, out)
  }
  return out
}

test('www.couchlobby.com (URL and Host header) forces https://couchlobby.com across canonical, OG, JSON-LD, robots.txt, and sitemap.xml while preserving localhost and pages.dev', async () => {
  const routes = [
    '/',
    '/excuses-inc',
    '/word-mole',
    '/word-mole/rules',
    '/bracket-board',
    '/bracket-generator/',
    '/daily-mini',
    '/daily-mini/rules',
    '/collections',
    '/collections/two-player-games',
    '/guides',
    '/guides/pass-and-play-phone-games',
    '/party-games-for-4-players/',
    '/icebreaker-wheel/',
    '/game-night-room-planner/',
    '/tie-breaker-games-for-adults/',
    '/vs-jackbox/',
    '/vs-gartic-phone/',
    '/help/',
    '/for-remote-teams/',
    '/methodology/',
    '/about',
    '/pricing',
    '/privacy',
    '/terms',
    '/es/',
    '/pt/',
    '/fr/',
    '/es/alternativa-jackbox/',
    '/pt/alternativa-jackbox/',
    '/es/juegos-para-zoom-equipos/',
    '/pt/jogos-para-zoom-equipes/',
    '/es/juegos-con-un-solo-celular/',
    '/pt/jogos-com-um-celular/',
  ]

  for (const path of routes) {
    for (const req of [
      new Request(`https://www.couchlobby.com${path}`),
      new Request(`http://www.couchlobby.com${path}`),
      new Request(`http://127.0.0.1:8787${path}`, { headers: { Host: 'www.couchlobby.com' } }),
    ]) {
      const res = await worker.fetch(req, { ASSETS: mockAssets })
      assert.equal(res.status, 200, `${req.url} (${req.headers.get('host') || ''})`)
      const html = await res.text()
      assert.doesNotMatch(html, /www\.couchlobby\.com/i, `Leaked www. on ${path}`)

      const nodes = [...elements(parse(html, { scriptingEnabled: false }))]
      const canonicals = nodes
        .filter(n => n.tagName === 'link' && attr(n, 'rel') === 'canonical')
        .map(n => attr(n, 'href'))
      assert.deepEqual(canonicals, [`${origin}${path}`], `Canonical mismatch on ${path}`)

      const ogUrls = nodes
        .filter(n => n.tagName === 'meta' && attr(n, 'property') === 'og:url')
        .map(n => attr(n, 'content'))
      assert.deepEqual(ogUrls, [`${origin}${path}`], `og:url mismatch on ${path}`)

      const ldBlocks = nodes
        .filter(n => n.tagName === 'script' && attr(n, 'type') === 'application/ld+json')
        .map(n => JSON.parse(text(n)))
      for (const block of ldBlocks) {
        for (const [k, v] of collectUrlsFromJsonLd(block)) {
          assert.doesNotMatch(v, /www\.couchlobby\.com/i, `JSON-LD ${k} leaked www. on ${path}: ${v}`)
          if (v.includes('couchlobby.com')) {
            assert.ok(v.startsWith(`${origin}/`) || v === origin, `JSON-LD ${k} must use apex origin on ${path}: ${v}`)
          }
        }
      }
    }
  }

  // robots.txt, sitemap.xml, and OG SVG under www.couchlobby.com
  for (const req of [
    new Request('https://www.couchlobby.com/robots.txt'),
    new Request('http://127.0.0.1:8787/robots.txt', { headers: { Host: 'www.couchlobby.com' } }),
  ]) {
    const robots = await (await worker.fetch(req, { ASSETS: mockAssets })).text()
    assert.ok(robots.includes('Sitemap: https://couchlobby.com/sitemap.xml'))
    assert.doesNotMatch(robots, /www\.couchlobby\.com/i)
  }

  const wwwSitemap = await (await worker.fetch(new Request('https://www.couchlobby.com/sitemap.xml'), { ASSETS: mockAssets })).text()
  assert.doesNotMatch(wwwSitemap, /www\.couchlobby\.com/i)
  assert.ok(wwwSitemap.includes('<loc>https://couchlobby.com/excuses-inc</loc>'))

  const wwwOg = await (await worker.fetch(new Request('https://www.couchlobby.com/og/excuses-inc.svg'), { ASSETS: mockAssets })).text()
  assert.doesNotMatch(wwwOg, /www\.couchlobby\.com/i)

  // localhost and *.pages.dev keep their own origin for local/preview testing
  for (const previewOrigin of ['http://localhost:8787', 'https://hlo1249.couchlobby.pages.dev']) {
    const gameHtml = await (await worker.fetch(new Request(`${previewOrigin}/word-mole`), { ASSETS: mockAssets })).text()
    assert.ok(gameHtml.includes(`rel="canonical" href="${previewOrigin}/word-mole"`), previewOrigin)
    const robots = await (await worker.fetch(new Request(`${previewOrigin}/robots.txt`), { ASSETS: mockAssets })).text()
    assert.ok(robots.includes(`Sitemap: ${previewOrigin}/sitemap.xml`), previewOrigin)
  }
})

test('all 100 game detail pages emit valid co-typed ["VideoGame", "WebApplication"] JSON-LD without aggregateRating', async () => {
  assert.equal(GAMES_REGISTRY.length, 100)
  let checked = 0
  for (const game of GAMES_REGISTRY) {
    const path = `/${game.slug}`
    const res = await load(path)
    assert.equal(res.status, 200, path)
    const html = await res.text()
    const rawBlocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    assert.ok(rawBlocks.length >= 2, `Expected JSON-LD blocks on ${path}`)
    const parsed = rawBlocks.map(m => JSON.parse(m[1]))
    const joint = parsed.find(
      b => Array.isArray(b['@type']) && b['@type'].includes('VideoGame') && b['@type'].includes('WebApplication')
    )
    assert.ok(joint, `Missing co-typed ["VideoGame", "WebApplication"] on ${path}`)
    assert.deepEqual(joint['@type'], ['VideoGame', 'WebApplication'], path)
    assert.equal(joint.name, game.name, path)
    assert.equal(joint.url, `${origin}${path}`, path)
    assert.equal(joint.applicationCategory, 'GameApplication', path)
    assert.equal(joint.operatingSystem, 'Any', path)
    assert.deepEqual(joint.offers, { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, path)
    assert.equal('aggregateRating' in joint, false, `Must not emit aggregateRating on ${path}`)
    checked++
  }
  assert.equal(checked, 100)
})

test('high-intent routing: /bracket-board above-the-fold CTA -> /bracket-generator/ and /daily-mini vs /daily-mini/rules clarity', async () => {
  const boardHtml = await (await load('/bracket-board')).text()
  const withoutNoscript = boardHtml.replace(/<noscript[\s\S]*?<\/noscript>/gi, '')
  assert.match(withoutNoscript, /class="cl-bracket-banner"/)
  assert.match(withoutNoscript, /class="cl-bracket-banner-cta"[^>]*href="\/bracket-generator\/"/)
  assert.match(tabletopJs, /class="cl-bracket-banner-cta" href="\/bracket-generator\/"/)

  const boardRulesHtml = await (await load('/bracket-board/rules')).text()
  assert.match(boardRulesHtml, /class="cta" href="\/bracket-generator\/"/)
  assert.match(boardRulesHtml, /href="\/bracket-board"/)

  const genHtml = await (await load('/bracket-generator/')).text()
  assert.match(genHtml, /<title>[^<]*Bracket Website[^<]*<\/title>/i)

  const homeHtml = await (await load('/')).text()
  assert.ok(homeHtml.includes('href="/daily-mini"'), 'Homepage should directly link /daily-mini for 1-click authority')

  const miniHtml = await (await load('/daily-mini')).text()
  assert.doesNotMatch(miniHtml, /Daily Mini Crossword Free/i)
  assert.match(miniHtml, /class="cl-daily-ssr-card"/)
  assert.ok(miniHtml.includes('href="/daily-mini/rules"'))

  const miniRulesHtml = await (await load('/daily-mini/rules')).text()
  assert.match(miniRulesHtml, /<title>How to Play Daily Mini: 5×5 Grid Rules, Controls &amp; Scoring \| CouchLobby<\/title>/)
  assert.match(miniRulesHtml, /class="cta" href="\/daily-mini">Play Today&rsquo;s Daily Mini Crossword/)
  assert.ok(miniRulesHtml.includes('href="/guides/daily-brain-puzzles-hub"'))
})

test('all 26 target collection & guide pages (and all 264 sitemap pages) have >= 2 static BFS inbound links', async () => {
  const target26 = [
    '/collections/two-player-games',
    '/collections/discord-games',
    '/collections/large-group-games',
    '/collections/social-deduction-games',
    '/collections/word-association-games',
    '/collections/family-game-night',
    '/collections/couples-games',
    '/collections/classroom-games',
    '/collections/holiday-party-games',
    '/collections/road-trip-games',
    '/collections/quick-5-minute-games',
    '/guides/best-browser-party-games',
    '/guides/games-to-play-on-zoom',
    '/guides/games-to-play-on-discord-call',
    '/guides/5-minute-team-building-games',
    '/guides/party-games-without-tv',
    '/guides/pass-and-play-phone-games',
    '/guides/two-player-browser-games',
    '/guides/classroom-review-games',
    '/guides/family-game-night-online',
    '/guides/icebreaker-games-for-adults',
    '/guides/road-trip-car-games',
    '/guides/virtual-game-night-guide',
    '/guides/music-bingo-hosting-guide',
    '/guides/daily-brain-puzzles-hub',
    '/guides/holiday-party-games-online',
  ]
  const highImpression4 = [
    '/guides/pass-and-play-phone-games',
    '/guides/two-player-browser-games',
    '/guides/icebreaker-games-for-adults',
    '/guides/5-minute-team-building-games',
  ]

  const xml = await (await load('/sitemap.xml')).text()
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname)
  const set = new Set(locs)
  const inbound = new Map(locs.map(p => [p, new Set()]))

  for (const from of locs) {
    const html = await (await load(from)).text()
    for (const node of elements(parse(html, { scriptingEnabled: false }))) {
      if (node.tagName !== 'a') continue
      const href = attr(node, 'href')
      if (!href) continue
      const target = new URL(href, origin + from)
      if (target.origin === origin && set.has(target.pathname) && target.pathname !== from) {
        inbound.get(target.pathname).add(from)
      }
    }
  }

  for (const path of target26) {
    const count = inbound.get(path)?.size ?? 0
    assert.ok(count >= 2, `Expected >= 2 inbound links for ${path}, got ${count}`)
  }
  for (const path of highImpression4) {
    assert.ok(inbound.get(path).has('/'), `Expected homepage link for high-impression guide ${path}`)
    assert.ok(inbound.get(path).size >= 4, `Expected >= 4 inbound links for high-impression guide ${path}, got ${inbound.get(path).size}`)
  }
  const singleOrZero = locs.filter(p => (inbound.get(p)?.size ?? 0) < 2)
  assert.deepEqual(singleOrZero, [], `Found sitemap pages with < 2 inbound links: ${singleOrZero.join(', ')}`)
})

test('sitemap.xml has 100% lastmod coverage (270/270) and redundant public/indexnow-key.txt is removed', async () => {
  const xml = await (await load('/sitemap.xml')).text()
  const entries = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)]
  assert.equal(entries.length, 270, `Expected 270 sitemap entries (264 + 6 Wave-1B ES/PT-BR), got ${entries.length}`)
  let withLastmod = 0
  for (const [, block] of entries) {
    const match = block.match(/<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/)
    assert.ok(match, `Missing valid lastmod in sitemap block: ${block}`)
    withLastmod++
  }
  assert.equal(withLastmod, entries.length)

  assert.equal(existsSync(new URL('../public/indexnow-key.txt', import.meta.url)), false)
  assert.equal(existsSync(new URL('../public/9b3d7f1a5e8c2046d9a1b7e3c5f8024e.txt', import.meta.url)), true)
  assert.equal((await load('/indexnow-key.txt')).status, 404)
  const liveKeyRes = await load('/9b3d7f1a5e8c2046d9a1b7e3c5f8024e.txt')
  assert.equal(liveKeyRes.status, 200)
  assert.equal(await liveKeyRes.text(), '9b3d7f1a5e8c2046d9a1b7e3c5f8024e')
})
