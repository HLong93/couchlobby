// node --experimental-strip-types --test tests/host-control-deck.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import worker from '../worker/index.ts'
import { PartyRoomDO } from '../worker/room-relay.ts'
import { GAMES_REGISTRY } from '../src/data/games-registry.ts'
import { load, origin } from '../scripts/local-worker.mjs'

const socialRoundsSrc = readFileSync(new URL('../public/js/ui-engines-social-rounds.js', import.meta.url), 'utf8')
const hostDeckJs = readFileSync(new URL('../public/js/host-control-deck.js', import.meta.url), 'utf8')
const indexHtml = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8')

class MockStorage {
  constructor() { this.map = new Map() }
  async get(k) { return this.map.has(k) ? structuredClone(this.map.get(k)) : undefined }
  async put(k, v) { this.map.set(k, structuredClone(v)) }
  async deleteAll() { this.map.clear() }
  async setAlarm() {}
}

class MockSocket {
  constructor(attachment) {
    this.attachment = structuredClone(attachment)
    this.sent = []
    this.closed = false
  }
  send(raw) { this.sent.push(JSON.parse(raw)) }
  close() { this.closed = true }
  serializeAttachment(v) { this.attachment = structuredClone(v) }
  deserializeAttachment() { return structuredClone(this.attachment) }
  last(type) {
    for (let i = this.sent.length - 1; i >= 0; i--) {
      if (this.sent[i].type === type) return this.sent[i]
    }
    return null
  }
}

function createRoomDO() {
  const sockets = []
  const ctx = {
    storage: new MockStorage(),
    acceptWebSocket(ws) { sockets.push(ws) },
    getWebSockets() { return sockets.filter(s => !s.closed) },
  }
  const doInstance = new PartyRoomDO(ctx)
  async function connect(att) {
    const ws = new MockSocket(att)
    sockets.push(ws)
    await doInstance.webSocketMessage(ws, JSON.stringify({
      type: 'join',
      roomCode: 'ABCD',
      name: att.name,
      role: att.role,
    }))
    ws.sent.length = 0
    return ws
  }
  async function send(ws, msg) {
    await doInstance.webSocketMessage(ws, JSON.stringify(msg))
  }
  return { doInstance, ctx, sockets, connect, send }
}

const SAMPLE_DECK = {
  deckName: 'Friday Zoom Legends',
  witPrompts: ['Best excuse for talking on mute for 4 minutes'],
  dilemmas: [{ a: 'Always early to calls', b: 'Always share the right tab', prompt: 'Pick your remote superpower' }],
  hotTakes: ['4:58pm quick questions should be illegal'],
  mostLikely: ['Most likely to sip coffee mid-pitch'],
  wordPairs: [{ category: 'Office', majority: 'Standup', decoy: 'Retro', majClues: ['Daily sync'], decClues: ['End of sprint'] }],
  drawWords: ['Coffee Mug', 'Mute Icon'],
  categories: ['Things heard on Friday Zoom'],
}

