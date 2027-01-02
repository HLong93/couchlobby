// node --experimental-strip-types --test tests/hlo1402-geo-sameas-llms.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import worker from '../worker/index.ts'
import { load, origin } from '../scripts/local-worker.mjs'

const indexHtml = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8')

const EXPECTED_FOUNDER_SAME_AS = [
  'https://www.youtube.com/@jamiehubuilds',
  'https://bsky.app/profile/jamiehubuilds.bsky.social',
  'https://x.com/jamiehubuilds',
  'https://dev.to/jamiehubuilds',
  'https://www.pinterest.com/jamiehubuilds/',
  'https://github.com/HLong93',
]

const EXPECTED_ORG_SAME_AS = [
  ...EXPECTED_FOUNDER_SAME_AS,
  'https://hlongstudio.hashnode.dev/',
]

test('homepage Organization JSON-LD emits unified sameAs, founder Person, and parentOrganization without altering VideoGame/WebApplication co-type', async () => {
  const res = await load('/')
  assert.equal(res.status, 200)
  const html = await res.text()
  assert.doesNotMatch(html, /id="cl-home-jsonld"/, 'Worker must replace static #cl-home-jsonld without duplication')
  assert.doesNotMatch(html, /www\.couchlobby\.com|hlongwebstudio/i)

  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1]))
  const orgBlocks = blocks.filter(b => b['@type'] === 'Organization')
  assert.equal(orgBlocks.length, 1, 'Expected exactly one top-level Organization JSON-LD block on /')

  const org = orgBlocks[0]
  assert.equal(org['@context'], 'https://schema.org')
  assert.equal(org['@id'], 'https://couchlobby.com/#organization')
  assert.equal(org.name, 'CouchLobby')
  assert.equal(org.url, 'https://couchlobby.com/')
  assert.equal(org.logo, 'https://couchlobby.com/og/home.svg')
  assert.equal(org.description, 'Zero-install browser party games and daily puzzles for living-room screens and Zoom team nights.')
  assert.deepEqual(org.sameAs, EXPECTED_ORG_SAME_AS)
  assert.deepEqual(org.founder, {
    '@type': 'Person',
    '@id': 'https://couchlobby.com/#founder',
    name: 'Jamie Hu',
    alternateName: '@jamiehubuilds',
    sameAs: EXPECTED_FOUNDER_SAME_AS,
  })
  assert.deepEqual(org.parentOrganization, {
    '@type': 'Organization',
    name: 'HLong Studio',
    alternateName: '@jamiehubuilds',
    sameAs: EXPECTED_ORG_SAME_AS,
  })

  // Co-typed ["VideoGame", "WebApplication"] remains intact with no fake aggregateRating
  const appBlocks = blocks.filter(b => Array.isArray(b['@type']) && b['@type'].includes('VideoGame') && b['@type'].includes('WebApplication'))
  assert.equal(appBlocks.length, 1)
  assert.deepEqual(appBlocks[0]['@type'], ['VideoGame', 'WebApplication'])
  assert.deepEqual(appBlocks[0].offers, { '@type': 'Offer', price: '0', priceCurrency: 'USD' })
  assert.equal('aggregateRating' in appBlocks[0], false)
})

test('public/index.html preserves single #cl-home-jsonld block with co-typed VideoGame/WebApplication and publisher Organization sameAs', () => {
  const allJsonLd = [...indexHtml.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
  assert.equal(allJsonLd.length, 1, 'public/index.html must keep exactly one #cl-home-jsonld block')
  assert.match(allJsonLd[0][0], /id="cl-home-jsonld"/)
  assert.doesNotMatch(allJsonLd[0][1], /www\.couchlobby\.com|hlongwebstudio/i)

  const parsed = JSON.parse(allJsonLd[0][1])
  assert.deepEqual(parsed['@type'], ['VideoGame', 'WebApplication'])
  assert.equal(parsed.url, 'https://couchlobby.com/')
  assert.equal('aggregateRating' in parsed, false)
  assert.equal(parsed.publisher?.['@type'], 'Organization')
  assert.equal(parsed.publisher?.['@id'], 'https://couchlobby.com/#organization')
  assert.deepEqual(parsed.publisher?.sameAs, EXPECTED_ORG_SAME_AS)
  assert.equal(parsed.publisher?.founder?.['@type'], 'Person')
  assert.equal(parsed.publisher?.founder?.name, 'Jamie Hu')
  assert.equal(parsed.publisher?.founder?.alternateName, '@jamiehubuilds')
  assert.deepEqual(parsed.publisher?.founder?.sameAs, EXPECTED_FOUNDER_SAME_AS)
})

test('www.couchlobby.com normalizes Organization @id, url, logo, and founder @id to apex origin', async () => {
  const assets = {
    fetch: async () => new Response(indexHtml, { headers: { 'content-type': 'text/html; charset=utf-8' } }),
  }
  const res = await worker.fetch(new Request('https://www.couchlobby.com/'), { ASSETS: assets })
  assert.equal(res.status, 200)
  const html = await res.text()
  assert.doesNotMatch(html, /www\.couchlobby\.com/i)
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1]))
  const org = blocks.find(b => b['@type'] === 'Organization')
  assert.equal(org['@id'], 'https://couchlobby.com/#organization')
  assert.equal(org.url, 'https://couchlobby.com/')
  assert.equal(org.logo, 'https://couchlobby.com/og/home.svg')
  assert.equal(org.founder['@id'], 'https://couchlobby.com/#founder')
})

