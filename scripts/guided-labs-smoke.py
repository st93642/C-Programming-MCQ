"""Verify guided arithmetic and short-circuit practice in Chromium."""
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
            time.sleep(.1)
    else:
        raise RuntimeError("Server did not start")
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.environ.get("CHROMIUM_EXECUTABLE"))
        page = browser.new_page(viewport={"width": 390, "height": 844}, reduced_motion="reduce")
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(f"{base}/labs.html")
        page.locator('[data-jump-guided="guided-addition"]').click()
        add = page.locator("#guided-addition")
        expect(add).to_be_visible()
        expect(add.locator('[data-action="next"]')).to_be_disabled()
        add.locator('[data-example]').select_option("255,1")
        add.locator('[data-prediction]').fill("1")
        add.get_by_role("button", name="Check prediction").click()
        expect(add.locator('[data-feedback]')).to_contain_text("Try again")
        add.locator('[data-prediction]').fill("0")
        add.get_by_role("button", name="Check prediction").click()
        expect(add.locator('[data-action="play"]')).to_be_disabled()
        for bit in range(8):
            add.locator('[data-action="next"]').click()
            expect(add.locator('[data-step]')).to_contain_text(f"Bit {bit} adds")
        add.locator('[data-action="next"]').click()
        expect(add.locator('[data-step]')).to_contain_text("Carry out is 1")
        add.locator('[data-action="reset"]').click()
        expect(add.locator('[data-step]')).to_contain_text("Step 1 of 10")
        add.locator('[data-check] .concept-opt-btn').nth(1).click()
        expect(page.locator('[data-track-id="bit-addition"] .tutorial-card-status')).to_have_text("Completed")
        add.locator('[data-input="a"]').fill("256")
        expect(add.locator('[data-input-error]')).to_contain_text("whole numbers")
        expect(add.locator('[data-action="next"]')).to_be_disabled()
        page.locator('[data-jump-guided="guided-short-circuit"]').click()
        short = page.locator("#guided-short-circuit")
        short.locator('[data-prediction]').select_option("false")
        short.get_by_role("button", name="Check prediction").click()
        short.locator('[data-action="next"]').click()
        short.locator('[data-action="next"]').click()
        expect(short.locator('[data-visual]')).to_contain_text("Skipped")
        short.locator('[data-input="kind"]').select_option("or")
        short.locator('[data-input="flag"]').select_option("true")
        short.locator('[data-prediction]').select_option("true")
        short.get_by_role("button", name="Check prediction").click()
        short.locator('[data-action="next"]').click()
        short.locator('[data-action="next"]').click()
        expect(short.locator('[data-visual]')).to_contain_text("Skipped")
        short.locator('[data-check] .concept-opt-btn').nth(0).click()
        expect(page.locator('[data-track-id="short-circuit"] .tutorial-card-status')).to_have_text("Completed")
        page.emulate_media(reduced_motion="no-preference")
        short.locator('[data-speed]').select_option("400")
        short.locator('[data-action="play"]').click()
        expect(short.locator('[data-action="play"]')).to_have_text("Pause")
        short.locator('[data-action="play"]').click()
        expect(short.locator('[data-action="play"]')).to_have_text("Play")
        page.set_viewport_size({"width": 320, "height": 800})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        page.reload()
        page.locator('[data-jump-guided="guided-short-circuit"]').click()
        expect(page.locator('#guided-short-circuit .concept-check-state')).to_have_text("Verified")
        assert not errors, errors
        browser.close()
        print("PASS guided predictions, frames, motion, completion and narrow layout")
finally:
    server.terminate()
    server.wait(timeout=10)
