# Page performance

## Device interaction measurements

Run `npm run measure:device-interactions -- --runs 3 --output reports/device-interactions-local.json` with Playwright for Python and Chromium installed. The script starts a local server and measures the first switch from A* to the memory 3D lab, a 1.2-second idle sample, a 1.2-second playback sample and twelve SOC guide scroll jumps separately. It records the WebGL renderer, animation frame intervals and draw calls. The browser must support WebGL for this measurement.

Use `--width` and `--height` to change the viewport. These options emulate viewport size only. Record the device, browser, renderer, power mode and any throttling when collecting physical-device results. Repeat the same runs before and after a performance change. The script runs a local browser, so a phone-sized viewport on a desktop does not establish phone performance.

The [desktop sample](../reports/device-interactions-desktop.json) and [narrow sample](../reports/device-interactions-narrow.json) each cover three runs on Windows 11 with Chromium 159 and SwiftShader. The browser used localhost without throttling. Median first 3D opening took 2,112 ms at 1280 by 900 and 2,021 ms at 390 by 844. Both idle samples recorded zero draw calls. Playback recorded 17 draw calls in 1.2 seconds at each size. The twelve SOC scroll jumps took 396 ms and 397 ms respectively. These samples include browser automation and software rendering. No physical-device comparison or performance improvement is established by these results.

## Linux portability

A fresh copy installed with Bun 1.5.0 using the frozen lockfile on Ubuntu 26.04.1 LTS under WSL 2. Node 22.24.0, Python 3.14.4, Playwright 1.66.1 and Chromium 161 ran the full acceptance suite successfully. The [report](../reports/portability-ubuntu-acceptance.json) includes individual checks and timings. The suite exercised the five direct-file pages and the server-backed study pages. WSL provides a Linux userland and kernel environment on the Windows host. Native Linux hardware and physical mobile devices remain unmeasured.

## Measurement method

Run `npm run measure:pages -- --runs 3 --output reports/page-performance-local.json` with Playwright for Python and Chromium installed. Set `CHROMIUM_EXECUTABLE` to use an existing Chromium executable. The script starts the Express server on an available local port.

The recorded [before](../reports/page-performance-before.json) and [after](../reports/page-performance-after.json) samples used headless Chromium 159 on Windows 11 at 1280 by 900. Each run used a fresh browser context, localhost without throttling and WebGL disabled. Values below are medians of three runs. Resource bytes are the sum of encoded response bodies reported by the browser. Transfer bytes include response overhead. These local measurements do not represent a mobile network or GPU performance.

| Page | Before DOM ready | After DOM ready | Before resource bytes | After resource bytes |
| --- | ---: | ---: | ---: | ---: |
| Home | 110 ms | 109 ms | 104,805 | 104,805 |
| C/C++ quiz | 163 ms | 158 ms | 716,662 | 716,662 |
| Systems quiz | 117 ms | 125 ms | 301,389 | 301,389 |
| Exam review | 126 ms | 127 ms | 56,344 | 56,344 |
| SOC guide | 114 ms | 117 ms | 93,253 | 93,384 |
| DSA | 174 ms | 119 ms | 2,990,370 | 369,734 |
| Labs | 222 ms | 236 ms | 3,245,383 | 3,245,383 |

The interaction sample includes Playwright input and two animation frames. It is not a field interaction-to-next-paint measurement. The C/C++ category change took 64 ms before and 65 ms after. SOC search took 65 ms before and 56 ms after. Opening the first DSA lab took 130 ms before and 208 ms after. Short local runs have timing variability.

## DSA lab loading

The DSA tutorial originally imported all five embedded lab modules at startup. Their shared Three.js dependency accounted for about 2.18 MB of the initial resources. The tutorial now imports the selected lab when the learner opens it. Initial DSA resource bytes fell by about 88% in the sample. The first lab opening now includes module loading, and subsequent labs reuse the browser's loaded modules.

If a learner leaves the lab view while loading, the lab is not initialized until it is selected again. A failed load offers a page reload, which also clears the browser's failed module state. The [browser check](../scripts/dsa-lazy-browser-smoke.py) covers loading, navigation during loading and recovery. Run `npm run test:dsa-lazy-browser`.

## Standalone lab loading

The standalone page now imports each 3D lab when selected. A*, the allocator and compiler optimization use 2D controls and do not load Three.js. The default memory lab still requires Three.js.

The [before](../reports/labs-loading-before.json) and [after](../reports/labs-loading-after.json) samples used three fresh Chromium 159 contexts per entry point on Windows 11, at 1280 by 900 with WebGL disabled and no network throttling. Resource bytes include resources loaded through the first lab heading. Ready time includes Playwright navigation and waiting for that heading.

| Entry point | Before resource bytes | After resource bytes | Before ready | After ready |
| --- | ---: | ---: | ---: | ---: |
| A* | 3,245,383 | 279,606 | 320 ms | 199 ms |
| Allocator | 3,245,383 | 279,606 | 319 ms | 200 ms |
| Compiler optimization | 3,245,383 | 279,606 | 287 ms | 203 ms |
| Memory | 3,245,383 | 2,730,909 | 275 ms | 268 ms |

