# Study compendium roadmap

Keep only open work here. When a task passes its acceptance check, record the evidence in the linked guide or report and remove the task.

## Interaction and accessibility

### A1 · Keep keyboard navigation usable after a view changes

- [ ] In [Labs](assets/labs.js), selecting the C++ filter and navigating to `#panel-astar` leaves no visible tab in the Tab order. Reveal the target and synchronize the filter, selected panel and URL. Test history navigation and arrow keys.
- [ ] In [DSA](assets/dsa-studio.mjs), preserve focus after choosing an answer or topic. When correcting a mistake removes its card, move to the next question or the empty-state controls.
- [ ] In the [SOC guide](assets/soc-guide.js), move focus into the mobile drawer on open. Keep Tab inside while open, return focus on Escape and focus the destination on selection.

**Accept when** keyboard-only tests at 390 and 1280 pixels find one visible selected lab tab, retain a useful focus target and reach the next action without restarting at the header.

### A2 · Control motion and verify announcements

- [ ] Audit continuous effects in the [3D engine](assets/labs3d/engine3d.mjs), automatic playback, smooth jumps and live updates. Start with SOC packets and CPU activity. Honor reduced motion at startup and when preferences change. Keep manual stepping available.
- [ ] Test Play, Pause, Reset, switching panels and returning from a background tab. Check that hidden simulations stop advancing and playback leaves a readable current state without repeated announcements.
- [ ] Complete the [manual checklist](docs/accessibility.md) with a screen reader, real 200% and 400% browser zoom, a physical touch device and contrast checks for interaction states and graphics in both themes.

**Accept when** each simulation can be inspected at rest with and without WebGL. Record device, browser, assistive technology, observed behavior and retest results for each manual flow.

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
