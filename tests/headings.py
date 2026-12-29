"""Run with Python Playwright against wrangler dev --local --port 8743."""
import re
from html import unescape
from urllib.parse import urlsplit
from xml.etree import ElementTree

from playwright.sync_api import sync_playwright

ORIGIN = 'http://127.0.0.1:8743'


def check(browser):
    page = browser.new_page(service_workers='block')
    page.route('**/*', lambda r: r.continue_() if r.request.url.startswith(ORIGIN + '/') else r.abort())
    sitemap = ElementTree.fromstring(page.request.get(ORIGIN + '/sitemap.xml').body())
    games = [urlsplit(loc.text).path.removesuffix('/rules') for loc in sitemap.findall('.//{*}loc')
             if loc.text.endswith('/rules')]
    assert len(set(games)) == len(games) == 100
    for path in ['/', *games, '/quiz-showdown']:
        response = page.goto(ORIGIN + path, wait_until='domcontentloaded')
        assert response.status == 200, path
        headings = re.findall(r'<h1\b[^>]*>(.*?)</h1>', response.text(), re.I | re.S)
        assert len(headings) == 1 and headings[0].strip() and 'Game Name' not in headings[0], path
        if path != '/':
            page.locator('body.is-in-stage #playArea > *').first.wait_for(state='attached')
            assert page.locator('h1#gameTitle').inner_text() == unescape(headings[0]), path
        else:
            page.locator('.cl-salon-h1').wait_for()
        assert page.locator('h1').count() == 1 and page.locator('h1').is_visible(), path
    page.locator('#btnBack').click()
    page.locator('.cl-salon-h1').wait_for()
    assert page.locator('h1').count() == 1
    print(f'Single source and visible DOM H1: home, {len(games)} games, alias and return to lobby')
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        chromium = pw.chromium.launch()
        check(chromium)
        chromium.close()
