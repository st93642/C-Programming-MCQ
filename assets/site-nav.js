(function () {
  'use strict';

  var drawer = document.getElementById('site-sidebar');
  var toggle = document.getElementById('site-nav-toggle');
  var closeBtn = document.getElementById('site-nav-close');
  var backdrop = document.getElementById('site-nav-backdrop');
  if (!drawer || !toggle || !closeBtn || !backdrop) return;

  var mobile = window.matchMedia('(max-width: 1023.98px)');
  var isOpen = false;

  function sync() {
    var open = mobile.matches && isOpen;
    drawer.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    backdrop.hidden = !open;
    drawer.inert = mobile.matches && !open;
    document.documentElement.classList.toggle('site-nav-open', open);
    if (open) {
      drawer.setAttribute('role', 'dialog');
      drawer.setAttribute('aria-modal', 'true');
    } else {
      drawer.removeAttribute('role');
      drawer.removeAttribute('aria-modal');
    }
  }

  function setOpen(next, restoreFocus) {
    isOpen = next;
    sync();
    if (isOpen) closeBtn.focus();
    else if (restoreFocus) toggle.focus();
  }

  toggle.addEventListener('click', function () { setOpen(true, false); });
  closeBtn.addEventListener('click', function () { setOpen(false, true); });
  backdrop.addEventListener('click', function () { setOpen(false, true); });
  drawer.addEventListener('click', function (ev) {
    if (isOpen && ev.target.closest('a[href]')) setOpen(false, false);
  });

  document.addEventListener('keydown', function (ev) {
    if (!isOpen || document.querySelector('dialog[open]')) return;
    if (ev.key === 'Escape') {
      ev.preventDefault();
      setOpen(false, true);
    } else if (ev.key === 'Tab') {
      var items = Array.prototype.slice.call(drawer.querySelectorAll('a[href], button:not([disabled])'));
      var first = items[0];
      var last = items[items.length - 1];
      var active = document.activeElement;
      if (ev.shiftKey && (active === first || !drawer.contains(active))) {
        ev.preventDefault();
        last.focus();
      } else if (!ev.shiftKey && (active === last || !drawer.contains(active))) {
        ev.preventDefault();
        first.focus();
      }
    }
  });

  mobile.addEventListener('change', function () { setOpen(false, false); });
  sync();
})();
