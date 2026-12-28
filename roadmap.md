# Study compendium roadmap

Review baseline is commit `81ba1d6`. Work through the first batch before changing page layouts. Remove each item once its acceptance checks pass and record the result in the relevant project guide.

## What the review found

The site has a consistent visual language across seven pages, extensive practice content, and useful links between lessons, quizzes, and labs. The shared header and new search make it easier to reach a known topic. The quizzes preserve progress, the labs expose step controls and fallback views, and the published audit reports give maintainers a way to check content edits. Validation, question provenance, the compiler report fingerprint checks, and the Node suite passed.

The desktop pages use their width well. On narrow screens, the same density pushes the next meaningful action down. At 390 by 844, the home page shows progress and the first featured card before its launch link. Both quizzes fit their text, but the Systems page places its first Check Answer action below the first screen. The shared nav clips later destinations into a horizontal strip. On pages with a sidebar, search and theme controls wrap into another header row. The Labs page shows categories, a long catalog description, and a horizontal switcher before the active simulation.

The review used Chromium 159 on Windows over localhost, with visual inspection at 320, 390, and 1440 CSS pixels and a separate solid-color text and target-size scan at 320 and 1280 in both themes. The sampled initial layouts had no document-level horizontal overflow. Search was also exercised from a direct-file Home page. The full acceptance run passed 18 of 21 checks. The remaining findings below distinguish observed behavior from design proposals.

## Batch 1 · Repair navigation and restore the acceptance suite

### 1. Make Quick Search reliably open and announce its destination

