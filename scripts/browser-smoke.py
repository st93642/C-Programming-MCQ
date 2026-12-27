import os
import socket
import subprocess
import time
import urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with socket.socket() as sock:
    sock.bind(("127.0.0.1", 0))
    port = sock.getsockname()[1]
env = dict(os.environ, PORT=str(port), HOST="127.0.0.1")
server = subprocess.Popen(["node", "server.js"], cwd=root, env=env, stdout=subprocess.DEVNULL)
base = f"http://127.0.0.1:{port}"
pages = ["index.html", "cpp-questions.html", "computer-systems-structure-quiz.html",
         "exam_answers_all_questions.html", "soc_analyst_guide.html", "dsa.html", "labs.html"]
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
        for name in pages:
            page = browser.new_page(viewport={"width": 390, "height": 844})
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.on("response", lambda response: errors.append(f"HTTP {response.status}: {response.url}") if response.status >= 400 else None)
            page.goto(f"{base}/{name}", wait_until="networkidle")
            assert page.locator("main h1").count() == 1, name
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), f"Overflow: {name}"
            if name == "cpp-questions.html":
                page.locator("#questions-container .option input").first.check()
                page.reload(wait_until="networkidle")
                assert page.locator("#questions-container .option input:checked").count() == 1
            if name == "computer-systems-structure-quiz.html":
                page.locator("#options-mount input").first.check()
                page.reload(wait_until="networkidle")
                assert page.locator("#options-mount input:checked").count() == 1
            if name == "exam_answers_all_questions.html":
                cards = page.locator(".question-card")
                assert cards.count() == 40
                page.locator('[data-topic-filter="pointers"]').click()
                assert page.locator('[data-topic-filter="pointers"]').get_attribute("aria-pressed") == "true"
                assert page.locator(".question-card:visible").count() > 0
                page.locator("#exam-search").fill("no-matching-exam-question-xyz")
                assert page.locator("#exam-empty-state").is_visible()
                assert page.locator(".question-card:visible").count() == 0
                page.locator("#exam-search").fill("")
                page.locator('[data-topic-filter="all"]').click()
                page.locator("#study-mode-btn").click()
                first = cards.first
                assert not first.locator(".explanation").is_visible()
                first.locator(".reveal-btn").click()
                assert first.locator(".explanation").is_visible()
                page.locator("#study-mode-btn").click()
                assert first.locator(".explanation").is_visible()
            if name == "soc_analyst_guide.html":
                page.locator("#soc-guide-search").fill("4625")
                assert "Showing all 19" not in page.locator("#soc-search-status").inner_text()
            if name == "labs.html":
                assert page.locator(".lab3d-canvas, .lab3d-fallback").count() > 0
                status = page.locator("#mem3d-status")
                assert status.get_attribute("aria-live") == "polite"
                before = status.inner_text()
                page.locator("#mem3d-next").click()
                assert status.inner_text() != before
                canvas = page.locator("#panel-memory3d .lab3d-canvas")
                if canvas.count():
                    page.keyboard.press("Tab")
                    canvas.focus()
                    assert canvas.evaluate("""el => el.matches(':focus-visible') &&
                        getComputedStyle(el).outlineStyle !== 'none'""")
            if name == "dsa.html":
                assert page.get_by_role("heading", name="struct and class in C++").is_visible()
            assert not errors, f"{name}: {errors}"
            print(f"PASS {name}")
            page.close()
        page = browser.new_page()
        page.add_init_script("""localStorage.setItem('mcq-cpp-quiz-state-v1', JSON.stringify({
            version: 1, seed: 123, currentQuestion: 7, userAnswers: {7: 3},
            checked: {7: true}, isTimerRunning: false
        }))""")
        page.goto(f"{base}/cpp-questions.html", wait_until="networkidle")
        assert page.locator("#questions-container input[type=checkbox]:checked").count() == 3
        assert page.locator("#questions-container input[type=checkbox]").count() == 4
        page.close()
        page = browser.new_page()
        page.goto(f"{base}/index.html")
        page.evaluate("""() => {
          localStorage.setItem('mcq-cpp-quiz-state-v1', JSON.stringify({
            version: 1, seed: 123, currentQuestion: 0, userAnswers: {0: 0}, checked: {0: true}
          }));
          localStorage.setItem('css-quiz-state-v1', JSON.stringify({
            currentQuestion: 0, userAnswers: [1, ...Array(209).fill(null)],
            checkedMap: {0: true}, optionOrders: []
          }));
        }""")
        page.goto(f"{base}/cpp-questions.html", wait_until="networkidle")
        page.goto(f"{base}/computer-systems-structure-quiz.html", wait_until="networkidle")
        page.goto(f"{base}/index.html", wait_until="networkidle")
        assert "1 / 1,095" in page.locator("#home-progress-strip").inner_text()
        assert "1 / 210" in page.locator("#home-progress-strip").inner_text()
        assert page.evaluate("""() => {
          const cpp = JSON.parse(localStorage.getItem('mcq-cpp-quiz-state-v1'));
          const sys = JSON.parse(localStorage.getItem('css-quiz-state-v1'));
          return cpp.version === 2 && cpp.records['cpp-0001'].answer === 0 &&
            sys.version === 2 && sys.records['sys-0001'].answer === 1;
        }""")
        page.goto(f"{base}/computer-systems-structure-quiz.html", wait_until="networkidle")
        assert page.locator("#options-mount input:checked").count() == 1
        page.close()
        for name, options, check, feedback, results in [
            ("cpp-questions.html", "#questions-container .option input", "#check-answer-btn",
             ".answer-feedback.show", "#results-container"),
            ("computer-systems-structure-quiz.html", "#options-mount input", "#check-btn",
             "#answer-feedback .callout", "#results-section"),
        ]:
            page = browser.new_page(viewport={"width": 1280, "height": 900})
            page.goto(f"{base}/{name}", wait_until="networkidle")
            page.locator(options).first.check()
            page.locator(check).click()
            assert page.locator(feedback).first.is_visible(), name
            page.locator("#next-btn").click()
            page.locator("#prev-btn").click()
            assert page.locator(options + ":checked").count() == 1, name
            page.reload(wait_until="networkidle")
            assert page.locator(options + ":checked").count() == 1, name
            page.locator("#submit-btn").click()
            page.locator("#confirm-submit-btn").click()
            assert page.locator(results).is_visible(), name
            page.locator("#review-back-btn").click()
            page.locator("#reset-btn").click()
            page.locator("#confirm-reset-btn").click()
            assert page.locator(options + ":checked").count() == 0, name
            page.close()

            page = browser.new_page()
            page.add_init_script("""(() => {
              Storage.prototype.getItem = Storage.prototype.setItem =
                function () { throw new Error('Storage unavailable'); };
            })() """)
            page.goto(f"{base}/{name}", wait_until="networkidle")
            page.locator(options).first.check()
            page.locator(check).click()
            assert page.locator(feedback).first.is_visible(), name
            page.close()
        for name in ["labs.html", "dsa.html"]:
            page = browser.new_page()
            page.goto((root / name).as_uri())
            assert page.locator("#lab-load-status").is_visible()
            page.close()
        browser.close()
finally:
    server.terminate()
    server.wait(timeout=10)

