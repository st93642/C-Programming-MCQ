# Project roadmap

This roadmap turns the project review into an ordered plan. Work within each milestone can be split into small changes. Complete the acceptance checks before marking a milestone done. The order protects existing learners and improves trust in the current material before adding substantial new content.

## Current state

- The site has a C/C++ question bank, a computer systems bank, an exam reference, a DSA tutorial, interactive labs and a SOC guide. The README documents the pages and how to run them.
- The project validator passes and all 40 tests in the full Node test suite pass. These checks cover selected behavior and structural rules, not the factual accuracy of every question.
- The previous compiler audit reported successful syntax checks for the DSA tutorial and quiz fragments, plus selected C++ quiz and exam examples. Some snippets need context, language-level analysis or platform assumptions. See `reports/compiler-audit.json` and `scripts/compiler-audit.mjs` for the scope.
- Some systems questions refer to course presentations that are unavailable in the repository. Their course-specific wording and diagrams still need comparison with the source material.
- The site has local progress, shared accessibility styles and an optional Chromium smoke test. Both quiz banks now save progress by stable question ID. Legacy positional progress is mapped to the original question IDs.

## Priority 1 - Protect progress and establish a reliable baseline

### 1. Make quiz data changes safe for existing learners (implemented)

1. Inventory the saved state formats in `assets/cpp-quiz.js`, `assets/css-quiz.js` and `assets/home-progress.js`, including legacy multi-select migration and saved option order.
2. Assign durable identifiers to questions and document how to add, move, revise and retire them. Keep identifiers stable when wording changes and avoid recycling retired identifiers.
3. Design a versioned migration from existing positional answers to identifiers. Preserve checked state, option selections and the current question where a mapping is known. Handle removed or ambiguous questions explicitly and provide a safe fallback.
4. Add representative migration fixtures for old C/C++ and systems states, including reordered questions, a changed bank size, malformed storage and unavailable storage.
5. Verify the home progress display and quiz results after migration and reload.

**Acceptance** - Completed. Both banks have permanent IDs and save version 2 progress by ID. Tests cover reordering, insertion, removed questions, option changes and legacy migration. Chromium checks cover migration for both quizzes and the home progress display. The original positional saves assume the original bank and option order. See [quiz progress guidance](docs/quiz-progress.md) for editing rules and limitations.

### 2. Strengthen repeatable validation (implemented)

1. Review the dependency lists in `scripts/test-changed.mjs` against actual imports and assets used by each suite. Include the runner configuration in cache invalidation or move to dependency discovery.
2. Define cache behavior for missing inputs, changed dependencies and failed tests. Check whether a machine-specific baseline should remain tracked or be local, and document the chosen behavior.
3. Add targeted tests that prove a relevant dependency change reruns a suite and that a failed run is retried. Keep `npm run test:all` as the unconditional release check.
4. Extend `scripts/browser-smoke.py` to cover quiz submission, feedback, reset, navigation and reload for each quiz, along with storage failure and the existing exam interactions.
5. Document exact local prerequisites and commands. Retain the current local workflow and Bun lockfile. The project currently has no CI service.

**Acceptance** - A clean install can run the documented full suite, validator and browser checks. A change to a suite dependency cannot incorrectly reuse a prior passing result in the covered cases.

The test cache is now local and ignored by Git. Its fingerprints include the runner and cache implementation, and missing inputs fail the run. A regression test covers changed inputs, failed runs, retries and missing files. Chromium checks cover both quizzes through feedback, navigation, reload, submission and reset, including operation with storage unavailable. The full suite, validator and browser smoke test passed on the development machine. A clean install on another platform remains to be verified.

## Priority 2 - Improve content reliability

### 3. Track question provenance and audit status

1. Define a small source record for each item with stable ID, topic, language or platform version where relevant, source reference, review status and any assumptions. Keep links to public references separate from course-only source notes.
2. Inventory the C/C++, systems, DSA and exam banks. Mark each question as reviewed, pending, course-source dependent or requiring a compiler or runtime check, using evidence from the existing report without treating syntax checks as answer verification.
3. Review the generated distractors and converted multi-select questions in manageable topic batches. Check every answer and explanation for ambiguity, version dependence and multiple plausible answers. Record corrections and their sources.
4. List the systems questions and diagrams that cite unavailable presentations. Verify independent technical claims against authoritative sources and retain an explicit course-source dependency until the original material is available.
5. Add a contributor checklist for new or edited questions and a validator for required IDs, source fields and answer shape. Do not invent references or imply that unavailable material was checked.

