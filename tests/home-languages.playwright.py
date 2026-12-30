"""python tests/home-languages.playwright.py http://127.0.0.1:8787 [--shots DIR]

Run against local Wrangler with checkout disabled. No permission provider is
shipped. The granted fixture supplies only that decision, never storage or UI.
"""
import argparse
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

KEY = 'cl_locale_bar_dismissed'
PROBE = """
window.audit = {writes: [], cookies: 0};
for (const method of ['setItem', 'removeItem', 'clear']) {
  const original = Storage.prototype[method];
  Storage.prototype[method] = function (...args) {
    audit.writes.push([this === localStorage ? 'local' : 'session', method, args[0]]);
    return original.apply(this, args);
  };
}
const cookie = Object.getOwnPropertyDescriptor(Document.prototype, 'cookie');
Object.defineProperty(Document.prototype, 'cookie', {
  ...cookie, set(value) { audit.cookies++; cookie.set.call(this, value); }
});
"""


def check(page, stored=False, wrote=False):
    state = page.evaluate('''key => ({
      local: localStorage.length, value: localStorage.getItem(key), session: sessionStorage.length,
      writes: audit.writes, cookies: audit.cookies,
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth
    })''', KEY)
    assert state == dict(local=int(stored), value='1' if stored else None, session=0,
                         writes=[['local', 'setItem', KEY]] if wrote else [], cookies=0, overflow=False)
    assert not page.context.cookies()


def exercise(browser, args, width, locale, path, target, mode):
    mobile = width == 390
    granted = mode == 'granted-fixture'
    errors, requests = [], []
    with browser.new_context(locale=locale, has_touch=mobile,
                             viewport={'width': width, 'height': 844 if mobile else 900}) as ctx:
        ctx.set_default_timeout(5000)
        init = PROBE
        if mode != 'default':
            init += 'window.couchLobbyLocalePreferences = {allowStorage: () => true};'
        if mode == 'blocked':
            init += 'Storage.prototype.getItem = () => { throw new DOMException("Blocked", "SecurityError") };'
        elif mode == 'quota':
            init += 'Storage.prototype.setItem = () => { throw new DOMException("Full", "QuotaExceededError") };'
        ctx.add_init_script(init)
        ctx.on('console', lambda msg: errors.append(msg.type) if msg.type == 'error' else None)
        ctx.on('weberror', lambda _: errors.append('page error'))
        ctx.on('response', lambda r: errors.append('HTTP or Set-Cookie')
               if r.status >= 400 or r.header_value('set-cookie') else None)

        def route_request(route):
            req = route.request
            requests.append((req.resource_type, req.url))
            if (req.method != 'GET' or not req.url.startswith(args.origin + '/')
                    or req.header_value('cookie') or KEY in req.url):
                errors.append('unexpected request')
                route.abort()
            else:
                route.continue_()

        ctx.route('**/*', route_request)

        def verify(tab, step, visible):
            tab.evaluate('window.scrollTo(0, 0)')
            hint = tab.locator('#clLocaleHint aside')
            expect(hint).to_have_count(int(visible))
            if visible:
                expect(hint).to_be_in_viewport()
            if mode == 'blocked':
                assert tab.evaluate('!audit.writes.length && !audit.cookies && !localStorage.length && !sessionStorage.length')
            else:
                check(tab, stored=granted and step != 'initial', wrote=granted and step == 'closed')
            if args.shots and mode in ('default', 'granted-fixture'):
                tab.screenshot(path=args.shots / f'{mode}-{width}-{locale}-{step}.png')

        page = ctx.new_page()
        page.goto(args.origin + path, wait_until='networkidle')
        verify(page, 'initial', True)
        if granted:
            # Following the suggestion itself is not a dismissal.
            page.locator('#clLocaleHint').get_by_role('link').click()
            page.wait_for_url(args.origin + target, wait_until='networkidle')
            check(page)
            page.goto(args.origin + path, wait_until='networkidle')
            check(page)
        close = page.locator('#clLocaleHint').get_by_role('button')
        close.evaluate('button => button.click()')  # untrusted activation
        expect(close).to_be_visible()
        # Removing the bar can bring a pre-existing lazy image into view.
        lazy = page.locator('img[loading="lazy"]').evaluate_all('imgs => imgs.map(i => i.src)')
        before = len(requests)
        if mobile:
            close.tap()
        elif mode == 'quota':
            close.press('Enter')
        else:
            close.click()
        expect(page.locator('#localBrand')).to_be_focused()
        page.evaluate("dispatchEvent(new Event('languagechange'))")
        verify(page, 'closed', False)
        assert all(kind == 'image' and url in lazy for kind, url in requests[before:])
        page.reload(wait_until='networkidle')
        verify(page, 'reload', not granted)
        tab = ctx.new_page()
        tab.goto(args.origin + path, wait_until='networkidle')
        verify(tab, 'new-tab', not granted)
        nav = tab.locator('.cl-languages')
        nav.locator('summary').click()
        if mobile:
            nav.get_by_role('dialog').get_by_role('button').tap()
            expect(nav.locator('summary')).to_be_focused()
            if mode != 'blocked':
                check(tab, stored=granted)
            nav.locator('summary').tap()
        nav.locator(f'a[href="{target}"]').click()
        tab.wait_for_url(args.origin + target, wait_until='networkidle')
        verify(tab, 'switched', False)
        assert not errors, errors
        print(browser.browser_type.name, width, locale, path, mode, 'reload/new-tab hidden:', granted,
              'cookie/console errors: 0', flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('origin')
    parser.add_argument('--shots', type=Path)
    parser.add_argument('--browser', choices=['chromium', 'firefox', 'webkit'], default='chromium')
    args = parser.parse_args()
    url = urlsplit(args.origin)
    if url.hostname != '127.0.0.1' or url.scheme != 'http' or args.origin != f'http://127.0.0.1:{url.port}':
        parser.error('Use a local HTTP origin with explicit port, no trailing slash')
    with sync_playwright() as pw, getattr(pw, args.browser).launch() as browser:
        print('Browser:', browser.version, flush=True)
        for width in [1440, 390]:
            for locale, path, target in [('de-DE', '/es/', '/de/'), ('es-ES', '/de/', '/es/')]:
                for mode in ['default', 'granted-fixture']:
                    exercise(browser, args, width, locale, path, target, mode)
        for mode in ['blocked', 'quota']:
            exercise(browser, args, 1440, 'de-DE', '/es/', '/de/', mode)
