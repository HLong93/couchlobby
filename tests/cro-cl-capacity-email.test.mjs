import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { isValidRoomCode } from '../src/utils/safety.ts'

const script = name => readFileSync(new URL(`../public/js/${name}.js`, import.meta.url), 'utf8')
const window = {}
runInNewContext(script('data-games-rounds'), { window })
runInNewContext(script('host-quickstart'), { window })
const games = window.CL_BOOT_DATA.games
const qs = window.CL_QUICKSTART

for (const [total, tier] of [[9, 'free'], [16, 'free'], [17, 'pass'], [20, 'pass'], [21, 'pass'], [32, 'pass'], [33, 'split'], [50, 'split']]) {
  test(`picker counts the host among ${total} people (${tier})`, () => {
    for (const { id } of qs.VIBE_OPTIONS) {
      const picks = qs.pickRecommendedGames(games, '9+', id, total)
      if (tier === 'split') assert.equal(picks.length, 0, 'even a 50-player game cannot expand a room')
      else assert.ok(picks.length > 0, `missing compatible games for ${id}`)
      for (const { game } of picks) {
        assert.ok(qs.isVerifiedLiveSyncSlug(game.slug))
        assert.ok(game.minPlayers <= total && total <= game.maxPlayers, `${game.slug} cannot seat ${total}`)
      }
    }
    assert.equal(qs.getCrowdTier(total), tier)
  })
}

// Boot the lobby and drive its real size, headcount and vibe handlers.
function wizard(total, role = 'host', owned = false) {
  const crowd = { dataset: { qsSize: '9+' }, addEventListener() {} }
  const bluffing = { dataset: { qsVibe: 'bluffing' }, addEventListener() {} }
  const lobbyBody = {
    querySelectorAll: selector => ({ '[data-qs-size]': [crowd], '[data-qs-vibe]': [bluffing] })[selector] || [],
    querySelector: () => null,
  }
  const nodes = {
    'cl-data': { textContent: JSON.stringify({ games }) }, lobbyBody, lobbyView: { style: {} }, btnRandom: {},
    'cl-v9-lobby-css': {}, clSrAnnouncer: {}, qsTotal: { focus() {} },
  }
  runInNewContext(script('lobby'), {
    window: {
      CL_QUICKSTART: qs, matchMedia: () => ({ matches: true }), addEventListener() {}, scrollTo() {},
      CL_LIVE: { getStatus: () => ({ connected: true, role }) },
      CL_V10: { weekendActive: () => owned },
    },
    document: {
      documentElement: { dataset: {} }, body: { classList: { toggle() {}, remove() {} }, removeAttribute() {} },
      addEventListener() {}, getElementById: id => nodes[id], querySelector: selector => selector === '.cl-skip-link' ? {} : null,
    },
    location: { pathname: '/', protocol: 'https:' }, CSS: {}, URLSearchParams, setInterval() {}, clearInterval() {}, clearTimeout() {},
  })
  crowd.onclick()
  nodes.qsTotal.value = total === null ? '' : String(total)
  nodes.qsTotal.onchange()
  bluffing.onclick()
  return { html: lobbyBody.innerHTML, picker: lobbyBody.innerHTML.match(/id="quickGameWizard"[^]*?<\/section>/)[0] }
}

test('9+ wizard waits for an exact headcount and never offers a single room to 33+', () => {
  const { picker: pending } = wizard(null)
  assert.match(pending, /<select[^>]+id="qsTotal"/)
  assert.doesNotMatch(pending, /data-qs-card|btnQsWeekendPass/)
  const { picker: split, html } = wizard(33)
  assert.match(split, /value="33" selected>33\+/)
  assert.doesNotMatch(html, /btnHowHostPass|Up to 32 active players in a new live room/)
  assert.match(split, /33\+ people — Split into 2 free rooms/)
  assert.match(split, /3 or more free rooms/)
  assert.doesNotMatch(split, /Weekend Pass|data-qs-card|concBarStartBtn|btnQsWeekendPass/)
})

test('the 9+ wizard routes only eligible hosts to the pass and keeps guest play free', () => {
  const { picker: free } = wizard(16)
  assert.match(free, /9–16 people \(incl\. host\) — Free room/)
  assert.match(free, /data-qs-host=/)
  assert.doesNotMatch(free, /btnQsWeekendPass|data-qs-card="word-mole"|–20 players/)
  for (const total of [17, 32]) {
    const { picker: paid } = wizard(total)
    assert.match(paid, /17–32 people \(incl\. host\) — Supported games \+ Weekend Pass/)
    assert.match(paid, /btnQsWeekendPass/)
    assert.doesNotMatch(paid, /17–32 guests|data-qs-host=|–50 players/)
    assert.match(paid, /–32 players/)
    assert.match(wizard(total, 'host', true).picker, /data-qs-host=/)
    const { picker: guest } = wizard(total, 'player')
    assert.doesNotMatch(guest, /btnQsWeekendPass/)
    assert.match(guest, /Guests join free/)
  }
})

