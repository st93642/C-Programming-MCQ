# Project Review – C & C++ Study Compendium

Date: 2026-12-27. Written incrementally while working through the review.

## Step 1 – Baseline
- `npm test` passed (25/25) and `node scripts/validate.mjs` reported 0 errors before any change.
- Findings: lockfile mismatch (`bun.lock` vs npm CI), `lint` and `build` both alias the validator, very large files, no `engines` field.

## Step 2 – Drop CI  ✅
- Deleted `.github/workflows/validate.yml`.
- README now says there is no CI and to run `npm test` and `node scripts/validate.mjs` locally.
- Still open: `scripts/server.test.mjs` asserts `/.github/workflows/validate.yml` is not served. It is still a valid dotfile-blocking check, so I left it.

## Step 3 – Split large files  ✅ (partly)
| Before | After |
|---|---|
| `cpp-questions.html` 547 KB | 13 KB page + `assets/cpp-quiz.css`, `cpp-quiz.js`, `cpp-quiz-data.js` (482 KB, data only) |
| `computer-systems-structure-quiz.html` 214 KB | 15 KB page + `css-quiz.css`, `css-quiz.js` (45 KB), `css-quiz-data.js` (141 KB) |
| `soc_analyst_guide.html` 386 KB | 367 KB page + `soc-guide.css`, `soc-guide.js` |
| `exam_answers_all_questions.html` 81 KB | 70 KB page + `exam-review.css`, `exam-review.js` |
| `assets/labs3d/sim-logic.mjs` 178 KB | 12 domain modules `sim-memory`, `sim-cpu`, `sim-ds`, `sim-soc`, `sim-paging`, `sim-concurrency`, `sim-oop`, `sim-stl`, `sim-compiler`, `sim-templates`, `sim-scheduler`, `sim-network`. `sim-logic.mjs` is now a barrel that re-exports them, so imports and tests are unchanged. |

Design choices:
- Extracted scripts are **classic scripts**, not modules, so the five static pages still work over `file://`.
- The cpp question bank went from `<script type="application/json">` to `window.__CPP_QUIZ_DATA__`, because `fetch` of JSON is blocked on `file://`.
- Validator updated:
  - It now reads page-linked classic scripts (`externalClassicJs`).
  - It loads `assets/cpp-quiz-data.js` in a `vm` sandbox instead of looking for the `QUIZ_DATA_START/END` markers.
  - Result: `PASS: 0 errors`, 14 asset JS files, 179 internal refs, and the counts are still 1,095 and 210.
- Not split, on purpose:
  - `soc_analyst_guide.html` (367 KB) is now almost entirely prose and markup. Splitting it needs a content decision (one page per section, or build-time includes), not a mechanical move.
  - `cpp-quiz-data.js` and `css-quiz-data.js` are pure data.
  - `dsa-studio.mjs` (107 KB) and `expansion-logic.mjs` (59 KB) share closure state. They need a design pass before they can be split safely.
- Caveat: no browser run was possible (see Step 6), so runtime behaviour of the moved scripts is verified only by the validator, syntax checks and HTTP 200s on every new asset. The first thing to do is open each quiz page once.

## Step 4 – Freeze passing tests  ✅
- New `scripts/test-changed.mjs`, wired to `npm test`.
  - It hashes each suite's inputs and stores them in `.test-baseline.json`.
  - A suite that passed is skipped until one of its inputs changes.
  - A failing suite is removed from the baseline and re-runs next time.
  - `npm run test:all` or `--force` runs everything.
- Suite inputs:
  - `server.test.mjs` depends on `server.js` and `package.json`.
  - `labs3d.test.mjs` depends on `assets/labs3d/*`, `dsa-quiz-data.mjs`, `dsa-studio.mjs` and `soc-triage.mjs`.
- Verified: after the `sim-logic` split only `labs3d` re-ran (23/23). Server tests were skipped.
- Gap: no tests cover `quiz-common.js`, `cpp-quiz.js`, `css-quiz.js` or the `lab-*.js` files. Edits there trigger no test. Run the validator, which checks escaping, and do a manual check.
- Commit `.test-baseline.json` so the "frozen" state travels with the repo, or add it to `.gitignore` if you prefer it per machine.

## Step 5 – Content accuracy
Method:
- Structural checks on both banks.
- 55 randomly sampled questions (40 cpp, 15 systems) checked by hand against the C++ standard and the course material.
- Cross-check of counts quoted in the README and on `index.html`.

