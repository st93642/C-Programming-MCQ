"""Check representative selected controls and SVG colors in both themes."""
import argparse
import json
import os
import platform
import re
import socket
import subprocess
import time
import urllib.request
from pathlib import Path
from datetime import datetime, timezone
from playwright.sync_api import sync_playwright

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


def luminance(color):
    channels = [float(n) / 255 for n in re.findall(r"[\d.]+", color)[:3]]
    assert len(channels) == 3, color
    r, g, b = [v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in channels]
    return .2126 * r + .7152 * g + .0722 * b


def ratio(a, b):
    x, y = sorted((luminance(a), luminance(b)))
    return (y + .05) / (x + .05)


results = []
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
        browser = playwright.chromium.launch(executable_path=os.environ.get("CHROMIUM_EXECUTABLE"),
                                             args=["--disable-webgl"])
        for theme in ("light", "dark"):
            context = browser.new_context(viewport={"width": 1280, "height": 900}, reduced_motion="reduce")
            context.add_init_script(f"localStorage.setItem('mcq-theme', '{theme}')")
            page = context.new_page()
            page.goto(base + "/labs.html#optimizer", wait_until="networkidle")
            # Select an instruction with an incoming edge in the displayed graph.
            buttons = page.locator("#optimizer-ir button")
            for index in range(buttons.count()):
                buttons.nth(index).click()
                if page.locator(".optimizer-edge.is-active").count():
                    break
            assert page.locator(".optimizer-edge.is-active").count(), "No active edge"
            colors = page.evaluate("""() => {
              const style = selector => getComputedStyle(document.querySelector(selector));
              let el = document.querySelector('#optimizer-graph'), bg;
              while (el) {
                bg = getComputedStyle(el).backgroundColor;
                if (bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') break;
                el = el.parentElement;
              }
              const node = style('.optimizer-node.is-active rect');
              return { background: bg, edge: style('.optimizer-edge.is-active').stroke,
                border: node.stroke, fill: node.fill, text: style('.optimizer-node.is-active text').fill };
            }""")
            checks = {"edge": (colors["edge"], colors["background"], 3),
                      "node border": (colors["border"], colors["fill"], 3),
                      "node text": (colors["text"], colors["fill"], 4.5)}
            measured = {}
            for name, (foreground, background, minimum) in checks.items():
                value = ratio(foreground, background)
                assert value >= minimum, (theme, name, round(value, 2), foreground, background)
                measured[name] = round(value, 2)
            selected = page.locator(".optimizer-instruction[aria-pressed=true]")
            def button_colors():
                return selected.evaluate("""el => {
                  const color = getComputedStyle(el).color;
                  let node = el, background;
                  while (node) {
                    background = getComputedStyle(node).backgroundColor;
                    if (background !== 'rgba(0, 0, 0, 0)' && background !== 'transparent') break;
                    node = node.parentElement;
                  }
                  return [color, background];
                }""")
            value = ratio(*button_colors())
            assert value >= 4.5, (theme, "selected control", value)
            measured["selected control"] = round(value, 2)
            selected.hover()
            page.wait_for_timeout(100)
            value = ratio(*button_colors())
            assert value >= 4.5, (theme, "hovered selected control", value)
            measured["hovered selected control"] = round(value, 2)
            selected.focus()
            assert selected.evaluate("""el => {
              const s = getComputedStyle(el);
              return (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== 'none';
            }"""), (theme, "missing focus indicator")
            results.append({"theme": theme, "ratios": measured})
            context.close()
        print("PASS representative SVG and focus contrast", json.dumps(results), flush=True)
        browser.close()
finally:
    server.terminate()
    server.wait(timeout=10)
if args.output:
    args.output.write_text(json.dumps({"dateUtc": datetime.now(timezone.utc).isoformat(),
                                      "os": platform.platform(), "browser": browser.version,
                                      "results": results}, indent=2) + "\n", encoding="utf-8")
