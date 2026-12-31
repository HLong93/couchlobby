import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { GAMES_REGISTRY } from '../src/data/games-registry.ts'

const source = readFileSync(new URL('../public/js/ui-engines-social-rounds.js', import.meta.url), 'utf8')
const game = GAMES_REGISTRY.find(g => g.slug === 'split-dilemma')

// Mount the real host and phone engines in separate globals. Only the DOM and transport are simulated.
function session(mode, transport) {
  const sandbox = { crypto, document: { getElementById: () => ({}) }, setTimeout, clearTimeout, setInterval, clearInterval }
  sandbox.window = sandbox
  runInNewContext(source, sandbox)
  const listeners = new Map()
  const clicks = new Map()
  const area = {
    set innerHTML(html) { this.html = html; clicks.clear() },
    get innerHTML() { return this.html },
    querySelector: () => null,
    querySelectorAll(selector) {
      const attr = selector.slice(1, -1)
      return Array.from(this.html.matchAll(new RegExp(` ${attr}="([^"]+)"`, 'g')), ([, value]) => ({
        getAttribute: name => name === attr ? value : null,
        addEventListener(event, fn) { if (event === 'click') clicks.set(`${attr}:${value}`, fn) },
      }))
    },
    click(key) { assert.ok(clicks.has(key), `missing ${key}`); clicks.get(key)() },
    receive(event, packet) { listeners.get(event)(structuredClone(packet)) },
  }
  let cursor = 0
  const ctx = {
    liveMode: mode, myId: mode, players: ['Host', 'Phone'], scores: [0, 0],
    t: en => en, esc: String, shuffle: arr => arr.slice(), pick: arr => arr[cursor++ % arr.length],
    decks: { dilemmas: [{ a: 'Rain', b: 'Sun' }, { a: 'Tea', b: 'Coffee' }] },
    live: {
      on: (event, fn) => listeners.set(event, fn), off: event => listeners.delete(event),
      ...transport,
    },
  }
  area.close = sandbox.CL_ENGINES.E02(area, game, ctx)
  return area
}

function room(t) {
  const frames = []
  const inputs = []
  let phone
  const mountHost = () => session('host', {
    broadcastStage(gameId, state) {
      frames.push(structuredClone(state))
      phone?.receive('stage_sync', { gameId, state })
    },
  })
  let host = mountHost()
  phone = session('controller', {
    getLastStageSync: () => ({ gameId: game.slug, state: frames.at(-1) }),
    sendControllerInput(gameId, action, payload) { inputs.push(structuredClone({ gameId, action, payload })) },
  })
  t.after(() => { phone.close(); host.close() })
  return {
    host, phone, frames, inputs,
    deliver: packet => host.receive('controller_input', packet),
    restart() { host.close(); host = mountHost() },
  }
}

test('Next Dilemma immediately syncs both options, resets counts and clears only the previous pick', t => {
  const { host, phone, frames, inputs, deliver } = room(t)
  assert.equal(frames.length, 1)
  assert.match(phone.innerHTML, /Rain/)
  phone.click('data-binary-pick:B')
  deliver(inputs[0])
  host.click('data-bin:a')
  assert.deepEqual(frames.at(-1).binaryChoice, { a: 1, b: 1 })
  assert.match(phone.innerHTML, /is-picked/)
  const before = frames.length
  host.click('data-action:next-round')
  assert.equal(frames.length, before + 1, 'Next must publish without another vote')
  for (const screen of [host, phone]) {
    assert.match(screen.innerHTML, /Tea/)
    assert.match(screen.innerHTML, /Coffee/)
  }
  assert.doesNotMatch(phone.innerHTML, /is-picked/)
  assert.deepEqual(frames.at(-1).binaryChoice, { a: 0, b: 0 })
  assert.ok(frames[0].roundId)
  assert.equal(inputs[0].payload.roundId, frames[0].roundId)
  assert.notEqual(frames.at(-1).roundId, frames[0].roundId)
})

test('Split Dilemma rejects delayed, untagged and invalid picks across rounds and host remounts', t => {
  const { host, phone, frames, inputs, deliver, restart } = room(t)
  phone.click('data-binary-pick:A')
  const next = () => host.click('data-action:next-round')
  for (const advance of [next, next, restart]) {
    advance()
    const before = frames.length
    for (const old of inputs) deliver(old)
    const delayed = inputs[0]
    deliver({ ...delayed, payload: { side: 'A' } })
    deliver({ ...delayed, payload: { side: 'X', roundId: frames.at(-1).roundId } })
    deliver({ ...delayed, payload: null })
    assert.equal(frames.length, before, 'rejected inputs must not broadcast')
    phone.click('data-binary-pick:B')
    deliver(inputs.at(-1))
    assert.deepEqual(frames.at(-1).binaryChoice, { a: 0, b: 1 })
  }
})
