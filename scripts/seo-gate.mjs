// npm run seo:gate — inspect Worker response source, not a hydrated DOM.
import assert from 'node:assert/strict'
import { parse } from 'parse5'
import { SaxesParser } from 'saxes'
import { GAMES_REGISTRY } from '../src/data/games-registry.ts'
import guides from '../src/content/guides-data.ts'
import { WAVE1B_CLUSTERS, WAVE1B_SUBPAGE_PATHS, clusterAlternateEntries, clusterForPath } from '../src/content/wave1b-es-pt.ts'
import { load, origin } from './local-worker.mjs'

async function read(path, type) {
  const response = await load(path)
  assert.equal(response.status, 200, `${path}: HTTP ${response.status}`)
  assert.equal(response.headers.get('content-type')?.split(';')[0], type, `${path}: content type`)
  if (path === '/llms.txt' || path === '/llms-full.txt') assert.equal(response.headers.get('content-type'), 'text/plain; charset=utf-8')
  if (path === '/pricing.md') assert.equal(response.headers.get('content-type'), 'text/markdown; charset=utf-8')
  assert.doesNotMatch(response.headers.get('x-robots-tag') || '', /\b(noindex|none)\b/i, path)
  return response.text()
}

function sitemap(xml) {
  const paths = new Set()
  const stack = []
  let loc
  let lastmod
  const parser = new SaxesParser()
  parser.on('opentag', ({ name, attributes }) => {
    if (!stack.length) {
      assert.equal(name, 'urlset')
      assert.equal(attributes.xmlns, 'http://www.sitemaps.org/schemas/sitemap/0.9')
    } else if (stack.length === 1) {
      assert.equal(name, 'url')
      loc = undefined
      lastmod = undefined
    } else {
      assert.equal(stack.length, 2, `Unexpected nested ${name}`)
      if (name === 'loc') {
        assert.equal(loc, undefined, 'Duplicate loc in one url')
        loc = ''
      } else if (name === 'lastmod') {
        assert.equal(lastmod, undefined, 'Duplicate lastmod in one url')
        lastmod = ''
      }
    }
    stack.push(name)
  })
  parser.on('text', text => {
    if (stack.at(-1) === 'loc') loc += text
    else if (stack.at(-1) === 'lastmod') lastmod += text
  })
  parser.on('closetag', () => {
    if (stack.pop() !== 'url') return
    assert.ok(loc, 'Missing sitemap loc')
    assert.match(lastmod || '', /^\d{4}-\d{2}-\d{2}$/, `Missing or invalid sitemap lastmod for ${loc}: ${lastmod}`)
    const path = new URL(loc).pathname
    assert.equal(loc, origin + path, `Wrong origin, query or fragment: ${loc}`)
    assert.doesNotMatch(path, /^\/(?:api|room|join|tv|metrics)(?:\/|$)/i)
    assert.ok(!paths.has(path), `Duplicate sitemap path: ${path}`)
    paths.add(path)
  })
  parser.write(xml).close()
  return paths
}

function* elements(node) {
  if (node.tagName) yield node
  for (const child of node.childNodes || []) yield* elements(child)
}
const attr = (node, name) => node.attrs.find(a => a.name === name)?.value
const text = node => node.value ?? (node.childNodes || []).map(text).join('')
const clean = node => text(node).replace(/\s+/g, ' ').trim()
const links = new Map()
const graph = new Map()
const games = new Map(GAMES_REGISTRY.map(game => ['/' + game.slug, game]))

const featured = ['/word-mole', '/wit-duel', '/mind-dial', '/agent-grid', '/daily-stars', '/category-sprint']

// Count only readable source content. A hydrated DOM, a large JSON-LD block or
// a noscript-only fallback cannot satisfy the directory crawler's content check.
function readable(node) {
  if (node.nodeName === '#text') return node.value
  if (!node.tagName || ['script', 'style', 'noscript', 'template', 'nav'].includes(node.tagName) ||
      attr(node, 'hidden') !== undefined || attr(node, 'aria-hidden') === 'true' ||
      /display\s*:\s*none|visibility\s*:\s*hidden/i.test(attr(node, 'style') || '')) return ''
  return node.childNodes.map(readable).join(' ')
}

