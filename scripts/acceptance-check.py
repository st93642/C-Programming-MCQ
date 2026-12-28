"""Run the project acceptance checks and optionally save a summary."""
import argparse
import json
import os
import platform
import subprocess
import sys
import time
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument("--skip-browser", action="store_true", help="Run core checks only")
parser.add_argument("--output", type=Path, help="Write a JSON summary")
parser.add_argument("--timeout", type=int, default=240, help="Timeout in seconds per check")
args = parser.parse_args()
if args.timeout < 1:
    parser.error("--timeout must be positive")

root = Path(__file__).resolve().parents[1]
npm = "npm.cmd" if os.name == "nt" else "npm"
checks = [
    ("validation", ["node", "scripts/validate.mjs"]),
    ("node tests", [npm, "run", "test:all"]),
    ("question provenance", [npm, "run", "audit:questions"]),
    ("example audit fingerprints", ["node", "scripts/compiler-audit.mjs", "--examples", "--check"]),
]
browser_scripts = [
    "browser-smoke.py", "static-file-smoke.py", "accessibility-smoke.py",
    "visual-accessibility-smoke.py", "lab-keyboard-smoke.py", "view-focus-smoke.py",
    "quick-search-browser-smoke.py",
    "motion-browser-smoke.py", "interaction-contrast-smoke.py", "guided-labs-smoke.py", "study-workflow-smoke.py",
    "cpp-grid-browser-smoke.py", "soc-guide-browser-smoke.py",
    "dsa-lazy-browser-smoke.py", "labs-lazy-browser-smoke.py", "astar-browser-smoke.py",
    "allocator-browser-smoke.py", "optimizer-browser-smoke.py",
]
if not args.skip_browser:
    checks.extend((name, [sys.executable, "scripts/" + name]) for name in browser_scripts)

def summarize_failure(detail):
    """Extract the first failing assertion or error lines so long snapshots never bury the cause."""
    lines = [line.rstrip() for line in (detail or "").splitlines()]
    markers = (
        "AssertionError",
        "playwright._impl._errors.",
        "TimeoutError:",
        "Error:",
        "FAIL:",
        "FAIL ",
        "not ok ",
        "Call log:",
    )
    first_idx = None
    for idx, line in enumerate(lines):
        if any(marker in line for marker in markers):
            first_idx = idx
            break
    if first_idx is None:
        non_empty = [line for line in lines if line.strip()]
        return "\n".join(non_empty[:20])
    start = max(0, first_idx - 4)
    excerpt = []
    for line in lines[start:first_idx + 12]:
        if len(line) > 300:
            excerpt.append(line[:297] + "...")
        else:
            excerpt.append(line)
    return "\n".join(excerpt)


results = []
for name, command in checks:
    print(f"RUN {name}", flush=True)
    start = time.monotonic()
    try:
        completed = subprocess.run(command, cwd=root, stdout=subprocess.PIPE,
                                   stderr=subprocess.STDOUT, text=True, errors="replace",
                                   timeout=args.timeout)
        status = "pass" if completed.returncode == 0 else "fail"
        detail = completed.stdout
        code = completed.returncode
    except subprocess.TimeoutExpired as error:
        status, code = "timeout", None
        detail = str(error.stdout or "")
    except OSError as error:
        status, code, detail = "error", None, str(error)
    elapsed = round(time.monotonic() - start, 2)
    entry = {"name": name, "status": status, "exitCode": code, "seconds": elapsed}
    print(f"{status.upper()} {name} ({elapsed}s)", flush=True)
    if status != "pass":
        summary = summarize_failure(detail)
        entry["failureSummary"] = summary
        if summary:
            print("--- FIRST FAILURE SUMMARY ---", flush=True)
            print(summary, flush=True)
            print("--- END SUMMARY (tail follows) ---", flush=True)
        print(detail[-4000:], flush=True)
    results.append(entry)

passed = all(result["status"] == "pass" for result in results)
report = {"platform": platform.platform(), "browserChecksIncluded": not args.skip_browser,
          "passed": passed, "checks": results}
if args.output:
    destination = args.output if args.output.is_absolute() else root / args.output
    destination.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
print("Acceptance checks passed" if passed else "Acceptance checks failed", flush=True)
sys.exit(0 if passed else 1)
