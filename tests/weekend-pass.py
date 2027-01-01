"""Playwright against wrangler dev --local on 8743. Mock plan + account; no checkout.
Apply D1 migrations locally and set ENVIRONMENT:local and
SHIPSITE_PREVIEW_ORIGIN:http://127.0.0.1:8743. Optional argument: screenshot directory.
"""
import sys
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect

ORIGIN = 'http://127.0.0.1:8743'
OUTPUT = Path(sys.argv[1]) if len(sys.argv) > 1 else None
SALE = dict(ready=True, products=['weekend'], grants=[], weekendUntil=0)


def screenshot(page, name):
    if OUTPUT:
        page.screenshot(path=OUTPUT / f'{name}.png', animations='disabled')


def session(browser, width, height, plan, privacy='yes'):
    page = browser.new_page(viewport={'width': width, 'height': height}, service_workers='block')
    page.set_default_timeout(6500)
    errors, hits, responses, accounts = [], [], [], []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.on('response', lambda r: responses.append(r.status) if r.url == ORIGIN + '/_funnel' else None)
    if privacy != 'unknown':
        page.add_init_script("localStorage.setItem('analytics-choice-v2', 'yes')")
    if privacy == 'gpc':
        page.add_init_script("Object.defineProperty(navigator,'globalPrivacyControl',{value:true})")
    if privacy == 'dnt':
        page.add_init_script("Object.defineProperty(navigator,'doNotTrack',{value:'1'})")

    def route(r):
        req = r.request
        path = urlsplit(req.url).path
        if not req.url.startswith(ORIGIN + '/'):
            errors.append('Unexpected external request')
            return r.abort()
        if path == '/api/pay/plan':
            return r.fulfill(json=plan)
        if path == '/api/pay/account':
            accounts.append(req.url == ORIGIN + '/api/pay/account?sku=weekend')
            return r.fulfill(status=200, content_type='text/html', body='<p>Account handoff intercepted</p>')
        if path.startswith('/api/pay/') or path.startswith('/api/room/'):
            errors.append('Unexpected payment or room request')
            return r.abort()
        if path == '/api/_site/events':
            return r.fulfill(status=204)
        if path == '/_funnel':
            assert not {'cookie', 'referer'} & req.all_headers().keys()
            hits.append(req.post_data_json)
        r.continue_()

    page.route('**/*', route)
    return page, errors, hits, responses, accounts


def fits(page, locator):
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    expect(locator).to_be_in_viewport(ratio=0.99)
    assert locator.bounding_box()['height'] >= 44


def check_pass(browser, width, height):
    page, errors, hits, responses, accounts = session(browser, width, height, SALE)
    assert page.goto(ORIGIN + '/pricing', wait_until='networkidle').status == 200
    link = page.get_by_role('link', name='Open Weekend Party Pass — $4.99')
    expect(link).to_have_count(1)
    expect(link).to_have_attribute('href', '/?pass=weekend')
    fits(page, link)
    page.wait_for_timeout(1100)
    screenshot(page, f'pricing-{width}')
    assert len(hits) == 1 and not accounts, (hits, errors)
    link.focus()
    page.keyboard.press('Enter')
    page.wait_for_url(ORIGIN + '/?pass=weekend', wait_until='networkidle')
    button = page.get_by_role('button', name='Pay $4.99 via Waffo')
    expect(button).to_have_count(1)
    expect(page.locator('.cl-hp-card:not(.is-popular) button')).to_have_count(0)
    fits(page, button)
    page.wait_for_timeout(1100)
    screenshot(page, f'panel-{width}')
    assert not accounts and len(hits) == 3, (hits, errors)
    page.keyboard.press('Escape')
    expect(page.locator('.cl-hp-backdrop')).to_have_count(0)
    assert not accounts
    page.evaluate('window.CL_V10.openHostPassModal()')
    page.wait_for_timeout(1100)
    assert len(hits) == 3  # re-opening the same offer must not double count it
    button.focus()
    page.keyboard.press('Enter')
    page.wait_for_url(ORIGIN + '/api/pay/account?sku=weekend', wait_until='networkidle')
    assert accounts == [True]
    assert hits == [dict(v=1, event='paywall_impression', surface='page'),
                    dict(v=1, event='paywall_cta_click', surface='page', cta_kind='nav_pricing_click'),
                    dict(v=1, event='paywall_impression', surface='panel'),
                    dict(v=1, event='paywall_cta_click', surface='panel', cta_kind='buy_cta_click')], hits
    # Navigating away can detach the page before keepalive click responses arrive.
    # Check all four request bodies above; verify persistence separately in local D1.
    assert 2 <= len(responses) <= 4 and set(responses) == {204} and not errors, (responses, errors)
    print(width, height, 'pricing -> lobby -> intercepted account, four requests, no overflow/errors')
    page.close()


