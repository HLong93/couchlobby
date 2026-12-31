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
})
