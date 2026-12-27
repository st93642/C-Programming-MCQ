/* Local flags for the study review queue. Question IDs are stable within each bank. */
(function (root) {
  'use strict';
  var key = 'mcq-study-flags-v1';
  var banks = ['cpp', 'css', 'dsa'];
  function validId(bank, id) {
    return typeof id === 'string' && (
      bank === 'cpp' ? /^cpp-\d{4,}$/.test(id) :
      bank === 'css' ? /^sys-\d{4,}$/.test(id) :
      bank === 'dsa' && /^[a-z0-9][a-z0-9_-]{0,63}$/.test(id)
    );
  }
  function read() {
    try {
      var raw = JSON.parse(root.localStorage.getItem(key) || '{}');
      var result = {};
      banks.forEach(function (bank) {
        result[bank] = Array.isArray(raw[bank]) ? raw[bank].filter(function (id) { return validId(bank, id); }) : [];
      });
      return result;
    } catch (_) { return { cpp: [], css: [], dsa: [] }; }
  }
  function toggle(bank, id) {
    if (!validId(bank, id)) return null;
    var flags = read(), pos = flags[bank].indexOf(id);
    if (pos < 0) flags[bank].push(id);
    else flags[bank].splice(pos, 1);
    try { root.localStorage.setItem(key, JSON.stringify(flags)); }
    catch (_) { return null; }
    return pos < 0;
  }
  function button(bank, id) {
    var el = document.createElement('button');
    el.type = 'button';
    el.className = 'btn btn-ghost study-flag';
    function sync(on) {
      el.textContent = on ? 'Flagged for review' : 'Flag for review';
      el.setAttribute('aria-pressed', String(on));
    }
    sync(read()[bank].includes(id));
    el.addEventListener('click', function () {
      var on = toggle(bank, id);
      if (on === null) { el.textContent = 'Could not save flag'; return; }
      sync(on);
    });
    return el;
  }
  root.studyFlags = { key: key, banks: banks, validId: validId, read: read, toggle: toggle, button: button };
})(typeof window !== 'undefined' ? window : globalThis);
