// node --experimental-strip-types --test tests/ai-party-pack.test.mjs
import { test, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import worker from '../worker/index.ts'
import {
  handleAiPartyPack,
  generateDeterministicPartyPack,
  LLM_TIMEOUT_MS,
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

const brief = { occasion: 'Class of 2027', groupVibe: 'Friends', insideJokes: ['4:58 PM'], playerCount: 6, tone: 'playful' }
const mockEnv = { AI_API_KEY: 'mock-only', AI_BASE_URL: 'https://model.invalid' }
const phoneSamples = ['2025550142', '202-555-0142', '(202)555-0142', '12025550142', '202{555}0142']

function phoneBriefs(phone) {
  const text = `Call ${phone}`
  return [{ occasion: text, playerCount: 6 }, { ...brief, groupVibe: text }, { ...brief, insideJokes: ['pizza', text] }]
}

test('rejects phones before echo, deterministic generation or model fetch in every input field', async () => {
  let calls = 0
  const mockFetch = async () => { calls++; return new Response(null, { status: 503 }) }
  const cases = phoneSamples.flatMap(phoneBriefs)
  cases.push({ ...brief, insideJokes: ['a1', 'a2', 'a3', 'a4', 'a5', '2025550142'] })
  for (const input of cases) {
    const res = await postPack(input, {}, mockEnv, mockFetch)
    assert.equal(res.status, 400, JSON.stringify(input))
    assert.equal(res.headers.get('cache-control'), 'no-store')
    assert.equal(res.headers.get('x-robots-tag'), 'noindex, nofollow')
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff')
    const data = await res.json()
    assert.equal(data.code, 'PII_BLOCKED')
    assert.equal(data.ok, false)
    assert.ok(!('inputEcho' in data) && !('pack' in data))
    assert.doesNotMatch(JSON.stringify(data), /0142/)
    assert.equal(calls, 0)
  }
})

function mockModel(pack) {
  return async () => Response.json({ choices: [{ message: { content: JSON.stringify(pack) } }] })
}

test('scrubs every occurrence across the full model pack, including nested options', async () => {
  const pack = generateDeterministicPartyPack(brief)
  const phones = 'Call 202-555-0142 or 202-555-0143 for the party.'
  const scrubbed = 'Call [number] or [number] for the party.'
  function mapText(value, text) {
    if (typeof value === 'string') return text
    if (Array.isArray(value)) return value.map(item => mapText(item, text))
    if (typeof value !== 'object') return value
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, mapText(item, text)]))
  }
  const res = await postPack(brief, {}, mockEnv, mockModel(mapText(pack, phones)))
  assert.equal(res.status, 200)
  const data = await res.json()
  assert.equal(data.mode, 'ai')
  assert.deepEqual(data.inputEcho, brief)
  assert.equal(data.pack.barnabyToast, scrubbed)
  assert.deepEqual(data.pack, mapText(pack, scrubbed))
})

test('scrubs repeated mixed PII without carrying regex state between fields', () => {
  const pack = generateDeterministicPartyPack(brief)
  const sample = 'one@example.com https://example.org 2025550142 000-12-3456 4111 1111 1111 1111'
  pack.barnabyToast = `${sample} or ${sample}`
  const clean = '[redacted] [link] [number] [number] [number]'
  assert.equal(validatePartyPack(pack)?.barnabyToast, `${clean} or ${clean}`)
})