test('PartyRoomDO rejects unpaid, expired, and non-host spoofed requests for paid host controls', async () => {
  // 1. Free host (weekendUntil = 0)
  const freeRoom = createRoomDO()
  const freeHost = await freeRoom.connect({ playerId: 'h1', name: 'Host', isHost: true, role: 'host', weekendUntil: 0 })
  const guest = await freeRoom.connect({ playerId: 'p1', name: 'Guest', isHost: false, role: 'player', weekendUntil: Date.now() + 3600_000 })

  // Even though guest has a valid weekendUntil on their own socket, guest is NOT host
  await freeRoom.send(guest, { type: 'inject_custom_deck', deck: SAMPLE_DECK, weekendUntil: Date.now() + 99999999 })
  assert.equal(guest.last('error')?.code, 'host_only')
  await freeRoom.send(guest, { type: 'host_queue_advance', action: 'set', acts: ['word-mole'] })
  assert.equal(guest.last('error')?.code, 'host_only')
  await freeRoom.send(guest, { type: 'host_control', action: 'pg_lock', enabled: true })
  assert.equal(guest.last('error')?.code, 'host_only')

  // Unpaid host tries spoofing weekendUntil in message body -> MUST be rejected server-side
  await freeRoom.send(freeHost, { type: 'inject_custom_deck', deck: SAMPLE_DECK, weekendUntil: Date.now() + 99999999 })
  assert.equal(freeHost.last('error')?.code, 'weekend_pass_required')
  await freeRoom.send(freeHost, { type: 'host_queue_advance', action: 'set', acts: ['word-mole', 'wit-duel', 'split-dilemma'] })
  assert.equal(freeHost.last('error')?.code, 'weekend_pass_required')
  await freeRoom.send(freeHost, { type: 'host_control', action: 'shuffle_teams', teamCount: 2 })
  assert.equal(freeHost.last('error')?.code, 'weekend_pass_required')

  // Free host MUST still have Eyes-Up Bell (zero free-tier regression)
  freeHost.sent.length = 0
  guest.sent.length = 0
  await freeRoom.send(freeHost, { type: 'eyes_up', headlineEn: 'Look up!' })
  assert.equal(guest.last('eyes_up')?.headlineEn, 'Look up!')

  // 2. Expired pass host (weekendUntil in the past)
  const expRoom = createRoomDO()
  const expHost = await expRoom.connect({ playerId: 'h2', name: 'ExpiredHost', isHost: true, role: 'host', weekendUntil: Date.now() - 5000 })
  await expRoom.send(expHost, { type: 'inject_custom_deck', deck: SAMPLE_DECK })
  assert.equal(expHost.last('error')?.code, 'weekend_pass_required')
  await expRoom.send(expHost, { type: 'host_queue_advance', action: 'set', acts: ['word-mole'] })
  assert.equal(expHost.last('error')?.code, 'weekend_pass_required')
  await expRoom.send(expHost, { type: 'host_control', action: 'timer_boost', deltaSec: 30 })
  assert.equal(expHost.last('error')?.code, 'weekend_pass_required')
})

test('worker/index.ts strips client-spoofed weekendUntil query param before reaching PartyRoomDO', async () => {
  let capturedUrl = ''
  const fakeEnv = {
    PARTY_ROOM: {
      idFromName: () => 'id-1',
      get: () => ({
        fetch: async (req) => {
          capturedUrl = req.url
          return new Response('upgraded', { status: 200 })
        },
      }),
    },
  }
  const res = await worker.fetch(
    new Request(`${origin}/api/room/ABCD/ws?role=host&weekendUntil=9999999999999`, {
      headers: { Upgrade: 'websocket', Origin: origin },
    }),
    fakeEnv
  )
  assert.equal(res.status, 200)
  const parsed = new URL(capturedUrl)
  assert.equal(parsed.searchParams.get('weekendUntil'), null, 'spoofed weekendUntil must be stripped')
})