**Acceptance** - Every question has an audit status. Reviewed items have supporting evidence and assumptions, and the remaining course-dependent items are separately identifiable. Counts of reviewed and outstanding items can be reproduced.

The source inventory and review workflow are implemented in [question review](docs/question-review.md). The first batch reviewed eight questions against language drafts. The inventory currently lists 1,328 pending questions and 89 with possible course source dependencies. The course flag uses a text search and needs individual confirmation. Continue reviewing the remaining questions by topic, including converted multi-select distractors and reconstructed diagrams. Compiler evidence is recorded separately from factual review.

### 4. Extend the C++ example audit (implemented)

1. Inventory examples in tutorial listings, quiz prompts, exam cards and lab explanations. Classify them as complete programs, contextual fragments, intentionally invalid examples or conceptual illustrations.
2. Expand `scripts/compiler-audit.mjs` incrementally to record source location, language standard, supplied context and outcome for each example. Use explicit expected failures and distinguish compilation from output verification.
3. Add small deterministic execution checks where output can be established safely. Record implementation-defined behavior, undefined behavior and platform assumptions for manual review instead of asserting one universal output.
4. Review portability of the audit harness and document compiler dependencies, including its use of `<bits/stdc++.h>`. Run supported compiler and language-version combinations where available.
5. Produce a report of covered, excluded and unresolved examples and update it whenever source or harness assumptions change.

**Acceptance** - The report accounts for every inventoried example and states what was actually checked. Intended errors pass only when they fail for the expected reason, and no syntax-only check is presented as proof of the answer.

The [expanded audit](docs/example-audit.md) records 251 syntax passes, four matching outputs, two expected errors and 90 entries for manual review. The manual entries include inline lab references and fragments without a known context. The inventory uses text patterns for C++ quiz candidates, so unrecognized forms still need review. GCC checked C++17 and C++20 on the development machine. Clang and other platforms remain to be checked.

## Priority 3 - Make existing learning paths easier to use

### 5. Accessibility and interaction review

1. Test the main flows with keyboard navigation at desktop and mobile widths, including filters, quizzes, self-test, dialogs and each lab's controls. Check focus order, visible focus, labels and live announcements.
2. Inspect exam self-test with a screen reader or accessibility tree. Matching answers are currently made visually transparent in `assets/exam-review.css`, so verify whether assistive technology still exposes them before reveal and correct any leak found.
3. Check text alternatives and step descriptions for 3D labs, including WebGL and module-load failure states. Confirm controls and explanations remain usable with reduced motion.
4. Audit contrast, zoom, touch targets and text reflow in light and dark themes. Record the browser, viewport and assistive technology used for each manual check.
5. Add focused automated regression checks for bugs found and keep a short manual accessibility checklist for behavior that requires human review.

**Acceptance** - Each main flow can be completed using a keyboard. Exam answers remain hidden from the accessibility tree until reveal, and interactive visualizations have a usable textual path when graphics are unavailable.

**Progress** - The quiz drawers share keyboard focus handling, exam self-test hides matching answers from the accessibility tree and search, and the 3D viewport supports reduced-motion camera changes and a context-loss message. The focused Chromium checks in `scripts/accessibility-smoke.py` cover these quiz and exam flows plus lab failure states. The [visual scan](reports/visual-accessibility.json) checks solid text colors, control dimensions, selected focus and hover states, and narrow layouts in both themes. Home quick links, lab tutorial links, exam lab links and footer links now have larger targets. The [manual checklist](docs/accessibility.md) records the remaining screen-reader, full contrast, browser zoom and physical touch review. Keep this milestone open until those checks are complete.

The [lab keyboard scan](reports/lab-keyboard.json) traverses all 26 panels at narrow and desktop widths with WebGL disabled. It checks accessible names, sequential focus, a status-changing action and focus retention. The pointer, expression trace and STL labs now preserve focus through simulation updates. The first two also retain the live status element across redraws.

### 6. Learning and navigation improvements

