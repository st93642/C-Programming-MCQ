# C++ example audit

The [example report](../reports/example-audit.json) records source locations, language standards, supplied context, source hashes and outcomes for DSA listings and quiz code, C++ quiz candidates, exam blocks and lab HTML blocks. The [lab and module report](../reports/lab-module-audit.json) inventories code displayed by the lab scripts and reruns the complete listings from the seven C++ module audits. The [historical comparison](../reports/example-history.json) maps the 52 older output matches to current question IDs and checks the current answers and rerun results.

GCC on Windows and Clang in Ubuntu on WSL were used for the published reports. The corresponding Clang reports are [examples](../reports/example-audit-clang.json) and [labs and modules](../reports/lab-module-audit-clang.json). POSIX examples are checked on Linux and explicitly classified as platform limitations on Windows. The [toolchain comparison](../reports/example-toolchain-comparison.json) lists these differences and checks matching outcomes and outputs.

## Published results

GCC 16.2.0 on Windows and Clang 21.1.8 on Ubuntu produced zero required failures. Each example report has 60 output matches, including all 52 historical IDs. Each lab and module report covers 59 lab script listings and 29 complete module programs. The module programs matched their recorded outputs and exit codes. Lab fragments are generally syntax-checked only. One intentional error matched its diagnostic pattern.

The five platform differences are the POSIX pipe program and four POSIX/Linux lab snippets. Clang checked their syntax on Linux. Windows records the API dependency. No process, socket or namespace operations are executed by the lab fragment checks.

The audit refresh following `664b9a5` found unchanged listing and generated-source hashes and unchanged outcomes. The exam and lab HTML changes moved the recorded line locations. GCC was rerun on Windows. The Clang example audit reused matching generated sources, standards, inputs and compiler evidence. The lab/module audit was rerun on both toolchains before refreshing its file fingerprints.
## Run the audits

With GCC or Clang and a C++23 standard library available, run

    npm run audit:examples
    npm run audit:lab-examples
    npm run audit:example-history
    npm run audit:example-toolchains

The audits can take several minutes. Set CXX to select the compiler. To keep a separate report, pass --report=reports/your-report.json to scripts/example-audit.mjs or scripts/lab-module-audit.mjs. For a Linux compiler on Windows, set CXX_WSL_DISTRO to the installed distribution name and CXX to the compiler inside it.

The example audit accepts --reuse to reuse successful checks with identical generated source, standard, input and compiler on the same platform. Use a fresh run when changing toolchains. The following checks verify the published evidence without requiring a compiler

    node scripts/example-audit.mjs --check
    node scripts/lab-module-audit.mjs --check
    node scripts/example-history.mjs --check
    node scripts/example-toolchain-comparison.mjs --check
    node scripts/example-audit.mjs --check --report=reports/example-audit-clang.json
    node scripts/lab-module-audit.mjs --check --report=reports/lab-module-audit-clang.json

The lab/module audit also accepts `--reuse`. It checks the compiler and toolchain, then reuses matching module source and expected output or matching generated lab source, standard and context.

## Interpret results

- **Syntax pass** means the generated translation unit compiled with the recorded standard. The context may supply headers, declarations or a surrounding function. It does not establish runtime behavior or answer correctness.
- **Output match** means a reviewed example ran and matched its recorded output and, for complete module listings, exit code. The example audit pins the question and expected answer before execution. Input is supplied explicitly when required.
- **Expected error** means compilation failed with the recorded diagnostic pattern. Review the pattern when changing the example.
- **Classified reference, conceptual, illustration or other language** records why a block does not represent a compilable C++ listing. **Platform limitation** records a dependency on a platform API.
- **Syntax review** or a required failure needs investigation. The lab inventory pins each displayed string array to a reviewed case, including intentional errors and limitations.

The C++ quiz inventory uses text patterns to identify candidate prompts. It can miss code expressed only in prose or in an unrecognized form. The historical comparison pins the original and current question hashes, extracted fragment and answers. One question changed wording while retaining the same fragment and answer.

## Maintain examples

Add reviewed context to docs/example-audit-cases.json, docs/example-classifications.json or docs/lab-example-cases.json as appropriate. Pin the source hash to the reviewed question, block or lab array. Use scripts/dsa-example-contexts.mjs for DSA quiz context. Review changed answers before updating runtime cases. Complete listings should compile as displayed wherever possible. Regenerate the reports and run the test suite after changes.
