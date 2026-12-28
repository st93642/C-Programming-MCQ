"""Exercise Quick Search routing, filter reveal, combobox keyboard focus, and file:// cues in Chromium."""
import os
import socket
import subprocess
import time
import urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
with socket.socket() as sock:
    sock.bind(("127.0.0.1", 0))
    port = sock.getsockname()[1]
base = f"http://127.0.0.1:{port}"
server = subprocess.Popen(["node", "server.js"], cwd=root,
                          env=dict(os.environ, PORT=str(port), HOST="127.0.0.1"),
                          stdout=subprocess.DEVNULL)

def open_search(page):
    page.locator("#quick-search-trigger").click()
    inp = page.locator("#quick-search-input")
    expect(inp).to_be_focused()
    return inp

def assert_below_header(page, selector):
    metrics = page.evaluate("""sel => {
        const header = document.querySelector('.site-header');
        const el = document.querySelector(sel);
        if (!el) return null;
        const hr = header ? header.getBoundingClientRect() : { bottom: 0 };
        const er = el.getBoundingClientRect();
        return { headerBottom: hr.bottom, targetTop: er.top };
    }""", selector)
    assert metrics is not None, f"Missing destination {selector}"
    assert metrics["targetTop"] >= metrics["headerBottom"] - 2, (selector, metrics)