test('Paid host can inject custom deck (<=16KB PG/PII guarded), run 3-Act queue, shuffle teams, toggle PG lock & stage style', async () => {
  const room = createRoomDO()
  const future = Date.now() + 3600_000
  const host = await room.connect({ playerId: 'h1', name: 'Host', isHost: true, role: 'host', weekendUntil: future })
  const players = [host]
  for (let i = 1; i <= 6; i++) {
    players.push(await room.connect({ playerId: `p${i}`, name: `Player${i}`, isHost: false, role: 'player', weekendUntil: 0 }))
  }

  // Oversized deck > 16KB rejected
  const hugeDeck = { deckName: 'Too Big', witPrompts: Array.from({ length: 200 }, (_, i) => `Card ${i} ` + 'x'.repeat(100)) }
  await room.send(host, { type: 'inject_custom_deck', deck: hugeDeck })
  assert.equal(host.last('error')?.code, 'payload_too_large')

  // Deck containing PII / profanity rejected
  await room.send(host, { type: 'inject_custom_deck', deck: { deckName: 'Bad', witPrompts: ['Call 415-555-0199 now'] } })
  assert.equal(host.last('error')?.code, 'unsafe_deck_content')
  await room.send(host, { type: 'inject_custom_deck', deck: { deckName: 'Bad', witPrompts: ['Total bullshit clue'] } })
  assert.equal(host.last('error')?.code, 'unsafe_deck_content')

  // Valid custom deck with '<->' normalized and synced to all connected sockets
  await room.send(host, { type: 'inject_custom_deck', deck: { ...SAMPLE_DECK, hotTakes: ['Mild <-> Wild'] } })
  const deckSync = players[3].last('custom_deck_sync')
  assert.ok(deckSync?.customDeck)
  assert.equal(deckSync.customDeck.deckName, 'Friday Zoom Legends')
  assert.equal(deckSync.customDeck.hotTakes[0], 'Mild ↔ Wild')

  // 3-Act Night Queue keeps 4-letter room code and switches Act 1 -> Act 2 -> Act 3
  await room.send(host, {
    type: 'host_queue_advance',
    action: 'set',
    acts: ['word-mole', 'wit-duel', 'split-dilemma'],
    launchNow: true,
  })
  assert.equal(players[1].last('sync')?.roomCode, 'ABCD')
  assert.equal(players[1].last('sync')?.gameSlug, 'word-mole')
  assert.equal(players[1].last('host_queue_sync')?.hostQueue.currentIndex, 0)

  await room.send(host, { type: 'host_queue_advance', action: 'next' })
  assert.equal(players[2].last('game_switch')?.gameSlug, 'wit-duel')
  assert.equal(players[2].last('sync')?.roomCode, 'ABCD')
  assert.equal(players[2].last('host_queue_sync')?.hostQueue.currentIndex, 1)

  await room.send(host, { type: 'host_queue_advance', action: 'next' })
  assert.equal(players[4].last('game_switch')?.gameSlug, 'split-dilemma')
  assert.equal(players[4].last('sync')?.roomCode, 'ABCD')

  // 1-Click Team Shuffler balances 7 players into 3 teams with crests
  await room.send(host, { type: 'host_control', action: 'shuffle_teams', teamCount: 3 })
  const teams = players[5].last('host_control')?.teams
  assert.equal(teams?.length, 3)
  assert.equal(teams.reduce((sum, tm) => sum + tm.members.length, 0), 7)
  assert.ok(teams[0].members.length - teams[2].members.length <= 1)

  // Timer boost broadcasts
  await room.send(host, { type: 'host_control', action: 'timer_boost', deltaSec: 30, paused: true })
  const tb = players[1].last('host_control')
  assert.equal(tb?.action, 'timer_boost')
  assert.equal(tb?.deltaSec, 30)
  assert.equal(tb?.paused, true)

  // PG lock scrubs unsafe controller_input forwarded to host
  await room.send(host, { type: 'host_control', action: 'pg_lock', enabled: true })
  host.sent.length = 0
  await room.send(players[1], { type: 'controller_input', gameId: 'wit-duel', action: 'submit_entry', payload: { text: 'What a bullshit excuse' } })
  const ci = host.last('controller_input')
  assert.equal(ci?.payload?.text, 'What a [PG] excuse')

  // Ad-Free TV Stage & Gazette Crest
  await room.send(host, { type: 'host_control', action: 'stage_style', adFreeStage: true, gazetteCrest: '♛' })
  const styleEv = players[2].last('host_control')
  assert.equal(styleEv?.adFreeStage, true)
  assert.equal(styleEv?.gazetteCrest, '♛')

  // Non-paying player claiming host after host leaves MUST NOT inherit paid controls
  await room.send(host, { type: 'leave' })
  await room.send(players[1], { type: 'inject_custom_deck', deck: SAMPLE_DECK })
  assert.equal(players[1].last('error')?.code, 'weekend_pass_required')
})