test('rejects the entire model result when cleanup exposes residual PII or unsafe text', async () => {
  const fallback = generateDeterministicPartyPack(brief)
  for (const text of ['Call 202{555}0142 tonight', 'This is n{sf}w content']) {
    const pack = structuredClone(fallback)
    pack.rounds.hotTakeCourt[4].verdictScale = text
    const res = await postPack(brief, {}, mockEnv, mockModel(pack))
    const data = await res.json()
    assert.equal(data.mode, 'deterministic')
    assert.deepEqual(data.pack, fallback)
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
  assert.equal(calls[0].body.max_tokens, 1800)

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
  const retryAfter = Number(limited.headers.get('retry-after'))
  assert.ok(Number.isFinite(retryAfter) && retryAfter >= 1, '429 must include Retry-After header')
  const limitedJson = await limited.json()
  assert.equal(limitedJson.code, 'RATE_LIMITED')
})

test('hardens POST /api/ai-party-pack against missing origin, non-JSON Content-Type, and oversized fields', async () => {
  const validBody = JSON.stringify({
    occasion: 'Friday Couch Night',
    groupVibe: 'Roommates',
    insideJokes: ['burned popcorn'],
    playerCount: 5,
    tone: 'playful',
  })

  // Missing both Origin and Referer -> 403 FORBIDDEN_ORIGIN
  const noOriginRes = await worker.fetch(
    new Request(origin + '/api/ai-party-pack', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'cf-connecting-ip': '198.51.100.88',
      },
      body: validBody,
    }),
    {}
  )
  assert.equal(noOriginRes.status, 403)
  assert.equal((await noOriginRes.json()).code, 'FORBIDDEN_ORIGIN')

  // Cross-origin Referer with no Origin -> 403 FORBIDDEN_ORIGIN
  const badRefererRes = await worker.fetch(
    new Request(origin + '/api/ai-party-pack', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        referer: 'https://evil.example/page',
        'cf-connecting-ip': '198.51.100.88',
      },
      body: validBody,
    }),
    {}
  )
  assert.equal(badRefererRes.status, 403)
  assert.equal((await badRefererRes.json()).code, 'FORBIDDEN_ORIGIN')

  // Invalid Referer URL with no Origin -> 403 FORBIDDEN_ORIGIN
  const malformedRefererRes = await worker.fetch(
    new Request(origin + '/api/ai-party-pack', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        referer: 'not-a-valid-url',
        'cf-connecting-ip': '198.51.100.88',
      },
      body: validBody,
    }),
    {}
  )
  assert.equal(malformedRefererRes.status, 403)
  assert.equal((await malformedRefererRes.json()).code, 'FORBIDDEN_ORIGIN')

  // Same-origin Referer with no Origin -> 200 OK
  const sameRefererRes = await worker.fetch(
    new Request(origin + '/api/ai-party-pack', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        referer: origin + '/word-mole',
        'cf-connecting-ip': '198.51.100.88',
      },
      body: validBody,
    }),
    {}
  )
  assert.equal(sameRefererRes.status, 200)

  // Non-JSON Content-Type -> 415 UNSUPPORTED_MEDIA_TYPE
  const textPlainRes = await postPack(validBody, { 'content-type': 'text/plain' })
  assert.equal(textPlainRes.status, 415)
  assert.equal((await textPlainRes.json()).code, 'UNSUPPORTED_MEDIA_TYPE')

  // Oversized individual fields -> 400 FIELD_TOO_LONG
  const longCases = [
    { occasion: 'A'.repeat(300), groupVibe: 'Friends', insideJokes: [], playerCount: 6, tone: 'playful' },
    { occasion: 'Game Night', groupVibe: 'B'.repeat(250), insideJokes: [], playerCount: 6, tone: 'playful' },
    { occasion: 'Game Night', groupVibe: 'Friends', insideJokes: ['C'.repeat(150)], playerCount: 6, tone: 'playful' },
  ]
  for (const body of longCases) {
    const res = await postPack(body)
    assert.equal(res.status, 400, `expected 400 FIELD_TOO_LONG for ${JSON.stringify(body)}`)
    assert.equal((await res.json()).code, 'FIELD_TOO_LONG')
  }
})

function loadClient(overrides = {}) {
  const sandbox = {
    document: { readyState: 'complete', getElementById: () => null, querySelector: () => null },
    ...overrides,
  }
  sandbox.window = sandbox
  runInNewContext(clientJs, sandbox)
  return sandbox.CL_AI_PARTY_PACK
}

