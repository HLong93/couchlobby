// node --experimental-strip-types --test tests/host-quickstart.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { GAMES_REGISTRY } from '../src/data/games-registry.ts'
import { prices } from '../billing/catalog.mjs'
import { load } from '../scripts/local-worker.mjs'

const quickstartSrc = readFileSync(new URL('../public/js/host-quickstart.js', import.meta.url), 'utf8')
const liveRoomSrc = readFileSync(new URL('../public/js/v10-live-room.js', import.meta.url), 'utf8')
const lobbySrc = readFileSync(new URL('../public/js/lobby.js', import.meta.url), 'utf8')
const tabletopSrc = readFileSync(new URL('../public/js/ui-engines-tabletop.js', import.meta.url), 'utf8')
const socialRoundsSrc = readFileSync(new URL('../public/js/ui-engines-social-rounds.js', import.meta.url), 'utf8')
const indexHtml = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8')

function loadQuickstart() {
  const sandbox = {}
  sandbox.window = sandbox
  sandbox.globalThis = sandbox
  runInNewContext(quickstartSrc, sandbox)
  return sandbox.CL_QUICKSTART
}

function loadLiveSyncSet() {
  const sandbox = { location: { protocol: 'https:', origin: 'https://couchlobby.com', pathname: '/', href: 'https://couchlobby.com/' } }
  sandbox.window = sandbox
  sandbox.globalThis = sandbox
  runInNewContext(liveRoomSrc, sandbox)
  return new Set(sandbox.CL_LIVE.LIVE_SYNC_SLUGS)
}

test('2-step picker covers all 9 (size x vibe) combinations with 2-3 verified LIVE SYNC games & clear player bounds', () => {
  const qs = loadQuickstart()
  const liveSet = loadLiveSyncSet()
  // Engines known to lack full remote stage_sync must never appear in Host Room quickstart picks
  const nonSyncedForbidden = new Set(['category-sprint', 'two-facts-one-fib', 'liar-dice-table', 'bluff-deck', 'climb-rank'])

  assert.deepEqual(Array.from(qs.SIZE_OPTIONS, s => s.id), ['2-4', '5-8', '9+'])
  assert.deepEqual(Array.from(qs.VIBE_OPTIONS, v => v.id), ['laughs', 'words', 'bluffing'])
  assert.deepEqual(Array.from(qs.VIBE_OPTIONS, v => v.labelEn), ['Quick Laughs', 'Word Challenge', 'Bluffing'])

  for (const size of qs.SIZE_OPTIONS) {
    for (const vibe of qs.VIBE_OPTIONS) {
      const picks = qs.pickRecommendedGames(GAMES_REGISTRY, size.id, vibe.id)
      assert.ok(picks.length >= 2 && picks.length <= 3, `${size.id} x ${vibe.id}: expected 2-3 picks`)
      const slugs = new Set(picks.map(p => p.game.slug))
      assert.equal(slugs.size, picks.length, `${size.id} x ${vibe.id}: duplicate games`)
      assert.equal(picks[0].isTopPick, true)
      for (let i = 1; i < picks.length; i++) assert.equal(picks[i].isTopPick, false)

      for (const item of picks) {
        assert.ok(liveSet.has(item.game.slug), `${size.id} x ${vibe.id}: ${item.game.slug} must be in LIVE_SYNC_SLUGS`)
        assert.ok(qs.isVerifiedLiveSyncSlug(item.game.slug), `${item.game.slug} must be verified live-synced`)
        assert.ok(!nonSyncedForbidden.has(item.game.slug), `${item.game.slug} lacks full multi-device sync`)
        assert.ok(item.whyEn && item.whyEn.trim().length > 10, `Missing whyEn for ${item.game.slug}`)
        assert.ok(item.whyZh && item.whyZh.trim().length > 4, `Missing whyZh for ${item.game.slug}`)
        if (size.id === '2-4') {
          assert.ok(item.game.minPlayers <= 4 && item.game.maxPlayers >= 4,
            `${item.game.slug} (${item.game.minPlayers}-${item.game.maxPlayers}) does not fit 2-4`)
        } else if (size.id === '5-8') {
          assert.ok(item.game.minPlayers <= 5 && item.game.maxPlayers >= 8,
            `${item.game.slug} (${item.game.minPlayers}-${item.game.maxPlayers}) does not fit 5-8`)
        } else {
          assert.ok(item.game.maxPlayers >= 9,
            `${item.game.slug} (${item.game.minPlayers}-${item.game.maxPlayers}) does not fit 9+`)
        }
      }
    }
  }

  // Boundary coverage assertions (P2-2)
  assert.ok(qs.pickRecommendedGames(GAMES_REGISTRY, '2-4', 'laughs')[0].game.minPlayers <= 2)
  assert.ok(qs.pickRecommendedGames(GAMES_REGISTRY, '2-4', 'words')[0].game.minPlayers <= 2)
  assert.ok(qs.pickRecommendedGames(GAMES_REGISTRY, '9+', 'laughs')[0].game.maxPlayers >= 16)
  assert.ok(qs.pickRecommendedGames(GAMES_REGISTRY, '9+', 'words')[0].game.maxPlayers >= 16)
  assert.ok(qs.getBoundaryNote('2-4', 'bluffing')?.en.includes('3+'))
  assert.ok(qs.getBoundaryNote('9+', 'bluffing')?.en.includes('12'))
})