test('E02 engines consume injected custom decks for hot-take-court, most-likely-deck, split-dilemma & wit-duel', () => {
  const testSlugs = [
    { slug: 'wit-duel', expected: 'CUSTOM_WIT_CARD_1' },
    { slug: 'split-dilemma', expected: 'CUSTOM_DILEMMA_A' },
    { slug: 'hot-take-court', expected: 'CUSTOM_HOT_TAKE_1' },
    { slug: 'most-likely-deck', expected: 'CUSTOM_MOST_LIKELY_1' },
  ]
  for (const { slug, expected } of testSlugs) {
    const game = GAMES_REGISTRY.find(g => g.slug === slug)
    assert.ok(game, `missing game ${slug}`)
    const listeners = {}
    const sandbox = {
      crypto,
      document: { getElementById: () => ({}) },
      setTimeout,
      clearTimeout,
      setInterval,
      clearInterval,
      addEventListener: (ev, fn) => { listeners[ev] = fn },
      removeEventListener: (ev) => { delete listeners[ev] },
    }
    sandbox.window = sandbox
    runInNewContext(socialRoundsSrc, sandbox)
    const area = {
      html: '',
      set innerHTML(v) { this.html = v },
      get innerHTML() { return this.html },
      querySelector: () => null,
      querySelectorAll: () => [],
    }
    const ctx = {
      liveMode: 'local',
      players: ['Host', 'Guest'],
      scores: [0, 0],
      t: en => en,
      esc: String,
      shuffle: a => a.slice(),
      pick: a => a[0],
      decks: {
        witPrompts: ['Default Wit'],
        dilemmas: [{ a: 'Default A', b: 'Default B' }],
        hotTakes: ['Default Hot Take'],
        mostLikely: ['Default Most Likely'],
        _customPriority: {
          witPrompts: ['CUSTOM_WIT_CARD_1', 'CUSTOM_WIT_CARD_2'],
          dilemmas: [{ a: 'CUSTOM_DILEMMA_A', b: 'CUSTOM_DILEMMA_B' }],
          hotTakes: ['CUSTOM_HOT_TAKE_1'],
          mostLikely: ['CUSTOM_MOST_LIKELY_1'],
        },
      },
    }
    const close = sandbox.CL_ENGINES[game.engine](area, game, ctx)
    assert.match(area.innerHTML, new RegExp(expected), `${slug} must render injected card`)
    if (typeof close === 'function') close()
  }
})

test('host-control-deck.js renders ONLY on host screen and Worker serves new assets immutably', async () => {
  assert.match(indexHtml, /\/css\/host-control-deck\.css\?v=1/)
  assert.match(indexHtml, /\/js\/host-control-deck\.js\?v=1/)
  assert.match(indexHtml, /\/js\/v10-live-room\.js\?v=18/)
  assert.match(indexHtml, /ui-engines-social-rounds\.js\?v=4/)

  for (const path of ['/css/host-control-deck.css?v=1', '/js/host-control-deck.js?v=1']) {
    const res = await load(path)
    assert.equal(res.status, 200, path)
    assert.match(res.headers.get('cache-control') || '', /immutable/, path)
  }

  for (const role of ['host', 'player', 'audience', 'tv']) {
    let createdDeck = null
    const doc = {
      readyState: 'complete',
      body: { appendChild(el) { if (el.id === 'clHostControlDeck') createdDeck = el } },
      createElement(tag) {
        return { tag, id: '', className: '', hidden: true, innerHTML: '', addEventListener() {} }
      },
      getElementById: () => null,
      addEventListener() {},
    }
    const win = {
      document: doc,
      CL_LIVE: {
        getStatus: () => ({ connected: true, role, roomCode: 'ABCD', hostControls: {} }),
        hasWeekendPass: () => true,
        getHostQueue: () => null,
        getHostControls: () => ({ pgLock: false, adFreeStage: false, gazetteCrest: '', timerPaused: false, teams: null }),
        getCustomDeck: () => null,
        on() {},
      },
      CL_HOST_BRIDGE: {
        isRoomOrStageVisible: () => true,
        getLiveMode: () => role === 'player' ? 'controller' : role,
        getActiveRoomCode: () => 'ABCD',
        getGames: () => GAMES_REGISTRY.slice(0, 5),
      },
    }
    win.window = win
    win.globalThis = win
    runInNewContext(hostDeckJs, win)
    assert.equal(win.CL_HOST_DECK.isHostAllowed(), role === 'host', `role=${role}`)
    assert.equal(createdDeck.hidden, role !== 'host', `hidden check for role=${role}`)
    if (role !== 'host') assert.equal(createdDeck.innerHTML, '')
    else assert.match(createdDeck.innerHTML, /Host Deck/)
  }
})
