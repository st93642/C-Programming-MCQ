# C & C++ Study Compendium

A study site with five static pages that work directly over `file://` and two interactive pages that require the Express server. `labs.html` and `dsa.html` load Three.js from `/vendor/three/` served by `server.js`.

## Pages

- **C/C++ Quiz** (`cpp-questions.html`): Interactive multiple-choice quiz with 1,095 questions covering C and C++ fundamentals, pointers, memory management, data structures, preprocessor directives, standard library usage and C vs C++ differences.
- **Computer Systems** (`computer-systems-structure-quiz.html`): Interactive multiple-choice quiz with 210 questions on computer systems structure.
- **Exam Review** (`exam_answers_all_questions.html`): Annotated reference of 40 foundational C++ examination questions with annotated answers, explanations, topic filters, keyword search and an interactive Self-Test mode.
- **SOC Guide** (`soc_analyst_guide.html`): SIEM and log analysis reference covering SOC roles and career preparation, Splunk, Elastic, Microsoft Sentinel, cloud security, SOAR automation, AI workflows, Linux log forensics, intrusion detection, detection engineering, incident response and threat hunting.
- **DSA Tutorial** (`dsa.html`): Twelve-chapter tutorial with eight animations (including Union-Find DSU and Fenwick Tree BIT), five embedded 3D labs and an 80-question quiz across ten topics.
- **Interactive Labs** (`labs.html`): Twenty-six interactive labs and twenty-seven guided tutorial tracks covering C++ memory and RAII, OOP vtables, STL container internals, templates and move semantics, Modern C++20/23 (concepts, ranges, coroutines, span, expected), compilation and linking, compiler optimization, multithreading, CPU pipelines, operating systems, virtual memory, heap memory allocation, Linux kernel internals (fork COW, pipes, epoll, namespaces), TCP/IP and TLS, CIDR routing and DNS, Graph Algorithms, A* pathfinding, Dynamic Programming, Trie & Segment Tree, Advanced DSA (DSU, Bellman-Ford, Floyd-Warshall, Max-Flow), SOC defense, pointer arithmetic, bitwise operations, logic gates and expression tracing.

`index.html` is the landing page. The five static pages `index.html`, `cpp-questions.html`, `computer-systems-structure-quiz.html`, `exam_answers_all_questions.html` and `soc_analyst_guide.html` work over `file://`. Both `labs.html` and `dsa.html` require `npm install` and `npm start` to run `server.js`, and do not work over `file://`.

The home page includes guided study paths, a review queue and selective progress backup and restore. See the [study paths guide](docs/study-paths.md) for topic mappings and storage behavior. The full review queue requires the local server.

