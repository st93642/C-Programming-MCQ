# C & C++ Study Compendium

Plain static study site with no build step, no npm dependencies, and no external CDN or web font requests. Works directly over `file://` or from any static file server.

## Pages

- **C/C++ Quiz** (`cpp-questions.html`): Interactive multiple-choice quiz with 1,095 questions covering C and C++ fundamentals, pointers, memory management, data structures, preprocessor directives, standard library usage, and C vs C++ differences.
- **Computer Systems** (`computer-systems-structure-quiz.html`): Interactive multiple-choice quiz with 210 questions on computer systems structure.
- **Exam Review** (`exam_answers_all_questions.html`): Annotated reference of 40 foundational C++ examination questions with verified correct answers, compiler-tested explanations, topic filters, keyword search, and an interactive Self-Test mode.
- **SOC Guide** (`soc_analyst_guide.html`): SIEM and log analysis reference covering SOC roles and career preparation, Splunk, Elastic (ELK Stack), Microsoft Sentinel, cloud security, SOAR automation, AI workflows, Linux log forensics, intrusion detection, detection engineering, incident response, and threat hunting.
- **Interactive Labs** (`labs.html`): Sixteen interactive offline practice labs and fourteen guided tutorial tracks covering C++ memory & RAII, OOP vtables, STL container internals, templates & move semantics, compilation & linking, multithreading, CPU pipelines, OS process scheduling, virtual memory paging, TCP/IP & TLS 1.3, graph & tree algorithms, SOC defense, pointer arithmetic, bitwise operations, logic gates, and expression tracing.

`index.html` is the landing page linking to all five study modules. Shared styling, theme switching, and the favicon live in `assets/theme.css`, `assets/theme.js`, and `assets/favicon.svg`; lab styles and scripts live in `assets/labs.css`, `assets/labs.js`, `assets/lab-*.js`, and `assets/labs3d/*.mjs`.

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
