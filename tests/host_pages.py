"""Python Playwright smoke test against wrangler dev --local --port 8743.

On Windows, use --persist-to with a short temporary directory if the local
Durable Object SQLite paths exceed the platform limit. No production requests.
"""
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import expect, sync_playwright

ORIGIN = 'http://127.0.0.1:8743'
OUTPUT = Path('.dry-run/host-pages')


def local_only(route):
    if route.request.url.startswith(ORIGIN + '/'):
        route.continue_()
    else:
        route.abort()


def check(browser, width, height):
    viewport = {'width': width, 'height': height}
    page = browser.new_page(viewport=viewport, service_workers='block')
    page.set_default_timeout(8000)
    page.route('**/*', local_only)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))

    def snapshot(name, full=False):
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), name
        page.screenshot(path=OUTPUT / f'{width}-{name}.png', full_page=full)

    def open_page(path):
        response = page.goto(ORIGIN + path, wait_until='networkidle')
        assert response.status == 200 and response.text().count('<h1>') == 1
        expect(page.locator('h1')).to_have_count(1)
        decline = page.get_by_role('button', name='Decline', exact=True)
        if decline.count():
            decline.first.click()

    page.goto(ORIGIN + '/', wait_until='domcontentloaded')
    footer = page.locator('.cl-colophon-nav')
    expect(footer.locator('a[href="/for-remote-teams/"]')).to_be_visible()
    footer.locator('a[href="/help/"]').click()
    expect(page).to_have_url(ORIGIN + '/help/')
    open_page('/help/')
    search = page.locator('#hc-search')
    expect(search).to_be_visible()
    results = page.locator('#hc-results details:visible')
    expect(results).to_have_count(10)
    snapshot('help')
    page.emulate_media(color_scheme='dark')
    snapshot('help-dark')
    page.emulate_media(color_scheme='light')
    for row in results.all():
        row.locator('summary').press('Enter')
        expect(row.locator('ol li')).to_have_count(4)
        expect(row.locator('ol')).to_be_visible()
        assert urlsplit(page.url).fragment == row.get_attribute('id')
        row.locator('summary').press('Space')
        assert not urlsplit(page.url).fragment

    page.evaluate('window.scrollTo(0, 0)')
    requests = []
    page.on('request', lambda req: requests.append(req.url))
    search.fill('refnud')
    expect(results.first).to_have_id('party-pass-refund')
    expect(results.first.locator('summary mark').first).to_have_text('refund')
    snapshot('search')
    page.locator('[data-filter="privacy"]').click()
    expect(results).to_have_count(0)
    expect(page.locator('#hc-empty')).to_be_visible()
    snapshot('empty')
    page.locator('#hc-empty button').click()
    expect(search).to_be_focused()
    expect(results).to_have_count(10)
    search.fill('HDMI')
    page.locator('[data-filter="fixes"]').click()
    expect(results).to_have_count(1)
    expect(results).to_have_id('tv-frozen')
    page.locator('#hc-clear').click()
    expect(results).to_have_count(3)
    assert not requests, 'Search and filters must be local'

    page.goto(ORIGIN + '/help/#%zz')
    expect(page.locator('#hc-invalid')).to_be_visible()
    page.goto(ORIGIN + '/help/#weekend-pass-start')
    page.reload(wait_until='networkidle')
    entry = page.locator('#weekend-pass-start')
    expect(entry.locator('summary')).to_be_focused()
    expect(entry.locator('.quick')).to_be_in_viewport()
    expect(entry.locator('a[href="/pricing"]')).to_be_visible()
    snapshot('deeplink')
    entry.locator('summary').press('Space')
    search.fill('HDMI')
    page.locator('[data-filter="fixes"]').click()
    if width < 1024:
        page.locator('.skip-support').click()
        expect(page.locator('#hc-support')).to_be_focused()
    support = page.locator('#hc-options')
    for topic, first in [('Technical troubleshooting', 'tv-frozen'),
                         ('Billing & invoices', 'party-pass-receipt'),
                         ('Refund request', 'party-pass-refund'),
                         ('Business partnerships', 'room-privacy')]:
        expect(support.locator('[href^="mailto:"]')).to_have_count(0)
        support.get_by_role('button', name=topic).click()
        expect(page.locator('#hc-title')).to_be_focused()
        expect(support.locator('a').first).to_have_attribute('href', '#' + first)
        expect(support.locator('[href^="mailto:"]')).to_have_count(0)
        if topic == 'Billing & invoices':
            support.locator('a').first.click()
            expect(page.locator('#party-pass-receipt summary')).to_be_focused()
            expect(search).to_have_value('')
            expect(results).to_have_count(10)
            page.go_back()
        support.get_by_role('button', name='I still need help').click()
        draft = urlsplit(support.locator('a').get_attribute('href'))
        fields = parse_qs(draft.query)
        assert draft.scheme == 'mailto' and draft.path == 'hello@couchlobby.com'
        assert fields['subject'] == ['[CouchLobby] ' + topic]
        assert '\r\n' in fields['body'][0] and 'HDMI' not in fields['body'][0]
        assert 'room codes' in fields['body'][0]
        if topic == 'Refund request':
            page.locator('#hc-support').evaluate('node => node.scrollIntoView()')
            snapshot('draft')
        support.get_by_role('button', name='Back to suggested answers').click()
        support.get_by_role('button', name='Change topic').click()

    open_page('/for-remote-teams/')
    snapshot('teams')
    snapshot('teams-full', full=True)
    for link in page.locator('main a[href^="/"]').all():
        assert page.request.get(ORIGIN + link.get_attribute('href')).status == 200
    faqs = page.locator('.remote details')
    expect(faqs).to_have_count(4)
    for faq in faqs.all():
        faq.locator('summary').press('Enter')
        expect(faq.locator('p')).to_be_visible()
    page.locator('.pass-note').evaluate('node => node.scrollIntoView({block:"end"})')
    snapshot('pass')
    page.locator('.pass-note a.cta').click()
    expect(page).to_have_url(ORIGIN + '/pricing')
    expect(page.locator('a[href="/?pass=weekend"]')).to_be_visible()
    page.go_back()
    page.get_by_role('button', name='Start a free room').click()
    expect(page.locator('#hostNewBtn')).to_be_visible()
    page.wait_for_function("""() => {
        const live = window.CL_LIVE?.getStatus();
        return live?.connected && live.transport === 'ws' && live.role === 'host' &&
            live.players.some(p => p.isHost && p.connected) &&
            live.roomCode === new URL(location.href).searchParams.get('host');
    }""")
    code = parse_qs(urlsplit(page.url).query)['host'][0]
    info = ORIGIN + '/api/room/' + code + '/info'
    assert page.request.get(info).json()['playerCount'] == 1
    if width == 1440:
        # Separate browser contexts: no shared client identity or BroadcastChannel.
        peers = []
        for param, role in [('join', 'player'), ('tv', 'tv')]:
            peer = browser.new_page(viewport=viewport, service_workers='block')
            peer.set_default_timeout(8000)
            peer.route('**/*', local_only)
            peer.on('pageerror', lambda error: errors.append(str(error)))
            peer.goto(ORIGIN + '/?' + param + '=' + code, wait_until='domcontentloaded')
            peer.wait_for_function('''role => {
                const s = window.CL_LIVE?.getStatus();
                return s?.connected && s.transport === 'ws' && s.role === role;
            }''', arg=role)
            peers.append(peer)
        for client in [page, *peers]:
            client.wait_for_function('''() => {
                const s = window.CL_LIVE.getStatus();
                return s.tvCount === 1 && s.players.filter(p => p.connected).length === 2;
            }''')
        assert page.request.get(info).json()['playerCount'] == 2
        for peer in peers:
            peer.close()
        print('WebSocket roster synced across host, player and TV; TV excluded from player count')
    assert not errors, errors
    page.close()
    print(f'{width}x{height}: help, search, keyboard, hashes, four support intents, FAQs, pricing and live host WS passed')


def check_without_js(browser):
    page = browser.new_page(java_script_enabled=False)
    page.route('**/*', local_only)
    page.goto(ORIGIN + '/help/')
    expect(page.locator('#hc-tools')).to_be_hidden()
    page.locator('#host-phone-game summary').click()
    expect(page.locator('#host-phone-game ol')).to_be_visible()
    expect(page.locator('#hc-options a[href="mailto:hello@couchlobby.com"]')).to_be_visible()
    page.close()
    print('No-JS answers and contact fallback passed')


if __name__ == '__main__':
    OUTPUT.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        chromium = pw.chromium.launch()
        print('Local Chromium', chromium.version)
        check(chromium, 1440, 900)
        check(chromium, 390, 844)
        check_without_js(chromium)
        chromium.close()
