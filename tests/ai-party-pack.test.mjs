// node --experimental-strip-types --test tests/ai-party-pack.test.mjs
import { test, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import worker from '../worker/index.ts'
import {
  handleAiPartyPack,
  generateDeterministicPartyPack,
  resetAiPartyPackRateLimit,
  validatePartyPack,
} from '../worker/aiPartyPack.ts'
import { load, origin } from '../scripts/local-worker.mjs'

const indexHtml = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8')
const clientJs = readFileSync(new URL('../public/js/ai-party-pack.js', import.meta.url), 'utf8')

function postPack(body, extraHeaders = {}, env = {}, fetchImpl) {
  const req = new Request(origin + '/api/ai-party-pack', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      origin,
      'cf-connecting-ip': '203.0.113.10',
      ...extraHeaders,
    },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
  return fetchImpl ? handleAiPartyPack(req, env, fetchImpl) : worker.fetch(req, env)
}

function assertValidPackShape(pack) {
  assert.equal(typeof pack.packTitle, 'string')
  assert.ok(pack.packTitle.length >= 4)
  assert.equal(typeof pack.barnabyToast, 'string')
  assert.ok(pack.barnabyToast.length >= 12)
  assert.equal(typeof pack.pacingNote, 'string')
  assert.ok(pack.pacingNote.length >= 10)

  assert.equal(pack.rounds.trivia.length, 5)
  for (const card of pack.rounds.trivia) {
    assert.equal(typeof card.question, 'string')
    assert.equal(card.options.length, 4)
    assert.ok(Number.isInteger(card.answerIndex) && card.answerIndex >= 0 && card.answerIndex <= 3)
    assert.equal(typeof card.barnabyQuip, 'string')
  }

  assert.equal(pack.rounds.splitDilemma.length, 5)
  for (const card of pack.rounds.splitDilemma) {
    assert.equal(typeof card.prompt, 'string')
    assert.equal(typeof card.optionA, 'string')
    assert.equal(typeof card.optionB, 'string')
    assert.equal(typeof card.tableTwist, 'string')
  }

  assert.equal(pack.rounds.hotTakeCourt.length, 5)
  for (const card of pack.rounds.hotTakeCourt) {
    assert.equal(typeof card.motion, 'string')
    assert.equal(typeof card.defenseBrief, 'string')
    assert.equal(typeof card.prosecutionCurveball, 'string')
    assert.equal(typeof card.verdictScale, 'string')
  }
}

beforeEach(() => {
  resetAiPartyPackRateLimit()
})

test('POST /api/ai-party-pack returns 15 tailored cards in deterministic mode with no-store & noindex headers', async () => {
  const payload = {
    occasion: "Maya's Rooftop 30th Birthday",
    groupVibe: 'Old College Friends',
    insideJokes: ['burned lasagna', 'always late to airport', '2am karaoke duet'],
    playerCount: 10,
    tone: 'playful',
  }
  const res = await postPack(payload)
  assert.equal(res.status, 200)
  assert.equal(res.headers.get('cache-control'), 'no-store')
  assert.match(res.headers.get('x-robots-tag') || '', /noindex/)
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff')

  const data = await res.json()
  assert.equal(data.ok, true)
  assert.equal(data.mode, 'deterministic')
  assert.deepEqual(data.inputEcho, payload)
  assertValidPackShape(data.pack)

  const serialized = JSON.stringify(data.pack)
  assert.ok(serialized.includes("Maya's Rooftop 30th Birthday"), 'must weave occasion into pack')
  assert.ok(serialized.includes('burned lasagna'), 'must weave first inside joke')
  assert.ok(serialized.includes('always late to airport'), 'must weave second inside joke')
  assert.ok(serialized.includes('2am karaoke duet'), 'must weave third inside joke')
})

test('supports all three PG tones (cozy-pg, playful, roast-pg) and works with empty insideJokes', async () => {
  const titles = new Set()
  for (const tone of ['cozy-pg', 'playful', 'roast-pg']) {
    const res = await postPack({
      occasion: 'Remote Design Team Friday',
      groupVibe: 'Product & Design',
      insideJokes: [],
      playerCount: tone === 'cozy-pg' ? 2 : tone === 'playful' ? 8 : 32,
      tone,
    })
    assert.equal(res.status, 200, tone)
    const data = await res.json()
    assertValidPackShape(data.pack)
    titles.add(data.pack.packTitle)
  }
  assert.equal(titles.size, 3, 'each tone produces a distinct title voice')
})

test('enforces POST method, same-origin check, 8KB payload cap, and strict field validation', async () => {
  const getRes = await worker.fetch(new Request(origin + '/api/ai-party-pack', { method: 'GET' }), {})
  assert.equal(getRes.status, 405)
  assert.equal(getRes.headers.get('allow'), 'POST')
  assert.equal(getRes.headers.get('cache-control'), 'no-store')
  assert.match(getRes.headers.get('x-robots-tag') || '', /noindex/)

  const badOrigin = await postPack(
    { occasion: 'Game Night', groupVibe: 'Friends', insideJokes: [], playerCount: 6, tone: 'playful' },
    { origin: 'https://evil.example' }
  )
  assert.equal(badOrigin.status, 403)

  const crossSite = await postPack(
    { occasion: 'Game Night', groupVibe: 'Friends', insideJokes: [], playerCount: 6, tone: 'playful' },
    { 'sec-fetch-site': 'cross-site' }
  )
  assert.equal(crossSite.status, 403)

  const oversized = await postPack(
    JSON.stringify({ occasion: 'A'.repeat(9000), groupVibe: 'Friends', insideJokes: [], playerCount: 6, tone: 'playful' })
  )
  assert.equal(oversized.status, 413)

  const invalidCases = [
    '{not-json',
    { occasion: 'X', groupVibe: 'Friends', insideJokes: [], playerCount: 6, tone: 'playful' },
    { occasion: 'Game Night', groupVibe: 'Friends', insideJokes: [], playerCount: 1, tone: 'playful' },
    { occasion: 'Game Night', groupVibe: 'Friends', insideJokes: [], playerCount: 33, tone: 'playful' },
    { occasion: 'Game Night', groupVibe: 'Friends', insideJokes: [], playerCount: 4.5, tone: 'playful' },
    { occasion: 'Game Night', groupVibe: 'Friends', insideJokes: [], playerCount: 6, tone: 'spicy-r' },
    { occasion: 'Game Night', groupVibe: 'Friends', insideJokes: 'not-array', playerCount: 6, tone: 'playful' },
  ]
  for (const body of invalidCases) {
    const res = await postPack(body)
    assert.equal(res.status, 400, `expected 400 for ${JSON.stringify(body)}`)
  }
})

test('blocks PII (emails, phone numbers, URLs) and profanity/unsafe content across all fields', async () => {
  const piiPayloads = [
    { occasion: 'Party for bob@example.com', groupVibe: 'Friends', insideJokes: [], playerCount: 6, tone: 'playful' },
    { occasion: 'Birthday', groupVibe: 'Call 415-555-0199', insideJokes: [], playerCount: 6, tone: 'playful' },
    { occasion: 'Birthday', groupVibe: 'Friends', insideJokes: ['check https://secret.example/invite'], playerCount: 6, tone: 'playful' },
    { occasion: 'Birthday', groupVibe: 'Friends', insideJokes: ['visit www.private-site.com'], playerCount: 6, tone: 'playful' },
    { occasion: 'Birthday', groupVibe: 'Friends', insideJokes: ['+1 415 555 0142'], playerCount: 6, tone: 'playful' },
  ]
  for (const body of piiPayloads) {
    const res = await postPack(body)
    assert.equal(res.status, 400, `expected PII rejection for ${JSON.stringify(body)}`)
    const json = await res.json()
    assert.equal(json.ok, false)
    assert.equal(json.code, 'PII_BLOCKED')
  }

  const unsafePayloads = [
    { occasion: 'Holiday fucking party', groupVibe: 'Friends', insideJokes: [], playerCount: 6, tone: 'roast-pg' },
    { occasion: 'Game night', groupVibe: 'nsfw club', insideJokes: [], playerCount: 6, tone: 'playful' },
    { occasion: 'Game night', groupVibe: 'Friends', insideJokes: ['total bullshit moment'], playerCount: 6, tone: 'roast-pg' },
  ]
  for (const body of unsafePayloads) {
    const res = await postPack(body)
    assert.equal(res.status, 400, `expected PG rejection for ${JSON.stringify(body)}`)
    const json = await res.json()
    assert.equal(json.ok, false)
    assert.equal(json.code, 'UNSAFE_CONTENT')
  }
})

test('uses pluggable OpenAI-compatible LLM when configured and falls back cleanly on bad/unsafe LLM output', async () => {
  const input = {
    occasion: 'Holiday Sibling Table',
    groupVibe: 'Siblings & Cousins',
    insideJokes: ['thermostat treaty', 'last dinner roll'],
    playerCount: 12,
    tone: 'roast-pg',
  }
  const validAiPack = generateDeterministicPartyPack(input)
  validAiPack.packTitle = 'Barnaby Live AI Tribunal: Holiday Sibling Table'

  const calls = []
  const mockSuccessFetch = async (url, init) => {
    calls.push({ url, auth: init.headers.authorization, body: JSON.parse(init.body) })
    return new Response(
      JSON.stringify({
        choices: [{ message: { content: JSON.stringify(validAiPack) } }],
      }),
      { status: 200, headers: { 'content-type': 'application/json' } }
    )
  }

  const aiRes = await postPack(
    input,
    {},
    { DEEPSEEK_API_KEY: 'sk-test-deepseek', AI_BASE_URL: 'https://llm.example/v1/', AI_MODEL: 'custom-party-model' },
    mockSuccessFetch
  )
  assert.equal(aiRes.status, 200)
  const aiJson = await aiRes.json()
  assert.equal(aiJson.mode, 'ai')
  assert.equal(aiJson.pack.packTitle, 'Barnaby Live AI Tribunal: Holiday Sibling Table')
  assert.equal(calls.length, 1)
  assert.equal(calls[0].url, 'https://llm.example/v1/chat/completions')
  assert.equal(calls[0].auth, 'Bearer sk-test-deepseek')
  assert.equal(calls[0].body.model, 'custom-party-model')

  // Malformed LLM JSON -> graceful deterministic fallback
  const badJsonRes = await postPack(
    input,
    {},
    { OPENAI_API_KEY: 'sk-test-openai' },
    async () => new Response(JSON.stringify({ choices: [{ message: { content: '{"packTitle":"incomplete"}' } }] }), { status: 200 })
  )
  assert.equal(badJsonRes.status, 200)
  const badJsonData = await badJsonRes.json()
  assert.equal(badJsonData.mode, 'deterministic')
  assertValidPackShape(badJsonData.pack)

  // Network error -> graceful deterministic fallback
  const netErrRes = await postPack(
    input,
    {},
    { AI_API_KEY: 'sk-test-ai' },
    async () => { throw new Error('upstream timeout') }
  )
  assert.equal(netErrRes.status, 200)
  const netErrData = await netErrRes.json()
  assert.equal(netErrData.mode, 'deterministic')
  assertValidPackShape(netErrData.pack)

  // Unsafe LLM output rejected by validator
  const unsafePack = structuredClone(validAiPack)
  unsafePack.barnabyToast = 'Welcome to this fucking wild party!'
  assert.equal(validatePartyPack(unsafePack), null)
})

test('enforces in-memory rate limiting per IP and returns 429 on burst overflow', async () => {
  const payload = {
    occasion: 'Friday Couch Night',
    groupVibe: 'Roommates',
    insideJokes: ['burned popcorn'],
    playerCount: 5,
    tone: 'playful',
  }
  for (let i = 0; i < 20; i++) {
    const r = await postPack(payload, { 'cf-connecting-ip': '198.51.100.77' })
    assert.equal(r.status, 200, `request ${i + 1} should succeed`)
  }
  const limited = await postPack(payload, { 'cf-connecting-ip': '198.51.100.77' })
  assert.equal(limited.status, 429)
  const limitedJson = await limited.json()
  assert.equal(limitedJson.code, 'RATE_LIMITED')
})

test('homepage links AI Custom Party Pack assets, Worker serves them immutably, and client fallback covers all 3 presets', async () => {
  assert.match(indexHtml, /\/css\/ai-party-pack\.css\?v=1/)
  assert.match(indexHtml, /\/js\/ai-party-pack\.js\?v=1/)

  for (const assetPath of ['/css/ai-party-pack.css?v=1', '/js/ai-party-pack.js?v=1']) {
    const res = await load(assetPath)
    assert.equal(res.status, 200, assetPath)
    assert.match(res.headers.get('cache-control') || '', /immutable/, assetPath)
  }

  const sandbox = {
    document: { readyState: 'complete', getElementById: () => null, querySelector: () => null },
    window: {},
  }
  sandbox.window = sandbox
  runInNewContext(clientJs, sandbox)

  const api = sandbox.CL_AI_PARTY_PACK
  assert.ok(api && Array.isArray(api.PRESETS) && api.PRESETS.length === 3)
  for (const preset of api.PRESETS) {
    const pack = api.buildLocalPartyPack(preset)
    assertValidPackShape(pack)
  }
})
