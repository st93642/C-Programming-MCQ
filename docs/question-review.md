# Question correctness review

The generated [question inventory](../reports/question-provenance.json) lists each question by permanent ID, topic, source file and review status. Correctness notes are in [question-reviews.json](question-reviews.json). References are optional.

## Completed correctness review

The inventory contains current correctness notes for all 1,425 questions. The review covers 1,095 C/C++ questions, 210 systems questions, 80 DSA questions and 40 exam cards. The notes record the reasoning for each answer and relevant assumptions. Course materials are not required.

The repeated C/C++ prompt pairs were compared and the second question in each pair was rewritten to test a distinct application. The systems review checked all 11 reconstructed diagrams, including the half-subtractor truth table and the control-unit opcode mapping. Exam cards 16 and 18 now state their tasks directly so they can be answered without an unseen diagram.

The [example audit](../reports/example-audit.json) records the context and result for individual code blocks. It distinguishes syntax checks and expected diagnostics from output matches. Remaining example classification and compiler coverage are tracked under Q3 in the [roadmap](../roadmap.md).

## Status and evidence

- **Pending** means correctness has not yet been checked for the current question.
- **Reviewed** means the answer, options and explanation were checked and the result recorded. The fingerprint makes an edited question require another review.
- **Review stale** means a previously reviewed question changed.
- **Excluded** is used when the question explicitly marks itself excluded.

Compiler evidence describes the recorded compiler check. A syntax pass alone does not establish a correct answer. The inventory uses that report only when its bank fingerprint matches the current bank.

## Review a question

1. Read the question, every option, the answer and the explanation. Check the language version, assumptions and whether another option could also be correct.
2. Check the reasoning, calculate the result or run an appropriate deterministic example when useful. For questions that mention slides or figures, make the wording self-contained and check the technical content. Record what you checked and why the answer is correct. Explain plausible distractors.
3. Correct ambiguous wording or answers in the bank. Preserve the question ID. Increment the question revision if the meaning or grading changes.
4. Run `node scripts/question-provenance.mjs --fingerprint QUESTION_ID`. Add the fingerprint and correctness notes to `docs/question-reviews.json`. Include the language version and references when useful.
5. Run `npm run audit:questions -- --write`, then `npm run audit:questions` and `npm run test:all`. Review the generated changes.

After changing the C++ bank, the compiler report may be stale. Run the compiler audit when appropriate and regenerate the question inventory. Compiler checks can take several minutes. Use the README instructions for compiler setup.

For changes limited to questions outside the compiler audit's candidate set, `node scripts/refresh-unchanged-compiler-audit.mjs` can refresh the bank fingerprint using the committed audit. It checks the baseline compiler and bank, audit dependencies and audited question inputs. If those checks fail, run `node scripts/compiler-audit.mjs` for a full audit. This shortcut reuses existing results and does not compile changed examples.
