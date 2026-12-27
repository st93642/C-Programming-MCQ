"""Exercise guided paths, review links and local backup in Chromium."""
import json
import os
import socket
import subprocess
import time
import urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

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
            raise RuntimeError("Server exited before startup")
        try:
            urllib.request.urlopen(base, timeout=1).close()
            break
        except OSError:
            time.sleep(0.1)
    else:
        raise RuntimeError("Server did not start")
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.environ.get("CHROMIUM_EXECUTABLE"))
        page = browser.new_page(viewport={"width": 390, "height": 844}, accept_downloads=True)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(base)
        page.get_by_role("link", name="Study C++ object lifetime and ownership").click()
        module = page.locator("#module-ownership")
        expect(module).to_have_attribute("open", "")
        expect(page.locator("#toggle-timer-btn")).to_have_text("Resume Timer")
        page.set_viewport_size({"width": 320, "height": 844})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), "Module overflows at 320px"
        page.set_viewport_size({"width": 390, "height": 844})
        answers = {"lifetime": 1, "cleanup": 0, "move": 2, "weak": 1}
        for key, correct in answers.items():
            exercise = module.locator(f"[data-exercise='{key}']")
            exercise.get_by_role("button", name="Check answer").click()
            expect(exercise.get_by_role("status")).to_contain_text("Choose an answer")
            for wrong in (i for i in range(3) if i != correct):
                exercise.locator("input").nth(wrong).check()
                exercise.get_by_role("button", name="Check answer").click()
                expect(exercise.get_by_role("status")).to_contain_text("Try again")
            exercise.locator("input").nth(correct).check()
            exercise.get_by_role("button", name="Check answer").click()
            expect(exercise.get_by_role("status")).to_contain_text("Correct.")
        module.get_by_role("link", name="Continue to const correctness").click()
        const_module = page.locator("#module-const")
        expect(const_module).to_have_attribute("open", "")
        page.set_viewport_size({"width": 320, "height": 844})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), "Const module overflows at 320px"
        page.set_viewport_size({"width": 390, "height": 844})
        for key, correct in {"pointer": 1, "alias": 0, "method": 1, "constexpr": 1, "cast": 2}.items():
            exercise = const_module.locator(f"[data-const-exercise='{key}']")
            exercise.get_by_role("button", name="Check answer").click()
            expect(exercise.get_by_role("status")).to_contain_text("Choose an answer")
            for wrong in (i for i in range(3) if i != correct):
                exercise.locator("input").nth(wrong).check()
                exercise.get_by_role("button", name="Check answer").click()
                expect(exercise.get_by_role("status")).to_contain_text("Try again")
            exercise.locator("input").nth(correct).check()
            exercise.get_by_role("button", name="Check answer").click()
            expect(exercise.get_by_role("status")).to_contain_text("Correct.")
        module.locator("summary").click()
        expect(page.locator("#toggle-timer-btn")).to_have_text("Resume Timer")
        const_module.locator("summary").click()
        expect(page.locator("#toggle-timer-btn")).to_have_text("Pause Timer")
        page.goto(f"{base}/cpp-questions.html?study=intermediate#module-templates")
        templates = page.locator("#module-templates")
        expect(templates).to_have_attribute("open", "")
        expect(page.locator("#toggle-timer-btn")).to_have_text("Resume Timer")
        page.set_viewport_size({"width": 320, "height": 844})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), "Template module overflows at 320px"
        page.set_viewport_size({"width": 390, "height": 844})
        for key, correct in {"conflict": 1, "value": 2, "reference": 0, "class": 1, "decltype": 1}.items():
            exercise = templates.locator(f"[data-template-exercise='{key}']")
            exercise.get_by_role("button", name="Check answer").click()
            expect(exercise.get_by_role("status")).to_contain_text("Choose an answer")
            for wrong in (i for i in range(3) if i != correct):
                exercise.locator("input").nth(wrong).check()
                exercise.get_by_role("button", name="Check answer").click()
                expect(exercise.get_by_role("status")).to_contain_text("Try again")
            exercise.locator("input").nth(correct).check()
            exercise.get_by_role("button", name="Check answer").click()
            expect(exercise.get_by_role("status")).to_contain_text("Correct.")
        for case, result in {"value": "parameter is int", "reference": "const int&", "conflict": "Deduction fails", "explicit": "Both parameters are double"}.items():
            page.locator("#deduction-case").select_option(case)
            expect(page.locator("#deduction-prev")).to_be_disabled()
            expect(page.locator("[data-deduction-stage='2'] p")).to_have_text("Pending")
            page.locator("#deduction-next").click()
            page.locator("#deduction-next").click()
            expect(page.locator("#deduction-status")).to_contain_text(result)
            expect(page.locator("#deduction-next")).to_be_disabled()
            page.locator("#deduction-prev").click()
            expect(page.locator("#deduction-status")).to_contain_text("Step 2")
        page.emulate_media(reduced_motion="reduce")
        page.locator("#deduction-replay").click()
        expect(page.locator("#deduction-status")).to_contain_text("Step 3")
        page.emulate_media(reduced_motion="no-preference")
        templates.get_by_role("link", name="Templates and move lab").click()
        expect(page.locator("#panel-templ3d")).to_be_visible()
        print("PASS template exercises, deduction visualization and lab navigation")
        page.goto(f"{base}/cpp-questions.html?study=intermediate#module-algorithms")
        algorithms = page.locator("#module-algorithms")
        expect(algorithms).to_have_attribute("open", "")
        expect(page.locator("#toggle-timer-btn")).to_have_text("Resume Timer")
        page.set_viewport_size({"width": 320, "height": 844})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), "Algorithm module overflows at 320px"
        page.set_viewport_size({"width": 390, "height": 844})
        for key, correct in {"iterator": 1, "compare": 0, "search": 0, "remove": 1, "erase": 2}.items():
            exercise = algorithms.locator(f"[data-algorithm-exercise='{key}']")
            exercise.get_by_role("button", name="Check answer").click()
            expect(exercise.get_by_role("status")).to_contain_text("Choose an answer")
            for wrong in (i for i in range(3) if i != correct):
                exercise.locator("input").nth(wrong).check()
                exercise.get_by_role("button", name="Check answer").click()
                expect(exercise.get_by_role("status")).to_contain_text("Try again")
            exercise.locator("input").nth(correct).check()
            exercise.get_by_role("button", name="Check answer").click()
            expect(exercise.get_by_role("status")).to_contain_text("Correct.")
        for case, result in {"sort": "sorted", "search": "index 1", "remove": "size is now 2"}.items():
            page.locator("#algorithm-case").select_option(case)
            expect(page.locator("#algorithm-prev")).to_be_disabled()
            page.locator("#algorithm-next").click()
            expect(page.locator("#algorithm-status")).to_contain_text("Step 2")
            page.locator("#algorithm-prev").click()
            expect(page.locator("#algorithm-status")).to_contain_text("Step 1")
            page.emulate_media(reduced_motion="reduce")
            page.locator("#algorithm-play").click()
            expect(page.locator("#algorithm-status")).to_contain_text(result)
            expect(page.locator("#algorithm-next")).to_be_disabled()
            page.locator("#algorithm-reset").click()
            expect(page.locator("#algorithm-prev")).to_be_disabled()
            page.emulate_media(reduced_motion="no-preference")
        page.locator("#algorithm-step").fill("1")
        expect(page.locator("#algorithm-status")).to_contain_text("Step 2")
        algorithms.get_by_role("link", name="Container lab").click()
        expect(page.locator("#panel-stl3d")).to_be_visible()
        print("PASS algorithm exercises, traces and lab navigation")
        page.goto(f"{base}/cpp-questions.html?study=intermediate#module-errors")
        errors_module = page.locator("#module-errors")
        expect(errors_module).to_have_attribute("open", "")
        expect(page.locator("#toggle-timer-btn")).to_have_text("Resume Timer")
        page.set_viewport_size({"width": 320, "height": 844})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), "Error module overflows at 320px"
        page.set_viewport_size({"width": 390, "height": 844})
        for key, correct in {"unwind": 1, "rethrow": 0, "guarantee": 1, "noexcept": 2, "errno": 0}.items():
            exercise = errors_module.locator(f"[data-error-exercise='{key}']")
            exercise.get_by_role("button", name="Check answer").click()
            expect(exercise.get_by_role("status")).to_contain_text("Choose an answer")
            for wrong in (i for i in range(3) if i != correct):
                exercise.locator("input").nth(wrong).check()
                exercise.get_by_role("button", name="Check answer").click()
                expect(exercise.get_by_role("status")).to_contain_text("Try again")
            exercise.locator("input").nth(correct).check()
            exercise.get_by_role("button", name="Check answer").click()
            expect(exercise.get_by_role("status")).to_contain_text("Correct.")
        for case, result in {"caught": "handles the exception", "rethrow": "handles the exception", "normal": "returns normally"}.items():
            page.locator("#unwind-case").select_option(case)
            expect(page.locator("#unwind-prev")).to_be_disabled()
            page.locator("#unwind-next").click()
            expect(page.locator("#unwind-status")).to_contain_text("Step 2")
            page.locator("#unwind-prev").click()
            expect(page.locator("#unwind-status")).to_contain_text("Step 1")
            page.emulate_media(reduced_motion="reduce")
            page.locator("#unwind-play").click()
            expect(page.locator("#unwind-status")).to_contain_text(result)
            expect(page.locator("#unwind-next")).to_be_disabled()
            page.locator("#unwind-reset").click()
            expect(page.locator("#unwind-prev")).to_be_disabled()
            page.emulate_media(reduced_motion="no-preference")
        page.locator("#unwind-step").fill("1")
        expect(page.locator("#unwind-status")).to_contain_text("Step 2")
        errors_module.get_by_role("link", name="Memory lab").click()
        expect(page.locator("#panel-memory3d")).to_be_visible()
        print("PASS exception exercises, unwinding traces and lab navigation")
        page.goto(f"{base}/cpp-questions.html?study=intermediate#module-concurrency")
        concurrency = page.locator("#module-concurrency")
        expect(concurrency).to_have_attribute("open", "")
        expect(page.locator("#toggle-timer-btn")).to_have_text("Resume Timer")
        page.set_viewport_size({"width": 320, "height": 844})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), "Concurrency module overflows at 320px"
        page.set_viewport_size({"width": 390, "height": 844})
        for key, correct in {"join": 1, "race": 0, "guard": 2, "wait": 0, "atomic": 1}.items():
            exercise = concurrency.locator(f"[data-concurrency-exercise='{key}']")
            exercise.get_by_role("button", name="Check answer").click()
            expect(exercise.get_by_role("status")).to_contain_text("Choose an answer")
            for wrong in (i for i in range(3) if i != correct):
                exercise.locator("input").nth(wrong).check()
                exercise.get_by_role("button", name="Check answer").click()
                expect(exercise.get_by_role("status")).to_contain_text("Try again")
            exercise.locator("input").nth(correct).check()
            exercise.get_by_role("button", name="Check answer").click()
            expect(exercise.get_by_role("status")).to_contain_text("Correct.")
        for case, result in {"race": "undefined behavior", "mutex": "protected increments", "atomic": "Both increments"}.items():
            page.locator("#concurrency-case").select_option(case)
            expect(page.locator("#concurrency-prev")).to_be_disabled()
            page.locator("#concurrency-next").click()
            expect(page.locator("#concurrency-status")).to_contain_text("Step 2")
            page.locator("#concurrency-prev").click()
            expect(page.locator("#concurrency-status")).to_contain_text("Step 1")
            page.emulate_media(reduced_motion="reduce")
            page.locator("#concurrency-play").click()
            expect(page.locator("#concurrency-status")).to_contain_text(result)
            expect(page.locator("#concurrency-next")).to_be_disabled()
            page.locator("#concurrency-reset").click()
            page.emulate_media(reduced_motion="no-preference")
        page.locator("#concurrency-step").fill("1")
        expect(page.locator("#concurrency-status")).to_contain_text("Step 2")
        concurrency.get_by_role("link", name="Concurrency lab").click()
        expect(page.locator("#panel-conc3d")).to_be_visible()
        print("PASS concurrency exercises, shared-state traces and lab navigation")
        page.goto(f"{base}/cpp-questions.html?study=intermediate#module-versions")
        versions = page.locator("#module-versions")
        expect(versions).to_have_attribute("open", "")
        expect(page.locator("#toggle-timer-btn")).to_have_text("Resume Timer")
        page.set_viewport_size({"width": 320, "height": 844})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), "Versions module overflows at 320px"
        page.set_viewport_size({"width": 390, "height": 844})
        for version, count in {"17": 2, "20": 7, "23": 8}.items():
            page.locator("#version-select").select_option(version)
            expect(page.locator("#version-status")).to_contain_text(f"{count} of 8")
            assert page.locator(".version-feature.is-available").count() == count
        for key, correct in {"binding": 1, "span": 0, "concept": 2, "stop": 1, "expected": 2}.items():
            exercise = versions.locator(f"[data-version-exercise='{key}']")
            exercise.get_by_role("button", name="Check answer").click()
            expect(exercise.get_by_role("status")).to_contain_text("Choose an answer")
            for wrong in (i for i in range(3) if i != correct):
                exercise.locator("input").nth(wrong).check()
                exercise.get_by_role("button", name="Check answer").click()
                expect(exercise.get_by_role("status")).to_contain_text("Try again")
            exercise.locator("input").nth(correct).check()
            exercise.get_by_role("button", name="Check answer").click()
            expect(exercise.get_by_role("status")).to_contain_text("Correct.")
        versions.get_by_role("link", name="Modern C++ lab").click()
        expect(page.locator("#panel-cpp203d")).to_be_visible()
        print("PASS version exercises, feature explorer and lab navigation")
        page.goto(f"{base}/cpp-questions.html?study=intermediate#module-ownership")
        module.locator("a", has_text="Explore the memory").click()
        expect(page.locator("#panel-memory3d")).to_be_visible()
        page.get_by_role("link", name="Return to study path").click()
        print("PASS ownership module exercises and lab navigation")
        page.locator("#study-path-select").select_option("intermediate")
        page.locator("#study-path-content input[type=checkbox]").first.check()
        page.reload()
        expect(page.locator("#study-path-select")).to_have_value("intermediate")
        expect(page.locator("#study-path-content input[type=checkbox]").first).to_be_checked()
        page.get_by_role("link", name="Resume Trace graph algorithms").click()
        expect(page.locator("#ch-graphs")).to_be_visible()
        page.get_by_role("link", name="Return to study path").click()
        expect(page.locator("#study-path-select")).to_have_value("intermediate")
        print("PASS path selection, completion and return")

        page.goto(f"{base}/cpp-questions.html?category=Arrays")
        page.get_by_role("button", name="Flag for review").click()
        expect(page.get_by_role("button", name="Flagged for review")).to_have_attribute("aria-pressed", "true")
        page.locator('.option input[value="1"]').check()
        page.get_by_role("button", name="Check Answer").click()
        expect(page.locator(".answer-feedback")).to_contain_text("Incorrect")
        page.goto(f"{base}/computer-systems-structure-quiz.html#module-pipeline")
        pipeline = page.locator("#module-pipeline")
        expect(pipeline).to_have_attribute("open", "")
        expect(page.locator("#toggle-timer")).to_have_text("Paused for study")
        page.set_viewport_size({"width": 320, "height": 844})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), "Pipeline module overflows at 320px"
        page.set_viewport_size({"width": 390, "height": 844})
        for case, on, off in [("alu", "7 total cycles · 0 stall cycles", "11 total cycles · 4 stall cycles"),
                              ("load", "8 total cycles · 1 stall cycle", "11 total cycles · 4 stall cycles"),
                              ("separated", "7 total cycles · 0 stall cycles", "8 total cycles · 1 stall cycle")]:
            page.locator("#pipeline-case").select_option(case)
            page.locator("#pipeline-forward").check()
            expect(page.locator("#pipeline-metrics")).to_contain_text(on)
            page.locator("#pipeline-forward").uncheck()
            expect(page.locator("#pipeline-metrics")).to_contain_text(off)
            expect(page.locator("#pipeline-prev")).to_be_disabled()
            page.locator("#pipeline-next").click()
            expect(page.locator("#pipeline-status")).to_contain_text("Cycle 2")
            page.emulate_media(reduced_motion="reduce")
            page.locator("#pipeline-play").click()
            expect(page.locator("#pipeline-next")).to_be_disabled()
            page.locator("#pipeline-reset").click()
            expect(page.locator("#pipeline-status")).to_contain_text("Cycle 1")
            page.emulate_media(reduced_motion="no-preference")
        for key, correct in {"alu": 0, "load": 1, "off": 1, "separated": 1}.items():
            exercise = pipeline.locator(f"[data-pipeline-exercise='{key}']")
            exercise.get_by_role("button", name="Check answer").click()
            expect(exercise.get_by_role("status")).to_contain_text("Choose an answer")
            for wrong in (i for i in range(3) if i != correct):
                exercise.locator("input").nth(wrong).check()
                exercise.get_by_role("button", name="Check answer").click()
                expect(exercise.get_by_role("status")).to_contain_text("Try again")
            exercise.locator("input").nth(correct).check()
            exercise.get_by_role("button", name="Check answer").click()
            expect(exercise.get_by_role("status")).to_contain_text("Correct.")
        pipeline.locator("summary").click()
        expect(page.locator("#toggle-timer")).to_have_text("Pause")
        page.locator("#toggle-timer").click()
        pipeline.locator("summary").click()
        pipeline.locator("summary").click()
        expect(page.locator("#toggle-timer")).to_have_text("Resume")
        print("PASS pipeline schedules, exercises and quiz timer")
        page.get_by_role("button", name="Flag for review").click()
        page.locator("#options-mount input").first.check()
        page.locator("#check-btn").click()
        page.goto(f"{base}/dsa.html?topic=graphs#quizzes")
        expect(page.locator("#dsa-view-quizzes")).to_be_visible()
        page.locator(".dsa-q-card").first.get_by_role("button", name="Flag for review").click()
        page.locator(".dsa-q-card").first.locator(".dsa-q-opt").first.click()
        page.goto(base)
        page.locator("#build-review").click()
        expect(page.locator("#review-status")).to_contain_text("review questions")
        assert page.locator("#study-review-list li").count() >= 3
        expect(page.locator("#study-review-list li").first).to_contain_text("Missed")
        page.locator("#study-review-list a").first.click()
        expect(page.get_by_role("button", name="Flagged for review")).to_be_visible()
        print("PASS flagged and missed review links")

        page.goto(base)
        with page.expect_download() as download:
            page.locator("#export-study").click()
        backup = json.loads(Path(download.value.path()).read_text(encoding="utf-8"))
        assert backup["version"] == 1 and "mcq-study-flags-v1" in backup["entries"]
        before = page.evaluate("localStorage.getItem('css-quiz-state-v1')")
        page.locator("#import-study").set_input_files({
            "name": "invalid.json", "mimeType": "application/json", "buffer": b'{"version":99}'})
        expect(page.locator("#backup-status")).to_contain_text("Unrecognized")
        page.locator("#import-study").set_input_files({
            "name": "backup.json", "mimeType": "application/json",
            "buffer": json.dumps(backup).encode()})
        expect(page.locator("#import-preview")).to_be_visible()
        checkbox = page.locator("#import-sections input[value='mcq-study-flags-v1']")
        checkbox.check()
        page.evaluate("localStorage.setItem('mcq-study-flags-v1', JSON.stringify({cpp:[],css:[],dsa:[]}))")
        page.on("dialog", lambda dialog: dialog.accept())
        page.locator("#confirm-import").click()
        expect(page.locator("#backup-status")).to_contain_text("imported")
        assert page.evaluate("localStorage.getItem('css-quiz-state-v1')") == before
        assert json.loads(page.evaluate("localStorage.getItem('mcq-study-flags-v1')")) == backup["entries"]["mcq-study-flags-v1"]
        print("PASS export, validation, selective import and confirmation")

        page.goto(f"{base}/cpp-questions.html?question=cpp-0001")
        page.locator("[data-sidebar-toggle]").click()
        page.locator("#reset-btn").click()
        page.locator("#confirm-reset-btn").click()
        page.goto(base)
        page.locator("#build-review").click()
        expect(page.locator("#review-status")).to_contain_text("review questions")
        first = page.locator("#study-review-list li").filter(has_text="C/C++").first
        expect(first).to_contain_text("Flagged")
        assert "Missed" not in first.inner_text()
        assert not errors, errors
        print("PASS quiz reset preserves flags and removes mistakes")
        browser.close()
finally:
    server.terminate()
    server.wait(timeout=10)
