/* ==========================================================================
   Cross-Page Quick Search Command Palette (Ctrl+K / Cmd+K)
   Classic static script (works over file:// and HTTP, zero dependencies).
   ========================================================================== */
(function () {
  'use strict';

  function initQuickSearch() {
    var api = window.compendiumSearch;
    if (!api || document.getElementById('quick-search-dialog')) return;

    var headerActions = document.querySelector('.site-header .header-actions');
    var trigger = null;

    if (headerActions) {
      trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.id = 'quick-search-trigger';
      trigger.className = 'search-trigger-btn';
      trigger.setAttribute('aria-label', 'Search compendium (Ctrl+K)');
      trigger.setAttribute('title', 'Search compendium (Ctrl+K)');
      trigger.innerHTML =
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<circle cx="11" cy="11" r="8"></circle>' +
          '<line x1="21" y1="21" x2="16.65" y2="16.65"></line>' +
        '</svg>' +
        '<span class="search-trigger-label">Search</span>' +
        '<kbd class="search-trigger-kbd" aria-hidden="true">Ctrl K</kbd>';
      var themeBtn = headerActions.querySelector('[data-theme-toggle]');
      if (themeBtn) headerActions.insertBefore(trigger, themeBtn);
      else headerActions.appendChild(trigger);
    }

    var dialog = document.createElement('dialog');
    dialog.id = 'quick-search-dialog';
    dialog.className = 'quick-search-dialog';
    dialog.setAttribute('aria-labelledby', 'quick-search-title');
    dialog.innerHTML =
      '<div class="quick-search-shell">' +
        '<h2 id="quick-search-title" class="sr-only">Quick Search Compendium</h2>' +
        '<div class="quick-search-top">' +
          '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<circle cx="11" cy="11" r="8"></circle>' +
            '<line x1="21" y1="21" x2="16.65" y2="16.65"></line>' +
          '</svg>' +
          '<label for="quick-search-input" class="sr-only">Search labs, DSA chapters, C++ modules, and SOC sections</label>' +
          '<input type="search" id="quick-search-input" class="quick-search-input" placeholder="Search 26 labs, 12 DSA chapters, C++ modules, SOC queries..." autocomplete="off" spellcheck="false">' +
          '<button type="button" class="icon-btn" id="quick-search-close" aria-label="Close quick search">' +
            '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              '<line x1="18" y1="6" x2="6" y2="18"></line>' +
              '<line x1="6" y1="6" x2="18" y2="18"></line>' +
            '</svg>' +
          '</button>' +
        '</div>' +
        '<div class="quick-search-cats" id="quick-search-cats" role="group" aria-label="Filter search results by category"></div>' +
        '<ul class="quick-search-results" id="quick-search-results" role="listbox" aria-label="Search results"></ul>' +
        '<div class="quick-search-foot">' +
          '<span id="quick-search-count" role="status" aria-live="polite"></span>' +
          '<span><kbd>Up</kbd>/<kbd>Down</kbd> select &middot; <kbd>Enter</kbd> open &middot; <kbd>Esc</kbd> close</span>' +
        '</div>' +
      '</div>';
    document.body.appendChild(dialog);

    var input = document.getElementById('quick-search-input');
    var closeBtn = document.getElementById('quick-search-close');
    var catsWrap = document.getElementById('quick-search-cats');
    var resultsWrap = document.getElementById('quick-search-results');
    var countEl = document.getElementById('quick-search-count');

    var activeCategory = 'all';
    var activeIndex = 0;
    var currentResults = [];
    var lastFocused = null;

    function buildCategories() {
      catsWrap.replaceChildren();
      api.CATEGORIES.forEach(function (cat) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'quick-search-cat';
        btn.textContent = cat.label;
        btn.setAttribute('data-qs-cat', cat.id);
        btn.setAttribute('aria-pressed', cat.id === activeCategory ? 'true' : 'false');
        btn.addEventListener('click', function () {
          activeCategory = cat.id;
          activeIndex = 0;
          catsWrap.querySelectorAll('.quick-search-cat').forEach(function (el) {
            el.setAttribute('aria-pressed', el.getAttribute('data-qs-cat') === activeCategory ? 'true' : 'false');
          });
          renderResults();
          input.focus();
        });
        catsWrap.appendChild(btn);
      });
    }

    function updateActiveHighlight() {
      var links = resultsWrap.querySelectorAll('.quick-search-item');
      for (var i = 0; i < links.length; i++) {
        var isCurrent = i === activeIndex;
        links[i].classList.toggle('is-active', isCurrent);
        links[i].setAttribute('aria-selected', isCurrent ? 'true' : 'false');
        if (isCurrent && typeof links[i].scrollIntoView === 'function') {
          try {
            links[i].scrollIntoView({ block: 'nearest' });
          } catch (e) {}
        }
      }
    }

    function navigateTo(href) {
      closeModal(false);
      var currentPage = (window.location.pathname.split('/').pop() || 'index.html');
      var parts = href.split('#');
      var targetPage = parts[0] || 'index.html';
      var targetHash = parts[1] ? '#' + parts[1] : '';

      if (targetPage === currentPage && targetHash) {
        window.location.hash = targetHash;
        var targetEl = document.getElementById(parts[1]);
        if (targetEl && typeof targetEl.scrollIntoView === 'function') {
          targetEl.scrollIntoView();
        }
      } else {
        window.location.href = href;
      }
    }

    function renderResults() {
      currentResults = api.searchItems(input.value, { category: activeCategory, limit: 20 });
      if (activeIndex >= currentResults.length) activeIndex = 0;
      resultsWrap.replaceChildren();

      if (!currentResults.length) {
        var empty = document.createElement('li');
        empty.className = 'quick-search-empty';
        empty.textContent = 'No matching topics found. Try a broader term like "heap", "kmp", "pipeline", or "splunk".';
        resultsWrap.appendChild(empty);
        countEl.textContent = '0 results';
        return;
      }

      currentResults.forEach(function (item, idx) {
        var li = document.createElement('li');
        li.setAttribute('role', 'presentation');
        var a = document.createElement('a');
        a.className = 'quick-search-item' + (idx === activeIndex ? ' is-active' : '');
        a.href = item.href;
        a.setAttribute('role', 'option');
        a.setAttribute('aria-selected', idx === activeIndex ? 'true' : 'false');

        var main = document.createElement('span');
        main.className = 'quick-search-item-main';
        var title = document.createElement('span');
        title.className = 'quick-search-item-title';
        title.textContent = item.title;
        var sub = document.createElement('span');
        sub.className = 'quick-search-item-sub';
        sub.textContent = item.sub;
        main.append(title, sub);

        var cat = document.createElement('span');
        cat.className = 'quick-search-item-cat';
        cat.textContent = item.catLabel;

        a.append(main, cat);
        a.addEventListener('mouseenter', function () {
          activeIndex = idx;
          updateActiveHighlight();
        });
        a.addEventListener('click', function (ev) {
          ev.preventDefault();
          navigateTo(item.href);
        });
        li.appendChild(a);
        resultsWrap.appendChild(li);
      });

      countEl.textContent = currentResults.length + (currentResults.length === 1 ? ' result' : ' results');
    }

    function openModal() {
      lastFocused = document.activeElement;
      if (!dialog.open) {
        if (typeof dialog.showModal === 'function') dialog.showModal();
        else dialog.setAttribute('open', '');
      }
      input.value = '';
      activeIndex = 0;
      renderResults();
      input.focus();
    }

    function closeModal(restoreFocus) {
      if (dialog.open) {
        if (typeof dialog.close === 'function') dialog.close();
        else dialog.removeAttribute('open');
      }
      if (restoreFocus !== false && lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    }

    buildCategories();

    if (trigger) {
      trigger.addEventListener('click', openModal);
    }
    closeBtn.addEventListener('click', function () { closeModal(true); });
    dialog.addEventListener('click', function (ev) {
      if (ev.target === dialog) closeModal(true);
    });
    dialog.addEventListener('cancel', function (ev) {
      ev.preventDefault();
      closeModal(true);
    });

    input.addEventListener('input', function () {
      activeIndex = 0;
      renderResults();
    });

    input.addEventListener('keydown', function (ev) {
      if (!currentResults.length) return;
      if (ev.key === 'ArrowDown') {
        ev.preventDefault();
        activeIndex = (activeIndex + 1) % currentResults.length;
        updateActiveHighlight();
      } else if (ev.key === 'ArrowUp') {
        ev.preventDefault();
        activeIndex = (activeIndex - 1 + currentResults.length) % currentResults.length;
        updateActiveHighlight();
      } else if (ev.key === 'Enter') {
        ev.preventDefault();
        var picked = currentResults[activeIndex];
        if (picked) navigateTo(picked.href);
      }
    });

    document.addEventListener('keydown', function (ev) {
      if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && !ev.shiftKey && ev.key.toLowerCase() === 'k') {
        ev.preventDefault();
        if (dialog.open) closeModal(true);
        else openModal();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initQuickSearch);
  } else {
    initQuickSearch();
  }
})();
