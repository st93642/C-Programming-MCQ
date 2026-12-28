# Study compendium roadmap

Start with **R1** to prevent loss of restored answers. **Q1** can proceed independently. Keep only open work here. When a task passes its acceptance check, record the evidence in the linked guide or report and remove the task.

## First priority · Protect saved work

### R1 · Prevent an open quiz from undoing a restore

**Reproduced in Chromium.** Back up a quiz answer, change it, then restore the backup from Home in a second tab. Reloading the original quiz writes the later answer over the restored one. Both the [C/C++ quiz](assets/cpp-quiz.js) and [systems quiz](assets/css-quiz.js) save every five seconds while the timer runs and again before unload.

- [ ] Reproduce the two-tab sequence in [the study workflow test](scripts/study-workflow-smoke.py) with the timer running and paused. Cover a reset from another tab too.
- [ ] Detect replacement of the saved state before writing. Stop stale autosaves and unload writes, preserve unsaved edits for an explicit choice, and offer to load the newer state.
- [ ] Update the [restore message](assets/study-hub.js) and [backup guidance](docs/study-paths.md). Refresh home totals and the review queue immediately after import.

**Accept when** the restored answer, checked state and current question survive a timer tick, reload and reopen. Unselected sections stay unchanged.

### R2 · Reject invalid progress before replacement

[Backup validation](assets/study-backup.js) accepts answer index 999 for a one-option record and DSA choice 99. The preview can promise a successful restore even when the quiz will discard an answer.

- [ ] Validate IDs, option indices, answer types, revisions and saved option orders. Distinguish invalid data from a valid older backup containing retired questions.
- [ ] Preview how many answers will be retained, remapped or dropped. Check that exported files fit the same byte limit used on import.

**Accept when** malformed data leaves existing progress untouched, valid legacy and current backups round-trip, and interrupted imports preserve unrelated sections. Extend [the backup fixtures](scripts/study-workflow.test.mjs).

### R3 · Give the review queue and quiz the same grading rules

A checked legacy answer of 3 for `cpp-0008` appeared as missed on Home. Opening the quiz converted it to the correct three selections and the mistake disappeared.

- [ ] Move legacy answer conversion into the shared [progress adapter](assets/quiz-progress.js). Use it before grading in both the quiz and [review queue](assets/study-hub.js).
- [ ] Test the former “All of the above” choice, a single incorrect choice, an edited question and a flagged correct answer.

**Accept when** the same save produces identical missed IDs before and after the first quiz visit, without changing flags.

## High priority · Make lab results dependable

### L1 · Keep challenges usable through simulation updates

Selecting Next in Pointers or Expression Trace, toggling a bit or changing a gate input removes the concept check. In Memory, the next playback tick takes focus away from the challenge and sends it to the page body.

- [ ] Keep the [challenge container](assets/labs3d/boot3d.mjs) outside content replaced by the four core labs. Update a challenge only when its identity changes, including in embedded DSA labs.
- [ ] Extend [keyboard coverage](scripts/lab-keyboard-smoke.py) to answer after a redraw, wait through playback, retry and switch scenarios.

**Accept when** one challenge remains operable per applicable panel. The same challenge keeps focus and feedback across steps. A new scenario shows its own prompt and saved result.

### L2 · Count labs, scenarios and tracks separately

Two solved Memory scenarios showed **2 / 26** on Labs and **2 / 23** on Home. The [catalog](labs.html) has 26 panels and 25 tracks. Two tracks cover different scenarios in the same lab.

- [ ] Derive one shared catalog for [Home](assets/home-progress.js), [Labs](assets/labs3d/boot3d.mjs) and validation. Count a lab once after its first solved check. Preserve individual scenario records and define which ones satisfy each track.
- [ ] Correct inconsistent totals in [the landing page](index.html), metadata and [README](README.md). Extend [validation](scripts/validate.mjs) to catch conflicting totals even when one label is correct.

**Accept when** two Memory successes count as one lab on both pages after reload and import. Solving a trie challenge leaves the sliding-window track incomplete. Retired keys cannot inflate totals.

## High priority · Make answer claims traceable

### Q1 · Correct verification claims and course flags

The [question inventory](reports/question-provenance.json) lists 1,328 pending items and 89 possible course dependencies. Only eight items have current source reviews. The [example report](reports/example-audit.json) covers 11 code blocks from five exam cards.

| Bank | Awaiting source review | Flagged for course material |
| --- | ---: | ---: |
| C/C++ | 1,083 | 4 |
| Systems | 127 | 83 |
| DSA | 78 | 2 |
| Exam | 40 | 0 |

- [ ] Replace blanket verification claims in [Exam Review](exam_answers_all_questions.html) and Home with evidence specific to each answer. Start with exam cards 07, 16, 18, 20 and 28. Distinguish compilation, expected errors, observed output and source review.
- [ ] Fix [course matching](scripts/provenance-lib.mjs). It matches “presentation” inside “representation” and “figure” inside “configures”. Add fixtures for `cpp-0896`, `cpp-0661` and genuine slide references.
- [ ] Triage all 89 flags and all 11 reconstructed systems diagrams, including unflagged `sys-0179` and `sys-0201`. Record the exact missing slide or figure where known. Keep only source-dependent claims waiting for the original material.

