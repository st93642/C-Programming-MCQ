# Quiz question IDs and saved progress

Each C/C++ and systems question has an explicit `id`. Keep it when moving a question or correcting its wording. Give new questions a new unique ID and never reuse a retired ID. Increment the optional numeric `revision` when a change alters the meaning or grading of a question. The default revision is 1. A revision change clears saved answers for that question.

The quiz interfaces use positions while running. The storage adapter in `assets/quiz-progress.js` saves version 2 records by ID under the existing storage keys. It also stores option text so that a reordered option can be matched on reload. Missing or duplicate option text can make an answer ambiguous. In that case the adapter clears the affected answer and checked state. Changes to the set of questions reopen a submitted quiz for review.

Older saves contain positions only. Migration maps those positions to the IDs assigned to the original banks, with `cpp-0001` and `sys-0001` corresponding to position zero. This assumes the original question and option ordering at the time of the upgrade. A positional save from a differently ordered bank cannot be reliably reconstructed. Preserve these original ID assignments when editing the banks.

Run `npm run test:all` for migration and ID checks. The optional browser smoke test also exercises legacy saves and the home progress display. See the README for browser setup.

Legacy C/C++ single-choice answers for converted multiple-selection questions are normalized by the shared progress decoder before grading. The quiz and Home review queue use that decoder. Regression tests cover the former All of the above answer, an incorrect choice and a changed question revision.

## Short practice sessions and aligned quiz controls

Both the C/C++ quiz and Computer Systems quiz share `assets/quiz-session.js` to support bounded 10-question practice sessions launched from the active topic filter, the Review Queue (flagged items plus checked mistakes), or the saved study path, as well as direct query routes (`?session=10`, `?session=review`, `?session=path`) from the Home review queue.

Short sessions persist under dedicated browser-local keys (`mcq-cpp-session-v1` and `css-session-v1`) keyed by stable question `id`, leaving full-bank records (`mcq-cpp-quiz-state-v1` and `css-quiz-state-v1`) and `assets/study-backup.js` exports untouched. Submitting a session scores only the session items, links missed topics to matching study modules or interactive labs, and offers a one-click `Retry Missed Questions` follow-up session. When a topic or search filter is active in full-bank mode, the Submit Quiz button and confirmation dialog explicitly show both active-filter and full-bank counts. Unit tests in `scripts/quiz-session.test.mjs` verify session creation, reload persistence, independent scoring, retry-ID extraction, topic links, and submit-scope messaging.