test('/llms-full.txt returns HTTP 200 text/plain UTF-8 with refreshed comparison pages, @jamiehubuilds entity block, and live internal links', async () => {
  const res = await load('/llms-full.txt')
  assert.equal(res.status, 200)
  assert.equal(res.headers.get('content-type'), 'text/plain; charset=utf-8')
  const body = await res.text()
  assert.ok(Buffer.byteLength(body, 'utf8') >= 25000, 'Expected full reference guide >= 25KB')
  assert.doesNotMatch(body, /www\.couchlobby\.com|hlongwebstudio/i)

  for (const snippet of [
    '# CouchLobby | Browser party games, daily puzzles and hosting guide',
    'Jamie Hu',
    '@jamiehubuilds',
    'HLong Studio',
    'https://www.youtube.com/@jamiehubuilds',
    'https://bsky.app/profile/jamiehubuilds.bsky.social',
    'https://x.com/jamiehubuilds',
    'https://dev.to/jamiehubuilds',
    'https://www.pinterest.com/jamiehubuilds/',
    'https://github.com/HLong93',
    'https://hlongstudio.hashnode.dev/',
    'https://couchlobby.com/vs-skribbl/',
    'https://couchlobby.com/vs-gartic-phone/',
    'https://couchlobby.com/tie-breaker-games-for-adults/',
    'https://couchlobby.com/game-night-room-planner/',
    'https://couchlobby.com/bracket-generator/',
    'https://couchlobby.com/pricing.md',
    '$4.99',
    '16 active players',
    '17–32 active players',
    'Pro Host and Team & School are proposals, not purchasable plans.',
  ]) {
    assert.ok(body.includes(snippet), `llms-full.txt missing expected snippet: ${snippet}`)
  }

  // HEAD request works cleanly
  const headRes = await load('/llms-full.txt', { method: 'HEAD' })
  assert.equal(headRes.status, 200)
  assert.equal(headRes.headers.get('content-type'), 'text/plain; charset=utf-8')
  assert.equal(await headRes.text(), '')

  // Every couchlobby.com URL in llms-full.txt resolves to HTTP 200
  const siteUrls = [...new Set([...body.matchAll(/https:\/\/couchlobby\.com\/[^\s|)>]*/g)].map(m => m[0]))]
  assert.ok(siteUrls.length >= 250, `Expected >= 250 internal URLs in llms-full.txt, found ${siteUrls.length}`)
  for (const url of siteUrls) {
    const path = new URL(url).pathname
    const check = await load(path)
    assert.equal(check.status, 200, `Broken internal URL in llms-full.txt: ${url} (HTTP ${check.status})`)
  }
})

test('/pricing.md returns HTTP 200 text/markdown UTF-8 with verified pricing truth', async () => {
  const res = await load('/pricing.md')
  assert.equal(res.status, 200)
  assert.equal(res.headers.get('content-type'), 'text/markdown; charset=utf-8')
  const body = await res.text()
  assert.match(body, /^# Pricing — CouchLobby \(couchlobby\.com\)/)
  assert.ok(body.includes('Price: $0 (zero app install, zero guest sign-in)'))
  assert.ok(body.includes('All 100 original browser party games, 8 daily puzzles, live rooms up to 16 active players'))
  assert.ok(body.includes('Price: $4.99 USD one-time for 72 hours (no subscription, no auto-renewal)'))
  assert.ok(body.includes('Create new live rooms supporting 17–32 active players'))
  assert.ok(body.includes('Pro Host and Team & School are proposals, not purchasable plans.'))

  const headRes = await load('/pricing.md', { method: 'HEAD' })
  assert.equal(headRes.status, 200)
  assert.equal(headRes.headers.get('content-type'), 'text/markdown; charset=utf-8')
  assert.equal(await headRes.text(), '')
})