test('local fallback refuses phone-bearing briefs even when called directly', () => {
  const api = loadClient()
  for (const input of phoneSamples.flatMap(phoneBriefs)) {
    assert.ok(api.buildLocalPartyPack(input) === null, JSON.stringify(input))
  }
  assertValidPackShape(api.buildLocalPartyPack(brief))
})

const flush = () => new Promise(resolve => setImmediate(resolve))

function mountStudio(copyMode = 'write', respond = async () => { throw new Error('offline') }) {
  const events = {}
  const requests = [], fetchCalls = [], writes = [], selections = [], copies = []
  const studio = {
    addEventListener: (type, fn) => { events[type] = fn }, contains: () => true,
    setAttribute() {}, classList: { toggle() {} }, querySelector: () => null,
    parentNode: null, previousElementSibling: null, hidden: false,
  }
  const lobbyBody = {}
  const quickGameWizard = {
    parentNode: lobbyBody,
    insertAdjacentElement(_pos, node) {
      node.parentNode = lobbyBody
      node.previousElementSibling = quickGameWizard
    },
  }
  const lobbyView = { style: { display: '' } }
  let attached, selected
  const api = loadClient({
    document: {
      readyState: 'complete', querySelector: () => null,
      getElementById: key => ({ lobbyView, lobbyBody, quickGameWizard })[key] || null,
      createElement: tag => tag === 'section' ? studio : {
        tag, style: {}, setAttribute() {},
        select() { selected = this; selections.push(this.value) },
      },
      body: {
        classList: { contains: () => false },
        appendChild(el) { attached = el },
        removeChild(el) { if (attached === el) attached = null },
      },
      execCommand(command) {
        if (command !== 'copy' || !selected || selected !== attached || selected.tag !== 'textarea') return false
        copies.push(selected.value)
        return true
      },
    },
    navigator: copyMode === 'missing' ? {} : { clipboard: { async writeText(text) {
      writes.push(text)
      if (copyMode === 'denied') throw new Error('clipboard denied')
    } } },
    fetch(url, init) {
      fetchCalls.push({ url, method: init?.method || 'GET' })
      requests.push(JSON.parse(init.body))
      return respond()
    },
  })
  const click = dataset => events.click({ target: { closest: () => ({ dataset }) } })
  return {
    studio, requests, fetchCalls, click, mount: api.mount, print: api.formatPrintablePack,
    input: (id, value) => events.input({ target: { id, value } }),
    submit: () => events.submit({ target: { id: 'clAiPackForm' }, preventDefault() {} }),
    async checkCopy(expected) {
      click({ aiCopyPack: '1' })
      await flush()
      assert.deepEqual(writes, copyMode === 'missing' ? [] : [expected])
      assert.deepEqual(selections, copyMode === 'write' ? [] : [expected])
      assert.deepEqual(copies, copyMode === 'write' ? [] : [expected])
      assert.equal(api.formatPrintablePack(), expected)
      assert.match(studio.innerHTML, /Copied 15-card printable host pack/)
    },
  }
}

test('cold load on / and re-mounts (e.g. /word-mole) perform 0 POST /api/ai-party-pack requests and render static preview', async () => {
  const ui = mountStudio()
  await flush()
  // Simulate MutationObserver re-mounts during SPA navigation /word-mole
  ui.mount()
  ui.mount()
  await flush()

  assert.equal(ui.fetchCalls.length, 0, 'cold load must never auto-POST /api/ai-party-pack')
  assert.equal(ui.requests.length, 0)
  assert.match(ui.studio.innerHTML, /Instant Parlor Deck/)
  checkPrintable(ui.print(), "Occasion: Maya's Rooftop 30th Birthday | Crew: Old College Friends | Players: 10")

  // Non-generate UI interactions must also make 0 API requests
  ui.click({ aiRound: 'splitDilemma' })
  ui.click({ aiVote: 'A' })
  ui.click({ aiNav: 'next' })
  ui.click({ aiRound: 'hotTakeCourt' })
  ui.click({ aiRound: 'trivia' })
  ui.click({ aiRevealTrivia: '1' })
  ui.click({ aiTvToggle: '1' })
  ui.click({ aiResetAll: '1' })
  await flush()
  assert.equal(ui.fetchCalls.length, 0, 'local preview interactions must never call fetch')
})

