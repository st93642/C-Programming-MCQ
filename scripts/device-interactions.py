"""Measure separate lab and SOC interactions in a local Chromium session."""
import argparse
import json
import os
import platform
import socket
import statistics
import subprocess
import time
import urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("--runs", type=int, default=3)
parser.add_argument("--width", type=int, default=1280)
parser.add_argument("--height", type=int, default=900)
parser.add_argument("--output", type=Path)
args = parser.parse_args()
if min(args.runs, args.width, args.height) < 1:
    parser.error("runs and viewport dimensions must be positive")
root = Path(__file__).resolve().parents[1]
with socket.socket() as sock:
    sock.bind(("127.0.0.1", 0))
    port = sock.getsockname()[1]
base = f"http://127.0.0.1:{port}"
server = subprocess.Popen(["node", "server.js"], cwd=root,
                          env=dict(os.environ, PORT=str(port), HOST="127.0.0.1"),
                          stdout=subprocess.DEVNULL)

# Count draw calls without changing the rendering loop.
instrument = """() => {
  window.__draws = 0;
  for (const type of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) {
    if (!type) continue;
    for (const name of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) {
      if (!Object.prototype.hasOwnProperty.call(type.prototype, name)) continue;
      const original = type.prototype[name];
      type.prototype[name] = function(...args) { window.__draws++; return original.apply(this, args); };
    }
  }
}"""
frames = """async (duration) => {
  const start = performance.now(), initial = window.__draws, intervals = [];
  let last = start;
  await new Promise(resolve => {
    function frame(now) {
      intervals.push(now - last); last = now;
      if (now - start >= duration) resolve(); else requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });
  const sorted = intervals.slice(1).sort((a,b) => a-b);
  return {elapsedMs: Math.round(performance.now()-start), frames: intervals.length,
    p95FrameMs: Math.round(sorted[Math.floor((sorted.length-1)*.95)] * 10)/10,
    drawCalls: window.__draws-initial};
}"""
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
        samples = []
        for _ in range(args.runs):
            context = browser.new_context(viewport={"width": args.width, "height": args.height},
                                          reduced_motion="no-preference")
            page = context.new_page()
            page.add_init_script("(" + instrument + ")()")
            page.goto(base + "/labs.html#astar")
            page.locator("#panel-astar h2").wait_for()
            opening = page.evaluate("""() => { window.__opening = performance.now(); return window.__opening; }""")
            page.locator("#tab-memory3d").click()
            page.locator("#panel-memory3d h2").wait_for()
            canvas = page.locator("#panel-memory3d canvas")
            canvas.wait_for(timeout=15000)
            page.evaluate("() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")
            open_ms = page.evaluate("() => Math.round(performance.now() - window.__opening)")
            renderer = canvas.evaluate("""c => {
              const gl = c.getContext('webgl2') || c.getContext('webgl');
              if (!gl) return 'unavailable';
              const ext = gl.getExtension('WEBGL_debug_renderer_info');
              return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
            }""")
            idle = page.evaluate(frames, 1200)
            page.locator("#mem3d-play").click()
            playback = page.evaluate(frames, 1200)
            if page.locator("#mem3d-play").inner_text() == "Pause":
                page.locator("#mem3d-play").click()
            page.goto(base + "/soc_analyst_guide.html")
            scroll = page.evaluate("""async () => {
              const start = performance.now(), max = document.documentElement.scrollHeight-innerHeight;
              for (let i=1; i<=12; i++) {
                window.scrollTo({top: max*i/12, behavior:'instant'});
                await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
              }
              return {elapsedMs: Math.round(performance.now()-start), distancePx: Math.round(max)};
            }""")
            samples.append({"renderer": renderer, "first3dOpenMs": open_ms,
                            "idle": idle, "playback": playback, "socScroll": scroll})
            context.close()
        report = {"environment": {"platform": platform.platform(), "browser": browser.version,
                  "viewport": [args.width, args.height], "runs": args.runs,
                  "network": "localhost, unthrottled", "device": "local browser; viewport is emulated"},
                  "median": {"first3dOpenMs": round(statistics.median(s["first3dOpenMs"] for s in samples))},
                  "samples": samples}
        for phase in ["idle", "playback", "socScroll"]:
            report["median"][phase] = {key: round(statistics.median(s[phase][key] for s in samples), 1)
                                       for key in samples[0][phase]}
        browser.close()
    print(json.dumps(report, indent=2))
    if args.output:
        args.output.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
finally:
    server.terminate()
    server.wait(timeout=10)