def check_exclusions(browser):
    for privacy in ['unknown', 'gpc', 'dnt']:
        page, errors, hits, _, accounts = session(browser, 390, 844, SALE, privacy)
        page.goto(ORIGIN + '/pricing', wait_until='networkidle')
        page.wait_for_timeout(1100)
        page.locator('#weekend-pass a').click()
        page.wait_for_url(ORIGIN + '/?pass=weekend', wait_until='networkidle')
        page.wait_for_timeout(1100)
        page.locator('[data-weekend]').click()
        page.wait_for_url(ORIGIN + '/api/pay/account?sku=weekend', wait_until='networkidle')
        assert accounts == [True] and not hits and not errors, (privacy, hits, errors)
        page.close()
    for state, plan in [('owned', dict(SALE, grants=['weekend'], weekendUntil=4102444800000)),
                        ('unavailable', dict(SALE, ready=False, products=[])),
                        ('pending', dict(SALE, receiptStatus='pending'))]:
        page, errors, hits, _, accounts = session(browser, 390, 844, plan)
        path = '/?waffo=return' if state == 'pending' else '/?pass=weekend'
        page.goto(ORIGIN + path, wait_until='networkidle')
        expect(page.locator('[role=dialog].cl-host-pass-modal')).to_be_visible()
        expect(page.locator('[data-weekend]')).to_have_count(0)
        page.wait_for_timeout(1100)
        screenshot(page, state)
        assert not hits and not accounts and not errors, (state, hits, errors)
        page.close()
    print('Unknown consent, GPC, DNT, owned, unavailable, pending: no pass events')


def check_back(browser):
    page, errors, hits, _, accounts = session(browser, 390, 844, SALE, 'unknown')
    page.goto(ORIGIN + '/pricing')
    page.locator('#weekend-pass a').click()
    expect(page.locator('[data-weekend]')).to_be_visible()
    page.go_back(wait_until='networkidle')
    expect(page).to_have_url(ORIGIN + '/pricing')
    page.get_by_role('link', name='Open Lobby', exact=True).click()
    page.wait_for_url(ORIGIN + '/', wait_until='networkidle')
    expect(page.locator('.cl-hp-backdrop')).to_have_count(0)
    assert not hits and not accounts and not errors, errors
    page.close()
    print('Back -> pricing -> free lobby without account or checkout')


def check_free_room(browser):
    # Only synthetic seats on the local Durable Object; never return room or player identifiers.
    page = browser.new_page(service_workers='block')
    page.goto(ORIGIN + '/api/health')
    seats = page.evaluate('''async () => {
      const room = await (await fetch('/api/room/create', {method:'POST'})).json();
      const url = new URL(room.wsUrl);
      if (url.origin !== 'ws://127.0.0.1:8743') throw Error('Non-local room');
      const sockets = [], roles = [];
      try {
        for (let i = 0; i < 17; i++) {
          const ws = new WebSocket(url);
          sockets.push(ws);
          roles.push(await new Promise((resolve, reject) => {
            const timer = setTimeout(() => reject(Error('Seat timeout')), 5000);
            ws.onerror = () => reject(Error('Room connection failed'));
            ws.onmessage = e => {
              const m = JSON.parse(e.data);
              if (m.type === 'welcome') { clearTimeout(timer); resolve(m.role); }
            };
          }));
        }
        const info = await (await fetch('/api/room/' + room.roomCode + '/info')).json();
        return [roles, info.playerCount, info.audienceCount];
      } finally { sockets.forEach(ws => ws.close()); }
    }''')
    assert seats == [['host'] + ['player'] * 15 + ['audience'], 16, 1]
    page.close()
    print('Local free room: host + 15 players, seat 17 audience; WebSocket and room info agree')