test('a mismatched curated game cannot sneak back through fallback', () => {
  const subset = [
    { slug: 'most-likely-deck', minPlayers: 3, maxPlayers: 16 },
    { slug: 'split-dilemma', minPlayers: 18, maxPlayers: 20 },
    { slug: 'flash-buzzer', minPlayers: 2, maxPlayers: 16 },
    { slug: 'choice-wheel', minPlayers: 18, maxPlayers: 50 },
    { slug: 'unverified', minPlayers: 1, maxPlayers: 50 },
  ]
  assert.equal(qs.pickRecommendedGames(subset, '9+', 'laughs', 17).length, 0)
  for (const total of [null, 8, 9.5, NaN]) {
    assert.equal(qs.pickRecommendedGames(games, '9+', 'laughs', total).length, 0)
  }
})

const hostUrl = 'https://couchlobby.com/?host=K7NP'
async function submitGuide(response, { connected = false, writeText } = {}) {
  const children = []
  const live = { connected, role: 'host', roomCode: 'HOME' }
  const nodes = {
    clEmailGuideForm: { addEventListener(name, fn) { this[name] = fn } },
    clEmailGuideInput: { value: 'host@example.test' },
    clEmailGuideStatus: {
      set textContent(text) { children.length = 0 },
      appendChild(node) { children.push(node) },
    },
  }
  runInNewContext(script('email-report'), {
    document: {
      readyState: 'complete', getElementById: id => nodes[id],
      createTextNode: textContent => ({ textContent }),
      createElement: tag => ({ tag, setAttribute() {}, focus() {}, select() { this.selected = true } }),
    },
    window: { CL_LIVE: { getStatus: () => live } },
    navigator: { clipboard: { writeText } },
    fetch: async () => ({ ok: true, status: 200, json: async () => ({ ok: true, hostUrl, ...response }) }),
  })
  nodes.clEmailGuideForm.submit({ preventDefault() {} })
  await new Promise(resolve => setImmediate(resolve))
  return {
    text: children.map(node => node.textContent).join(''),
    status: nodes.clEmailGuideStatus.className,
    find: tag => children.find(node => node.tag === tag), live,
  }
}

