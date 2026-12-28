# Project acceptance checks

The acceptance suite covers the supported entry points and regression tests. The [roadmap](../roadmap.md) tracks open findings, including cases the suite does not yet cover.

## Run the checks

Install the Node dependencies with `npm install`. For browser checks, install Python Playwright and Chromium with `python -m pip install playwright` and `python -m playwright install chromium`. Set `CHROMIUM_EXECUTABLE` to use an existing compatible Chromium.

Run `npm run test:acceptance`. Add `-- --output reports/step10-local.json` to save a summary. Each check has a 240-second timeout by default. Use `-- --timeout 600` to increase it. Checks continue after a failure so independent results remain available. A timeout or failure makes the command exit unsuccessfully.

Use `npm run test:acceptance -- --skip-browser` for the core checks alone. A partial run does not establish browser acceptance. The runner checks published compiler-audit fingerprints without invoking a compiler. Recompiling examples requires the separate compiler audit described in [the audit guide](example-audit.md).

## Coverage

| Entry point | Direct file | Server checks |
| --- | --- | --- |
| Home | Page load | Guided paths, progress, backup and restore |
| C/C++ quiz | Load, filter, grid and saved answers | Navigation, filters, keyboard, submission, reset and storage failure |
| Systems quiz | Page load | Navigation, answer feedback, migration, submission and reset |
| Exam review | Page load | Search, topic filters, self-test and answer visibility |
| SOC guide | Search, drills and investigation | Search, section highlighting, history and investigation |
| DSA | Explains server requirement | Tutorial, deferred lab loading and recovery |
| Interactive labs | Explains server requirement | Lab links, deferred loading, recovery and focused lab controls |

The browser suite also checks narrow layouts, focus and selected accessibility behavior, reduced motion and unavailable WebGL. The visual scan checks solid text colors and control dimensions, including selected coarse-pointer links. It uses Chromium. The manual screen-reader, full contrast, zoom and touch checks in the [accessibility checklist](accessibility.md) remain separate.

## Results and limits

The [recorded run](../reports/step10-acceptance.json) includes the outcome and duration of each check. The [performance report](page-performance.md) records the measurement conditions and tradeoffs for DSA, standalone labs, the C/C++ grid and SOC navigation.

The changes preserve classic scripts for direct-file pages and the server-backed module loading used by DSA and labs. The C/C++ question bank and SOC HTML remain large. SOC layout time and the first opening of a deferred lab remain possible sources of delay. Local Chromium measurements do not establish performance on physical mobile devices. Further work should measure those cases before changing content formats or loading behavior.

## Batch 1 remediation notes

- **Unified Node test inventory**: `scripts/test-inventory.mjs` now backs both `npm test` (`scripts/test-changed.mjs`) and `npm run test:all` (`scripts/test-all.mjs`), including `quick-search.test.mjs`, `guided-labs.test.mjs`, and `lab-catalog.test.mjs`. A search-only edit selects `scripts/quick-search.test.mjs` through `npm test`.
- **Quick Search browser coverage**: `scripts/quick-search-browser-smoke.py` (`npm run test:quick-search`, included in `scripts/acceptance-check.py`) verifies DSA view-to-view and Home-to-DSA routing with Back/Forward, hidden DSA/SOC filter reveal, destination focus and sticky-header clearance at 390px, ARIA combobox keyboard navigation without extra Tab stops, guided exercise direct routes (`#guided-addition`, `#guided-short-circuit`), and `file://` server-required cues.
- **Home targets and workflow locators**: `.study-hub .study-links a` and `.study-hub .study-step a` exceed 24px (28px+ desktop, 44px on coarse pointers), `scripts/visual-accessibility-smoke.py` checks `("index.html", ".study-links a")` under coarse pointer emulation, and `scripts/study-workflow-smoke.py` selects route-specific links by destination while asserting accessible names.
- **Reduced-motion WebGL idle stability**: In `assets/labs3d/engine3d.mjs`, calling `controls.update()` inside `stepFrame()` previously re-fired OrbitControls `change` while `renderBusy` was true, setting `renderDirty = true` and scheduling a trailing frame after startup `afterDraw()` (along with no-op `ResizeObserver` callbacks triggering `resize()`). Guarding `controls.update()` with `inStepFrame`, skipping unchanged `resize()` dimensions, and exposing `data-render-state="idle"` allow `scripts/motion-browser-smoke.py` to wait deterministically for idle state, assert zero idle draws, and assert that a deliberate `#soc3d-defense-toggle` step triggers a redraw.

## Batch 2 remediation notes

- **Home first action and secondary backup**: Added `#home-next-action` directly below the Home `<h1>` so first-time (`Start studying`) and returning (`Continue studying`) learners plus `Review mistakes` appear above the fold at 390x844, while moving local JSON backup and restore into a secondary bottom section (`#study-backup`).
- **Single-row narrow mobile header**: Added a visibly labeled `Pages` menu button (`#site-nav-toggle`) at narrow widths (`<= 760px`) that opens a 2-column grid of all six site destinations with a `Site pages · Current: <Page>` heading, Escape focus restoration, and zero horizontal overflow down to 320px even on sidebar pages.
- **Shortened page introductions**: Collapsed secondary scope descriptions on the Computer Systems quiz, Exam Review, and DSA pages into `.intro-details` disclosures so Check Answer, Self-Test Mode, and DSA view tabs sit immediately near page titles on 390px viewports.
- **Active simulation focus on Labs**: Made the Labs catalog collapsible (`#labs-picker-toggle`), synchronized `#labs-grid-toggle` counts with active category filters, scrolled direct lab deep links directly to the active lab heading below the sticky header, and grouped visual display, step explanation, and primary playback controls together in A*, Allocator, and Optimizer.

## Batch 3 remediation notes

- **Aligned quiz interactions and explicit submit scope**: Both `cpp-questions.html` and `computer-systems-structure-quiz.html` now share the same action order and emphasis (`Check Answer` primary, `Flag for review`, `Clear Selection`), consistent progress and feedback labels (`Answered`, `Unanswered`, `Checked`, `Incorrect`, `Notice`), and explicit Submit Quiz scope in both the button label (`Submit Full Bank (N)` / `Submit Session (N)`) and confirmation dialog (`Active filter` vs `Full bank` counts).
- **Bounded 10-question sessions and study-loop results**: Added `assets/quiz-session.js` (covered by `scripts/quiz-session.test.mjs` in `scripts/test-inventory.mjs`) for 10-question topic, review-queue, and study-path sessions stored separately from full-bank saves (`mcq-cpp-session-v1`, `css-session-v1`). Verified in Chromium at 1440x900, 390x844, and 320x800 that learners can start a 10-question session, check answers, resume after reload, view distinct session scoring with topic-matched study module and lab links, launch `Retry Missed Questions`, and exit back to untouched full-bank progress with zero horizontal overflow or console errors.



