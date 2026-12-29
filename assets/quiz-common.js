/* C & C++ Study Compendium - Shared Quiz Helpers (classic script, no modules).
   Works over file:// and any static host. Zero external dependencies. */
(function (global) {
  'use strict';

  // Timed traces pause when the page is hidden or the motion preference changes.
  // Keep the text visible while avoiding an announcement for every frame.
  var tracePlaybacks = new Map();
  function clearTrace(timer) {
    var entry = tracePlaybacks.get(timer);
    if (entry) {
      if (entry.live === null) entry.status.removeAttribute('aria-live');
      else entry.status.setAttribute('aria-live', entry.live);
      tracePlaybacks.delete(timer);
    }
    global.clearInterval(timer);
  }
  function stopTraces() {
    Array.from(tracePlaybacks.values()).forEach(function (entry) { entry.stop(); });
  }
  global.mcqTraceMotion = {
    clear: clearTrace,
    start: function (callback, delay, stop, status) {
      if (global.document.hidden) { stop(); return null; }
      var live = status.getAttribute('aria-live');
      status.setAttribute('aria-live', 'off');
      var timer = global.setInterval(callback, delay);
      tracePlaybacks.set(timer, { status: status, live: live, stop: stop });
      return timer;
    }
  };
  if (global.document && typeof global.document.addEventListener === 'function') {
    global.document.addEventListener('visibilitychange', function () { if (global.document.hidden) stopTraces(); });
    if (typeof global.matchMedia === 'function') {
      global.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', stopTraces);
    }
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ==========================================================================
     Safe localStorage wrappers
     ========================================================================== */

  function safeStorageGet(key) {
    try {
      var raw = global.localStorage.getItem(key);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function safeStorageSet(key, value) {
    try {
      global.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  function safeStorageRemove(key) {
    try {
      global.localStorage.removeItem(key);
      return true;
    } catch (e) {
      return false;
    }
  }

  /* ==========================================================================
     Short-answer normalization & evaluation
     ========================================================================== */

  function normalizeShortAnswer(value) {
    return String(value == null ? '' : value)
      .trim()
      .replace(/\s+/g, ' ')
      .toLowerCase();
  }

  function getAcceptedShortAnswers(q) {
    var list = [];
    if (q && q.correct !== undefined && q.correct !== null) {
      if (Array.isArray(q.correct)) {
        for (var i = 0; i < q.correct.length; i++) {
          list.push(String(q.correct[i]));
        }
      } else {
        list.push(String(q.correct));
      }
    }
    if (q && Array.isArray(q.acceptedAnswers)) {
      for (var j = 0; j < q.acceptedAnswers.length; j++) {
        list.push(String(q.acceptedAnswers[j]));
      }
    }
    var seen = {};
    var out = [];
    for (var k = 0; k < list.length; k++) {
      var trimmed = list[k].trim();
      var key = normalizeShortAnswer(trimmed);
      if (trimmed && !seen[key]) {
        seen[key] = true;
        out.push(trimmed);
      }
    }
    return out;
  }

  function evaluateShortAnswer(userVal, q) {
    var normalizedUser = normalizeShortAnswer(userVal);
    if (!normalizedUser) return false;
    var accepted = getAcceptedShortAnswers(q);
    for (var i = 0; i < accepted.length; i++) {
      if (normalizeShortAnswer(accepted[i]) === normalizedUser) {
        return true;
      }
    }
    return false;
  }

  function evaluateAnswer(userAns, q) {
    if (!q) return false;
    if (q.type === 'shortanswer' || !Array.isArray(q.options) || q.options.length === 0) {
      return evaluateShortAnswer(userAns, q);
    }
    if (q.type === 'multiple') {
      var expected = Array.isArray(q.correct) ? q.correct : [q.correct];
      if (!Array.isArray(userAns)) return false;
      if (userAns.length !== expected.length) return false;
      for (var i = 0; i < expected.length; i++) {
        if (userAns.indexOf(expected[i]) === -1) return false;
      }
      return true;
    }
    return typeof userAns === 'number' && userAns === q.correct;
  }

  function isAnswered(userAns, q) {
    if (userAns === null || userAns === undefined) return false;
    if (q && (q.type === 'shortanswer' || !Array.isArray(q.options) || q.options.length === 0)) {
      return String(userAns).trim().length > 0;
    }
    if (Array.isArray(userAns)) {
      return userAns.length > 0;
    }
    if (typeof userAns === 'string') {
      return userAns.trim().length > 0;
    }
    return typeof userAns === 'number' && !isNaN(userAns);
  }

  /* ==========================================================================
     Deterministic option shuffling with pinning & positional-ref guard
     ========================================================================== */

  function generateSeed() {
    if (global.crypto && typeof global.crypto.getRandomValues === 'function') {
      var buf = new Uint32Array(1);
      global.crypto.getRandomValues(buf);
      return (buf[0] % 2147483646) + 1;
    }
    return Math.floor(Math.random() * 2147483646) + 1;
  }

  function hashSeed(seed, index) {
    var h = (Number(seed) || 1) ^ ((Number(index) + 1) * 2654435761);
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^ (h >>> 16)) >>> 0;
  }

  function mulberry32(a) {
    var state = a >>> 0;
    return function () {
      state = (state + 0x6d2b79f5) >>> 0;
      var t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function isPinnedOption(text) {
    var s = String(text || '').trim();
    return /^(all|none)\s+(of\s+)?(the\s+)?(above|these|following|mentioned)(\s+options|\s+statements|\s+choices)?\.?$/i.test(s) ||
           /^all\s+are\s+(true|correct|valid)\.?$/i.test(s) ||
           /^none\s+are\s+(true|correct|valid)\.?$/i.test(s) ||
           /^no\s+correct\s+answer\.?$/i.test(s);
  }

  function hasPositionalReference(options) {
    if (!Array.isArray(options) || options.length < 2) return false;
    var refPattern = new RegExp(
      '\\b(' +
        'both\\s+[a-d]\\s+and\\s+[a-d]|' +
        'both\\s+(?:the\\s+)?(?:first|second|third|fourth)\\b|' +
        'neither\\s+[a-d]\\s+nor\\s+[a-d]|' +
        'either\\s+[a-d]\\s+or\\s+[a-d]|' +
        '(?:options?|choices?|statements?)\\s+[a-d1-4]\\b|' +
        '[a-d]\\s*(?:,|and|&|or)\\s*[a-d](?:\\s*(?:,|and|&|or)\\s*[a-d])*\\s*(?:only|are)?$|' +
        '^[a-d]\\s+and\\s+[a-d]\\.?$|' +
        '\\bonly\\s+[a-d]\\b|' +
        '(?:first|second|third|fourth)\\s+and\\s+(?:first|second|third|fourth)|' +
        '\\b[1-4]\\s+and\\s+[1-4]\\b|' +
        '\\babove\\b|' +
        '\\bbelow\\b' +
      ')',
      'i'
    );
    for (var i = 0; i < options.length; i++) {
      var s = String(options[i] || '').trim();
      if (isPinnedOption(s)) continue;
      if (refPattern.test(s)) return true;
    }
    return false;
  }

  function getShuffledOrder(options, seed, qIndex) {
    if (!Array.isArray(options) || options.length <= 1) {
      return options ? options.map(function (_, i) { return i; }) : [];
    }
    var identity = [];
    for (var i = 0; i < options.length; i++) identity.push(i);

    if (hasPositionalReference(options)) {
      return identity;
    }

    var movable = [];
    var pinned = [];
    for (var j = 0; j < options.length; j++) {
      if (isPinnedOption(options[j])) {
        pinned.push(j);
      } else {
        movable.push(j);
      }
    }

    var rng = mulberry32(hashSeed(seed, qIndex));
    for (var k = movable.length - 1; k > 0; k--) {
      var swapIdx = Math.floor(rng() * (k + 1));
      var tmp = movable[k];
      movable[k] = movable[swapIdx];
      movable[swapIdx] = tmp;
    }

    return movable.concat(pinned);
  }

  /* ==========================================================================
     Code & text formatter (preserves newlines and // or block comments)
     ========================================================================== */

  function looksLikeCodeSnippet(text) {
    var candidate = String(text || '').trim();
    if (!candidate) return false;

    var score = 0;
    if ((candidate.match(/;/g) || []).length >= 1) score += 2;
    if (candidate.indexOf('\n') !== -1) score += 1;
    if (/\/\/|\/\*/.test(candidate)) score += 1;

    var patterns = [
      /\b(?:int|char|float|double|bool|void|const|long|short|unsigned|signed|for|while|if|else|switch|case|return|cout|cin|printf|scanf|class|struct|template|namespace|using|std::|new|delete)\b/,
      /[{}]/,
      /<<|>>/,
      /\b[A-Za-z_]\w*\s*\([^)]*\)/,
      /\[[^\]]*\]/,
      /->/,
      /#[a-z]+/i
    ];
    for (var i = 0; i < patterns.length; i++) {
      if (patterns[i].test(candidate)) score += 1;
    }
    return score >= 3;
  }

  function stripOuterFences(text) {
    var s = String(text || '').trim();
    if (s.slice(0, 3) === '```' && s.slice(-3) === '```' && s.length >= 6) {
      s = s.slice(3, -3).replace(/^[a-zA-Z0-9+#-]+\s*\n/, '');
    }
    return s.trim();
  }

  function splitQuestionText(text) {
    var normalized = String(text || '').replace(/\r\n/g, '\n').trim();
    if (!normalized) return { lead: '', code: '' };

    // 1. Explicit triple-backtick fenced code block
    var fenceMatch = normalized.match(/^([\s\S]*?)```(?:[a-zA-Z0-9+#-]*\n)?([\s\S]*?)```([\s\S]*)$/);
    if (fenceMatch) {
      var lead = fenceMatch[1].trim();
      var code = fenceMatch[2].trim();
      var tail = fenceMatch[3].trim();
      if (tail) {
        lead = lead ? (lead + ' ' + tail) : tail;
      }
      if (code) return { lead: lead, code: code };
    }

    // 2. Single-backtick multi-statement code block
    var singleFenceMatch = normalized.match(/^([\s\S]*?)`([^`]+)`([\s\S]*)$/);
    if (singleFenceMatch && looksLikeCodeSnippet(singleFenceMatch[2]) &&
        (singleFenceMatch[2].indexOf(';') !== -1 || /[{}]/.test(singleFenceMatch[2]))) {
      var sLead = singleFenceMatch[1].trim();
      var sCode = singleFenceMatch[2].trim();
      var sTail = singleFenceMatch[3].trim();
      if (sTail && sTail !== '?') {
        sLead = sLead ? (sLead + ' ' + sTail) : sTail;
      } else if (sTail === '?' && sLead && !/[?:]$/.test(sLead)) {
        sLead += '?';
      }
      return { lead: sLead, code: sCode };
    }

    // 3. Multi-line question where code starts on a later line
    var lines = normalized.split('\n');
    var codeStart = -1;
    for (var i = 0; i < lines.length; i++) {
      if (looksLikeCodeSnippet(lines[i])) {
        codeStart = i;
        break;
      }
    }
    if (codeStart > 0) {
      var mLead = lines.slice(0, codeStart).join('\n').trim();
      var mCode = lines.slice(codeStart).join('\n').trim();
      if (mCode) return { lead: mLead, code: mCode };
    }

    // 4. Question with colon followed by inline code snippet
    var colonIndex = normalized.indexOf(':');
    if (colonIndex !== -1) {
      var cLead = normalized.slice(0, colonIndex + 1).trim();
      var cCode = normalized.slice(colonIndex + 1).trim();
      if (looksLikeCodeSnippet(cCode)) {
        return { lead: cLead, code: cCode };
      }
    }

    if (looksLikeCodeSnippet(normalized)) {
      return { lead: '', code: normalized };
    }

    return { lead: normalized, code: '' };
  }

  function formatInlineText(text) {
    var source = String(text || '');
    // Split on inline backtick spans so backticked code renders cleanly as <code>
    var parts = source.split(/(`[^`]+`)/g);
    var out = '';
    for (var i = 0; i < parts.length; i++) {
      var part = parts[i];
      if (!part) continue;
      if (part.length >= 2 && part.charAt(0) === '`' && part.charAt(part.length - 1) === '`') {
        out += '<code>' + escapeHtml(part.slice(1, -1)) + '</code>';
      } else {
        var escaped = escapeHtml(part).replace(/\n/g, '<br>');
        var inlineCodePattern = /(#include\s*&lt;[^&]+&gt;|\b(?:[A-Za-z_]\w*::)+[A-Za-z_]\w+\b|\b[A-Za-z_]\w*\s*\([^()\n]*\)|\b[A-Za-z_]\w*\s*\[[^\]]+\]|\b(?:const\s+)?(?:unsigned\s+|signed\s+)?(?:long\s+long\s+|long\s+|short\s+)?(?:int|char|float|double|bool|void)\s*(?:[*&]\s*)?[A-Za-z_]\w*\b)/g;
        out += escaped.replace(inlineCodePattern, '<code>$1</code>');
      }
    }
    return out;
  }

  function formatExplanation(text) {
    var source = String(text || '');
    var parts = source.split(/(`[^`]+`)/g);
    var out = '';
    for (var i = 0; i < parts.length; i++) {
      var part = parts[i];
      if (!part) continue;
      if (part.length >= 2 && part.charAt(0) === '`' && part.charAt(part.length - 1) === '`') {
        out += '<code>' + escapeHtml(part.slice(1, -1)) + '</code>';
      } else {
        var escaped = escapeHtml(part).replace(/\n/g, '<br>');
        var codeTokenPattern = /(#include\s*&lt;[^&]+&gt;|\b(?:[A-Za-z_]\w*::)+[A-Za-z_]\w*\b)/g;
        out += escaped.replace(codeTokenPattern, '<code>$1</code>');
      }
    }
    return out;
  }

  function formatCodeBlock(text) {
    var raw = stripOuterFences(String(text || '').replace(/\r\n/g, '\n'));
    if (!raw) return '';

    // If the code already contains newlines, preserve its exact line structure
    // so // line comments and block comments never swallow subsequent lines.
    if (raw.indexOf('\n') !== -1) {
      var rawLines = raw.split('\n');
      // Trim only leading/trailing completely blank lines
      while (rawLines.length && rawLines[0].trim() === '') rawLines.shift();
      while (rawLines.length && rawLines[rawLines.length - 1].trim() === '') rawLines.pop();
      // Remove common leading indentation
      var minIndent = Infinity;
      for (var li = 0; li < rawLines.length; li++) {
        var line = rawLines[li];
        if (line.trim() === '') continue;
        var match = line.match(/^[ \t]*/);
        var len = match ? match[0].length : 0;
        if (len < minIndent) minIndent = len;
      }
      if (!isFinite(minIndent)) minIndent = 0;
      var dedented = rawLines.map(function (l) {
        return l.length >= minIndent ? l.slice(minIndent) : l;
      }).join('\n');
      return escapeHtml(dedented);
    }

    // Single-line snippet: pretty-print while respecting strings, // comments, and /* */ comments
    var source = raw.trim();
    var formatted = '';
    var braceDepth = 0;
    var parenDepth = 0;
    var inString = false;
    var quoteChar = '';
    var escapeNext = false;
    var inLineComment = false;
    var inBlockComment = false;
    var pendingIndent = false;

    function trimTrailingSpaces() {
      formatted = formatted.replace(/[ \t]+$/g, '');
    }

    function appendIndent() {
      if (pendingIndent) {
        formatted += '    '.repeat(Math.max(braceDepth, 0));
        pendingIndent = false;
      }
    }

    for (var i = 0; i < source.length; i++) {
      var ch = source.charAt(i);
      var next = source.charAt(i + 1);

      if (inLineComment) {
        formatted += ch;
        if (ch === '\n') {
          inLineComment = false;
          pendingIndent = true;
        }
        continue;
      }

      if (inBlockComment) {
        formatted += ch;
        if (ch === '*' && next === '/') {
          formatted += '/';
          i++;
          inBlockComment = false;
        }
        continue;
      }

      if (pendingIndent && (ch === ' ' || ch === '\t')) {
        continue;
      }

      if (inString) {
        appendIndent();
        formatted += ch;
        if (escapeNext) {
          escapeNext = false;
        } else if (ch === '\\') {
          escapeNext = true;
        } else if (ch === quoteChar) {
          inString = false;
          quoteChar = '';
        }
        continue;
      }

      // Comment starts
      if (ch === '/' && next === '/') {
        appendIndent();
        formatted += '//';
        i++;
        inLineComment = true;
        continue;
      }
      if (ch === '/' && next === '*') {
        appendIndent();
        formatted += '/*';
        i++;
        inBlockComment = true;
        continue;
      }

      if (ch === '"' || ch === "'") {
        appendIndent();
        formatted += ch;
        inString = true;
        quoteChar = ch;
        continue;
      }

      if (ch === '(') {
        appendIndent();
        parenDepth++;
        formatted += ch;
        continue;
      }

      if (ch === ')') {
        appendIndent();
        parenDepth = Math.max(0, parenDepth - 1);
        formatted += ch;
        continue;
      }

      if (ch === '}') {
        braceDepth = Math.max(0, braceDepth - 1);
        trimTrailingSpaces();
        if (formatted.length > 0 && formatted.charAt(formatted.length - 1) !== '\n') {
          formatted += '\n';
        }
        formatted += '    '.repeat(braceDepth) + '}';
        var remAfterClose = source.slice(i + 1).replace(/^\s+/, '');
        if (remAfterClose && remAfterClose.charAt(0) !== ';') {
          formatted += '\n';
          pendingIndent = true;
        }
        continue;
      }

      appendIndent();
      formatted += ch;

      if (ch === '{') {
        braceDepth++;
        if (next) {
          formatted += '\n';
          pendingIndent = true;
        }
        continue;
      }

      if (ch === ';' && parenDepth === 0) {
        var remAfterSemi = source.slice(i + 1).replace(/^\s+/, '');
        // Keep trailing // or /* comment on the same line as the statement
        if (remAfterSemi &&
            remAfterSemi.slice(0, 2) !== '//' &&
            remAfterSemi.slice(0, 2) !== '/*' &&
            remAfterSemi.charAt(0) !== '}') {
          formatted += '\n';
          pendingIndent = true;
        }
      }
    }

    return escapeHtml(formatted.replace(/\n{3,}/g, '\n\n').trim());
  }

  var codeBlockCounter = 0;

  function renderCodeBlock(code, label) {
    codeBlockCounter += 1;
    var baseLabel = label || 'Code snippet';
    var aria = escapeHtml(baseLabel + ' ' + codeBlockCounter);
    return '<pre tabindex="0" role="region" aria-label="' + aria + '"><code>' + formatCodeBlock(code) + '</code></pre>';
  }

  function formatQuestionText(text, label) {
    var segments = splitQuestionText(text);
    if (segments.code) {
      var lead = segments.lead ? '<span class="question-copy">' + formatInlineText(segments.lead) + '</span>' : '';
      return lead + renderCodeBlock(segments.code, label || 'Question code snippet');
    }
    return formatInlineText(segments.lead);
  }

  function formatOptionText(text, label) {
    var value = String(text || '').trim();
    if (!value) return '';

    var hasNewline = value.indexOf('\n') !== -1;
    var semicolonCount = (value.match(/;/g) || []).length;
    if (looksLikeCodeSnippet(value) && (hasNewline || semicolonCount > 1 || /[{}]/.test(value))) {
      return renderCodeBlock(value, label || 'Option code snippet');
    }
    if (looksLikeCodeSnippet(value)) {
      return '<code>' + escapeHtml(value) + '</code>';
    }
    return formatInlineText(value);
  }

  /* ==========================================================================
     Mobile sidebar drawer helper
     ========================================================================== */

  function initSidebarDrawer(options) {
    var opts = options || {};
    var sidebar = document.getElementById(opts.sidebarId || 'sidebar');
    var backdrop = document.getElementById(opts.backdropId || 'sidebar-backdrop');
    var closeBtn = document.getElementById(opts.closeId || 'sidebar-close');
    var toggles = document.querySelectorAll('[data-sidebar-toggle]');
    if (!sidebar) return { open: function () {}, close: function () {}, isOpen: function () { return false; } };

    var mql = typeof global.matchMedia === 'function' ? global.matchMedia('(max-width: 1199px)') : null;
    var isOpen = false;
    var lastTrigger = null;

    function syncInert() {
      var isMobile = Boolean(mql && mql.matches);
      if (isMobile && !isOpen) {
        sidebar.setAttribute('aria-hidden', 'true');
        if ('inert' in sidebar) sidebar.inert = true;
      } else {
        sidebar.removeAttribute('aria-hidden');
        if ('inert' in sidebar) sidebar.inert = false;
      }
    }

    function setOpen(nextOpen, restoreFocus) {
      isOpen = Boolean(nextOpen);
      sidebar.classList.toggle('is-open', isOpen);
      sidebar.setAttribute('data-open', isOpen ? 'true' : 'false');
      if (backdrop) {
        backdrop.classList.toggle('is-open', isOpen);
        backdrop.setAttribute('data-open', isOpen ? 'true' : 'false');
      }
      for (var i = 0; i < toggles.length; i++) {
        toggles[i].setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      }
      syncInert();
      if (isOpen && closeBtn && typeof closeBtn.focus === 'function') {
        // Wait until the drawer is visible before moving focus into it.
        var focusDeadline = performance.now() + 500;
        var focusClose = function () {
          if (!isOpen) return;
          if (global.getComputedStyle(closeBtn).visibility === 'visible') closeBtn.focus();
          else if (performance.now() < focusDeadline) global.requestAnimationFrame(focusClose);
        };
        global.requestAnimationFrame(focusClose);
      } else if (!isOpen && restoreFocus && lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    }

    for (var i = 0; i < toggles.length; i++) {
      toggles[i].addEventListener('click', function (ev) {
        lastTrigger = ev.currentTarget;
        setOpen(!isOpen, true);
      });
    }
    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        setOpen(false, true);
      });
    }
    if (backdrop) {
      backdrop.addEventListener('click', function () {
        setOpen(false, true);
      });
    }
    document.addEventListener('keydown', function (ev) {
      // A modal dialog owns Escape and Tab while it is open.
      if (document.querySelector('dialog[open]')) return;
      if (ev.key === 'Escape' && isOpen) {
        ev.preventDefault();
        setOpen(false, true);
      } else if (ev.key === 'Tab' && isOpen && mql && mql.matches) {
        var focusable = Array.prototype.slice.call(sidebar.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )).filter(function (el) {
          return el.tabIndex >= 0 && !el.matches(':disabled') && el.getClientRects().length > 0 &&
            global.getComputedStyle(el).visibility === 'visible' && !el.closest('[hidden], [inert]');
        });
        if (!focusable.length) return;
        var first = focusable[0];
        var last = focusable[focusable.length - 1];
        if (ev.shiftKey && (document.activeElement === first || !sidebar.contains(document.activeElement))) {
          ev.preventDefault();
          last.focus();
        } else if (!ev.shiftKey && (document.activeElement === last || !sidebar.contains(document.activeElement))) {
          ev.preventDefault();
          first.focus();
        }
      }
    });
    if (mql) {
      var onChange = function () {
        if (!mql.matches && isOpen) {
          setOpen(false, false);
        } else {
          syncInert();
        }
      };
      if (typeof mql.addEventListener === 'function') {
        mql.addEventListener('change', onChange);
      } else if (typeof mql.addListener === 'function') {
        mql.addListener(onChange);
      }
    }
    syncInert();

    return {
      open: function () { setOpen(true, false); },
      close: function (restoreFocus) { setOpen(false, Boolean(restoreFocus)); },
      isOpen: function () { return isOpen; },
      isMobile: function () { return Boolean(mql && mql.matches); }
    };
  }

  /* ==========================================================================
     Roving tabindex helper for question number grids
     ========================================================================== */

  function setupRovingTabindex(container, itemSelector, getColumns) {
    if (!container) return { sync: function () {} };
    var selector = itemSelector || 'button';

    function getVisibleItems() {
      var all = container.querySelectorAll(selector);
      var out = [];
      for (var i = 0; i < all.length; i++) {
        if (!all[i].hidden && all[i].style.display !== 'none' && !all[i].disabled) {
          out.push(all[i]);
        }
      }
      return out;
    }

    function sync(preferredEl) {
      var items = getVisibleItems();
      if (!items.length) return;
      var target = null;
      if (preferredEl && items.indexOf(preferredEl) !== -1) {
        target = preferredEl;
      } else {
        for (var i = 0; i < items.length; i++) {
          if (items[i].getAttribute('tabindex') === '0') {
            target = items[i];
            break;
          }
        }
        if (!target) {
          target = container.querySelector(selector + '.is-active, ' + selector + '[aria-current="true"]');
          if (target && items.indexOf(target) === -1) target = null;
        }
        if (!target) target = items[0];
      }
      for (var j = 0; j < items.length; j++) {
        items[j].setAttribute('tabindex', items[j] === target ? '0' : '-1');
      }
    }

    function estimateColumns(items) {
      if (typeof getColumns === 'function') {
        var c = getColumns();
        if (c > 0) return c;
      }
      if (items.length < 2) return 1;
      var firstTop = items[0].offsetTop;
      var count = 0;
      for (var i = 0; i < items.length; i++) {
        if (Math.abs(items[i].offsetTop - firstTop) <= 4) {
          count++;
        } else {
          break;
        }
      }
      return count > 0 ? count : 1;
    }

    container.addEventListener('keydown', function (ev) {
      var key = ev.key;
      if (key !== 'ArrowRight' && key !== 'ArrowLeft' &&
          key !== 'ArrowDown' && key !== 'ArrowUp' &&
          key !== 'Home' && key !== 'End') {
        return;
      }
      var items = getVisibleItems();
      if (!items.length) return;
      var currentIdx = items.indexOf(document.activeElement);
      if (currentIdx === -1) return;

      var nextIdx = currentIdx;
      var cols = estimateColumns(items);

      if (key === 'ArrowRight') nextIdx = Math.min(items.length - 1, currentIdx + 1);
      else if (key === 'ArrowLeft') nextIdx = Math.max(0, currentIdx - 1);
      else if (key === 'ArrowDown') nextIdx = Math.min(items.length - 1, currentIdx + cols);
      else if (key === 'ArrowUp') nextIdx = Math.max(0, currentIdx - cols);
      else if (key === 'Home') nextIdx = 0;
      else if (key === 'End') nextIdx = items.length - 1;

      if (nextIdx !== currentIdx) {
        ev.preventDefault();
        sync(items[nextIdx]);
        items[nextIdx].focus();
      }
    });

    container.addEventListener('focusin', function (ev) {
      var el = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest(selector) : null;
      if (el && container.contains(el)) {
        sync(el);
      }
    });

    return { sync: sync };
  }

  global.mcqQuiz = {
    escapeHtml: escapeHtml,
    safeStorageGet: safeStorageGet,
    safeStorageSet: safeStorageSet,
    safeStorageRemove: safeStorageRemove,
    normalizeShortAnswer: normalizeShortAnswer,
    getAcceptedShortAnswers: getAcceptedShortAnswers,
    evaluateShortAnswer: evaluateShortAnswer,
    evaluateAnswer: evaluateAnswer,
    isAnswered: isAnswered,
    generateSeed: generateSeed,
    hashSeed: hashSeed,
    mulberry32: mulberry32,
    isPinnedOption: isPinnedOption,
    hasPositionalReference: hasPositionalReference,
    getShuffledOrder: getShuffledOrder,
    looksLikeCodeSnippet: looksLikeCodeSnippet,
    stripOuterFences: stripOuterFences,
    splitQuestionText: splitQuestionText,
    formatInlineText: formatInlineText,
    formatExplanation: formatExplanation,
    formatCodeBlock: formatCodeBlock,
    renderCodeBlock: renderCodeBlock,
    formatQuestionText: formatQuestionText,
    formatOptionText: formatOptionText,
    initSidebarDrawer: initSidebarDrawer,
    setupRovingTabindex: setupRovingTabindex
  };
})(window);
