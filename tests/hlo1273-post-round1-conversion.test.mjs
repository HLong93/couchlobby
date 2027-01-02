// node --experimental-strip-types --test tests/hlo1273-post-round1-conversion.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { runInNewContext } from 'node:vm'
import worker from '../worker/index.ts'
import { GAMES_REGISTRY } from '../src/data/games-registry.ts'
import { prices } from '../billing/catalog.mjs'
import { load, origin } from '../scripts/local-worker.mjs'

const indexHtml = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8')
const lobbyJs = readFileSync(new URL('../public/js/lobby.js', import.meta.url), 'utf8')
const aiPackJs = readFileSync(new URL('../public/js/ai-party-pack.js', import.meta.url), 'utf8')
const funnelJs = readFileSync(new URL('../public/js/weekend-funnel.js', import.meta.url), 'utf8')
const migration = readFileSync(new URL('../migrations/0002_weekend_funnel_daily.sql', import.meta.url), 'utf8')
const gamesBySlug = new Map(GAMES_REGISTRY.map(g => [g.slug, g]))

function createMockNode(tag = 'div') {
  const listeners = new Map()
  const attrs = new Map()
  const classes = new Set()
  const node = {
    tagName: tag.toUpperCase(),
    id: '',
    innerHTML: '',
    textContent: '',
    value: '',
    hidden: false,
    parentNode: null,
    children: [],
    style: {},
    dataset: {},
    classList: {
      add: (...cs) => cs.forEach(c => classes.add(c)),
      remove: (...cs) => cs.forEach(c => classes.delete(c)),
      toggle: (c, force) => {
        const next = typeof force === 'boolean' ? force : !classes.has(c)
        if (next) classes.add(c)
        else classes.delete(c)
        return next
      },
      contains: c => classes.has(c),
    },
    setAttribute(k, v) { attrs.set(k, String(v)) },
    getAttribute(k) { return attrs.get(k) ?? null },
    hasAttribute(k) { return attrs.has(k) },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, [])
      listeners.get(type).push(fn)
    },
    dispatch(type, event = {}) {
      for (const fn of listeners.get(type) || []) fn(event)
    },
    appendChild(child) {
      child.parentNode = node
      node.children.push(child)
      return child
    },
    insertAdjacentElement(_pos, child) {
      child.parentNode = node.parentNode
      if (node.parentNode && Array.isArray(node.parentNode.children)) node.parentNode.children.push(child)
      return child
    },
    contains: target => target === node || node.children.includes(target),
    querySelector(sel) {
      if (sel === '.cl-r1-upgrade-card') return node.children.find(c => c.id === 'clPostRound1UpgradeCard') || null
      return null
    },
    querySelectorAll() { return [] },
    closest() { return null },
    remove() { node.parentNode = null },
  }
  return node
}

function bootLobby({ role = 'host', connected = true, weekendActive = false, search = '', pathname = '/' } = {}) {
  const funnelCalls = []
  const passModalCalls = []
  const sessionMap = new Map()
  const lobbyBody = createMockNode('div')
  const nodes = {
    'cl-data': { textContent: JSON.stringify({ games: GAMES_REGISTRY }) },
    lobbyBody,
    lobbyView: createMockNode('main'),
    btnRandom: createMockNode('button'),
    'cl-v9-lobby-css': createMockNode('style'),
    clSrAnnouncer: createMockNode('div'),
  }
  const win = {
    matchMedia: () => ({ matches: true }),
    addEventListener() {},
    scrollTo() {},
    CL_LIVE: {
      getStatus: () => ({ connected, role, roomCode: 'K7NP', weekendActive, players: [], audience: [] }),
      hasWeekendPass: () => weekendActive,
      isHost: () => role === 'host',
      on() {},
    },
    CL_V10: {
      weekendActive: () => weekendActive,
      openHostPassModal: () => { passModalCalls.push(true) },
    },
    CL_WEEKEND_FUNNEL: {
      track: (event, surface) => funnelCalls.push({ event, surface }),
      trackClick: (_ev, surface, cta_kind) => funnelCalls.push({ event: 'paywall_cta_click', surface, cta_kind }),
    },
    sessionStorage: {
      getItem: k => sessionMap.get(k) ?? null,
      setItem: (k, v) => sessionMap.set(k, String(v)),
      removeItem: k => sessionMap.delete(k),
    },
  }
  win.window = win
  runInNewContext(lobbyJs, {
    window: win,
    document: {
      documentElement: { dataset: {} },
      body: { classList: { toggle() {}, remove() {}, add() {} }, removeAttribute() {}, prepend() {}, appendChild() {} },
      addEventListener() {},
      getElementById: id => nodes[id] || null,
      querySelector: sel => sel === '.cl-skip-link' ? {} : null,
      createElement: tag => createMockNode(tag),
    },
    location: { pathname, search, protocol: 'https:', hash: '' },
    CSS: {},
    URLSearchParams,
    setInterval() {},
    clearInterval() {},
    setTimeout() {},
    clearTimeout() {},
  })
  return { bridge: win.CL_HOST_BRIDGE, funnelCalls, passModalCalls }
}

