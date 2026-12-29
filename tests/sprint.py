"""Run with Python Playwright against wrangler dev --local --port 8743."""
from playwright.sync_api import sync_playwright

ORIGIN = "http://127.0.0.1:8743"
WORDS = dict(zip("ABCDEFGHIJKLMNOPRSTW",
                 "Apple Bird Cat Dog Earth Food Game Home Island Jump King Light Music Night Open Paper River Star Time Water".split()))


def check(browser, width):
    page = browser.new_page(viewport={"width": width, "height": 810}, service_workers="block")
    page.route("**/*", lambda r: r.continue_() if r.request.url.startswith(ORIGIN + "/") else r.abort())
    page.clock.install()
    page.goto(ORIGIN + "/category-sprint", wait_until="domcontentloaded")
    page.locator('[data-cat-in="0"]').wait_for()
    consent = page.get_by_role("button", name="Decline", exact=True)
    if consent.count():
        consent.first.click()
    page.clock.run_for(1500)

    def control(name):
        return page.locator('[data-action="' + name + '"]').first

    def points():
        row = page.locator('[data-quick-pt="0"]').locator("..")
        return int(row.locator(".cl-podium-pts").inner_text())

    def start():
        letter = page.locator(".cl-die-roll").first.inner_text().strip()
        for row in range(5):
            page.locator(f'[data-cat-in="{row}"]').fill(WORDS[letter])
        control("cat-start").click()
        page.clock.run_for(1400)
        control("cat-start").click()
        assert page.locator('[data-cat-in="0"]').input_value() == WORDS[letter]
        control("cat-start").click()

    for value, expected in [("Apple", "Duplicate"), ("Apricot", "Valid"), ("Banana", "Wrong")]:
        page.locator("#sprint-example").fill(value)
        assert page.locator("#sprint-feedback").inner_text().startswith(expected)
    assert points() == 0
    start()
    control("cat-stop").click()
    early = points()
    assert early > 0 and control("cat-stop").is_disabled()
    page.clock.run_for(92000)
    assert points() == early
    control("next-item").click()
    assert page.locator('[data-cat-in="0"]').input_value() == ""
    start()
    page.clock.run_for(92000)
    assert points() > early and control("cat-stop").is_disabled()
    assert control("next-item").is_visible()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        chromium = pw.chromium.launch()
        for size in [320, 1440]:
            check(chromium, size)
            print("Category Sprint passed", size)
        chromium.close()
