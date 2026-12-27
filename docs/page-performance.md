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

## Follow-up

The standalone labs page still loads about 3.25 MB of resources on entry. Its default 3D lab uses Three.js, but direct links to 2D labs could avoid that dependency. Measure those entry points and preserve tab navigation before changing the standalone loader.

The C/C++ quiz bank is about 544 KB and supports direct-file use. Any future split needs a compatible file-based loading strategy and stable question IDs and ordering. The SOC guide has a 369 KB HTML document. Profile its rendering and search before splitting its content. Retain the five static pages' direct-file behavior and the server requirement for DSA and labs.

The SOC guide now loads its search and drills as a classic script so they also work directly from disk. The [static file check](../scripts/static-file-smoke.py) verifies the five pages and exercises the SOC search and a drill. Run `npm run test:static-files`. An ES module adapter exposes the same SOC functions to the Node test suite.