test('Touchpoint 1: post-Round-1 host card strictly enforces host-only, no-pass, podium-only, 1x/session gates', () => {
  const witDuel = gamesBySlug.get('wit-duel')
  const dailyFive = gamesBySlug.get('daily-five')

  // Eligible host without Weekend Pass at Round 1 Podium
  const host = bootLobby({ role: 'host', connected: true, weekendActive: false })
  assert.equal(host.bridge.resolvePostRound1Eligibility(witDuel, { isPodium: true, isMidGame: false }).eligible, true)
  const container = createMockNode('div')
  const card = host.bridge.mountPostRound1HostUpgradeCard({ container, game: witDuel, isPodium: true, isMidGame: false })
  assert.ok(card, 'Host without pass must see card at Round 1 podium')
  assert.match(card.innerHTML, /Round 1 landed — make Round 2 about YOUR crew\./)
  assert.match(card.innerHTML, /1\. Push Custom \/ AI Jokes to Phones/)
  assert.match(card.innerHTML, /2\. Host Control Deck/)
  assert.match(card.innerHTML, /3\. 17–32 Crowd &amp; PG Lock/)
  assert.match(card.innerHTML, /Unlock Weekend Host Pass — \$4\.99 once \(72h\)/)
  assert.match(card.innerHTML, /Next free game \(up to 16 players\)/)
  assert.match(card.innerHTML, /\$4\.99 USD before tax for 72 hours\. Only the host pays\. No subscription or auto-renewal\./)
  assert.match(card.innerHTML, /non-PII inside jokes/i)
  assert.deepEqual(host.funnelCalls, [{ event: 'post_round1_host_card_impression', surface: 'post_round1' }])

  // Max 1x per session
  const secondContainer = createMockNode('div')
  const second = host.bridge.mountPostRound1HostUpgradeCard({ container: secondContainer, game: witDuel, isPodium: true, isMidGame: false })
  assert.equal(second, null, 'Card must appear at most once per session')

  // Strictly 0 for mid-game, non-podium, daily solo puzzle, owned pass, guest, audience, TV
  host.bridge.resetPostRound1UpgradeSession()
  assert.equal(host.bridge.resolvePostRound1Eligibility(witDuel, { isPodium: true, isMidGame: true }).eligible, false)
  assert.equal(host.bridge.resolvePostRound1Eligibility(witDuel, { isPodium: false, isMidGame: false }).eligible, false)
  assert.equal(host.bridge.resolvePostRound1Eligibility(dailyFive, { isPodium: true, isMidGame: false }).eligible, false)

  for (const blocked of [
    { name: 'host with active pass', cfg: { role: 'host', connected: true, weekendActive: true } },
    { name: 'guest player', cfg: { role: 'player', connected: true, weekendActive: false } },
    { name: 'guest deep link before WS', cfg: { role: 'player', connected: false, search: '?join=K7NP' } },
    { name: 'guest /join path before WS', cfg: { role: 'player', connected: false, pathname: '/join/K7NP' } },
    { name: 'audience', cfg: { role: 'audience', connected: true, weekendActive: false } },
    { name: 'audience query param', cfg: { role: 'audience', connected: false, search: '?join=K7NP&role=audience' } },
    { name: 'tv display', cfg: { role: 'tv', connected: true, weekendActive: false } },
    { name: 'tv query param', cfg: { role: 'tv', connected: false, search: '?tv=K7NP' } },
  ]) {
    const b = bootLobby(blocked.cfg)
    const c = createMockNode('div')
    const res = b.bridge.mountPostRound1HostUpgradeCard({ container: c, game: witDuel, isPodium: true, isMidGame: false })
    assert.equal(res, null, `Must never render for ${blocked.name}`)
    assert.equal(b.funnelCalls.length, 0, `Must never emit funnel events for ${blocked.name}`)
  }
})

