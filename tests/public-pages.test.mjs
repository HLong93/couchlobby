// node --experimental-strip-types --test tests/public-pages.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import worker from '../worker/index.ts'
import { GAMES_REGISTRY } from '../src/data/games-registry.ts'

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
