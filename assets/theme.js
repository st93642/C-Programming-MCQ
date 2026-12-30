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
  var MOTION_STORAGE_KEY = 'mcq-motion';
  var MOTION_VALID = ['system', 'full', 'reduce'];
  var rawMatchMedia =
    typeof window.matchMedia === 'function'
      ? window.matchMedia.bind(window)
      : null;
  var mql = rawMatchMedia ? rawMatchMedia('(prefers-color-scheme: dark)') : null;
  var systemMotionMql = rawMatchMedia
    ? rawMatchMedia('(prefers-reduced-motion: reduce)')
    : null;
  var REDUCED_MOTION_QUERY_RE = /^\s*\(\s*prefers-reduced-motion\s*:\s*(reduce|no-preference)\s*\)\s*$/i;
  var motionProxyEntries = [];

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

  var MOTION_ICONS = {
    on:
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="9"></circle>' +
      '<polygon points="10 8 16 12 10 16 10 8" fill="currentColor" stroke="none"></polygon>' +
      '</svg>',
    reduce:
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="9"></circle>' +
      '<line x1="10" y1="8.5" x2="10" y2="15.5"></line>' +
      '<line x1="14" y1="8.5" x2="14" y2="15.5"></line>' +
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

  function readMotionPref() {
    try {
      var raw = window.localStorage.getItem(MOTION_STORAGE_KEY);
      if (MOTION_VALID.indexOf(raw) !== -1) {
        return raw;
      }
    } catch (e) {}
    return 'system';
  }

  function writeMotionPref(mode) {
    try {
      window.localStorage.setItem(MOTION_STORAGE_KEY, mode);
    } catch (e) {}
  }

  function isSystemReduced() {
    return Boolean(systemMotionMql && systemMotionMql.matches);
  }

  function isMotionReduced(mode) {
    var resolved = MOTION_VALID.indexOf(mode) !== -1 ? mode : readMotionPref();
    if (resolved === 'full') return false;
    if (resolved === 'reduce') return true;
    return isSystemReduced();
  }

  function nextMotionMode(mode) {
    var resolved = MOTION_VALID.indexOf(mode) !== -1 ? mode : 'system';
    if (isSystemReduced()) {
      if (resolved === 'system') return 'full';
      if (resolved === 'full') return 'reduce';
      return 'system';
    }
    if (resolved === 'system') return 'reduce';
    if (resolved === 'reduce') return 'full';
    return 'system';
  }

  function describeMotionToggle(mode) {
    var reduced = isMotionReduced(mode);
    var systemReduced = isSystemReduced();
    if (mode === 'full') {
      return {
        shortLabel: 'Motion: On',
        icon: MOTION_ICONS.on,
        title: 'Motion: On (automatic playback enabled)',
        ariaLabel: 'Motion: On (playback enabled). Click to switch to Reduced.'
      };
    }
    if (mode === 'reduce') {
      return {
        shortLabel: 'Motion: Off',
        icon: MOTION_ICONS.reduce,
        title: 'Motion: Reduced (automatic playback off)',
        ariaLabel: 'Motion: Reduced (playback off). Click to switch to Auto.'
      };
    }
    if (systemReduced) {
      return {
        shortLabel: 'Motion: Off',
        icon: MOTION_ICONS.reduce,
        title: 'Motion: Reduced by browser or OS (click to enable playback)',
        ariaLabel: 'Motion: Reduced by browser or OS. Click to enable automatic playback.'
      };
    }
    return {
      shortLabel: 'Motion: Auto',
      icon: MOTION_ICONS.on,
      title: 'Motion: Auto (follows system, playback on)',
      ariaLabel: 'Motion: Auto (playback on). Click to reduce motion.'
    };
  }

  function updateMotionToggles(mode) {
    var buttons = document.querySelectorAll('[data-motion-toggle]');
    var reduced = isMotionReduced(mode);
    var info = describeMotionToggle(mode);
    for (var i = 0; i < buttons.length; i++) {
      var btn = buttons[i];
      btn.innerHTML =
        info.icon +
        '<span class="motion-toggle-label">' + info.shortLabel + '</span>';
      btn.setAttribute('aria-label', info.ariaLabel);
      btn.setAttribute('title', info.title);
      btn.setAttribute('data-motion-state', mode);
      btn.setAttribute('data-reduced', reduced ? 'true' : 'false');
    }
  }

  function clearMotionNotices() {
    if (!document || typeof document.querySelectorAll !== 'function') return;
    var nodes = document.querySelectorAll('[data-motion-notice]');
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].parentNode) nodes[i].parentNode.removeChild(nodes[i]);
    }
  }

  function notifyMotionSubscribers(mode, reduced) {
    for (var i = 0; i < motionProxyEntries.length; i++) {
      var entry = motionProxyEntries[i];
      var matches = entry.wantReduce ? reduced : !reduced;
      var ev = {
        type: 'change',
        matches: matches,
        media: entry.media,
        target: entry.mql,
        currentTarget: entry.mql
      };
      if (typeof entry.mql.onchange === 'function') {
        try { entry.mql.onchange(ev); } catch (e) {}
      }
      var list = entry.listeners.slice();
      for (var j = 0; j < list.length; j++) {
        try { list[j].call(entry.mql, ev); } catch (e) {}
      }
    }
    if (typeof document !== 'undefined' && typeof document.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
      document.dispatchEvent(new CustomEvent('mcq:motion-change', {
        detail: { mode: mode, reduced: reduced, systemReduced: isSystemReduced() }
      }));
    }
  }

  var lastResolvedReduced = isMotionReduced(readMotionPref());

  function applyMotion(mode, forceNotify) {
    var resolved = MOTION_VALID.indexOf(mode) !== -1 ? mode : 'system';
    var reduced = isMotionReduced(resolved);
    var root = document.documentElement;
    if (root) {
      root.setAttribute('data-motion', resolved);
      root.setAttribute('data-reduced-motion', reduced ? 'true' : 'false');
    }
    updateMotionToggles(resolved);
    if (!reduced) {
      clearMotionNotices();
    }
    var changed = reduced !== lastResolvedReduced;
    lastResolvedReduced = reduced;
    if (changed || forceNotify) {
      notifyMotionSubscribers(resolved, reduced);
    }
  }

  function setMotion(mode) {
    var resolved = MOTION_VALID.indexOf(mode) !== -1 ? mode : 'system';
    writeMotionPref(resolved);
    applyMotion(resolved, true);
  }

  function cycleMotion() {
    setMotion(nextMotionMode(readMotionPref()));
  }

  function createMotionProxyMql(query, wantReduce) {
    var listeners = [];
    var proxy = {
      media: query,
      onchange: null,
      addEventListener: function (type, fn) {
        if (type !== 'change' || typeof fn !== 'function') return;
        if (listeners.indexOf(fn) === -1) listeners.push(fn);
      },
      removeEventListener: function (type, fn) {
        if (type !== 'change') return;
        var idx = listeners.indexOf(fn);
        if (idx !== -1) listeners.splice(idx, 1);
      },
      addListener: function (fn) {
        if (typeof fn !== 'function') return;
        if (listeners.indexOf(fn) === -1) listeners.push(fn);
      },
      removeListener: function (fn) {
        var idx = listeners.indexOf(fn);
        if (idx !== -1) listeners.splice(idx, 1);
      },
      dispatchEvent: function () {
        return true;
      }
    };
    Object.defineProperty(proxy, 'matches', {
      enumerable: true,
      get: function () {
        var reduced = isMotionReduced(readMotionPref());
        return wantReduce ? reduced : !reduced;
      }
    });
    motionProxyEntries.push({
      media: query,
      wantReduce: wantReduce,
      mql: proxy,
      listeners: listeners
    });
    return proxy;
  }

  if (rawMatchMedia) {
    window.matchMedia = function (query) {
      var match = typeof query === 'string' ? query.match(REDUCED_MOTION_QUERY_RE) : null;
      if (match) {
        return createMotionProxyMql(query, match[1].toLowerCase() === 'reduce');
      }
      return rawMatchMedia(query);
    };
  }

  function populateMotionNotice(noticeEl, triggerButton) {
    if (!noticeEl) return;
    var mode = readMotionPref();
    var msg = mode === 'reduce'
      ? 'Automatic playback is off while reduced motion is enabled in the Motion switch. Use step controls or '
      : 'Automatic playback is off while reduced motion is enabled by your browser or OS. Use step controls or ';
    noticeEl.textContent = '';
    if (noticeEl.classList) {
      noticeEl.classList.add('motion-notice-inline');
    }
    var copy = document.createElement('span');
    copy.textContent = msg;
    var enableBtn = document.createElement('button');
    enableBtn.type = 'button';
    enableBtn.className = 'btn btn-secondary motion-enable-btn';
    enableBtn.setAttribute('data-motion-enable', '');
    enableBtn.textContent = 'Enable playback';
    enableBtn.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      if (triggerButton && triggerButton.isConnected && !triggerButton.disabled && typeof triggerButton.focus === 'function') {
        try { triggerButton.focus({ preventScroll: true }); } catch (e) {}
      }
      setMotion('full');
      if (triggerButton && triggerButton.isConnected && !triggerButton.disabled &&
          !/^pause/i.test((triggerButton.textContent || '').trim())) {
        window.setTimeout(function () {
          if (triggerButton.isConnected && !triggerButton.disabled &&
              !/^pause/i.test((triggerButton.textContent || '').trim())) {
            triggerButton.click();
          }
        }, 0);
      }
    });
    noticeEl.appendChild(copy);
    noticeEl.appendChild(enableBtn);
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

  // Apply theme and motion preference before first paint
  applyTheme(readPref());
  applyMotion(readMotionPref(), false);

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

  // Follow OS reduced-motion changes when in "system" mode
  if (systemMotionMql) {
    var onSystemMotionChange = function () {
      var mode = readMotionPref();
      if (mode === 'system') {
        applyMotion('system', false);
      } else {
        updateMotionToggles(mode);
      }
    };
    if (typeof systemMotionMql.addEventListener === 'function') {
      systemMotionMql.addEventListener('change', onSystemMotionChange);
    } else if (typeof systemMotionMql.addListener === 'function') {
      systemMotionMql.addListener(onSystemMotionChange);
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
    return isMotionReduced(readMotionPref());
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

  function initMotionToggle() {
    var nav = document.getElementById('site-nav-menu');
    if (!nav || nav.querySelector('[data-motion-toggle]')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'motion-toggle-btn';
    btn.className = 'motion-toggle-btn';
    btn.setAttribute('data-motion-toggle', '');
    nav.appendChild(btn);
    updateMotionToggles(readMotionPref());
  }

  function ensureGlossaryLoaded() {
    if (window.compendiumGlossary) return;
    if (typeof document.createElement !== 'function' || !document.body) return;
    if (typeof document.querySelector === 'function' && document.querySelector('script[src$="assets/glossary.js"]')) return;
    var s = document.createElement('script');
    s.src = 'assets/glossary.js';
    s.defer = true;
    document.body.appendChild(s);
  }

  // Sync toggle buttons and dynamic header height once DOM is parsed
  function initButtons() {
    updateToggles(readPref());
    initMotionToggle();
    updateMotionToggles(readMotionPref());
    ensureGlossaryLoaded();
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
    } else if (target.closest('[data-motion-toggle]')) {
      cycleMotion();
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
  window.mcqMotion = {
    get: readMotionPref,
    set: setMotion,
    cycle: cycleMotion,
    isReduced: function () {
      return isMotionReduced(readMotionPref());
    },
    isSystemReduced: isSystemReduced,
    populateNotice: populateMotionNotice,
    clearNotices: clearMotionNotices
  };
  window.mcqGetHeaderHeight = syncHeaderHeight;
  window.mcqFocusDestination = focusDestination;
})();

(function () {
  'use strict';
  if (typeof MutationObserver !== 'function' || typeof ResizeObserver !== 'function' || !document.documentElement) return;

  var wrappers = '.table-container, .table-wrap, .pipeline-table-wrap, .allocator-table-wrap, .astar-compare-wrap';
  var codeSelector = 'pre, .code-block, .query-box, .soc-drill-log';
  var pending = false;
  var dirty = new WeakSet();
  var widths = new WeakMap();
  var observed = new WeakSet();
  var allDirty = true;

  function role(el, value) {
    if (!el.hasAttribute('role')) el.setAttribute('role', value);
  }

  function labelTable(table) {
    var headers = table.tHead && table.tHead.rows.length ? table.tHead.rows[0].cells : [];
    role(table, 'table');
    for (var bodyIndex = 0; bodyIndex < table.tBodies.length; bodyIndex++) {
      var body = table.tBodies[bodyIndex];
      role(body, 'rowgroup');
      Array.prototype.forEach.call(body.rows, function (row) {
        role(row, 'row');
        Array.prototype.forEach.call(row.cells, function (cell, index) {
          if (cell.hasAttribute('colspan') || cell.hasAttribute('rowspan')) return;
          role(cell, cell.tagName === 'TH' ? 'rowheader' : 'cell');
          var label = headers[index] ? headers[index].textContent.trim().replace(/\s+/g, ' ') : '';
          if (table.id === 'pipeline-table' && index > 0) label = 'Cycle ' + label;
          if (label && cell.getAttribute('data-fit-label') !== label) cell.setAttribute('data-fit-label', label);
        });
      });
    }
  }

  function fits(table, wrap) {
    var cs = getComputedStyle(wrap);
    var right = wrap.getBoundingClientRect().left + wrap.clientLeft + wrap.clientWidth - (parseFloat(cs.paddingRight) || 0);
    if (wrap.scrollWidth > wrap.clientWidth + 1) return false;
    if (table.getBoundingClientRect().right > right + 1) return false;
    var cells = table.querySelectorAll('th, td');
    for (var i = 0; i < cells.length; i++) {
      var cell = cells[i];
      if (cell.scrollWidth > cell.clientWidth + 1) return false;
    }
    return true;
  }

  function splitCode(target) {
    var fragment = document.createDocumentFragment();
    var lines = [];
    function newLine() {
      var line = document.createElement('span');
      line.className = 'code-wrap-line';
      lines.push(line);
      fragment.appendChild(line);
    }
    newLine();

    function copy(node, parent) {
      if (node.nodeType === 3) {
        var parts = node.nodeValue.split('\n');
        parts.forEach(function (part, index) {
          if (index > 0) newLine();
          if (part) parent().appendChild(document.createTextNode(part));
          if (index < parts.length - 1) parent().appendChild(document.createTextNode('\n'));
        });
        return;
      }
      if (node.nodeType !== 1) return;
      var current = null;
      var owner = -1;
      var childParent = function () {
        var base = parent();
        if (owner !== lines.length) {
          current = node.cloneNode(false);
          base.appendChild(current);
          owner = lines.length;
        }
        return current;
      };
      Array.prototype.forEach.call(node.childNodes, function (child) { copy(child, childParent); });
    }

    var before = target.textContent;
    Array.prototype.forEach.call(target.childNodes, function (child) {
      copy(child, function () { return lines[lines.length - 1]; });
    });
    if (fragment.textContent !== before) return;
    lines.forEach(function (line) {
      var lead = line.textContent.match(/^[ \t]*/)[0];
      var indent = 0;
      for (var i = 0; i < lead.length; i++) indent += lead.charAt(i) === '\t' ? 4 : 1;
      line.style.setProperty('--code-indent', String(indent));
    });
    target.replaceChildren(fragment);
  }

  function formatCode(root) {
    if (root.parentElement && root.parentElement.closest(codeSelector)) return;
    var target = root;
    while (target.children.length === 1 && target.firstElementChild.matches('code, pre')) {
      target = target.firstElementChild;
    }
    if (target.firstElementChild && target.firstElementChild.classList.contains('code-wrap-line')) return;
    if (!target.textContent || !/\n/.test(target.textContent)) return;
    var unsupported = Array.prototype.some.call(target.querySelectorAll('*'), function (el) {
      return !el.matches('span, code, strong, em, b, i, mark');
    });
    if (!unsupported) splitCode(target);
  }

  function isDeferred(el) {
    return typeof el.checkVisibility === 'function' &&
      el.closest('body') && document.querySelector('.content > .section') !== null &&
      el.closest('.section') !== null && !el.checkVisibility({ contentVisibilityAuto: true });
  }

  var visibility = typeof IntersectionObserver === 'function' ? new IntersectionObserver(function (entries) {
    var changed = false;
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        dirty.add(entry.target);
        changed = true;
      }
    });
    if (changed) schedule();
  }) : null;

  var resize = new ResizeObserver(function (entries) {
    var changed = false;
    entries.forEach(function (entry) {
      if (isDeferred(entry.target)) {
        dirty.add(entry.target);
        return;
      }
      var width = entry.target.clientWidth;
      if (widths.get(entry.target) !== width) changed = true;
    });
    if (changed) schedule();
  });

  function update() {
    pending = false;
    Array.prototype.forEach.call(document.querySelectorAll(codeSelector), formatCode);
    var list = Array.prototype.slice.call(document.querySelectorAll(wrappers));
    var checks = [];
    list.forEach(function (wrap) {
      if (!observed.has(wrap)) {
        observed.add(wrap);
        resize.observe(wrap);
        if (visibility) visibility.observe(wrap);
      }
      if (isDeferred(wrap)) {
        dirty.add(wrap);
        return;
      }
      var width = wrap.clientWidth;
      var changed = allDirty || dirty.has(wrap) || widths.get(wrap) !== width;
      widths.set(wrap, width);
      if (!width) {
        dirty.add(wrap);
        return;
      }
      if (!changed) return;
      Array.prototype.forEach.call(wrap.children, function (table) {
        if (table.tagName !== 'TABLE') return;
        if (table.matches('.lab-stack-table, .dsa-table')) return;
        if (!table.tHead || table.tHead.rows.length !== 1) return;
        checks.push({ table: table, wrap: wrap });
      });
      dirty.delete(wrap);
    });
    allDirty = false;
    checks.forEach(function (item) {
      labelTable(item.table);
      item.table.classList.remove('fit-table');
      item.wrap.scrollLeft = 0;
    });
    var stack = checks.map(function (item) { return !fits(item.table, item.wrap); });
    checks.forEach(function (item, index) {
      item.table.classList.toggle('fit-table', stack[index]);
      if (!observedTables.has(item.table)) {
        observedTables.add(item.table);
        tableResize.observe(item.table);
      }
    });
  }

  var observedTables = new WeakSet();
  var tableResize = new ResizeObserver(function (entries) {
    entries.forEach(function (entry) {
      var table = entry.target;
      var wrap = table.parentElement;
      if (!wrap || isDeferred(wrap) || !wrap.clientWidth || table.classList.contains('fit-table')) return;
      if (!fits(table, wrap)) table.classList.add('fit-table');
    });
  });


  function schedule() {
    if (pending) return;
    pending = true;
    window.requestAnimationFrame(update);
  }

  function mark(node) {
    if (!node) return;
    var el = node.nodeType === 1 ? node : node.parentElement;
    if (!el || !el.closest) return;
    var wrap = el.closest(wrappers);
    if (wrap) dirty.add(wrap);
  }

  function init() {
    var observer = new MutationObserver(function (records) {
      var relevant = false;
      records.forEach(function (record) {
        var target = record.target.nodeType === 1 ? record.target : record.target.parentElement;
        if (target && target.closest && target.closest('.code-wrap-line')) return;
        if (record.type === 'childList' && record.addedNodes.length &&
            Array.prototype.every.call(record.addedNodes, function (n) {
              return n.nodeType === 1 && n.classList.contains('code-wrap-line');
            })) return;
        if (record.type === 'attributes') {
          var hidden = record.target;
          Array.prototype.forEach.call(hidden.querySelectorAll ? hidden.querySelectorAll(wrappers) : [], function (w) {
            dirty.add(w);
            relevant = true;
          });
          return;
        }
        mark(record.target);
        if (target && target.closest && target.closest(wrappers)) relevant = true;
        if (target && target.closest && target.closest(codeSelector)) relevant = true;
        Array.prototype.forEach.call(record.addedNodes, function (n) {
          if (n.nodeType !== 1) return;
          if (n.matches(wrappers + ',' + codeSelector) || n.querySelector(wrappers + ',' + codeSelector)) relevant = true;
          Array.prototype.forEach.call(n.querySelectorAll(wrappers), function (w) { dirty.add(w); });
          if (n.matches(wrappers)) dirty.add(n);
        });
      });
      if (relevant) schedule();
    });
    update();
    observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'open'] });
    window.addEventListener('resize', function () {
      allDirty = true;
      schedule();
    }, { passive: true });
    document.addEventListener('contentvisibilityautostatechange', function (event) {
      var section = event.target;
      if (!section || !section.querySelectorAll) return;
      Array.prototype.forEach.call(section.querySelectorAll(wrappers), function (wrap) { dirty.add(wrap); });
      schedule();
    }, true);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () {
      allDirty = true;
      schedule();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else if (document.body) init();
})();