test('Touchpoint 2: AI Party Pack push bridge enforces games-registry.ts bounds across all 5 boundary cases with 0 wrong picks', () => {
  const sandbox = {
    document: { readyState: 'complete', getElementById: () => null, querySelector: () => null },
    CL_BOOT_DATA: { games: GAMES_REGISTRY },
  }
  sandbox.window = sandbox
  runInNewContext(aiPackJs, sandbox)
  const api = sandbox.CL_AI_PARTY_PACK

  // Verify local mirror stays 100% synced with games-registry.ts
  for (const item of api.REGISTRY_LIVE_GAMES) {
    const reg = gamesBySlug.get(item.slug)
    assert.ok(reg, `Missing ${item.slug} in games-registry.ts`)
    assert.equal(item.minPlayers, reg.minPlayers, `${item.slug} minPlayers mismatch`)
    assert.equal(item.maxPlayers, reg.maxPlayers, `${item.slug} maxPlayers mismatch`)
  }

  // Case 1: 16 players -> free_room tier (<= 16 emphasizes custom 15 cards + Host Control Deck, no 17-32 capacity line)
  const c16 = api.evaluatePushCapacity(16, 'hot-take-court', GAMES_REGISTRY)
  assert.equal(c16.tier, 'free_room')
  assert.equal(c16.includesCrowdAddon, false)
  assert.equal(c16.selectedGameFits, true)
  assert.match(c16.promptCopy, /15 custom cards.*Host Control Deck/i)
  assert.doesNotMatch(c16.promptCopy, /Includes 17–32 player live room capacity/)
  for (const g of c16.recommendedGames) {
    const reg = gamesBySlug.get(g.slug)
    assert.ok(reg.minPlayers <= 16 && 16 <= reg.maxPlayers, `Wrong recommendation ${g.slug} for 16`)
  }

  // Case 2: 17 players -> weekend_crowd tier with explicit 17-32 addon, strictly excludes <=16 games
  const c17 = api.evaluatePushCapacity(17, 'split-dilemma', GAMES_REGISTRY)
  assert.equal(c17.tier, 'weekend_crowd')
  assert.equal(c17.includesCrowdAddon, true)
  assert.equal(c17.selectedGameFits, true)
  assert.match(c17.promptCopy, /Includes 17–32 player live room capacity \(on supported games\)\./)
  assert.ok(c17.recommendedGames.length > 0)
  for (const g of c17.recommendedGames) {
    const reg = gamesBySlug.get(g.slug)
    assert.ok(reg.minPlayers <= 17 && 17 <= reg.maxPlayers, `Wrong recommendation ${g.slug} for 17`)
  }

  // Case 3: 32 players -> weekend_crowd tier, excludes split-dilemma (20) & relay-trivia (20), only >=32 games
  const c32 = api.evaluatePushCapacity(32, 'flash-buzzer', GAMES_REGISTRY)
  assert.equal(c32.tier, 'weekend_crowd')
  assert.equal(c32.includesCrowdAddon, true)
  assert.equal(c32.selectedGameFits, true)
  assert.ok(c32.recommendedGames.length > 0)
  for (const g of c32.recommendedGames) {
    const reg = gamesBySlug.get(g.slug)
    assert.ok(reg.minPlayers <= 32 && 32 <= reg.maxPlayers, `Wrong recommendation ${g.slug} for 32`)
    assert.ok(g.effectiveRoomMax <= 32)
  }

  // Case 4: 33 players -> split_rooms tier, 0 single-room recommendations, never sells Weekend Pass for 33 in 1 room
  const c33 = api.evaluatePushCapacity(33, 'flash-buzzer', GAMES_REGISTRY)
  assert.equal(c33.tier, 'split_rooms')
  assert.equal(c33.recommendWeekendPass, false)
  assert.equal(c33.selectedGameFits, false)
  assert.equal(c33.recommendedGames.length, 0)
  assert.match(c33.promptCopy, /Split into 2\+ free rooms/i)

  // Case 5: Selected game maxPlayers < 32 exceeded (split-dilemma max 20 at 24, hot-take-court max 16 at 18, wit-duel max 12 at 14)
  for (const [count, slug, expectedMax] of [[24, 'split-dilemma', 20], [18, 'hot-take-court', 16], [14, 'wit-duel', 12]]) {
    const res = api.evaluatePushCapacity(count, slug, GAMES_REGISTRY)
    assert.equal(res.selectedGameFits, false, `${slug} must not fit ${count}`)
    assert.match(res.capWarning, new RegExp(`up to ${expectedMax} active players`))
    for (const g of res.recommendedGames) {
      const reg = gamesBySlug.get(g.slug)
      assert.ok(reg.minPlayers <= count && count <= reg.maxPlayers, `Wrong recommendation ${g.slug} for ${count}`)
    }
  }
})

