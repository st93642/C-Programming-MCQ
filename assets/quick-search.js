/* ==========================================================================
   Cross-Page Quick Search Command Palette (Ctrl+K / Cmd+K)
   Classic static script (works over file:// and HTTP, zero dependencies).
   Implements ARIA combobox + listbox with aria-activedescendant so keyboard
   navigation keeps focus in the search box without adding 20 extra Tab stops.
   ========================================================================== */
(function () {
  'use strict';

  function initQuickSearch() {
    var api = window.compendiumSearch;
    if (!api || document.getElementById('quick-search-dialog')) return;

    var isFileProtocol = window.location.protocol === 'file:';
    var headerActions = document.querySelector('.site-header .header-actions');
    var trigger = null;

    if (headerActions) {
      trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.id = 'quick-search-trigger';
      trigger.className = 'search-trigger-btn';
      trigger.setAttribute('aria-label', 'Search compendium (Ctrl+K)');
      trigger.setAttribute('title', 'Search compendium (Ctrl+K)');
      trigger.setAttribute('aria-haspopup', 'dialog');
      trigger.setAttribute('aria-controls', 'quick-search-dialog');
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
    dialog.setAttribute('aria-describedby', 'quick-search-scope');
    dialog.innerHTML =
      '<div class="quick-search-shell">' +
        '<h2 id="quick-search-title" class="sr-only">Quick Search Compendium</h2>' +
        '<div class="quick-search-top">' +
          '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<circle cx="11" cy="11" r="8"></circle>' +
            '<line x1="21" y1="21" x2="16.65" y2="16.65"></line>' +
          '</svg>' +
          '<label for="quick-search-input" class="sr-only">Search labs, exercises, DSA chapters, C++ modules, and SOC sections</label>' +
          '<input type="search" id="quick-search-input" class="quick-search-input" role="combobox" aria-autocomplete="list" aria-expanded="true" aria-controls="quick-search-results" placeholder="Search ' + api.ITEMS.length + ' topics: labs, guided exercises, DSA, C++, SOC..." autocomplete="off" spellcheck="false">' +
          '<button type="button" class="icon-btn" id="quick-search-close" aria-label="Close quick search">' +
            '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              '<line x1="18" y1="6" x2="6" y2="18"></line>' +
              '<line x1="6" y1="6" x2="18" y2="18"></line>' +
            '</svg>' +
          '</button>' +
        '</div>' +
        '<p id="quick-search-scope" class="quick-search-scope">' +
          'Searches hubs, 26 labs, guided exercises, 12 DSA chapters, C++17 and Systems modules, and 20 SOC sections.' +
          (isFileProtocol ? ' Items marked Requires local server need npm start.' : '') +
        '</p>' +
        '<div class="quick-search-cats" id="quick-search-cats" role="group" aria-label="Filter search results by category"></div>' +
        '<ul class="quick-search-results" id="quick-search-results" role="listbox" aria-label="Search results"></ul>' +
        '<div class="quick-search-foot">' +
          '<span id="quick-search-count" role="status" aria-live="polite"></span>' +
          '<span class="quick-search-foot-right">' +
            '<button type="button" class="quick-search-glossary-btn" id="quick-search-glossary-btn">Plain-English Glossary</button>' +
            '<span><kbd>Up</kbd>/<kbd>Down</kbd> select &middot; <kbd>Enter</kbd> open &middot; <kbd>Esc</kbd> close</span>' +
          '</span>' +
        '</div>' +
      '</div>';
    document.body.appendChild(dialog);
    var glossaryBtn = document.getElementById('quick-search-glossary-btn');
    if (glossaryBtn) {
      glossaryBtn.addEventListener('click', function () {
        var currentQuery = input ? input.value.trim() : '';
        if (dialog.open) dialog.close();
        if (window.compendiumGlossary && typeof window.compendiumGlossary.open === 'function') {
          window.compendiumGlossary.open({ query: currentQuery });
        }
      });
    }

    var input = document.getElementById('quick-search-input');
    var closeBtn = document.getElementById('quick-search-close');
    var catsWrap = document.getElementById('quick-search-cats');
    var resultsWrap = document.getElementById('quick-search-results');
    var countEl = document.getElementById('quick-search-count');

    var activeCategory = 'all';
    var activeIndex = 0;
    var currentResults = [];
    var lastFocused = null;
    var DISPLAY_LIMIT = 20;

    function activeCategoryLabel() {
      for (var i = 0; i < api.CATEGORIES.length; i++) {
        if (api.CATEGORIES[i].id === activeCategory) return api.CATEGORIES[i].label;
      }
      return 'All';
    }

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
      var activeId = '';
      for (var i = 0; i < links.length; i++) {
        var isCurrent = i === activeIndex;
        links[i].classList.toggle('is-active', isCurrent);
        links[i].setAttribute('aria-selected', isCurrent ? 'true' : 'false');
        if (isCurrent) {
          activeId = links[i].id;
          if (typeof links[i].scrollIntoView === 'function') {
            try {
              links[i].scrollIntoView({ block: 'nearest' });
            } catch (e) {}
          }
        }
      }
      if (activeId) {
        input.setAttribute('aria-activedescendant', activeId);
      } else {
        input.removeAttribute('aria-activedescendant');
      }
    }

    function dispatchSamePageHash(targetHash) {
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      } else {
        try {
          window.dispatchEvent(new HashChangeEvent('hashchange', {
            oldURL: window.location.href,
            newURL: window.location.href
          }));
        } catch (e) {
          window.dispatchEvent(new Event('hashchange'));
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
        dispatchSamePageHash(targetHash);
      } else {
        window.location.href = href;
      }
    }

    function formatCountMessage(meta) {
      var scopeText = activeCategory === 'all'
        ? 'across ' + meta.totalCatalog + ' topics'
        : 'in ' + activeCategoryLabel() + ' (' + meta.totalInCategory + ' topics)';

      if (!meta.totalMatches) {
        return '0 matches ' + scopeText;
      }
      if (!meta.hasQuery) {
        if (meta.truncated) {
          return 'Showing ' + meta.items.length + ' of ' + meta.totalMatches + ' topics ' + scopeText + ' · Type to search all ' + meta.totalMatches;
        }
        return 'Showing all ' + meta.items.length + ' topics ' + scopeText;
      }
      if (meta.truncated) {
        return 'Showing top ' + meta.items.length + ' of ' + meta.totalMatches + ' matches · Refine query to narrow';
      }
      return meta.totalMatches + (meta.totalMatches === 1 ? ' match ' : ' matches ') + scopeText;
    }

    function renderResults() {
      var meta = typeof api.searchWithMeta === 'function'
        ? api.searchWithMeta(input.value, { category: activeCategory, limit: DISPLAY_LIMIT })
        : {
            items: api.searchItems(input.value, { category: activeCategory, limit: DISPLAY_LIMIT }),
            totalMatches: 0,
            totalInCategory: api.ITEMS.length,
            totalCatalog: api.ITEMS.length,
            truncated: false,
            hasQuery: Boolean(input.value.trim())
          };
      currentResults = meta.items;
      if (activeIndex >= currentResults.length) activeIndex = 0;
      resultsWrap.replaceChildren();

      if (!currentResults.length) {
        input.removeAttribute('aria-activedescendant');
        var empty = document.createElement('li');
        empty.className = 'quick-search-empty';
        empty.textContent = 'No matching topics found. Try "8-bit addition", "short circuit", "kmp", "allocator", "pipeline", or "sentinel".';
        resultsWrap.appendChild(empty);
        countEl.textContent = formatCountMessage(meta);
        return;
      }

      currentResults.forEach(function (item, idx) {
        var li = document.createElement('li');
        li.setAttribute('role', 'presentation');
        var a = document.createElement('a');
        a.id = 'quick-search-opt-' + idx;
        a.className = 'quick-search-item' + (idx === activeIndex ? ' is-active' : '');
        a.href = item.href;
        a.tabIndex = -1;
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

        var badges = document.createElement('span');
        badges.className = 'quick-search-item-badges';

        if (isFileProtocol && item.requiresServer) {
          var serverCue = document.createElement('span');
          serverCue.className = 'quick-search-server-cue';
          serverCue.textContent = 'Requires local server';
          badges.appendChild(serverCue);
        }

        var cat = document.createElement('span');
        cat.className = 'quick-search-item-cat';
        cat.textContent = item.catLabel;
        badges.appendChild(cat);

        a.append(main, badges);
        a.addEventListener('mouseenter', function () {
          activeIndex = idx;
          updateActiveHighlight();
        });
        a.addEventListener('click', function (ev) {
          if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button !== 0) {
            return;
          }
          ev.preventDefault();
          navigateTo(item.href);
        });
        li.appendChild(a);
        resultsWrap.appendChild(li);
      });

      updateActiveHighlight();
      countEl.textContent = formatCountMessage(meta);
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
      if (restoreFocus !== false) {
        var target = lastFocused && document.contains(lastFocused) && typeof lastFocused.focus === 'function'
          ? lastFocused
          : trigger;
        if (target && typeof target.focus === 'function') {
          target.focus();
        }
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
      if (ev.key === 'Escape') {
        ev.preventDefault();
        closeModal(true);
        return;
      }
      if (!currentResults.length) return;
      if (ev.key === 'ArrowDown') {
        ev.preventDefault();
        activeIndex = (activeIndex + 1) % currentResults.length;
        updateActiveHighlight();
      } else if (ev.key === 'ArrowUp') {
        ev.preventDefault();
        activeIndex = (activeIndex - 1 + currentResults.length) % currentResults.length;
        updateActiveHighlight();
      } else if (ev.key === 'Home') {
        ev.preventDefault();
        activeIndex = 0;
        updateActiveHighlight();
      } else if (ev.key === 'End') {
        ev.preventDefault();
        activeIndex = currentResults.length - 1;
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
