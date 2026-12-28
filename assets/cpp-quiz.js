    (function () {
      'use strict';

      var STORAGE_KEY = 'mcq-cpp-quiz-state-v1';
      var RESULTS_PAGE_SIZE = 50;
      var GRID_PAGE_SIZE = 100;
      var Q = window.mcqQuiz;

      function loadQuizData() {
        var data = window.__CPP_QUIZ_DATA__;
        return Array.isArray(data) ? data : [];
      }

      var quizData = loadQuizData();
      var total = quizData.length;

      function defaultState() {
        return {
          version: 1,
          seed: Q.generateSeed(),
          currentQuestion: 0,
          userAnswers: {},
          checked: {},
          timeElapsed: 0,
          isTimerRunning: true,
          submitted: false,
          categoryFilter: 'all',
          statusFilter: 'all'
        };
      }

      function sanitizeState(raw) {
        var base = defaultState();
        if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
          return base;
        }
        if (typeof raw.seed === 'number' && isFinite(raw.seed) && raw.seed > 0) {
          base.seed = Math.floor(raw.seed);
        }
        if (typeof raw.currentQuestion === 'number' && isFinite(raw.currentQuestion)) {
          base.currentQuestion = Math.max(0, Math.min(total - 1, Math.floor(raw.currentQuestion)));
        }
        if (typeof raw.timeElapsed === 'number' && isFinite(raw.timeElapsed) && raw.timeElapsed >= 0) {
          base.timeElapsed = Math.floor(raw.timeElapsed);
        }
        base.submitted = Boolean(raw.submitted);
        if (typeof raw.isTimerRunning === 'boolean') base.isTimerRunning = raw.isTimerRunning && !base.submitted;

        var categories = getCategories();
        if (typeof raw.categoryFilter === 'string' &&
            (raw.categoryFilter === 'all' || categories.indexOf(raw.categoryFilter) !== -1)) {
          base.categoryFilter = raw.categoryFilter;
        }
        var validStatuses = ['all', 'unanswered', 'answered', 'checked', 'incorrect'];
        if (typeof raw.statusFilter === 'string' && validStatuses.indexOf(raw.statusFilter) !== -1) {
          base.statusFilter = raw.statusFilter;
        }

        if (raw.userAnswers && typeof raw.userAnswers === 'object' && !Array.isArray(raw.userAnswers)) {
          var keys = Object.keys(raw.userAnswers);
          for (var i = 0; i < keys.length; i++) {
            var idx = Number(keys[i]);
            if (!Number.isInteger(idx) || idx < 0 || idx >= total) continue;
            var q = quizData[idx];
            var val = raw.userAnswers[keys[i]];
            if (q.type === 'shortanswer' || !q.options.length) {
              if (typeof val === 'string' && val.trim().length > 0) {
                base.userAnswers[idx] = val;
              }
            } else if (q.type === 'multiple') {
              // Older versions represented "All of the above" as a single choice.
              if (q.legacyAllAbove && Number.isInteger(val) && val >= 0 && val < q.options.length) {
                base.userAnswers[idx] = val === (q.legacyCorrect ?? 3) ? q.correct.slice() : [val];
                continue;
              }
              if (Array.isArray(val)) {
                var cleanArr = [];
                for (var j = 0; j < val.length; j++) {
                  var oi = Number(val[j]);
                  if (Number.isInteger(oi) && oi >= 0 && oi < q.options.length && cleanArr.indexOf(oi) === -1) {
                    cleanArr.push(oi);
                  }
                }
                if (cleanArr.length > 0) base.userAnswers[idx] = cleanArr;
              }
            } else {
              if (typeof val === 'number' && Number.isInteger(val) && val >= 0 && val < q.options.length) {
                base.userAnswers[idx] = val;
              }
            }
          }
        }

        if (raw.checked && typeof raw.checked === 'object' && !Array.isArray(raw.checked)) {
          var cKeys = Object.keys(raw.checked);
          for (var k = 0; k < cKeys.length; k++) {
            var ci = Number(cKeys[k]);
            if (Number.isInteger(ci) && ci >= 0 && ci < total && raw.checked[cKeys[k]] === true) {
              base.checked[ci] = true;
            }
          }
        }

        return base;
      }

      function getCategories() {
        var seen = {};
        var list = [];
        for (var i = 0; i < quizData.length; i++) {
          var c = quizData[i].category;
          if (!seen[c]) {
            seen[c] = true;
            list.push(c);
          }
        }
        list.sort();
        return list;
      }

      var storageGuard = window.quizStorageGuard.create(STORAGE_KEY);
      var state = sanitizeState(window.quizProgress.decode(Q.safeStorageGet(STORAGE_KEY), quizData, 'cpp'));
      var requestedId = new URLSearchParams(window.location.search).get('question');
      var requestedCategory = new URLSearchParams(window.location.search).get('category');
      if (requestedCategory && getCategories().includes(requestedCategory)) {
        state.categoryFilter = requestedCategory;
        state.statusFilter = 'all';
        state.submitted = false;
        var firstInCategory = quizData.findIndex(function (q) { return q.category === requestedCategory; });
        if (firstInCategory >= 0) state.currentQuestion = firstInCategory;
      }
      var requestedIndex = quizData.findIndex(function (q) { return q.id === requestedId; });
      if (requestedIndex >= 0) {
        state.currentQuestion = requestedIndex;
        state.categoryFilter = 'all';
        state.statusFilter = 'all';
        state.submitted = false;
      }
      var shuffleCache = {};
      var isTimerRunning = state.isTimerRunning && !state.submitted;
      var modulePausedTimer = false;
      var timerInterval = null;
      var resultFilter = 'all';
      var resultsShownCount = RESULTS_PAGE_SIZE;

      function saveState() {
        storageGuard.save(window.quizProgress.encode(state, quizData, 'cpp'));
      }

      function getOrder(qIndex) {
        if (!shuffleCache[qIndex]) {
          shuffleCache[qIndex] = Q.getShuffledOrder(quizData[qIndex].options, state.seed, window.quizProgress.shuffleIndex(quizData[qIndex].id));
        }
        return shuffleCache[qIndex];
      }

      function getUserAnswer(qIndex) {
        return Object.prototype.hasOwnProperty.call(state.userAnswers, qIndex)
          ? state.userAnswers[qIndex]
          : null;
      }

      function setUserAnswer(qIndex, value) {
        var q = quizData[qIndex];
        if (!Q.isAnswered(value, q)) {
          delete state.userAnswers[qIndex];
        } else {
          state.userAnswers[qIndex] = value;
        }
      }

      function isChecked(qIndex) {
        return state.checked[qIndex] === true;
      }

      function countStats() {
        var answered = 0;
        var checked = 0;
        var checkedCorrect = 0;
        var totalCorrect = 0;
        for (var i = 0; i < total; i++) {
          var ans = getUserAnswer(i);
          var hasAns = Q.isAnswered(ans, quizData[i]);
          if (hasAns) answered++;
          var right = hasAns && Q.evaluateAnswer(ans, quizData[i]);
          if (right) totalCorrect++;
          if (isChecked(i)) {
            checked++;
            if (right) checkedCorrect++;
          }
        }
        return {
          answered: answered,
          unanswered: total - answered,
          checked: checked,
          checkedCorrect: checkedCorrect,
          totalCorrect: totalCorrect
        };
      }

      function matchesFilters(idx) {
        var q = quizData[idx];
        if (state.categoryFilter !== 'all' && q.category !== state.categoryFilter) {
          return false;
        }
        var sf = state.statusFilter;
        if (sf === 'all') return true;
        var ans = getUserAnswer(idx);
        var hasAns = Q.isAnswered(ans, q);
        if (sf === 'unanswered') return !hasAns;
        if (sf === 'answered') return hasAns;
        if (sf === 'checked') return isChecked(idx);
        if (sf === 'incorrect') return isChecked(idx) && !Q.evaluateAnswer(ans, q);
        return true;
      }

      function getFilteredIndices() {
        var out = [];
        for (var i = 0; i < total; i++) {
          if (matchesFilters(i)) out.push(i);
        }
        return out;
      }

      function formatTime(secs) {
        var mins = Math.floor(secs / 60);
        var rem = secs % 60;
        return String(mins).padStart(2, '0') + ':' + String(rem).padStart(2, '0');
      }

      function formatAnswerSummary(val, q) {
        if (!Q.isAnswered(val, q)) return 'No answer';
        if (q.type === 'shortanswer' || !q.options.length) {
          return Q.escapeHtml(val);
        }
        if (q.type === 'multiple') {
          var arr = Array.isArray(val) ? val : [val];
          return arr.map(function (i) {
            return Q.escapeHtml(q.options[i] !== undefined ? q.options[i] : String(i));
          }).join(', ');
        }
        return Q.escapeHtml(q.options[val] !== undefined ? q.options[val] : String(val));
      }

      function formatCorrectAnswerHtml(q, labelPrefix) {
        var lbl = labelPrefix || 'Correct answer code snippet';
        if (q.type === 'shortanswer' || !q.options.length) {
          var accepted = Q.getAcceptedShortAnswers(q);
          return accepted.map(function (a) { return '<code>' + Q.escapeHtml(a) + '</code>'; }).join(' or ');
        }
        if (q.type === 'multiple') {
          var arr = Array.isArray(q.correct) ? q.correct : [q.correct];
          return arr.map(function (i) {
            return Q.formatOptionText(q.options[i], lbl);
          }).join(' ; ');
        }
        return Q.formatOptionText(q.options[q.correct], lbl);
      }

      document.addEventListener('DOMContentLoaded', function () {
        var questionsContainer = document.getElementById('questions-container');
        var quizView = document.getElementById('quiz-view');
        var resultsContainer = document.getElementById('results-container');
        var questionNav = document.getElementById('question-nav');
        var gridEmptyMsg = document.getElementById('grid-empty-msg');
        var prevBtn = document.getElementById('prev-btn');
        var nextBtn = document.getElementById('next-btn');
        var submitBtn = document.getElementById('submit-btn');
        var resetBtn = document.getElementById('reset-btn');
        var toggleTimerBtn = document.getElementById('toggle-timer-btn');
        var timerEl = document.getElementById('timer');
        var topAnsweredBadge = document.getElementById('top-answered-badge');
        var progressStat = document.getElementById('progress-stat');
        var progressBar = document.getElementById('progress-bar');
        var progressFill = document.getElementById('progress-fill');
        var progressCaption = document.getElementById('progress-caption');
        var categorySelect = document.getElementById('category-filter');
        var statusSelect = document.getElementById('status-filter');
        var jumpForm = document.getElementById('jump-form');
        var jumpInput = document.getElementById('jump-input');
        var filterNotice = document.getElementById('filter-notice');
        var filterNoticeText = document.getElementById('filter-notice-text');
        var clearFiltersBtn = document.getElementById('clear-filters-btn');
        var submitDialog = document.getElementById('submit-dialog');
        var submitDialogSummary = document.getElementById('submit-dialog-summary');
        var confirmSubmitBtn = document.getElementById('confirm-submit-btn');
        var resetDialog = document.getElementById('reset-dialog');
        var confirmResetBtn = document.getElementById('confirm-reset-btn');
        var retakeBtn = document.getElementById('retake-btn');
        var reviewBackBtn = document.getElementById('review-back-btn');
        var resultsList = document.getElementById('results-list');
        var resultsPager = document.getElementById('results-pager');
        var scoreEl = document.getElementById('score');
        var scoreDetailsEl = document.getElementById('score-details');
        var resultsStatsEl = document.getElementById('results-stats');

        var drawer = Q.initSidebarDrawer({
          sidebarId: 'sidebar',
          backdropId: 'sidebar-backdrop',
          closeId: 'sidebar-close'
        });

        var roving = Q.setupRovingTabindex(questionNav, '.q-nav-btn');

        // Populate categories dropdown
        var catCounts = {};
        for (var ci = 0; ci < total; ci++) {
          var cname = quizData[ci].category;
          catCounts[cname] = (catCounts[cname] || 0) + 1;
        }
        var categories = getCategories();
        var catFrag = document.createDocumentFragment();
        for (var cj = 0; cj < categories.length; cj++) {
          var cat = categories[cj];
          var opt = document.createElement('option');
          opt.value = cat;
          opt.textContent = cat + ' (' + catCounts[cat] + ')';
          catFrag.appendChild(opt);
        }
        categorySelect.appendChild(catFrag);
        categorySelect.value = state.categoryFilter;
        statusSelect.value = state.statusFilter;

        // Keep the number grid bounded while preserving the original question order.
        var navButtons = [];
        var navIndices = [], navPage = 0;
        var gridPages = document.getElementById('question-grid-pages');
        var gridStatus = document.getElementById('question-grid-status');
        var gridPrev = document.getElementById('question-grid-prev');
        var gridNext = document.getElementById('question-grid-next');

        function buildNavPage(indices) {
          if (indices.length === navIndices.length && indices.every(function (idx, i) { return idx === navIndices[i]; })) return;
          navIndices = indices;
          navButtons = [];
          var fragment = document.createDocumentFragment();
          indices.forEach(function (idx) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'q-nav-btn';
            btn.textContent = String(idx + 1);
            btn.setAttribute('data-q-index', String(idx));
            btn.setAttribute('aria-label', 'Go to question ' + (idx + 1));
            btn.setAttribute('tabindex', idx === state.currentQuestion ? '0' : '-1');
            fragment.appendChild(btn);
            navButtons[idx] = btn;
          });
          questionNav.replaceChildren(fragment);
        }

        gridPrev.addEventListener('click', function () { navPage--; updateAllNavStates(false); });
        gridNext.addEventListener('click', function () { navPage++; updateAllNavStates(false); });

        // Event delegation for grid clicks
        questionNav.addEventListener('click', function (ev) {
          var target = ev.target && typeof ev.target.closest === 'function'
            ? ev.target.closest('.q-nav-btn')
            : null;
          if (!target) return;
          var idx = Number(target.getAttribute('data-q-index'));
          if (Number.isInteger(idx) && idx >= 0 && idx < total) {
            goToQuestion(idx);
            if (drawer.isMobile()) {
              drawer.close(false);
              var heading = document.getElementById('active-question-text');
              if (heading) { heading.tabIndex = -1; heading.focus(); }
            }
          }
        });

        function updateProgressUI() {
          var stats = countStats();
          var pct = total > 0 ? Math.round((stats.answered / total) * 100) : 0;
          topAnsweredBadge.textContent = stats.answered + ' / ' + total + ' answered';
          progressStat.textContent = stats.answered + ' / ' + total + ' (' + pct + '%)';
          progressFill.style.width = pct + '%';
          progressBar.setAttribute('aria-valuenow', String(stats.answered));
          progressBar.setAttribute('aria-valuemax', String(total));
          progressCaption.textContent = stats.checked + ' checked, ' + stats.checkedCorrect + ' correct';
        }

        function updateNavButtonState(idx) {
          var btn = navButtons[idx];
          if (!btn) return;
          var q = quizData[idx];
          var ans = getUserAnswer(idx);
          var hasAns = Q.isAnswered(ans, q);
          var checked = isChecked(idx);
          var isActive = idx === state.currentQuestion;
          var visible = matchesFilters(idx);

          btn.hidden = !visible;
          btn.classList.toggle('is-active', isActive);
          btn.classList.toggle('is-answered', hasAns && !checked);
          btn.classList.toggle('is-correct', checked && hasAns && Q.evaluateAnswer(ans, q));
          btn.classList.toggle('is-incorrect', checked && (!hasAns || !Q.evaluateAnswer(ans, q)));
          if (isActive) btn.setAttribute('aria-current', 'true');
          else btn.removeAttribute('aria-current');

          var desc = 'Question ' + (idx + 1);
          if (checked && hasAns) {
            desc += Q.evaluateAnswer(ans, q) ? ' (checked correct)' : ' (checked incorrect)';
          } else if (hasAns) {
            desc += ' (answered)';
          }
          btn.setAttribute('aria-label', desc);
        }

        function updateAllNavStates(followCurrent) {
          var filtered = getFilteredIndices();
          var pageCount = Math.max(1, Math.ceil(filtered.length / GRID_PAGE_SIZE));
          if (followCurrent !== false) {
            var currentPosition = filtered.indexOf(state.currentQuestion);
            if (currentPosition >= 0) navPage = Math.floor(currentPosition / GRID_PAGE_SIZE);
          }
          navPage = Math.max(0, Math.min(navPage, pageCount - 1));
          var first = navPage * GRID_PAGE_SIZE;
          buildNavPage(filtered.slice(first, first + GRID_PAGE_SIZE));
          navIndices.forEach(updateNavButtonState);
          gridPages.hidden = pageCount <= 1;
          gridPrev.disabled = navPage === 0;
          gridNext.disabled = navPage === pageCount - 1;
          var label = filtered.length ? 'Showing ' + (first + 1) + '–' +
            Math.min(first + GRID_PAGE_SIZE, filtered.length) + ' of ' + filtered.length : 'No numbers';
          if (gridStatus.textContent !== label) gridStatus.textContent = label;
          var visibleCount = filtered.length;
          gridEmptyMsg.hidden = visibleCount > 0;
          roving.sync(navButtons[state.currentQuestion]);

          var activeBtn = navButtons[state.currentQuestion];
          if (activeBtn && !activeBtn.hidden && typeof activeBtn.scrollIntoView === 'function') {
            activeBtn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
          }

          var isFiltered = state.categoryFilter !== 'all' || state.statusFilter !== 'all';
          if (isFiltered) {
            filterNotice.hidden = false;
            filterNoticeText.textContent = 'Showing ' + visibleCount + ' of ' + total + ' questions matching active filters.';
          } else {
            filterNotice.hidden = true;
          }
        }

        function refreshAnswerInGrid(idx) {
          if (state.statusFilter === 'all') updateNavButtonState(idx);
          else updateAllNavStates(false);
        }

        function updatePrevNext() {
          var filtered = getFilteredIndices();
          var pos = filtered.indexOf(state.currentQuestion);
          if (pos === -1) {
            prevBtn.disabled = state.currentQuestion <= 0;
            nextBtn.disabled = state.currentQuestion >= total - 1;
          } else {
            prevBtn.disabled = pos <= 0;
            nextBtn.disabled = pos >= filtered.length - 1;
          }
        }

        function renderFeedback(qIndex, feedbackDiv, checkBtn) {
          if (!feedbackDiv) return;
          var q = quizData[qIndex];
          var userAns = getUserAnswer(qIndex);

          if (!Q.isAnswered(userAns, q)) {
            feedbackDiv.innerHTML = '<span class="callout-label">Notice</span><strong>Please provide an answer first.</strong>';
            feedbackDiv.className = 'callout callout-note answer-feedback show';
            return;
          }

          var isCorrect = Q.evaluateAnswer(userAns, q);
          var html = '';
          if (isCorrect) {
            html = '<span class="callout-label">Result</span><strong>Correct!</strong>';
            feedbackDiv.className = 'callout callout-success answer-feedback show';
          } else {
            html = '<span class="callout-label">Result</span><strong>Incorrect</strong>' +
              '<div style="margin-top: 0.45rem;">Correct answer: <strong>' + formatCorrectAnswerHtml(q, 'Question ' + (qIndex + 1) + ' correct answer code snippet') + '</strong></div>';
            feedbackDiv.className = 'callout callout-error answer-feedback show';
          }

          if (q.explanation) {
            html += '<div class="explanation"><strong>Explanation:</strong> ' + Q.formatExplanation(q.explanation) + '</div>';
          }

          feedbackDiv.innerHTML = html;
          if (checkBtn) {
            checkBtn.textContent = 'Answer Checked';
          }
          highlightOptionStates(qIndex);
        }

        function highlightOptionStates(qIndex) {
          var q = quizData[qIndex];
          if (q.type === 'shortanswer' || !q.options.length) return;
          var userAns = getUserAnswer(qIndex);
          var checked = isChecked(qIndex);
          var expected = Array.isArray(q.correct) ? q.correct : [q.correct];
          var labels = questionsContainer.querySelectorAll('.option[data-orig-idx]');

          for (var i = 0; i < labels.length; i++) {
            var label = labels[i];
            var origIdx = Number(label.getAttribute('data-orig-idx'));
            var selected = q.type === 'multiple'
              ? (Array.isArray(userAns) && userAns.indexOf(origIdx) !== -1)
              : (userAns === origIdx);

            label.classList.toggle('is-selected', selected);
            label.classList.toggle('correct', checked && expected.indexOf(origIdx) !== -1);
            label.classList.toggle('incorrect', checked && selected && expected.indexOf(origIdx) === -1);
          }
        }

        function renderQuestion() {
          var qIndex = state.currentQuestion;
          var q = quizData[qIndex];
          var userAns = getUserAnswer(qIndex);

          var wrapper = document.createElement('div');

          // Card header
          var header = document.createElement('div');
          header.className = 'card-header';

          var metaRow = document.createElement('div');
          metaRow.className = 'card-meta-row';

          var kicker = document.createElement('span');
          kicker.className = 'kicker';
          kicker.textContent = 'Question ' + (qIndex + 1) + ' of ' + total;
          metaRow.appendChild(kicker);

          var badgeWrap = document.createElement('div');
          badgeWrap.style.display = 'flex';
          badgeWrap.style.flexWrap = 'wrap';
          badgeWrap.style.gap = '0.35rem';

          var catBadge = document.createElement('span');
          catBadge.className = 'badge';
          catBadge.textContent = q.category;
          badgeWrap.appendChild(catBadge);

          if (q.type === 'multiple') {
            var multiBadge = document.createElement('span');
            multiBadge.className = 'badge badge-accent';
            multiBadge.textContent = 'Select all that apply';
            badgeWrap.appendChild(multiBadge);
          } else if (q.type === 'shortanswer') {
            var saBadge = document.createElement('span');
            saBadge.className = 'badge badge-accent';
            saBadge.textContent = 'Short answer';
            badgeWrap.appendChild(saBadge);
          }

          metaRow.appendChild(badgeWrap);
          header.appendChild(metaRow);

          var qText = document.createElement('div');
          qText.className = 'question-text';
          qText.id = 'active-question-text';
          qText.innerHTML = Q.formatQuestionText(q.question, 'Question ' + (qIndex + 1) + ' code snippet');
          header.appendChild(qText);

          if (q.type === 'multiple') {
            var hint = document.createElement('p');
            hint.className = 'question-hint';
            hint.textContent = 'Choose every correct option, then select Check Answer.';
            header.appendChild(hint);
          }

          wrapper.appendChild(header);

          // Options or short-answer input
          if (q.type === 'shortanswer' || !q.options.length) {
            var saWrap = document.createElement('div');
            saWrap.className = 'short-answer-wrap';

            var saId = 'short-answer-' + qIndex;
            var saLabel = document.createElement('label');
            saLabel.setAttribute('for', saId);
            saLabel.textContent = 'Your answer';
            saWrap.appendChild(saLabel);

            var saInput = document.createElement('input');
            saInput.type = 'text';
            saInput.id = saId;
            saInput.autocomplete = 'off';
            saInput.placeholder = 'Type your answer here...';
            saInput.value = typeof userAns === 'string' ? userAns : '';
            saInput.addEventListener('input', function (ev) {
              setUserAnswer(qIndex, ev.target.value);
              if (isChecked(qIndex)) {
                delete state.checked[qIndex];
                var fb = document.getElementById('answer-feedback-' + qIndex);
                if (fb) {
                  fb.className = 'answer-feedback';
                  fb.innerHTML = '';
                }
                var cb = document.getElementById('check-answer-btn');
                if (cb) cb.textContent = 'Check Answer';
              }
              refreshAnswerInGrid(qIndex);
              updateProgressUI();
              saveState();
            });
            saWrap.appendChild(saInput);
            wrapper.appendChild(saWrap);
          } else {
            var fieldset = document.createElement('fieldset');
            fieldset.className = 'options-fieldset';

            var legend = document.createElement('legend');
            legend.className = 'sr-only';
            legend.textContent = 'Options for question ' + (qIndex + 1);
            fieldset.appendChild(legend);

            var optionsDiv = document.createElement('div');
            optionsDiv.className = 'options';

            var order = getOrder(qIndex);
            var isMulti = q.type === 'multiple';

            for (var di = 0; di < order.length; di++) {
              (function (displayIdx, origIdx) {
                var optText = q.options[origIdx];
                var label = document.createElement('label');
                label.className = 'option';
                label.setAttribute('data-orig-idx', String(origIdx));

                var input = document.createElement('input');
                input.type = isMulti ? 'checkbox' : 'radio';
                input.name = 'question-' + qIndex;
                input.value = String(origIdx);
                input.checked = isMulti
                  ? (Array.isArray(userAns) && userAns.indexOf(origIdx) !== -1)
                  : (userAns === origIdx);

                // In-place state update: never destroys DOM, so focus is always preserved
                input.addEventListener('change', function () {
                  if (isMulti) {
                    var current = getUserAnswer(qIndex);
                    var next = Array.isArray(current) ? current.slice() : [];
                    var pos = next.indexOf(origIdx);
                    if (input.checked && pos === -1) next.push(origIdx);
                    else if (!input.checked && pos !== -1) next.splice(pos, 1);
                    next.sort(function (a, b) { return a - b; });
                    setUserAnswer(qIndex, next);
                  } else {
                    setUserAnswer(qIndex, origIdx);
                  }
                  if (isChecked(qIndex)) {
                    delete state.checked[qIndex];
                    var fb = document.getElementById('answer-feedback-' + qIndex);
                    if (fb) {
                      fb.className = 'answer-feedback';
                      fb.innerHTML = '';
                    }
                    var cb = document.getElementById('check-answer-btn');
                    if (cb) cb.textContent = 'Check Answer';
                  }
                  highlightOptionStates(qIndex);
                  refreshAnswerInGrid(qIndex);
                  updateProgressUI();
                  saveState();
                });

                var keySpan = document.createElement('span');
                keySpan.className = 'option-key';
                keySpan.setAttribute('aria-hidden', 'true');
                keySpan.textContent = String.fromCharCode(65 + displayIdx) + '.';

                var textSpan = document.createElement('span');
                textSpan.className = 'option-label';
                textSpan.innerHTML = Q.formatOptionText(optText, 'Question ' + (qIndex + 1) + ' option ' + String.fromCharCode(65 + displayIdx) + ' code snippet');

                label.appendChild(input);
                label.appendChild(keySpan);
                label.appendChild(textSpan);
                optionsDiv.appendChild(label);
              })(di, order[di]);
            }

            fieldset.appendChild(optionsDiv);
            wrapper.appendChild(fieldset);
          }

          // Check Answer button & live feedback region
          var checkRow = document.createElement('div');
          checkRow.className = 'check-row no-print';

          var checkBtn = document.createElement('button');
          checkBtn.type = 'button';
          checkBtn.id = 'check-answer-btn';
          checkBtn.className = 'btn btn-primary btn-check';
          checkBtn.textContent = isChecked(qIndex) ? 'Answer Checked' : 'Check Answer';
          checkRow.appendChild(checkBtn);
          checkRow.appendChild(window.studyFlags.button('cpp', q.id));
          wrapper.appendChild(checkRow);

          var feedbackDiv = document.createElement('div');
          feedbackDiv.id = 'answer-feedback-' + qIndex;
          feedbackDiv.className = 'answer-feedback';
          feedbackDiv.setAttribute('aria-live', 'polite');
          wrapper.appendChild(feedbackDiv);

          checkBtn.addEventListener('click', function () {
            var ans = getUserAnswer(qIndex);
            if (!Q.isAnswered(ans, q)) {
              renderFeedback(qIndex, feedbackDiv, checkBtn);
              return;
            }
            state.checked[qIndex] = true;
            renderFeedback(qIndex, feedbackDiv, checkBtn);
            refreshAnswerInGrid(qIndex);
            updateProgressUI();
            saveState();
          });

          questionsContainer.innerHTML = '';
          questionsContainer.appendChild(wrapper);

          highlightOptionStates(qIndex);
          if (isChecked(qIndex)) {
            renderFeedback(qIndex, feedbackDiv, checkBtn);
          }

          updatePrevNext();
          updateProgressUI();
          updateAllNavStates();
        }

        function goToQuestion(idx) {
          if (idx < 0 || idx >= total) return;
          state.currentQuestion = idx;
          if (state.submitted) {
            state.submitted = false;
            showQuizView();
          }
          renderQuestion();
          saveState();
        }

        prevBtn.addEventListener('click', function () {
          var filtered = getFilteredIndices();
          var pos = filtered.indexOf(state.currentQuestion);
          if (pos > 0) {
            goToQuestion(filtered[pos - 1]);
          } else if (pos === -1 && state.currentQuestion > 0) {
            goToQuestion(state.currentQuestion - 1);
          }
        });

        nextBtn.addEventListener('click', function () {
          var filtered = getFilteredIndices();
          var pos = filtered.indexOf(state.currentQuestion);
          if (pos !== -1 && pos < filtered.length - 1) {
            goToQuestion(filtered[pos + 1]);
          } else if (pos === -1 && state.currentQuestion < total - 1) {
            goToQuestion(state.currentQuestion + 1);
          }
        });

        // Jump form
        jumpForm.addEventListener('submit', function (ev) {
          ev.preventDefault();
          var val = Number(jumpInput.value);
          if (!Number.isInteger(val) || val < 1 || val > total) {
            jumpInput.focus();
            return;
          }
          goToQuestion(val - 1);
          jumpInput.value = '';
          if (drawer.isMobile()) {
            drawer.close(false);
            var heading = document.getElementById('active-question-text');
            if (heading) { heading.tabIndex = -1; heading.focus(); }
          }
        });

        // Filters
        function onFilterChange() {
          state.categoryFilter = categorySelect.value;
          state.statusFilter = statusSelect.value;
          var filtered = getFilteredIndices();
          if (filtered.length > 0 && filtered.indexOf(state.currentQuestion) === -1) {
            state.currentQuestion = filtered[0];
          }
          renderQuestion();
          saveState();
        }

        categorySelect.addEventListener('change', onFilterChange);
        statusSelect.addEventListener('change', onFilterChange);
        clearFiltersBtn.addEventListener('click', function () {
          categorySelect.value = 'all';
          statusSelect.value = 'all';
          onFilterChange();
        });

        // Dialog helpers
        function openDialog(dlg) {
          if (dlg && typeof dlg.showModal === 'function') {
            dlg.showModal();
          }
        }

        function closeDialog(dlg) {
          if (dlg && dlg.open && typeof dlg.close === 'function') {
            dlg.close();
          }
        }

        var closeButtons = document.querySelectorAll('[data-close-dialog]');
        for (var di = 0; di < closeButtons.length; di++) {
          closeButtons[di].addEventListener('click', function (ev) {
            var id = ev.currentTarget.getAttribute('data-close-dialog');
            closeDialog(document.getElementById(id));
          });
        }

        // Submit confirmation
        submitBtn.addEventListener('click', function () {
          var stats = countStats();
          if (stats.unanswered > 0) {
            submitDialogSummary.textContent = 'You have answered ' + stats.answered + ' of ' + total +
              ' questions. ' + stats.unanswered + ' question' + (stats.unanswered === 1 ? ' is' : 's are') +
              ' still unanswered. Are you sure you want to submit and grade the quiz?';
          } else {
            submitDialogSummary.textContent = 'You have answered all ' + total + ' questions. Submit to view your final score and full review?';
          }
          openDialog(submitDialog);
        });

        confirmSubmitBtn.addEventListener('click', function () {
          closeDialog(submitDialog);
          state.submitted = true;
          isTimerRunning = false;
          state.isTimerRunning = false;
          updateTimerButton();
          saveState();
          showResultsView();
        });

        // Reset progress confirmation
        resetBtn.addEventListener('click', function () {
          openDialog(resetDialog);
        });

        confirmResetBtn.addEventListener('click', function () {
          closeDialog(resetDialog);
          resetQuizState();
          if (drawer.isMobile()) drawer.close(false);
        });

        function resetQuizState() {
          state = defaultState();
          shuffleCache = {};
          isTimerRunning = true;
          state.isTimerRunning = true;
          modulePausedTimer = false;
          if (studyModules) syncModuleTimer();
          resultFilter = 'all';
          resultsShownCount = RESULTS_PAGE_SIZE;
          categorySelect.value = 'all';
          statusSelect.value = 'all';
          updateTimerDisplay();
          updateTimerButton();
          showQuizView();
          renderQuestion();
          saveState();
          window.scrollTo(0, 0);
        }

        function showQuizView() {
          resultsContainer.classList.remove('active');
          quizView.hidden = false;
        }

        function buildResultEntries() {
          var entries = [];
          var correct = 0;
          var incorrect = 0;
          var unanswered = 0;

          for (var i = 0; i < total; i++) {
            var q = quizData[i];
            var ans = getUserAnswer(i);
            var hasAns = Q.isAnswered(ans, q);
            var isRight = hasAns && Q.evaluateAnswer(ans, q);
            var status = !hasAns ? 'unanswered' : (isRight ? 'correct' : 'incorrect');
            if (status === 'correct') correct++;
            else if (status === 'incorrect') incorrect++;
            else unanswered++;
            entries.push({ idx: i, q: q, ans: ans, hasAns: hasAns, isRight: isRight, status: status });
          }

          return {
            entries: entries,
            correct: correct,
            incorrect: incorrect,
            unanswered: unanswered
          };
        }

        function renderResultsList(data) {
          var filtered = data.entries.filter(function (item) {
            return resultFilter === 'all' || item.status === resultFilter;
          });

          var filterBtns = document.querySelectorAll('[data-result-filter]');
          for (var fb = 0; fb < filterBtns.length; fb++) {
            var fVal = filterBtns[fb].getAttribute('data-result-filter');
            var active = fVal === resultFilter;
            filterBtns[fb].setAttribute('aria-pressed', active ? 'true' : 'false');
            filterBtns[fb].classList.toggle('btn-primary', active);
            filterBtns[fb].classList.toggle('btn-secondary', !active);
          }

          if (filtered.length === 0) {
            resultsList.innerHTML = '<p class="card-meta">No questions match this result filter.</p>';
            resultsPager.innerHTML = '';
            return;
          }

          var slice = filtered.slice(0, resultsShownCount);
          var html = '';
          for (var i = 0; i < slice.length; i++) {
            var item = slice[i];
            var badgeClass = item.status === 'correct'
              ? 'badge-success'
              : (item.status === 'incorrect' ? 'badge-error' : 'badge-note');
            var statusLabel = item.status === 'correct'
              ? 'Correct'
              : (item.status === 'incorrect' ? 'Incorrect' : 'Unanswered');

            html += '<article class="result-item ' + item.status + '">' +
              '<div class="result-item-head">' +
                '<span class="kicker">Question ' + (item.idx + 1) + '</span>' +
                '<div style="display:flex;flex-wrap:wrap;gap:0.35rem;">' +
                  '<span class="badge">' + Q.escapeHtml(item.q.category) + '</span>' +
                  '<span class="badge ' + badgeClass + '">' + statusLabel + '</span>' +
                '</div>' +
              '</div>' +
              '<div class="result-question">' + Q.formatQuestionText(item.q.question, 'Question ' + (item.idx + 1) + ' code snippet') + '</div>' +
              '<div class="result-answer-line">Your answer: <span class="' +
                (item.isRight ? 'result-correct-text' : 'result-incorrect-text') + '">' +
                formatAnswerSummary(item.ans, item.q) +
              '</span></div>' +
              (!item.isRight
                ? '<div class="result-answer-line">Correct answer: <span class="result-correct-text">' + formatCorrectAnswerHtml(item.q, 'Question ' + (item.idx + 1) + ' correct answer code snippet') + '</span></div>'
                : '') +
              (item.q.explanation
                ? '<div class="result-answer-line" style="margin-top:0.4rem;"><strong>Explanation:</strong> ' + Q.formatExplanation(item.q.explanation) + '</div>'
                : '') +
            '</article>';
          }

          resultsList.innerHTML = html;

          var remaining = filtered.length - slice.length;
          if (remaining > 0) {
            resultsPager.innerHTML =
              '<button type="button" class="btn btn-secondary" id="load-more-results">Show ' +
                Math.min(RESULTS_PAGE_SIZE, remaining) + ' more (' + remaining + ' remaining)</button>' +
              '<button type="button" class="btn btn-ghost" id="show-all-results">Show all ' + filtered.length + '</button>';
            document.getElementById('load-more-results').addEventListener('click', function () {
              resultsShownCount += RESULTS_PAGE_SIZE;
              renderResultsList(data);
            });
            document.getElementById('show-all-results').addEventListener('click', function () {
              resultsShownCount = filtered.length;
              renderResultsList(data);
            });
          } else {
            resultsPager.innerHTML = '<span class="card-meta">Showing all ' + filtered.length + ' items.</span>';
          }
        }

        function showResultsView() {
          var data = buildResultEntries();
          var pct = total > 0 ? Math.round((data.correct / total) * 100) : 0;

          scoreEl.textContent = data.correct + ' / ' + total + ' (' + pct + '%)';
          scoreDetailsEl.textContent = 'Completed in ' + formatTime(state.timeElapsed) + '.';
          resultsStatsEl.innerHTML =
            '<div class="stat-box"><span class="stat-value">' + data.correct + '</span><span class="stat-label">Correct</span></div>' +
            '<div class="stat-box"><span class="stat-value">' + data.incorrect + '</span><span class="stat-label">Incorrect</span></div>' +
            '<div class="stat-box"><span class="stat-value">' + data.unanswered + '</span><span class="stat-label">Unanswered</span></div>' +
            '<div class="stat-box"><span class="stat-value">' + formatTime(state.timeElapsed) + '</span><span class="stat-label">Time</span></div>';

          quizView.hidden = true;
          resultsContainer.classList.add('active');
          renderResultsList(data);
          window.scrollTo(0, 0);
        }

        var resultFilterBtns = document.querySelectorAll('[data-result-filter]');
        for (var rf = 0; rf < resultFilterBtns.length; rf++) {
          resultFilterBtns[rf].addEventListener('click', function (ev) {
            resultFilter = ev.currentTarget.getAttribute('data-result-filter');
            resultsShownCount = RESULTS_PAGE_SIZE;
            renderResultsList(buildResultEntries());
          });
        }

        retakeBtn.addEventListener('click', function () {
          resetQuizState();
        });

        reviewBackBtn.addEventListener('click', function () {
          state.submitted = false;
          isTimerRunning = true;
          state.isTimerRunning = true;
          updateTimerButton();
          saveState();
          showQuizView();
          renderQuestion();
        });

        // Timer
        function updateTimerDisplay() {
          timerEl.textContent = formatTime(state.timeElapsed);
        }

        function updateTimerButton() {
          toggleTimerBtn.textContent = isTimerRunning ? 'Pause Timer' : 'Resume Timer';
        }

        function startTimer() {
          if (timerInterval) clearInterval(timerInterval);
          timerInterval = setInterval(function () {
            if (isTimerRunning) {
              state.timeElapsed++;
              updateTimerDisplay();
              if (state.timeElapsed % 5 === 0) {
                saveState();
              }
            }
          }, 1000);
        }

        toggleTimerBtn.addEventListener('click', function () {
          modulePausedTimer = false;
          isTimerRunning = !isTimerRunning;
          state.isTimerRunning = isTimerRunning;
          updateTimerButton();
          saveState();
        });

        window.addEventListener('quiz-storage-resolved', saveState);
        window.addEventListener('beforeunload', function () {
          saveState();
        });

        // Initial paint
        updateTimerDisplay();
        updateTimerButton();
        startTimer();
        var studyModules = Array.from(document.querySelectorAll('.cpp-module'));
        function syncModuleTimer() {
          if (studyModules.some(function (module) { return module.open; }) && isTimerRunning) {
            modulePausedTimer = true;
            isTimerRunning = false;
          } else if (!studyModules.some(function (module) { return module.open; }) && modulePausedTimer) {
            modulePausedTimer = false;
            isTimerRunning = !state.submitted && state.isTimerRunning;
          }
          updateTimerButton();
        }
        if (studyModules.length) {
          studyModules.forEach(function (module) { module.addEventListener('toggle', syncModuleTimer); });
          syncModuleTimer();
        }
        if (state.submitted) {
          updateProgressUI();
          updateAllNavStates();
          showResultsView();
        } else {
          renderQuestion();
          if (requestedIndex >= 0 || firstInCategory >= 0) {
            saveState();
            var cleanUrl = new URL(window.location.href);
            cleanUrl.searchParams.delete('question');
            cleanUrl.searchParams.delete('category');
            try { window.history.replaceState(null, '', cleanUrl); } catch (_) {}
          }
        }
      });
    })();
