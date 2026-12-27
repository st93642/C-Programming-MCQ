    // Constants
    const SCROLL_OFFSET = 120; // Offset to trigger section highlighting below sticky header
    const BOTTOM_THRESHOLD = 10; // Pixels from bottom to consider "at bottom"
    const MOBILE_BREAKPOINT = 960; // Matches assets/theme.css drawer breakpoint

    // Cache DOM elements for better performance
    const state = {
      navLinks: null,
      sections: null,
      sidebar: null,
      sidebarToggle: null,
      sidebarBackdrop: null,
      sidebarClose: null
    };

    function setSidebarOpen(isOpen) {
      if (!state.sidebar) return;
      state.sidebar.classList.toggle('is-open', isOpen);
      state.sidebar.classList.toggle('open', isOpen);
      if (state.sidebarBackdrop) {
        state.sidebarBackdrop.classList.toggle('is-open', isOpen);
      }
      if (state.sidebarToggle) {
        state.sidebarToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      }
    }

    // Scroll Spy - Highlight active section in navigation
    function updateActiveNavigation() {
      if (!state.sections || !state.sections.length || !state.navLinks) return;
      let currentSection = '';
      const scrollPosition = window.scrollY + SCROLL_OFFSET;
      const documentHeight = document.documentElement.scrollHeight;
      const windowHeight = window.innerHeight;

      // Check if at bottom of page
      if (window.scrollY + windowHeight >= documentHeight - BOTTOM_THRESHOLD) {
        currentSection = state.sections[state.sections.length - 1].getAttribute('id');
      }
      // Check if at top of page
      else if (window.scrollY < SCROLL_OFFSET) {
        currentSection = state.sections[0].getAttribute('id');
      }
      // Find current section based on scroll position
      else {
        state.sections.forEach(function (section) {
          const sectionTop = section.offsetTop;
          const sectionHeight = section.offsetHeight;

          if (scrollPosition >= sectionTop && scrollPosition <= sectionTop + sectionHeight) {
            currentSection = section.getAttribute('id');
          }
        });

        // Fallback: if no section matched, find the closest section above
        if (!currentSection) {
          let closestSection = state.sections[0];
          let closestDistance = Math.abs(scrollPosition - closestSection.offsetTop);

          state.sections.forEach(function (section) {
            const distance = Math.abs(scrollPosition - section.offsetTop);
            if (distance < closestDistance && section.offsetTop <= scrollPosition) {
              closestSection = section;
              closestDistance = distance;
            }
          });
          currentSection = closestSection.getAttribute('id');
        }
      }

      // Update active states and ARIA attributes
      state.navLinks.forEach(function (link) {
        link.classList.remove('active');
        link.removeAttribute('aria-current');
        if (link.getAttribute('href') === '#' + currentSection) {
          link.classList.add('active');
          link.setAttribute('aria-current', 'location');
        }
      });
    }

    // Mobile menu auto-close on link click
    function setupMobileMenuClose() {
      state.navLinks.forEach(function (link) {
        link.addEventListener('click', function () {
          if (window.innerWidth <= MOBILE_BREAKPOINT) {
            setSidebarOpen(false);
          }
        });
      });
    }

    // Update URL hash and smooth scroll to section
    function setupNavigationClick() {
      state.navLinks.forEach(function (link) {
        link.addEventListener('click', function (e) {
          const targetId = this.getAttribute('href');
          if (targetId && targetId.startsWith('#')) {
            e.preventDefault();
            const targetSection = document.querySelector(targetId);
            if (targetSection) {
              targetSection.scrollIntoView({ behavior: 'smooth' });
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
          setSidebarOpen(false);
          if (state.sidebarToggle) state.sidebarToggle.focus();
        });
      }
      if (state.sidebarBackdrop) {
        state.sidebarBackdrop.addEventListener('click', function () {
          setSidebarOpen(false);
        });
      }
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && state.sidebar && state.sidebar.classList.contains('is-open')) {
          setSidebarOpen(false);
          if (state.sidebarToggle) state.sidebarToggle.focus();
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

      updateActiveNavigation();
      setupMobileMenuClose();
      setupNavigationClick();
      setupSidebarDrawer();

      // Update active navigation on scroll with throttling
      let isScrolling = false;
      window.addEventListener('scroll', function () {
        if (!isScrolling) {
          window.requestAnimationFrame(function () {
            updateActiveNavigation();
            isScrolling = false;
          });
          isScrolling = true;
        }
      });
    });
