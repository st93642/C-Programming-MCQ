"""Profile SOC guide startup, search and scrolling in Chromium."""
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
parser.add_argument("--width", type=int, default=1280)
parser.add_argument("--baseline-ref", help="Serve the SOC scripts from a local Git revision for comparison")
parser.add_argument("--route-worktree", action="store_true", help="Serve the current scripts through the same browser routes")
parser.add_argument("--output", type=Path)
args = parser.parse_args()
if min(args.runs, args.cpu_rate, args.width) < 1:
    parser.error("runs, CPU rate and width must be positive")
root = Path(__file__).resolve().parents[1]
baseline = {}
if args.baseline_ref and args.route_worktree:
    parser.error("Choose either --baseline-ref or --route-worktree")
if args.baseline_ref:
    for name in ["soc-guide.js", "soc-triage.js"]:
        baseline[name] = subprocess.check_output(
            ["git", "show", f"{args.baseline_ref}:assets/{name}"], cwd=root)
elif args.route_worktree:
    for name in ["soc-guide.js", "soc-triage.js"]:
        baseline[name] = (root / "assets" / name).read_bytes()


def use_baseline(page):
    def handler(source):
        def fulfill(route):
            route.fulfill(body=source, content_type="application/javascript")
        return fulfill
    for name, source in baseline.items():
        page.route("**/assets/" + name, handler(source))


with socket.socket() as sock:
    sock.bind(("127.0.0.1", 0))
    port = sock.getsockname()[1]
base = f"http://127.0.0.1:{port}"
server = subprocess.Popen(["node", "server.js"], cwd=root,
                          env=dict(os.environ, PORT=str(port), HOST="127.0.0.1"),
                          stdout=subprocess.DEVNULL)


def metrics(session):
    return {m["name"]: m["value"] for m in session.send("Performance.getMetrics")["metrics"]}


def profile_summary(profile):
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


search_work = """() => {
  const input = document.querySelector('#soc-guide-search');
  const queries = ['4', '46', '4625', 'KQL 4625', 'Kerberoasting', 'T1110', 'Linux', 'no-match-xyz', ''];
  const start = performance.now();
  for (const q of queries) { input.value = q; input.dispatchEvent(new Event('input', {bubbles:true})); }
  return Math.round(performance.now() - start);
}"""
scroll_work = """async () => {
  const start = performance.now();
  const max = document.documentElement.scrollHeight - innerHeight;
  for (let i=1; i<=12; i++) {
    window.scrollTo({top: max*i/12, behavior:'instant'});
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  }
  return Math.round(performance.now() - start);
}"""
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
            context = browser.new_context(viewport={"width": args.width, "height": 900}, reduced_motion="reduce")
            page = context.new_page()
            use_baseline(page)
            session = context.new_cdp_session(page)
            session.send("Emulation.setCPUThrottlingRate", {"rate": args.cpu_rate})
            session.send("Performance.enable")
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.goto(base + "/soc_analyst_guide.html")
            page.locator(".soc-copy-btn").first.wait_for()
            initial = page.evaluate("""() => {
              const nav = performance.getEntriesByType('navigation')[0];
              return {domMs: Math.round(nav.domContentLoadedEventEnd), loadMs: Math.round(nav.loadEventEnd),
                elements: document.querySelectorAll('*').length, sections: document.querySelectorAll('.content .section[id]').length,
                copyButtons: document.querySelectorAll('.soc-copy-btn').length};
            }""")
            before = metrics(session)
            search_ms = page.evaluate(search_work)
            after = metrics(session)
            scroll_ms = page.evaluate(scroll_work)
            end = metrics(session)
            initial.update(searchBatchMs=search_ms, scrollSampleMs=scroll_ms,
                           searchLayoutMs=round((after["LayoutDuration"] - before["LayoutDuration"]) * 1000, 1),
                           searchScriptMs=round((after["ScriptDuration"] - before["ScriptDuration"]) * 1000, 1),
                           scrollLayoutMs=round((end["LayoutDuration"] - after["LayoutDuration"]) * 1000, 1),
                           scrollScriptMs=round((end["ScriptDuration"] - after["ScriptDuration"]) * 1000, 1),
                           scrollStyleMs=round((end["RecalcStyleDuration"] - after["RecalcStyleDuration"]) * 1000, 1))
            if errors:
                raise RuntimeError(errors)
            samples.append(initial)
            context.close()
        context = browser.new_context(viewport={"width": args.width, "height": 900}, reduced_motion="reduce")
        page = context.new_page()
        use_baseline(page)
        session = context.new_cdp_session(page)
        session.send("Emulation.setCPUThrottlingRate", {"rate": args.cpu_rate})
        session.send("Profiler.enable")
        session.send("Profiler.start")
        page.goto(base + "/soc_analyst_guide.html")
        page.locator(".soc-copy-btn").first.wait_for()
        startup = profile_summary(session.send("Profiler.stop")["profile"])
        session.send("Profiler.start")
        page.evaluate(search_work)
        page.evaluate(scroll_work)
        interactions = profile_summary(session.send("Profiler.stop")["profile"])
        context.close()
        version = browser.version
        browser.close()
        report = {"environment": {"browser": version, "platform": platform.platform(),
                  "viewport": f"{args.width}x900", "network": "localhost, unthrottled, fresh contexts",
                  "cpuRate": args.cpu_rate, "reducedMotion": True, "runs": args.runs,
                  "baselineRef": args.baseline_ref, "routeWorktree": args.route_worktree},
                  "median": {k: round(statistics.median(s[k] for s in samples), 1) for k in samples[0]},
                  "samples": samples, "startupProfile": startup, "interactionProfile": interactions}
        print(report["median"])
        print("Interaction samples", interactions[:5])
        if args.output:
            args.output.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
finally:
    server.terminate()
    server.wait(timeout=10)
