    // Constants
    const DEFAULT_SCROLL_OFFSET = 120; // Fallback offset below sticky header
    const BOTTOM_THRESHOLD = 10; // Pixels from bottom to consider "at bottom"
    const MOBILE_BREAKPOINT = 1199; // Matches assets/theme.css drawer breakpoint

    function getScrollOffset() {
      if (typeof window.mcqGetHeaderHeight === 'function') {
        const h = window.mcqGetHeaderHeight();
        if (h > 0) return h + 24;
      }
      const header = document.querySelector('.site-header');
      if (header) {
        const h = Math.ceil(header.getBoundingClientRect().height || 0);
        if (h > 0) return h + 24;
      }
      return DEFAULT_SCROLL_OFFSET;
    }

    // Cache DOM elements for better performance
    const state = {
      navLinks: null,
      sections: null,
      sidebar: null,
      sidebarToggle: null,
      sidebarBackdrop: null,
      sidebarClose: null
    };

    function setSidebarOpen(isOpen, restoreFocus = false) {
      if (!state.sidebar) return;
      state.sidebar.classList.toggle('is-open', isOpen);
      state.sidebar.classList.toggle('open', isOpen);
      if (isOpen) {
        state.sidebar.setAttribute('role', 'dialog');
        state.sidebar.setAttribute('aria-modal', 'true');
      } else {
        state.sidebar.removeAttribute('role');
        state.sidebar.removeAttribute('aria-modal');
      }
      if (state.sidebarBackdrop) {
        state.sidebarBackdrop.classList.toggle('is-open', isOpen);
      }
      if (state.sidebarToggle) {
        state.sidebarToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      }
      if (isOpen) {
        const deadline = performance.now() + 500;
        const focusClose = function () {
          if (!state.sidebar.classList.contains('is-open')) return;
          if (state.sidebar.contains(document.activeElement)) return;
          if (state.sidebarClose && getComputedStyle(state.sidebarClose).visibility === 'visible') {
            state.sidebarClose.focus();
            if (state.sidebar.contains(document.activeElement)) return;
          }
          // Visibility can change before the browser makes the drawer focusable.
          if (performance.now() < deadline) window.requestAnimationFrame(focusClose);
        };
        window.requestAnimationFrame(focusClose);
      }
      else if (restoreFocus) state.sidebarToggle?.focus();
    }

    let activeSection = null;
    let sectionObserver = null;
    let bottomObserver = null;

    function setActiveSection(id) {
      if (id === activeSection) return;
      activeSection = id;
      state.navLinks.forEach(function (link) {
        const active = link.getAttribute('href') === '#' + id;
        link.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }

    // Fallback for browsers without IntersectionObserver.
    function updateActiveNavigation() {
      if (!state.sections || !state.navLinks) return;
      const sections = Array.from(state.sections).filter(function (section) { return !section.hidden; });
      if (!sections.length) { setActiveSection(null); return; }
      const position = window.scrollY + getScrollOffset();
      let current = sections[0].id;
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - BOTTOM_THRESHOLD) {
        current = sections[sections.length - 1].id;
      } else {
        sections.forEach(function (section) {
          if (section.offsetTop <= position) current = section.id;
        });
      }
      setActiveSection(current);
    }

    function observeSections() {
      if (!('IntersectionObserver' in window)) {
        updateActiveNavigation();
        return;
      }
      if (sectionObserver) sectionObserver.disconnect();
      if (bottomObserver) bottomObserver.disconnect();
      const intersecting = new Set();
      let atBottom = false;
      function highlightVisibleSection() {
        const visible = Array.from(state.sections).filter(function (section) { return !section.hidden; });
        if (atBottom) {
          setActiveSection(visible.length ? visible[visible.length - 1].id : null);
          return;
        }
        // Prefer the later section when a boundary crosses the reading area.
        let current = null;
        visible.forEach(function (section) {
          if (intersecting.has(section)) current = section;
        });
        if (current) setActiveSection(current.id);
      }
      const scrollOffset = getScrollOffset();
      const bottomMargin = Math.max(0, window.innerHeight - scrollOffset - 80);
      const observer = new IntersectionObserver(function (entries) {
        if (sectionObserver !== observer) return;
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !entry.target.hidden) intersecting.add(entry.target);
          else intersecting.delete(entry.target);
        });
        highlightVisibleSection();
      }, { rootMargin: '-' + scrollOffset + 'px 0px -' + bottomMargin + 'px 0px' });
      sectionObserver = observer;
      const visible = Array.from(state.sections).filter(function (section) { return !section.hidden; });
      if (!visible.some(function (section) { return section.id === activeSection; })) {
        setActiveSection(visible.length ? visible[0].id : null);
      }
      visible.forEach(function (section) { observer.observe(section); });
      // The final section may be too short to reach the reading area at the end.
      const footer = document.querySelector('.site-footer');
      if (footer) {
        const endObserver = new IntersectionObserver(function (entries) {
          if (bottomObserver !== endObserver) return;
          atBottom = entries[0].intersectionRatio >= 1;
          highlightVisibleSection();
        }, { threshold: 1 });
        bottomObserver = endObserver;
        endObserver.observe(footer);
      }
    }

    function revealAndFocusSection(rawHash, opts) {
      opts = opts || {};
      const id = String(rawHash || '').replace(/^#/, '');
      if (!id) return false;
      const targetSection = document.getElementById(id);
      if (!targetSection) return false;
      if (targetSection.hidden && window.socGuideFilter && typeof window.socGuideFilter.clear === 'function') {
        window.socGuideFilter.clear(false);
      }
      if (window.innerWidth <= MOBILE_BREAKPOINT) setSidebarOpen(false);
      if (targetSection.classList.contains('section')) {
        setActiveSection(targetSection.id);
      }
      if (typeof window.mcqFocusDestination === 'function') {
        window.mcqFocusDestination(targetSection, { focusSelf: true, instant: opts.instant !== false });
      } else {
        targetSection.setAttribute('tabindex', '-1');
        targetSection.focus({ preventScroll: true });
        targetSection.scrollIntoView({ behavior: (opts.instant !== false || window.matchMedia('(prefers-reduced-motion: reduce)').matches) ? 'auto' : 'smooth' });
      }
      return true;
    }

    // Update URL hash and smooth scroll to section
    function setupNavigationClick() {
      state.navLinks.forEach(function (link) {
        link.addEventListener('click', function (e) {
          const targetId = this.getAttribute('href');
          if (targetId && targetId.startsWith('#')) {
            e.preventDefault();
            if (revealAndFocusSection(targetId, { instant: false })) {
              history.pushState(null, null, targetId);
            }
          }
        });
      });
    }

    function setupSidebarDrawer() {
      if (state.sidebarToggle) {
        state.sidebarToggle.addEventListener('click', function () {
          const isOpen = state.sidebar && state.sidebar.classList.contains('is-open');
          setSidebarOpen(!isOpen);
        });
      }
      if (state.sidebarClose) {
        state.sidebarClose.addEventListener('click', function () {
          setSidebarOpen(false, true);
        });
      }
      if (state.sidebarBackdrop) {
        state.sidebarBackdrop.addEventListener('click', function () {
          setSidebarOpen(false, true);
        });
      }
      document.addEventListener('keydown', function (e) {
        if (!state.sidebar?.classList.contains('is-open')) return;
        if (e.key === 'Escape') {
          e.preventDefault();
          setSidebarOpen(false, true);
        } else if (e.key === 'Tab') {
          const controls = Array.from(state.sidebar.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'))
            .filter(el => el.getClientRects().length && getComputedStyle(el).visibility === 'visible' &&
              !el.closest('[hidden], [inert]'));
          if (!controls.length) { e.preventDefault(); return; }
          const index = controls.indexOf(document.activeElement);
          if (e.shiftKey && index <= 0) { e.preventDefault(); controls[controls.length - 1].focus(); }
          else if (!e.shiftKey && (index === -1 || index === controls.length - 1)) {
            e.preventDefault(); controls[0].focus();
          }
        }
      });
      window.addEventListener('resize', function () {
        if (window.innerWidth > MOBILE_BREAKPOINT) {
          setSidebarOpen(false);
        }
      });
    }

    // Initialize all functionality
    document.addEventListener('DOMContentLoaded', function () {
      state.navLinks = document.querySelectorAll('.nav-btn');
      state.sections = document.querySelectorAll('.section[id]');
      state.sidebar = document.querySelector('.sidebar');
      state.sidebarToggle = document.querySelector('[data-sidebar-toggle]');
      state.sidebarBackdrop = document.querySelector('[data-sidebar-backdrop]');
      state.sidebarClose = document.querySelector('[data-sidebar-close]');

      observeSections();
      document.addEventListener('soc:guide-filter', observeSections);
      window.addEventListener('resize', observeSections);
      setupNavigationClick();
      setupSidebarDrawer();

      window.addEventListener('hashchange', function () {
        if (window.location.hash) revealAndFocusSection(window.location.hash, { instant: true });
      });
      window.addEventListener('popstate', function () {
        if (window.location.hash) revealAndFocusSection(window.location.hash, { instant: true });
      });
      if (window.location.hash) {
        window.requestAnimationFrame(function () {
          revealAndFocusSection(window.location.hash, { instant: true });
        });
      }

      if (!('IntersectionObserver' in window)) {
        let isScrolling = false;
        window.addEventListener('scroll', function () {
          if (isScrolling) return;
          isScrolling = true;
          window.requestAnimationFrame(function () {
            updateActiveNavigation();
            isScrolling = false;
          });
        }, { passive: true });
      }
    });