test('explicit preset click and form submit trigger POST /api/ai-party-pack', async () => {
  const ui = mountStudio('write', async () => Response.json({
    ok: true,
    mode: 'deterministic',
    pack: generateDeterministicPartyPack(brief),
  }))
  assert.equal(ui.fetchCalls.length, 0)

  ui.click({ aiPreset: 'design-friday' })
  await flush()
  assert.equal(ui.fetchCalls.length, 1)
  assert.deepEqual(ui.fetchCalls[0], { url: '/api/ai-party-pack', method: 'POST' })
  assert.equal(ui.requests[0].occasion, 'Remote Design Team Friday')

  ui.input('clAiOccasion', brief.occasion)
  ui.input('clAiVibe', brief.groupVibe)
  ui.input('clAiJokeInput', brief.insideJokes[0])
  ui.submit()
  await flush()
  assert.equal(ui.fetchCalls.length, 2)
  assert.deepEqual(ui.fetchCalls[1], { url: '/api/ai-party-pack', method: 'POST' })
  assert.equal(ui.requests[1].occasion, brief.occasion)
})

test('client displays server 4xx error message instead of silently substituting local deck', async () => {
  const ui = mountStudio('write', async () => Response.json(
    { ok: false, code: 'FORBIDDEN_ORIGIN', error: 'Cross-origin requests are not allowed.' },
    { status: 403 }
  ))
  const before = ui.print()
  ui.submit()
  await flush()
  assert.match(ui.studio.innerHTML, /Cross-origin requests are not allowed\./)
  assert.equal(ui.print(), before)
})

function checkPrintable(text, header) {
  assert.equal(text.split('\n')[1], header)
  const rounds = text.split(/^--- ROUND \d: .+ ---$/m).slice(1)
  assert.deepEqual(rounds.map(r => r.match(/^\d+\. /gm)?.length), [5, 5, 5])
  assert.doesNotMatch(text, /0142/)
}

for (const mode of ['write', 'missing', 'denied']) {
  test(`form blocks phone drafts and copies only the preceding deck (clipboard: ${mode})`, async () => {
    for (const id of ['clAiOccasion', 'clAiVibe', 'clAiJokeInput', 'addTag']) {
      for (const phone of ['2025550142', '202-555-0142']) {
        const ui = mountStudio(mode)
        ui.click({ aiResetAll: '1' })
        const before = ui.print()
        ui.input('clAiOccasion', 'Lantern Game Night')
        ui.input(id === 'addTag' ? 'clAiJokeInput' : id, `Call ${phone}`)
        if (id === 'addTag') {
          ui.click({ aiAddJoke: '1' })
          assert.match(ui.studio.innerHTML, /Remove emails, phone numbers, or links/)
        }
        ui.submit()
        assert.match(ui.studio.innerHTML, /Remove emails, phone numbers, or links/)
        assert.equal(ui.requests.length, 0)
        await ui.checkCopy(before)
        checkPrintable(before, 'Occasion: Game Night Salon | Crew: Close Friends | Players: 6')
      }
    }
  })
}

test('unsubmitted edits cannot change the initial, preset or offline printable deck', async () => {
  const ui = mountStudio()
  const initial = ui.print()
  checkPrintable(initial, "Occasion: Maya's Rooftop 30th Birthday | Crew: Old College Friends | Players: 10")
  ui.input('clAiPlayers', '20')
  assert.equal(ui.print(), initial)
  ui.click({ aiPreset: 'design-friday' })
  const preset = ui.print()
  checkPrintable(preset, 'Occasion: Remote Design Team Friday | Crew: Distributed Design Crew | Players: 8')
  ui.input('clAiOccasion', '  Lantern   Game Night  ')
  ui.input('clAiVibe', 'Lantern Crew')
  await flush()
  assert.equal(ui.print(), preset)
  ui.submit()
  ui.input('clAiVibe', 'Next draft')
  await flush()
  assert.match(ui.studio.innerHTML, /Dealt locally/)
  const offline = ui.print()
  checkPrintable(offline, 'Occasion: Lantern Game Night | Crew: Lantern Crew | Players: 8')
  assert.match(offline, /In the official Lantern Game Night folklore/)
  ui.input('clAiOccasion', 'Call 2025550142')
  await ui.checkCopy(offline)
})

