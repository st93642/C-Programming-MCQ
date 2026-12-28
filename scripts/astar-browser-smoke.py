"""Verify the A* lab without WebGL and record local browser timing."""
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
        print(f"Chromium {browser.version} on {platform.system()} {platform.machine()}, local server, no throttling")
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
            page.goto(base + "/labs.html#astar")
            panel = page.locator("#panel-astar")
            expect(panel).to_be_visible()
            expect(panel.locator(".astar-cell")).to_have_count(70)
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), "Page overflow"
            page.locator("#astar-tool").select_option("wall")
            cell = panel.locator(".astar-cell").nth(0)
            cell.focus()
            cell.press("ArrowRight")
            expect(panel.locator(".astar-cell").nth(1)).to_be_focused()
            panel.locator(".astar-cell").nth(1).press("Space")
            expect(page.locator("#astar-notice")).to_contain_text("Map updated")
            page.locator("#astar-restore").click()
            page.locator("#astar-mode").select_option("zero")
            page.locator("#astar-next").click()
            expect(page.locator("#astar-status")).to_contain_text("Step 1")
            page.locator("#astar-prev").click()
            expect(page.locator("#astar-status")).to_contain_text("Step 0")
            page.emulate_media(reduced_motion="reduce")
            page.locator("#astar-play").click()
            expect(page.locator("#panel-astar [data-motion-notice]")).to_contain_text("reduced motion")
            page.locator("#astar-next").evaluate("el => { while (!el.disabled) el.click(); }")
            expect(page.locator("#astar-status")).to_contain_text("length 17")
            expect(page.locator("#astar-comparison")).to_contain_text("Both find length 17")
            page.locator("#astar-map").select_option("sealed")
            page.locator("#astar-play").click()
            page.locator("#astar-next").evaluate("el => { while (!el.disabled) el.click(); }")
            expect(page.locator("#astar-status")).to_contain_text("No path exists")
            page.locator("#astar-map").select_option("weighted")
            expect(page.locator("#astar-prediction")).to_be_visible()
            expect(page.locator("#astar-pred-bfs")).not_to_contain_text("7 hops")
            page.locator("#astar-pred-bfs").select_option("fewer")
            page.locator("#astar-pred-cost").select_option("weighted")
            page.locator("#astar-pred-check").click()
            expect(page.locator("#astar-pred-feedback")).to_contain_text("Correct!")
            page.locator("#astar-tool").select_option("weight")
            for index in (24, 25):
                panel.locator(".astar-cell").nth(index).click()
            expect(page.locator("#astar-pred-feedback")).to_be_empty()
            expect(page.locator("#astar-pred-bfs")).to_have_value("")
            page.locator("#astar-pred-bfs").select_option("same")
            page.locator("#astar-pred-cost").select_option("same")
            page.locator("#astar-pred-check").click()
            expect(page.locator("#astar-pred-feedback")).to_contain_text("Correct!")
            page.locator("#astar-next").evaluate("el => { while (!el.disabled) el.click(); }")
            expect(page.locator("#astar-comparison")).to_contain_text("length 7")
            expect(panel.locator(".astar-cell.is-path")).not_to_have_count(0)
            page.locator("#astar-tool").select_option("wall")
            for index in (20, 22, 11, 31):
                panel.locator(".astar-cell").nth(index).click()
            page.locator("#astar-pred-bfs").select_option("none")
            page.locator("#astar-pred-cost").select_option("none")
            page.locator("#astar-pred-check").click()
            expect(page.locator("#astar-pred-feedback")).to_contain_text("unreachable")
            page.locator("#astar-next").evaluate("el => { while (!el.disabled) el.click(); }")
            expect(page.locator("#astar-status")).to_contain_text("No path exists")
            page.locator("#astar-restore").click()
            expect(page.locator("#astar-pred-feedback")).to_be_empty()
            page.locator("#astar-mode").select_option("bfs")
            page.locator("#astar-next").evaluate("el => { while (!el.disabled) el.click(); }")
            expect(page.locator("#astar-status")).to_contain_text("length 7")
            expect(page.locator("#astar-status")).to_contain_text("cost 15")
            page.locator("#astar-mode").select_option("manhattan")
            page.locator("#astar-next").evaluate("el => { while (!el.disabled) el.click(); }")
            expect(page.locator("#astar-status")).to_contain_text("cost 11")
            expect(page.locator("#astar-compare-wrap")).to_be_visible()
            page.locator("#astar-map").select_option("barrier")
            page.locator("#astar-mode").select_option("manhattan")
            page.emulate_media(reduced_motion="no-preference")
            metrics = page.evaluate("""async () => {
              const nav = performance.getEntriesByType('navigation')[0];
              const start = performance.now();
              for (let i = 0; i < 10; i++) {
                const mode = document.querySelector('#astar-mode');
                mode.value = i % 2 ? 'manhattan' : 'zero';
                mode.dispatchEvent(new Event('change'));
              }
              const rebuildMs = performance.now() - start;
              let frames = 0, first = 0, last = 0;
              await new Promise(resolve => {
                function tick(t) {
                  if (!frames) first = t;
                  last = t; frames++;
                  if (frames < 30) { document.querySelector('#astar-next').click(); requestAnimationFrame(tick); }
                  else resolve();
                }
                requestAnimationFrame(tick);
              });
              return { domContentLoadedMs: Math.round(nav.domContentLoadedEventEnd),
                tenRebuildsMs: Math.round(rebuildMs), sampledFps: Math.round((frames - 1) * 1000 / (last - first)) };
            }""")
            page.locator("#astar-reset").click()
            panel.locator(".concept-opt-btn").nth(0).click()
            expect(panel.locator(".concept-check-fb")).to_contain_text("Correct!")
            page.locator("#astar-play").click()
            if page.locator("#labs-catalog-body").is_hidden():
                page.locator("#labs-picker-toggle").click()
            page.locator("#tab-pointers").click()
            if page.locator("#labs-catalog-body").is_hidden():
                page.locator("#labs-picker-toggle").click()
            page.locator("#tab-astar").click()
            expect(page.locator("#astar-play")).to_have_text("Play")
            assert not errors, errors
            print(f"PASS A* {width}x{height}, WebGL disabled: {json.dumps(metrics)}")
            page.close()
        browser.close()
finally:
    server.terminate()
    server.wait(timeout=10)