1. Map existing topics across tutorials, questions and labs. Identify missing prerequisites and link each tutorial section to relevant practice and a lab when one exists.
2. Add a clear entry point for beginner, intermediate and exam preparation paths using existing material first. Show prerequisites, estimated scope and a way to resume.
3. Design an optional review queue for missed or flagged questions. Use durable question IDs and the migration from milestone 1 before storing queue state.
4. Add progress export and import for local use, with version validation, a preview, a confirmation before replacement and recovery for invalid files. Avoid requiring accounts or remote storage.
5. Test first use, partial progress, reset, import, export and resume across the supported pages.

**Acceptance** - A learner can move from an explanation to relevant practice and back, resume a session and recover exported progress without silently overwriting unrelated data.

**Progress** - The home page now provides three guided paths with local completion and resume, a review queue using stable question IDs, and versioned selective backup import and export. The [topic map and workflow guide](docs/study-paths.md) records prerequisites and lab coverage. Focused tests cover link targets, review flags, backup validation, selective replacement and browser navigation.

## Priority 4 - Expand the curriculum

### 7. Expand C and C++ in focused modules

1. Compare existing question categories and tutorial coverage to identify gaps, with emphasis on object lifetime, ownership and RAII, const correctness, templates, standard library algorithms, error handling, concurrency and language-version changes.
2. Prioritize a small module by learner value and coverage gap. Define objectives, prerequisites, examples and a question plan before writing content.
3. For each module, add a concise tutorial, complete examples, exercises with explanations and links to existing labs. State C versus C++ and standard-version assumptions where they matter.
4. Review technical claims against authoritative references, compile examples with the specified standard and test both correct answers and plausible distractors.
5. Pilot the module through the normal navigation and update counts and audit records through the existing validator workflow.

**Acceptance** - Each new module has sourced explanations, reproducible example checks, meaningful practice and a clear connection to the rest of the site.

