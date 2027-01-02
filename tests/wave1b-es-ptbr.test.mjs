// node --experimental-strip-types --test tests/wave1b-es-ptbr.test.mjs
import { test, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import worker from '../worker/index.ts'
import {
  WAVE1B_CLUSTERS,
  WAVE1B_SUBPAGES,
  WAVE1B_SUBPAGE_PATHS,
  clusterAlternateEntries,
} from '../src/content/wave1b-es-pt.ts'
import {
  generateDeterministicPartyPack,
  handleAiPartyPack,
  hasEnglishLeakage,
  normalizePartyLocale,
  resetAiPartyPackRateLimit,
  validatePartyPack,
} from '../worker/aiPartyPack.ts'
import { load, origin } from '../scripts/local-worker.mjs'
import { validateRoomRoute } from '../worker/room-relay.ts'

const VOSOTROS_SCAN_RE =
  /\b(?:vosotros|vosotras|vuestro|vuestra|vuestros|vuestras|conectad|probad|poned|dejad|echad|comprobad|abrid|elegid|pulsad|cont[eé]is|revisad|vais|sois|ten[eé]is|pod[eé]is|quer[eé]is|hac[eé]is|habl[aá]is|jug[aá]is|escribid|tocad|mostrad|mirad|pasad|leed)\b/gi

const BANNED_ES_WORDS_RE =
  /\b(?:m[oó]vil(?:es)?|port[aá]til(?:es)?|pulsador(?:es)?|sumergirse|revolucionar|sin\s+fisuras|desbloquear\s+el\s+poder|tapiz|elevar\s+tu\s+experiencia)\b/gi

const BANNED_PT_WORDS_RE =
  /\b(?:telem[oó]vel|telem[oó]veis|descarregar|ecr[aã]|mergulhar\s+na\s+tape[çc]aria|revolucionar|desbloquear\s+o\s+poder|perfeitamente\s+integrado|elevar\s+sua\s+experi[êe]ncia)\b/gi

function extractMeta(html, prop) {
  return [...html.matchAll(new RegExp(`<meta\\s+property="${prop}"\\s+content="([^"]+)"`, 'gi'))].map(m => m[1])
}

function extractHreflangs(html) {
  return [...html.matchAll(/<link\s+rel="alternate"\s+hreflang="([^"]+)"\s+href="([^"]+)"/gi)].map(m => [m[1], m[2]])
}

function extractCanonicals(html) {
  return [...html.matchAll(/<link\s+rel="canonical"\s+href="([^"]+)"/gi)].map(m => m[1])
}

function postAiPack(body, env = {}, fetchImpl) {
  const req = new Request(origin + '/api/ai-party-pack', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      origin,
      'cf-connecting-ip': '203.0.113.55',
    },
    body: JSON.stringify(body),
  })
  return fetchImpl ? handleAiPartyPack(req, env, fetchImpl) : worker.fetch(req, env)
}

beforeEach(() => {
  resetAiPartyPackRateLimit()
})

test('zero vosotros & Iberian terms across /es/ and all 3 Spanish Wave-1B subpages, and zero European PT terms on /pt/ and PT-BR subpages', async () => {
  const esPaths = ['/es/', ...WAVE1B_SUBPAGES.filter(p => p.locale === 'es').map(p => p.path)]
  for (const path of esPaths) {
    const res = await load(path)
    assert.equal(res.status, 200, path)
    const html = await res.text()
    const visibleText = html.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<[^>]+>/g, ' ')
    assert.deepEqual(visibleText.match(VOSOTROS_SCAN_RE) || [], [], `Found vosotros hit on ${path}`)
    assert.deepEqual(visibleText.match(BANNED_ES_WORDS_RE) || [], [], `Found banned ES term on ${path}`)
    assert.doesNotMatch(html, /Los men[uú]s est[aá]n en ingl[eé]s/i, `Discouraging warning leaked on ${path}`)
    assert.match(html, /<html lang="es"/, path)
    assert.deepEqual(extractMeta(html, 'og:locale'), ['es_419'], path)
    assert.ok(extractMeta(html, 'og:locale:alternate').includes('es_ES'), `${path} missing og:locale:alternate es_ES`)
    assert.match(html, /US\$4\.99/, `${path} missing exact $4.99 price truth`)
    assert.doesNotMatch(html, /\$\s*12(?:\.00)?\b/, `${path} must never show $12`)
  }

  const ptPaths = ['/pt/', ...WAVE1B_SUBPAGES.filter(p => p.locale === 'pt-BR').map(p => p.path)]
  for (const path of ptPaths) {
    const res = await load(path)
    assert.equal(res.status, 200, path)
    const html = await res.text()
    const visibleText = html.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<[^>]+>/g, ' ')
    assert.deepEqual(visibleText.match(BANNED_PT_WORDS_RE) || [], [], `Found banned PT term on ${path}`)
    assert.doesNotMatch(html, /A sala, os jogos e a p[aá]gina de pagamento est[aã]o em ingl[eê]s/i, `Discouraging warning leaked on ${path}`)
    assert.match(html, /<html lang="pt-BR"/, path)
    assert.deepEqual(extractMeta(html, 'og:locale'), ['pt_BR'], path)
    assert.match(html, /US\$\s*4,99/, `${path} missing exact US$ 4,99 price truth`)
    assert.doesNotMatch(html, /\$\s*12(?:\.00)?\b/, `${path} must never show $12`)
  }
})

