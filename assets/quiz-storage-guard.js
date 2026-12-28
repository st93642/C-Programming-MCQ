/* Protect a quiz's in-memory state when another tab replaces its saved state. */
(function (root) {
  'use strict';
  function create(key, optionsOrOnConflict) {
    var opts = typeof optionsOrOnConflict === 'function'
      ? { onConflict: optionsOrOnConflict }
      : (optionsOrOnConflict || {});
    var onConflict = typeof opts.onConflict === 'function' ? opts.onConflict : null;
    var onResolve = typeof opts.onResolve === 'function' ? opts.onResolve : null;
    var label = typeof opts.label === 'string' && opts.label.trim() ? opts.label.trim() : 'progress';
    var baseline, observed, conflicted = false, banner;
    try { baseline = root.localStorage.getItem(key); } catch (_) { baseline = undefined; }

    function notifyResolved() {
      if (onResolve) {
        try { onResolve(key); } catch (_) {}
      }
      if (typeof root.dispatchEvent === 'function') {
        var ev;
        if (typeof root.CustomEvent === 'function') {
          ev = new root.CustomEvent('quiz-storage-resolved', { detail: { key: key } });
        } else if (typeof root.Event === 'function') {
          ev = new root.Event('quiz-storage-resolved');
        }
        if (ev) root.dispatchEvent(ev);
      }
    }

    function showConflict(current) {
      observed = current;
      if (conflicted) return;
      conflicted = true;
      if (onConflict) onConflict(key);
      if (typeof document === 'undefined' || !document.body) return;
      banner = document.createElement('section');
      banner.setAttribute('role', 'alert');
      banner.setAttribute('data-storage-key', key);
      banner.className = 'quiz-storage-conflict';
      banner.style.cssText = 'position:relative;z-index:10000;padding:1rem;background:#fff3cd;color:#302600;border:2px solid #856404';
      var message = document.createElement('p');
      message.textContent = 'Saved ' + label + ' changed in another tab. Saving is paused. Your current answers remain in this tab.';
      var reload = document.createElement('button');
      reload.type = 'button';
      reload.textContent = 'Load saved ' + label;
      reload.onclick = function () {
        if (root.confirm('Load the saved ' + label + ' and discard the current changes in this tab?')) root.location.reload();
      };
      var keep = document.createElement('button');
      keep.type = 'button';
      keep.textContent = 'Keep this tab\u2019s ' + label;
      keep.onclick = function () {
        if (!root.confirm('Replace the saved ' + label + ' with the changes in this tab?')) return;
        try {
          var current = root.localStorage.getItem(key);
          if (current !== observed) {
            observed = current;
            message.textContent = 'Saved ' + label + ' changed again. Review your choice before replacing it.';
            return;
          }
          baseline = current;
          conflicted = false;
          banner.remove();
          banner = null;
          notifyResolved();
        } catch (_) {}
      };
      banner.append(message, reload, document.createTextNode(' '), keep);
      document.body.prepend(banner);
    }

    function save(value) {
      if (conflicted) return false;
      try {
        var current = root.localStorage.getItem(key);
        if (baseline === undefined || current !== baseline) {
          showConflict(current);
          return false;
        }
        var encoded = JSON.stringify(value);
        root.localStorage.setItem(key, encoded);
        baseline = encoded;
        return true;
      } catch (_) { return false; }
    }

    function remove() {
      if (conflicted) return false;
      try {
        var current = root.localStorage.getItem(key);
        if (baseline === undefined || current !== baseline) {
          showConflict(current);
          return false;
        }
        root.localStorage.removeItem(key);
        baseline = null;
        return true;
      } catch (_) { return false; }
    }

    function isConflicted() {
      return conflicted;
    }

    function resolveKeep() {
      if (!conflicted) return true;
      try {
        var current = root.localStorage.getItem(key);
        if (current !== observed) {
          observed = current;
          return false;
        }
        baseline = current;
        conflicted = false;
        if (banner) {
          banner.remove();
          banner = null;
        }
        notifyResolved();
        return true;
      } catch (_) { return false; }
    }

    if (typeof root.addEventListener === 'function') {
      root.addEventListener('storage', function (event) {
        if ((event.key === key || event.key === null) && event.storageArea === root.localStorage) {
          try {
            var current = root.localStorage.getItem(key);
            if (current !== baseline) showConflict(current);
          } catch (_) {}
        }
      });
    }

    return {
      save: save,
      remove: remove,
      isConflicted: isConflicted,
      resolveKeep: resolveKeep
    };
  }
  root.quizStorageGuard = { create: create };
})(typeof window !== 'undefined' ? window : globalThis);
