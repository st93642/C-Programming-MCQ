"""Check paged C/C++ question navigation, filters and saved progress."""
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
        for width, url in [(1280, base + "/cpp-questions.html"),
                           (390, (root / "cpp-questions.html").as_uri())]:
            page = browser.new_page(viewport={"width": width, "height": 900})
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.goto(url)
            expect(page.locator("#active-question-text")).to_be_visible()
            def open_sidebar():
                if width <= 960:
                    page.locator("[data-sidebar-toggle]").click()
            open_sidebar()
            expect(page.locator("#question-nav .q-nav-btn")).to_have_count(100)
            expect(page.locator("#question-grid-status")).to_contain_text("1–100 of 1095")
            page.locator("#question-grid-next").click()
            expect(page.locator("#question-grid-status")).to_contain_text("101–200 of 1095")
            expect(page.locator("#question-nav .q-nav-btn").first).to_have_text("101")
            expect(page.locator(".card-meta-row .kicker").first).to_contain_text("Question 1 of")
            page.locator("#question-nav .q-nav-btn").first.focus()
            page.keyboard.press("ArrowRight")
            expect(page.locator('[data-q-index="101"]')).to_be_focused()
            page.locator('[data-q-index="149"]').click()
            expect(page.locator(".card-meta-row .kicker").first).to_contain_text("Question 150")
            page.locator("#next-btn").click()
            expect(page.locator(".card-meta-row .kicker").first).to_contain_text("Question 151")
            page.reload()
            expect(page.locator(".card-meta-row .kicker").first).to_contain_text("Question 151")
            open_sidebar()
            expect(page.locator("#question-grid-status")).to_contain_text("101–200 of 1095")
            page.locator("#question-grid-prev").click()
            page.locator('[data-q-index="99"]').focus()
            page.keyboard.press("Enter")
            expect(page.locator(".card-meta-row .kicker").first).to_contain_text("Question 100")
            page.locator("#next-btn").click()
            expect(page.locator(".card-meta-row .kicker").first).to_contain_text("Question 101")
            open_sidebar()
            expect(page.locator("#question-grid-status")).to_contain_text("101–200 of 1095")
            page.locator("#category-filter").select_option("Arrays")
            expect(page.locator("#question-grid-pages")).to_be_hidden()
            assert page.locator("#question-nav .q-nav-btn").count() < 100
            page.locator("#category-filter").select_option("all")
            page.locator("#status-filter").select_option("checked")
            expect(page.locator("#grid-empty-msg")).to_be_visible()
            page.locator("#status-filter").select_option("all")
            if width <= 960:
                page.locator("#sidebar-close").click()
            page.locator("#questions-container .option input").first.check()
            page.locator("#check-answer-btn").click()
            page.reload()
            expect(page.locator("#check-answer-btn")).to_have_text("Answer Checked")
            open_sidebar()
            page.locator("#status-filter").select_option("checked")
            expect(page.locator("#question-nav .q-nav-btn")).to_have_count(1)
            page.locator("#status-filter").select_option("unanswered")
            expect(page.locator("#question-grid-status")).to_contain_text("of 1094")
            assert not errors, errors
            print(f"PASS paged C++ grid at {width}px ({'file' if width == 390 else 'server'})")
            page.close()
        page = browser.new_page()
        page.goto(base + "/cpp-questions.html?question=cpp-1095")
        expect(page.locator(".card-meta-row .kicker").first).to_contain_text("Question 1095")
        expect(page.locator("#question-grid-status")).to_contain_text("1001–1095 of 1095")
        expect(page.locator("#question-grid-next")).to_be_disabled()
        browser.close()
finally:
    server.terminate()
    server.wait(timeout=10)
