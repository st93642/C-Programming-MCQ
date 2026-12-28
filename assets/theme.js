/* C & C++ Study Compendium - Theme controller (classic script, no modules).
   Load in <head> so the saved theme is applied before first paint.
   localStorage key: "mcq-theme" with values "system" | "light" | "dark". */
(function () {
  'use strict';

  // Guided paths carry their origin through links to the existing study pages.
  var studyPath = new URLSearchParams(window.location.search).get('study');
  if (['beginner', 'intermediate', 'exam'].includes(studyPath)) {
    document.addEventListener('DOMContentLoaded', function () {
      var main = document.querySelector('main');
      if (!main) return;
      var link = document.createElement('a');
      link.className = 'study-return-link';
      link.href = 'index.html?path=' + encodeURIComponent(studyPath) + '#study-paths';
      link.textContent = 'Return to study path';
      main.insertBefore(link, main.firstChild);
    });
  }

  var STORAGE_KEY = 'mcq-theme';
  var VALID = ['system', 'light', 'dark'];
  var mql =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)')
      : null;

  var ICONS = {
    system:
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>' +
      '<line x1="8" y1="21" x2="16" y2="21"></line>' +
      '<line x1="12" y1="17" x2="12" y2="21"></line>' +
      '</svg>',
    light:
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="4"></circle>' +
      '<line x1="12" y1="2" x2="12" y2="4"></line>' +
      '<line x1="12" y1="20" x2="12" y2="22"></line>' +
      '<line x1="4.93" y1="4.93" x2="6.34" y2="6.34"></line>' +
      '<line x1="17.66" y1="17.66" x2="19.07" y2="19.07"></line>' +
      '<line x1="2" y1="12" x2="4" y2="12"></line>' +
      '<line x1="20" y1="12" x2="22" y2="12"></line>' +
      '<line x1="4.93" y1="19.07" x2="6.34" y2="17.66"></line>' +
      '<line x1="17.66" y1="6.34" x2="19.07" y2="4.93"></line>' +
      '</svg>',
    dark:
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>' +
      '</svg>'
  };

  var LABELS = {
    system: 'System',
    light: 'Light',
    dark: 'Dark'
  };

  function readPref() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (VALID.indexOf(raw) !== -1) {
        return raw;
      }
    } catch (e) {}
    return 'system';
  }

  function writePref(mode) {
    try {
      window.localStorage.setItem(STORAGE_KEY, mode);
    } catch (e) {}
  }

  function nextMode(mode) {
    var idx = VALID.indexOf(mode);
    return VALID[(idx + 1) % VALID.length];
  }

  function isDarkResolved(mode) {
    if (mode === 'dark') return true;
    if (mode === 'light') return false;
    return Boolean(mql && mql.matches);
  }

  function updateToggles(mode) {
    var buttons = document.querySelectorAll('[data-theme-toggle]');
    var next = nextMode(mode);
    var label = 'Theme: ' + LABELS[mode] + ' (switch to ' + LABELS[next] + ')';
    for (var i = 0; i < buttons.length; i++) {
      var btn = buttons[i];
      btn.innerHTML = ICONS[mode];
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', 'Theme: ' + LABELS[mode]);
      btn.setAttribute('data-theme-state', mode);
    }
  }

  function applyTheme(mode) {
    var resolved = VALID.indexOf(mode) !== -1 ? mode : 'system';
    var root = document.documentElement;
    if (isDarkResolved(resolved)) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.setAttribute('data-theme', resolved);
    updateToggles(resolved);
  }

  function setTheme(mode) {
    var resolved = VALID.indexOf(mode) !== -1 ? mode : 'system';
    writePref(resolved);
    applyTheme(resolved);
  }

  function cycleTheme() {
    setTheme(nextMode(readPref()));
  }

  // Apply before paint
  applyTheme(readPref());

  // Follow OS theme changes when in "system" mode
  if (mql) {
    var onSystemChange = function () {
      if (readPref() === 'system') {
        applyTheme('system');
      }
    };
    if (typeof mql.addEventListener === 'function') {
      mql.addEventListener('change', onSystemChange);
    } else if (typeof mql.addListener === 'function') {
      mql.addListener(onSystemChange);
    }
  }

  var lastMeasuredHeaderHeight = 0;

  function getHeaderHeight() {
    var header = document.querySelector('.site-header');
    if (!header) return 0;
    var rect = header.getBoundingClientRect();
    return Math.ceil(rect.height || 0);
  }

  function syncHeaderHeight() {
    var h = getHeaderHeight();
    if (h > 0 && h !== lastMeasuredHeaderHeight) {
      lastMeasuredHeaderHeight = h;
      document.documentElement.style.setProperty('--sticky-header-offset', h + 'px');
    }
    return h;
  }

  function prefersReducedMotion() {
    return typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function pickFocusTarget(target, opts) {
    if (!target) return null;
    if (opts && opts.focusSelf) return target;
    if (target.tagName === 'DETAILS') {
      var summary = target.querySelector(':scope > summary');
      if (summary) return summary;
    }
    if (target.classList && target.classList.contains('dsa-view')) {
      var activeSubTab = target.querySelector('[role="tab"][aria-selected="true"]');
      if (activeSubTab && !activeSubTab.closest('[hidden]')) return activeSubTab;
      var directHeading = target.querySelector(':scope > h2, :scope > .card-header h2, :scope > header h2');
      if (directHeading && !directHeading.closest('[hidden]')) return directHeading;
      return target;
    }
    if (/^H[1-6]$/.test(target.tagName)) return target;
    var heading = target.querySelector('h1, h2, h3, summary');
    if (heading && !heading.closest('[hidden]')) return heading;
    return target;
  }

  function scrollBelowHeader(target, instant) {
    if (!target || typeof target.getBoundingClientRect !== 'function') return;
    var headerH = syncHeaderHeight();
    var gap = 14;
    var rect = target.getBoundingClientRect();
    var desiredTop = Math.max(0, Math.round(window.scrollY + rect.top - headerH - gap));
    var behavior = (instant || prefersReducedMotion()) ? 'auto' : 'smooth';
    try {
      window.scrollTo({ top: desiredTop, behavior: behavior });
    } catch (e) {
      window.scrollTo(0, desiredTop);
    }
    window.requestAnimationFrame(function () {
      var header = document.querySelector('.site-header');
      var headerBottom = header ? Math.ceil(header.getBoundingClientRect().bottom) : headerH;
      var updatedRect = target.getBoundingClientRect();
      if (updatedRect.top < headerBottom + 8) {
        window.scrollBy(0, Math.floor(updatedRect.top - headerBottom - gap));
      }
    });
  }

  function focusDestination(target, opts) {
    opts = opts || {};
    if (!target) return false;
    var focusEl = pickFocusTarget(target, opts);
    if (!focusEl) return false;
    if (focusEl.tagName !== 'SUMMARY' && focusEl.tagName !== 'A' &&
        focusEl.tagName !== 'BUTTON' && focusEl.tagName !== 'INPUT' &&
        focusEl.tagName !== 'SELECT' && focusEl.tagName !== 'TEXTAREA' &&
        !focusEl.hasAttribute('tabindex')) {
      focusEl.setAttribute('tabindex', '-1');
    }
    if (opts.scroll !== false) {
      scrollBelowHeader(target, opts.instant !== false);
    }
    try {
      focusEl.focus({ preventScroll: true });
    } catch (e) {
      try { focusEl.focus(); } catch (err) {}
    }
    return true;
  }

  function handleDetailsHash(instant) {
    var raw = (window.location.hash || '').replace(/^#/, '');
    if (!raw) return;
    var el = document.getElementById(raw);
    if (!el) return;
    var isDetails = el.tagName === 'DETAILS';
    var isStudyAnchor = raw === 'study-modules' || raw === 'systems-modules';
    if (!isDetails && !isStudyAnchor) return;
    if (isDetails) el.open = true;
    window.setTimeout(function () {
      if (window.location.hash === '#' + raw) focusDestination(el, { instant: instant });
    }, 0);
  }

  function initMobileSiteNav() {
    var header = document.querySelector('.site-header');
    var nav = header && header.querySelector('.site-nav');
    var actions = header && header.querySelector('.header-actions');
    if (!header || !nav || !actions || document.getElementById('site-nav-toggle')) return;

    if (!nav.id) nav.id = 'site-nav-menu';

    var currentLink = nav.querySelector('a[aria-current="page"]');
    var currentLabel = currentLink ? currentLink.textContent.trim() : 'Home';

    var mobileMeta = document.createElement('div');
    mobileMeta.className = 'site-nav-mobile-meta';
    mobileMeta.textContent = 'Site pages · Current: ' + currentLabel;
    nav.insertBefore(mobileMeta, nav.firstChild);

    var toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.id = 'site-nav-toggle';
    toggle.className = 'site-nav-toggle';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', nav.id);
    toggle.setAttribute('aria-label', 'Site pages menu (current: ' + currentLabel + ')');
    toggle.innerHTML =
      '<span>Pages</span>' +
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<polyline points="6 9 12 15 18 9"></polyline>' +
      '</svg>';

    actions.insertBefore(toggle, actions.firstChild);

    function setOpen(open, restoreFocus) {
      nav.classList.toggle('is-mobile-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (!open && restoreFocus) {
        try { toggle.focus(); } catch (e) {}
      }
      window.requestAnimationFrame(syncHeaderHeight);
    }

    toggle.addEventListener('click', function () {
      setOpen(!nav.classList.contains('is-mobile-open'), false);
    });

    document.addEventListener('click', function (ev) {
      if (!nav.classList.contains('is-mobile-open')) return;
      if (nav.contains(ev.target) || toggle.contains(ev.target)) return;
      setOpen(false, false);
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && nav.classList.contains('is-mobile-open')) {
        ev.preventDefault();
        setOpen(false, true);
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 1120 && nav.classList.contains('is-mobile-open')) {
        setOpen(false, false);
      }
    }, { passive: true });
  }

  // Sync toggle buttons and dynamic header height once DOM is parsed
  function initButtons() {
    updateToggles(readPref());
    initMobileSiteNav();
    syncHeaderHeight();
    var header = document.querySelector('.site-header');
    if (header && typeof ResizeObserver === 'function') {
      var ro = new ResizeObserver(function () {
        syncHeaderHeight();
      });
      ro.observe(header);
    }
    window.addEventListener('resize', syncHeaderHeight, { passive: true });
    if (window.location.hash) {
      handleDetailsHash(true);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initButtons);
  } else {
    initButtons();
  }

  window.addEventListener('hashchange', function () {
    handleDetailsHash(true);
  });
  window.addEventListener('load', function () {
    // Initial fragment scrolling can reset focus after DOMContentLoaded.
    // Leave focus alone if the learner has already moved into a control.
    if (document.activeElement === document.body || document.activeElement === document.documentElement) {
      handleDetailsHash(true);
    }
  });

  // Event delegation handles existing and dynamically inserted toggles
  document.addEventListener('click', function (event) {
    var target = event.target;
    if (!target || typeof target.closest !== 'function') return;
    if (target.closest('[data-theme-toggle]')) {
      cycleTheme();
    }
  });

  // Expose minimal API for page scripts
  window.mcqTheme = {
    get: readPref,
    set: setTheme,
    cycle: cycleTheme,
    apply: function () {
      applyTheme(readPref());
    }
  };
  window.mcqGetHeaderHeight = syncHeaderHeight;
  window.mcqFocusDestination = focusDestination;
})();