test('async results use the submitted brief, not edits made while waiting', async () => {
  const pending = Promise.withResolvers()
  const ui = mountStudio('write', () => pending.promise)
  ui.click({ aiResetAll: '1' })
  ui.input('clAiOccasion', brief.occasion)
  ui.input('clAiVibe', brief.groupVibe)
  ui.input('clAiJokeInput', brief.insideJokes[0])
  ui.submit()
  ui.input('clAiOccasion', 'Call 202-555-0142')
  assert.deepEqual(ui.requests, [brief])
  const pack = { ...generateDeterministicPartyPack(brief), packTitle: 'Mock salon' }
  pending.resolve(Response.json({ ok: true, mode: 'ai', pack }))
  await flush()
  const result = ui.print()
  assert.match(result, /^=== Mock salon ===/)
  checkPrintable(result, 'Occasion: Class of 2027 | Crew: Friends | Players: 6')
  await ui.checkCopy(result)
})

test('reset invalidates pending deals and enables the next submission', async () => {
  const reset = mountStudio()
  reset.submit()
  reset.click({ aiResetAll: '1' })
  const cleared = reset.print()
  await flush()
  assert.equal(reset.print(), cleared)
  assert.doesNotMatch(reset.studio.innerHTML, /Dealing 15 Custom Cards/)
})

test('homepage links AI Custom Party Pack assets, Worker serves them immutably, and client fallback covers all 4 presets', async () => {
  assert.match(indexHtml, /\/css\/ai-party-pack\.css\?v=3/)
  assert.match(indexHtml, /\/js\/ai-party-pack\.js\?v=6/)

  for (const assetPath of ['/css/ai-party-pack.css?v=3', '/js/ai-party-pack.js?v=6']) {
    const res = await load(assetPath)
    assert.equal(res.status, 200, assetPath)
    assert.match(res.headers.get('cache-control') || '', /immutable/, assetPath)
  }

  const api = loadClient()
  assert.ok(api && Array.isArray(api.PRESETS) && api.PRESETS.length === 4)
  for (const preset of api.PRESETS) {
    assert.equal(preset.insideJokes.length, 3, `${preset.id} must include 3 non-PII inside jokes`)
    const pack = api.buildLocalPartyPack(preset)
    assertValidPackShape(pack)
    for (const card of pack.rounds.hotTakeCourt) {
      assert.match(card.verdictScale, /↔|vs\./, `${preset.id} verdictScale must keep separator`)
      assert.doesNotMatch(card.verdictScale, /<->/)
    }
    const cards = api.buildLiveRoomCards(pack, preset)
    assert.equal(cards.witPrompts.length, 5)
    assert.equal(cards.dilemmas.length, 5)
    assert.equal(cards.hotTakes.length, 5)
    assert.equal(cards.mostLikely.length, 5)
    assert.equal(cards.wordPairs.length, 5)
  }
})

