// Run `npx playwright install chromium` once, then `npm run test:lobby`.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { load, origin } from './local-worker.mjs'

const paths = ['/lucky-seven', '/bluff-deck', '/climb-rank', '/quick-ten', '/bracket-board',
  '/party-games-for-4-players/', '/party-games-for-6-to-10-players/', '/remote-team-icebreaker-games/',
  '/zoom-party-games/', '/discord-voice-call-games/', '/icebreaker-games-for-work/', '/party-games-for-large-groups/',
  '/online-games-for-couples/', '/family-game-night-online/', '/college-dorm-party-games/']

async function check(page, label) {
  const result = await page.evaluate(paths => {
    const anchors = [...document.querySelectorAll('a[href]')]
    const counts = paths.map(path => anchors.filter(a => {
      if (a.href !== location.origin + path || a.tabIndex < 0 || !a.innerText.trim() ||
          a.closest('[inert], [aria-hidden="true"], button, [role="button"]') ||
          !a.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false
      const rect = a.getBoundingClientRect()
      a.focus({ preventScroll: true })
      return rect.width > 0 && rect.height > 0 && document.activeElement === a
    }).length)
    return { counts, headings: document.querySelectorAll('h1').length,
      overflow: document.documentElement.scrollWidth - innerWidth }
  }, paths)
  console.log(label, `${result.counts.filter(Boolean).length}/${paths.length}`, result)
  assert.deepEqual(result.counts, paths.map(() => 1), label)
  assert.equal(result.headings, 1)
  assert.ok(result.overflow <= 0)
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
try {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    for (const javaScriptEnabled of [false, true]) {
      const mobile = viewport.width === 390
      const page = await browser.newPage({ viewport, javaScriptEnabled, isMobile: mobile, hasTouch: mobile, serviceWorkers: 'block' })
      try {
        await page.route('**/*', async route => {
          const url = new URL(route.request().url())
          if (url.origin !== origin || route.request().method() !== 'GET') return route.abort()
          const response = await load(url.pathname + url.search)
          await route.fulfill({ status: response.status, headers: Object.fromEntries(response.headers), body: Buffer.from(await response.arrayBuffer()) })
        })
        await page.goto(origin + '/')
        const label = `${viewport.width} JS=${javaScriptEnabled}`
        const sort = page.locator('#lobbyBody #ddSortBtn')
        if (javaScriptEnabled) await sort.waitFor({ state: 'attached' })
        await check(page, label)
        if (javaScriptEnabled) {
          await sort.evaluate(button => button.click())
          assert.equal(await sort.getAttribute('aria-expanded'), 'true')
          await check(page, label + ' redraw')
          await sort.evaluate(button => button.click())
          await page.locator('[data-daily-launch]:visible').first().click({ timeout: 5000 })
          await page.locator('body.is-in-stage #playArea > *').first().waitFor({ state: 'attached', timeout: 5000 })
          await page.locator('#btnBack').click({ timeout: 5000 })
          await page.locator('.cl-salon-h1').waitFor({ timeout: 5000 })
          await check(page, label + ' return from card')
          await page.locator('a[href="/lucky-seven"]').press('Enter')
          await page.waitForURL(origin + '/lucky-seven', { timeout: 5000 })
          await page.locator('body.is-in-stage #playArea > *').first().waitFor({ state: 'attached', timeout: 5000 })
          assert.equal(await page.locator('h1').count(), 1)
        }
      } catch (error) {
        console.error(error)
        process.exitCode = 1
      } finally { await page.close() }
    }
  }
} finally { await browser.close() }
