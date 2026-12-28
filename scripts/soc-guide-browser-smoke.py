"""Verify SOC search and section navigation in server and direct-file modes."""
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
try:
    for _ in range(60):
        if server.poll() is not None:
            raise RuntimeError("Server exited")
        try:
            urllib.request.urlopen(base, timeout=1).close()
            break
        except OSError:
            time.sleep(0.1)
    else:
        raise RuntimeError("Server did not start")
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.environ.get("CHROMIUM_EXECUTABLE"))
        for width, url, fallback in [
            (1280, base + "/soc_analyst_guide.html", False),
            (390, (root / "soc_analyst_guide.html").as_uri(), False),
            (1280, base + "/soc_analyst_guide.html#sentinel", True),
        ]:
            page = browser.new_page(viewport={"width": width, "height": 900}, reduced_motion="reduce")
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            if fallback:
                page.add_init_script("delete window.IntersectionObserver")
            page.goto(url)
            page.locator("#soc-guide-search").fill("KQL 4625")
            expect(page.locator("#soc-search-status")).to_contain_text('matching "KQL 4625"')
            expect(page.locator("#detection-engineering")).to_be_visible()
            page.locator("#soc-guide-search").fill("no-match-xyz-937")
            expect(page.locator("#soc-search-empty")).to_be_visible()
            expect(page.locator(".navigation .nav-btn[aria-current]")).to_have_count(0)
            page.locator("#soc-search-clear").click()
            expect(page.locator("#soc-search-empty")).to_be_hidden()
            if width <= 960:
                page.locator("[data-sidebar-toggle]").click()
            page.locator('.navigation a[href="#sentinel"]').click()
            expect(page.locator('.navigation a[href="#sentinel"]')).to_have_attribute("aria-current", "location")
            assert page.evaluate("location.hash") == "#sentinel"
            page.locator("#linux").evaluate("(el) => el.scrollIntoView({behavior: 'instant'})")
            expect(page.locator('.navigation a[href="#linux"]')).to_have_attribute("aria-current", "location")
            assert not errors, errors
            print(f"PASS SOC guide {width}px, {'fallback' if fallback else 'observer'}, {'file' if url.startswith('file:') else 'server'}")
            page.close()
        page = browser.new_page(reduced_motion="reduce")
        page.goto(base + "/soc_analyst_guide.html#sentinel")
        expect(page.locator('.navigation a[href="#sentinel"]')).to_have_attribute("aria-current", "location")
        page.locator('.navigation a[href="#linux"]').click()
        expect(page.locator('.navigation a[href="#linux"]')).to_have_attribute("aria-current", "location")
        page.go_back()
        expect(page.locator('.navigation a[href="#sentinel"]')).to_have_attribute("aria-current", "location")
        # Off-screen content can acquire its real height as it is rendered.
        # Repeat the jump until the footer is actually in the viewport.
        page.evaluate("""async () => {
          for (let i = 0; i < 12; i++) {
            window.scrollTo(0, document.documentElement.scrollHeight);
            await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
            if (document.querySelector('.site-footer').getBoundingClientRect().bottom <= innerHeight + 1) return;
          }
          throw new Error('Could not reach the footer');
        }""")
        expect(page.locator('.navigation a[href="#soc-investigation"]')).to_have_attribute("aria-current", "location")
        print("PASS SOC guide deep link and browser history")
        page.close()
        browser.close()
finally:
    server.terminate()
    server.wait(timeout=10)
