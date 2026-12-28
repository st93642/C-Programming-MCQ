"""Check motion, playback and live regions in Chromium with and without WebGL."""
import argparse
import json
import os
import platform
import socket
import subprocess
import time
import urllib.request
from pathlib import Path
from datetime import datetime, timezone
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument("--output", type=Path)
args = parser.parse_args()
with socket.socket() as sock:
    sock.bind(("127.0.0.1", 0))
    port = sock.getsockname()[1]
base = f"http://127.0.0.1:{port}"
server = subprocess.Popen(["node", "server.js"], cwd=root,
                          env=dict(os.environ, PORT=str(port), HOST="127.0.0.1"),
                          stdout=subprocess.DEVNULL)
instrument = """() => {
  window.__draws = 0;
  for (const type of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) {
    if (!type) continue;
    for (const name of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) {
      const original = type.prototype[name];
      if (original) type.prototype[name] = function(...args) { window.__draws++; return original.apply(this, args); };
    }
  }
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => !!window.__testHidden });
  window.setTestHidden = value => {
    window.__testHidden = value;
    document.dispatchEvent(new Event('visibilitychange'));
  };
}"""
results = []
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
        for webgl in (True, False):
            browser_args = (["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--enable-unsafe-swiftshader"]
                    if webgl else ["--disable-webgl"])
            browser = playwright.chromium.launch(executable_path=os.environ.get("CHROMIUM_EXECUTABLE"), args=browser_args)
            page = browser.new_page(viewport={"width": 1280, "height": 900}, reduced_motion="no-preference")
            page.add_init_script("(" + instrument + ")()")
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.goto(base + "/labs.html#soc3d", wait_until="networkidle")
            pause = page.locator("#soc3d-pause")
            expect(pause).to_have_text("Pause Packets")
            if webgl:
                expect(page.locator("#soc3d-canvas-mount canvas").first).to_be_visible(timeout=20000)
                page.wait_for_function("window.__draws > 10", timeout=20000)
                before = page.evaluate("window.__draws")
                page.wait_for_function("n => window.__draws > n", arg=before, timeout=10000)
                effects = page.locator("#panel-soc3d .lab3d-effects-toggle")
                effects.click()
                expect(effects).to_have_text("Resume 3D effects")
                page.wait_for_timeout(1200)
                before = page.evaluate("window.__draws")
                page.wait_for_timeout(900)
                assert page.evaluate("window.__draws") == before, "Paused effects still draw"
                effects.click()
                expect(effects).to_have_text("Pause 3D effects")
            else:
                expect(page.locator("#soc3d-canvas-mount .lab3d-fallback")).to_be_visible()
            pause.click()
            expect(pause).to_have_text("Resume Packets")
            if webgl:
                page.wait_for_timeout(1200)
                before = page.evaluate("window.__draws")
                page.wait_for_timeout(900)
                assert page.evaluate("window.__draws") == before, "Paused viewport still draws"
            first = page.locator("#soc3d-logs .soc-log-row").first
            first.evaluate("el => el.dataset.auditOriginal = 'yes'")
            page.locator("#soc3d-emit").click()
            expect(page.locator("#soc3d-logs [data-audit-original]")).to_have_count(1)
            pause.click()
            page.evaluate("setTestHidden(true)")
            expect(pause).to_have_text("Resume Packets")
            page.evaluate("setTestHidden(false)")
            expect(pause).to_have_text("Resume Packets")
            pause.click()
            page.emulate_media(reduced_motion="reduce")
            expect(pause).to_have_text("Resume Packets")
            pause.click()
            expect(page.locator("#panel-soc3d [data-motion-notice]")).to_contain_text("reduced motion")
            if webgl:
                page.wait_for_timeout(1200)
                before = page.evaluate("window.__draws")
                page.wait_for_timeout(900)
                assert page.evaluate("window.__draws") == before, "Reduced-motion viewport still draws"

            page.evaluate("location.hash = 'cpu3d'")
            play = page.locator("#cpu3d-play")
            expect(play).to_be_visible()
            play.click()
            expect(page.locator("#panel-cpu3d [data-motion-notice]")).to_contain_text("reduced motion")
            page.locator("#cpu3d-next").click()
            expect(page.locator("#cpu3d-status")).to_contain_text("Cycle")
            page.emulate_media(reduced_motion="no-preference")
            play.click()
            expect(play).to_have_text("Pause")
            expect(page.locator("#cpu3d-status")).to_have_attribute("aria-live", "off")
            page.wait_for_function("document.querySelector('#cpu3d-status').textContent.includes('Cycle 2')", timeout=10000)
            play.click()
            expect(play).to_have_text("Play")
            expect(page.locator("#cpu3d-status")).to_have_attribute("aria-live", "polite")
            page.locator("#cpu3d-reset").click()
            expect(page.locator("#cpu3d-status")).to_contain_text("Cycle 1")
            play.click()
            page.evaluate("setTestHidden(true)")
            expect(play).to_have_text("Play")
            expect(page.locator("#cpu3d-status")).to_have_attribute("aria-live", "polite")
            page.evaluate("setTestHidden(false)")
            play.click()
            page.evaluate("location.hash = 'astar'")
            expect(play).to_have_text("Play")
            page.evaluate("location.hash = 'cpu3d'")
            expect(play).to_have_text("Play")

            page.goto(base + "/dsa.html#animations")
            page.locator("#anim-bigo-play").click()
            expect(page.locator("#anim-bigo-play")).to_have_text("Pause")
            page.evaluate("setTestHidden(true)")
            expect(page.locator("#anim-bigo-play")).to_have_text("Animate Sweep")
            page.evaluate("setTestHidden(false)")
            page.emulate_media(reduced_motion="reduce")
            page.locator("#anim-bigo-play").click()
            expect(page.locator("[data-motion-notice]")).to_contain_text("reduced motion")
            page.emulate_media(reduced_motion="no-preference")
            page.goto(base + "/computer-systems-structure-quiz.html#module-pipeline")
            page.locator("#pipeline-play").click()
            expect(page.locator("#pipeline-play")).to_have_text("Pause")
            expect(page.locator("#pipeline-status")).to_have_attribute("aria-live", "off")
            page.evaluate("setTestHidden(true)")
            expect(page.locator("#pipeline-play")).to_have_text("Play")
            expect(page.locator("#pipeline-status")).not_to_have_attribute("aria-live", "off")
            page.evaluate("setTestHidden(false)")
            page.emulate_media(reduced_motion="reduce")
            page.locator("#pipeline-next").click()
            page.emulate_media(reduced_motion="no-preference")
            page.goto(base + "/cpp-questions.html#module-algorithms")
            page.locator("#algorithm-play").click()
            expect(page.locator("#algorithm-play")).to_have_text("Pause trace")
            expect(page.locator("#algorithm-status")).to_have_attribute("aria-live", "off")
            page.emulate_media(reduced_motion="reduce")
            expect(page.locator("#algorithm-play")).to_have_text("Play trace")
            expect(page.locator("#algorithm-status")).not_to_have_attribute("aria-live", "off")
            page.locator("#algorithm-next").click()
            page.goto(base + "/labs.html#soc3d")
            expect(page.locator("#soc3d-pause")).to_have_text("Resume Packets")
            if webgl:
                expect(page.locator("#panel-soc3d .lab3d-effects-toggle")).to_be_disabled()
                page.wait_for_function(
                    "() => window.__draws > 0 && document.querySelector('#soc3d-canvas-mount')?.dataset.renderState === 'idle'",
                    timeout=20000
                )
                before = page.evaluate("window.__draws")
                page.wait_for_timeout(900)
                assert page.evaluate("window.__draws") == before, "Reduced-motion startup still draws"
                page.locator("#soc3d-defense-toggle").click()
                page.wait_for_function(
                    "prev => window.__draws > prev && document.querySelector('#soc3d-canvas-mount')?.dataset.renderState === 'idle'",
                    arg=before,
                    timeout=10000
                )
                after_step = page.evaluate("window.__draws")
                assert after_step > before, "Deliberate step did not draw under reduced motion"
            for lab, action in (("pointers", "ptr"), ("trace", "tr")):
                page.goto(base + "/labs.html#" + lab)
                panel = page.locator("#panel-" + lab)
                play = panel.locator('[data-' + action + '-action="play"]')
                play.click()
                expect(panel.locator("[data-motion-notice]")).to_contain_text("reduced motion")
                panel.locator('[data-' + action + '-action="next"]').click()
                page.emulate_media(reduced_motion="no-preference")
                play.click()
                expect(panel.locator(".lab-status").first).to_have_attribute("aria-live", "off")
                page.evaluate("setTestHidden(true)")
                expect(play).to_have_text("Play")
                expect(panel.locator(".lab-status").first).to_have_attribute("aria-live", "polite")
                page.evaluate("setTestHidden(false)")
                page.emulate_media(reduced_motion="reduce")
            assert not errors, errors
            results.append({"webgl": webgl, "browser": browser.version, "passed": True})
            print(f"PASS motion and live regions, WebGL {webgl}", flush=True)
            browser.close()
finally:
    server.terminate()
    server.wait(timeout=10)
if args.output:
    args.output.write_text(json.dumps({"dateUtc": datetime.now(timezone.utc).isoformat(),
                                      "os": platform.platform(), "results": results, "visibility": "simulated",
                                      "webglBackend": "Chromium SwiftShader when enabled"}, indent=2) + "\n",
                           encoding="utf-8")
