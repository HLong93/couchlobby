"""Python Playwright smoke test for wrangler dev --local --port 8743 (or pass --port)."""
from argparse import ArgumentParser
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import expect, sync_playwright


def check(browser, origin, width, invite):
    errors = []

    def client():
        page = browser.new_page(viewport={"width": width, "height": 900}, service_workers="block")
        page.route("**/*", lambda r: r.continue_() if r.request.url.startswith(origin + "/") else r.abort())
        page.on("pageerror", lambda error: errors.append(error.name))
        return page

    host = client()
    host.goto(origin + "/vs-jackbox/", wait_until="networkidle")
    expect(host.locator("h1")).to_have_count(1)
    for question in host.locator("summary").all():
        question.click()
    expect(host.locator("details[open]")).to_have_count(6)
    assert host.evaluate("document.documentElement.scrollWidth <= innerWidth")
    host.get_by_role("link", name="See host pricing").first.click()
    expect(host.locator("h1")).to_have_text("Weekend Party Pass")
    host.get_by_role("link", name="Compare CouchLobby and Jackbox").click()
    host.wait_for_url(origin + "/vs-jackbox/")
    host.get_by_role("button", name="Start a free room").first.click()
    host.wait_for_url(origin + "/?host=*")
    code = parse_qs(urlsplit(host.url).query)["host"][0]
    assert len(code) == 4
    host.wait_for_function("window.CL_LIVE?.isHost() && CL_LIVE.getStatus().transport === 'ws'", timeout=12000)

    # Separate contexts plus the DO's roster check rule out BroadcastChannel fallback.
    guest = client()
    guest.goto(origin + invite + code.lower(), wait_until="networkidle")
    for page in (host, guest):
        page.wait_for_function("""code => {
            const state = CL_LIVE.getStatus();
            return state.transport === 'ws' && state.connected && state.roomCode === code && state.players.length === 2;
        }""", arg=code, timeout=12000)
    assert not guest.evaluate("CL_LIVE.isHost()")
    info = host.request.get(origin + "/api/room/" + code + "/info")
    assert info.ok and info.json()["playerCount"] == 2
    guest.close()
    host.goto(origin + "/word-mole", wait_until="networkidle")
    expect(host.locator("#gameTitle")).to_have_text("Word Mole")
    expect(host.locator("#stageView")).to_be_visible()
    host.close()
    assert not errors, errors
    print("Comparison, pricing, host + guest over WS, Word Mole passed:", width, invite)


if __name__ == "__main__":
    parser = ArgumentParser()
    parser.add_argument("--port", type=int, default=8743)
    args = parser.parse_args()
    with sync_playwright() as pw:
        chromium = pw.chromium.launch()
        try:
            for size, path in [(320, "/room/"), (1440, "/join/")]:
                check(chromium, f"http://127.0.0.1:{args.port}", size, path)
        finally:
            chromium.close()