The C/C++ quiz includes C++17 modules on [object lifetime and ownership](cpp-questions.html#module-ownership), [const correctness](cpp-questions.html#module-const), [templates and deduction](cpp-questions.html#module-templates), [standard algorithms](cpp-questions.html#module-algorithms), [error handling](cpp-questions.html#module-errors), [concurrency](cpp-questions.html#module-concurrency) and [language versions](cpp-questions.html#module-versions), with worked programs and practice. See the [curriculum plan](docs/cpp-curriculum-plan.md) for coverage and compiler verification.

Shared styling, theme switching and the favicon live in `assets/theme.css`, `assets/theme.js` and `assets/favicon.svg`. Lab styles and scripts live in `assets/labs.css`, `assets/labs.js`, `assets/lab-*.js` and `assets/labs3d/*.mjs`. DSA modules include `assets/dsa-studio.mjs`, `assets/dsa-quiz-data.mjs` and `assets/dsa-page.css`. Home progress and SOC triage behavior live in `assets/home-progress.js` and `assets/soc-triage.js (with an ESM adapter in assets/soc-triage.mjs)`.

The [CPU pipeline hazard lesson](computer-systems-structure-quiz.html#module-pipeline) adds a cycle-by-cycle model, guided checks and links to the existing CPU lab. The [virtual memory lesson](computer-systems-structure-quiz.html#module-vm) traces page translation, TLB replacement and permission faults. See the [systems curriculum plan](docs/systems-curriculum-plan.md) for assumptions and sources.

The [guided KMP exercise](dsa.html#kmp-practice) connects custom pattern searches to the existing animation, with prediction checks and a fallback inspector. Open it through the local server.

The [guided SOC investigation](soc_analyst_guide.html#soc-investigation) uses fictional logs to practice evidence assessment, escalation and the limits of an incident conclusion.

The [A* pathfinding lab](labs.html#astar) adds an editable grid, search playback and a heuristic comparison. The [lab inventory](docs/interactive-lab-inventory.md) records the existing coverage and prototype selection.

The [memory allocator lab](labs.html#allocator) lets learners allocate and free blocks, compare fit policies and inspect coalescing.

The [compiler optimization lab](labs.html#optimizer) traces constant folding, expression reuse and dead code elimination. Its [C++ audit](reports/optimizer-cpp-audit.json) compares the model with compiled examples.

## Open or Serve Locally

Open any of the five static pages directly in a modern browser using `file://`, or serve them with any static HTTP server. Both `labs.html` and `dsa.html` need the Express server so the local `/vendor/three/` modules can load. Neither interactive page works over `file://`.

Install the dependencies and start the Express server. Both npm and Bun work, and `bun.lock` is kept for Bun and AI Studio users:

```sh
npm install
npm start
# or
bun install
bun run start
```

Node.js 20 or newer is required for the npm scripts.

The server defaults to `0.0.0.0:3000` (reachable at `http://localhost:3000` locally and on container hosts such as Cloud Run). Set `HOST=127.0.0.1` or `PORT` to configure the bind address or port. `server.js` serves the site and the installed Three.js files. `bun.lock` records the Bun dependency lockfile.

## Keyboard, Theme and Progress Features

- **Theme toggle**: The header button cycles through `System`, `Light` and `Dark` modes. The choice is saved in browser `localStorage` under the key `mcq-theme` and applied before first paint.
- **Quick Search (`Ctrl+K` / `Cmd+K`)**: Press `Ctrl+K` (or `Cmd+K` on macOS) or click the header `Search` button from any page to jump directly to any of the 26 interactive labs, 12 DSA chapters, 7 C++17 modules, 2 systems lessons, 20 SOC guide sections or main study hubs.
- **Progress and reset**: Quiz progress and preferences are saved locally in browser `localStorage`. Use the page Reset button to clear saved progress and start over.
- **Keyboard navigation**: Quiz controls and navigation links support keyboard focus with visible focus outlines. The 3D canvas supports arrow keys to orbit, plus and minus to zoom and `R` or `0` to reset the view.

Question IDs and saved progress migration are documented in [Quiz question IDs and saved progress](docs/quiz-progress.md).

The [question review guide](docs/question-review.md) explains the source inventory, review statuses and how to update them. Run `npm run audit:questions` to check the published inventory.

## Validation and Tests

Run the repository validator with:

```sh
node scripts/validate.mjs
```

Run only the tests affected by your changes with:

```sh
npm test
```

`npm test` runs `scripts/test-changed.mjs`. Each suite (`scripts/server.test.mjs`, `scripts/labs3d.test.mjs`, `scripts/quiz-common.test.mjs`, `scripts/question-audit.test.mjs`, `scripts/dsa-content.test.mjs`, `scripts/exam-content.test.mjs`, `scripts/quiz-progress.test.mjs`, `scripts/test-cache.test.mjs`) is frozen once it passes: a hash of the files it depends on is stored in the local, ignored `.test-baseline.json`. A suite is skipped until an input changes. Missing inputs fail the run and failed suites are retried on the next run. The first run in a checkout runs every suite. Use `npm run test:all` (`bun run test:all` also works) (or `node scripts/test-changed.mjs --force`) to run every suite regardless. The validator is fast and should run on every change. The static site has no compilation step. For an optional browser smoke test, install Python Playwright and its Chromium browser, then run

```sh
python -m pip install playwright
python -m playwright install chromium
python scripts/browser-smoke.py
```

Set `CHROMIUM_EXECUTABLE` to use an existing compatible Chromium executable. The smoke test checks mobile-width rendering, quiz persistence, answer feedback, navigation, submission, reset, unavailable storage, exam filtering and self-test, SOC search, lab initialization, and the local-file warning. There is no CI service; run `npm test` and `node scripts/validate.mjs` locally before committing.

Run `npm run test:acceptance` for the full validation, Node and Chromium regression checks. The [acceptance guide](docs/step10-acceptance.md) describes coverage, limitations and the optional JSON report. See the [roadmap](roadmap.md) for open findings and planned improvements.
## License

Released into the public domain under the Unlicense. See [LICENSE](LICENSE).

### Compiler audit

The expanded audit records source locations, language versions, supplied contexts and outcomes. Run `npm run audit:examples` with GCC or Clang and a C++20 library installed. Use `node scripts/compiler-audit.mjs --examples --check` to check the report fingerprints without a compiler. See [the example audit guide](docs/example-audit.md) for limitations and update instructions.

The earlier audit can also be run with GCC and its C++ standard library installed.

```sh
node scripts/compiler-audit.mjs
```

Set `CXX` to a compatible compiler executable if needed. The audit can take several minutes. It writes `reports/compiler-audit.json`. Tutorial listings and extractable quiz snippets are syntax-checked. Execution is limited to the unchanged cases in the example case file. Platform-dependent and undefined-behavior answers require language-level reasoning. Exam trace fragments are checked with their surrounding variables supplied. Some examples deliberately contain errors.

The optional `--review-only` mode reuses results for an unchanged question bank and compiler, and rechecks unresolved entries. Run the full audit after changing the bank or compiler.
