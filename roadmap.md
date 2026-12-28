# Study compendium roadmap

Keep only open work here. When a task passes its acceptance check, record the evidence in the linked guide or report and remove the task.

## Interaction and accessibility

### A2 · Finish manual accessibility verification

- [ ] Complete the [manual checklist](docs/accessibility.md) with a screen reader, real 200% and 400% browser zoom, and a physical touch device.
- [ ] Check contrast for interaction states and graphics in both themes, including 3D views, focus, hover and disabled states. Review announcements during playback, pause and manual stepping.

**Accept when** each simulation can be inspected at rest with and without WebGL. Record device, browser, assistive technology, observed behavior and retest results for each manual flow. Automated motion and representative contrast results are linked in the accessibility guide.

## Expansion and release quality

### E1 · Collect learner feedback on visual labs

- [ ] Collect learner feedback on A*, allocator and optimization exercises. Record the tasks attempted, points of confusion and any changes that follow.

**Accept when** feedback from actual learners is recorded and reviewed. The guided Bits and Expression Trace exercises and their automated evidence are in the [lab inventory](docs/interactive-lab-inventory.md).

### E2 · Verify physical-device performance

- [ ] Repeat the [performance measurements](docs/page-performance.md) on a physical phone and a desktop with WebGL enabled. Measure first 3D opening, playback, idle rendering and SOC scrolling separately. Compare the same interactions before and after any optimization.

**Accept when** the device report identifies measurable regressions, conditions and tradeoffs. The clean Ubuntu WSL install and full acceptance run are recorded in the [portability report](reports/portability-ubuntu-acceptance.json). Keep compiler runs and manual accessibility results separate from automated acceptance.
