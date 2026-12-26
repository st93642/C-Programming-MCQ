# C & C++ Study Compendium

Plain static study site with no build step, no npm dependencies, and no external CDN or web font requests. Works directly over `file://` or from any static file server.

## Pages

- **C/C++ Quiz** (`cpp-questions.html`): Interactive multiple-choice quiz with 1,095 questions covering C and C++ fundamentals, pointers, memory management, data structures, preprocessor directives, standard library usage, and C vs C++ differences.
- **Computer Systems** (`computer-systems-structure-quiz.html`): Interactive multiple-choice quiz with 210 questions on computer systems structure.
- **Exam Review** (`exam_answers_all_questions.html`): Complete review of a graded C++ programming examination (34.33 / 50.00, 68.67%) grouped by correct, partial, incorrect, and unanswered status, with summary recommendations.
- **SOC Guide** (`soc_analyst_guide.html`): SIEM and log analysis reference covering SOC roles and career preparation, Splunk, Elastic (ELK Stack), Microsoft Sentinel, cloud security, SOAR automation, AI workflows, Linux log forensics, intrusion detection, detection engineering, incident response, and threat hunting.
- **Interactive Labs** (`labs.html`): Four offline interactive labs with deep-linkable hash tabs (`#pointers`, `#bits`, `#gates`, `#trace`):
  - **Pointers & Memory Visualizer**: stack and heap cells with hex addresses, animated SVG pointer arrows, `sizeof(int)` arithmetic, step playback, and dangling pointer UB warning.
  - **Bitwise & Two's Complement Simulator**: toggleable 8-bit cells for A and B with live `&`, `|`, `^`, `~`, `<<`, `>>`, and invert-then-add-1 negation carry breakdown.
  - **Logic Gates & Circuits**: SVG schematics for all 7 basic gates, a Half-Adder, and NAND-only builds of NOT, AND, and OR with active wire glow and synchronized truth tables.
  - **Expression Trace & STL Complexity**: step traces for `10 == 10 == 10`, `++i` vs `i++`, short-circuit `&&`/`||`, and loop iterations, plus visual layouts and exact complexities for `std::vector`, `std::list`, `std::deque`, `std::map`, and `std::unordered_map`.

`index.html` is the landing page linking to all five study modules. Shared styling, theme switching, and the favicon live in `assets/theme.css`, `assets/theme.js`, and `assets/favicon.svg`; lab styles and scripts live in `assets/labs.css`, `assets/labs.js`, and `assets/lab-*.js`.

## Open or Serve Locally

You can open `index.html` (or any page directly) in a modern browser using `file://`.

To serve locally over HTTP instead:

```sh
python -m http.server 8000
```

Then visit `http://localhost:8000/`.

## Keyboard, Theme, and Progress Features

- **Theme toggle**: The header button cycles through `System`, `Light`, and `Dark` modes. The choice is saved in browser `localStorage` under the key `mcq-theme` and applied before first paint.
- **Progress and reset**: Quiz progress and preferences are saved locally in browser `localStorage` (nothing is sent to a server). Use the page's Reset button to clear saved progress and start over.
- **Keyboard navigation**: All controls, navigation links, and quiz options support keyboard focus with visible focus outlines, and a skip link jumps straight to main content.

## Security

All six HTML pages define a restrictive `Content-Security-Policy` meta tag (`default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; base-uri 'none'; form-action 'none'`) so no external resources, base URL overrides, or form submissions are allowed over `file://` or HTTP.

## Validation

Run the repository validator with:

```sh
node scripts/validate.mjs
```

GitHub Actions (`.github/workflows/validate.yml`) runs this validator automatically on every `push` and `pull_request` using Node 22 with read-only `contents: read` permissions.

## License

Released into the public domain under the Unlicense. See [LICENSE](LICENSE).
