// node --test tests/home-languages.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const source = readFileSync(new URL('../public/js/home-languages.js', import.meta.url), 'utf8')
const key = 'cl_locale_bar_dismissed'
const granted = { allowStorage: () => true }

// Run the shipped script against only the DOM used by the suggestion, not a
// second copy of its persistence logic. The real switcher is tested in Playwright.
function render({ provider, value, language = 'de-DE', fail } = {}) {
  const calls = []
  const events = {}
  const slot = { replaceChildren() { this.hint = null }, append(hint) { this.hint = hint } }
  const links = ['es', 'de'].map(hreflang => ({
    hreflang, hasAttribute: name => name === 'aria-current' && hreflang === 'es', cloneNode: () => ({}),
  }))
  const list = { querySelectorAll: () => links }
  const details = { querySelector: selector => selector === 'ul' ? list : {}, addEventListener() {} }
  const nav = { querySelector: () => details }
  const document = {
    querySelector: selector => selector === '.cl-languages' ? nav : null,
    getElementById: () => slot, addEventListener() {},
    createElement: () => ({ setAttribute() {}, append(...children) { this.children = children } }),
  }
  const window = {
    couchLobbyLocalePreferences: provider,
    addEventListener(name, handler) { events[name] = handler },
  }
  const localStorage = {
    getItem(k) { calls.push(['get', k]); if (fail === 'get') throw Error('blocked'); return value },
    setItem(k, v) { calls.push(['set', k, v]); if (fail === 'set') throw Error('full') },
  }
  runInNewContext(source, { window, document, navigator: { language }, localStorage })
  return { calls, events, visible: () => Boolean(slot.hint),
    close: (isTrusted = true) => slot.hint.children[1].onclick({ isTrusted }) }
}

test('missing, pending, denied or failing permission: no preference read or write, even with a stale flag', () => {
  for (const provider of [undefined, { allowStorage: () => null }, { allowStorage: () => false },
    { allowStorage: () => { throw Error('unavailable') } }]) {
    const page = render({ provider, value: '1' })
    assert.ok(page.visible())
    page.close()
    page.events.languagechange()
    assert.ok(!page.visible())
    assert.deepEqual(page.calls, [])
  }
})

test('only an eligible hint reads the exact flag, and only a trusted close writes it', () => {
  for (const language of ['es-MX', 'ja-JP']) {
    assert.deepEqual(render({ provider: granted, language }).calls, [])
  }
  const page = render({ provider: granted, value: 'true' })
  page.close(false)
  assert.ok(page.visible())
  assert.deepEqual(page.calls, [['get', key]])
  page.close()
  page.events.languagechange()
  assert.ok(!page.visible())
  assert.deepEqual(page.calls, [['get', key], ['set', key, '1']])
  const revisit = render({ provider: granted, value: '1' })
  assert.ok(!revisit.visible())
  assert.deepEqual(revisit.calls, [['get', key]])
})

test('permission is checked again on close and when restoring from the back-forward cache', () => {
  let allowed = true
  const provider = { allowStorage: () => allowed }
  const page = render({ provider })
  const cached = render({ provider, value: '1' })
  allowed = false
  page.close()
  cached.events.pageshow({ persisted: true })
  assert.ok(!page.visible() && cached.visible())
  for (const tab of [page, cached]) assert.deepEqual(tab.calls, [['get', key]])
})

test('blocked reads and quota errors still allow closing for this document', () => {
  for (const fail of ['get', 'set']) {
    const page = render({ provider: granted, fail })
    page.close()
    page.events.languagechange()
    assert.ok(!page.visible())
    assert.deepEqual(page.calls, fail === 'get' ? [['get', key]] : [['get', key], ['set', key, '1']])
  }
})
