# Accessibility and interaction checks

## Automated checks

Install Playwright for Python and its Chromium browser, then run `npm run test:accessibility`. Set `CHROMIUM_EXECUTABLE` to use an existing Chromium executable. The script starts and stops its own local server.

The checks cover keyboard access to both quiz drawers and reset dialogs at 390 and 1280 pixels, focus wrapping and restoration, exam answer visibility in Chromium's accessibility tree, search during self-test, and lab controls when WebGL is unavailable. A failed lab module request is also checked for a visible status message. The main pages are checked for document overflow at 320 pixels in light and dark themes.

The accessibility tree provides evidence about Chromium's exposed semantics. It does not replace testing with a screen reader.

## Manual checklist

Record the date, operating system, browser and version, viewport or zoom, theme, and assistive technology and version for each session.

1. Use Tab, Shift+Tab, Enter, Space, arrow keys and Escape to navigate both quizzes. Check visible focus, question navigation, filters, reset confirmation and focus return. Repeat with a narrow viewport.
2. With a screen reader, check exam self-test before and after reveal. Confirm that answers are absent before reveal and the explanation is announced after reveal. Check filter status announcements.
3. Visit each lab using only the keyboard. Check step controls, textual descriptions, concept checks and viewport keyboard instructions. Verify that controls remain useful with WebGL disabled.
4. Enable reduced motion. Check camera changes, scrolling, and any continuously running simulations. Record remaining distracting movement and whether its pause control is available.
5. Test light and dark themes at 200% and 400% browser zoom, and at a 320 CSS pixel viewport. Check reflow, horizontal scrolling, focus visibility and touch target spacing. Check text and control contrast with a contrast analyzer, including hover, focus and disabled states.
6. Repeat the main flows with a screen reader on the platforms supported by the project. Record failures and browser-specific behavior before declaring manual review complete.

## Review status

Chromium keyboard and accessibility-tree regression checks are automated. Screen-reader sessions, full contrast measurement, touch-device testing and browser zoom review remain outstanding.