try:
    for _ in range(60):
        if server.poll() is not None:
            raise RuntimeError("Server exited before startup")
        try:
            urllib.request.urlopen(base, timeout=1).close()
            break
        except OSError:
            time.sleep(0.1)
    else:
        raise RuntimeError("Server did not start")

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.environ.get("CHROMIUM_EXECUTABLE"))
        page = browser.new_page(viewport={"width": 390, "height": 844})
        errors = []
        page.on("pageerror", lambda err: errors.append(str(err)))

        # 1. Combobox keyboard semantics, Tab stop discipline, category switching, empty results, Escape focus restore
        page.goto(base + "/index.html", wait_until="networkidle")
        inp = open_search(page)
        expect(inp).to_have_attribute("role", "combobox")
        expect(inp).to_have_attribute("aria-controls", "quick-search-results")
        first_active = inp.get_attribute("aria-activedescendant")
        assert first_active == "quick-search-opt-0", first_active
        assert page.evaluate("""() => {
            const links = Array.from(document.querySelectorAll('#quick-search-results .quick-search-item'));
            return links.length === 20 && links.every(a => a.tabIndex === -1);
        }"""), "Result items should not add 20 extra Tab stops"
        expect(page.locator("#quick-search-count")).to_contain_text("Showing 20 of")

        page.keyboard.press("ArrowDown")
        assert inp.get_attribute("aria-activedescendant") == "quick-search-opt-1"
        page.keyboard.press("ArrowUp")
        assert inp.get_attribute("aria-activedescendant") == "quick-search-opt-0"

        page.locator('[data-qs-cat="labs"]').click()
        expect(page.locator('[data-qs-cat="labs"]')).to_have_attribute("aria-pressed", "true")
        expect(inp).to_be_focused()

        inp.fill("zxqv-no-match-999")
        expect(page.locator(".quick-search-empty")).to_be_visible()
        expect(page.locator("#quick-search-count")).to_contain_text("0 matches")

        page.keyboard.press("Escape")
        expect(page.locator("#quick-search-backdrop")).to_be_hidden()
        expect(page.locator("#quick-search-trigger")).to_be_focused()

        # 2. Direct guided exercise routes from Quick Search
        inp = open_search(page)
        inp.fill("8-bit addition")
        page.keyboard.press("Enter")
        expect(page.locator("#panel-bits")).to_be_visible()
        expect(page.locator("#guided-addition")).to_be_visible()
        assert page.url.endswith("#guided-addition"), page.url

        inp = open_search(page)
        inp.fill("short circuit")
        page.keyboard.press("Enter")
        expect(page.locator("#panel-trace")).to_be_visible()
        expect(page.locator("#guided-short-circuit")).to_be_visible()
        assert page.url.endswith("#guided-short-circuit"), page.url

        # 3. Every DSA view from Home and from another DSA view + Back/Forward
        for query, view_id in [
            ("DSA Tutorial", "tutorial"),
            ("DSA Live Animations", "animations"),
            ("DSA 3D Labs", "labs"),
            ("DSA Practice Quiz", "quizzes"),
        ]:
            page.goto(base + "/index.html", wait_until="networkidle")
            inp = open_search(page)
            inp.fill(query)
            page.keyboard.press("Enter")
            expect(page.locator(f"#dsa-view-{view_id}")).to_be_visible()
            assert page.url.endswith(f"#{view_id}"), (query, page.url)

        # Same-page DSA routing reproduction: dsa.html#quizzes -> DSA Live Animations -> Back -> Forward
        page.goto(base + "/dsa.html#quizzes", wait_until="networkidle")
        expect(page.locator("#dsa-view-quizzes")).to_be_visible()
        inp = open_search(page)
        inp.fill("DSA Live Animations")
        page.keyboard.press("Enter")
        expect(page.locator("#dsa-view-animations")).to_be_visible()
        expect(page.locator("#dsa-view-quizzes")).to_be_hidden()
        assert page.url.endswith("#animations"), page.url
        assert_below_header(page, "#dsa-view-animations")

        page.go_back()
        expect(page.locator("#dsa-view-quizzes")).to_be_visible()
        assert page.url.endswith("#quizzes"), page.url

        page.go_forward()
        expect(page.locator("#dsa-view-animations")).to_be_visible()
        assert page.url.endswith("#animations"), page.url

        # Legacy prefixed hash normalization
        page.goto(base + "/dsa.html#dsa-view-labs", wait_until="networkidle")
        expect(page.locator("#dsa-view-labs")).to_be_visible()
        assert page.url.endswith("#labs"), page.url

        # 4. Reveal results hidden by local DSA filter
        page.goto(base + "/dsa.html#tutorial", wait_until="networkidle")
        page.locator("#dsa-toc-search").fill("zzzunmatchedfilterterm")
        expect(page.locator(".dsa-empty-state")).to_be_visible()
        inp = open_search(page)
        inp.fill("Graphs, BFS, DFS")
        page.keyboard.press("Enter")
        expect(page.locator("#ch-graphs")).to_be_visible()
        expect(page.locator("#dsa-toc-search")).to_have_value("")
        assert_below_header(page, "#ch-graphs")
        assert page.evaluate("document.querySelector('#ch-graphs').contains(document.activeElement)"), "Focus did not move to #ch-graphs"

        page.locator("#dsa-toc-search").fill("zzzunmatchedfilterterm")
        inp = open_search(page)
        inp.fill("DSA Guided KMP Exercise")
        page.keyboard.press("Enter")
        expect(page.locator("#dsa-view-animations")).to_be_visible()
        expect(page.locator("#kmp-practice")).to_be_visible()
        assert_below_header(page, "#kmp-practice")

        # 5. Reveal hidden SOC section, focus it, and clear sticky header at 390px
        page.goto(base + "/soc_analyst_guide.html", wait_until="networkidle")
        page.locator("#soc-guide-search").fill("zzzunmatchedsocfilter")
        expect(page.locator("#soc-search-empty")).to_be_visible()
        inp = open_search(page)
        inp.fill("Sentinel")
        page.keyboard.press("Enter")
        expect(page.locator("#sentinel")).to_be_visible()
        expect(page.locator("#soc-guide-search")).to_have_value("")
        expect(page.locator("#sentinel")).to_be_focused()
        assert_below_header(page, "#sentinel")

        # 6. C++ module jump at 390px: opens details, focuses summary, clears sticky header
        page.goto(base + "/cpp-questions.html", wait_until="networkidle")
        inp = open_search(page)
        inp.fill("Const Correctness")
        page.keyboard.press("Enter")
        expect(page.locator("#module-const")).to_have_attribute("open", "")
        expect(page.locator("#module-const > summary")).to_be_focused()
        page.keyboard.press("Tab")
        assert page.locator("#module-const").evaluate("el => el.contains(document.activeElement)"), "Keyboard continuation left the module"
        assert_below_header(page, "#module-const")
        inp = open_search(page)
        inp.fill("Const Correctness")
        page.keyboard.press("Enter")
        expect(page.locator("#module-const > summary")).to_be_focused()
        page.keyboard.press("Tab")
        assert page.locator("#module-const").evaluate("el => el.contains(document.activeElement)")

        # 7. Direct file:// protocol shows server-required cue before activation
        file_page = browser.new_page(viewport={"width": 1280, "height": 800})
        file_page.on("pageerror", lambda err: errors.append(str(err)))
        file_page.goto((root / "index.html").as_uri())
        inp = open_search(file_page)
        inp.fill("A*")
        first_item = file_page.locator("#quick-search-opt-0")
        expect(first_item).to_contain_text("Requires local server")
        file_page.close()

        assert not errors, errors
        print("PASS quick-search browser smoke")
        browser.close()
finally:
    server.terminate()
    server.wait(timeout=10)
