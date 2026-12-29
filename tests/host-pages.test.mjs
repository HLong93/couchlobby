// node --experimental-strip-types --test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import worker from '../worker/index.ts'
import { helpArticles } from '../src/content/help.ts'
import { indexHelp, searchHelp } from '../public/js/help-search.js'

const origin = 'https://couchlobby.com'
const load = (path, env = {}, init) => worker.fetch(new Request(origin + path, init), env)
const index = indexHelp(helpArticles.map(a => ({
  ...a, lines: [a.quick, ...a.steps, a.heading, ...a.notes].map(s => s.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')),
})))
const search = (query, filter) => searchHelp(index, query, filter).map(row => row.slug)

test('categories intersect the query; clearing restores all articles in source order', () => {
  assert.deepEqual(search('  '), helpArticles.map(a => a.slug))
  assert.deepEqual(['basics', 'fixes', 'privacy', 'orders'].map(k => search('', k).length), [2, 3, 2, 3])
  assert.deepEqual(search('HDMI', 'fixes'), ['tv-frozen'])
  assert.deepEqual(search('HDMI', 'privacy'), [])
  assert.deepEqual(search('IPHONE chrome'), ['host-phone-game'])
  assert.deepEqual(search('tv frózen'), ['tv-frozen'])
  assert.equal(search('ROOM invalid')[0], 'invalid-room-code')
  assert.equal(search('weekend pass $4.99 72')[0], 'weekend-pass-start')
  assert.equal(search('72h')[0], 'weekend-pass-start')
  assert.equal(search('Weekend Pass 72h')[0], 'weekend-pass-start')
  assert.equal(search('no auto renewal')[0], 'weekend-pass-start')
  assert.equal(search('phone compatibility')[0], 'host-phone-game')
  assert.equal(search('how many players')[0], 'active-player-count')
  assert.equal(search('max players')[0], 'active-player-count')
  assert.equal(search('refund duplicate')[0], 'party-pass-refund')
  assert.equal(search('invoice receipt')[0], 'party-pass-receipt')
  assert.equal(search('privacy nickname')[0], 'room-privacy')
})

test('one edit or transposition finds a ranked answer; no short/numeric autocorrection or regex evaluation', () => {
  for (const query of ['refnud', 'refnd', 'refxund', 'rexund', 'refund refund']) {
    assert.equal(search(query)[0], 'party-pass-refund', query)
  }
  for (const query of ['73 hours', '73h', '$4.98', 'tx', '***', '[.]+', 'zzzzz', 'hello@couchlobby.com']) {
    assert.deepEqual(search(query), [], query)
  }
  const result = searchHelp(index, 'reciept')[0]
  assert.ok(result.hits.has('receipt'))
  assert.match(result.preview, /receipt/i)
  assert.deepEqual(search('invitation microphone'), [])
})

for (const [path, count] of [['/help/', 10], ['/for-remote-teams/', 4]]) {
  test(`${path} returns one source H1, canonical and FAQ matching visible answers, with or without slash`, async () => {
    for (const url of [path, path.slice(0, -1), path + '?utm_source=example']) {
      const response = await load(url)
      assert.equal(response.status, 200)
      const html = await response.text()
      assert.equal(html.match(/<h1\b/gi)?.length, 1)
      assert.deepEqual([...html.matchAll(/rel="canonical" href="([^"]+)"/g)].map(m => m[1]), [origin + path])
      assert.ok(html.includes(`property="og:url" content="${origin}${path}"`))
      assert.ok(!html.includes('utm_source'))
      const graphs = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map(m => JSON.parse(m[1]))
      assert.equal(graphs.length, 1)
      assert.equal(graphs[0]['@type'], 'FAQPage')
      const main = html.split('<main')[1].split('</main>')[0]
      assert.equal(main.match(/<details\b/g)?.length, count)
      assert.equal(graphs[0].mainEntity.length, count)
      for (const q of graphs[0].mainEntity) {
        assert.equal(q['@type'], 'Question')
        assert.ok(main.includes(q.name))
        assert.equal(q.acceptedAnswer['@type'], 'Answer')
        assert.doesNotMatch(q.acceptedAnswer.text, /@|\]\(\//)
        assert.ok(main.replace(/<[^>]+>/g, '').includes(q.acceptedAnswer.text.split('\n')[0]))
      }
    }
  })
}

test('help slugs are unique, steps and support fallback are available before JS', async () => {
  const html = await (await load('/help/')).text()
  const ids = [...html.matchAll(/<details id="([\w-]+)"/g)].map(m => m[1])
  assert.equal(new Set(ids).size, 10)
  assert.deepEqual(ids, helpArticles.map(a => a.slug))
  assert.equal(html.match(/<li>/g)?.length, 40)
  assert.match(html, /mailto:hello@couchlobby.com/)
  assert.match(html, /href="\/terms"/)
  assert.match(html, /href="\/privacy"/)
  assert.match(html, /href="\/pricing"/)
  assert.doesNotMatch(html, /react-dom|tailwindcss|innerHTML/)
})

test('remote hosts can open a fresh, non-cacheable room only on explicit POST', async () => {
  const path = '/for-remote-teams/'
  const html = await (await load(path)).text()
  for (const copy of ['Zoom', 'Google Meet', 'Microsoft Teams', 'Friday', '$4.99', '72 hours', 'no automatic renewal',
    'href="/word-mole"', 'href="/pricing"', 'method="post" action="/for-remote-teams/"']) assert.ok(html.includes(copy), copy)
  assert.doesNotMatch(html, /\?host=/)
  const created = await load(path, {}, { method: 'POST' })
  assert.equal(created.status, 303)
  assert.equal(created.headers.get('cache-control'), 'no-store')
  assert.match(created.headers.get('location'), /^https:\/\/couchlobby\.com\/\?host=[A-HJ-NP-Z2-9]{4}$/)
})

test('sitemap lists only canonical host pages once, no fragments or room codes', async () => {
  const xml = await (await load('/sitemap.xml')).text()
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1])
  assert.deepEqual(urls.filter(u => /\/(help|for-remote-teams)\b/.test(u)), [origin + '/help/', origin + '/for-remote-teams/'])
  assert.ok(urls.includes(origin + '/word-mole/rules'))
  assert.doesNotMatch(xml, /#|\?host=|\/room\//)
})

const home = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8')
const shell = () => new Response(home, { headers: { 'content-type': 'text/html' } })
test('missing pages and assets stay 404 even if a static binding falls back to index.html', async () => {
  for (const env of [{}, { ASSETS: { fetch: () => new Response(null, { status: 404 }) } }, { ASSETS: { fetch: shell } }]) {
    for (const path of ['/help/missing', '/for-remote-teams-old/', '/not-a-game', '/api/room/bad/ws', '/js/not-there.js']) {
      const response = await load(path, env)
      assert.equal(response.status, 404, path)
      assert.equal(response.headers.get('x-robots-tag'), 'noindex')
      assert.doesNotMatch(await response.text(), /lobby\.js|FAQPage/)
    }
  }
  const asset = await load('/js/help.js?v=1', { ASSETS: { fetch: () => new Response('module') } })
  assert.equal(await asset.text(), 'module')
  assert.match(asset.headers.get('cache-control'), /immutable/)
})

test('lobby, join, TV, room, game and alias routes still use the game shell', async () => {
  for (const path of ['/', '/play-100.html', '/?host=ABCD', '/?join=ABCD', '/join/ABCD', '/tv', '/room', '/room/', '/room/ABCD', '/word-mole', '/split-dilemma', '/quiz-showdown']) {
    const response = await load(path, { ASSETS: { fetch: shell } })
    assert.equal(response.status, 200, path)
    assert.match(await response.text(), /lobby\.js/, path)
  }
})

test('room creation, info and WS upgrade dispatch still use the existing relay, never page fallback', async () => {
  const env = { PARTY_ROOM: {
    idFromName: name => name,
    get: id => ({ fetch: request => Response.json({ id, url: request.url, upgrade: request.headers.get('upgrade') }) }),
  } }
  const created = await (await load('/api/room/create', env, { method: 'POST' })).json()
  assert.equal(created.wsUrl, `wss://couchlobby.com/api/room/${created.roomCode}/ws`)
  assert.equal((await load('/api/room/ABCD/ws', env)).status, 426)
  assert.equal((await load('/api/room/0000/ws', env)).status, 400)
  const info = await (await load('/api/room/abcd/info', env)).json()
  assert.equal(info.url, origin + '/info?code=ABCD')
  const response = await load('/api/room/abcd/ws?weekendUntil=1', env, { headers: { Upgrade: 'websocket' } })
  assert.deepEqual(await response.json(), { id: 'ABCD', url: origin + '/api/room/abcd/ws?code=ABCD', upgrade: 'websocket' })
})
