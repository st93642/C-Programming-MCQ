/* ==========================================================================
   Interactive Labs - Core Utilities & Accessible Tab Router
   Classic script (no modules, works over file:// and HTTP).
   ========================================================================== */
(function () {
  'use strict';

  var LAB_IDS = ['pointers', 'bits', 'gates', 'trace'];
  var activeLab = 'pointers';
  var mounted = {};
  var modules = {};
  var booted = false;

  function esc(value) {
    return String(value === null || value === undefined ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* Lightweight C/C++ tokenizer for clean, high-contrast, XSS-safe syntax tinting. */
  var KEYWORDS = {
    'if': 1, 'else': 1, 'for': 1, 'while': 1, 'do': 1, 'return': 1,
    'break': 1, 'continue': 1, 'switch': 1, 'case': 1, 'default': 1,
    'const': 1, 'new': 1, 'delete': 1, 'sizeof': 1, 'nullptr': 1, 'NULL': 1,
    'true': 1, 'false': 1
  };
  var TYPES = {
    'int': 1, 'void': 1, 'char': 1, 'bool': 1, 'double': 1, 'float': 1,
    'uint8_t': 1, 'int8_t': 1, 'size_t': 1, 'std': 1, 'vector': 1,
    'list': 1, 'deque': 1, 'map': 1, 'unordered_map': 1, 'auto': 1
  };
  var FUNCTIONS = {
    'malloc': 1, 'free': 1, 'printf': 1, 'swapVal': 1, 'swapPtr': 1,
    'expensive': 1, 'find': 1, 'insert': 1, 'push_front': 1, 'main': 1
  };

  var TOKEN_RE = /(\/\/.*$|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|#\s*\w+|\b0[xX][0-9a-fA-F]+\b|\b0[bB][01_]+\b|\b\d+\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;

  function highlightCpp(line) {
    var out = '';
    var last = 0;
    TOKEN_RE.lastIndex = 0;
    var m;
    while ((m = TOKEN_RE.exec(line)) !== null) {
      if (m.index > last) {
        out += esc(line.slice(last, m.index));
      }
      var tok = m[0];
      var cls = '';
      if (tok.indexOf('//') === 0 || tok.indexOf('/*') === 0) {
        cls = 'tok-cmt';
      } else if (tok.charAt(0) === '"' || tok.charAt(0) === "'") {
        cls = 'tok-str';
      } else if (tok.charAt(0) === '#') {
        cls = 'tok-pp';
      } else if (/^\d/.test(tok)) {
        cls = 'tok-num';
      } else if (KEYWORDS[tok]) {
        cls = 'tok-kw';
      } else if (TYPES[tok]) {
        cls = 'tok-type';
      } else if (FUNCTIONS[tok]) {
        cls = 'tok-fn';
      }
      out += cls ? '<span class="' + cls + '">' + esc(tok) + '</span>' : esc(tok);
      last = TOKEN_RE.lastIndex;
    }
    if (last < line.length) {
      out += esc(line.slice(last));
    }
    return out;
  }

  function renderCodeListing(lines, activeLine, ubLine) {
    var html = '<div class="code-trace" role="region" aria-label="Code listing" tabindex="0">';
    for (var i = 0; i < lines.length; i++) {
      var lineNo = i + 1;
      var cls = 'code-line';
      if (lineNo === activeLine) {
        cls += ubLine ? ' is-ub' : ' is-active';
      }
      var marker = lineNo === activeLine ? ' aria-current="step"' : '';
      html +=
        '<div class="' + cls + '"' + marker + '>' +
        '<span class="code-ln" aria-hidden="true">' + lineNo + '</span>' +
        '<span class="code-txt">' + highlightCpp(lines[i]) + '</span>' +
        '</div>';
    }
    html += '</div>';
    return html;
  }

  function isDark() {
    return document.documentElement.classList.contains('dark');
  }

  /* Returns current signal/canvas palette mapped directly to CSS tokens. */
  function svgPalette() {
    if (isDark()) {
      return {
        canvasBg: '#0b1220',
        canvasGrid: '#1e293b',
        cardBg: '#0f172a',
        cardBorder: '#334155',
        ink: '#f1f5f9',
        muted: '#94a3b8',
        stackBg: '#172554',
        stackBorder: '#60a5fa',
        stackText: '#dbeafe',
        heapBg: '#2e1065',
        heapBorder: '#a78bfa',
        heapText: '#ede9fe',
        freedBg: '#450a0a',
        freedBorder: '#f87171',
        freedText: '#fecaca',
        changedBg: '#1e3a8a',
        changedBorder: '#93c5fd',
        arrowMain: '#60a5fa',
        arrowAlt: '#a78bfa',
        arrowUb: '#f87171',
        arrowOk: '#34d399',
        wireOff: '#64748b',
        wireOn: '#10b981',
        gateFill: '#1e293b',
        gateFillOn: '#064e3b',
        gateStroke: '#94a3b8',
        gateStrokeOn: '#34d399',
        gateTextOn: '#ecfdf5',
        badgeOffBg: '#0f172a',
        badgeOffStroke: '#475569',
        badgeOffInk: '#cbd5e1',
        badgeOnBg: '#065f46',
        badgeOnStroke: '#34d399',
        badgeOnInk: '#ecfdf5',
        pinOffBg: '#1e293b',
        pinOffStroke: '#64748b',
        pinOnBg: '#2563eb',
        pinOnStroke: '#93c5fd',
        nodeRedBg: '#7f1d1d',
        nodeRedStroke: '#fca5a5',
        nodeBlackBg: '#0f172a',
        nodeBlackStroke: '#94a3b8',
        warnBg: '#451a03',
        warnStroke: '#fbbf24',
        warnInk: '#fde68a'
      };
    }
    return {
      canvasBg: '#f8fafc',
      canvasGrid: '#e2e8f0',
      cardBg: '#ffffff',
      cardBorder: '#cbd5e1',
      ink: '#0f172a',
      muted: '#475569',
      stackBg: '#eff6ff',
      stackBorder: '#3b82f6',
      stackText: '#1e3a8a',
      heapBg: '#f5f3ff',
      heapBorder: '#8b5cf6',
      heapText: '#4c1d95',
      freedBg: '#fef2f2',
      freedBorder: '#dc2626',
      freedText: '#991b1b',
      changedBg: '#dbeafe',
      changedBorder: '#1d4ed8',
      arrowMain: '#1d4ed8',
      arrowAlt: '#6d28d9',
      arrowUb: '#dc2626',
      arrowOk: '#047857',
      wireOff: '#64748b',
      wireOn: '#059669',
      gateFill: '#ffffff',
      gateFillOn: '#ecfdf5',
      gateStroke: '#334155',
      gateStrokeOn: '#047857',
      gateTextOn: '#065f46',
      badgeOffBg: '#ffffff',
      badgeOffStroke: '#94a3b8',
      badgeOffInk: '#334155',
      badgeOnBg: '#047857',
      badgeOnStroke: '#065f46',
      badgeOnInk: '#ffffff',
      pinOffBg: '#ffffff',
      pinOffStroke: '#475569',
      pinOnBg: '#1d4ed8',
      pinOnStroke: '#1e40af',
      nodeRedBg: '#fee2e2',
      nodeRedStroke: '#b91c1c',
      nodeBlackBg: '#1e293b',
      nodeBlackStroke: '#0f172a',
      warnBg: '#fffbeb',
      warnStroke: '#b45309',
      warnInk: '#78350f'
    };
  }

  function svgGridDefs(id, pal) {
    return (
      '<defs>' +
      '<pattern id="' + esc(id) + '" width="24" height="24" patternUnits="userSpaceOnUse">' +
      '<path d="M 24 0 L 0 0 0 24" fill="none" stroke="' + pal.canvasGrid + '" stroke-width="0.75" opacity="0.65"></path>' +
      '</pattern>' +
      '</defs>'
    );
  }

  function register(id, initFn) {
    modules[id] = initFn;
    if (booted) {
      mountIfNeeded(id);
    }
  }

  function mountIfNeeded(id) {
    if (mounted[id]) return;
    var panel = document.getElementById('panel-' + id);
    if (!panel || typeof modules[id] !== 'function') return;
    mounted[id] = true;
    modules[id](panel);
  }

  function parseHash() {
    var raw = (window.location.hash || '').replace(/^#/, '').toLowerCase();
    return LAB_IDS.indexOf(raw) !== -1 ? raw : null;
  }

  function notifyThemeChange() {
    document.dispatchEvent(new CustomEvent('mcq:labs-theme'));
  }

  function selectLab(id, opts) {
    if (LAB_IDS.indexOf(id) === -1) id = 'pointers';
    opts = opts || {};
    activeLab = id;

    var tabs = document.querySelectorAll('.lab-tab[role="tab"]');
    for (var i = 0; i < tabs.length; i++) {
      var tab = tabs[i];
      var tabId = tab.getAttribute('data-lab');
      var isActive = tabId === id;
      tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
      tab.setAttribute('tabindex', isActive ? '0' : '-1');
      if (isActive && opts.focusTab) {
        tab.focus();
      }
    }

    for (var j = 0; j < LAB_IDS.length; j++) {
      var lid = LAB_IDS[j];
      var panel = document.getElementById('panel-' + lid);
      if (!panel) continue;
      if (lid === id) {
        panel.hidden = false;
        panel.classList.remove('panel-enter');
        void panel.offsetWidth;
        panel.classList.add('panel-enter');
      } else {
        panel.hidden = true;
      }
    }

    mountIfNeeded(id);
    document.dispatchEvent(new CustomEvent('mcq:lab-change', { detail: { lab: id } }));

    if (opts.updateHash !== false) {
      var nextHash = '#' + id;
      if (window.location.hash !== nextHash) {
        try {
          window.history.replaceState(null, '', nextHash);
        } catch (e) {
          window.location.hash = nextHash;
        }
      }
    }
  }

  function bindTabs() {
    var tablist = document.querySelector('.lab-tablist[role="tablist"]');
    if (!tablist) return;

    tablist.addEventListener('click', function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('.lab-tab[role="tab"]') : null;
      if (!btn) return;
      selectLab(btn.getAttribute('data-lab'), { updateHash: true });
    });

    tablist.addEventListener('keydown', function (ev) {
      var key = ev.key;
      var currentIdx = LAB_IDS.indexOf(activeLab);
      var targetIdx = -1;
      if (key === 'ArrowRight' || key === 'ArrowDown') {
        targetIdx = (currentIdx + 1) % LAB_IDS.length;
      } else if (key === 'ArrowLeft' || key === 'ArrowUp') {
        targetIdx = (currentIdx - 1 + LAB_IDS.length) % LAB_IDS.length;
      } else if (key === 'Home') {
        targetIdx = 0;
      } else if (key === 'End') {
        targetIdx = LAB_IDS.length - 1;
      }
      if (targetIdx !== -1) {
        ev.preventDefault();
        selectLab(LAB_IDS[targetIdx], { focusTab: true, updateHash: true });
      }
    });

    window.addEventListener('hashchange', function () {
      var h = parseHash();
      if (h && h !== activeLab) {
        selectLab(h, { updateHash: false });
      }
    });
  }

  function observeThemeClass() {
    if (typeof MutationObserver !== 'function') return;
    var observer = new MutationObserver(function () {
      notifyThemeChange();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });
  }

  function boot() {
    booted = true;
    bindTabs();
    observeThemeClass();
    var initial = parseHash() || 'pointers';
    selectLab(initial, { updateHash: false });
    // Pre-mount other tabs so hashes/state feel instant
    for (var i = 0; i < LAB_IDS.length; i++) {
      mountIfNeeded(LAB_IDS[i]);
    }
  }

  window.mcqLabs = {
    esc: esc,
    highlightCpp: highlightCpp,
    renderCodeListing: renderCodeListing,
    isDark: isDark,
    svgPalette: svgPalette,
    svgGridDefs: svgGridDefs,
    register: register,
    selectLab: selectLab
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
