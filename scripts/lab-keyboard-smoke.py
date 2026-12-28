"""Check lab tab navigation, keyboard controls and accessible status in Chromium."""
import argparse
import json
import os
import re
import socket
import subprocess
import time
import urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

parser = argparse.ArgumentParser()
parser.add_argument("--output", type=Path)
args = parser.parse_args()
root = Path(__file__).resolve().parents[1]
with socket.socket() as sock:
    sock.bind(("127.0.0.1", 0))
    port = sock.getsockname()[1]
base = f"http://127.0.0.1:{port}"
server = subprocess.Popen(["node", "server.js"], cwd=root,
                          env=dict(os.environ, PORT=str(port), HOST="127.0.0.1"),
                          stdout=subprocess.DEVNULL)
results = []
focus_failures = []
actions = {
    "stl3d": r"^push_back\(\)$", "ds3d": r"^Insert Key$",
    "pat3d": r"^Search Prefix$", "soc3d": r"^Send Attack Burst$",
    "allocator": r"^Allocate$", "bits": r"^Operand A bit 0\b",
    "gates": r"^Input A\b", "trace": r"^Next$",
}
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
        version = browser.version
        for width in (390, 1280):
            page = browser.new_page(viewport={"width": width, "height": 900}, reduced_motion="reduce")
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.goto(base + "/labs.html", wait_until="networkidle")
            picker_toggle = page.locator("#labs-picker-toggle")
            catalog_body = page.locator("#labs-catalog-body")
            if width <= 960:
                expect(picker_toggle).to_be_visible()
                expect(picker_toggle).to_have_attribute("aria-expanded", "false")
                expect(catalog_body).to_be_hidden()
                picker_toggle.focus()
                page.keyboard.press("Enter")
                expect(picker_toggle).to_have_attribute("aria-expanded", "true")
                expect(catalog_body).to_be_visible()
                picker_toggle.focus()
                page.keyboard.press("Enter")
                expect(picker_toggle).to_have_attribute("aria-expanded", "false")
                expect(catalog_body).to_be_hidden()
                picker_toggle.click()
                expect(catalog_body).to_be_visible()
            tabs = page.locator(".lab-tab[role=tab]")
            ids = [tab.get_attribute("data-lab") for tab in tabs.all()]
            assert len(ids) == len(set(ids)) and len(ids) > 0
            page.locator(".lab-tab[aria-selected=true]").focus()
            for index, lab in enumerate(ids):
                tab = page.locator("#tab-" + lab)
                expect(tab).to_be_focused()
                expect(tab).to_have_attribute("aria-selected", "true")
                expect(tab).to_have_attribute("tabindex", "0")
                expect(tab).to_have_attribute("aria-controls", "panel-" + lab)
                panel = page.locator("#panel-" + lab)
                expect(panel).to_be_visible()
                expect(panel.locator("h2").first).to_be_visible()
                expect(panel).to_have_attribute("aria-labelledby", "tab-" + lab)
                # Check computed accessible names using Playwright's role queries.
                for role in ("button", "slider", "textbox", "combobox", "checkbox", "radio", "spinbutton"):
                    controls = panel.get_by_role(role)
                    named = panel.get_by_role(role, name=re.compile(r"\S"))
                    assert controls.count() == named.count(), (width, lab, "unnamed", role)
                statuses = panel.locator('[role="status"], [role="log"], [aria-live="polite"]')
                assert statuses.count() > 0, (width, lab, "no live status")
                status_text = """el => [...el.querySelectorAll('[role="status"], [role="log"], [aria-live="polite"]')]
                  .map(node => node.textContent.trim()).join('|')"""
                assert panel.evaluate(status_text).replace("|", "").strip(), (width, lab, "empty status")
                fallback = panel.locator(".lab3d-fallback")
                if fallback.count():
                    expect(fallback).to_be_visible()
                    assert "WebGL" in fallback.inner_text(), lab
                # Walk the actual Tab order through all enabled, sequentially focusable controls.
                count = panel.evaluate("""el => {
                  const nodes = [...el.querySelectorAll('button, input, select, textarea, a[href], [tabindex]')]
                    .filter(n => n.tabIndex >= 0 && !n.disabled && n.getClientRects().length &&
                      getComputedStyle(n).visibility === 'visible' && !n.closest('[hidden], [inert]'));
                  nodes.forEach((n, i) => n.dataset.labAuditIndex = String(i));
                  return nodes.length;
                }""")
                assert count > 0, lab
                panel.locator('[data-lab-audit-index="0"]').focus()
                seen = {0}
                for _ in range(count + 20):
                    if len(seen) == count:
                        break
                    page.keyboard.press("Tab")
                    current = panel.evaluate("""el => !el.contains(document.activeElement) ? 'outside'
                      : document.activeElement.dataset.labAuditIndex ?? 'other'""")
                    if current == "outside":
                        break
                    if current != "other":
                        seen.add(int(current))
                assert len(seen) == count, (width, lab, "unreachable", count, sorted(set(range(count)) - seen))
                action = panel.get_by_role("button", name=re.compile(actions.get(lab, r"^Next\b"))).first
                expect(action).to_be_enabled()
                before = panel.evaluate(status_text)
                if lab in ("pointers", "trace"):
                    panel.locator('[role="status"]').first.evaluate(
                        "el => el.dataset.labStatusAudit = 'persistent'")
                action.focus()
                page.keyboard.press("Enter")
                page.wait_for_function("""({id, before}) => {
                  const el = document.getElementById(id);
                  return [...el.querySelectorAll('[role="status"], [role="log"], [aria-live="polite"]')]
                    .map(node => node.textContent.trim()).join('|') !== before;
                }""", arg={"id": "panel-" + lab, "before": before}, timeout=3000)
                after = panel.evaluate(status_text)
                assert after != before, (width, lab, "status did not change")
                if lab in ("pointers", "trace"):
                    assert panel.locator('[data-lab-status-audit="persistent"]').count() == 1, (lab, "live region replaced")
                check_id = panel.locator(".concept-check").first.get_attribute("data-check-id")
                assert page.evaluate("([lab, id]) => window.labCatalog.labs[lab].includes(id)", [lab, check_id]), (lab, check_id)
                if lab in ("pointers", "bits", "gates", "trace", "memory3d"):
                    check = panel.locator(".concept-check").first
                    expect(check).to_have_count(1)
                    option = check.locator(".concept-opt-btn").first
                    option.click()
                    expect(check.locator("[role=status]")).not_to_be_empty()
                    if lab == "memory3d":
                        panel.locator("#mem3d-play").click()
                        option.focus()
                        page.wait_for_timeout(1200)
                        expect(option).to_be_focused()
                        expect(check.locator("[role=status]")).not_to_be_empty()
                        panel.locator("#mem3d-play").click()
                    else:
                        action.click()
                        expect(check).to_have_count(1)
                        expect(check.locator("[role=status]")).not_to_be_empty()
                if not panel.evaluate("el => el.contains(document.activeElement)"):
                    focus_failures.append((width, lab))
                results.append({"lab": lab, "width": width, "tabbableControls": count,
                                "liveStatus": True, "webglFallback": bool(fallback.count())})
                tab.focus()
                page.keyboard.press("ArrowRight")
                if index + 1 == len(ids):
                    expect(page.locator("#tab-" + ids[0])).to_be_focused()
            assert not errors, errors
            print(f"PASS {len(ids)} labs, keyboard and live status at {width}px", flush=True)
            page.close()
        browser.close()
        assert not focus_failures, ("Focus lost after keyboard action", focus_failures)
finally:
    server.terminate()
    server.wait(timeout=10)
if args.output:
    args.output.write_text(json.dumps({"browser": version, "results": results}, indent=2) + "\n", encoding="utf-8")
