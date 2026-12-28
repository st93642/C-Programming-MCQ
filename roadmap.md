# Study compendium roadmap

Review baseline is `59b28f3`. The current release includes the Quick Search and mobile navigation redesign, the collapsible lab picker, and short practice sessions in both quiz banks. Implementation notes for those changes are in the [acceptance guide](docs/step10-acceptance.md), [lab inventory](docs/interactive-lab-inventory.md), and [quiz progress guide](docs/quiz-progress.md).

Review any batch against its acceptance criteria before moving to the next. Move evidence for completed work into the relevant guide.

## 1. Protect practice session progress

- [ ] Keep an unfinished session when a learner launches a topic, path, or review session in the same quiz bank. In both banks, start a topic session, advance one question, then open a path-session link. The existing session is immediately replaced. Offer Resume and an explicit choice to start a new session. Make “Exit Session” clear about whether progress is kept.
- [ ] Protect session saves and removal from stale tabs. In Chromium, after the second tab starts a path session, advancing the original tab writes the older topic session back over it. Reuse the full-bank conflict guard or its conflict handling for the separate session keys. Cover answer changes, timer saves, session replacement, and exit. [Session storage](assets/quiz-session.js#L412) · [Full-bank storage guard](assets/quiz-storage-guard.js)
- [ ] Make session answer records revision-aware. A synthetic decode test that reversed the options and advanced the question revision kept the saved index and checked state. The saved choice then pointed to the wrong option. Reuse the full-bank rules for revised questions and reordered options. Preserve legacy answers when their original meaning can be recovered. [Current session decoder](assets/quiz-session.js#L363) · [Question revision rules](docs/quiz-progress.md)

**Accept when** a learner can reopen either quiz and resume an unfinished session, replacing it requires an explicit action, and a stale tab cannot overwrite or remove newer work without confirmation. Tests should verify that question revisions and option reordering are handled consistently and that full-bank records stay independent.

## 2. Restore validation and cover the current lab picker

The stock Windows and Chromium acceptance run passed 14 of 22 checks. Node tests, the compiler and question audit checks, direct-file smoke, Quick Search, the visual scan, and reduced-motion checks passed. The validator and seven browser checks failed at the steps below.

- [ ] Validate both import maps with the line endings the browser parses. On a Windows checkout with Git converting LF to CRLF, `scripts/validate.mjs` calculates a different digest for the DSA and Labs import maps. The checked-in values match the LF-normalized input and the browser initializes both pages. Align validation with that input and test LF and CRLF fixtures. [Validator](scripts/validate.mjs#L45)
- [ ] Update lab browser checks to use the current picker. The keyboard and view-focus checks expect the selected tab or filter to be visible while the catalog is collapsed. The lazy-loading and simulation checks also click tabs inside the collapsed picker. A*, allocator, and optimizer passed in temporary test copies that open the picker before switching tabs. Test opening and closing the catalog, keyboard selection, direct links, and Back and Forward. Verify visible focus in each state. [Catalog state](assets/labs.js#L408) · [Keyboard check](scripts/lab-keyboard-smoke.py#L50) · [View focus check](scripts/view-focus-smoke.py#L46) · [Lazy-loading check](scripts/labs-lazy-browser-smoke.py#L23)
- [ ] Fix the study workflow locator for the ownership lab link. The test compares the raw `href` with `labs.html#panel-memory3d` after the study-path code adds its query context. Check the link's accessible name and its resolved pathname, study parameter, and anchor. Then follow it and verify the lab and return path. [Study workflow check](scripts/study-workflow-smoke.py#L248)
- [ ] Rerun the complete acceptance suite and keep the first failing assertion visible in its summary. The lab failures produce large accessibility snapshots that can displace the assertion from the summary output. [Acceptance runner](scripts/acceptance-check.py)

**Accept when** both line-ending formats pass validation with the import maps enabled, the browser checks follow visible controls, and a full acceptance run passes. Record the test versions and results with the existing acceptance evidence.

## 3. Make the practice scope and destination clear

- [ ] Respect empty filters in both quizzes. Enter a search term with zero matches and choose **10-Question Session**. The C/C++ quiz starts ten questions labeled “Filtered Practice (0-question session)”. Systems starts ten questions labeled “Quick Practice”. Treat an empty filtered result as an empty candidate set. Give the learner a clear way to clear the filter or deliberately start full-bank practice. [Selection model](assets/quiz-session.js#L330) · [C/C++ launch](assets/cpp-quiz.js#L1077) · [Systems launch](assets/css-quiz.js#L1123)
- [ ] Give Home a specific **Resume practice** action when a bank has unfinished work. The current Home action detects a returning learner with a session and still points to the selected study path. Show the bank, topic, and answered count with the resume action. Keep the guided path and review queue easy to reach. [Home action](assets/study-hub.js#L113)
- [ ] Align Exam Review metadata with its cards. Four Quick Search topic labels disagree with the destination counts. Types & I/O is listed as 6 and opens 5 questions. Control Flow & Loops, Arrays & Scope, and Pointers & References also differ. Use one topic catalog for labels and counts, and check each topic route and the self-test route over HTTP and direct-file use. [Quick Search entries](assets/quick-search-index.js#L95) · [Exam filters](assets/exam-review.js)

**Accept when** every session advertises and uses the same candidate set, Home resumes the existing session at the saved question, and Quick Search topic labels agree with the Exam Review page. Cover zero, fewer than ten, and more than ten matching questions in both quiz banks.

## 4. Add a visual comparison of graph searches

- [ ] Extend the current A* exercise with a shared weighted-grid scenario for BFS, Dijkstra, and A*. Start with a preset where the shortest path by hop count differs from the cheapest path. Ask learners to predict both before exploring the result. Explain the cost and heuristic assumptions in the exercise.
- [ ] Show each algorithm’s current cell, frontier, predecessor links, and final path. Keep the grid, step controls, expansion count, path length, and path cost together at narrow widths. Use the same textual trace during playback and manual stepping, with timed playback disabled under reduced motion.
- [ ] Link the exercise from the DSA graph chapter and relevant quiz feedback. Test the model on equal-cost edges, unequal costs, ties, and an unreachable goal. Keep the current unit-cost A* presets available.

**Accept when** a learner can replay the same map with each algorithm and explain the difference between hop count and path cost using the grid or trace. Model tests should verify each reported path and cost on the preset cases. [Existing A* lab](assets/labs3d/lab-astar.mjs)