test('preserves verdictScale separator in deterministic & LLM packs and rejects banned AI cliches', async () => {
  const input = {
    occasion: 'New-Hire Welcome Icebreaker',
    groupVibe: 'Engineering Crew',
    insideJokes: ['first-week acronym overload', 'mystery desk coffee mug', 'calendar invite bingo'],
    playerCount: 10,
    tone: 'cozy-pg',
  }
  const res = await postPack(input)
  assert.equal(res.status, 200)
  const data = await res.json()
  assertValidPackShape(data.pack)
  for (const card of data.pack.rounds.hotTakeCourt) {
    assert.match(card.verdictScale, /↔/, 'deterministic verdictScale must show ↔ separator')
  }
  // Ensure liveRoomCards is top-level and under 16KB
  assert.ok(data.liveRoomCards && typeof data.liveRoomCards === 'object')
  assert.ok(new TextEncoder().encode(JSON.stringify(data.liveRoomCards)).byteLength <= 16384)
  assert.equal(data.liveRoomCards.witPrompts.length, 5)
  assert.equal(data.liveRoomCards.dilemmas.length, 5)
  assert.equal(data.liveRoomCards.hotTakes.length, 5)
  assert.equal(data.liveRoomCards.mostLikely.length, 5)
  assert.equal(data.liveRoomCards.wordPairs.length, 5)
  assert.ok(data.liveRoomCards.drawWords.length >= 5)
  assert.equal(data.liveRoomCards.categories.length, 5)

  // LLM returning raw '<->' must be normalized to ' ↔ ' instead of fusing labels
  const rawArrowPack = generateDeterministicPartyPack(input)
  rawArrowPack.rounds.hotTakeCourt[0].verdictScale = 'Dismissed With a Smirk <-> Guilty as Charged'
  const normalized = validatePartyPack(rawArrowPack)
  assert.ok(normalized)
  assert.equal(normalized.rounds.hotTakeCourt[0].verdictScale, 'Dismissed With a Smirk ↔ Guilty as Charged')

  // LLM returning banned AI cliches must be rejected cleanly
  for (const badWord of ['seamless', 'delve', 'tapestry', 'game-changer', 'streamline']) {
    const clichePack = generateDeterministicPartyPack(input)
    clichePack.barnabyToast = `Welcome to a truly ${badWord} evening at CouchLobby!`
    assert.equal(validatePartyPack(clichePack), null, `expected banned word rejection: ${badWord}`)
  }

  // LLM prompt v2 uses a 100% static KV-Cache system prefix across tones
  const capturedSystems = []
  const captureFetch = async (_url, init) => {
    const body = JSON.parse(init.body)
    capturedSystems.push(body.messages[0].content)
    assert.equal(body.max_tokens, 1800)
    return Response.json({ choices: [{ message: { content: JSON.stringify(generateDeterministicPartyPack(input)) } }] })
  }
  await postPack({ ...input, tone: 'cozy-pg' }, {}, mockEnv, captureFetch)
  await postPack({ ...input, tone: 'roast-pg' }, {}, mockEnv, captureFetch)
  assert.equal(capturedSystems.length, 2)
  assert.equal(capturedSystems[0], capturedSystems[1], 'system prompt prefix must stay static for KV-Cache')
})

test('uses 20s LLM timeout and concise static card budget in system prompt', async () => {
  assert.equal(LLM_TIMEOUT_MS, 20_000)

  const timeouts = []
  const origSetTimeout = globalThis.setTimeout
  globalThis.setTimeout = (fn, ms, ...args) => {
    timeouts.push(ms)
    return origSetTimeout(fn, ms, ...args)
  }
  const capturedSystems = []
  try {
    const captureFetch = async (_url, init) => {
      const body = JSON.parse(init.body)
      capturedSystems.push(body.messages[0].content)
      return Response.json({ choices: [{ message: { content: JSON.stringify(generateDeterministicPartyPack(brief)) } }] })
    }
    const res1 = await postPack({ ...brief, tone: 'cozy-pg' }, {}, mockEnv, captureFetch)
    const res2 = await postPack({ ...brief, tone: 'roast-pg' }, {}, mockEnv, captureFetch)
    assert.equal((await res1.json()).mode, 'ai')
    assert.equal((await res2.json()).mode, 'ai')
  } finally {
    globalThis.setTimeout = origSetTimeout
  }

  assert.deepEqual(timeouts, [20_000, 20_000])
  assert.equal(capturedSystems.length, 2)
  assert.equal(capturedSystems[0], capturedSystems[1])
  assert.match(capturedSystems[0], /CONCISE CARD BUDGET/)
  assert.match(capturedSystems[0], /<=15 words/)
  assert.match(capturedSystems[0], /<=10 words/)
})

