import test from 'node:test'
import assert from 'node:assert/strict'
import worker from '../worker/index.ts'
import { GAMES_REGISTRY } from '../src/data/games-registry.ts'

const origin = 'https://couchlobby.com'
const load = (path, method = 'GET') => worker.fetch(new Request(origin + path, { method }), {})
const routes = ['/party-games-for-4-players/', '/party-games-for-6-to-10-players/', '/remote-team-icebreaker-games/']
for (const [i, path] of routes.entries()) test(path + ' matches registry, sitemap and room flow', async () => {
  const page = await load(path)
  assert.equal(page.status, 200)
  const html = await page.text()
  assert.ok(html.includes(`rel="canonical" href="${origin}${path}"`))
  assert.ok((await (await load('/sitemap.xml')).text()).includes(`<loc>${origin}${path}</loc>`))
  for (const other of routes.filter(x => x !== path)) assert.ok(html.includes(`href="${other}"`))
  assert.equal(html.match(/<h1\b/g)?.length, 1)
  const schema = JSON.parse(html.match(/application\/ld\+json">(.*?)<\/script>/)[1])
  assert.equal(schema['@type'], 'CollectionPage')
  const count = [4,8,6][i]
  assert.ok(html.includes(`value="${count}" selected`))
  for (const n of [2, count, 10, 16]) {
    const filtered = await (await load(path + '?players=' + n)).text()
    const games = [...filtered.matchAll(/data-game="([\w-]+)"/g)].map(m => m[1])
    assert.ok(games.length)
    assert.deepEqual(games, schema.mainEntity.itemListElement.map(x => x.url.split('/').pop()).filter(slug => {
      const g = GAMES_REGISTRY.find(g => g.slug === slug)
      return g.minPlayers <= n && n <= g.maxPlayers
    }))
  }
  assert.ok(html.includes(`method="post" action="${path}"`))
  const redirect = await load(path, 'POST')
  assert.equal(redirect.status, 303)
  assert.match(redirect.headers.get('location'), /\/\?host=[A-Z0-9]+$/)
  assert.equal(redirect.headers.get('cache-control'), 'no-store')
})
