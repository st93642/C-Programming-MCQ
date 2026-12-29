"""Focused Chromium accessibility regressions. Requires Playwright for Python."""
import os
import re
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


def ax_names(page):
    session = page.context.new_cdp_session(page)
    try:
        nodes = session.send("Accessibility.getFullAXTree")["nodes"]
        return [str(n.get("name", {}).get("value", "")) for n in nodes if not n.get("ignored")]
    finally:
        session.detach()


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
        for width in (390, 1280):
            for name in ("cpp-questions.html", "computer-systems-structure-quiz.html"):
                page = browser.new_page(viewport={"width": width, "height": 844}, reduced_motion="reduce")
                errors = []
                page.on("pageerror", lambda error: errors.append(str(error)))
                page.goto(f"{base}/{name}", wait_until="networkidle")
                sidebar = page.locator("#sidebar")
                if width == 390:
                    toggle = page.locator("[data-sidebar-toggle]")
                    assert sidebar.get_attribute("aria-hidden") == "true", name
                    toggle.focus()
                    page.keyboard.press("Enter")
                    assert toggle.get_attribute("aria-expanded") == "true", name
                    expect(page.locator("#sidebar-close")).to_be_focused()
                    page.keyboard.press("Shift+Tab")
                    assert sidebar.evaluate("el => el.contains(document.activeElement)"), name
                    page.keyboard.press("Tab")
                    assert page.locator("#sidebar-close").evaluate("el => el === document.activeElement"), page.evaluate("document.activeElement.outerHTML")
                    page.keyboard.press("Escape")
                    assert toggle.evaluate("el => el === document.activeElement")
                    assert sidebar.get_attribute("aria-hidden") == "true"
                    toggle.press("Enter")
                    expect(page.locator("#sidebar-close")).to_be_focused()
                reset = page.locator("#reset-btn")
                reset.focus()
                expect(reset).to_be_focused()
                page.keyboard.press("Enter")
                assert page.locator("#reset-dialog").evaluate("el => el.open"), name
                page.keyboard.press("Escape")
                expect(page.locator("#reset-dialog")).to_be_hidden()
                if width == 390:
                    expect(page.locator("#reset-dialog")).to_be_hidden()
                    nav = page.locator("#question-nav .q-nav-btn[tabindex='0']")
                    nav.focus()
                    expect(nav).to_be_focused()
                    page.keyboard.press("Enter")
                    heading = page.locator("#active-question-text" if name == "cpp-questions.html" else "#question-text")
                    expect(heading).to_be_focused()
                assert not errors, (name, errors)
                page.close()
                print(f"PASS keyboard {name} at {width}px")

        page = browser.new_page(viewport={"width": 390, "height": 844})
        page.goto(f"{base}/exam_answers_all_questions.html", wait_until="networkidle")
        first = page.locator(".question-card").first
        answer = first.locator(".match-table tbody td:last-child").first.inner_text()
        page.locator("#study-mode-btn").press("Enter")
        assert not any(answer in name for name in ax_names(page)), "Answer exposed before reveal"
        page.locator("#exam-search").fill(answer)
        assert not first.is_visible(), "Hidden answer searchable"
        page.locator("#exam-search").fill("")
        first.locator(".reveal-btn").press("Enter")
        assert any(answer in name for name in ax_names(page)), "Answer missing after reveal"
        assert first.locator(".reveal-btn").get_attribute("aria-expanded") == "true"
        assert first.locator(".explanation h3").evaluate("el => el === document.activeElement")
        page.close()
        print("PASS exam answer visibility and reveal")

        page = browser.new_page(viewport={"width": 390, "height": 844}, reduced_motion="reduce")
        page.add_init_script("""(() => {
          const original = HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext = function(type, ...args) {
            if (['webgl', 'webgl2', 'experimental-webgl'].includes(type)) return null;
            return original.call(this, type, ...args);
          };
        })()""")
        page.goto(f"{base}/labs.html", wait_until="networkidle")
        assert page.locator(".lab3d-fallback").count() > 0
        status = page.locator("#mem3d-status")
        before = status.inner_text()
        page.locator("#mem3d-next").press("Enter")
        assert status.inner_text() != before
        page.close()
        print("PASS lab controls without WebGL")

        page = browser.new_page()
        page.route(re.compile(r"/assets/labs3d/boot3d\.mjs(\?.*)?$"), lambda route: route.abort())
        page.goto(f"{base}/labs.html", wait_until="networkidle")
        assert page.locator("#lab-load-status").is_visible()
        page.close()
        print("PASS lab module failure message")

        for scheme in ("light", "dark"):
            page = browser.new_page(viewport={"width": 320, "height": 800}, color_scheme=scheme)
            for name in ("index.html", "cpp-questions.html", "computer-systems-structure-quiz.html",
                         "exam_answers_all_questions.html", "soc_analyst_guide.html", "dsa.html", "labs.html"):
                page.goto(f"{base}/{name}", wait_until="domcontentloaded")
                if not page.evaluate("document.documentElement.scrollWidth <= innerWidth"):
                    overflow = page.evaluate("""() => [...document.querySelectorAll('body *')].filter(el => {
                      const r = el.getBoundingClientRect();
                      return r.width && r.right > innerWidth + 1 && getComputedStyle(el).visibility !== 'hidden';
                    }).slice(0, 8).map(el => [el.tagName, el.className, Math.round(el.getBoundingClientRect().right)])""")
                    raise AssertionError((name, scheme, overflow))
            page.close()
            print(f"PASS 320px reflow in {scheme} theme")
        browser.close()
finally:
    server.terminate()
    server.wait(timeout=10)