test('party invite formatter builds clean couchlobby.com/join/CODE short links and bilingual share copy', () => {
  const qs = loadQuickstart()
  const short = qs.buildShortJoinUrl('k7np', 'https://couchlobby.com')
  assert.equal(short.code, 'K7NP')
  assert.equal(short.shortUrl, 'https://couchlobby.com/join/K7NP')
  assert.equal(short.displayUrl, 'couchlobby.com/join/K7NP')

  const inviteEn = qs.buildPartyInviteCopy({
    roomCode: 'k7np',
    gameName: 'Word Mole',
    gameNameZh: '词海卧底',
    lang: 'en',
    origin: 'http://127.0.0.1:8743',
  })
  assert.equal(inviteEn.shortUrl, 'https://couchlobby.com/join/K7NP')
  assert.equal(inviteEn.localJoinUrl, 'http://127.0.0.1:8743/join/K7NP')
  assert.match(inviteEn.text, /Word Mole/)
  assert.match(inviteEn.text, /Room Code: K7NP/)
  assert.match(inviteEn.text, /https:\/\/couchlobby\.com\/join\/K7NP/)

  const inviteZh = qs.buildPartyInviteCopy({
    roomCode: 'ab29',
    gameName: 'Wit Duel',
    gameNameZh: '机智擂台',
    lang: 'zh',
  })
  assert.match(inviteZh.text, /机智擂台/)
  assert.match(inviteZh.text, /房间码：AB29/)
  assert.match(inviteZh.text, /https:\/\/couchlobby\.com\/join\/AB29/)

  const fallback = qs.buildShortJoinUrl('00!!')
  assert.equal(fallback.code, 'PLAY')
  assert.equal(fallback.canonicalShortUrl, 'https://couchlobby.com/join/PLAY')
})

test('PR17 regression guards: deep-link priority, TV /room manual guidance, guest host guard, clipboard failure & forehead timer sync', () => {
  // P1-2: explicit host/join/game params must run before bare /tv and /room fallbacks
  const bootStart = lobbySrc.indexOf('function handleBootDeepLinks()')
  const bootSlice = lobbySrc.slice(bootStart, bootStart + 4200)
  const hostIdx = bootSlice.indexOf('if (hostCode.length === 4)')
  const joinIdx = bootSlice.indexOf('if (joinCode.length === 4)')
  const gameIdx = bootSlice.lastIndexOf('if (gameParam)')
  const bareTvIdx = bootSlice.indexOf('if (isTvPath) {')
  const bareRoomIdx = bootSlice.indexOf('if (isRoomPath) {')
  assert.ok(hostIdx > 0 && joinIdx > hostIdx && gameIdx > joinIdx, 'explicit params order intact')
  assert.ok(bareTvIdx > gameIdx && bareRoomIdx > bareTvIdx, 'bare /tv and /room fallbacks must come after explicit params')

  // P1-3: TV manual entry points to working /room (never 404 bare couchlobby.com/join) and says 4-character (not 4-letter)
  assert.doesNotMatch(lobbySrc, /couchlobby\.com\/join(?![\/$])/, 'must not tell users to visit 404 bare /join')
  assert.doesNotMatch(lobbySrc, /4-letter code/, 'room codes include digits 2-9; must not say 4-letter code')
  assert.match(lobbySrc, /couchlobby\.com\/room/)

  // P1-4: non-host connected user triggers hostLeaveConfirm instead of fake-hosting in old room
  assert.match(lobbySrc, /st\.connected && st\.role !== 'host'/)
  assert.match(lobbySrc, /type:\s*'hostLeaveConfirm'/)
  assert.match(lobbySrc, /function leaveAndHostNewRoom/)

  // P2-1: copyText checks execCommand('copy') return value and exposes selectable fallback
  assert.match(lobbySrc, /ok = Boolean\(document\.execCommand && document\.execCommand\('copy'\)\)/)
  assert.match(lobbySrc, /clManualCopyText/)

  // Forehead Act live timer broadcasts sync ticks
  const fhStartIdx = tabletopSrc.indexOf("areaEl.querySelector('#fhStart').onclick")
  const fhSlice = tabletopSrc.slice(fhStartIdx, fhStartIdx + 650)
  assert.ok((fhSlice.match(/pushFhSync\(\)/g) || []).length >= 3, 'forehead-act timer must push sync on start, tick, pause, and reset')
})

