# Question correctness review

The generated [question inventory](../reports/question-provenance.json) lists each question by permanent ID, topic, source file and review status. Correctness notes are in [question-reviews.json](question-reviews.json). References are optional.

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
