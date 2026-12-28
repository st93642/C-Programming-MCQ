/* Protect a quiz's in-memory state when another tab replaces its saved state. */
(function (root) {
  'use strict';
  function create(key, onConflict) {
    var baseline, observed, conflicted = false, banner;
    try { baseline = root.localStorage.getItem(key); } catch (_) { baseline = undefined; }
    function showConflict(current) {
      observed = current;
      if (conflicted) return;
      conflicted = true;
      if (onConflict) onConflict();
      banner = document.createElement('section');
      banner.setAttribute('role', 'alert');
      banner.className = 'quiz-storage-conflict';
      banner.style.cssText = 'position:relative;z-index:10000;padding:1rem;background:#fff3cd;color:#302600;border:2px solid #856404';
      var message = document.createElement('p');
      message.textContent = 'Saved progress changed in another tab. Saving is paused. Your current answers remain in this tab.';
      var reload = document.createElement('button');
      reload.type = 'button';
      reload.textContent = 'Load saved progress';
      reload.onclick = function () {
        if (root.confirm('Load the saved progress and discard the current changes in this tab?')) root.location.reload();
      };
      var keep = document.createElement('button');
      keep.type = 'button';
      keep.textContent = 'Keep this tab’s progress';
      keep.onclick = function () {
        if (!root.confirm('Replace the saved progress with the answers in this tab?')) return;
        try {
          var current = root.localStorage.getItem(key);
          if (current !== observed) {
            observed = current;
            message.textContent = 'Saved progress changed again. Review your choice before replacing it.';
            return;
          }
          baseline = current;
          conflicted = false;
          banner.remove();
          banner = null;
          root.dispatchEvent(new Event('quiz-storage-resolved'));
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
    root.addEventListener('storage', function (event) {
      if ((event.key === key || event.key === null) && event.storageArea === root.localStorage) {
        try {
          var current = root.localStorage.getItem(key);
          if (current !== baseline) showConflict(current);
        } catch (_) {}
      }
    });
    return { save: save };
  }
  root.quizStorageGuard = { create: create };
})(window);
