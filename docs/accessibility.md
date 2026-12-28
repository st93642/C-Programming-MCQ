# Accessibility and interaction checks

## Automated checks

Install Playwright for Python and its Chromium browser, then run `npm run test:accessibility`. Set `CHROMIUM_EXECUTABLE` to use an existing Chromium executable. The script starts and stops its own local server.

The checks cover keyboard access to both quiz drawers and reset dialogs at 390 and 1280 pixels, focus wrapping and restoration, exam answer visibility in Chromium's accessibility tree, search during self-test, and lab controls when WebGL is unavailable. A failed lab module request is also checked for a visible status message. The main pages are checked for document overflow at 320 pixels in light and dark themes.

The accessibility tree provides evidence about Chromium's exposed semantics. It does not replace testing with a screen reader.

Run `npm run test:visual-accessibility` to check solid-color text contrast, small control dimensions, focus indicators on the theme toggle, and hover contrast on a representative primary button. Add `-- --output reports/visual-accessibility-local.json` to save the findings. The [recorded scan](../reports/visual-accessibility.json) covers the initial states of all seven pages in both themes at 320 and 1280 CSS pixels. Reflow is also checked at 640 pixels. A coarse-pointer emulation checks the home, lab and exam navigation links.

The scan uses the [WCAG 2.2 contrast thresholds](https://www.w3.org/TR/WCAG22/#contrast-minimum) for text and flags non-inline controls smaller than 24 by 24 CSS pixels. It skips native radio buttons, checkboxes and inline links. The [target size criterion](https://www.w3.org/TR/WCAG22/#target-size-minimum) also has spacing and other exceptions, so the dimension check is a project regression rule. The script skips backgrounds with images or gradients and cannot reliably assess overlapping layers, icons, graphics, every interaction state or all focus indicators. A test fixture checks that the scanner detects known low contrast and a small target.

The 320 and 640 pixel viewports exercise layouts corresponding to 400% and 200% zoom from a 1280 pixel viewport. They do not operate the browser's zoom setting. The [reflow guidance](https://www.w3.org/WAI/WCAG22/Understanding/reflow) explains the viewport approach. Real browser zoom and physical touch testing remain on the manual checklist.

Run `npm run test:lab-keyboard` to traverse all lab tabs and controls with the keyboard at 390 and 1280 pixels. The [recorded results](../reports/lab-keyboard.json) cover accessible control names, sequential focus, a status-changing action in each panel, and the WebGL fallback where applicable. Add `-- --output reports/lab-keyboard-local.json` to save a new report.

The pointer and expression trace labs retain their live status element and restore focus across redraws. The STL lab keeps its action buttons mounted while a container mode remains selected. These checks use Chromium's accessible role queries and keyboard events. They cannot establish how a screen reader announces updates during playback.

Run `npm run test:view-focus` to check view changes at 390 and 1280 pixels. The Chromium test covers the Labs filter, deep links, history and arrow keys, DSA topic and answer redraws, the empty mistakes view, and the SOC drawer's focus trap, Escape and destination focus. The existing lab keyboard and SOC navigation checks cover their broader flows.

Run `npm run test:motion` for playback and live-region checks. The [recorded run](../reports/motion-browser.json) used Chromium 159 on Windows 11 with SwiftShader WebGL and with WebGL disabled. It checks SOC packet and 3D effect controls, CPU playback and reset, hidden views, preference changes, pointer and expression traces, DSA animation and the systems pipeline. Visibility changes are simulated. The test checks DOM live-region settings and rendered frames, not spoken announcements.

The 3D effects control pauses continuous rendering while leaving camera and step controls usable. Reduced motion stops continuous effects and timed playback. Manual steps remain available. Playback status text stays readable while its live announcements are quiet; pausing restores the status region. SOC log entries are retained when a new event arrives so older entries are not announced again.

Run `npm run test:interaction-contrast` for representative selected and hovered controls, focus indicators, and the optimizer SVG's active edge, border and text. The [recorded ratios](../reports/interaction-contrast.json) cover both themes. The test does not measure rendered 3D pixels, disabled controls, every interaction state or overlapping graphics.

Run `npm run test:quick-search` to verify the Quick Search ARIA combobox (`role="combobox"`, `aria-controls`, `aria-activedescendant`, `tabindex="-1"` on options, Escape focus restoration), destination focus and dynamic sticky-header clearance (`--sticky-header-offset`) at 390 pixels, hidden filter clearing on DSA and SOC pages, and `file://` server-required cues. Coarse-pointer touch checks in `npm run test:visual-accessibility` also cover Home `.study-links a` targets. Under reduced motion, `assets/labs3d/engine3d.mjs` suppresses re-entrant `controls.update()` redraws and unchanged `resize()` redraws and exposes `data-render-state="idle"` so `npm run test:motion` checks both idle stability and deliberate step redraws without fixed startup delays.


## Manual checklist

Record the date, operating system, browser and version, viewport or zoom, theme, and assistive technology and version for each session.

1. Use Tab, Shift+Tab, Enter, Space, arrow keys and Escape to navigate both quizzes. Check visible focus, question navigation, filters, reset confirmation and focus return. Repeat with a narrow viewport.
2. With a screen reader, check exam self-test before and after reveal. Confirm that answers are absent before reveal and the explanation is announced after reveal. Check filter status announcements.
3. Visit each lab using only the keyboard. Check step controls, textual descriptions, concept checks and viewport keyboard instructions. Verify that controls remain useful with WebGL disabled.
4. Enable reduced motion. Check camera changes, scrolling, and any continuously running simulations. Record remaining distracting movement and whether its pause control is available.
5. Test light and dark themes at 200% and 400% browser zoom, and at a 320 CSS pixel viewport. Check reflow, horizontal scrolling, focus visibility and touch target spacing. Check text and control contrast with a contrast analyzer, including hover, focus and disabled states.
6. Repeat the main flows with a screen reader on the platforms supported by the project. Record failures and browser-specific behavior before declaring manual review complete.

### Manual verification record

The following flows remain open. Record the date, device, operating system, browser and version, assistive technology and version, theme, zoom, observed result and retest outcome for each session.

| Flow | Check |
|---|---|
| SOC packets and log | Start, pause, resume, emit one event and switch away. Confirm the current state is readable and only the new event is announced. |
| CPU and trace playback | Play, pause, reset and step through a trace. Confirm playback does not flood speech and a manual step announces useful state. |
| Reduced motion and background | Change the system preference while playing, switch browser tabs and return. Confirm playback stays paused and manual controls work with WebGL enabled and disabled. |
| Zoom and touch | Use actual 200% and 400% browser zoom, then a physical touch device. Check focus, reflow, target spacing and access to controls. |
| Contrast | Inspect both themes in focus, hover, selected and disabled states. Review SVG and 3D graphics against their backgrounds and record any indistinguishable states. |

## Review status

Chromium keyboard, accessibility-tree, reflow and heuristic visual checks are automated. Screen-reader sessions, full contrast measurement across states, physical touch-device testing and browser zoom review remain outstanding.
