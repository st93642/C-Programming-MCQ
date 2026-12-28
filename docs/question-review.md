# Question source review

The generated [question inventory](../reports/question-provenance.json) lists each question by permanent ID, topic, source file and review status. The inventory covers the C/C++, systems, DSA and exam collections. The source file identifies where the question lives. External references for reviewed questions are in [question-reviews.json](question-reviews.json).

## Status and evidence

- **Pending** means the question still needs a source review.
- **Reviewed** means the recorded source and notes were checked for the current question content. The recorded fingerprint makes an edited question require another review.
- **Review stale** means a previously reviewed question changed.
- **Course source dependent** flags wording that refers to course materials, slides or diagrams. This is a conservative whole-word text search, including singular slide references. A match can refer to an ordinary diagram or figure. Confirm the dependency against the original materials before closing it. Reconstructed diagrams may need comparison with the originals.
- **Excluded** is used when the source explicitly marks a question excluded.

Compiler evidence describes the outcome recorded in the compiler report. A syntax pass alone does not establish a correct answer. The inventory uses that report only when its bank fingerprint matches the current bank. Course source material is still needed for claims that depend on the original slides.

## Review a question

1. Read the question, every option, the answer and the explanation. Check the language version, assumptions and whether another option could also be correct.
2. Consult an authoritative source. Record its URL and the relevant section, along with a short explanation of the answer and distractors. For course questions, obtain the source material and identify the slide or page.
3. Correct ambiguous wording or answers in the bank. Preserve the question ID. Increment the question revision if the meaning or grading changes.
4. Run `node scripts/question-provenance.mjs --fingerprint QUESTION_ID`. Add the resulting fingerprint, version, source URLs and notes to `docs/question-reviews.json` using an existing entry as a guide.
5. Run `npm run audit:questions -- --write`, then `npm run audit:questions` and `npm run test:all`. Review the generated changes.

After changing the C++ bank, the compiler report may be stale. Run the full compiler audit when appropriate and regenerate the question inventory. Compiler checks can take several minutes. Use the README instructions for compiler setup.