test('Touchpoint 3: /pricing, /host-pass, /vs-jackbox/, and /vs-gartic-phone/ upgrades meet PRD & redlines', async () => {
  assert.equal(prices.weekend, 499, 'billing/catalog.mjs price redline must stay 499')
  assert.match(indexHtml, /\/css\/post-round1-upgrade\.css\?v=1/)
  assert.equal((await load('/css/post-round1-upgrade.css?v=1')).status, 200)

  for (const path of ['/pricing', '/host-pass']) {
    const html = await (await load(path)).text()
    assert.match(html, /Free Forever/)
    assert.match(html, /100 games · 8 daily puzzles · up to 16 active players/)
    assert.match(html, /Weekend Host Pass · 4 Host Superpowers/)
    assert.match(html, /Push Custom &amp; AI Jokes to Phones/)
    assert.match(html, /Host Control Deck/)
    assert.match(html, /17–32 Crowd Capacity/)
    assert.match(html, /Ad-Free TV Stage &amp; Gazette Crest/)
    assert.match(html, /CouchLobby vs\. Jackbox vs\. Skribbl\.io vs\. Gartic Phone/)
    assert.match(html, /href="\/#clAiPartyPackStudio"/)
    assert.match(html, /data-pricing-free-cta="1"/)
    assert.match(html, /nominative fair use/i)
  }

  for (const path of ['/vs-jackbox/', '/vs-gartic-phone/']) {
    const html = await (await load(path)).text()
    assert.match(html, /class="sk-cross-strip"/)
    assert.match(html, /Skribbl\.io/)
    assert.match(html, /href="\/vs-skribbl\/"/)
    assert.match(html, /href="\/#clAiPartyPackStudio"/)
    assert.match(html, /Build Custom AI Pack/)
    assert.match(html, /nominative fair use/i)
    assert.match(html, /not affiliated with/i)
  }
})

test('Data Contract: /_funnel accepts Wave 3 aggregated enums and rejects room codes or player text', async t => {
  const db = new DatabaseSync(':memory:')
  t.after(() => db.close())
  db.exec(migration)
  const env = {
    ENVIRONMENT: 'production',
    DB: { prepare: sql => ({ bind: (...args) => ({ run: () => db.prepare(sql).run(...args) }) }) },
  }
  const post = hit => worker.fetch(new Request(origin + '/_funnel', {
    method: 'POST',
    headers: { origin, 'x-shipsite-analytics-consent': '1', 'content-type': 'application/json' },
    body: JSON.stringify(hit),
  }), env)

  const validHits = [
    { v: 1, event: 'post_round1_host_card_impression', surface: 'post_round1' },
    { v: 1, event: 'joke_live_preview_typed', surface: 'post_round1' },
    { v: 1, event: 'paywall_cta_click', surface: 'post_round1', cta_kind: 'buy_cta_click' },
    { v: 1, event: 'paywall_cta_click', surface: 'post_round1', cta_kind: 'free_continue' },
    { v: 1, event: 'ai_pack_push_prompt_impression', surface: 'ai_pack' },
    { v: 1, event: 'paywall_cta_click', surface: 'ai_pack', cta_kind: 'buy_cta_click' },
    { v: 1, event: 'paywall_cta_click', surface: 'pricing', cta_kind: 'free_continue' },
  ]
  for (const hit of validHits) {
    assert.equal((await post(hit)).status, 204, JSON.stringify(hit))
  }

  // Reject any attempt to include player text, jokes, or room codes
  for (const bad of [
    { v: 1, event: 'joke_live_preview_typed', surface: 'post_round1', joke: 'burned lasagna' },
    { v: 1, event: 'post_round1_host_card_impression', surface: 'post_round1', roomCode: 'K7NP' },
    { v: 1, event: 'ai_pack_push_prompt_impression', surface: 'post_round1' },
    { v: 1, event: 'joke_live_preview_typed', surface: 'ai_pack' },
  ]) {
    assert.equal((await post(bad)).status, 400, JSON.stringify(bad))
  }

  // Client weekend-funnel.js suppresses custom events on private room URLs
  for (const path of ['/room/K7NP', '/join/K7NP', '/?join=K7NP&name=Maya']) {
    const sent = []
    const win = {
      navigator: {},
      location: new URL(path, origin),
      localStorage: { getItem: () => 'yes' },
      document: { visibilityState: 'visible', addEventListener() {}, querySelector: () => null },
      addEventListener() {},
      fetch: async (_url, opts) => sent.push(opts.body),
    }
    win.window = win
    runInNewContext(funnelJs, win)
    win.CL_WEEKEND_FUNNEL.track('post_round1_host_card_impression', 'post_round1')
    win.CL_WEEKEND_FUNNEL.track('joke_live_preview_typed', 'post_round1')
    win.CL_WEEKEND_FUNNEL.trackClick({ isTrusted: true }, 'post_round1', 'buy_cta_click')
    assert.deepEqual(sent, [], `Must suppress custom funnel hits on ${path}`)
  }
})