- [ ] Reproduce the routing failure at `dsa.html#quizzes`. Search for “DSA Live Animations” and open the result. The URL changes to `#dsa-view-animations` while the quiz stays visible. The same result works from Home. Normalize DSA view hashes on initial load and subsequent navigation so the selected view and address agree. Apply the same rule to tutorial, labs, quizzes, and the chapter and practice routes. Keep handlers in the destination pages. [Search navigation](assets/quick-search.js#L111) · [DSA hash handling](assets/dsa-studio.mjs#L2530)
- [ ] Reveal results hidden by a page filter. Setting the local DSA or SOC filter to an unmatched term and opening KMP or Sentinel from Quick Search changes the hash while the selected content stays hidden. Have each destination reveal the requested target and update its filter state. [DSA hash handling](assets/dsa-studio.mjs#L2538) · [SOC section navigation](assets/soc-guide.js#L127)
- [ ] Move focus to the visible destination heading, summary, or active panel after activation. In the 390-pixel sample, same-page results left focus on the document body. The sticky header covered roughly the top 39 pixels of the C++ Const Correctness module and 35 pixels of the SOC Sentinel section after the jump. Use the actual header height for scroll offsets. [Shared header styles](assets/theme.css#L396)
- [ ] Connect keyboard focus to the active result. Arrow keys move the highlight while focus remains in a search field with no relationship to the listbox or its selected option. All 20 default results also add Tab stops. Use one coherent result-navigation pattern with an exposed active result and preserve ordinary link behavior where appropriate. Escape should restore focus to the control that opened search. [Quick Search dialog](assets/quick-search.js#L30)
- [ ] Give useful recovery cues. Opening A* from a direct-file search currently lands on the server-required warning. Mark server-required results before activation. “8-bit addition” returns no result, and “short circuit” opens the broad Expression Trace panel. Add direct entries for both exercises. The blank query displays “20 results” from a catalog of 77 entries. Label the search scope and show when more matches are available. [Search index](assets/quick-search-index.js)

**Accept when** a browser check opens every DSA view from another DSA view and from Home, exercises Back and Forward, and confirms the destination is visible below the header and receives focus. Cover active page filters, search opening, arrows, Enter, Escape, empty results, category switching, and a server-required result from `file://`. Keep the fast index and anchor checks.

### 2. Restore the release checks against the current interface

- [ ] Enlarge the ten Home study-path link targets flagged by the visual scan. They measured 22 CSS pixels high in all four sampled theme and width combinations and fell below the project's 24-pixel regression threshold. Extend the existing coarse-pointer check to these links. [Study-path link styles](assets/study-hub.css#L373) · [Visual check](scripts/visual-accessibility-smoke.py#L61)
- [ ] Update three workflow locators. The stock test stops at the renamed Home ownership link. Successive diagnostic runs found that “Explore the memory” matches both the Memory and RAII and allocator links, and that “Resume Trace graph algorithms” is now “Continue: Trace graph algorithms”. The complete workflow passed in a temporary test copy after all three locator corrections. Select route-specific links by their destinations and assert their accessible names and landing behavior where that copy matters. [Home module links](index.html#L193) · [Workflow test](scripts/study-workflow-smoke.py#L36)
- [ ] Investigate an intermittent reduced-motion startup draw assertion in the SOC simulation. It failed during the full suite and the standalone rerun passed with WebGL enabled and disabled. Measure initialization and resize draws to determine whether the assertion is sampling startup. Keep an assertion for idle drawing and one for response to a deliberate step. [Motion test](scripts/motion-browser-smoke.py#L163)
- [ ] Align the changed-file runner with the full Node test list. `npm test` currently omits Quick Search, guided lab, and lab catalog suites, even though `npm run test:all` includes them. Use a single test inventory with dependency mappings and put the core and browser suites in repeatable repository checks. [Changed-file runner](scripts/test-changed.mjs#L14) · [Package scripts](package.json#L14)

**Accept when** a full acceptance run passes and a search-only edit selects the relevant test through `npm test`. Record the behavior that made the motion check fail and cover it without relying on fixed startup delays.

## Batch 2 · Shorten the path from arrival to practice

### 3. Give Home and the mobile header a clear first action

- [ ] Put Start or Continue studying and Review mistakes near the top. Use the selected study path and saved progress when available. Give first-time learners an explicit starting point. Keep featured hubs available and move backup and restore into a secondary area. The current guided paths and review queue appear after six destination cards. [Home workspace](index.html#L186) · [Resume logic](assets/study-hub.js#L39)
- [ ] Give small screens one clear route to all six main destinations. Keep Search reachable while shortening the stacked header where there is also a page sidebar. Make the current location and the difference between site navigation and question or section navigation easy to recognize. [Shared header styles](assets/theme.css#L405)
- [ ] Shorten the introductory copy on the Systems quiz, Exam Review, and DSA page. Keep the scope details available on demand. Place question actions, self-test, and DSA view choices closer to their respective titles. [Systems quiz](computer-systems-structure-quiz.html#L128) · [Exam Review](exam_answers_all_questions.html) · [DSA Studio](dsa.html)

**Accept when** the primary next action is visible at 390 by 844 for first-time and returning sessions. Each destination is reachable at 320 pixels through a visibly labeled control, and every narrower layout retains the existing functionality.

### 4. Make the active simulation the center of the Labs page

- [ ] Treat the catalog as a picker that can collapse after selection. Show the selected lab, matching count, a quick way to switch, and a link to the relevant guided track. After the DSA filter is applied, the switcher still says “Show all 26” while only six tabs are visible. Deep links such as `labs.html#astar` select the correct panel, but at 390 by 844 the heading started around 901 pixels from the top. On entry from a direct lab link, put the active lab in view immediately. [Switcher markup](labs.html#L81) · [Switcher state](assets/labs.js#L330)
- [ ] Group related visual and playback controls. In the same narrow A* sample, the grid starts around 1,437 pixels down and Next starts around 1,935 pixels. Place the grid, current step and primary controls together. Preserve the editable grid, frontier table, worked explanation, and concept check. Apply the pattern to allocator and optimization after testing it on A*. [A* lab layout](assets/labs3d/lab-astar.mjs)
- [ ] Clarify the lesson sequence. Give each lab a short goal, a preset that demonstrates it, and an explanation linked to the active state. For guided labs, expose the prediction and trace directly from the track. Use synchronized visuals and textual state so learners can follow the same steps by either route.

**Accept when** a lab link opens at the lab heading, filtering reports the correct count, and a learner can move from setup to a visible first step and then to the challenge with the controls reachable on narrow screens. Keep lab history, selected scenarios, reduced motion, and WebGL fallback working.

## Batch 3 · Improve how learners practice and revisit mistakes

### 5. Align quiz interactions and introduce bounded sessions

- [ ] Align the placement, labels, and visual emphasis of Check Answer, Flag for review, Previous, and Next across the two quiz banks. Preserve the banks' distinct question types and use the same terminology for progress, mistakes, and unanswered items. Make the scope of Submit Quiz explicit. Both implementations currently count unanswered questions across the full bank even when the learner has selected a topic. [C/C++ submit flow](assets/cpp-quiz.js#L815) · [Systems submit flow](assets/css-quiz.js#L997)
- [ ] Add an optional short session from a topic, the review queue, or a saved path. Start with a fixed set of ten questions and visible session progress. Keep full-bank progress distinct from session scoring. Retain stable question IDs and existing backup compatibility.
- [ ] Close the study loop with a clear results action. Link mistakes to a matching explanation or lab where a mapping exists. Make retrying the missed session items an obvious option.

**Accept when** a learner can start a short session, check answers, resume after reload, see a score for that session, and retry missed questions. The full-bank grading and restored progress flows still pass.
