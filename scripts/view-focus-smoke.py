"""Verify keyboard focus through filtered Labs, DSA quizzes and the SOC drawer."""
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


def activate(page, locator):
    locator.focus()
    page.keyboard.press("Enter")


def selected_lab(page, lab):
    tab = page.locator("#tab-" + lab)
    expect(tab).to_be_visible()
    expect(tab).to_have_attribute("aria-selected", "true")
    expect(tab).to_have_attribute("tabindex", "0")
    expect(page.locator('.lab-tab[aria-selected="true"]')).to_have_count(1)
    expect(page.locator("#panel-" + lab)).to_be_visible()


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
        browser = playwright.chromium.launch(executable_path=os.environ.get("CHROMIUM_EXECUTABLE"),
                                             args=["--disable-webgl"])
        for width in (390, 1280):
            page = browser.new_page(viewport={"width": width, "height": 900}, reduced_motion="reduce")
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.goto(base + "/labs.html", wait_until="networkidle")
            plain_level = page.locator("#labs-plain-level")
            plain_text = page.locator("#labs-plain-text")
            expect(plain_text).to_be_visible()
            expect(plain_level).to_have_text("Start Here")
            expect(plain_text).to_contain_text("local variables")
            picker_toggle = page.locator("#labs-picker-toggle")
            catalog_body = page.locator("#labs-catalog-body")
            if width <= 960:
                expect(picker_toggle).to_have_attribute("aria-expanded", "false")
                expect(catalog_body).to_be_hidden()
                activate(page, picker_toggle)
                expect(picker_toggle).to_have_attribute("aria-expanded", "true")
                expect(catalog_body).to_be_visible()
            activate(page, page.locator('[data-lab-filter="cpp"]'))
            selected_lab(page, "memory3d")
            page.evaluate("location.hash = 'panel-astar'")
            selected_lab(page, "astar")
            expect(plain_text).to_contain_text("Edit walls on a grid")
            expect(page.locator('[data-lab-filter="all"]')).to_have_attribute("aria-pressed", "true")
            page.locator("#tab-astar").focus()
            page.keyboard.press("ArrowRight")
            focused = page.locator('.lab-tab[aria-selected="true"]')
            expect(focused).to_be_focused()
            assert page.evaluate("location.hash") != "#panel-astar"
            page.go_back()
            selected_lab(page, "astar")
            expect(page.locator("#tab-astar")).to_be_focused()
            # The scrollable catalog can expose a rail button between the tab and panel.
            for _ in range(5):
                page.keyboard.press("Tab")
                if page.locator("#panel-astar").evaluate("el => el.contains(document.activeElement)"):
                    break
            else:
                raise AssertionError(page.evaluate("document.activeElement.outerHTML.slice(0, 400)"))
            if width <= 960:
                activate(page, picker_toggle)
                expect(picker_toggle).to_have_attribute("aria-expanded", "false")
                expect(catalog_body).to_be_hidden()
                expect(picker_toggle).to_be_focused()
                page.go_forward()
                expect(page.locator("#panel-astar")).to_be_hidden()
                page.go_back()
                expect(page.locator("#panel-astar")).to_be_visible()
                expect(page.locator("#panel-astar h2")).to_be_focused()

            page.goto(base + "/dsa.html#quizzes", wait_until="networkidle")
            topic = page.locator("[data-quiz-topic]").nth(1)
            activate(page, topic)
            expect(topic).to_be_focused()
            activate(page, page.locator('[data-quiz-topic="all"]'))
            cards = page.locator(".dsa-q-card")
            for index in (0, 1):
                card = cards.nth(index)
                activate(page, card.locator(".dsa-q-opt").first)
                expect(card.locator(".dsa-q-opt").first).to_be_focused()
                wrong = card.locator(".dsa-q-opt:not(.is-correct)").first
                activate(page, wrong)
            activate(page, page.locator("#dsa-quiz-mistakes-btn"))
            expect(cards).to_have_count(2)
            activate(page, cards.first.locator(".is-correct"))
            expect(cards).to_have_count(1)
            expect(cards.first.locator(".dsa-q-opt").first).to_be_focused()
            activate(page, cards.first.locator(".is-correct"))
            expect(cards).to_have_count(0)
            expect(page.locator("#dsa-quiz-mistakes-btn")).to_be_focused()

            page.goto(base + "/soc_analyst_guide.html", wait_until="networkidle")
            toggle = page.locator("[data-sidebar-toggle]")
            close = page.locator("[data-sidebar-close]")
            link = page.locator('.navigation a[href="#sentinel"]')
            if width <= 960:
                activate(page, toggle)
                expect(close).to_be_focused()
                page.keyboard.press("Shift+Tab")
                expect(page.locator(".navigation a").last).to_be_focused()
                page.keyboard.press("Tab")
                expect(close).to_be_focused()
                page.keyboard.press("Escape")
                expect(toggle).to_be_focused()
                activate(page, toggle)
                expect(close).to_be_focused()
            activate(page, link)
            expect(page.locator("#sentinel")).to_be_focused()
            assert page.evaluate("location.hash") == "#sentinel"
            if width <= 960:
                expect(toggle).to_have_attribute("aria-expanded", "false")
            assert not errors, errors
            print(f"PASS view focus at {width}px", flush=True)
            page.close()
        browser.close()
finally:
    server.terminate()
    server.wait(timeout=10)