test('validatePartyPack joins single-element string arrays and still rejects unsafe/invalid arrays', () => {
  const base = generateDeterministicPartyPack(brief)
  const wrapped = structuredClone(base)
  wrapped.packTitle = [base.packTitle]
  wrapped.barnabyToast = [base.barnabyToast]
  wrapped.rounds.trivia[0].question = [base.rounds.trivia[0].question]
  wrapped.rounds.trivia[0].options[1] = [base.rounds.trivia[0].options[1]]
  wrapped.rounds.splitDilemma[0].optionA = [base.rounds.splitDilemma[0].optionA]
  wrapped.rounds.hotTakeCourt[0].verdictScale = ['Polite Nod <-> Pure Chaos']

  const parsed = validatePartyPack(wrapped)
  assert.ok(parsed)
  assert.equal(parsed.packTitle, base.packTitle)
  assert.equal(parsed.barnabyToast, base.barnabyToast)
  assert.equal(parsed.rounds.trivia[0].question, base.rounds.trivia[0].question)
  assert.equal(parsed.rounds.trivia[0].options[1], base.rounds.trivia[0].options[1])
  assert.equal(parsed.rounds.splitDilemma[0].optionA, base.rounds.splitDilemma[0].optionA)
  assert.equal(parsed.rounds.hotTakeCourt[0].verdictScale, 'Polite Nod ↔ Pure Chaos')

  const invalidValues = [
    [],
    ['first', 'second'],
    [42],
    [null],
    ['Call 202{555}0142 tonight'],
    ['This is fucking wild'],
    ['A truly seamless evening!'],
  ]
  for (const bad of invalidValues) {
    const candidate = structuredClone(base)
    candidate.barnabyToast = bad
    assert.equal(validatePartyPack(candidate), null, `expected null for ${JSON.stringify(bad)}`)
  }
})

test('validatePartyPack parses answerIndex numeric strings 0..3 and rejects invalid values', () => {
  const base = generateDeterministicPartyPack(brief)
  const validStrings = ['0', '1', '2', '3', ' 2 ']
  const withStrings = structuredClone(base)
  validStrings.forEach((val, idx) => {
    withStrings.rounds.trivia[idx].answerIndex = val
  })
  const parsed = validatePartyPack(withStrings)
  assert.ok(parsed)
  assert.deepEqual(
    parsed.rounds.trivia.map((c) => c.answerIndex),
    [0, 1, 2, 3, 2]
  )
  for (const card of parsed.rounds.trivia) {
    assert.equal(typeof card.answerIndex, 'number')
  }

  const invalidIndices = ['', '   ', '-1', '4', '2.5', '02', 'abc', null, true, [2], -1, 4, 1.5]
  for (const bad of invalidIndices) {
    const candidate = structuredClone(base)
    candidate.rounds.trivia[0].answerIndex = bad
    assert.equal(validatePartyPack(candidate), null, `expected null for answerIndex=${JSON.stringify(bad)}`)
  }
})

