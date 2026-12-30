// node --experimental-strip-types --test tests/site-version-id.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import worker from '../worker/index.ts'
import { resolveSiteVersionId } from '../worker/site-events.ts'

const origin = 'https://couchlobby.com'
const home = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8')
const measurementSource = readFileSync(new URL('../public/js/site-measurement.js', import.meta.url), 'utf8')

const assets = {
  fetch: async request => {
    const path = new URL(request.url).pathname
    if (path === '/index.html' || path === '/') return new Response(home, { headers: { 'content-type': 'text/html; charset=utf-8' } })
    return new Response(null, { status: 404 })
  },
}

const load = (path, env = {}, init = {}) =>
  worker.fetch(new Request(origin + path, init), { ASSETS: assets, ...env })

test('resolveSiteVersionId prefers explicit SHIPSITE_VERSION_ID, derives ver_<12> from CF_VERSION_METADATA, and returns undefined on empty env', () => {
  assert.equal(resolveSiteVersionId({}), undefined)
  assert.equal(resolveSiteVersionId({ SHIPSITE_VERSION_ID: 'ver_release_20261230' }), 'ver_release_20261230')
  assert.equal(
    resolveSiteVersionId({ CF_VERSION_METADATA: { id: 'e4a694cf-a7a9-48e2-a318-7e17a39c4f2a' } }),
    'ver_e4a694cfa7a9'
  )
  assert.equal(
    resolveSiteVersionId({
      SHIPSITE_VERSION_ID: 'ver_explicit_1',
      CF_VERSION_METADATA: { id: 'e4a694cf-a7a9-48e2-a318-7e17a39c4f2a' },
    }),
    'ver_explicit_1'
  )
  assert.equal(resolveSiteVersionId({ SHIPSITE_VERSION_ID: '../invalid' }), undefined)
})

test('HTML responses stamp data-shipsite-version-id across lobby, editorial, and localized pages without touching /embed/icebreaker/ or 404s', async () => {
  const routes = ['/', '/pricing', '/vs-jackbox/', '/help/', '/for-remote-teams/', '/methodology/', '/es/', '/de/', '/fr/', '/ja/', '/pt/']
  for (const path of routes) {
    const html = await (await load(path)).text()
    assert.match(html, /<html\b[^>]*data-shipsite-version-id="ver_cl_b2"/, path)
  }

  const cfHtml = await (await load('/', {
    CF_VERSION_METADATA: { id: 'e4a694cf-a7a9-48e2-a318-7e17a39c4f2a' },
  })).text()
  assert.match(cfHtml, /<html\b[^>]*data-shipsite-version-id="ver_e4a694cfa7a9"/)

  const explicitHtml = await (await load('/pricing', { SHIPSITE_VERSION_ID: 'ver_custom_42' })).text()
  assert.match(explicitHtml, /<html\b[^>]*data-shipsite-version-id="ver_custom_42"/)

  // Standalone sandboxed embed card keeps byte-exact CSP hashes and zero measurement attributes.
  const embedHtml = await (await load('/embed/icebreaker/', { SHIPSITE_VERSION_ID: 'ver_custom_42' })).text()
  assert.doesNotMatch(embedHtml, /data-shipsite-version-id/)

  // 404 responses and HEAD responses remain clean.
  const missing = await load('/definitely-not-a-page', { SHIPSITE_VERSION_ID: 'ver_custom_42' })
  assert.equal(missing.status, 404)
  assert.doesNotMatch(await missing.text(), /data-shipsite-version-id/)
  const head = await load('/', { SHIPSITE_VERSION_ID: 'ver_custom_42' }, { method: 'HEAD' })
  assert.equal(head.status, 200)
  assert.equal(await head.text(), '')
})

