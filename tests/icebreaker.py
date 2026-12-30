"""Run with Python Playwright against wrangler dev --local --port 8743 --no-live-reload."""
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

ORIGIN = 'http://127.0.0.1:8743'
BLOG = 'http://localhost:8743/blog'
CARD = '/embed/icebreaker/'
EVIDENCE = Path('.dry-run/icebreaker')


def visit(page, url):
    response = page.goto(url, wait_until='networkidle')
    assert response.status == 200 and 'set-cookie' not in response.headers
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')


def exercise(browser):
    context = browser.new_context(permissions=['clipboard-write'])
    page = context.new_page()
    page.set_default_timeout(5000)
    errors, requests = [], []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    page.on('request', lambda req: requests.append(req.url))
    page.route('**/*', lambda route: route.continue_() if route.request.url.startswith(ORIGIN + '/') else route.abort())
    for width, height in [(1440, 900), (390, 844)]:
        page.set_viewport_size({'width': width, 'height': height})
        for path, name in [(CARD, 'icebreaker'), ('/methodology/', 'methodology')]:
            requests.clear()
            visit(page, ORIGIN + path)
            assert requests == [ORIGIN + path], requests
            expect(page.locator('h1')).to_have_count(1)
            page.screenshot(path=EVIDENCE / f'{name}-{width}.png')
            if path == CARD:
                initial = page.locator('#question').inner_text()
                page.locator('summary').press('Enter')
                expect(page.locator('#follow')).to_be_visible()
                page.locator('#next').press('Enter')
                expect(page.locator('#question')).not_to_have_text(initial)
                expect(page.locator('#follow')).to_be_hidden()
                page.locator('#copy-question').click()
                expect(page.locator('#question-status')).to_have_text('Question copied.')
                page.locator('#credit').uncheck()
                expect(page.locator('#brand')).not_to_be_visible()
                assert '#credit=off' in page.locator('#code').input_value()
                page.locator('#credit').check()
                page.locator('#copy-html').click()
                expect(page.locator('#html-status')).to_contain_text('Copied.')
                snippet = page.locator('#code').input_value()
                assert 'https://couchlobby.com/embed/icebreaker/"' in snippet
                assert requests == [ORIGIN + path]
            print(name, width, 'passed')

    # Keep the generated sandbox, Permissions Policy and dimensions intact. Change only the host.
    snippet = snippet.replace('https://couchlobby.com', ORIGIN)
    page.route(BLOG, lambda route: route.fulfill(content_type='text/html', body=(
        '<!doctype html><meta charset="utf-8"><title>Meeting agenda</title>'
        '<article style="width:320px;margin:auto">' + snippet + '</article>')))
    requests.clear()
    visit(page, BLOG)
    frame = page.frames[-1]
    assert frame.url == ORIGIN + CARD
    assert frame.evaluate('innerWidth === 320 && document.documentElement.scrollWidth <= innerWidth')
    expect(frame.locator('#install')).to_be_hidden()
    expect(frame.locator('#brand')).to_be_visible()
    frame.locator('summary').click()
    frame.locator('#copy-question').click()
    expect(frame.locator('#question-status')).to_have_text('Question copied.')
    assert frame.evaluate('document.documentElement.scrollHeight <= innerHeight')
    page.locator('iframe').screenshot(path=EVIDENCE / 'iframe-320.png')
    frame.locator('#open-embed').click()
    expect(frame.locator('#back')).to_be_focused()
    frame.locator('#copy-html').click()
    expect(frame.locator('#html-status')).to_contain_text('Copied.')
    page.locator('iframe').screenshot(path=EVIDENCE / 'iframe-code-320.png')
    frame.locator('#back').click()
    expect(frame.locator('#open-embed')).to_be_focused()
    expect(frame.locator('#follow')).to_be_visible()
    # Check the longest rendered pair, not just whichever card is due today.
    assert frame.evaluate('''() => deck.every((_, i) => {
        show(i, true);
        document.querySelector('details').open = true;
        const root = document.documentElement;
        return root.scrollHeight <= innerHeight && root.scrollWidth <= innerWidth;
    })''')
    assert requests == [BLOG, ORIGIN + CARD], requests
    visit(page, ORIGIN + CARD + '#credit=off')
    expect(page.locator('#brand')).to_have_count(0)
    expect(page.locator('#credit')).not_to_be_checked()
    page.locator('#credit').check()
    expect(page.locator('#brand')).to_be_visible()
    assert '#credit=off' not in page.locator('#code').input_value()
    assert not context.cookies()
    assert not errors, errors
    print('320px cross-origin iframe, copy, no extra requests or cookies passed')
    context.close()


def denied(browser):
    page = browser.new_page(viewport={'width': 390, 'height': 844}, color_scheme='dark')
    page.add_init_script("Object.defineProperty(navigator, 'clipboard', {value: undefined})")
    visit(page, ORIGIN + CARD)
    page.locator('#copy-question').click()
    expect(page.locator('#question-status')).to_contain_text('Ctrl/Cmd+C')
    assert page.evaluate('getSelection().toString()') == page.locator('#question').inner_text()
    page.locator('#copy-html').click()
    expect(page.locator('#html-status')).to_contain_text('Ctrl/Cmd+C')
    assert page.locator('#code').evaluate('el => el.selectionEnd - el.selectionStart === el.value.length')
    page.screenshot(path=EVIDENCE / 'manual-copy-390.png', full_page=True)
    page.close()
    print('dark mode and manual copy fallback passed')


if __name__ == '__main__':
    EVIDENCE.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        chromium = pw.chromium.launch()
        try:
            exercise(chromium)
            denied(chromium)
        finally:
            chromium.close()
