"""Measure C/C++ quiz startup and navigation in fresh Chromium contexts."""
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
parser.add_argument("--cpu-rate", type=int, default=1)
parser.add_argument("--output", type=Path)
args = parser.parse_args()
if args.runs < 1 or args.cpu_rate < 1:
    parser.error("runs and CPU rate must be positive")
root = Path(__file__).resolve().parents[1]
with socket.socket() as sock:
    sock.bind(("127.0.0.1", 0))
    port = sock.getsockname()[1]
base = f"http://127.0.0.1:{port}"
server = subprocess.Popen(["node", "server.js"], cwd=root,
                          env=dict(os.environ, PORT=str(port), HOST="127.0.0.1"),
                          stdout=subprocess.DEVNULL)


def top_functions(profile):
    nodes = {node["id"]: node for node in profile["nodes"]}
    totals = {}
    for node_id, delta in zip(profile.get("samples", []), profile.get("timeDeltas", [])):
        frame = nodes[node_id]["callFrame"]
        url = frame.get("url", "")
        if "/assets/" not in url:
            continue
        key = (frame.get("functionName") or "(anonymous)", url.split("/assets/")[-1], frame["lineNumber"] + 1)
        totals[key] = totals.get(key, 0) + delta
    return [{"function": k[0], "file": k[1], "line": k[2], "sampleMs": round(v / 1000, 1)}
            for k, v in sorted(totals.items(), key=lambda item: -item[1])[:12]]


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
        samples = []
        for _ in range(args.runs):
            context = browser.new_context(viewport={"width": 1280, "height": 900})
            page = context.new_page()
            session = context.new_cdp_session(page)
            session.send("Emulation.setCPUThrottlingRate", {"rate": args.cpu_rate})
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.goto(base + "/cpp-questions.html")
            page.locator("#active-question-text").wait_for()
            sample = page.evaluate("""() => {
              const nav = performance.getEntriesByType('navigation')[0];
              const resources = performance.getEntriesByType('resource');
              return {domMs: Math.round(nav.domContentLoadedEventEnd), loadMs: Math.round(nav.loadEventEnd),
                resourceBytes: resources.reduce((s,r) => s+r.encodedBodySize, 0),
                navButtons: document.querySelectorAll('.q-nav-btn').length,
                domElements: document.querySelectorAll('*').length};
            }""")
            sample.update(page.evaluate("""() => {
              const next = document.querySelector('#next-btn'), category = document.querySelector('#category-filter');
              let start = performance.now();
              for (let i=0; i<10; i++) next.click();
              const tenNextMs = Math.round(performance.now()-start);
              start = performance.now();
              category.value='Arrays'; category.dispatchEvent(new Event('change'));
              category.value='all'; category.dispatchEvent(new Event('change'));
              return {tenNextMs, filterRoundTripMs: Math.round(performance.now()-start)};
            }"""))
            if errors:
                raise RuntimeError(errors)
            samples.append(sample)
            context.close()
        # A separate profiled run keeps profiler overhead out of the timings above.
        context = browser.new_context(viewport={"width": 1280, "height": 900})
        page = context.new_page()
        session = context.new_cdp_session(page)
        session.send("Emulation.setCPUThrottlingRate", {"rate": args.cpu_rate})
        session.send("Profiler.enable")
        session.send("Profiler.start")
        page.goto(base + "/cpp-questions.html")
        page.locator("#active-question-text").wait_for()
        startup = top_functions(session.send("Profiler.stop")["profile"])
        session.send("Profiler.start")
        page.evaluate("() => { for (let i=0; i<10; i++) document.querySelector('#next-btn').click(); }")
        navigation = top_functions(session.send("Profiler.stop")["profile"])
        context.close()
        browser.close()
        report = {"environment": {"browser": browser.version, "platform": platform.platform(),
                  "viewport": "1280x900", "network": "localhost, unthrottled, fresh contexts",
                  "cpuRate": args.cpu_rate, "runs": args.runs},
                  "median": {k: round(statistics.median(s[k] for s in samples)) for k in samples[0]},
                  "samples": samples, "startupProfile": startup, "navigationProfile": navigation}
        print(report["median"])
        print("Navigation samples", navigation[:5])
        if args.output:
            args.output.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
finally:
    server.terminate()
    server.wait(timeout=10)
