"""Run with Python Playwright against wrangler dev --local --port 8743.
Use --persist-to with a short temporary path on Windows for local Durable Object files.
Optionally supply a directory for viewport screenshots as the first argument.
"""
import json
import re
import sys
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

ORIGIN = 'http://127.0.0.1:8743'


def check(browser, lang, width, height):
    page = browser.new_page(viewport={'width': width, 'height': height}, locale='de-DE', service_workers='block')
    page.route('**/*', lambda route: route.continue_() if route.request.url.startswith(ORIGIN + '/') else route.abort())
    # The production-only analytics endpoint rejects localhost; do not send QA events.
    page.route(ORIGIN + '/api/_site/events', lambda route: route.fulfill(status=204))
    errors = []
    page.on('pageerror', lambda err: errors.append(err.name))
    page.on('console', lambda msg: errors.append(msg.type) if msg.type == 'error' else None)
    page.on('response', lambda response: errors.append(response.status) if response.status >= 400 else None)
    url = ORIGIN + ('/' if lang == 'en' else f'/{lang}/')
    response = page.goto(url, wait_until='networkidle')
    assert response.status == 200 and not response.request.redirected_from and page.url == url
    expect(page.locator('html')).to_have_attribute('lang', lang)
    page.evaluate('document.fonts.ready')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    bar = page.locator('.cl-languages')
    expect(bar.locator('a[aria-current]')).to_have_attribute('lang', lang)
    expect(bar.locator('a')).to_have_count(4)
    if len(sys.argv) > 1:
        page.screenshot(path=Path(sys.argv[1]) / f'{lang}-{width}x{height}.png')
    assert not errors, errors
    bar.locator('summary').click()
    expect(bar.locator('nav')).to_be_hidden()
    page.reload(wait_until='networkidle')
    expect(bar.locator('nav')).to_be_hidden()
    bar.locator('summary').click()
    expect(bar.locator('nav')).to_be_visible()
    if lang == 'en':
        tab = 'data-top-tab' if width > 900 else 'data-dock-tab'
        page.locator(f'[{tab}=room]').click()
        expect(page.locator('#roomView')).to_be_visible()
        expect(bar).to_be_hidden()
        page.locator(f'[{tab}=games]').click()
        expect(bar).to_be_visible()
        bar.locator('[lang=fr]').click()
        expect(page).to_have_url(ORIGIN + '/fr/')
    else:
        expect(page.locator('h1')).to_have_count(1)
        expect(page.locator('.faq details')).to_have_count(8)
        host = page.locator('#open-room')
        expect(host).to_be_in_viewport(ratio=1)
        # A failed request must not redirect; the same control must allow retry.
        page.route('**/api/room/create', lambda route: route.fulfill(json={'ok': False}), times=1)
        host.click()
        expect(page.locator('#room-status')).to_have_text(host.get_attribute('data-error'))
        assert page.url == url
        hosts = []

        def on_frame(frame):
            data = json.loads(frame)
            if data.get('type') == 'welcome' and data['role'] == 'host':
                hosts.append(data['roomCode'])

        page.on('websocket', lambda socket: socket.on('framereceived', on_frame))
        with page.expect_response('**/api/room/create') as created:
            host.click()
        assert created.value.request.method == 'POST' and created.value.status == 200
        expect(page).to_have_url(re.compile(r'/\?host=[A-HJ-NP-Z2-9]{4}$'))
        page.wait_for_load_state('networkidle')
        expect(page.locator('#roomView')).to_be_visible()
        expect(bar).to_have_count(0)
        page.wait_for_function("() => CL_LIVE.getStatus().transport === 'ws' && CL_LIVE.getStatus().connected", timeout=8000)
        code = page.url.split('host=')[1]
        assert code in hosts, 'No WebSocket welcome for this host and room'
        info = page.request.get(f'{ORIGIN}/api/room/{code}/info').json()
        assert info['roomCode'] == code and info['playerCount'] == 1
    assert not errors, errors
    page.close()
    print(lang, width, height, 'passed')


if __name__ == '__main__':
    with sync_playwright() as pw:
        chromium = pw.chromium.launch()
        for viewport in [(1440, 900), (390, 844)]:
            for language in ['fr', 'ja', 'pt', 'en']:
                check(chromium, language, *viewport)
        chromium.close()