Results:
- **Counts are consistent.**
  - 1,095 cpp and 210 systems questions.
  - 80 DSA questions in 10 topics plus "All".
  - 40 exam items.
  - `correct` indices are always valid and no question appears twice.
  - The 3 repeated "What is shown in the diagram?" systems questions (#187, #188, #201) differ by diagram.
- **Sampled answers were all factually correct.** Examples:
  - `x++ << " " << ++x` is 5 7 in C++17 and undefined before it.
  - `std::list` insertion is O(1) at a known iterator.
  - `upper_bound`, `launder`, `popcount` and `ssize` entries match the standard.
  - 8085 registers and flags and 10101100₂ = 172 are correct.
- Issues, in priority order:
  1. **Weak distractors in "What is X?" questions.** About 400 questions in the Modern C++, STL, Templates and Preprocessor groups are definition prompts. The correct option is the only real sentence, and the others are filler. Examples:
     - `std::make_unique` → "Make unique" / "Unique factory" / "Create unique".
     - `co_await` → "Wait co" / "Co wait".
     - `__TIME__` → "Time macro" / "Macro time".

     These can be answered by length alone, so they don't test knowledge. The correct option is the longest in 50% of cpp questions and 66% of systems questions. Suggested fix: rewrite the distractors as plausible misconceptions.
  2. **"All of the above" in 220 cpp questions (20%).** Many are tautological, for example #325: "try-catch … provides essential try-catch functionality". Suggested fix: keep it for genuine multi-true questions and convert the rest to the existing `multiple` type.
  3. **Case-only distinctions.** #617 (`Hello`/`hello`) and #1001 (`abc`/`Abc`) test real behaviour. Accessible rendering should keep the case visible.
  4. **Fragmented categories.** About 95 category labels overlap, for example `Operators`, `C++ Operators` and `C Operators`; `C++11` and `C++ C++11`; `Exceptions` and `Exception Handling`; `OOP` and `C++ OOP`. Filters therefore split one topic across several chips. Suggested fix: normalize to about 20 categories.
  5. **Wording.** #194 "What type of ROM is widely used in modern computers?" → EEPROM. Flash is the practical answer, though it is a form of EEPROM. Add "(including flash)" or ask a sharper question.
  6. **Systems bank correctness depends on the slides.** "According to the presentation…" items can't be verified without the course material. I spot-checked 15, and all matched standard architecture facts.
  7. **DSA topic overlap.** "Graphs & Shortest Paths" and "Shortest Paths & Flow" overlap.
- Not checked: all 1,095 + 210 answers were not independently verified. Correctness of the long tail (C++20/23, memory-model questions) deserves a second reviewer, or a compiler-backed check of every "What is the output of" item. The exam page claims they were compiler-tested.

## Step 5b – Fixes applied (follow-up)
- **Categories normalized:** 96 labels → 34 in `assets/cpp-quiz-data.js`. Overlapping ones are merged, for example `C++11`, `C++ C++11` and `Modern C++` → `Modern C++ (C++11–20)`; `Exceptions` → `Exception Handling`; the `Progr …` groups were folded into their topics. The category dropdown reads the data, so no code changed. A saved filter that no longer exists falls back to "all".
- **Weak distractors rewritten:** 289 "What is X?" questions had filler wrong options. They now have plausible misconceptions. Each rewrite was checked by script (same option count, correct answer text at the same index, no duplicates, no "all/none of the above"), and 24 samples were read by hand. `correct` indices are untouched. The correct option is now the longest in 282 questions, down from 538.
- The distractors were written by AI and spot-checked, not fully verified. Skim the sample before release.
- **Still open:**
  - The 220 "All of the above" questions (many tautological) need a judgement call per item.
  - The systems bank is unchanged.
  - The systems bank's `correct`-is-longest rate (66%) is unchanged.

## Step 6 – UI/UX review
**Limitation:** the browser subagent hit its usage quota, so no live rendering, screenshots or console check were done. The review below is from static analysis of HTML and CSS plus the served-asset check. Visual issues (contrast, overflow at 390 px, 3D canvas readability) are **not verified** and should be checked manually.

Strengths (from the code):
- Every page has `lang`, one `<h1>`, `<main>`, a skip link, a nav landmark, no `<img>` without `alt` and no `<button>` without `type`.
- `aria-live` is present on the quiz, exam and SOC pages. There are 20 to 87 `aria-label`s per page.
- The theme system has System/Light/Dark, is applied before first paint, and uses `prefers-reduced-motion` and `:focus-visible` in `theme.css` and `labs.css`.
- Responsive breakpoints exist on all pages. `dsa-page.css` has 11 and `labs.css` has 9.
- No inline `onclick` handlers.

Findings:
| # | Sev | Where | Finding / suggestion |
|---|---|---|---|
| 1 | med | `cpp-quiz.css`, `css-quiz.css`, `exam-review.css`, `dsa-page.css`, `soc-guide.css` | No `prefers-reduced-motion` rule, and only `soc-guide.css` has any `:focus-visible` rule. Page-specific animations and custom controls rely on the theme defaults. Add a reduced-motion block and a shared `:focus-visible` outline. |
| 2 | med | All pages | No explicit minimum touch-target size (44 px) on quiz option rows, filter chips and pagination buttons. Add `min-height: 44px` under `@media (pointer: coarse)`. |
| 3 | med | `cpp-questions.html` | 1,095 questions with a fragmented category list (Step 5, item 4) means a long chip row. Use a grouped `<select>` or collapsible groups, and show per-category counts. |
| 4 | med | `soc_analyst_guide.html` | A 367 KB single page. Add a sticky in-page table of contents, "back to top", and lazy rendering or `content-visibility: auto` on sections. |
| 5 | med | `labs.html`, `dsa.html` | They hard-fail on `file://` because of the importmap and the `/vendor` path. Show a visible message ("start `npm start`") when three.js fails to import, instead of an empty canvas. Check that the existing fallback does this. |
| 6 | low | `cpp-quiz`, `css-quiz` | Runtime-shuffled options (css) change between visits. A resumed session can show different letters than the saved answer implies. Persist the seed, as the cpp quiz already does. |
| 7 | low | cpp/css/dsa pages | 11 `style="…"` attributes remain (6 + 3 + 2). Move them to classes so the CSP can drop `'unsafe-inline'` for styles. |
| 8 | low | Home | Counts in the intro ("12 chapters · 8 animations · 80 Qs", "1,095 questions") are hard-coded in several places. Generate them from data, or keep the validator's count check (it exists) and extend it to `index.html`. |
| 9 | low | 3D labs | Canvas has keyboard orbit/zoom (per README). Verify that focus is visible on the canvas and that a text alternative of the current step is announced via `aria-live` (`labs.html` and `dsa.html` have none). |

## Step 7 – Other recommendations
- **Package manager: Bun is kept** (you also work in AI Studio). `bun.lock` stays and the README documents both `bun install` / `bun run start` and the npm equivalents. All scripts are plain `node …`, so they run the same under either. Don't commit a `package-lock.json`, to avoid two lockfiles drifting apart.
- `lint` and `build` both run the validator. Either remove them or wire in a real linter.
- Add `"engines": {"node": ">=20"}`.
- Add smoke tests with a headless DOM (jsdom or Playwright) for the quiz pages. The script extraction showed that these have no runtime coverage.
- Fix indentation of the `sample`/`suffix` lines in `scripts/validate.mjs`. This is cosmetic.

## Files changed
- Removed: `.github/workflows/validate.yml`
- Added: the `assets/*` files listed in Step 3, `scripts/test-changed.mjs`, `.test-baseline.json`, `review.md`
- Modified: the four extracted HTML pages, `assets/labs3d/sim-logic.mjs`, `scripts/validate.mjs`, `package.json`, `README.md`

## Step 8 – Follow-up verification and fixes

- Ran Chromium at 390 px across all seven pages. No horizontal overflow, page exceptions or failed HTTP responses were observed during the smoke run.
- Added an optional Playwright smoke test covering page loading, quiz answer persistence, SOC search, lab initialization and the warning for local-file lab access.
- Added a visible warning for labs when opened via file:// or when a module fails to load. WebGL fallback was already present.
- Added touch target sizing, guide section rendering hints and a back-to-top link. Shared focus and reduced-motion rules were already present in theme.css.
- The systems quiz already persists option orders. Its existing storage behavior was confirmed in Chromium.
- Removed the duplicate lint/build aliases, declared Node 20+, and expanded test cache inputs. Added tests for shared quiz behavior.
- The C/C++ filter already uses a dropdown. Updated its topic count to 34.
- The 220 all-of-the-above items and the systems bank still need an individual content audit. No bulk rewrite was applied because the truth of each option needs review. The previous AI-written distractors also remain only partially audited.

## Step 9 – Content audit

1. Converted 220 C/C++ “All of the above” items to multi-select questions. Each has a specific false statement and three correct statements. Corrected misleading claims during the conversion.
2. Added migration for saved single-choice answers. The previous all-of-the-above selection maps to the new correct selections. The one item whose original correct index differed is handled separately.
3. Reworked 91 systems distractor sets and clarified several questions, including DRAM, the Von Neumann bottleneck and active-high SR latches. Existing answer indices were retained.
4. Compared the earlier C++ option changes with the original bank and reviewed their wording. Tightened 57 definitions, including bounds algorithms, atomics, casts and language-version details.
5. Added a structural regression test for the converted items and a browser check for saved-answer migration.

Course-specific claims and diagram questions still depend on the original course materials. The content review used the available question text and explanations. It did not independently verify every question in both banks against a compiler or the course slides.

## Step 10 – Tutorial access rules and compiler audit

- Added a section to DSA chapter 2 explaining that C++ `struct` and `class` have the same capabilities. Their defaults differ for member access and base-class access. The tutorial includes examples of both.
- Verified the rule against the C++ working draft, [class access](https://timsong-cpp.github.io/cppwp/std20/class.access) and [base access](https://timsong-cpp.github.io/cppwp/std20/class.access.base). The two related quiz explanations already cover both defaults.
- Added a repeatable compiler audit and saved its results in `reports/compiler-audit.json`. All 12 DSA listings passed syntax checks. Of 208 identified quiz prompts, 144 passed syntax checking, 52 matched an executed output, 4 were classified as platform-dependent, 4 as undefined behavior, 3 were conceptual or not extractable, and 1 intentionally contained invalid code.
- Checked all 11 exam trace blocks with context supplied. Ten compiled, and the deliberately invalid option produced the expected compiler error.
- No course slides or source documents were present in the repository. Course-specific questions and diagrams still require the original materials for a full source-by-source audit. Syntax checks alone do not verify the answer to every question.

## Step 11 – Remaining local review checks

- Searched the connected Google Drive metadata for the course titles and related terms. No matching course documents were returned. The original slides remain unavailable for comparison.
- Added a visible keyboard focus outline to the 3D canvas. The canvas's own `outline: none` rule had overridden the shared focus style.
- Confirmed the 3D lab status elements already use polite live announcements. The browser smoke test now checks the memory lab's step announcement and canvas focus styling when WebGL is available.
- Extended the validator to compare home-page chapter, animation, lab and question counts with the underlying content.
- The validator, full automated test suite and Chromium smoke tests passed.

## Step 12 – DSA content and examples

- Corrected the doubling-loop iteration count and clarified the Master Theorem recurrence.
- Clarified standard-library guarantees for map, unordered_map, sort, nth_element and bit operations. Red-black trees and introsort are common implementations. See [std::map](https://en.cppreference.com/cpp/container/map) and [std::sort](https://en.cppreference.com/cpp/algorithm/sort).
- Corrected the unsigned-shift example and clarified the indexing convention for Fenwick updates. Renamed the graph topic to reduce overlap with the shortest-paths and flow topic.
- Added six regression tests covering representative algorithm examples and topic IDs.
- Extended the compiler audit to all 15 DSA quiz code fragments. All 15 passed syntax checking with their assumed surrounding declarations supplied.

## Step 13 – Exam answer review

- Reviewed the 40 exam cards and corrected the identifier answer in question 26. Names containing double underscores are reserved for the implementation under the [C++ identifier rules](https://en.cppreference.com/cpp/language/identifiers.html).
- Made the type-size assumptions explicit in questions 22 and 35. LP64 alone does not determine all sizes in the table.
- Clarified compilation in question 23 and the behavior of square root for negative inputs in question 32. Added a version-aware qualification for identifier characters in question 33.
- Added four exam-content regression tests and included them in both test runners. The HTML validator and all 40 automated tests passed.
- The review covers the available exam text. Course-specific answers have not been independently checked against the unavailable original course materials.

## Step 14 – Exam interaction smoke coverage

- Added browser checks for exam topic filters, search empty states, self-test mode and answer reveal.
- Updated the README to list the exam regression suite and describe the scope of compiler checks more accurately.
- Chromium smoke tests passed on all seven pages at mobile width.