test('double failure keeps the new guide link and copies it, never claiming Saved or Sent', async () => {
  const copies = []
  const result = await submitGuide({ emailed: false, persisted: false }, {
    connected: true, writeText: async url => copies.push(url),
  })
  assert.match(result.status, /is-error/)
  assert.ok(result.text.includes("Email wasn't sent and couldn't be saved, but your new room link is ready below — copy it now."))
  assert.doesNotMatch(result.text, /Saved!|Sent!|Open your room now/)
  assert.match(result.text, /won't replace your current room/i)
  const link = result.find('a')
  assert.equal(link.textContent, 'Open your new guide room')
  assert.equal(link.href, hostUrl)
  assert.equal(link.target, '_blank')
  assert.match(link.rel, /noopener/)
  const copy = result.find('button')
  assert.equal(copy.type, 'button')
  await copy.onclick()
  assert.deepEqual(copies, [hostUrl])
  assert.match(copy.textContent, /Copied/)
  assert.equal(result.live.roomCode, 'HOME')
})

test('guide success distinguishes delivery from storage and leaves a selectable URL if copy fails', async () => {
  for (const emailed of [true, false]) {
    const result = await submitGuide({ emailed, persisted: !emailed }, {
      writeText: async () => { throw new Error('denied') },
    })
    assert.match(result.text, emailed ? /^Sent!/ : /^Saved!/)
    assert.doesNotMatch(result.text, /Open your room now|HOME/)
    assert.equal(result.find('a').textContent, 'Open your new guide room')
    await result.find('button').onclick()
    assert.equal(result.find('input').value, hostUrl)
    assert.equal(result.find('input').selected, true)
    assert.equal(result.find('a').href, hostUrl)
  }
})

test('missing or untrusted links do not offer a broken open or copy action', async () => {
  const badUrls = [
    null,
    '',
    'http://couchlobby.com/?host=K7NP',
    'https://couchlobby.com.invalid/?host=K7NP',
    'https://evil.couchlobby.com/?host=K7NP',
    'https://couchlobby.com:443/?host=K7NP',
    'https://couchlobby.com?host=K7NP',
    'https://couchlobby.com/join/K7NP',
    'https://couchlobby.com/?join=K7NP',
    'https://couchlobby.com/?host=K7NP&extra=1',
    'https://couchlobby.com/?host=K7NP#frag',
    'https://couchlobby.com/?host=K7NP\n',
  ]
  for (const badUrl of badUrls) {
    const result = await submitGuide({ emailed: false, persisted: false, hostUrl: badUrl }, { connected: true })
    assert.match(result.status, /is-error/)
    assert.equal(result.text, 'Could not send or save your email. Please try again.')
    assert.doesNotMatch(result.text, /Saved!|Sent!|link is ready|won't replace/i)
    assert.equal(result.find('a'), undefined)
    assert.equal(result.find('button'), undefined)
    assert.equal(result.find('input'), undefined)
    assert.equal(result.live.roomCode, 'HOME')
  }
})

test('guide room links reject Worker-invalid codes across every email result branch while keeping K7NP usable', async () => {
  const safetySrc = readFileSync(new URL('../src/utils/safety.ts', import.meta.url), 'utf8')
  const bannedBlock = safetySrc.match(/const BANNED_ROOM_CODES = new Set<string>\(\[([\s\S]*?)\]\)/)?.[1] || ''
  const bannedCodes = [...bannedBlock.matchAll(/"([A-Z0-9]{4})"/g)].map(m => m[1])
  assert.ok(bannedCodes.length >= 30 && bannedCodes.includes('DEAD'), 'must verify every Worker banned room code')

  const invalidCodes = [...new Set(['I7NP', 'K7OP', 'DEAD', 'K0NP', 'K1NP', 'k7np', 'K7N', 'K7NP2', ...bannedCodes])]
  for (const code of invalidCodes) {
    assert.equal(isValidRoomCode(code), false, `Worker isValidRoomCode must keep rejecting ${code}`)
  }
  assert.equal(isValidRoomCode('K7NP'), true)

  const branches = [
    {
      name: 'double failure',
      response: { emailed: false, persisted: false },
      statusRe: /is-error/,
      invalidText: 'Could not send or save your email. Please try again.',
      validTextRe: /Email wasn't sent and couldn't be saved, but your new room link is ready below — copy it now\./,
    },
    {
      name: 'saved only',
      response: { emailed: false, persisted: true },
      statusRe: /is-ok/,
      invalidText: "Saved! Your email was saved, but the guide wasn't sent.",
      validTextRe: /^Saved! Your email was saved, but the guide wasn't sent\./,
    },
    {
      name: 'sent and saved',
      response: { emailed: true, persisted: true },
      statusRe: /is-ok/,
      invalidText: 'Sent! Check your inbox for the Weekend Party Guide & room link.',
      validTextRe: /^Sent! Check your inbox for the Weekend Party Guide & room link\./,
    },
    {
      name: 'sent only',
      response: { emailed: true, persisted: false },
      statusRe: /is-ok/,
      invalidText: 'Sent! Check your inbox for the Weekend Party Guide & room link.',
      validTextRe: /^Sent! Check your inbox for the Weekend Party Guide & room link\./,
    },
  ]

  for (const branch of branches) {
    for (const code of invalidCodes) {
      const badHostUrl = `https://couchlobby.com/?host=${code}`
      for (const connected of [false, true]) {
        const result = await submitGuide({ ...branch.response, hostUrl: badHostUrl }, {
          connected,
          writeText: async () => { throw new Error('clipboard must not be called') },
        })
        assert.match(result.status, branch.statusRe, `${branch.name} (${code})`)
        assert.equal(result.text, branch.invalidText, `${branch.name} (${code}) must hide link-ready/live prompts`)
        assert.doesNotMatch(result.text, /link is ready|copy it now|Open your new guide room|won't replace/i)
        assert.equal(result.find('a'), undefined, `${branch.name} (${code}) must not render open link`)
        assert.equal(result.find('button'), undefined, `${branch.name} (${code}) must not render copy button`)
        assert.equal(result.find('input'), undefined, `${branch.name} (${code}) must not render manual input`)
        assert.equal(result.live.roomCode, 'HOME')
      }
    }

    const valid = await submitGuide({ ...branch.response, hostUrl }, {
      connected: true,
      writeText: async () => { throw new Error('denied') },
    })
    assert.match(valid.status, branch.statusRe, `${branch.name} (K7NP)`)
    assert.match(valid.text, branch.validTextRe, `${branch.name} (K7NP)`)
    assert.match(valid.text, /won't replace your current room/i, `${branch.name} (K7NP)`)
    const link = valid.find('a')
    assert.equal(link?.href, hostUrl, `${branch.name} (K7NP)`)
    assert.equal(link?.target, '_blank', `${branch.name} (K7NP)`)
    assert.match(link?.rel || '', /noopener/, `${branch.name} (K7NP)`)
    const copy = valid.find('button')
    assert.ok(copy, `${branch.name} (K7NP)`)
    await copy.onclick()
    const manual = valid.find('input')
    assert.equal(manual?.value, hostUrl, `${branch.name} (K7NP)`)
    assert.equal(manual?.selected, true, `${branch.name} (K7NP)`)
    assert.equal(valid.live.roomCode, 'HOME')
  }
})