**Progress** - The [curriculum plan](docs/cpp-curriculum-plan.md) records the coverage comparison and priorities. The C++17 ownership and const-correctness modules add six complete programs, nine feedback-based exercises and links to existing labs and practice. The [ownership report](reports/cpp-ownership-audit.json) and [const report](reports/cpp-const-audit.json) record output and expected compilation failures. The [templates and deduction module](cpp-questions.html#module-templates) adds four programs, five exercises and a step-by-step deduction visualization. Its [audit report](reports/cpp-templates-audit.json) records compiler checks. The [standard algorithms module](cpp-questions.html#module-algorithms) adds four programs, five exercises and three visual traces. Its [audit report](reports/cpp-algorithms-audit.json) records compiler checks. The [error handling module](cpp-questions.html#module-errors) adds five programs, five exercises and a call-stack visualization. Its [audit report](reports/cpp-errors-audit.json) records compiler checks. The [concurrency module](cpp-questions.html#module-concurrency) adds five programs, five exercises and shared-state traces. Its [audit report](reports/cpp-concurrency-audit.json) records compiler checks. The [language versions module](cpp-questions.html#module-versions) adds five programs, five exercises and a feature explorer. Its [audit report](reports/cpp-versions-audit.json) records checks across C++17, C++20 and C++23. The focused Step 7 modules are complete.

### 8. Expand systems, DSA and SOC material

1. After the provenance inventory, select systems topics that can be supported by available sources. Keep course-specific questions linked to their source status.
2. Add DSA exercises that connect input constraints, algorithm choice, complexity and edge cases to the existing animations and quiz. Include worked examples and testable reference implementations where suitable.
3. Expand SOC practice with defensive, fictional scenarios and reproducible sample data. Include investigation context, observations, expected reasoning and limitations, and date or version references for vendor-specific material.
4. Add one module at a time and validate its facts, links, exercises and accessibility before increasing content volume.

**Progress** - The [CPU pipeline hazard lesson](computer-systems-structure-quiz.html#module-pipeline), [virtual memory lesson](computer-systems-structure-quiz.html#module-vm), [guided KMP exercise](dsa.html#kmp-practice) and [defensive SOC investigation](soc_analyst_guide.html#soc-investigation) provide tested models and source references. The [expansion plan](docs/systems-curriculum-plan.md) records assumptions and follow-up work.

**Acceptance** - New lessons have explicit objectives, traceable sources, worked solutions and checks appropriate to the example. Learners can distinguish a simulation from actual system behavior.

### 9. Add interactive labs with rich visuals and animations

1. Inventory the existing 23 labs and their tutorial tracks. Map their concepts and interactions to curriculum gaps, then select new labs that extend the existing collection or add a clearly different learning scenario.
2. Prototype a small set of candidates. Possible topics include an A* pathfinding lab with an adjustable grid and heuristic, a memory allocator lab showing allocation and coalescing, and a compiler lab showing how source constructs move through the compilation pipeline. Check the existing labs for overlap before choosing the first build.
3. Write learning objectives and a scenario for each selected lab. Define inputs, state transitions, expected outcomes, edge cases and the assumptions that make the visualization a simplified model.
4. Build rich, legible 2D or 3D scenes that make the underlying state visible. Use spatial layout, labels, color, motion and animation to show cause and effect, with a legend where needed. Keep visual transitions synchronized with the simulation state and avoid relying on color alone.
5. Give learners controls to change parameters, step forward, play and pause, adjust speed and reset. Where feasible, support stepping backward or replaying a deterministic sequence. Add guided challenges, expected outcomes and links to the related lesson and quiz.
6. Provide keyboard-operable controls and a text description of the current state and important transitions. Respect reduced-motion preferences and offer a usable text or static fallback when WebGL is unavailable.
7. Test the simulation logic against known cases, including boundary values and reset behavior. Test controls, labels, state announcements and fallback behavior in a browser. Measure frame rate and loading on mobile and desktop, and simplify scenes where performance suffers.
8. Release one lab at a time, update navigation and validated counts, and record learner feedback and follow-up improvements before expanding the next prototype.

**Acceptance** - Each new lab has a verified simulation, clear learning objectives, animated state changes, accessible controls and a usable fallback. Its guided exercise can be completed on mobile and desktop, and its behavior matches the documented model.

**Progress** - The [lab inventory](docs/interactive-lab-inventory.md) maps the original 23 labs and 22 tracks. [A* Pathfinding](labs.html#astar) adds an editable grid and heuristic comparison. The [Memory Allocator](labs.html#allocator) adds adjustable requests, fit policies and replayable coalescing. The [Compiler Optimization Lab](labs.html#optimizer) adds a separate source-to-IR pass explorer with compiled C++ comparisons. The build and linker lab continues to cover translation and symbol resolution.

## Priority 5 - Maintainability and performance

### 10. Reduce coupling and measure page performance

1. Measure load time, page weight and interaction responsiveness for the largest pages and assets, including `assets/cpp-quiz-data.js`, `assets/dsa-studio.mjs` and `soc_analyst_guide.html`. Record device, browser and network conditions.
2. Profile the cause of the largest delays before choosing changes. Evaluate splitting content by topic, lazy initialization and moving shared state into smaller modules.
3. Preserve the documented direct-file experience of the five static pages and the server-backed behavior of the two interactive pages when choosing a loading approach.
4. Refactor one bounded area at a time with regression coverage for saved progress, filters and deep links. Avoid changing data ordering until milestone 1 is complete.
5. Repeat the same measurements and check that improvements do not degrade accessibility or offline behavior.

**Acceptance** - Measurements demonstrate the effect of each major change, supported entry points still load, and the full test and browser suites pass.

**Progress** - The [page performance report](docs/page-performance.md) records local measurements for all seven pages. DSA loads embedded labs on demand, reducing initial resource bytes by about 88% in the sample. Standalone 2D lab links now avoid Three.js, reducing initial resource bytes by about 91%. Opening a 3D lab for the first time takes longer in both cases. The C/C++ quiz now pages its number grid, reducing navigation work while preserving the question bank and saved progress. The SOC guide caches search text and tracks visible sections with IntersectionObserver, with a fallback for older browsers. At 4× CPU throttling, nine searches fell from 42 ms to 10 ms in the desktop sample. Layout and startup remain follow-up areas. Search, navigation and drills retain direct-file support.

The [Step 10 acceptance guide](docs/step10-acceptance.md) and [recorded run](reports/step10-acceptance.json) cover validation, Node tests, audit fingerprints and all Chromium regression suites. The defined Step 10 acceptance checks pass. Further device profiling and the manual accessibility work in Step 5 remain open.

## Delivery and review cadence

For each milestone, open a small tracked work item, record its dependencies and acceptance evidence, implement it in reviewable increments, then run `node scripts/validate.mjs`, `npm run test:all` and the relevant browser or compiler checks. Update this roadmap when a milestone is completed or the evidence changes. Treat the unavailable course materials as an external dependency, and continue the independent technical review while they are unavailable.
