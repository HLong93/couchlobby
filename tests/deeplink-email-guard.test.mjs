// node --experimental-strip-types --test tests/deeplink-email-guard.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { load } from '../scripts/local-worker.mjs'

const indexHtml = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8')
const lobbySrc = readFileSync(new URL('../public/js/lobby.js', import.meta.url), 'utf8')
const emailReportSrc = readFileSync(new URL('../public/js/email-report.js', import.meta.url), 'utf8')
const designCss = readFileSync(new URL('../public/css/design-system.css', import.meta.url), 'utf8')

test('SSR game deep-links render stage-ready shell with hidden lobby, matching stage theme, and readable content', async () => {
  const cases = [
    ['/word-mole', 'E01', 'noir', 'noir-felt', 'Word Mole'],
    ['/daily-stars', 'E09', 'paper', 'morning-paper', 'Daily Stars'],
    ['/quiz-showdown', 'E05', 'velvet', 'broadcast-neon', 'Relay Trivia'],
  ]
  for (const [path, engine, stageTheme, world, expectedTitle] of cases) {
    const res = await load(path)
    assert.equal(res.status, 200, path)
    const html = await res.text()
    assert.match(
      html,
      new RegExp(`<body[^>]*class="[^"]*\\bis-in-stage\\b[^"]*"[^>]*data-stage-theme="${stageTheme}"[^>]*data-world="${world}"`),
      `${path}: body should start in stage mode with matching theme/world`,
    )
    assert.match(html, /<main id="lobbyView" style="display:none;"><\/main>/, `${path}: #lobbyView must start hidden`)
    assert.match(
      html,
      new RegExp(`<section[^>]*id="stageView"[^>]*data-engine="${engine}"[^>]*data-stage-theme="${stageTheme}"[^>]*data-world="${world}"`),
      `${path}: #stageView must carry SSR engine/theme/world attributes`,
    )
    assert.doesNotMatch(html, /id="stageView"[^>]*style="display:none;"/, `${path}: #stageView must be visible in SSR`)
    assert.match(html, new RegExp(`<h1 id="gameTitle">${expectedTitle}</h1>`), `${path}: single SSR H1 preserved`)
    assert.match(html, /<div id="gameMeta">[^<]+<\/div>/, `${path}: #gameMeta pre-populated to prevent header height jump`)
  }
  const wmHtml = await (await load('/word-mole')).text()
  assert.match(wmHtml, /<div id="playArea"><article class="cl-game-index">/, '/word-mole preserves readable SSR guide in #playArea')
})

