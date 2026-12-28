# Study compendium roadmap

Keep only open work here. When a task passes its acceptance check, record the evidence in the linked guide or report and remove the task.

## Interaction and accessibility

### A2 · Finish manual accessibility verification

- [ ] Complete the [manual checklist](docs/accessibility.md) with a screen reader, real 200% and 400% browser zoom, and a physical touch device.
- [ ] Check contrast for interaction states and graphics in both themes, including 3D views, focus, hover and disabled states. Review announcements during playback, pause and manual stepping.

**Accept when** each simulation can be inspected at rest with and without WebGL. Record device, browser, assistive technology, observed behavior and retest results for each manual flow. Automated motion and representative contrast results are linked in the accessibility guide.

## Expansion and release quality

### E1 · Add guided visual practice where tracks are missing

- [ ] Collect learner feedback on A*, allocator and optimization exercises. Use the [lab inventory](docs/interactive-lab-inventory.md) to plan dedicated Bits and Expression Trace tracks after L1 and L2.
- [ ] Start with a prediction exercise that animates carry propagation through eight bits. Then show which operands short-circuit evaluation skips. Synchronize highlights, values and a text trace with one deterministic step sequence.
- [ ] Add step, replay, speed, pause and reset controls, a reduced-motion path, and links to matching quiz items. Check edge cases and keyboard completion before publishing each track.

**Accept when** learners can predict, replay and explain each result without relying on motion or color. Tests compare every frame with the model and verify track-specific progress.

### E2 · Verify portability and device performance

- [ ] Run a clean install and `npm run test:acceptance` on another operating system. Exercise the five direct-file pages and both server-backed pages. Record versions and isolate platform-specific failures.
- [ ] Repeat the [performance measurements](docs/page-performance.md) on a physical phone and a desktop with WebGL enabled. Measure first 3D opening, playback, idle rendering and SOC scrolling separately. Compare the same interactions before and after any optimization.

**Accept when** the clean run is reproducible and the device report identifies measurable regressions, conditions and tradeoffs. Keep compiler runs and manual accessibility results separate from automated acceptance.
