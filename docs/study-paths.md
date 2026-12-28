# Study paths and topic navigation

The study hub on [the home page](../index.html#study-paths) offers beginner, intermediate and exam preparation paths. Each path lists prerequisites, a suggested session length and links to existing material. Mark sessions complete to save progress locally. Resume opens the last unfinished session or the first remaining session.

Pages opened from a path include a return link. The session checkboxes reflect the learner's own completion decisions. Quiz scores and lab mastery remain in their existing stores.

## Topic map

The DSA tutorial also provides practice and lab links at the end of each chapter. The table identifies useful prerequisites and the closest available lab. Some labs cover only part of a chapter.

| Tutorial | Suggested prerequisite | Practice topic | Lab |
| --- | --- | --- | --- |
| [Complexity](../dsa.html#ch-complexity) | Loops and logarithms | Complexity | [AVL, heap and sorting](../labs.html#ds3d) |
| [Compiler optimization](../labs.html#optimizer) | Integer expressions and functions | C++ practice | [Build and linker](../labs.html#comp3d), [optimization](../labs.html#optimizer) |
| [Arrays and lists](../dsa.html#ch-linear) | Arrays and pointers | Linear | [STL containers](../labs.html#stl3d), [memory allocator](../labs.html#allocator) |
| [Stacks and deques](../dsa.html#ch-stack-deque) | Arrays and container operations | Linear | [STL containers](../labs.html#stl3d) |
| [Hash tables](../dsa.html#ch-hashing) | Arrays and modular arithmetic | Linear | [STL containers](../labs.html#stl3d) |
| [Trees](../dsa.html#ch-trees) | Recursion and linked nodes | Trees | [AVL, heap and sorting](../labs.html#ds3d), [trie and segment tree](../labs.html#pat3d) |
| [Sorting and search](../dsa.html#ch-sorting) | Loop bounds and complexity | Sorting | [AVL, heap and sorting](../labs.html#ds3d) |
| [Graphs](../dsa.html#ch-graphs) | Lists and queues | Graphs | [Graph algorithms](../labs.html#graph3d), [A* pathfinding](../labs.html#astar) |
| [Dynamic programming](../dsa.html#ch-dp) | Recursion and arrays | DP | [Dynamic programming](../labs.html#dp3d) |
| [Strings](../dsa.html#ch-strings) | Arrays and string indexing | Strings, [guided KMP exercise](../dsa.html#kmp-practice) | [Trie and search](../labs.html#pat3d) |
| [Bit manipulation](../dsa.html#ch-bits) | Binary representation | Bits | [Bit operations](../labs.html#bits) |
| [DSU and range queries](../dsa.html#ch-dsu-range) | Trees and logarithms | DSU and range | [Advanced DSA](../labs.html#advdsa3d) |
| [Flow and paths](../dsa.html#ch-flow-paths) | Graph traversal and edge weights | Flow and paths | [Advanced DSA](../labs.html#advdsa3d) |

Use the [exam reference](../exam_answers_all_questions.html) for worked explanations and the [C/C++ quiz](../cpp-questions.html) for practice. The [pipeline hazard lesson](../computer-systems-structure-quiz.html#module-pipeline) connects the systems quiz with the [CPU pipeline](../labs.html#cpu3d) and [logic gates](../labs.html#gates) labs. The [virtual memory lesson](../computer-systems-structure-quiz.html#module-vm) adds a page translation trace. The [SOC guide](../soc_analyst_guide.html#triage-drills) includes separate triage drills.

## Review and backups

Flag a question in either main quiz or in the DSA quiz studio. The [review queue](../index.html#study-review) includes flags and checked incorrect answers from the main quizzes, plus incorrect DSA answers. Correcting a mistake removes it from the missed list. A flag remains until removed, including after a quiz reset. Resetting quiz answers removes the associated mistakes from the queue.

The [backup controls](../index.html#study-backup) export only the study storage keys listed in the backup implementation. Import validates the file, previews each section and asks for confirmation before replacing selected sections. Existing sections start unchecked. If an open C/C++ or systems quiz detects a change to its saved progress, it pauses saving and offers to load the saved progress or explicitly keep the current tab’s answers. Loading discards the tab’s unsaved changes after confirmation. Close or reload other study tabs after importing, since other study tools do not all detect changes across tabs. Browser storage is local to the origin and browser profile.

Run `npm run test:study` with Playwright for Python and Chromium installed to check the workflow. Set `CHROMIUM_EXECUTABLE` to use an existing browser. Use `npm start` for the full experience, including DSA and labs.

Cross-tab restore and reset protection is covered by the Chromium study workflow test for both quizzes with timers running and paused. The storage guard compares the last saved value before writing. Browser local storage does not provide an atomic compare-and-set operation, so simultaneous writes can still race.

Import checks quiz IDs, answer types, option bounds and saved option orders before replacing progress. The preview reports retained, remapped and dropped answers for the two main quizzes. Older backups can contain retired questions. The 2 MB limit is measured in UTF-8 bytes on import and export. The generated bank manifest is checked by `npm run test:all` and can be rebuilt with `node scripts/backup-bank-manifest.mjs`.
