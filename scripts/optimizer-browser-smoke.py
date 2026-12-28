"""Exercise the optimization lab at mobile and desktop widths without WebGL."""
import json
import os
import platform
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
        print(f"Chromium {browser.version} on {platform.system()} {platform.machine()}, localhost")
        for width, height in [(320, 844), (1280, 900)]:
            page = browser.new_page(viewport={"width": width, "height": height})
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.add_init_script("""(() => {
              const original = HTMLCanvasElement.prototype.getContext;
              HTMLCanvasElement.prototype.getContext = function(type, ...args) {
                if (/webgl/i.test(type)) return null;
                return original.call(this, type, ...args);
              };
            })()""")
            page.goto(base + "/labs.html#optimizer")
            panel = page.locator("#panel-optimizer")
            expect(panel).to_be_visible()
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), "Page overflow"
            expect(page.locator("#optimizer-result")).to_contain_text("Value 32")
            page.locator("#optimizer-next").click()
            expect(page.locator("#optimizer-changes")).to_contain_text("t1 becomes 12")
            page.locator("#optimizer-next").click()
            expect(page.locator("#optimizer-changes")).to_contain_text("t3 reuses t2")
            page.locator("#optimizer-next").click()
            expect(page.locator("#optimizer-result")).to_contain_text("2 of 5 instructions")
            expect(page.locator("#optimizer-changes")).to_contain_text("t4 removed")
            panel.locator(".optimizer-instruction").first.press("Enter")
            expect(panel.locator(".optimizer-source .is-active")).to_contain_text("first")
            expect(panel.locator(".optimizer-node.is-active")).to_have_count(2)
            page.locator("#optimizer-x").fill("-5")
            expect(page.locator("#optimizer-result")).to_contain_text("Value 14")
            page.locator("#optimizer-y").fill("21")
            expect(page.locator("#optimizer-input-status")).to_contain_text("whole numbers")
            expect(page.locator("#optimizer-result")).to_contain_text("Enter valid inputs")
            page.locator("#optimizer-reset").click()
            page.locator("#optimizer-example").select_option("reuse")
            page.locator("#optimizer-next").click()
            page.locator("#optimizer-next").click()
            expect(page.locator("#optimizer-changes")).to_contain_text("t2 reuses t1")
            page.emulate_media(reduced_motion="reduce")
            page.locator("#optimizer-play").click()
            expect(page.locator("#panel-optimizer [data-motion-notice]")).to_contain_text("reduced motion")
            page.locator("#optimizer-next").evaluate("el => { while (!el.disabled) el.click(); }")
            expect(page.locator("#optimizer-next")).to_be_disabled()
            page.locator("#optimizer-example").select_option("dead")
            page.locator("#optimizer-play").click()
            page.locator("#optimizer-next").evaluate("el => { while (!el.disabled) el.click(); }")
            expect(page.locator("#optimizer-result")).to_contain_text("1 of 3 instructions")
            page.locator("[data-check-id='optimizer-check'] button").nth(1).click()
            expect(page.locator("#labs-mastery-stat")).to_contain_text("1 / 26")
            page.emulate_media(reduced_motion="no-preference")
            page.locator("#optimizer-reset").click()
            page.locator("#optimizer-play").click()
            if page.locator("#labs-catalog-body").is_hidden():
                page.locator("#labs-picker-toggle").click()
            page.locator("#tab-pointers").click()
            if page.locator("#labs-catalog-body").is_hidden():
                page.locator("#labs-picker-toggle").click()
            page.locator("#tab-optimizer").click()
            expect(page.locator("#optimizer-play")).to_have_text("Play passes")
            metrics = page.evaluate("""async () => {
              const nav = performance.getEntriesByType('navigation')[0];
              const buttons = [...document.querySelectorAll('.optimizer-stage')];
              const start = performance.now();
              for (let i = 0; i < 20; i++) buttons[i % 4].click();
              const passesMs = Math.round(performance.now() - start);
              let frames = 0, first = 0, last = 0;
              await new Promise(resolve => {
                function tick(t) {
                  if (!frames) first = t;
                  last = t;
                  if (++frames < 30) { buttons[frames % 4].click(); requestAnimationFrame(tick); }
                  else resolve();
                }
                requestAnimationFrame(tick);
              });
              return { domContentLoadedMs: Math.round(nav.domContentLoadedEventEnd), twentyPassesMs: passesMs,
                sampledFps: Math.round((frames - 1) * 1000 / (last - first)) };
            }""")
            assert not errors, errors
            print(f"PASS optimizer {width}x{height}, WebGL disabled: {json.dumps(metrics)}")
            page.close()
        browser.close()
finally:
    server.terminate()
    server.wait(timeout=10)
