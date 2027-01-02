// node --experimental-strip-types --test tests/app05-weekend-pass-refund.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import worker from '../worker/index.ts'

const origin = 'https://couchlobby.com'
const indexHtml = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8')
const passportJs = readFileSync(new URL('../public/js/v10-passport-account.js', import.meta.url), 'utf8')
const load = (path, init = {}) => worker.fetch(new Request(origin + path, init), {})

async function renderModal({ lang = 'en', plan = { ready: true, products: ['weekend'], grants: [], weekendUntil: 0 } } = {}) {
  const created = []
  let appended = null
  const store = new Map()
  const doc = {
    body: {
      classList: { toggle() {} },
      appendChild(node) { appended = node; node.isConnected = true; return node },
    },
    activeElement: null,
    readyState: 'complete',
    addEventListener() {},
    removeEventListener() {},
    getElementById() { return null },
    querySelectorAll() { return [] },
    createElement(tag) {
      const node = {
        tagName: tag.toUpperCase(),
        className: '',
        innerHTML: '',
        isConnected: false,
        addEventListener() {},
        remove() { this.isConnected = false },
        querySelector(sel) { return sel === '[data-hp-close]' ? { focus() {} } : null },
        querySelectorAll() { return [] },
      }
      created.push(node)
      return node
    },
  }
  const win = {
    URL,
    URLSearchParams,
    AbortSignal,
    CL_STATE: { lang },
    location: new URL('/?pass=weekend', origin),
    history: { state: null, replaceState() {} },
    localStorage: {
      getItem: k => store.get(k) ?? null,
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: k => store.delete(k),
    },
    sessionStorage: {
      getItem: () => null,
      setItem() {},
      removeItem() {},
    },
    document: doc,
    addEventListener() {},
    setTimeout: () => 1,
    clearTimeout() {},
    fetch: async () => ({ ok: true, json: async () => ({ ...plan, serverNow: Date.now() }) }),
  }
  win.window = win
  win.globalThis = win
  runInNewContext(passportJs, win)
  await new Promise(resolve => setImmediate(resolve))
  win.CL_V10.openHostPassModal({ lang })
  return { html: appended?.innerHTML || '', win, created }
}

test('/refund and /refund/ return 308 to /terms#refunds and /terms carries id="refunds"', async () => {
  for (const path of ['/refund', '/refund/']) {
    for (const method of ['GET', 'HEAD']) {
      const res = await load(path, { method })
      assert.equal(res.status, 308, `${method} ${path}`)
      assert.equal(res.headers.get('location'), `${origin}/terms#refunds`, `${method} ${path}`)
    }
    const postRes = await load(path, { method: 'POST' })
    assert.equal(postRes.status, 405, `POST ${path}`)
    assert.equal(postRes.headers.get('allow'), 'GET, HEAD')
  }
  const termsHtml = await (await load('/terms')).text()
  assert.match(termsHtml, /<h2 id="refunds">Weekend Party Pass and refunds<\/h2>/)
})

test('/pricing and /host-pass unify Weekend Pass disclosures and collapse planned tiers', async () => {
  for (const path of ['/pricing', '/host-pass']) {
    const html = await (await load(path)).text()
    assert.match(html, /\/css\/weekend-pass\.css\?v=4/)
    assert.match(html, /up to 16 active players \(including the host\) stay free/i)
    const section = html.match(/<section class="card card-popular" id="weekend-pass"[\s\S]*?<\/section>/)?.[0]
    assert.ok(section, `${path}: missing #weekend-pass`)
    assert.match(section, /17–32 active players \(including the host\)/i)
    assert.match(section, /Sign in with Google, pay via Waffo, and use the same browser after checkout\./i)
    assert.match(section, /new rooms opened after confirmation/i)
    assert.match(section, /up to 32 active players including the host/i)
    assert.equal((section.match(/<a\b/g) || []).length, 1, `${path}: #weekend-pass must contain strictly one link`)
    assert.match(section, /href="\/\?pass=weekend"/)
    const footnote = html.match(/<details class="planned-footnote">[\s\S]*?<\/details>/)?.[0]
    assert.ok(footnote, `${path}: missing collapsed planned footnote`)
    assert.doesNotMatch(footnote, /<details[^>]*\bopen\b/)
    assert.doesNotMatch(footnote, /<a\b|<button\b/i)
    assert.match(footnote, /PLANNED[\s\S]+\$29\/yr[\s\S]+PLANNED FOR ORGANIZATIONS[\s\S]+\$49\/yr/)
    assert.match(html, /href="\/terms#refunds">Refund policy<\/a>/)
  }
})

test('v10-passport-account.js modal unifies disclosure in EN/ZH and collapses planned tiers', async () => {
  assert.match(indexHtml, /\/js\/v10-passport-account\.js\?v=3/)
  assert.match(indexHtml, /\/css\/design-system\.css\?v=22/)

  const en = await renderModal({ lang: 'en' })
  assert.match(en.html, /Google account · Restore pass/)
  assert.match(en.html, /href="\/terms#refunds">Refund policy<\/a>/)
  assert.match(en.html, /16 active players \(including the host\) stay free/i)
  assert.match(en.html, /Sign in with Google, pay via Waffo, and use the same browser after checkout\./i)
  assert.match(en.html, /new rooms opened after confirmation/i)
  assert.match(en.html, /Up to 32 active players in a new room \(including the host\)/i)
  assert.match(en.html, /Pay \$4\.99 via Waffo/)
  assert.match(en.html, /Instant Room Unlock for new rooms \(up to 32 active players including the host\)/i)
  assert.equal((en.html.match(/class="cl-hp-card\b/g) || []).length, 1, 'Only Weekend Pass card should render')
  const enFootnote = en.html.match(/<details class="cl-hp-planned-footnote">[\s\S]*?<\/details>/)?.[0]
  assert.ok(enFootnote, 'Missing collapsed planned footnote in modal')
  assert.doesNotMatch(enFootnote, /<details[^>]*\bopen\b/)
  assert.doesNotMatch(enFootnote, /<a\b|<button\b/i)
  assert.match(enFootnote, /\$29\/yr[\s\S]+\$49\/yr/)
  assert.ok(en.html.includes('cl-hp-grid is-single'))

  const zh = await renderModal({ lang: 'zh' })
  assert.match(zh.html, /16 位活跃玩家以内（含房主）/)
  assert.match(zh.html, /Google 登录/)
  assert.match(zh.html, /同一浏览器/)
  assert.match(zh.html, /仅适用于付款确认后新建的房间/)
  assert.match(zh.html, /新建房间最多 32 位活跃玩家（含房主）/)
  assert.match(zh.html, /href="\/terms#refunds">退款政策<\/a>/)
  assert.equal((zh.html.match(/class="cl-hp-card\b/g) || []).length, 1)
  assert.match(zh.html, /<details class="cl-hp-planned-footnote">/)
  assert.match(zh.html, /cl-hp-planned-body[\s\S]*\$29\/年[\s\S]*\$49\/年/)
  assert.doesNotMatch(zh.html, /cl-hp-planned-body[\s\S]*\/yr/)
})
