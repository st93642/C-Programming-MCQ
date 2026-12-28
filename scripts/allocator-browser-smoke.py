"""Verify the allocator lab without WebGL and sample local browser timing."""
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
            page.goto(base + "/labs.html#allocator")
            panel = page.locator("#panel-allocator")
            expect(panel).to_be_visible()
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), "Page overflow"
            for _ in range(8):
                page.locator("#allocator-run").click()
            expect(page.locator("#allocator-status")).to_contain_text("No single block fits")
            expect(page.locator("#allocator-metrics")).to_contain_text("Free payload 96 B")
            page.locator("#allocator-run").click()
            expect(page.locator("#allocator-metrics")).to_contain_text("Largest free payload 160 B")
            page.locator("#allocator-run").click()
            expect(page.locator("#allocator-status")).to_contain_text("G allocated at offset 0")
            page.locator("#allocator-undo").click()
            page.locator("#allocator-scenario").select_option("policies")
            page.locator("#allocator-load").click()
            for _ in range(7):
                page.locator("#allocator-run").click()
            expect(page.locator("#allocator-status")).to_contain_text("E allocated at offset 0")
            page.locator("#allocator-policy").select_option("best")
            expect(page.locator("#allocator-status")).to_contain_text("E allocated at offset 128")
            page.emulate_media(reduced_motion="reduce")
            page.locator("#allocator-play").click()
            expect(page.locator("#panel-allocator [data-motion-notice]")).to_contain_text("reduced motion")
            page.locator("#allocator-next").evaluate("el => { while (!el.disabled) el.click(); }")
            expect(page.locator("#allocator-next")).to_be_disabled()
            page.locator("#allocator-reset").click()
            page.locator("#allocator-coalescing").select_option("deferred")
            page.locator("#allocator-size").fill("48")
            page.locator("#allocator-allocate").click()
            page.locator("#allocator-allocate").click()
            page.locator("#allocator-free").click()
            page.locator("#allocator-free").click()
            expect(panel.locator("#allocator-blocks tr")).to_have_count(3)
            page.locator("#allocator-merge").click()
            expect(panel.locator("#allocator-blocks tr")).to_have_count(1)
            page.locator("#allocator-size").fill("0")
            page.locator("#allocator-allocate").click()
            expect(page.locator("#allocator-preview")).to_contain_text("whole number")
            page.emulate_media(reduced_motion="no-preference")
            metrics = page.evaluate("""async () => {
              const nav = performance.getEntriesByType('navigation')[0];
              const start = performance.now(), policy = document.querySelector('#allocator-policy');
              for (let i = 0; i < 10; i++) {
                policy.value = i % 2 ? 'best' : 'first';
                policy.dispatchEvent(new Event('change'));
              }
              const replayMs = Math.round(performance.now() - start);
              const operation = document.querySelector('#allocator-operation');
              operation.value = '1';
              operation.dispatchEvent(new Event('change'));
              let frames = 0, first = 0, last = 0;
              await new Promise(resolve => {
                function tick(t) {
                  if (!frames) first = t;
                  last = t; frames++;
                  if (frames < 30) {
                    const next = document.querySelector('#allocator-next');
                    if (next.disabled) {
                      const step = document.querySelector('#allocator-step');
                      step.value = '0'; step.dispatchEvent(new Event('input'));
                    } else next.click();
                    requestAnimationFrame(tick);
                  }
                  else resolve();
                }
                requestAnimationFrame(tick);
              });
              return { domContentLoadedMs: Math.round(nav.domContentLoadedEventEnd), tenReplaysMs: replayMs,
                sampledFps: Math.round((frames - 1) * 1000 / (last - first)) };
            }""")
            panel.locator(".concept-opt-btn").nth(0).click()
            expect(panel.locator(".concept-check-fb")).to_contain_text("Correct!")
            page.locator("#allocator-play").click()
            if page.locator("#labs-catalog-body").is_hidden():
                page.locator("#labs-picker-toggle").click()
            page.locator("#tab-pointers").click()
            if page.locator("#labs-catalog-body").is_hidden():
                page.locator("#labs-picker-toggle").click()
            page.locator("#tab-allocator").click()
            expect(page.locator("#allocator-play")).to_have_text("Play trace")
            assert not errors, errors
            print(f"PASS allocator {width}x{height}, WebGL disabled: {json.dumps(metrics)}")
            page.close()
        browser.close()
finally:
    server.terminate()
    server.wait(timeout=10)