def check_app05_disclosure_and_refund(browser):
    for width, height in [(1440, 900), (390, 844), (375, 812)]:
        page, errors, hits, _, accounts = session(browser, width, height, SALE, 'unknown')
        assert page.goto(ORIGIN + '/pricing', wait_until='networkidle').status == 200
        card = page.locator('#weekend-pass')
        expect(card).to_contain_text('Sign in with Google, pay via Waffo, and use the same browser after checkout.')
        expect(card).to_contain_text('new rooms opened after confirmation')
        expect(card).to_contain_text('including the host')
        footnote = page.locator('details.planned-footnote')
        expect(footnote).to_have_count(1)
        assert not footnote.evaluate('el => el.open'), 'Planned footnote must start collapsed'
        footnote.locator('summary').click()
        assert footnote.evaluate('el => el.open'), 'Planned footnote must expand on click'
        expect(footnote).to_contain_text('$29/yr')
        expect(footnote).to_contain_text('$49/yr')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.goto(ORIGIN + '/?pass=weekend', wait_until='networkidle')
        modal = page.locator('.cl-host-pass-modal')
        expect(modal).to_be_visible()
        expect(modal.locator('.cl-hp-card')).to_have_count(1)
        expect(modal.locator('.cl-hp-card.is-popular')).to_have_count(1)
        expect(modal).to_contain_text('Sign in with Google, pay via Waffo, and use the same browser after checkout.')
        expect(modal).to_contain_text('new rooms')
        expect(modal).to_contain_text('including the host')
        m_footnote = modal.locator('details.cl-hp-planned-footnote')
        expect(m_footnote).to_have_count(1)
        assert not m_footnote.evaluate('el => el.open'), 'Modal planned footnote must start collapsed'
        fits(page, modal.get_by_role('button', name='Pay $4.99 via Waffo'))
        m_footnote.locator('summary').click()
        assert m_footnote.evaluate('el => el.open'), 'Modal planned footnote must expand on click'
        expect(m_footnote).to_contain_text('$29/yr')
        expect(m_footnote).to_contain_text('$49/yr')
        assert not hits and not accounts and not errors, (width, errors)
        page.close()
    for path in ['/refund', '/refund/']:
        page, errors, _, _, _ = session(browser, 1440, 900, SALE, 'unknown')
        statuses = []
        page.on('response', lambda r: statuses.append((r.status, r.url, r.headers.get('location'))) if urlsplit(r.url).path == path else None)
        page.goto(ORIGIN + path, wait_until='networkidle')
        assert statuses and statuses[0][0] == 308 and statuses[0][2].endswith('/terms#refunds'), statuses
        expect(page).to_have_url(ORIGIN + '/terms#refunds')
        expect(page.locator('#refunds')).to_be_in_viewport()
        assert not errors, errors
        page.close()
    print('APP-05: unified disclosure, collapsed planned tiers, /refund & /refund/ 308 -> /terms#refunds OK')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        try:
            print('Chromium', browser.version)
            for size in [(1440, 900), (390, 844), (375, 812)]:
                check_pass(browser, *size)
            check_exclusions(browser)
            check_back(browser)
            check_free_room(browser)
            check_app05_disclosure_and_refund(browser)
        finally:
            browser.close()
