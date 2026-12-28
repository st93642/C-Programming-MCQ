"""Measure standalone lab entry points and the first switch to a 3D lab."""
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
                  "webgl": "disabled", "runs": args.runs}, "labs": {}}
        for lab in ["astar", "allocator", "optimizer", "memory3d"]:
            samples = []
            for _ in range(args.runs):
                context = browser.new_context(viewport={"width": 1280, "height": 900})
                page = context.new_page()
                errors = []
                page.on("pageerror", lambda error: errors.append(str(error)))
                start = time.perf_counter()
                page.goto(base + "/labs.html#" + lab)
                page.locator("#panel-" + lab + " h2").wait_for()
                ready_ms = round((time.perf_counter() - start) * 1000)
                initial = page.evaluate("""() => {
                  const nav = performance.getEntriesByType('navigation')[0];
                  const resources = performance.getEntriesByType('resource');
                  return {domMs: Math.round(nav.domContentLoadedEventEnd),
                    resourceBytes: resources.reduce((s,r) => s+r.encodedBodySize, 0),
                    threeBytes: resources.filter(r => r.name.includes('/vendor/three/')).reduce((s,r) => s+r.encodedBodySize, 0)};
                }""")
                switch_ms = 0
                if lab != "memory3d":
                    start = time.perf_counter()
                    page.locator("#tab-memory3d").click()
                    page.locator("#panel-memory3d h2").wait_for()
                    switch_ms = round((time.perf_counter() - start) * 1000)
                if errors:
                    raise RuntimeError(f"{lab}: {errors}")
                samples.append(dict(initial, readyMs=ready_ms, firstMemorySwitchMs=switch_ms))
                context.close()
            median = {key: round(statistics.median(s[key] for s in samples)) for key in samples[0]}
            report["labs"][lab] = {"median": median, "samples": samples}
            print(lab, median)
        browser.close()
    if args.output:
        args.output.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
finally:
    server.terminate()
    server.wait(timeout=10)
