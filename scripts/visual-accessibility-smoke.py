"""Inspect solid text contrast, control sizes and narrow reflow in Chromium."""
import argparse
import json
import os
import socket
import subprocess
import time
import urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("--output", type=Path, help="Save the full heuristic findings")
args = parser.parse_args()
root = Path(__file__).resolve().parents[1]
scan = (root / "scripts/visual-accessibility-scan.js").read_text(encoding="utf-8")
pages = ["index.html", "cpp-questions.html", "computer-systems-structure-quiz.html",
         "exam_answers_all_questions.html", "soc_analyst_guide.html", "dsa.html", "labs.html"]
with socket.socket() as sock:
    sock.bind(("127.0.0.1", 0))
    port = sock.getsockname()[1]
base = f"http://127.0.0.1:{port}"
server = subprocess.Popen(["node", "server.js"], cwd=root,
                          env=dict(os.environ, PORT=str(port), HOST="127.0.0.1"),
                          stdout=subprocess.DEVNULL)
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
        browser = playwright.chromium.launch(executable_path=os.environ.get("CHROMIUM_EXECUTABLE"))
        version = browser.version
        fixture = browser.new_page()
        fixture.set_content('<p style="color:#aaa;background:white">Low contrast</p>'
                            '<button style="width:12px;height:12px;padding:0">x</button>')
        known = fixture.evaluate(scan)
        assert any(item["text"] == "Low contrast" for item in known["contrast"])
        assert known["smallTargets"], "The target-size fixture was not detected"
        fixture.close()
        for theme in ("light", "dark"):
            for width in (320, 640, 1280):
                context = browser.new_context(viewport={"width": width, "height": 900},
                                              reduced_motion="reduce")
                context.add_init_script(f"localStorage.setItem('mcq-theme', '{theme}')")
                for name in pages:
                    page = context.new_page()
                    page.goto(f"{base}/{name}", wait_until="networkidle")
                    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (name, theme, width)
                    if width != 640:
                        finding = page.evaluate(scan)
                        assert finding["checked"] > 0, (name, theme, width, "No text checked")
                        assert not finding["contrast"], (name, theme, width, finding["contrast"][:8])
                        assert not finding["smallTargets"], (name, theme, width, finding["smallTargets"][:8])
                        results.append({"page": name, "theme": theme, "width": width, **finding})
                        print(f"{name} {theme} {width}px: {len(finding['contrast'])} contrast groups, "
                              f"{len(finding['smallTargets'])} small controls", flush=True)
                    if width == 1280:
                        toggle = page.locator("[data-theme-toggle]:visible").first
                        toggle.focus()
                        assert toggle.evaluate("""el => {
                          const s = getComputedStyle(el);
                          return (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) ||
                            s.boxShadow !== 'none';
                        }"""), (name, theme, "Missing focus indicator")
                        primary = page.locator(".btn-primary:visible:not(:disabled)").first
                        if primary.count():
                            primary.hover()
                            page.wait_for_timeout(200)
                            state = primary.evaluate(scan)
                            assert not state["contrast"], (name, theme, "Hover contrast", state["contrast"])
                    page.close()
                context.close()
        touch = browser.new_context(viewport={"width": 320, "height": 800}, has_touch=True,
                                    reduced_motion="reduce")
        for name, selector in (("index.html", ".hub-quick-links a"),
                               ("index.html", ".study-links a"),
                               ("labs.html", ".tutorial-card-link"),
                               ("exam_answers_all_questions.html", ".lab-jump-list a")):
            page = touch.new_page()
            page.goto(f"{base}/{name}", wait_until="networkidle")
            assert page.evaluate("matchMedia('(pointer: coarse)').matches"), "Coarse pointer not emulated"
            for link in page.locator(selector).all():
                assert link.evaluate("el => el.getBoundingClientRect().height >= 44"), (name, selector)
            page.close()
        touch.close()
        browser.close()
finally:
    server.terminate()
    server.wait(timeout=10)
if args.output:
    args.output.write_text(json.dumps({"browser": version, "results": results}, indent=2) + "\n", encoding="utf-8")
