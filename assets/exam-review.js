    (function () {
      'use strict';
      var activeTopic = 'all';
      var query = '';
      var studyMode = false;

      var cards = Array.prototype.slice.call(document.querySelectorAll('.question-card'));
      var topicBtns = Array.prototype.slice.call(document.querySelectorAll('[data-topic-filter]'));
      var searchInput = document.getElementById('exam-search');
      var studyBtn = document.getElementById('study-mode-btn');
      var statusEl = document.getElementById('exam-filter-status');
      var emptyEl = document.getElementById('exam-empty-state');

      function syncAnswerVisibility(card) {
        var hidden = studyMode && !card.classList.contains('is-revealed');
        card.querySelectorAll('.match-table td:last-child').forEach(function (cell) {
          if (hidden) cell.setAttribute('aria-hidden', 'true');
          else cell.removeAttribute('aria-hidden');
        });
        var button = card.querySelector('.reveal-btn');
        if (button) button.setAttribute('aria-expanded', card.classList.contains('is-revealed') ? 'true' : 'false');
      }

      function searchableText(card) {
        if (!studyMode || card.classList.contains('is-revealed')) return card.textContent;
        var copy = card.cloneNode(true);
        copy.querySelectorAll('.explanation, .numerical-answer, .match-table td:last-child').forEach(function (el) {
          el.remove();
        });
        return copy.textContent;
      }

      function applyFilters() {
        var visible = 0;
        var q = query.trim().toLowerCase();
        for (var i = 0; i < cards.length; i++) {
          var card = cards[i];
          var topic = card.getAttribute('data-topic') || '';
          var matchTopic = activeTopic === 'all' || topic === activeTopic;
          var matchQuery = !q || searchableText(card).toLowerCase().indexOf(q) !== -1;
          var show = matchTopic && matchQuery;
          card.hidden = !show;
          if (show) visible++;
        }
        if (statusEl) {
          statusEl.textContent = 'Showing ' + visible + ' of ' + cards.length + ' questions';
        }
        if (emptyEl) {
          emptyEl.hidden = visible > 0;
        }
      }

      for (var t = 0; t < topicBtns.length; t++) {
        topicBtns[t].addEventListener('click', function () {
          activeTopic = this.getAttribute('data-topic-filter') || 'all';
          for (var k = 0; k < topicBtns.length; k++) {
            topicBtns[k].setAttribute('aria-pressed', topicBtns[k] === this ? 'true' : 'false');
          }
          applyFilters();
        });
      }

      if (searchInput) {
        searchInput.addEventListener('input', function () {
          query = this.value || '';
          applyFilters();
        });
      }

      if (studyBtn) {
        studyBtn.addEventListener('click', function () {
          studyMode = !studyMode;
          document.body.classList.toggle('study-mode', studyMode);
          studyBtn.setAttribute('aria-pressed', studyMode ? 'true' : 'false');
          studyBtn.textContent = studyMode ? 'Self-Test Mode: On' : 'Self-Test Mode: Off';
          for (var i = 0; i < cards.length; i++) {
            cards[i].classList.remove('is-revealed');
            syncAnswerVisibility(cards[i]);
          }
          applyFilters();
        });
      }

      for (var c = 0; c < cards.length; c++) {
        (function (card) {
          var btn = card.querySelector('.reveal-btn');
          if (!btn) return;
          var explanation = card.querySelector('.explanation');
          if (explanation) {
            explanation.id = 'exam-explanation-' + (c + 1);
            btn.setAttribute('aria-controls', explanation.id);
          }
          syncAnswerVisibility(card);
          btn.addEventListener('click', function () {
            card.classList.add('is-revealed');
            syncAnswerVisibility(card);
            applyFilters();
            var heading = card.querySelector('.explanation h3');
            if (heading) {
              heading.setAttribute('tabindex', '-1');
              heading.focus();
            }
          });
        })(cards[c]);
      }

      // Compute exact topic counts dynamically and align labels with the shared catalog
      var catalogLabels = { all: 'All' };
      var sharedTopics = window.compendiumSearch && Array.isArray(window.compendiumSearch.EXAM_TOPICS)
        ? window.compendiumSearch.EXAM_TOPICS
        : [];
      for (var st = 0; st < sharedTopics.length; st++) {
        catalogLabels[sharedTopics[st].id] = sharedTopics[st].label;
      }
      var counts = { all: cards.length };
      for (var j = 0; j < cards.length; j++) {
        var tp = cards[j].getAttribute('data-topic') || '';
        counts[tp] = (counts[tp] || 0) + 1;
      }
      for (var b = 0; b < topicBtns.length; b++) {
        var key = topicBtns[b].getAttribute('data-topic-filter');
        var label = catalogLabels[key] || topicBtns[b].textContent.replace(/\s*\(\d+\)$/, '');
        topicBtns[b].textContent = label + ' (' + (counts[key] || 0) + ')';
      }

      try {
        var params = new URLSearchParams(window.location.search);
        var requestedTopic = params.get('topic');
        if (requestedTopic && requestedTopic !== 'all') {
          for (var tb = 0; tb < topicBtns.length; tb++) {
            if (topicBtns[tb].getAttribute('data-topic-filter') === requestedTopic) {
              topicBtns[tb].click();
              break;
            }
          }
        }
        if (params.get('mode') === 'selftest' && studyBtn && !studyMode) {
          studyBtn.click();
        }
      } catch (_) {}
    })();
