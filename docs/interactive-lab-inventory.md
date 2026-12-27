# Interactive lab inventory

The original collection contains 23 lab tabs and 22 guided tracks. The table maps each lab to its existing track and the main interaction. Track numbers refer to the cards in [labs.html](../labs.html).

| Lab | Track | Interaction |
| --- | --- | --- |
| Memory and call stack | 01 | Inspect frames, heap lifetime and ownership, including a heap fragmentation example |
| OOP | 02 | Inspect objects and virtual dispatch |
| STL containers | 03 | Observe container operations and invalidation |
| Templates and move | 11 | Compare value categories and object transfer |
| Modern C++ | 19 | Explore language and library features |
| Build and linker | 12 | Trace preprocessing, compilation and linking |
| Multithreading | 04 | Inspect synchronization and shared state |
| CPU pipeline | 05 | Step through hazards and forwarding |
| CPU scheduler | 13 | Compare scheduling policies |
| Virtual memory | 06 | Inspect paging, TLB and replacement |
| Linux kernel | 20 | Trace process and I/O behavior |
| Networking | 14 | Inspect protocol exchanges |
| Routing and DNS | 21 | Explore routing and name resolution |
| AVL, heap and sorting | 07 | Step through tree, heap, Dijkstra and sorting operations |
| Graph algorithms | 15 | Trace BFS, DFS, spanning trees and topological sorting |
| Dynamic programming | 16 | Inspect state transitions |
| Trie and search | 17, 18 | Explore trees, search and interview patterns |
| Advanced DSA | 22 | Inspect disjoint sets, shortest paths and flow |
| SOC | 08 | Review defensive alerts |
| Pointers | 09 | Inspect pointer operations |
| Bits | None dedicated | Toggle bits and inspect operations |
| Logic gates | 10 | Change inputs and inspect outputs |
| Expression tracing | None dedicated | Evaluate expressions step by step |

## Prototype selection

The existing Dijkstra and graph labs already show graph traversal. A* adds an editable spatial grid and a goal-directed heuristic comparison. The memory lab already includes fragmentation and coalescing, and the build lab already traces compilation stages. Those candidates need a distinct exercise before a separate lab is useful.

The [A* lab](../labs.html#astar) uses a 10 by 7 grid, four-direction moves of cost one, and impassable walls. It compares Manhattan distance with a zero heuristic. The search selects the lowest f = g + h, breaking ties by h and then cell index. A frame follows each selection and neighbor update. The goal counts as expanded. The final path is shown after the goal is selected.

Manhattan distance is a lower bound for these movement rules. The model omits diagonal movement, terrain costs and dynamic obstacles during a search. Editing the map restarts the search. The grid uses HTML controls and remains usable without WebGL.

The [Stanford EE365 lecture](https://web.stanford.edu/class/ee365/lectures/astar.pdf) and [Illinois CS440 notes](https://courses.grainger.illinois.edu/cs440/fa2024/lectures/astar.html) explain heuristic search. Run `node --test scripts/astar.test.mjs` to compare the model against independent breadth-first search.

## Browser checks

Run `npm run test:astar-browser` with Playwright for Python and Chromium installed. Set `CHROMIUM_EXECUTABLE` to use an existing browser. The check disables WebGL, exercises keyboard editing, playback, reset and the concept check, and measures a local page load and a 30-frame sample.

The December 2026 local run used headless Chromium 159 on Windows AMD64, the Express server on localhost and no throttling. At 320 by 844, DOM content loaded in 240 ms, ten search rebuilds took 6 ms and the sample reported 60 frames per second. At 1280 by 900, the respective values were 218 ms, 5 ms and 60 frames per second. These short samples describe the test machine and do not predict performance on a physical phone.

The next prototype should revisit the allocator and compiler candidates only after identifying a learning objective that the existing tracks cannot cover. Collect learner feedback on grid editing and the comparison before expanding the lab.
