"""Measure local page loads and representative interactions with Playwright."""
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
parser.add_argument("--output", type=Path)
args = parser.parse_args()
if args.runs < 1:
    parser.error("--runs must be positive")
root = Path(__file__).resolve().parents[1]
with socket.socket() as sock:
    sock.bind(("127.0.0.1", 0))
    port = sock.getsockname()[1]
base = f"http://127.0.0.1:{port}"
server = subprocess.Popen(["node", "server.js"], cwd=root,
                          env=dict(os.environ, PORT=str(port), HOST="127.0.0.1"),
                          stdout=subprocess.DEVNULL)
pages = ["index.html", "cpp-questions.html", "computer-systems-structure-quiz.html",
         "exam_answers_all_questions.html", "soc_analyst_guide.html", "dsa.html", "labs.html"]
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
        report = {"environment": {"browser": browser.version, "platform": platform.platform(),
                  "viewport": "1280x900", "network": "localhost, unthrottled, fresh context per run",
                  "webgl": "disabled", "runs": args.runs}, "pages": {}}
        for name in pages:
            samples = []
            for _ in range(args.runs):
                context = browser.new_context(viewport={"width": 1280, "height": 900})
                page = context.new_page()
                errors = []
                page.on("pageerror", lambda error: errors.append(str(error)))
                page.add_init_script("""window.__longTasks = [];
                  if (typeof PerformanceObserver !== 'undefined') {
                    try { new PerformanceObserver(list => {
                      for (const entry of list.getEntries()) window.__longTasks.push(entry.duration);
                    }).observe({type:'longtask', buffered:true}); } catch (_) {}
                  }""")
                page.goto(base + "/" + name, wait_until="load")
                timing = page.evaluate("""() => {
                  const nav = performance.getEntriesByType('navigation')[0];
                  const resources = performance.getEntriesByType('resource').map(r => ({
                    name: new URL(r.name).pathname, bytes: r.encodedBodySize,
                    transfer: r.transferSize, durationMs: Math.round(r.duration)
                  }));
                  return {domMs: Math.round(nav.domContentLoadedEventEnd), loadMs: Math.round(nav.loadEventEnd),
                    documentBytes: nav.encodedBodySize, resourceBytes: resources.reduce((s,r) => s+r.bytes, 0),
                    transferBytes: nav.transferSize + resources.reduce((s,r) => s+r.transfer, 0),
                    largest: resources.sort((a,b) => b.bytes-a.bytes).slice(0, 5)};
                }""")
                interaction = {}
                if name == "cpp-questions.html":
                    start = time.perf_counter()
                    page.locator("#category-filter").select_option("Arrays")
                    page.evaluate("() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")
                    interaction["categoryChangeMs"] = round((time.perf_counter() - start) * 1000)
                elif name == "soc_analyst_guide.html":
                    start = time.perf_counter()
                    page.locator("#soc-guide-search").fill("4625")
                    page.evaluate("() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")
                    interaction["searchMs"] = round((time.perf_counter() - start) * 1000)
                elif name == "dsa.html":
                    start = time.perf_counter()
                    page.locator("#dsa-tab-labs").click()
                    page.locator("#dsa-embed-ds3d h2").wait_for()
                    page.evaluate("() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")
                    interaction["firstLabMs"] = round((time.perf_counter() - start) * 1000)
                timing["interactions"] = interaction
                timing["longTaskMs"] = page.evaluate("() => Math.round(window.__longTasks.reduce((a,b) => a+b, 0))")
                if errors:
                    raise RuntimeError(f"{name}: {errors}")
                samples.append(timing)
                context.close()
            report["pages"][name] = {
                "median": {key: round(statistics.median(s[key] for s in samples))
                           for key in ["domMs", "loadMs", "documentBytes", "resourceBytes", "transferBytes", "longTaskMs"]},
                "interactions": {key: round(statistics.median(s["interactions"][key] for s in samples))
                                 for key in samples[0]["interactions"]},
                "largest": samples[-1]["largest"], "samples": samples}
            print(name, report["pages"][name]["median"], report["pages"][name]["interactions"])
        browser.close()
    if args.output:
        args.output.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
finally:
    server.terminate()
    server.wait(timeout=10)
