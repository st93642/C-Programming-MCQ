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