The 2D entry points used about 91% fewer resource bytes. The first switch from a 2D lab to the memory lab took 140–158 ms after the change, compared with 70–86 ms before. The first switch now includes the 3D download. Local samples do not predict performance on a physical device.

The loader waits for the selected panel before creating its viewport. Tutorial links retain the requested scenario while the module loads. Failed imports offer a reload. Run `npm run test:labs-lazy-browser` to check deep links, all lab panels, scenario selection, navigation during loading and recovery. Run `npm run measure:labs -- --runs 3 --output reports/labs-loading-local.json` to repeat the measurements.

## C/C++ quiz navigation

The [native CPU baseline](../reports/cpp-quiz-before.json) and [result](../reports/cpp-quiz-after.json) show the cost of the question-number grid. The [4× CPU baseline](../reports/cpp-quiz-before-cpu4.json) and [result](../reports/cpp-quiz-after-cpu4.json) use Chromium's CPU throttling. Each median covers three fresh contexts on Windows 11 at 1280 by 900 on localhost. A separate sampled CPU profile points to grid state updates and roving focus as major startup and navigation costs.

| Metric | Before | After |
| --- | ---: | ---: |
| Question number buttons | 1,095 | 100 |
| Initial DOM elements | 2,369 | 1,378 |
| DOM ready, native CPU | 158 ms | 146 ms |
| Ten Next clicks, native CPU | 54 ms | 31 ms |
| Ten Next clicks, 4× CPU | 317 ms | 206 ms |
| Filter round trip, 4× CPU | 148 ms | 41 ms |

Click times measure synchronous event handling in the page and exclude paint. The grid shows up to 100 matching numbers at a time. Previous and Next numbers browse the grid without changing the active question. Moving to a question brings its number page into view. The jump field, filters and keyboard navigation remain available.

The 544 KB question bank remains a classic script with the same IDs and ordering. The change reduces DOM and navigation work. It does not reduce the bank download or change the saved-progress format. Keeping the bank intact preserves direct-file use and the existing audit inputs.

Run `npm run test:cpp-grid-browser` for server and direct-file checks of paging, filters, keyboard navigation, deep links and restored answers. Run `npm run measure:cpp-quiz -- --runs 3 --cpu-rate 4 --output reports/cpp-quiz-local.json` to repeat the profile.

## SOC guide search and navigation

The guide caches lowercase section text at initialization. Search still matches every query token within a section. Filtering changes visibility only when needed and reconnects navigation tracking when the visible sections change. Section highlighting uses IntersectionObserver and updates links only when the active section changes. A footer observer handles the final short section. Browsers without IntersectionObserver retain the scroll-based fallback.

The [desktop baseline](../reports/soc-guide-before-cpu4.json) and [result](../reports/soc-guide-after-cpu4.json) used Chromium 159 on Windows 11 at 1280 by 900 with 4× CPU throttling. The [mobile baseline](../reports/soc-guide-mobile-before.json) and [result](../reports/soc-guide-mobile-after.json) used a 390 by 900 viewport with the same throttling. Each desktop median covers five fresh contexts and each mobile median covers three. Both versions served the two changed scripts through browser routes, with the baseline taken from Git revision 0e7a389. Localhost networking was unthrottled and reduced motion was enabled.

| Metric | Desktop before | Desktop after | Mobile before | Mobile after |
| --- | ---: | ---: | ---: | ---: |
| Nine synchronous searches | 42 ms | 10 ms | 41 ms | 10 ms |
| Search script time | 40.6 ms | 9.3 ms | 39.9 ms | 8.8 ms |
| Scroll script time | 11.5 ms | 4.2 ms | 10.6 ms | 4.0 ms |
| Scroll layout time | 84.7 ms | 84.8 ms | 88.7 ms | 91.4 ms |
| Scroll sample elapsed | 461 ms | 459 ms | 476 ms | 492 ms |
| DOM ready | 592 ms | 589 ms | 590 ms | 632 ms |

The scroll sample makes 12 jumps and waits two animation frames after each. Script and layout times come from Chromium performance counters. Layout remains the larger cost and the mobile sample took longer overall after the change. The document still has 4,870 elements. These local samples do not establish a startup or smoothness improvement on physical devices. The [native CPU baseline](../reports/soc-guide-before.json) and [result](../reports/soc-guide-after.json) also record unthrottled timings.

Run `npm run measure:soc-guide -- --runs 5 --cpu-rate 4 --route-worktree --output reports/soc-guide-local.json` to profile the current scripts. Use `--baseline-ref <revision>` instead of `--route-worktree` to profile the scripts from a local Git revision. Run `npm run test:soc-guide-browser` for search, scrolling, history, direct-file use and the fallback.

## Follow-up

The C/C++ quiz bank still accounts for about 544 KB. Any future representation change needs to preserve direct-file use, audit inputs, stable question IDs and ordering. The SOC guide still has a 369 KB HTML document. Further rendering work should focus on layout and preserve the five static pages' direct-file behavior and the server requirement for DSA and labs.

The SOC guide now loads its search and drills as a classic script so they also work directly from disk. The [static file check](../scripts/static-file-smoke.py) verifies the five pages and exercises the SOC search and a drill. Run `npm run test:static-files`. An ES module adapter exposes the same SOC functions to the Node test suite.