test('homepage shell avoids empty hero mount above #clApp and reserves stable chrome geometry', async () => {
  const html = await (await load('/')).text()
  const cinemaIdx = html.indexOf('id="clCinemaHeroMount"')
  const appIdx = html.indexOf('id="clApp"')
  assert.ok(appIdx > 0, 'homepage must contain #clApp')
  assert.ok(cinemaIdx === -1 || cinemaIdx > appIdx, 'empty #clCinemaHeroMount must not sit above #clApp and push it down on hydration')
  assert.match(html, /<link rel="preload" as="font" type="font\/woff2" href="\/fonts\/fraunces-latin\.woff2" crossorigin>/i)
  assert.match(html, /<link rel="preload" as="font" type="font\/woff2" href="\/fonts\/plus-jakarta-latin\.woff2" crossorigin>/i)
  assert.match(designCss, /\.cl-bottom-dock:empty\s*\{\s*display:\s*none\s*!important;\s*\}/)
  assert.match(designCss, /#clTopbar \.cl-topbar-right:not\(:has\(\.purchase-nav\)\)/)
  assert.match(designCss, /\.cl-table-surface:has\(\.cl-game-index\)/)
})

test('lobby.js dispatches boot deep links before fallback lobby render, preserves SSR while loading, and recovers on load failure', () => {
  const tail = lobbySrc.slice(-750)
  const themeIdx = tail.indexOf('document.documentElement.dataset.theme = state.theme')
  const deepIdx = tail.indexOf('handleBootDeepLinks()')
  const renderIdx = tail.indexOf('renderAll()')
  assert.ok(themeIdx >= 0 && themeIdx < deepIdx, 'saved hub theme must be applied before boot deep-link dispatch')
  assert.ok(deepIdx > 0 && renderIdx > deepIdx, 'handleBootDeepLinks() must run before fallback renderAll()')
  assert.match(tail, /if\s*\(\s*!handleBootDeepLinks\(\)\s*\)/, 'renderAll() should only run when no boot deep link dispatched a view')

  const launchStart = lobbySrc.indexOf('function launchGame(')
  const launchSlice = lobbySrc.slice(launchStart, launchStart + 4800)
  assert.match(launchSlice, /launchToken/, 'launchGame must guard against stale async chunk completions')
  assert.match(launchSlice, /prepareBootStage|preserveSsr/, 'launchGame must keep SSR stage intact while lazy chunks load')
  assert.match(launchSlice, /btnStageRetry/, 'launchGame must render retry recovery UI when lazy chunk load fails')
  assert.match(launchSlice, /btnStageBackToLobby/, 'launchGame failure UI must offer return to lobby')
})

test('email form starts safely disabled against click and implicit Enter submit until email-report.js binds', () => {
  const formTag = indexHtml.match(/<form[^>]*id="clEmailGuideForm"[^>]*>/)?.[0]
  assert.ok(formTag, 'Missing #clEmailGuideForm')
  assert.match(formTag, /data-email-ready="0"/, 'Form must declare data-email-ready="0" initially')
  assert.match(formTag, /onsubmit="return false"/, 'Form must block native submission before JS binds')

  const btnTag = indexHtml.match(/<button[^>]*id="clEmailGuideSubmit"[^>]*>/)?.[0]
  assert.ok(btnTag, 'Missing #clEmailGuideSubmit')
  assert.match(btnTag, /\bdisabled\b/, 'Submit button must start disabled until JS binds')
  assert.match(indexHtml, /getElementById\('clEmailGuideForm'\)[\s\S]*addEventListener\('submit'[\s\S]*data-email-ready/, 'Inline capture guard must block early implicit submit')
  assert.match(indexHtml, /\/js\/email-report\.js\?v=3/, 'email-report.js cache version bumped')
  assert.match(indexHtml, /\/js\/lobby\.js\?v=22/, 'lobby.js cache version bumped')
  assert.match(indexHtml, /\/css\/design-system\.css\?v=22/, 'design-system.css cache version bumped')
})

test('email-report.js enables form only after binding, blocks invalid/duplicate submits, and recovers from 503 to 200', async () => {
  const listeners = {}
  const attrs = { 'data-email-ready': '0', onsubmit: 'return false' }
  const btnAttrs = { 'aria-disabled': 'true' }
  const emailInput = { value: '', focus() {} }
  const hpInput = { value: '' }
  const optIn = { checked: false }
  const submitBtn = {
    disabled: true,
    textContent: 'Send Guide & Link',
    setAttribute(k, v) { btnAttrs[k] = String(v) },
    removeAttribute(k) { delete btnAttrs[k] },
  }
  const statusChildren = []
  const statusEl = {
    className: '',
    set textContent(v) { statusChildren.length = 0; if (v) statusChildren.push(v) },
    appendChild(node) { statusChildren.push(node) },
  }
  const form = {
    onsubmit: () => false,
    addEventListener(ev, fn) { listeners[ev] = fn },
    setAttribute(k, v) { attrs[k] = String(v) },
    getAttribute(k) { return attrs[k] ?? null },
    removeAttribute(k) { delete attrs[k] },
  }
  const elements = {
    clEmailGuideForm: form,
    clEmailGuideInput: emailInput,
    clEmailGuideWebsite: hpInput,
    clEmailGuideOptIn: optIn,
    clEmailGuideSubmit: submitBtn,
    clEmailGuideStatus: statusEl,
  }

  let fetchCalls = []
  let pendingResolve = null
  let nextStatus = 200

  const sandbox = {
    document: {
      readyState: 'complete',
      getElementById: id => elements[id] || null,
      createTextNode: text => ({ text }),
      createElement: tag => ({ tag }),
    },
    location: { pathname: '/' },
    fetch: (url, init) => {
      fetchCalls.push({ url, headers: init.headers, body: JSON.parse(init.body) })
      return new Promise(resolve => {
        pendingResolve = () => resolve({
          ok: nextStatus >= 200 && nextStatus < 300,
          status: nextStatus,
          json: async () => nextStatus === 503
            ? { ok: false, error: 'Service temporarily unavailable.' }
            : { ok: true, persisted: true, emailed: false, hostUrl: 'https://couchlobby.com/?host=K7NP' },
        })
      })
    },
  }

  runInNewContext(emailReportSrc, sandbox)

  // Bound and unlocked
  assert.equal(typeof listeners.submit, 'function')
  assert.equal(attrs['data-email-ready'], '1')
  assert.equal(attrs.onsubmit, undefined)
  assert.equal(form.onsubmit, null)
  assert.equal(submitBtn.disabled, false)
  assert.equal(btnAttrs['aria-disabled'], undefined)

  // Invalid email: 0 fetch calls
  emailInput.value = 'bad-email'
  listeners.submit({ preventDefault() {} })
  assert.equal(fetchCalls.length, 0)
  assert.match(statusEl.className, /is-error/)

  // Valid submit + rapid double-click / Enter while in-flight: still only 1 fetch
  emailInput.value = 'qa-unit@example.test'
  listeners.submit({ preventDefault() {} })
  listeners.submit({ preventDefault() {} })
  listeners.submit({ preventDefault() {} })
  assert.equal(fetchCalls.length, 1, 'rapid repeat submits must not fire duplicate fetch requests')
  assert.equal(fetchCalls[0].headers['Content-Type'], 'application/json')
  assert.equal(fetchCalls[0].body.marketing_opt_in, false)
  assert.equal(submitBtn.disabled, true)

  // Resolve 503 -> error state, re-enabled for retry
  nextStatus = 503
  pendingResolve()
  await new Promise(r => setTimeout(r, 10))
  assert.match(statusEl.className, /is-error/)
  assert.equal(submitBtn.disabled, false)
  assert.equal(emailInput.value, 'qa-unit@example.test', 'keep email input value so user can retry after 503')

  // Retry -> 200 success
  nextStatus = 200
  listeners.submit({ preventDefault() {} })
  assert.equal(fetchCalls.length, 2)
  pendingResolve()
  await new Promise(r => setTimeout(r, 10))
  assert.match(statusEl.className, /is-ok/)
  assert.equal(emailInput.value, '')
  assert.equal(submitBtn.disabled, false)
})

test('email-report.js blocks native typeMismatch and illegal domain labels before fetch, recovers on valid email, and preserves honeypot', async () => {
  const listeners = {}
  const attrs = { 'data-email-ready': '0', onsubmit: 'return false' }
  const btnAttrs = { 'aria-disabled': 'true' }
  const inputAttrs = {}
  let focusCalls = 0
  const emailInput = {
    value: '',
    validity: { valid: true, typeMismatch: false, valueMissing: false, badInput: false },
    checkValidity() { return this.validity.valid },
    focus() { focusCalls++ },
    setAttribute(k, v) { inputAttrs[k] = String(v) },
    removeAttribute(k) { delete inputAttrs[k] },
  }
  const hpInput = { value: '' }
  const optIn = { checked: false }
  const submitBtn = {
    disabled: true,
    textContent: 'Send Guide & Link',
    setAttribute(k, v) { btnAttrs[k] = String(v) },
    removeAttribute(k) { delete btnAttrs[k] },
  }
  const statusChildren = []
  const statusEl = {
    className: '',
    set textContent(v) { statusChildren.length = 0; if (v) statusChildren.push(v) },
    appendChild(node) { statusChildren.push(node) },
  }
  const form = {
    onsubmit: () => false,
    addEventListener(ev, fn) { listeners[ev] = fn },
    setAttribute(k, v) { attrs[k] = String(v) },
    getAttribute(k) { return attrs[k] ?? null },
    removeAttribute(k) { delete attrs[k] },
  }
  const elements = {
    clEmailGuideForm: form,
    clEmailGuideInput: emailInput,
    clEmailGuideWebsite: hpInput,
    clEmailGuideOptIn: optIn,
    clEmailGuideSubmit: submitBtn,
    clEmailGuideStatus: statusEl,
  }

  const fetchCalls = []
  const sandbox = {
    document: {
      readyState: 'complete',
      getElementById: id => elements[id] || null,
      createTextNode: text => ({ text }),
      createElement: tag => ({ tag }),
    },
    location: { pathname: '/' },
    fetch: async (url, init) => {
      fetchCalls.push({ url, headers: init.headers, body: JSON.parse(init.body) })
      return {
        ok: true,
        status: 200,
        json: async () => ({ ok: true, persisted: true, emailed: false, hostUrl: 'https://couchlobby.com/?host=K7NP' }),
      }
    },
  }

  runInNewContext(emailReportSrc, sandbox)

  let prevented = 0
  const submit = () => listeners.submit({ preventDefault() { prevented++ } })

  // Native typeMismatch with illegal domain labels must be blocked before fetch
  for (const bad of ['qa@-bad.invalid', 'qa@bad_.invalid', 'qa@bad..invalid']) {
    emailInput.value = bad
    emailInput.validity = { valid: false, typeMismatch: true, valueMissing: false, badInput: false }
    submit()
    assert.equal(fetchCalls.length, 0, `${bad} with native typeMismatch must not trigger fetch`)
    assert.match(statusEl.className, /is-error/, `${bad} must show error status`)
    assert.equal(inputAttrs['aria-invalid'], 'true', `${bad} must mark email input aria-invalid`)
    assert.equal(submitBtn.disabled, false, `${bad} must keep submit button usable for correction`)
  }
  assert.equal(prevented, 3, 'preventDefault must run on every blocked submit')
  assert.equal(focusCalls, 3, 'invalid submit must return focus to email input')

  // Even if custom regex alone would accept the string, native typeMismatch must still block fetch
  emailInput.value = 'qa@bad.invalid'
  emailInput.validity = { valid: false, typeMismatch: true, valueMissing: false, badInput: false }
  submit()
  assert.equal(fetchCalls.length, 0, 'native typeMismatch alone must block fetch before submission')
  assert.match(statusEl.className, /is-error/)

  // Illegal domain labels must also be rejected when validity is absent (e.g., stripped DOM/unit mock)
  const savedValidity = emailInput.validity
  const savedCheckValidity = emailInput.checkValidity
  delete emailInput.validity
  delete emailInput.checkValidity
  for (const bad of ['qa@-bad.invalid', 'qa@bad-.invalid', 'qa@bad_.invalid', 'qa@bad..invalid']) {
    emailInput.value = bad
    submit()
    assert.equal(fetchCalls.length, 0, `${bad} must be rejected by domain-label validation even without native validity`)
    assert.match(statusEl.className, /is-error/)
  }

  // Recovering to valid email sends exactly one JSON POST
  emailInput.validity = { ...savedValidity, valid: true, typeMismatch: false, valueMissing: false, badInput: false }
  emailInput.checkValidity = savedCheckValidity
  emailInput.value = 'qa@bad.invalid'
  submit()
  await new Promise(r => setTimeout(r, 10))
  assert.equal(fetchCalls.length, 1, 'valid email after error recovery must send exactly one fetch')
  assert.equal(fetchCalls[0].url, '/api/email-report')
  assert.equal(fetchCalls[0].headers['Content-Type'], 'application/json')
  assert.equal(fetchCalls[0].body.email, 'qa@bad.invalid')
  assert.equal(fetchCalls[0].body.marketing_opt_in, false)
  assert.match(statusEl.className, /is-ok/)
  assert.equal(inputAttrs['aria-invalid'], undefined)
  assert.equal(emailInput.value, '')
  assert.equal(submitBtn.disabled, false)

  // Honeypot bypasses client email error so bot submits silently to server
  emailInput.value = 'qa@-bad.invalid'
  emailInput.validity = { valid: false, typeMismatch: true, valueMissing: false, badInput: false }
  hpInput.value = 'https://spam.invalid'
  submit()
  await new Promise(r => setTimeout(r, 10))
  assert.equal(fetchCalls.length, 2, 'honeypot submit must still reach /api/email-report')
  assert.equal(fetchCalls[1].body.website, 'https://spam.invalid')
})