test('all 3 Wave-1B clusters obey seo-hreflang Rules #1-#7 including exact no-trailing-slash EN canonical on /collections/one-phone-pass-and-play', async () => {
  const homeRes = await load('/')
  assert.equal(homeRes.status, 200)
  const homeHtml = await homeRes.text()
  assert.deepEqual(extractMeta(homeHtml, 'og:locale'), ['en_US'])
  const homeAlts = extractHreflangs(homeHtml)
  assert.ok(homeAlts.some(([code, href]) => code === 'pt-BR' && href === `${origin}/pt/`))
  assert.ok(homeAlts.some(([code, href]) => code === 'pt' && href === `${origin}/pt/`))

  for (const cluster of WAVE1B_CLUSTERS) {
    const expectedAlternates = clusterAlternateEntries(cluster).map(({ hreflang, path }) => [hreflang, origin + path])
    for (const [role, path] of [['en', cluster.enPath], ['es', cluster.esPath], ['pt-BR', cluster.ptPath]]) {
      const res = await load(path)
      assert.equal(res.status, 200, path)
      const html = await res.text()
      assert.deepEqual(extractCanonicals(html), [origin + path], `Self-canonical mismatch on ${path}`)
      assert.deepEqual(extractHreflangs(html), expectedAlternates, `Reciprocal hreflang mismatch on ${path}`)
      if (role === 'en') {
        assert.deepEqual(extractMeta(html, 'og:locale'), ['en_US'], path)
        const ogAlts = extractMeta(html, 'og:locale:alternate')
        assert.ok(ogAlts.includes('es_419') && ogAlts.includes('pt_BR'), `EN ${path} missing og:locale:alternate`)
      }
    }
  }

  // Explicitly guard the critical no-trailing-slash EN canonical contract
  const onePhoneEs = await (await load('/es/juegos-con-un-solo-celular/')).text()
  assert.ok(onePhoneEs.includes(`hreflang="en" href="${origin}/collections/one-phone-pass-and-play"`))
  assert.ok(onePhoneEs.includes(`hreflang="x-default" href="${origin}/collections/one-phone-pass-and-play"`))
  assert.doesNotMatch(onePhoneEs, /\/collections\/one-phone-pass-and-play\//)
})

test('Wave-1B subpages enforce 308 no-slash redirects, deliberate POST room launch, HEAD/405 guards, and immutable static assets', async () => {
  for (const path of WAVE1B_SUBPAGE_PATHS) {
    const noSlash = path.slice(0, -1)
    const redir = await load(noSlash + '?utm_source=ig')
    assert.equal(redir.status, 308, `Expected 308 on ${noSlash}`)
    assert.equal(redir.headers.get('location'), `${origin}${path}?utm_source=ig`)

    const noSlashPost = await load(noSlash, { method: 'POST' })
    assert.equal(noSlashPost.status, 405, `POST ${noSlash}`)
    assert.equal(noSlashPost.headers.get('allow'), 'GET, HEAD', `Allow header on POST ${noSlash}`)

    const head = await load(path, { method: 'HEAD' })
    assert.equal(head.status, 200, `HEAD ${path}`)
    assert.equal(await head.text(), '')

    const post = await load(path, { method: 'POST' })
    assert.equal(post.status, 303, `POST ${path}`)
    assert.equal(post.headers.get('cache-control'), 'no-store')
    const loc = post.headers.get('location') || ''
    assert.match(loc, /^\/\?host=[A-HJ-NP-Z2-9]{4}$/, `Invalid host redirect on ${path}: ${loc}`)
    assert.ok(validateRoomRoute(loc.slice(-4)))

    const put = await load(path, { method: 'PUT' })
    assert.equal(put.status, 405, `PUT ${path}`)
    assert.equal(put.headers.get('allow'), 'GET, HEAD, POST', `Allow header on PUT ${path}`)

    const extra = await load(path + 'extra')
    assert.equal(extra.status, 404, `Expected 404 on ${path}extra`)
  }

  for (const asset of ['/css/wave1b-i18n.css?v=1', '/js/localized-ai-pack.js?v=1']) {
    const res = await load(asset)
    assert.equal(res.status, 200, asset)
    assert.match(res.headers.get('cache-control') || '', /immutable/, asset)
  }

  // Verify client JS never fires cold-load POSTs
  const widgetJs = readFileSync(new URL('../public/js/localized-ai-pack.js', import.meta.url), 'utf8')
  assert.match(widgetJs, /form\.addEventListener\('submit'/)
  assert.doesNotMatch(widgetJs, /DOMContentLoaded[\s\S]*fetch\(['"]\/api\/ai-party-pack/)

  // Regression guard (HLO-1575): prevent UA light/dark ButtonFace on <button class="w1b-btn-ghost">
  // and prevent mid-word breaks inside narrow mobile comparison tables.
  const wave1bCss = readFileSync(new URL('../public/css/wave1b-i18n.css', import.meta.url), 'utf8')
  const rootBlock = wave1bCss.match(/:root\s*\{[\s\S]*?\}/)?.[0] || ''
  assert.match(rootBlock, /color-scheme:\s*dark\s*;/, ':root must declare color-scheme: dark')
  const ghostBlock = wave1bCss.match(/\.w1b-btn-ghost\s*\{[\s\S]*?\}/)?.[0] || ''
  assert.match(ghostBlock, /appearance:\s*none\s*;/, '.w1b-btn-ghost must set appearance: none')
  assert.match(ghostBlock, /background:\s*transparent\s*;/, '.w1b-btn-ghost must set explicit background: transparent')
  assert.match(ghostBlock, /cursor:\s*pointer\s*;/, '.w1b-btn-ghost must set cursor: pointer')
  const tableBlock = wave1bCss.match(/\.w1b-table\s*\{[\s\S]*?\}/)?.[0] || ''
  assert.match(tableBlock, /overflow-wrap:\s*break-word\s*;/, '.w1b-table must avoid overflow-wrap: anywhere mid-word splits')
  assert.match(tableBlock, /min-width:\s*\d+px\s*;/, '.w1b-table must declare a min-width inside .w1b-table-wrap')
})

test('POST /api/ai-party-pack supports locale es & pt-BR with native deterministic fallback, preserved English JSON keys, and leakage/safety guards', async () => {
  assert.equal(normalizePartyLocale(undefined), 'en')
  assert.equal(normalizePartyLocale('es-MX'), 'es')
  assert.equal(normalizePartyLocale('es_419'), 'es')
  assert.equal(normalizePartyLocale('pt'), 'pt-BR')
  assert.equal(normalizePartyLocale('pt_BR'), 'pt-BR')

  // Invalid non-string locale -> 400
  const badLocale = await postAiPack({
    occasion: 'Fiesta de amigos',
    groupVibe: 'Amigos',
    insideJokes: ['el asado'],
    playerCount: 8,
    tone: 'playful',
    locale: 123,
  })
  assert.equal(badLocale.status, 400)
  assert.equal((await badLocale.json()).code, 'INVALID_LOCALE')

  // Deterministic ES pack (no LLM keys)
  const esRes = await postAiPack({
    occasion: 'Cumpleaños 30 de Camila',
    groupVibe: 'Amigos de la universidad',
    insideJokes: ['la lasaña quemada', 'llegar tarde con café helado'],
    playerCount: 10,
    tone: 'playful',
    locale: 'es-MX',
  })
  assert.equal(esRes.status, 200)
  const esData = await esRes.json()
  assert.equal(esData.ok, true)
  assert.equal(esData.mode, 'deterministic')
  assert.equal(esData.locale, 'es')
  assert.equal(esData.inputEcho.locale, 'es')
  assert.equal(esData.pack.rounds.trivia.length, 5)
  assert.equal(esData.pack.rounds.splitDilemma.length, 5)
  assert.equal(esData.pack.rounds.hotTakeCourt.length, 5)
  assert.equal(hasEnglishLeakage(esData.pack, 'es'), false)
  const esText = JSON.stringify(esData.pack) + JSON.stringify(esData.liveRoomCards)
  assert.ok(esText.includes('Cumpleaños 30 de Camila'))
  assert.ok(esText.includes('la lasaña quemada'))
  assert.deepEqual(esText.match(VOSOTROS_SCAN_RE) || [], [], 'Deterministic ES pack must have zero vosotros')

  // Deterministic PT-BR pack (no LLM keys)
  const ptRes = await postAiPack({
    occasion: 'Churrasco de sábado com a turma',
    groupVibe: 'Amigos da faculdade',
    insideJokes: ['o pão de alho disputado', 'trocar a música no refrão'],
    playerCount: 12,
    tone: 'roast-pg',
    locale: 'pt-BR',
  })
  assert.equal(ptRes.status, 200)
  const ptData = await ptRes.json()
  assert.equal(ptData.ok, true)
  assert.equal(ptData.mode, 'deterministic')
  assert.equal(ptData.locale, 'pt-BR')
  assert.equal(ptData.inputEcho.locale, 'pt-BR')
  assert.equal(ptData.pack.rounds.trivia.length, 5)
  assert.equal(ptData.pack.rounds.splitDilemma.length, 5)
  assert.equal(ptData.pack.rounds.hotTakeCourt.length, 5)
  assert.equal(hasEnglishLeakage(ptData.pack, 'pt-BR'), false)
  const ptText = JSON.stringify(ptData.pack) + JSON.stringify(ptData.liveRoomCards)
  assert.ok(ptText.includes('Churrasco de sábado com a turma'))
  assert.ok(ptText.includes('o pão de alho disputado'))
  assert.deepEqual(ptText.match(BANNED_PT_WORDS_RE) || [], [], 'Deterministic PT-BR pack must have zero European PT')

  // ES/PT profanity blocked
  for (const bad of [
    { occasion: 'Fiesta de mierda', groupVibe: 'Amigos', insideJokes: [], playerCount: 6, tone: 'playful', locale: 'es' },
    { occasion: 'Festa do caralho', groupVibe: 'Turma', insideJokes: [], playerCount: 6, tone: 'playful', locale: 'pt-BR' },
  ]) {
    const res = await postAiPack(bad)
    assert.equal(res.status, 400)
    assert.equal((await res.json()).code, 'UNSAFE_CONTENT')
  }

  // LLM returning English text when ES requested -> rejected by hasEnglishLeakage, falls back to native ES pack!
  const englishLeakPack = generateDeterministicPartyPack({
    occasion: 'Cumpleaños 30 de Camila',
    groupVibe: 'Amigos',
    insideJokes: ['la lasaña quemada'],
    playerCount: 8,
    tone: 'playful',
    locale: 'en',
  })
  assert.equal(validatePartyPack(englishLeakPack, 'es'), null)
  assert.equal(validatePartyPack(englishLeakPack, 'pt-BR'), null)

  // LLM returning vosotros when ES requested -> rejected!
  const vosotrosPack = generateDeterministicPartyPack({
    occasion: 'Cumpleaños 30 de Camila',
    groupVibe: 'Amigos',
    insideJokes: ['la lasaña quemada'],
    playerCount: 8,
    tone: 'playful',
    locale: 'es',
  })
  vosotrosPack.barnabyToast = 'Conectad todos el teléfono ahora mismo y probad esta ronda.'
  assert.equal(validatePartyPack(vosotrosPack, 'es'), null)

  // Mock LLM with valid native ES pack succeeds AND uses static KV-Cache system prompt across tones
  const capturedSystems = []
  const validEsPack = generateDeterministicPartyPack({
    occasion: 'Viernes en Zoom',
    groupVibe: 'Equipo remoto',
    insideJokes: ['hablar en mudo'],
    playerCount: 8,
    tone: 'cozy-pg',
    locale: 'es',
  })
  const mockEnv = { AI_API_KEY: 'mock-key', AI_BASE_URL: 'https://llm.invalid/v1' }
  const mockFetch = async (_url, init) => {
    const body = JSON.parse(init.body)
    capturedSystems.push(body.messages[0].content)
    return Response.json({ choices: [{ message: { content: JSON.stringify(validEsPack) } }] })
  }
  const aiEs1 = await postAiPack({ occasion: 'Viernes en Zoom', groupVibe: 'Equipo remoto', insideJokes: ['hablar en mudo'], playerCount: 8, tone: 'cozy-pg', locale: 'es' }, mockEnv, mockFetch)
  const aiEs2 = await postAiPack({ occasion: 'Viernes en Zoom', groupVibe: 'Equipo remoto', insideJokes: ['hablar en mudo'], playerCount: 8, tone: 'roast-pg', locale: 'es' }, mockEnv, mockFetch)
  assert.equal((await aiEs1.json()).mode, 'ai')
  assert.equal((await aiEs2.json()).mode, 'ai')
  assert.equal(capturedSystems[0], capturedSystems[1], 'ES system prompt must remain static across tones for KV-Cache')
})
