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

The existing Dijkstra and graph labs already show graph traversal. A* adds an editable spatial grid and a goal-directed heuristic comparison. The memory lab already includes fragmentation and coalescing, and the build lab already traces compilation stages. The allocator and optimization labs add separate exercises in placement policy and intermediate representation transformations.

The [A* lab](../labs.html#astar) uses a 10 by 7 grid, four-direction moves of cost one, and impassable walls. It compares Manhattan distance with a zero heuristic. The search selects the lowest f = g + h, breaking ties by h and then cell index. A frame follows each selection and neighbor update. The goal counts as expanded. The final path is shown after the goal is selected.

Manhattan distance is a lower bound for these movement rules. The model omits diagonal movement, terrain costs and dynamic obstacles during a search. Editing the map restarts the search. The grid uses HTML controls and remains usable without WebGL.

The [Stanford EE365 lecture](https://web.stanford.edu/class/ee365/lectures/astar.pdf) and [Illinois CS440 notes](https://courses.grainger.illinois.edu/cs440/fa2024/lectures/astar.html) explain heuristic search. Run `node --test scripts/astar.test.mjs` to compare the model against independent breadth-first search.

## Browser checks

Run `npm run test:astar-browser` with Playwright for Python and Chromium installed. Set `CHROMIUM_EXECUTABLE` to use an existing browser. The check disables WebGL, exercises keyboard editing, playback, reset and the concept check, and measures a local page load and a 30-frame sample.

The December 2026 local run used headless Chromium 159 on Windows AMD64, the Express server on localhost and no throttling. At 320 by 844, DOM content loaded in 240 ms, ten search rebuilds took 6 ms and the sample reported 60 frames per second. At 1280 by 900, the respective values were 218 ms, 5 ms and 60 frames per second. These short samples describe the test machine and do not predict performance on a physical phone.

## Memory allocator prototype

The [allocator lab](../labs.html#allocator) extends the existing memory demonstration with editable requests, explicit placement policies and replayable workloads. The fixed 256-byte heap uses 8-byte headers and 8-byte alignment. A split requires room for a header and at least 8 payload bytes. The model omits heap growth, concurrency and real allocator metadata formats.

First fit scans free blocks in address order. Best and worst fit select the smallest and largest adequate blocks, with address order breaking ties. Freeing can merge adjacent blocks immediately or leave them for an explicit coalescing action. Changing a policy replays the same action history from an empty heap, so later outcomes can differ.

The visual shows block headers and payloads. The table and frame descriptions expose the same state without WebGL. Free payload outside the largest block is a simple indicator of scattered space. It does not measure every kind of fragmentation.

The [Stanford CS107 heap lecture](https://web.stanford.edu/class/archive/cs/cs107/cs107.1224/lectures/14/14-ManagingTheHeap1.html) and [Wisconsin free-space management chapter](https://pages.cs.wisc.edu/~remzi/OSFEP/vm-freespace.pdf) describe the underlying techniques. Run `node --test scripts/allocator.test.mjs` for policy selection, alignment, merging and heap accounting checks.

Run `npm run test:allocator-browser` with Playwright for Python and Chromium. The check exercises workload replay, manual allocation, coalescing and reduced motion with WebGL disabled. A December 2026 run on headless Chromium 159, Windows AMD64, used localhost without throttling. DOM content loaded in 277 ms at 320 by 844 and 221 ms at 1280 by 900. Ten policy replays took 1 ms at each size, and the 30-frame samples reported 60 frames per second. These short samples do not predict performance on a physical phone.

## Compiler optimization lab

The [optimization lab](../labs.html#optimizer) follows a pure integer function through lowering, constant folding and propagation, common subexpression elimination, and dead code elimination. The build and linker lab covers the broader toolchain and symbol resolution. This lab exposes individual intermediate instructions, their dependencies and their values for adjustable inputs.

The model uses a fixed set of source examples, single-assignment temporaries and straight-line arithmetic. Inputs range from -20 to 20. It has no side effects, branches, memory operations or machine-code generation. Real compilers use more complex IRs and must account for language rules, overflow and observable effects before removing or reusing operations.

The [Aalto optimization notes](https://opencs.aalto.fi/en/courses/programming-languages/part-7/3-compiler-optimization-techniques) and [CMU compiler design notes](https://www.cs.cmu.edu/~411/lec/17-basicopts-notes.pdf) describe the passes. Run `npm run audit:optimizer-cpp` with GCC or Clang to compile all four displayed C++17 functions at -O0 and -O2 and compare each result with every modeled pass for all 1,681 input pairs. The [audit report](../reports/optimizer-cpp-audit.json) records the builds. The test suite checks its fingerprints without requiring a compiler.

Run `npm run test:optimizer-browser` with Playwright for Python and Chromium. A local December 2026 run on headless Chromium 159, Windows AMD64, with no throttling loaded DOM content in 269 ms at 320 by 844 and 224 ms at 1280 by 900. Twenty pass renders took 30 ms at each size and the 30-frame samples reported 60 frames per second. These short samples do not predict performance on a physical phone.

## Follow-up

Collect learner feedback on grid editing, policy comparison, allocator traces and optimization passes before expanding the prototypes. The [roadmap](../roadmap.md) lists the remaining lab fixes and proposed guided tracks.

Core lab challenges remain outside the simulator redraw area. Scenario challenges retain their controls and feedback until the challenge ID changes, including in the DSA studio. The keyboard smoke test checks core redraws and focus during Memory playback at mobile and desktop widths.

The current catalog has 26 labs and 27 guided tracks. [The shared catalog](../assets/lab-catalog.js) counts each lab once after any current check is solved. The specialized-tree and new guided practice tracks use separate checks. Retired checks do not contribute to totals. The Home and Labs browser test checks these counts together.

## Guided binary addition and short-circuit evaluation

The [binary addition exercise](../labs.html#bits) predicts the low byte of two unsigned inputs. Its ten frames show the initial state, each of eight bit additions with carry in and out, and the final low byte and carry out. The model uses arithmetic modulo 256 for the low byte. The carry out is shown separately.

The [expression exercise](../labs.html#trace) predicts the result of built-in logical AND or OR. The AND example uses integer division and skips division when x is zero. The OR example uses a simulated Boolean-returning function. These rules do not describe overloaded logical operators.

Both exercises support manual stepping, replay, speed selection and pause. Reduced motion disables timed playback. Changing inputs clears the prediction. Each track has its own concept check and a link to a related quiz question. Run `node --test scripts/guided-labs.test.mjs` to check all 65,536 byte pairs and the expression cases. Run `npm run test:guided-labs` with Playwright for Python and Chromium to check the interface.

## Catalog picker and narrow-screen layout

The Labs header now wraps the category filters and lab tab grid inside a collapsible picker (`#labs-picker-toggle` / `#labs-catalog-body`) with a persistent summary bar showing the active lab name, matching lab count (`Showing N of 26 labs`), a quick jump to Guided Tutorial Tracks (`#labs-tutorials`), and accurate filtered counts on the compact toggle button (for example, `Show all 6` under the DSA filter). Opening a direct lab hash such as `labs.html#astar`, `labs.html#allocator`, or `labs.html#optimizer` scrolls the active lab heading directly into view below the sticky header.

In the A*, Memory Allocator, and Compiler Optimization labs, each lab now leads with a concise `.lab-goal` statement and groups the visual stage, active step narrative, and primary playback controls (`Prev`, `Play`, `Next`, `Reset`) together above the secondary scenario setup, trace tables, and concept check so controls stay reachable on 390px viewports.