test('AI_FALLBACK_MODEL retries once on primary failure, deduplicates identical models, and skips retry on success', async () => {
  const envWithFallback = {
    AI_API_KEY: 'mock-only',
    AI_BASE_URL: 'https://model.invalid/v1',
    AI_MODEL: 'primary-model',
    AI_FALLBACK_MODEL: 'fallback-model',
  }
  const fallbackPack = { ...generateDeterministicPartyPack(brief), packTitle: 'Fallback Model Edition' }

  // 1) Primary 503 -> fallback succeeds
  const calls503 = []
  const res503 = await postPack(brief, {}, envWithFallback, async (url, init) => {
    const body = JSON.parse(init.body)
    calls503.push({ url, model: body.model })
    if (body.model === 'primary-model') return new Response('unavailable', { status: 503 })
    return Response.json({ choices: [{ message: { content: JSON.stringify(fallbackPack) } }] })
  })
  assert.equal(res503.status, 200)
  const json503 = await res503.json()
  assert.equal(json503.mode, 'ai')
  assert.equal(json503.pack.packTitle, 'Fallback Model Edition')
  assert.deepEqual(calls503, [
    { url: 'https://model.invalid/v1/chat/completions', model: 'primary-model' },
    { url: 'https://model.invalid/v1/chat/completions', model: 'fallback-model' },
  ])

  // 2) Primary malformed JSON -> fallback succeeds
  const callsBadJson = []
  const resBadJson = await postPack(brief, {}, envWithFallback, async (_url, init) => {
    const body = JSON.parse(init.body)
    callsBadJson.push(body.model)
    if (body.model === 'primary-model') {
      return Response.json({ choices: [{ message: { content: '{"broken":true}' } }] })
    }
    return Response.json({ choices: [{ message: { content: JSON.stringify(fallbackPack) } }] })
  })
  assert.equal((await resBadJson.json()).mode, 'ai')
  assert.deepEqual(callsBadJson, ['primary-model', 'fallback-model'])

  // 3) Primary throws timeout/abort -> fallback succeeds
  const callsAbort = []
  const resAbort = await postPack(brief, {}, envWithFallback, async (_url, init) => {
    const body = JSON.parse(init.body)
    callsAbort.push(body.model)
    if (body.model === 'primary-model') throw new Error('AbortError')
    return Response.json({ choices: [{ message: { content: JSON.stringify(fallbackPack) } }] })
  })
  assert.equal((await resAbort.json()).mode, 'ai')
  assert.deepEqual(callsAbort, ['primary-model', 'fallback-model'])

  // 4) Primary succeeds -> fallback is NOT called
  const callsPrimaryOk = []
  const resOk = await postPack(brief, {}, envWithFallback, async (_url, init) => {
    const body = JSON.parse(init.body)
    callsPrimaryOk.push(body.model)
    return Response.json({ choices: [{ message: { content: JSON.stringify(fallbackPack) } }] })
  })
  assert.equal((await resOk.json()).mode, 'ai')
  assert.deepEqual(callsPrimaryOk, ['primary-model'])

  // 5) AI_FALLBACK_MODEL matching AI_MODEL (with whitespace) -> only 1 call
  const callsSameModel = []
  const resSame = await postPack(
    brief,
    {},
    { ...envWithFallback, AI_FALLBACK_MODEL: '  primary-model  ' },
    async (_url, init) => {
      callsSameModel.push(JSON.parse(init.body).model)
      return new Response('err', { status: 500 })
    }
  )
  assert.equal((await resSame.json()).mode, 'deterministic')
  assert.deepEqual(callsSameModel, ['primary-model'])

  // 6) Both primary and fallback fail -> deterministic with no-store
  const callsBothFail = []
  const resBothFail = await postPack(brief, {}, envWithFallback, async (_url, init) => {
    callsBothFail.push(JSON.parse(init.body).model)
    return new Response('down', { status: 502 })
  })
  assert.equal(resBothFail.status, 200)
  assert.equal(resBothFail.headers.get('cache-control'), 'no-store')
  assert.equal((await resBothFail.json()).mode, 'deterministic')
  assert.deepEqual(callsBothFail, ['primary-model', 'fallback-model'])
})

test('extractJsonContent handles markdown fences and brief prose preamble around JSON', async () => {
  const pack = { ...generateDeterministicPartyPack(brief), packTitle: 'Extracted Salon Pack' }
  const wrappedSamples = [
    '```json\n' + JSON.stringify(pack) + '\n```',
    'Here is your party pack:\n' + JSON.stringify(pack) + '\nEnjoy tonight!',
  ]
  for (const content of wrappedSamples) {
    const res = await postPack(brief, {}, mockEnv, async () =>
      Response.json({ choices: [{ message: { content } }] })
    )
    assert.equal(res.status, 200)
    const data = await res.json()
    assert.equal(data.mode, 'ai')
    assert.equal(data.pack.packTitle, 'Extracted Salon Pack')
  }
})
