"""Python Playwright smoke test. Start Wrangler with:
wrangler dev --local --port 8743 --name cl --persist-to .dry-run/d --var ENVIRONMENT:local --var WAFFO_CHECKOUT:{}
The short local paths leave room for Durable Object filenames on Windows.
"""
from playwright.sync_api import sync_playwright

ORIGIN = 'http://127.0.0.1:8743'
URL = ORIGIN + '/icebreaker-wheel/'


def check(browser, width, height):
    mobile = width < 720
    page = browser.new_page(viewport={'width': width, 'height': height},
                            reduced_motion='reduce' if mobile else 'no-preference',
                            permissions=['clipboard-read', 'clipboard-write'])
    errors, requests = [], []
    page.on('pageerror', lambda exc: errors.append(str(exc)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    page.on('requestfailed', lambda req: errors.append(req.url))
    page.on('response', lambda res: errors.append(res.url) if res.status >= 400 else None)
    page.on('request', lambda req: requests.append(req.url))
    page.route('**/*', lambda r: r.continue_() if r.request.url.startswith(ORIGIN + '/') else r.abort())
    page.clock.install()
    page.goto(URL + '?from=local#demo', wait_until='networkidle')
    page.clock.pause_at(page.evaluate('Date.now() + 1000') / 1000)
    page.set_default_timeout(4000)
    find = page.locator

    def fits():
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        assert not errors, errors

    fits()
    assert find('h1').count() == 1 and find('#next').is_hidden()
    assert find('#disc span').count() == 16
    duration = find('#disc').evaluate('(el) => getComputedStyle(el).transitionDuration')
    assert (duration == '0s') == mobile
    for topic in find('#topics label').all():
        topic.click()
        assert find('#topics :checked').input_value() == topic.inner_text().strip()
    find('#unique').uncheck()
    find('#unique').check()
    find('#edit').click()
    custom = '<b>Which snack would you pick?</b>'
    for text in ['Remove me', custom]:
        find('#draft').fill(text)
        find('#draft').press('Enter')
    find('#list button').first.click()
    assert find('#list li').count() == 17 and not find('#list b').count()
    find('#draft').fill(custom)
    find('#draft').press('Enter')
    assert 'already' in find('#error').inner_text()
    fits()
    page.keyboard.press('Escape')
    find('#spin').focus()
    page.keyboard.press('Enter')
    assert find('#pause').evaluate('e => e === document.activeElement')
    assert find('#question').inner_text() == custom and not find('#question b').count()
    assert find('#clock').inner_text() == '01:30'
    find('#copy').click()
    assert page.evaluate('navigator.clipboard.readText()') == custom
    find('#share').click()
    assert page.evaluate('navigator.clipboard.readText()') == URL
    find('#skip').click()
    assert find('#skip').is_disabled() and find('#question').inner_text() != custom
    page.clock.run_for(20000)
    page.evaluate('''() => {
      Object.defineProperty(document, 'hidden', {value:true, configurable:true});
      document.dispatchEvent(new Event('visibilitychange'));
      delete document.hidden;
    }''')
    page.clock.fast_forward(60000)
    assert find('#clock').inner_text() == '01:10' and find('#pause').inner_text() == 'Resume'
    find('#pause').click()
    page.clock.run_for(10000)
    assert find('#step').inner_text() == 'Turn 2 of 3' and find('#skip').is_enabled()
    page.clock.run_for(30000)
    assert find('#step').inner_text() == 'Turn 3 of 3' and find('#next').is_hidden()
    page.clock.run_for(30000)
    assert find('#next').is_visible() and find('#clock').inner_text() == '00:00'
    assert [a.get_attribute('href') for a in find('#next a').all()] == ['/', '/?pass=weekend']
    fits()
    find('#spin').click()
    assert find('#next').is_hidden()
    page.evaluate("Object.defineProperty(navigator, 'clipboard', {value:undefined})")
    find('#copy').click()
    assert find('#manual textarea').input_value() == find('#question').inner_text()
    page.keyboard.press('Escape')
    find('#end').click()
    page.clock.fast_forward(100000)
    assert find('#next').is_hidden() and find('#step').inner_text() == 'Ended early'
    page.clock.resume()
    page.reload(wait_until='networkidle')
    find('#topics label').last.click()
    find('#edit').click()
    assert find('#list li').count() == 16 and custom not in find('#list').inner_text()
    assert all('/api/' not in url and 'snack' not in url for url in requests)
    fits()
    page.close()
    print(f'Icebreaker Wheel passed {width}x{height}: {len(requests)} requests including reload, no errors')


def check_routes(browser):
    page = browser.new_page()
    page.goto(URL)

    def get(path):
        return page.request.get(ORIGIN + path, max_redirects=0)

    for path in ['/unknown-page', '/icebreaker-wheel/missing', '/js/missing.js?v=1']:
        assert get(path).status == 404, path
    for path in ['/category-sprint', '/category-sprint/rules', '/room/ABCD', '/join/ABCD', '/tv']:
        assert get(path).status == 200, path
    room = get('/api/room/create').json()
    code = room['roomCode']
    assert get(f'/api/room/{code}/info').json()['roomCode'] == code
    assert get(f'/api/room/{code}/ws').status == 426
    assert room['wsUrl'] == f"{ORIGIN.replace('http:', 'ws:')}/api/room/{code}/ws"
    welcome = page.evaluate('''url => new Promise((resolve, reject) => {
      const ws = new WebSocket(url);
      const timeout = setTimeout(() => reject(Error('No room welcome')), 5000);
      ws.onerror = () => reject(Error('WebSocket failed'));
      ws.onmessage = event => {
        const data = JSON.parse(event.data);
        if (data.type !== 'welcome') return;
        clearTimeout(timeout);
        ws.close();
        resolve(data.roomCode);
      };
    })''', room['wsUrl'])
    assert welcome == code
    page.close()
    print('Local routes and real room WebSocket welcome passed')


if __name__ == '__main__':
    with sync_playwright() as pw:
        chromium = pw.chromium.launch()
        for size in [(1440, 900), (390, 844)]:
            check(chromium, *size)
        check_routes(chromium)
        chromium.close()
