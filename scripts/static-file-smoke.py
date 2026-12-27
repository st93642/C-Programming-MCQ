"""Verify the documented direct-file experience of the five static pages."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
pages = ["index.html", "cpp-questions.html", "computer-systems-structure-quiz.html",
         "exam_answers_all_questions.html", "soc_analyst_guide.html"]
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=os.environ.get("CHROMIUM_EXECUTABLE"))
    for name in pages:
        page = browser.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto((root / name).as_uri())
        expect(page.locator("main h1")).to_have_count(1)
        if name == "cpp-questions.html":
            page.locator("#category-filter").select_option("Arrays")
            expect(page.locator("#questions-container .option input").first).to_be_visible()
        elif name == "soc_analyst_guide.html":
            page.locator("#soc-guide-search").fill("4625")
            expect(page.locator("#soc-search-status")).to_contain_text('matching "4625"')
            page.locator("#soc-search-clear").click()
            expect(page.locator(".soc-drill-card")).to_have_count(6)
            page.locator(".soc-drill-card").first.locator(".soc-drill-opt").nth(1).click()
            expect(page.locator(".soc-drill-card").first.locator(".soc-drill-feedback")).to_contain_text("Correct")
        assert not errors, (name, errors)
        print("PASS file", name)
        page.close()
    browser.close()
