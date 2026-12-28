// Keep step announcements quiet during timed playback and preserve manual
// controls when the learner requests reduced motion.
export function installLabPlaybackPolicy() {
  const playbackRegions = new Map();
  function restore(panel) {
    const state = playbackRegions.get(panel);
    if (!state) return;
    state.observer.disconnect();
    for (const [region, live] of state.regions) {
      if (live === null) region.removeAttribute('aria-live');
      else region.setAttribute('aria-live', live);
    }
    playbackRegions.delete(panel);
  }
  function quiet(panel, button) {
    restore(panel);
    const regions = Array.from(panel.querySelectorAll('.lab-status[role="status"], [id$="-status"][role="status"]'))
      .map(region => [region, region.getAttribute('aria-live')]);
    for (const [region] of regions) region.setAttribute('aria-live', 'off');
    const observer = new MutationObserver(() => {
      if (!/^pause/i.test(button.textContent.trim())) restore(panel);
    });
    observer.observe(button, { childList: true, characterData: true, subtree: true });
    playbackRegions.set(panel, { regions, observer });
    // Let the button's own click handler update its label first.
    window.setTimeout(() => { if (!/^pause/i.test(button.textContent.trim())) restore(panel); }, 0);
  }
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  function renderNotice(container, button, tagName) {
    let notice = container.querySelector('[data-motion-notice]');
    if (!notice) {
      notice = document.createElement(tagName);
      notice.dataset.motionNotice = '';
      notice.className = tagName === 'p' ? 'lab-lesson-summary' : '';
      notice.setAttribute('role', 'status');
      button.insertAdjacentElement('afterend', notice);
    }
    if (window.mcqMotion && typeof window.mcqMotion.populateNotice === 'function') {
      window.mcqMotion.populateNotice(notice, button);
    } else {
      notice.textContent = 'Automatic playback is off while reduced motion is enabled. Use the manual controls to inspect the state.';
    }
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('button[id$="-play"], button[data-action="play"], #soc3d-pause');
    const panel = button?.closest('.lab-panel');
    const isDsaAnimPlay = Boolean(button && /^anim-.*-play$/.test(button.id));
    if (!panel && !isDsaAnimPlay) return;
    const container = panel || button.parentElement;
    const pausing = /^pause/i.test(button.textContent.trim());
    if (!pausing && preference.matches) {
      event.preventDefault();
      event.stopImmediatePropagation();
      renderNotice(container, button, panel ? 'p' : 'div');
      return;
    }
    container?.querySelector('[data-motion-notice]')?.remove();
    if (panel && button.id !== 'soc3d-pause') {
      if (pausing) queueMicrotask(() => restore(panel));
      else quiet(panel, button);
    }
  }, true);
  preference.addEventListener('change', () => {
    if (!preference.matches) document.querySelectorAll('[data-motion-notice]').forEach(node => node.remove());
  });
  function restoreAll() {
    for (const panel of Array.from(playbackRegions.keys())) restore(panel);
    if (!preference.matches) document.querySelectorAll('[data-motion-notice]').forEach(node => node.remove());
  }
  return { restoreAll };
}
