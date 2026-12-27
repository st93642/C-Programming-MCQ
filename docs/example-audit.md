# C++ example audit

The [example report](../reports/example-audit.json) records the source location, language standard, supplied context, source hash and outcome for each extracted example. It covers DSA listings and quiz code, C++ quiz candidates, exam blocks and lab blocks. Inline lab references are listed for manual review.

## Run the audit

With GCC or Clang and a C++20 standard library available, run

```sh
npm run audit:examples
node scripts/compiler-audit.mjs --examples --check
```

Set `CXX` to the compiler executable if needed. The full audit can take several minutes. Use `--reuse` to reuse successful checks with identical generated source on the same compiler version and platform. Run without it when changing the toolchain.

## Interpret results

- **Syntax pass** means the generated translation unit compiled with the recorded standard. The wrapper may supply declarations and headers. It does not establish runtime behavior or the correct quiz answer.
- **Output match** means an explicitly selected example ran and matched its recorded answer. Execution is limited to the cases in `docs/example-audit-cases.json` whose question text still matches the recorded hash.
- **Expected error** means compilation failed with the recorded diagnostic pattern. Review the pattern when changing the example.
- **Manual review** covers conceptual references, fragments without a known context and illustrations. Lab examples using operating system APIs may require a separate platform check.
- **Syntax review** identifies a failure that needs investigation. The automatic wrapper for C++ quiz fragments can require a supplied context in the case file.

The C++ quiz inventory uses text patterns to identify candidate prompts. It can miss code expressed only in prose or in an unrecognized form. The report records the extraction method in the audit scripts. The earlier `reports/compiler-audit.json` remains available for the question provenance inventory. Its historical output matches have their original scope.

## Maintain examples

Add context and expected diagnostics to `docs/example-audit-cases.json` for fragments that need them. Pin the source hash to the reviewed question or HTML block. Use `scripts/dsa-example-contexts.mjs` for DSA quiz context. Review any changed answer before updating a runtime case. Regenerate the report and run the test suite after changes.

The new audit uses standard library headers. The older compiler audit uses GCC's `<bits/stdc++.h>`. The new report was checked with the available GCC toolchain using C++17 and C++20. Clang and other platforms remain to be checked.