function inspect(path, html) {
  // Include noscript fallbacks so a second hidden Game Name heading cannot pass.
  const nodes = [...elements(parse(html, { scriptingEnabled: false }))]
  const tags = name => nodes.filter(n => n.tagName === name)
  const headings = tags('h1')
  assert.equal(headings.length, 1, 'Expected exactly one source H1')
  const h1 = clean(headings[0])
  assert.ok(h1 && !/\bgame\s*name\b/i.test(h1), `Placeholder or empty H1: ${h1}`)
  for (let n = headings[0]; n.tagName; n = n.parentNode) {
    assert.ok(n.tagName !== 'noscript' && attr(n, 'hidden') === undefined && attr(n, 'aria-hidden') !== 'true', 'Hidden H1')
    assert.doesNotMatch(attr(n, 'style') || '', /display\s*:\s*none|visibility\s*:\s*hidden/i, 'Hidden H1')
  }
  assert.equal(tags('title').length, 1, 'Missing or duplicate title')
  assert.ok(clean(tags('title')[0]), 'Empty title')
  const descriptions = tags('meta').filter(n => attr(n, 'name') === 'description')
  assert.equal(descriptions.length, 1, 'Missing or duplicate description')
  assert.ok(attr(descriptions[0], 'content')?.trim(), 'Empty description')
  for (const meta of tags('meta')) {
    if (/^(robots|googlebot|bingbot)$/i.test(attr(meta, 'name'))) assert.doesNotMatch(attr(meta, 'content') || '', /\b(noindex|none)\b/i)
  }
  const canonical = tags('link').filter(n => attr(n, 'rel') === 'canonical')
  assert.deepEqual(canonical.map(n => attr(n, 'href')), [origin + path], 'Canonical must match sitemap')
  const blocks = tags('script').filter(n => attr(n, 'type') === 'application/ld+json').map(n => JSON.parse(text(n)))
  if (path !== '/embed/icebreaker/') assert.ok(blocks.length, 'Missing JSON-LD')
  for (const block of blocks) {
    assert.equal(block?.['@context'], 'https://schema.org', 'Invalid JSON-LD context')
    const types = Array.isArray(block['@type']) ? block['@type'] : [block['@type']]
    assert.ok(types.length > 0 && types.every(t => typeof t === 'string' && t.trim()), 'Missing JSON-LD type')
  }
  const hasType = (block, type) => Array.isArray(block?.['@type']) ? block['@type'].includes(type) : block?.['@type'] === type
  const schema = type => blocks.find(b => hasType(b, type))
  if (path === '/' || featured.includes(path)) {
    const body = readable(tags('body')[0]).replace(/\s+/g, ' ')
    const words = body.match(/[a-z]+(?:['’-][a-z]+)*/gi)?.length ?? 0
    assert.ok(words >= 300, `Only ${words} readable English words in source`)
    const description = attr(descriptions[0], 'content')
    for (const key of ['og:description', 'twitter:description']) {
      assert.deepEqual(tags('meta').filter(n => [attr(n, 'name'), attr(n, 'property')].includes(key))
        .map(n => attr(n, 'content')), [description], key)
    }
    if (path === '/') {
      const list = schema('ItemList')
      assert.equal(list?.numberOfItems, featured.length)
      assert.deepEqual(list.itemListElement.map(item => item.url), featured.map(p => origin + p))
      list.itemListElement.forEach((item, i) => {
        assert.equal(item.position, i + 1)
        assert.ok(body.includes(item.description) && item.description.trim())
        assert.ok(tags('a').some(a => attr(a, 'href') === featured[i] && clean(a) === item.name))
      })
    } else {
      assert.equal(schema('VideoGame')?.description, description)
      assert.equal(schema('VideoGame').gameTip.url, origin + path + '/rules')
      assert.ok(tags('a').some(a => attr(a, 'href') === path + '/rules'))
      assert.ok(body.includes(games.get(path).tagline))
      for (const faq of schema('FAQPage').mainEntity) {
        assert.ok(body.includes(faq.name) && body.includes(faq.acceptedAnswer.text), 'Invisible FAQ')
      }
    }
  }
  if (path === '/') {
    assert.ok(schema('WebSite') && schema('Organization') && schema('ItemList'), 'Missing lobby schemas')
    const orgSchema = schema('Organization')
    assert.equal(orgSchema['@id'], origin + '/#organization')
    assert.ok(Array.isArray(orgSchema.sameAs) && orgSchema.sameAs.length >= 7, 'Organization missing verified sameAs links')
    assert.ok(orgSchema.sameAs.includes('https://www.pinterest.com/jamiehubuilds/'), 'Organization missing canonical Pinterest profile')
    assert.ok(!orgSchema.sameAs.some(u => /hlongwebstudio/i.test(u)), 'Legacy Pinterest handle must not appear in sameAs')
    assert.equal(orgSchema.founder?.['@type'], 'Person')
    assert.equal(orgSchema.founder?.name, 'Jamie Hu')
    assert.equal(orgSchema.founder?.alternateName, '@jamiehubuilds')
    assert.ok(Array.isArray(orgSchema.founder?.sameAs) && orgSchema.founder.sameAs.length >= 6, 'Founder missing verified sameAs links')
    assert.equal(orgSchema.parentOrganization?.['@type'], 'Organization')
    assert.equal(orgSchema.parentOrganization?.name, 'HLong Studio')
    const appSchema = blocks.find(b => Array.isArray(b['@type']) && b['@type'].includes('VideoGame') && b['@type'].includes('WebApplication'))
    assert.ok(appSchema, 'Missing co-typed ["VideoGame", "WebApplication"] homepage schema')
    assert.equal(appSchema.name, 'CouchLobby')
    assert.equal(appSchema.applicationCategory, 'GameApplication')
    assert.equal(appSchema.operatingSystem, 'Any')
    assert.equal(appSchema.url, origin + '/')
    assert.deepEqual(appSchema.offers, { '@type': 'Offer', price: '0', priceCurrency: 'USD' })
    assert.equal('aggregateRating' in appSchema, false, 'Must not emit fake aggregateRating')
  } else if (path === '/methodology/') {
    assert.equal(schema('AboutPage')?.url, origin + path)
  } else if (path === '/help/' || path === '/for-remote-teams/' || ['/es/', '/de/', '/fr/', '/ja/', '/pt/'].includes(path)) {
    assert.ok(schema('FAQPage')?.mainEntity?.length, 'Missing FAQPage items')
  } else if (path.startsWith('/guides/')) {
    assert.equal(schema('Article')?.headline, h1, 'Guide headline does not match H1')
  } else if (games.has(path)) {
    assert.equal(h1, games.get(path).name, 'Game heading does not match registry')
    const gameSchema = blocks.find(b => Array.isArray(b['@type']) && b['@type'].includes('VideoGame') && b['@type'].includes('WebApplication'))
    assert.ok(gameSchema, 'Missing co-typed ["VideoGame", "WebApplication"] game schema')
    assert.equal(gameSchema.name, h1)
    assert.equal(gameSchema.url, origin + path)
    assert.equal(gameSchema.applicationCategory, 'GameApplication')
    assert.equal(gameSchema.offers?.price, '0')
    assert.equal('aggregateRating' in gameSchema, false, 'Must not emit fake aggregateRating')
  } else if (path.endsWith('/rules')) {
    assert.ok(schema('HowTo')?.step?.length, 'Missing rule steps')
    assert.equal(schema('HowTo').url, origin + path)
  } else if (path === '/game-night-room-planner/') {
    const app = schema('WebApplication')
    assert.ok(app, 'Missing WebApplication schema')
    assert.equal(app.url, origin + path)
    assert.equal(app.offers?.price, '0')
    assert.equal('aggregateRating' in app, false, 'Must not emit fake aggregateRating')
    assert.equal(schema('FAQPage')?.url, origin + path)
    const items = tags('details')
    assert.equal(items.length, 6, 'Expected six visible FAQs')
    assert.deepEqual(schema('FAQPage')?.mainEntity, items.map(item => ({
      '@type': 'Question', name: clean(item.childNodes.find(n => n.tagName === 'summary')),
      acceptedAnswer: { '@type': 'Answer', text: clean(item.childNodes.find(n => n.tagName === 'p')) },
    })), 'FAQ schema must match visible copy')
  } else if (path === '/tie-breaker-games-for-adults/') {
    assert.equal(schema('WebPage')?.url, origin + path)
    assert.equal(schema('BreadcrumbList')?.itemListElement?.length, 3)
    assert.equal(schema('FAQPage')?.url, origin + path)
    const items = tags('details')
    assert.equal(items.length, 6, 'Expected six visible FAQs')
    assert.deepEqual(schema('FAQPage')?.mainEntity, items.map(item => ({
      '@type': 'Question', name: clean(item.childNodes.find(n => n.tagName === 'summary')),
      acceptedAnswer: { '@type': 'Answer', text: clean(item.childNodes.find(n => n.tagName === 'p')) },
    })), 'FAQ schema must match visible copy')
  } else if (path === '/vs-jackbox/' || path === '/vs-gartic-phone/' || path === '/vs-skribbl/') {
    assert.equal(schema('Article')?.headline, h1)
    assert.equal(schema('Article').mainEntityOfPage, origin + path)
    assert.equal(schema('FAQPage')?.url, origin + path)
    const items = tags('details')
    const expectedFaqs = path === '/vs-skribbl/' ? 4 : 6
    assert.equal(items.length, expectedFaqs, `Expected ${expectedFaqs} visible FAQs on ${path}`)
    assert.deepEqual(schema('FAQPage')?.mainEntity, items.map(item => ({
      '@type': 'Question', name: clean(item.childNodes.find(n => n.tagName === 'summary')),
      acceptedAnswer: { '@type': 'Answer', text: clean(item.childNodes.find(n => n.tagName === 'p')) },
    })), 'FAQ schema must match visible copy')
  }
  if (['/', '/es/', '/de/', '/fr/', '/ja/', '/pt/'].includes(path)) {
    const alternates = tags('link').filter(n => attr(n, 'rel') === 'alternate' && attr(n, 'hreflang'))
      .map(n => [attr(n, 'hreflang'), attr(n, 'href')])
    assert.deepEqual(alternates, [
      ['en', origin + '/'], ['es', origin + '/es/'], ['de', origin + '/de/'],
      ['fr', origin + '/fr/'], ['ja', origin + '/ja/'], ['pt-BR', origin + '/pt/'],
      ['pt', origin + '/pt/'], ['x-default', origin + '/'],
    ], 'Reciprocal 6-language home hreflang cluster (with pt-BR) must match on every home')
  }
  const wave1bCluster = clusterForPath(path)
  if (wave1bCluster) {
    const alternates = tags('link').filter(n => attr(n, 'rel') === 'alternate' && attr(n, 'hreflang'))
      .map(n => [attr(n, 'hreflang'), attr(n, 'href')])
    assert.deepEqual(
      alternates,
      clusterAlternateEntries(wave1bCluster).map(({ hreflang, path: p }) => [hreflang, origin + p]),
      `Reciprocal Wave-1B hreflang cluster must match on ${path}`
    )
    if (WAVE1B_SUBPAGE_PATHS.includes(path)) {
      assert.equal(schema('WebPage')?.url, origin + path)
      assert.equal(schema('BreadcrumbList')?.itemListElement?.length, 3)
      assert.equal(schema('FAQPage')?.url, origin + path)
      const items = tags('details')
      assert.equal(items.length, 4, `Expected 4 visible FAQs on ${path}`)
      assert.deepEqual(schema('FAQPage')?.mainEntity, items.map(item => ({
        '@type': 'Question', name: clean(item.childNodes.find(n => n.tagName === 'summary')),
        acceptedAnswer: { '@type': 'Answer', text: clean(item.childNodes.find(n => n.tagName === 'p')) },
      })), `FAQ schema must match visible copy on ${path}`)
    }
  }
  const outgoing = new Set()
  graph.set(path, outgoing)
  for (const anchor of tags('a')) {
    const href = attr(anchor, 'href')
    if (href === undefined) continue
    const target = new URL(href, origin + path)
    if (target.origin !== origin) continue
    links.set(target.pathname, path)
    if (paths.has(target.pathname) && target.pathname !== path) outgoing.add(target.pathname)
  }
}

const paths = sitemap(await read('/sitemap.xml', 'application/xml'))
const required = [
  '/', '/es/', '/de/', '/fr/', '/ja/', '/pt/',
  ...WAVE1B_SUBPAGE_PATHS,
  '/collections', '/guides', '/icebreaker-wheel/', '/bracket-generator/', '/game-night-room-planner/', '/tie-breaker-games-for-adults/', '/pricing', '/vs-jackbox/', '/vs-gartic-phone/', '/vs-skribbl/',
  '/help/', '/for-remote-teams/', '/methodology/', '/embed/icebreaker/',
  '/privacy', '/terms', '/about',
  ...guides.guides.map(g => '/guides/' + g.slug), ...[...games.keys()].flatMap(p => [p, p + '/rules']),
]
for (const path of required) assert.ok(paths.has(path), `Missing from sitemap: ${path}`)
assert.ok(games.size >= 100, 'Game inventory shrank')
assert.ok(guides.guides.length >= 15, 'Guide inventory shrank')
assert.ok([...paths].filter(p => p.startsWith('/collections/')).length >= 16, 'Collection inventory shrank')
for (const path of paths) {
  try { inspect(path, await read(path, 'text/html')) }
  catch (error) { throw new Error(`SEO regression at ${path}: ${error.message}`, { cause: error }) }
}
for (const slug of ['lucky-seven', 'bluff-deck', 'climb-rank', 'quick-ten', 'bracket-board']) {
  assert.ok(graph.get('/').has('/' + slug), `Missing lobby link: ${slug}`)
}
assert.ok(graph.get('/collections/quick-5-minute-games').has('/lucky-seven'))
for (const game of games.keys()) {
  assert.ok(graph.get(game).has(`${game}/rules`) && graph.get(`${game}/rules`).has(game), `Missing reciprocal rules link: ${game}`)
}
const depths = new Map([['/', 0]])
for (const [from, depth] of depths) {
  for (const to of graph.get(from)) if (!depths.has(to)) depths.set(to, depth + 1)
}
const tooDeep = [...paths].filter(path => !depths.has(path) || depths.get(path) > 2)
assert.deepEqual(tooDeep, [], 'Sitemap pages missing or over two clicks from home')
const inboundCounts = new Map([...paths].map(p => [p, 0]))
for (const [from, targets] of graph) {
  for (const to of targets) if (to !== from && inboundCounts.has(to)) inboundCounts.set(to, inboundCounts.get(to) + 1)
}
const singleInbound = [...paths].filter(p => (p.startsWith('/collections/') || p.startsWith('/guides/')) && inboundCounts.get(p) < 2)
assert.deepEqual(singleInbound, [], 'Collection/Guide pages with fewer than 2 static inbound links')
console.log(`Static reach: ${depths.size}/${paths.size}, maximum depth ${Math.max(...depths.values())}, single-inlink collection/guide pages: ${singleInbound.length}`)
for (const [path, from] of links) {
  if (!paths.has(path)) assert.equal((await load(path)).status, 200, `Broken link from ${from} to ${path}`)
}
for (const path of ['/not-a-couchlobby-game', '/unknown/deep/path', '/missing/rules', '/guides/missing', '/collections/missing', '/vs-jackbox/extra', '/vs-gartic-phone/extra', '/vs-skribbl/extra', '/game-night-room-planner/extra', '/tie-breaker-games-for-adults/extra', '/js/missing.js?v=1']) {
  assert.equal((await load(path)).status, 404, `Soft 404 at ${path}`)
}
const llms = await read('/llms.txt', 'text/plain')
assert.match(llms, /^# CouchLobby\s/)
assert.ok(llms.includes(`${origin}/lucky-seven/rules`))
assert.ok(llms.includes(`${origin}/methodology/`))
for (const [, url] of llms.matchAll(/\]\(([^)]+)\)/g)) {
  const path = new URL(url).pathname
  assert.ok(url === origin + path && paths.has(path), `Non-public llms.txt link: ${url}`)
}
const robots = await read('/robots.txt', 'text/plain')
assert.ok(robots.includes(`Sitemap: ${origin}/sitemap.xml`))
for (const bot of ['OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Perplexity-User', 'Claude-SearchBot', 'Claude-User']) {
  const group = robots.split(/\r?\n\s*\r?\n/).find(g => g.includes(`User-agent: ${bot}`))
  assert.ok(group, `Missing robots group for ${bot}`)
  assert.match(group, /^Allow: \s*\/\s*$/m, bot)
  assert.doesNotMatch(group, /^Disallow: \s*\/(?:\*)?\s*$/m, bot)
  const rules = group.split(/\r?\n/)
  for (const path of ['/api/', '/room/', '/join/']) assert.ok(rules.includes(`Disallow: ${path}`), `${bot}: ${path}`)
  for (const key of ['room', 'host', 'join', 'tv', 'pass']) {
    for (const prefix of ['/*?', '/*?*&']) assert.ok(rules.includes(`Disallow: ${prefix}${key}=`), `${bot}: ${key}`)
  }
  for (const path of paths) {
    assert.ok(!rules.some(rule => rule.startsWith('Disallow: /') && path.startsWith(rule.slice('Disallow: '.length))),
      `${bot}: public page blocked: ${path}`)
  }
}
const llmsFull = await read('/llms-full.txt', 'text/plain')
assert.match(llmsFull, /^# CouchLobby\b/)
assert.ok(llmsFull.length >= 400, 'llms-full.txt too short')
for (const requiredUrl of [
  `${origin}/vs-skribbl/`,
  `${origin}/vs-gartic-phone/`,
  `${origin}/tie-breaker-games-for-adults/`,
  `${origin}/game-night-room-planner/`,
  `${origin}/bracket-generator/`,
  'https://www.pinterest.com/jamiehubuilds/',
]) {
  assert.ok(llmsFull.includes(requiredUrl), `llms-full.txt missing ${requiredUrl}`)
}
assert.doesNotMatch(llmsFull, /www\.couchlobby\.com|hlongwebstudio/i, 'llms-full.txt must not leak www.couchlobby.com or legacy Pinterest handle')

const pricingMd = await read('/pricing.md', 'text/markdown')
assert.match(pricingMd, /^# Pricing — CouchLobby \(couchlobby\.com\)/)
assert.ok(pricingMd.includes('$4.99 USD one-time for 72 hours'))
assert.ok(pricingMd.includes('16 active players'))
assert.ok(pricingMd.includes('17–32 active players'))
assert.ok(pricingMd.includes('proposals, not purchasable plans'))

const indexNow = await read('/9b3d7f1a5e8c2046d9a1b7e3c5f8024e.txt', 'text/plain')
assert.equal(indexNow, '9b3d7f1a5e8c2046d9a1b7e3c5f8024e')
console.log(`SEO gate passed: ${paths.size} sitemap pages, ${games.size} games and rules, ${links.size} internal targets, 404s, llms.txt, llms-full.txt, pricing.md, robots.txt and IndexNow.`)