test('handleSiteEvent stamps runtime site_version_id when omitted, honors valid client values, rejects invalid values, and preserves empty-env behavior', async () => {
  const recorded = []
  const DB = {
    prepare(sql) {
      return {
        bind(...values) {
          return {
            async run() {
              recorded.push({ sql, values })
              return { success: true }
            },
          }
        },
      }
    },
  }

  const postEvent = (payload, extraEnv = {}) => worker.fetch(new Request(origin + '/api/_site/events', {
    method: 'POST',
    headers: {
      origin,
      host: 'couchlobby.com',
      'sec-fetch-site': 'same-origin',
      'content-type': 'application/json',
      'cf-connecting-ip': '198.51.100.77',
    },
    body: JSON.stringify(payload),
  }), { DB, ENVIRONMENT: 'production', ...extraEnv })

  // 1. Omitted site_version_id + CF_VERSION_METADATA -> stamped server-side.
  const r1 = await postEvent({ name: 'page_view', path: '/vs-jackbox/', props: {}, sid: '' }, {
    CF_VERSION_METADATA: { id: 'e4a694cf-a7a9-48e2-a318-7e17a39c4f2a' },
  })
  assert.equal(r1.status, 204)
  assert.equal(JSON.parse(recorded.at(-1).values[3]).site_version_id, 'ver_e4a694cfa7a9')

  // 2. Omitted site_version_id + SHIPSITE_VERSION_ID -> explicit env wins.
  const r2 = await postEvent({ name: 'page_view', path: '/de/', props: {}, sid: '' }, {
    SHIPSITE_VERSION_ID: 'ver_cl_explicit',
    CF_VERSION_METADATA: { id: 'e4a694cf-a7a9-48e2-a318-7e17a39c4f2a' },
  })
  assert.equal(r2.status, 204)
  assert.equal(JSON.parse(recorded.at(-1).values[3]).site_version_id, 'ver_cl_explicit')

  // 3. Valid client-supplied site_version_id -> preserved as sent.
  const r3 = await postEvent({ name: 'page_view', path: '/', props: { site_version_id: 'ver_from_dom' }, sid: '' }, {
    CF_VERSION_METADATA: { id: 'e4a694cf-a7a9-48e2-a318-7e17a39c4f2a' },
  })
  assert.equal(r3.status, 204)
  assert.equal(JSON.parse(recorded.at(-1).values[3]).site_version_id, 'ver_from_dom')

  // 4. Invalid client-supplied site_version_id -> still rejected with 400.
  const r4 = await postEvent({ name: 'page_view', path: '/', props: { site_version_id: '../bad' }, sid: '' }, {
    CF_VERSION_METADATA: { id: 'e4a694cf-a7a9-48e2-a318-7e17a39c4f2a' },
  })
  assert.equal(r4.status, 400)

  // 5. Empty version env -> site_version_id omitted cleanly.
  const r5 = await postEvent({ name: 'page_view', path: '/help/', props: {}, sid: '' })
  assert.equal(r5.status, 204)
  assert.equal('site_version_id' in JSON.parse(recorded.at(-1).values[3]), false)
})

test('client site-measurement.js reads documentElement.dataset.shipsiteVersionId and forwards it in event props', () => {
  const sent = []
  const document = {
    readyState: 'complete',
    referrer: '',
    scripts: [],
    documentElement: { dataset: { shipsiteVersionId: 'ver_e4a694cfa7a9' } },
    head: { appendChild() {} },
    querySelector: () => null,
    createElement: () => ({ setAttribute() {} }),
    addEventListener() {},
  }
  const window = {
    addEventListener() {},
    location: { origin, protocol: 'https:', hostname: 'couchlobby.com', pathname: '/', search: '' },
    navigator: { webdriver: false, globalPrivacyControl: false, doNotTrack: null },
    document,
    fetch: async (url, init) => {
      sent.push({ url, body: JSON.parse(init.body) })
      return { ok: true }
    },
  }
  runInNewContext(measurementSource, {
    window,
    document,
    location: window.location,
    navigator: window.navigator,
    fetch: window.fetch,
    URL,
    URLSearchParams,
    Set,
    Array,
    Object,
    Date,
    String,
  })
  assert.equal(sent.length, 1)
  assert.equal(sent[0].url, '/api/_site/events')
  assert.equal(sent[0].body.name, 'page_view')
  assert.equal(sent[0].body.props.site_version_id, 'ver_e4a694cfa7a9')
})
