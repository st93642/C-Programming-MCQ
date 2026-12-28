# Study compendium roadmap

Review baseline is commit `81ba1d6`. Work through the first batch before changing page layouts. Remove each item once its acceptance checks pass and record the result in the relevant project guide.

## What the review found

The site has a consistent visual language across seven pages, extensive practice content, and useful links between lessons, quizzes, and labs. The shared header and new search make it easier to reach a known topic. The quizzes preserve progress, the labs expose step controls and fallback views, and the published audit reports give maintainers a way to check content edits. Validation, question provenance, the compiler report fingerprint checks, and the Node suite passed.

The desktop pages use their width well. On narrow screens, the same density pushes the next meaningful action down. At 390 by 844, the home page shows progress and the first featured card before its launch link. Both quizzes fit their text, but the Systems page places its first Check Answer action below the first screen. The shared nav clips later destinations into a horizontal strip. On pages with a sidebar, search and theme controls wrap into another header row. The Labs page shows categories, a long catalog description, and a horizontal switcher before the active simulation.

The review used Chromium 159 on Windows over localhost, with visual inspection at 320, 390, and 1440 CSS pixels and a separate solid-color text and target-size scan at 320 and 1280 in both themes. The sampled initial layouts had no document-level horizontal overflow. Search was also exercised from a direct-file Home page. Batch 1 (Quick Search destination routing, combobox semantics, filter reveal, header-offset focus, target sizing, workflow locators, reduced-motion idle stability, and unified test inventory) is complete and recorded in [docs/step10-acceptance.md](docs/step10-acceptance.md) and [docs/accessibility.md](docs/accessibility.md). Batch 2 (Home primary next action, single-row 320px mobile Pages menu, collapsible intro scope disclosures, collapsible Labs catalog picker with accurate filtered counts, direct lab heading scroll, and grouped visual/playback layout for A*, Allocator, and Optimizer) is complete and recorded in [docs/interactive-lab-inventory.md](docs/interactive-lab-inventory.md) and [docs/step10-acceptance.md](docs/step10-acceptance.md). Batch 3 (aligned quiz controls and labels, explicit filtered vs full-bank Submit Quiz scope, bounded 10-question topic/review/path sessions persisted separately from full-bank progress, topic-to-study-link results, and Retry Missed Questions) is complete and recorded in [docs/quiz-progress.md](docs/quiz-progress.md) and [docs/step10-acceptance.md](docs/step10-acceptance.md).

## Open items

All planned batches from the `81ba1d6` review baseline are complete and verified.

