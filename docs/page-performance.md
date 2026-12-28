# Page performance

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

## Follow-up

The C/C++ quiz bank is about 544 KB and supports direct-file use. Any future split needs a compatible file-based loading strategy and stable question IDs and ordering. The SOC guide has a 369 KB HTML document. Profile its rendering and search before splitting its content. Retain the five static pages' direct-file behavior and the server requirement for DSA and labs.

The SOC guide now loads its search and drills as a classic script so they also work directly from disk. The [static file check](../scripts/static-file-smoke.py) verifies the five pages and exercises the SOC search and a drill. Run `npm run test:static-files`. An ES module adapter exposes the same SOC functions to the Node test suite.