**Accept when** each published verification claim has matching evidence and each remaining course dependency names what is missing. Regenerate with `npm run audit:questions -- --write`, then confirm `npm run audit:questions` passes.

### Q2 · Verify questions by topic

- [ ] Start with the remaining exam cards, then review the 220 converted multi-select items. Compare the 20 pairs of repeated C/C++ prompts starting with `cpp-0098` and `cpp-0099`. Check whether each pair tests distinct reasoning before combining or rewriting it.
- [ ] Continue by topic through the remaining C/C++, systems and DSA banks. Verify each option, explanation and assumption against the appropriate source. Check course-specific content against the originals when available.
- [ ] Follow the [review procedure](docs/question-review.md) and [ID and revision rules](docs/quiz-progress.md). Require a nonempty source list, version where relevant, notes and a current fingerprint for reviewed status.

**Accept each batch when** each ID has a source or a documented open question, the notes explain why plausible alternatives are wrong and the inventory shows what remains by bank.

### Q3 · Close gaps in C++ example coverage

- [ ] Classify the 92 manual entries in the [example report](reports/example-audit.json). Start with the eight quiz candidates, especially `cpp-0297`, `cpp-0301` and `cpp-0304`, then the eight lab blocks and 76 inline references.
- [ ] Inventory examples generated by lab scripts and reconcile the separate module audits. Compile complete listings as displayed first. Record supplied context for fragments, expected diagnostics for deliberate errors and reasons for excluding non-code.
- [ ] Compare the 52 historical output matches in the [older report](reports/compiler-audit.json) with the four in the expanded audit by question ID. Record the source hash for each new check. Run only reviewed deterministic cases. Repeat the [audit](docs/example-audit.md) with GCC and Clang and record platform differences.

**Accept when** every inventoried example links to a reproducible result or a specific limitation. Changing a listing or expected answer invalidates its evidence. Report syntax and answer correctness separately.

## Interaction and accessibility

### A1 · Keep keyboard navigation usable after a view changes

- [ ] In [Labs](assets/labs.js), selecting the C++ filter and navigating to `#panel-astar` leaves no visible tab in the Tab order. Reveal the target and synchronize the filter, selected panel and URL. Test history navigation and arrow keys.
- [ ] In [DSA](assets/dsa-studio.mjs), preserve focus after choosing an answer or topic. When correcting a mistake removes its card, move to the next question or the empty-state controls.
- [ ] In the [SOC guide](assets/soc-guide.js), move focus into the mobile drawer on open. Keep Tab inside while open, return focus on Escape and focus the destination on selection.

**Accept when** keyboard-only tests at 390 and 1280 pixels find one visible selected lab tab, retain a useful focus target and reach the next action without restarting at the header.

### A2 · Control motion and verify announcements

- [ ] Audit continuous effects in the [3D engine](assets/labs3d/engine3d.mjs), automatic playback, smooth jumps and live updates. Start with SOC packets and CPU activity. Honor reduced motion at startup and when preferences change. Keep manual stepping available.
- [ ] Test Play, Pause, Reset, switching panels and returning from a background tab. Check that hidden simulations stop advancing and playback leaves a readable current state without repeated announcements.
- [ ] Complete the [manual checklist](docs/accessibility.md) with a screen reader, real 200% and 400% browser zoom, a physical touch device and contrast checks for interaction states and graphics in both themes.

**Accept when** each simulation can be inspected at rest with and without WebGL. Record device, browser, assistive technology, observed behavior and retest results for each manual flow.

## Expansion and release quality

### E1 · Add guided visual practice where tracks are missing

- [ ] Collect learner feedback on A*, allocator and optimization exercises. Use the [lab inventory](docs/interactive-lab-inventory.md) to plan dedicated Bits and Expression Trace tracks after L1 and L2.
- [ ] Start with a prediction exercise that animates carry propagation through eight bits. Then show which operands short-circuit evaluation skips. Synchronize highlights, values and a text trace with one deterministic step sequence.
- [ ] Add step, replay, speed, pause and reset controls, a reduced-motion path, and links to matching quiz items. Check edge cases and keyboard completion before publishing each track.

**Accept when** learners can predict, replay and explain each result without relying on motion or color. Tests compare every frame with the model and verify track-specific progress.

### E2 · Verify portability and device performance

- [ ] Run a clean install and `npm run test:acceptance` on another operating system. Exercise the five direct-file pages and both server-backed pages. Record versions and isolate platform-specific failures.
- [ ] Repeat the [performance measurements](docs/page-performance.md) on a physical phone and a desktop with WebGL enabled. Measure first 3D opening, playback, idle rendering and SOC scrolling separately. Compare the same interactions before and after any optimization.

**Accept when** the clean run is reproducible and the device report identifies measurable regressions, conditions and tradeoffs. Keep compiler runs and manual accessibility results separate from automated acceptance.
