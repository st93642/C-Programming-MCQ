# C & C++ Study Compendium

A study site with five static pages that work directly over `file://` and two interactive pages that require the Express server. `labs.html` and `dsa.html` load Three.js from `/vendor/three/` served by `server.js`.

## Pages

- **C/C++ Quiz** (`cpp-questions.html`): Interactive multiple-choice quiz with 1,095 questions covering C and C++ fundamentals, pointers, memory management, data structures, preprocessor directives, standard library usage and C vs C++ differences.
- **Computer Systems** (`computer-systems-structure-quiz.html`): Interactive multiple-choice quiz with 210 questions on computer systems structure.
- **Exam Review** (`exam_answers_all_questions.html`): Annotated reference of 40 foundational C++ examination questions with verified correct answers, compiler-tested explanations, topic filters, keyword search and an interactive Self-Test mode.
- **SOC Guide** (`soc_analyst_guide.html`): SIEM and log analysis reference covering SOC roles and career preparation, Splunk, Elastic, Microsoft Sentinel, cloud security, SOAR automation, AI workflows, Linux log forensics, intrusion detection, detection engineering, incident response and threat hunting.
- **DSA Tutorial** (`dsa.html`): Twelve-chapter tutorial with eight animations (including Union-Find DSU and Fenwick Tree BIT), five embedded 3D labs and an 80-question quiz across ten topics.
- **Interactive Labs** (`labs.html`): Twenty-three interactive labs and twenty-two guided tutorial tracks covering C++ memory and RAII, OOP vtables, STL container internals, templates and move semantics, Modern C++20/23 (concepts, ranges, coroutines, span, expected), compilation and linking, multithreading, CPU pipelines, operating systems, virtual memory, Linux kernel internals (fork COW, pipes, epoll, namespaces), TCP/IP and TLS, CIDR routing and DNS, Graph Algorithms, Dynamic Programming, Trie & Segment Tree, Advanced DSA (DSU, Bellman-Ford, Floyd-Warshall, Max-Flow), SOC defense, pointer arithmetic, bitwise operations, logic gates and expression tracing.

`index.html` is the landing page. The five static pages `index.html`, `cpp-questions.html`, `computer-systems-structure-quiz.html`, `exam_answers_all_questions.html` and `soc_analyst_guide.html` work over `file://`. Both `labs.html` and `dsa.html` require `npm install` and `npm start` to run `server.js`, and do not work over `file://`.

Shared styling, theme switching and the favicon live in `assets/theme.css`, `assets/theme.js` and `assets/favicon.svg`. Lab styles and scripts live in `assets/labs.css`, `assets/labs.js`, `assets/lab-*.js` and `assets/labs3d/*.mjs`. DSA modules include `assets/dsa-studio.mjs`, `assets/dsa-quiz-data.mjs` and `assets/dsa-page.css`. Home progress and SOC triage behavior live in `assets/home-progress.js` and `assets/soc-triage.mjs`.

## Open or Serve Locally

Open any of the five static pages directly in a modern browser using `file://`, or serve them with any static HTTP server. Both `labs.html` and `dsa.html` need the Express server so the local `/vendor/three/` modules can load. Neither interactive page works over `file://`.

Install the dependencies and start the Express server:

```sh
npm install
npm start
```

The server defaults to `http://127.0.0.1:3000`. Set `HOST` or `PORT` to configure the bind address or port. `server.js` serves the site and the installed Three.js files. `bun.lock` records the Bun dependency lockfile.

## Keyboard, Theme and Progress Features

- **Theme toggle**: The header button cycles through `System`, `Light` and `Dark` modes. The choice is saved in browser `localStorage` under the key `mcq-theme` and applied before first paint.
- **Progress and reset**: Quiz progress and preferences are saved locally in browser `localStorage`. Use the page Reset button to clear saved progress and start over.
- **Keyboard navigation**: Quiz controls and navigation links support keyboard focus with visible focus outlines. The 3D canvas supports arrow keys to orbit, plus and minus to zoom and `R` or `0` to reset the view.

## Validation and Tests

Run the repository validator with:

```sh
node scripts/validate.mjs
```

Run both test suites with:

```sh
npm test
```

`npm test` runs `scripts/server.test.mjs` and `scripts/labs3d.test.mjs`. GitHub Actions in `.github/workflows/validate.yml` installs dependencies with npm, runs both test suites and runs the validator on every `push` and `pull_request` using Node 22 with read-only `contents: read` permissions.

## License

Released into the public domain under the Unlicense. See [LICENSE](LICENSE).