test('Weekend Pass summary stays aligned with verified catalog price and shipped entitlements', () => {
  const qs = loadQuickstart()
  assert.equal(prices.weekend, 499)
  const info = qs.WEEKEND_PASS_SUMMARY
  assert.equal(info.priceLabel, '$4.99')
  assert.match(info.durationLabelEn, /72h/)
  assert.match(info.durationLabelEn, /no auto-renewal/i)
  assert.match(info.freeHeadlineEn, /100% free/i)
  assert.match(info.freeDetailEn, /16 players/i)
  const perksJoined = info.passPerksEn.join(' ')
  assert.match(perksJoined, /Ad-free/i)
  assert.match(perksJoined, /Seasonal prompt/i)
  assert.match(perksJoined, /32 active players/i)
})

test('index.html loads host-quickstart.js before lobby.js and Worker serves /tv and /join/CODE cleanly', async () => {
  const qsIdx = indexHtml.indexOf('/js/host-quickstart.js')
  const lobbyIdx = indexHtml.indexOf('/js/lobby.js')
  assert.ok(qsIdx > 0 && lobbyIdx > qsIdx, 'host-quickstart.js must load before lobby.js')

  const qsAsset = await load('/js/host-quickstart.js?v=2')
  assert.equal(qsAsset.status, 200)
  assert.match(qsAsset.headers.get('cache-control') || '', /immutable/)

  for (const path of ['/tv', '/join/K7NP', '/room']) {
    const res = await load(path)
    assert.equal(res.status, 200, path)
    const html = await res.text()
    assert.match(html, /host-quickstart\.js/)
    assert.match(html, /id="roomView"/)
  }
  assert.match(indexHtml, /\/js\/ui-engines-social-rounds\.js\?v=4/, 'index.html must cache-bust ui-engines-social-rounds.js')
})

test('Majority Mind live E04: round increment unlocks all 8 phones on Next Category, stays locked on same-round broadcasts, preserves host draft & blocks duplicates', () => {
  function decodeAttr(s) {
    return String(s || '').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
  }
  function createMockArea() {
    let html = ''
    let elems = []
    function parse(str) {
      const found = []
      const re = /<(input|button)\b([^>]*)>/gi
      let m
      while ((m = re.exec(str))) {
        const tag = m[1].toLowerCase()
        const attrs = m[2] || ''
        const id = (attrs.match(/\bid="([^"]*)"/i) || [])[1] || ''
        const action = (attrs.match(/\bdata-action="([^"]*)"/i) || [])[1] || ''
        const value = decodeAttr((attrs.match(/\bvalue="([^"]*)"/i) || [])[1] || '')
        const disabled = /\bdisabled\b/i.test(attrs)
        const listeners = {}
        found.push({
          tag,
          id,
          action,
          value,
          disabled,
          selectionStart: value.length,
          selectionEnd: value.length,
          getAttribute(name) { return name === 'data-action' ? action : (name === 'id' ? id : null) },
          addEventListener(ev, fn) { (listeners[ev] = listeners[ev] || []).push(fn) },
          dispatch(ev) { (listeners[ev] || []).forEach(fn => fn({ target: this })) },
          focus() { doc.activeElement = this },
          setSelectionRange(a, b) { this.selectionStart = a; this.selectionEnd = b },
        })
      }
      elems = found
    }
    return {
      get innerHTML() { return html },
      set innerHTML(v) { html = String(v || ''); parse(html) },
      querySelector(sel) {
        if (sel.startsWith('#')) return elems.find(e => e.id === sel.slice(1)) || null
        const am = sel.match(/^\[data-action="([^"]+)"\]$/)
        if (am) return elems.find(e => e.action === am[1]) || null
        return null
      },
      querySelectorAll(sel) {
        if (sel === '[data-action]') return elems.filter(e => !!e.action)
        return []
      },
    }
  }

  const doc = {
    activeElement: null,
    getElementById: () => ({ id: 'cl-social-inline-styles' }),
    createElement: () => ({ textContent: '' }),
    head: { appendChild() {} },
  }
  const sandbox = { document: doc, setTimeout, clearTimeout, setInterval, clearInterval, Math, Date, console }
  sandbox.window = sandbox
  sandbox.globalThis = sandbox
  runInNewContext(socialRoundsSrc, sandbox)
  const mountE04 = sandbox.CL_ENGINES.E04
  assert.equal(typeof mountE04, 'function')

  const players = [
    { id: 'host_0', name: 'HostA', role: 'host' },
    ...Array.from({ length: 8 }, (_, i) => ({ id: `p_${i + 1}`, name: `Phone${i + 1}`, role: 'player' })),
  ]
  const game = GAMES_REGISTRY.find(g => g.slug === 'majority-mind')
  assert.ok(game, 'majority-mind exists in GAMES_REGISTRY')

  const broadcasts = []
  let lastSync = null
  const hostBus = { stage_sync: [], controller_input: [] }
  const clientBuses = Array.from({ length: 8 }, () => ({ stage_sync: [] }))

  function makeLive(isHost, myId, clientIdx) {
    const bus = isHost ? hostBus : clientBuses[clientIdx]
    return {
      getStatus: () => ({ connected: true, role: isHost ? 'host' : 'player', players }),
      isHost: () => isHost,
      isTv: () => false,
      isAudience: () => false,
      getMyId: () => myId,
      getPlayers: () => players,
      on(ev, fn) { (bus[ev] = bus[ev] || []).push(fn) },
      off(ev, fn) { bus[ev] = (bus[ev] || []).filter(f => f !== fn) },
      getLastStageSync: () => lastSync,
      broadcastStage(slug, state, priv) {
        const pkt = { gameId: slug, slug, state: JSON.parse(JSON.stringify(state)), privateState: priv ? priv[myId] : undefined }
        broadcasts.push(pkt.state)
        lastSync = pkt
        clientBuses.forEach(cb => (cb.stage_sync || []).forEach(fn => fn(pkt)))
      },
      sendControllerInput(slug, action, payload) {
        const me = players.find(p => p.id === myId)
        const ev = { gameId: slug, action, payload: JSON.parse(JSON.stringify(payload)), fromId: myId, fromName: me.name, fromRole: 'player' }
        ;(hostBus.controller_input || []).forEach(fn => fn(ev))
      },
    }
  }

  let pickCursor = 0
  const categories = ['US States', 'Flowers', 'Pizza Toppings']
  function makeCtx(isHost, myId, clientIdx) {
    const scores = Array(players.length).fill(0)
    return {
      t: en => en,
      esc: s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'),
      pick: arr => arr[(pickCursor++) % arr.length],
      shuffle: arr => arr.slice(),
      decks: { categories },
      players: players.map(p => p.name),
      livePlayers: players,
      liveMode: isHost ? 'host' : 'controller',
      myId,
      live: makeLive(isHost, myId, clientIdx),
      getScores: () => scores.slice(),
      addScore: (i, d) => { if (i >= 0 && i < scores.length) scores[i] += d },
      scores,
      lang: 'en',
    }
  }

  const hostArea = createMockArea()
  const hostCtx = makeCtx(true, 'host_0', -1)
  const cleanups = [mountE04(hostArea, game, hostCtx)]
  const phoneAreas = Array.from({ length: 8 }, () => createMockArea())
  for (let i = 0; i < 8; i++) {
    cleanups.push(mountE04(phoneAreas[i], game, makeCtx(false, `p_${i + 1}`, i)))
  }

  // Round 1: all 8 phones see same round=1 & same prompt as host
  const r1Prompt = broadcasts[broadcasts.length - 1].prompt
  assert.equal(broadcasts[broadcasts.length - 1].round, 1)
  for (let i = 0; i < 8; i++) {
    assert.ok(phoneAreas[i].innerHTML.includes(`<h3>${r1Prompt}</h3>`), `phone ${i + 1} has R1 prompt`)
    assert.ok(phoneAreas[i].querySelector('#e04HerdIn'), `phone ${i + 1} has R1 input`)
  }

  // Phone 1 submits, then receives a same-round broadcast BEFORE its own id is in lockedIds -> MUST STAY LOCKED
  const p0In = phoneAreas[0].querySelector('#e04HerdIn')
  p0In.value = 'alpha0'
  p0In.dispatch('input')
  phoneAreas[0].querySelector('[data-action="e04-send-herd"]').dispatch('click')
  assert.ok(phoneAreas[0].innerHTML.includes('Locked In! Eyes on TV.'))
  assert.equal(phoneAreas[0].querySelector('#e04HerdIn'), null)
  // Simulate out-of-order/concurrent same-round broadcast that only lists p_2 (not p_1 yet)
  clientBuses[0].stage_sync.forEach(fn => fn({
    gameId: 'majority-mind',
    slug: 'majority-mind',
    state: { variant: 'majority_match', round: 1, prompt: r1Prompt, revealed: false, lockedCount: 1, lockedIds: ['p_2'], results: null },
  }))
  assert.ok(phoneAreas[0].innerHTML.includes('Locked In! Eyes on TV.'), 'same-round broadcast must never unlock submitted phone')
  assert.equal(phoneAreas[0].querySelector('#e04HerdIn'), null)

  // Host types 'host_r1' BEFORE phones 2..8 finish submitting (tests draft preservation across re-renders!)
  const hostIn = hostArea.querySelector('#clMajIn')
  hostIn.focus()
  hostIn.value = 'host_r1'
  hostIn.dispatch('input')

  // Phones 2..8 submit; each triggers host re-render & same-round broadcasts
  for (let i = 1; i < 8; i++) {
    const inp = phoneAreas[i].querySelector('#e04HerdIn')
    inp.value = `alpha${i}`
    inp.dispatch('input')
    phoneAreas[i].querySelector('[data-action="e04-send-herd"]').dispatch('click')
    assert.ok(phoneAreas[i].innerHTML.includes('Locked In! Eyes on TV.'))
    // Phone 1 remains locked after every same-round broadcast
    assert.ok(phoneAreas[0].innerHTML.includes('Locked In! Eyes on TV.'))
  }

  // Host draft MUST still be intact after 7 remote submissions re-rendered hostArea!
  assert.equal(hostArea.querySelector('#clMajIn').value, 'host_r1')
  hostArea.querySelector('[data-action="maj-add"]').dispatch('click')

  // Duplicate submit_herd from p_1 in Round 1 must be ignored (anti-duplicate)
  hostBus.controller_input.forEach(fn => fn({
    gameId: 'majority-mind', action: 'submit_herd', payload: { text: 'CHEAT_DUP', round: 1 }, fromId: 'p_1', fromName: 'Phone1', fromRole: 'player',
  }))

  // Reveal Round 1: host + all 8 phones appear, no duplicates
  hostArea.querySelector('[data-action="maj-reveal"]').dispatch('click')
  assert.ok(hostArea.innerHTML.includes('host_r1'), 'host R1 answer shown on reveal')
  for (let i = 0; i < 8; i++) {
    assert.ok(hostArea.innerHTML.includes(`alpha${i}`), `phone ${i + 1} R1 answer shown on reveal`)
  }
  assert.ok(!hostArea.innerHTML.includes('CHEAT_DUP'), 'duplicate submit_herd rejected')
  assert.equal((hostArea.innerHTML.match(/alpha0/g) || []).length, 1, 'no duplicate row for p_1')
  // Late submit_herd after reveal must be ignored
  hostBus.controller_input.forEach(fn => fn({
    gameId: 'majority-mind', action: 'submit_herd', payload: { text: 'LATE_AFTER_REVEAL', round: 1 }, fromId: 'p_late', fromName: 'Late', fromRole: 'player',
  }))
  assert.ok(!hostArea.innerHTML.includes('LATE_AFTER_REVEAL'))
  // All 8 phones stay locked during reveal
  for (let i = 0; i < 8; i++) {
    assert.ok(phoneAreas[i].innerHTML.includes('Locked In! Eyes on TV.'))
  }

  // Click Next Category -> round increments to 2, new category, ALL 8 phones unlock!
  hostArea.querySelector('[data-action="next-round"]').dispatch('click')
  const r2State = broadcasts[broadcasts.length - 1]
  assert.equal(r2State.round, 2, 'Next Category must increment round to 2')
  assert.notEqual(r2State.prompt, r1Prompt, 'Next Category picks a fresh prompt')
  for (let i = 0; i < 8; i++) {
    assert.ok(phoneAreas[i].innerHTML.includes(`<h3>${r2State.prompt}</h3>`), `phone ${i + 1} sees R2 prompt`)
    assert.ok(phoneAreas[i].querySelector('#e04HerdIn'), `phone ${i + 1} unlocked with input in R2`)
    assert.ok(phoneAreas[i].querySelector('[data-action="e04-send-herd"]'), `phone ${i + 1} unlocked with submit btn in R2`)
    assert.ok(!phoneAreas[i].innerHTML.includes('Locked In!'), `phone ${i + 1} no longer locked in R2`)
  }

  // Stale Round-1 submission arriving during Round 2 must be ignored
  hostBus.controller_input.forEach(fn => fn({
    gameId: 'majority-mind', action: 'submit_herd', payload: { text: 'STALE_R1', round: 1 }, fromId: 'p_1', fromName: 'Phone1', fromRole: 'player',
  }))

  // Round 2: all 8 phones + Host submit (herd cluster 'rose' + unique answers)
  for (let i = 0; i < 8; i++) {
    const inp = phoneAreas[i].querySelector('#e04HerdIn')
    inp.value = i < 3 ? 'rose' : `beta${i}`
    inp.dispatch('input')
    phoneAreas[i].querySelector('[data-action="e04-send-herd"]').dispatch('click')
    assert.ok(phoneAreas[i].innerHTML.includes('Locked In! Eyes on TV.'))
    // Earlier R2 submitters remain locked across subsequent R2 broadcasts
    assert.ok(phoneAreas[0].innerHTML.includes('Locked In! Eyes on TV.'))
  }

  // Remounting p_1 mid-Round-2 from getLastStageSync stays locked (cannot double-submit)
  const remountArea = createMockArea()
  cleanups.push(mountE04(remountArea, game, makeCtx(false, 'p_1', 0)))
  assert.ok(remountArea.innerHTML.includes('Locked In! Eyes on TV.'), 'remounted phone stays locked when in lockedIds')

  // Host locks R2 answer & reveals
  const hostIn2 = hostArea.querySelector('#clMajIn')
  hostIn2.value = 'rose'
  hostIn2.dispatch('input')
  hostArea.querySelector('[data-action="maj-add"]').dispatch('click')
  hostArea.querySelector('[data-action="maj-reveal"]').dispatch('click')

  assert.equal((hostArea.innerHTML.match(/>rose</g) || []).length + (hostArea.innerHTML.match(/rose <span/g) || []).length, 4, 'host + 3 phones matched herd answer rose')
  for (let i = 3; i < 8; i++) {
    assert.ok(hostArea.innerHTML.includes(`beta${i}`), `phone ${i + 1} R2 answer shown`)
  }
  assert.ok(!hostArea.innerHTML.includes('STALE_R1'), 'stale R1 payload rejected in R2')
  assert.ok(!hostArea.innerHTML.includes('alpha0'), 'no R1 leakage in R2 reveal')
  assert.equal(hostCtx.scores[0], 1, 'host awarded +1 for R2 herd match')
  assert.equal(hostCtx.scores[1], 1, 'phone 1 awarded +1 for R2 herd match')
  assert.equal(hostCtx.scores[4], 0, 'black sheep phone 4 gets 0 in R2')

  cleanups.forEach(fn => fn && fn())
})
