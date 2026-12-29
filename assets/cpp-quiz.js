    (function () {
      'use strict';

      var STORAGE_KEY = 'mcq-cpp-quiz-state-v1';
      var RESULTS_PAGE_SIZE = 50;
      var GRID_PAGE_SIZE = 100;
      var Q = window.mcqQuiz;
      var S = window.quizSession;

      function loadQuizData() {
        var data = window.__CPP_QUIZ_DATA__;
        return Array.isArray(data) ? data : [];
      }

      var quizData = loadQuizData();
      var total = quizData.length;
      var idToIndex = new Map();
      for (var idIdx = 0; idIdx < total; idIdx++) {
        idToIndex.set(quizData[idIdx].id, idIdx);
      }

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

      var storageGuard = window.quizStorageGuard.create(STORAGE_KEY, { label: 'full-bank progress' });
      var pendingSessionClear = false;
      var sessionGuard = S ? window.quizStorageGuard.create(S.storageKey('cpp'), {
        label: 'practice session',
        onResolve: function () {
          if (activeSession) {
            saveSession();
          } else if (pendingSessionClear) {
            pendingSessionClear = false;
            clearSavedSession();
          }
        }
      }) : null;
      var state = sanitizeState(window.quizProgress.decode(Q.safeStorageGet(STORAGE_KEY), quizData, 'cpp'));
      var urlParams = new URLSearchParams(window.location.search);
      var requestedId = urlParams.get('question');
      var requestedCategory = urlParams.get('category');
      var requestedSession = urlParams.get('session');
      var requestedStudyPath = urlParams.get('study');
      var firstInCategory = -1;
      if (requestedCategory && getCategories().includes(requestedCategory)) {
        state.categoryFilter = requestedCategory;
        state.statusFilter = 'all';
        state.submitted = false;
        firstInCategory = quizData.findIndex(function (q) { return q.category === requestedCategory; });
        if (firstInCategory >= 0) state.currentQuestion = firstInCategory;
      }
      var requestedIndex = quizData.findIndex(function (q) { return q.id === requestedId; });
      if (requestedIndex >= 0) {
        state.currentQuestion = requestedIndex;
        state.categoryFilter = 'all';
        state.statusFilter = 'all';
        state.submitted = false;
      }

      var savedSessionOnLoad = S ? S.load(window.localStorage, 'cpp', quizData) : null;
      var activeSession = null;
      var pausedSession = null;
      if (savedSessionOnLoad) {
        if (requestedIndex >= 0) {
          if (S.hasUnfinishedSession(savedSessionOnLoad)) pausedSession = savedSessionOnLoad;
        } else {
          activeSession = savedSessionOnLoad;
        }
      }

      var shuffleCache = {};
      var isTimerRunning = activeSession ? !activeSession.submitted : (state.isTimerRunning && !state.submitted);
      var modulePausedTimer = false;
      var timerInterval = null;
      var resultFilter = 'all';
      var resultsShownCount = RESULTS_PAGE_SIZE;
      var lastResultMissedIds = [];
      var searchQuery = '';
      var searchHaystack = null;

      function getSearchHaystack(idx) {
        if (!searchHaystack) {
          searchHaystack = new Array(total);
        }
        if (searchHaystack[idx] === undefined) {
          var q = quizData[idx];
          var optsText = Array.isArray(q.options) ? q.options.join(' ') : '';
          searchHaystack[idx] = (
            '#' + (idx + 1) + ' ' + (idx + 1) + ' ' +
            (q.id || '') + ' ' +
            (q.category || '') + ' ' +
            (q.question || '') + ' ' +
            optsText + ' ' +
            (q.explanation || '')
          ).toLowerCase();
        }
        return searchHaystack[idx];
      }

      function saveState() {
        storageGuard.save(window.quizProgress.encode(state, quizData, 'cpp'));
      }

      function saveSession() {
        if (S && activeSession) {
          return S.save(window.localStorage, 'cpp', activeSession, quizData, sessionGuard);
        }
        return false;
      }

      function clearSavedSession() {
        if (!S) return true;
        var ok = S.clear(window.localStorage, 'cpp', sessionGuard);
        if (!ok && sessionGuard && sessionGuard.isConflicted()) {
          pendingSessionClear = true;
        }
        return ok;
      }

      function saveActive() {
        if (activeSession) saveSession();
        else saveState();
      }

      function getActiveQuestionIndex() {
        if (activeSession) {
          var id = activeSession.questionIds[activeSession.currentPos];
          var mapped = idToIndex.get(id);
          return mapped !== undefined ? mapped : 0;
        }
        return state.currentQuestion;
      }

      function getOrder(qIndex) {
        if (!shuffleCache[qIndex]) {
          shuffleCache[qIndex] = Q.getShuffledOrder(quizData[qIndex].options, state.seed, window.quizProgress.shuffleIndex(quizData[qIndex].id));
        }
        return shuffleCache[qIndex];
      }

      function getUserAnswer(qIndex) {
        if (activeSession) {
          var qId = quizData[qIndex].id;
          return Object.prototype.hasOwnProperty.call(activeSession.answers, qId)
            ? activeSession.answers[qId]
            : null;
        }
        return Object.prototype.hasOwnProperty.call(state.userAnswers, qIndex)
          ? state.userAnswers[qIndex]
          : null;
      }

      function setUserAnswer(qIndex, value) {
        var q = quizData[qIndex];
        if (activeSession) {
          if (!Q.isAnswered(value, q)) {
            delete activeSession.answers[q.id];
          } else {
            activeSession.answers[q.id] = value;
          }
          return;
        }
        if (!Q.isAnswered(value, q)) {
          delete state.userAnswers[qIndex];
        } else {
          state.userAnswers[qIndex] = value;
        }
      }

      function isChecked(qIndex) {
        if (activeSession) {
          return activeSession.checked[quizData[qIndex].id] === true;
        }
        return state.checked[qIndex] === true;
      }

      function setChecked(qIndex, checkedFlag) {
        if (activeSession) {
          var qId = quizData[qIndex].id;
          if (checkedFlag) activeSession.checked[qId] = true;
          else delete activeSession.checked[qId];
          return;
        }
        if (checkedFlag) state.checked[qIndex] = true;
        else delete state.checked[qIndex];
      }

      function countFullBankStats() {
        var answered = 0;
        var checked = 0;
        var checkedCorrect = 0;
        var checkedIncorrect = 0;
        var totalCorrect = 0;
        for (var i = 0; i < total; i++) {
          var ans = Object.prototype.hasOwnProperty.call(state.userAnswers, i) ? state.userAnswers[i] : null;
          var hasAns = Q.isAnswered(ans, quizData[i]);
          if (hasAns) answered++;
          var right = hasAns && Q.evaluateAnswer(ans, quizData[i]);
          if (right) totalCorrect++;
          if (state.checked[i] === true) {
            checked++;
            if (right) checkedCorrect++;
            else checkedIncorrect++;
          }
        }
        return {
          total: total,
          answered: answered,
          unanswered: total - answered,
          checked: checked,
          checkedCorrect: checkedCorrect,
          checkedIncorrect: checkedIncorrect,
          totalCorrect: totalCorrect
        };
      }

      function countStats() {
        if (activeSession && S) {
          var evalRes = S.evaluateSession(activeSession, quizData, Q.isAnswered, Q.evaluateAnswer);
          return {
            total: evalRes.total,
            answered: evalRes.answered,
            unanswered: evalRes.unanswered,
            checked: evalRes.checked,
            checkedCorrect: evalRes.checkedCorrect,
            checkedIncorrect: evalRes.checked - evalRes.checkedCorrect,
            totalCorrect: evalRes.correct
          };
        }
        return countFullBankStats();
      }

      function collectReviewIds() {
        var ids = [];
        var seen = new Set();
        try {
          var flags = window.studyFlags ? window.studyFlags.read().cpp : [];
          for (var f = 0; f < flags.length; f++) {
            if (idToIndex.has(flags[f]) && !seen.has(flags[f])) {
              seen.add(flags[f]);
              ids.push(flags[f]);
            }
          }
        } catch (_) {}
        for (var i = 0; i < total; i++) {
          if (state.checked[i] === true) {
            var ans = Object.prototype.hasOwnProperty.call(state.userAnswers, i) ? state.userAnswers[i] : null;
            if (Q.isAnswered(ans, quizData[i]) && !Q.evaluateAnswer(ans, quizData[i])) {
              var qId = quizData[i].id;
              if (!seen.has(qId)) {
                seen.add(qId);
                ids.push(qId);
              }
            }
          }
        }
        return ids;
      }

      function collectUnansweredIds() {
        var out = [];
        for (var i = 0; i < total; i++) {
          var ans = Object.prototype.hasOwnProperty.call(state.userAnswers, i) ? state.userAnswers[i] : null;
          if (!Q.isAnswered(ans, quizData[i])) out.push(quizData[i].id);
        }
        return out;
      }

      function matchesFilters(idx) {
        var q = quizData[idx];
        if (state.categoryFilter !== 'all' && q.category !== state.categoryFilter) {
          return false;
        }
        if (searchQuery) {
          if (getSearchHaystack(idx).indexOf(searchQuery) === -1) {
            return false;
          }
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
        var searchInput = document.getElementById('search-input');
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
        var resultsKicker = document.getElementById('results-kicker');
        var resultsStudyLinks = document.getElementById('results-study-links');
        var categoryBreakdownCard = document.getElementById('category-breakdown-card');
        var categoryBreakdownBody = document.getElementById('category-breakdown-body');
        var retryMissedBtn = document.getElementById('retry-missed-btn');
        var newSessionBtn = document.getElementById('new-session-btn');
        var exitSessionResultsBtn = document.getElementById('exit-session-results-btn');
        var scoreEl = document.getElementById('score');
        var scoreDetailsEl = document.getElementById('score-details');
        var resultsStatsEl = document.getElementById('results-stats');
        var sessionLauncher = document.getElementById('session-launcher');
        var sessionBanner = document.getElementById('session-banner');
        var sessionBannerText = document.getElementById('session-banner-text');
        var sessionProgressFill = document.getElementById('session-progress-fill');
        var sessionStatusNote = document.getElementById('session-status-note');
        var sessionPrompt = document.getElementById('session-prompt');
        var sessionPromptText = document.getElementById('session-prompt-text');
        var sessionPromptActions = document.getElementById('session-prompt-actions');
        var resumeSessionBtn = document.getElementById('resume-session-btn');
        var discardSavedSessionBtn = document.getElementById('discard-saved-session-btn');
        var startTopicSessionBtn = document.getElementById('start-topic-session-btn');
        var startReviewSessionBtn = document.getElementById('start-review-session-btn');
        var startPathSessionBtn = document.getElementById('start-path-session-btn');
        var exitSessionBtn = document.getElementById('exit-session-btn');
        var discardSessionBtn = document.getElementById('discard-session-btn');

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

        function buildNavPage(indices, sessionMode) {
          var keySig = (sessionMode ? 'S:' : 'F:') + indices.join(',');
          if (buildNavPage.lastSig === keySig) return;
          buildNavPage.lastSig = keySig;
          navIndices = indices;
          navButtons = [];
          var currentIdx = getActiveQuestionIndex();
          var fragment = document.createDocumentFragment();
          indices.forEach(function (idx, pos) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'q-nav-btn';
            btn.textContent = sessionMode ? String(pos + 1) : String(idx + 1);
            btn.setAttribute('data-q-index', String(idx));
            if (sessionMode) btn.setAttribute('data-session-pos', String(pos));
            btn.setAttribute('aria-label', sessionMode
              ? ('Go to session question ' + (pos + 1) + ' (bank question ' + (idx + 1) + ')')
              : ('Go to question ' + (idx + 1)));
            btn.setAttribute('tabindex', idx === currentIdx ? '0' : '-1');
            fragment.appendChild(btn);
            navButtons[idx] = btn;
          });
          questionNav.replaceChildren(fragment);
        }
        buildNavPage.lastSig = '';

        gridPrev.addEventListener('click', function () { navPage--; updateAllNavStates(false); });
        gridNext.addEventListener('click', function () { navPage++; updateAllNavStates(false); });

        // Event delegation for grid clicks
        questionNav.addEventListener('click', function (ev) {
          var target = ev.target && typeof ev.target.closest === 'function'
            ? ev.target.closest('.q-nav-btn')
            : null;
          if (!target) return;
          if (activeSession) {
            var spos = Number(target.getAttribute('data-session-pos'));
            if (Number.isInteger(spos) && spos >= 0 && spos < activeSession.questionIds.length) {
              goToSessionPos(spos);
              if (drawer.isMobile()) {
                drawer.close(false);
                var sHeading = document.getElementById('active-question-text');
                if (sHeading) { sHeading.tabIndex = -1; sHeading.focus(); }
              }
            }
            return;
          }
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

        function showSessionNote(msg) {
          if (!sessionStatusNote) return;
          if (!msg) {
            sessionStatusNote.textContent = '';
            sessionStatusNote.hidden = true;
            return;
          }
          sessionStatusNote.textContent = msg;
          sessionStatusNote.hidden = false;
        }

        function hideSessionPrompt() {
          if (!sessionPrompt) return;
          sessionPrompt.hidden = true;
          if (sessionPromptText) sessionPromptText.textContent = '';
          if (sessionPromptActions) sessionPromptActions.replaceChildren();
        }

        function showSessionPrompt(message, actions) {
          if (!sessionPrompt || !sessionPromptText || !sessionPromptActions) {
            showSessionNote(message);
            return;
          }
          sessionPromptText.textContent = message;
          sessionPromptActions.replaceChildren();
          for (var i = 0; i < actions.length; i++) {
            var act = actions[i];
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn ' + (act.cls || 'btn-secondary');
            btn.textContent = act.label;
            btn.addEventListener('click', act.onClick);
            sessionPromptActions.appendChild(btn);
          }
          sessionPrompt.hidden = false;
        }

        function updateSubmitButtonLabel() {
          if (activeSession) {
            submitBtn.textContent = 'Submit Session (' + activeSession.questionIds.length + ')';
            return;
          }
          var isFiltered = state.categoryFilter !== 'all' || state.statusFilter !== 'all' || searchQuery !== '';
          submitBtn.textContent = isFiltered ? ('Submit Full Bank (' + total + ')') : 'Submit Quiz';
        }

        function updateSessionBarUI() {
          if (!sessionLauncher || !sessionBanner) return;
          if (activeSession) {
            sessionLauncher.hidden = true;
            sessionBanner.hidden = false;
            var stats = countStats();
            var len = activeSession.questionIds.length;
            var pos = activeSession.currentPos + 1;
            var pct = len > 0 ? Math.round((stats.answered / len) * 100) : 0;
            if (sessionBannerText) {
              sessionBannerText.textContent = activeSession.label + ' · Question ' + pos + ' of ' + len +
                ' · ' + stats.answered + ' answered, ' + stats.checked + ' checked · Full-bank progress kept separate';
            }
            if (sessionProgressFill) {
              sessionProgressFill.style.width = pct + '%';
            }
            if (jumpInput) {
              jumpInput.max = String(len);
              jumpInput.placeholder = '1 - ' + len;
            }
          } else {
            sessionLauncher.hidden = false;
            sessionBanner.hidden = true;
            var hasPaused = Boolean(S && S.hasUnfinishedSession(pausedSession));
            if (resumeSessionBtn) {
              resumeSessionBtn.hidden = !hasPaused;
              if (hasPaused) {
                var pAns = S.countSessionAnswered(pausedSession);
                resumeSessionBtn.textContent = 'Resume: ' + pausedSession.label + ' (' + pAns + '/' + pausedSession.questionIds.length + ')';
              }
            }
            if (discardSavedSessionBtn) {
              discardSavedSessionBtn.hidden = !hasPaused;
            }
            if (jumpInput) {
              jumpInput.max = String(total);
              jumpInput.placeholder = '1 - ' + total;
            }
            if (startTopicSessionBtn) {
              startTopicSessionBtn.textContent = state.categoryFilter !== 'all'
                ? ('10-Q Session: ' + state.categoryFilter)
                : '10-Question Session';
            }
            if (startReviewSessionBtn) {
              var revCount = collectReviewIds().length;
              startReviewSessionBtn.textContent = revCount > 0 ? ('Review Queue (' + revCount + ')') : 'Review Queue';
            }
            if (startPathSessionBtn && S) {
              var selPath = S.readSelectedPath(window.localStorage);
              startPathSessionBtn.textContent = 'Path: ' + S.pathDisplayName(selPath).replace(' path', '');
            }
          }
          updateSubmitButtonLabel();
        }

        function updateProgressUI() {
          var stats = countStats();
          var denom = stats.total;
          var pct = denom > 0 ? Math.round((stats.answered / denom) * 100) : 0;
          topAnsweredBadge.textContent = (activeSession ? 'Session ' : '') + stats.answered + ' / ' + denom + ' answered';
          progressStat.textContent = stats.answered + ' / ' + denom + ' (' + pct + '%)';
          progressFill.style.width = pct + '%';
          progressBar.setAttribute('aria-valuenow', String(stats.answered));
          progressBar.setAttribute('aria-valuemax', String(denom));
          progressCaption.textContent = stats.checked + ' checked, ' + stats.checkedCorrect + ' correct, ' + stats.unanswered + ' unanswered';
          updateSessionBarUI();
        }

        function updateNavButtonState(idx) {
          var btn = navButtons[idx];
          if (!btn) return;
          var q = quizData[idx];
          var ans = getUserAnswer(idx);
          var hasAns = Q.isAnswered(ans, q);
          var checked = isChecked(idx);
          var currentIdx = getActiveQuestionIndex();
          var isActive = idx === currentIdx;
          var visible = activeSession ? true : matchesFilters(idx);

          btn.hidden = !visible;
          btn.classList.toggle('is-active', isActive);
          btn.classList.toggle('is-answered', hasAns && !checked);
          btn.classList.toggle('is-correct', checked && hasAns && Q.evaluateAnswer(ans, q));
          btn.classList.toggle('is-incorrect', checked && (!hasAns || !Q.evaluateAnswer(ans, q)));
          if (isActive) btn.setAttribute('aria-current', 'true');
          else btn.removeAttribute('aria-current');

          var labelNum = activeSession ? ('Session question ' + (Number(btn.getAttribute('data-session-pos')) + 1)) : ('Question ' + (idx + 1));
          var desc = labelNum;
          if (checked && hasAns) {
            desc += Q.evaluateAnswer(ans, q) ? ' (checked correct)' : ' (checked incorrect)';
          } else if (hasAns) {
            desc += ' (answered)';
          } else {
            desc += ' (unanswered)';
          }
          btn.setAttribute('aria-label', desc);
        }

        function updateAllNavStates(followCurrent) {
          var currentIdx = getActiveQuestionIndex();
          if (activeSession) {
            var sIndices = activeSession.questionIds.map(function (id) { return idToIndex.get(id); }).filter(function (n) { return n !== undefined; });
            buildNavPage(sIndices, true);
            navIndices.forEach(updateNavButtonState);
            gridPages.hidden = true;
            gridEmptyMsg.hidden = true;
            filterNotice.hidden = true;
            roving.sync(navButtons[currentIdx]);
            return;
          }

          var filtered = getFilteredIndices();
          var pageCount = Math.max(1, Math.ceil(filtered.length / GRID_PAGE_SIZE));
          if (followCurrent !== false) {
            var currentPosition = filtered.indexOf(state.currentQuestion);
            if (currentPosition >= 0) navPage = Math.floor(currentPosition / GRID_PAGE_SIZE);
          }
          navPage = Math.max(0, Math.min(navPage, pageCount - 1));
          var first = navPage * GRID_PAGE_SIZE;
          buildNavPage(filtered.slice(first, first + GRID_PAGE_SIZE), false);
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
          if (activeBtn && !activeBtn.hidden) {
            var gridWrap = activeBtn.closest('.question-grid-wrap');
            if (gridWrap) {
              var btnTop = activeBtn.getBoundingClientRect().top - gridWrap.getBoundingClientRect().top -
                gridWrap.clientTop + gridWrap.scrollTop;
              var btnBottom = btnTop + activeBtn.offsetHeight;
              var viewTop = gridWrap.scrollTop;
              var viewBottom = viewTop + gridWrap.clientHeight;
              if (btnTop < viewTop) {
                gridWrap.scrollTop = Math.max(0, btnTop - 4);
              } else if (btnBottom > viewBottom) {
                gridWrap.scrollTop = btnBottom - gridWrap.clientHeight + 4;
              }
            }
          }

          var isFiltered = state.categoryFilter !== 'all' || state.statusFilter !== 'all' || searchQuery !== '';
          if (isFiltered) {
            filterNotice.hidden = false;
            filterNoticeText.textContent = 'Showing ' + visibleCount + ' of ' + total + ' questions matching active filters.';
          } else {
            filterNotice.hidden = true;
          }
        }

        function refreshAnswerInGrid(idx) {
          if (activeSession || state.statusFilter === 'all') updateNavButtonState(idx);
          else updateAllNavStates(false);
        }

        function updatePrevNext() {
          if (activeSession) {
            prevBtn.disabled = activeSession.currentPos <= 0;
            nextBtn.disabled = activeSession.currentPos >= activeSession.questionIds.length - 1;
            return;
          }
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
            feedbackDiv.innerHTML = '<span class="callout-label">Notice</span><strong>Please select an answer first.</strong>';
            feedbackDiv.className = 'callout callout-note answer-feedback show';
            return;
          }

          var isCorrect = Q.evaluateAnswer(userAns, q);
          var html = '';
          if (isCorrect) {
            html = '<span class="callout-label">Correct</span><strong>Correct!</strong>';
            feedbackDiv.className = 'callout callout-success answer-feedback show';
          } else {
            html = '<span class="callout-label">Incorrect</span><strong>Incorrect</strong>' +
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
          var qIndex = getActiveQuestionIndex();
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
          kicker.textContent = activeSession
            ? ('Session Question ' + (activeSession.currentPos + 1) + ' of ' + activeSession.questionIds.length)
            : ('Question ' + (qIndex + 1) + ' of ' + total);
          metaRow.appendChild(kicker);

          var badgeWrap = document.createElement('div');
          badgeWrap.style.display = 'flex';
          badgeWrap.style.flexWrap = 'wrap';
          badgeWrap.style.gap = '0.35rem';

          var catBadge = document.createElement('span');
          catBadge.className = 'badge';
          catBadge.textContent = q.category;
          badgeWrap.appendChild(catBadge);

          if (activeSession) {
            var bankRef = document.createElement('span');
            bankRef.className = 'badge';
            bankRef.textContent = 'Bank #' + (qIndex + 1);
            badgeWrap.appendChild(bankRef);
          }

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
          var clearBtn = null;
          function syncClearBtn() {
            if (!clearBtn) return;
            clearBtn.disabled = !Q.isAnswered(getUserAnswer(qIndex), q);
          }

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
                setChecked(qIndex, false);
                var fb = document.getElementById('answer-feedback-' + qIndex);
                if (fb) {
                  fb.className = 'answer-feedback';
                  fb.innerHTML = '';
                }
                var cb = document.getElementById('check-answer-btn');
                if (cb) cb.textContent = 'Check Answer';
              }
              syncClearBtn();
              refreshAnswerInGrid(qIndex);
              updateProgressUI();
              saveActive();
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
                    setChecked(qIndex, false);
                    var fb = document.getElementById('answer-feedback-' + qIndex);
                    if (fb) {
                      fb.className = 'answer-feedback';
                      fb.innerHTML = '';
                    }
                    var cb = document.getElementById('check-answer-btn');
                    if (cb) cb.textContent = 'Check Answer';
                  }
                  syncClearBtn();
                  highlightOptionStates(qIndex);
                  refreshAnswerInGrid(qIndex);
                  updateProgressUI();
                  saveActive();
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

          // Aligned action row: Check Answer (primary), Flag for review, Clear Selection
          var checkRow = document.createElement('div');
          checkRow.className = 'check-row no-print';

          var checkBtn = document.createElement('button');
          checkBtn.type = 'button';
          checkBtn.id = 'check-answer-btn';
          checkBtn.className = 'btn btn-primary btn-check';
          checkBtn.textContent = isChecked(qIndex) ? 'Answer Checked' : 'Check Answer';
          checkRow.appendChild(checkBtn);

          var flagBtn = window.studyFlags.button('cpp', q.id);
          flagBtn.addEventListener('click', function () {
            updateSessionBarUI();
          });
          checkRow.appendChild(flagBtn);

          clearBtn = document.createElement('button');
          clearBtn.type = 'button';
          clearBtn.id = 'clear-answer-btn';
          clearBtn.className = 'btn btn-ghost';
          clearBtn.textContent = 'Clear Selection';
          clearBtn.disabled = !Q.isAnswered(userAns, q);
          checkRow.appendChild(clearBtn);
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
            setChecked(qIndex, true);
            renderFeedback(qIndex, feedbackDiv, checkBtn);
            refreshAnswerInGrid(qIndex);
            updateProgressUI();
            saveActive();
          });

          clearBtn.addEventListener('click', function () {
            setUserAnswer(qIndex, null);
            setChecked(qIndex, false);
            var inputs = wrapper.querySelectorAll('input[type="radio"], input[type="checkbox"]');
            for (var ci2 = 0; ci2 < inputs.length; ci2++) inputs[ci2].checked = false;
            var saField = wrapper.querySelector('input[type="text"]');
            if (saField) saField.value = '';
            feedbackDiv.className = 'answer-feedback';
            feedbackDiv.innerHTML = '';
            checkBtn.textContent = 'Check Answer';
            syncClearBtn();
            highlightOptionStates(qIndex);
            refreshAnswerInGrid(qIndex);
            updateProgressUI();
            saveActive();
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

        function goToSessionPos(pos) {
          if (!activeSession || pos < 0 || pos >= activeSession.questionIds.length) return;
          activeSession.currentPos = pos;
          if (activeSession.submitted) {
            activeSession.submitted = false;
            showQuizView();
          }
          renderQuestion();
          saveSession();
        }

        function goToQuestion(idx) {
          if (idx < 0 || idx >= total) return;
          if (activeSession) {
            var pos = activeSession.questionIds.indexOf(quizData[idx].id);
            if (pos >= 0) {
              goToSessionPos(pos);
              return;
            }
          }
          state.currentQuestion = idx;
          if (state.submitted) {
            state.submitted = false;
            showQuizView();
          }
          renderQuestion();
          saveState();
        }

        function buildSessionOptions(source, extra) {
          var opts = Object.assign({
            kind: 'cpp',
            questions: quizData,
            source: source,
            size: S.DEFAULT_SESSION_SIZE,
            priorityIds: collectUnansweredIds()
          }, extra || {});
          delete opts.forceReplace;
          delete opts.ignoreFilters;

          var isFiltered = !extra?.ignoreFilters && (
            Boolean(searchQuery && searchQuery.trim()) ||
            state.statusFilter !== 'all' ||
            state.categoryFilter !== 'all'
          );

          if (source === 'topic') {
            if (isFiltered) {
              var filteredIds = getFilteredIndices().map(function (idx) { return quizData[idx].id; });
              opts.candidateIds = filteredIds;
              var filteredCount = Math.min(S.DEFAULT_SESSION_SIZE, filteredIds.length);
              if (searchQuery && searchQuery.trim() || state.statusFilter !== 'all') {
                opts.label = 'Filtered Practice (' + filteredCount + '-question session)';
              } else {
                opts.category = state.categoryFilter;
                opts.label = state.categoryFilter + ' (' + filteredCount + '-question session)';
              }
            }
          } else if (source === 'review') {
            opts.reviewIds = collectReviewIds();
          } else if (source === 'path') {
            opts.pathId = (extra && extra.pathId) || requestedStudyPath || S.readSelectedPath(window.localStorage);
          }

          return { opts: opts, isFiltered: isFiltered };
        }

        function resumeSavedSession() {
          var target = activeSession || pausedSession;
          if (!target) return false;
          activeSession = target;
          pausedSession = null;
          hideSessionPrompt();
          showSessionNote('');
          isTimerRunning = !activeSession.submitted;
          updateTimerDisplay();
          updateTimerButton();
          if (activeSession.submitted) {
            updateProgressUI();
            updateAllNavStates();
            showResultsView();
          } else {
            showQuizView();
            renderQuestion();
          }
          return true;
        }

        function startShortSession(source, extra) {
          if (!S) return false;
          var built = buildSessionOptions(source, extra);
          var created = S.createSession(built.opts);
          if (!created) {
            if (source === 'topic' && built.isFiltered) {
              var emptyMsg = 'No questions match your current filter (0 matches). Clear filters or deliberately start a 10-question full-bank session.';
              showSessionNote(emptyMsg);
              showSessionPrompt(emptyMsg, [
                {
                  label: 'Clear filters',
                  cls: 'btn-secondary',
                  onClick: function () {
                    categoryFilter.value = 'all';
                    statusFilter.value = 'all';
                    if (searchInput) searchInput.value = '';
                    searchQuery = '';
                    state.categoryFilter = 'all';
                    state.statusFilter = 'all';
                    hideSessionPrompt();
                    showSessionNote('');
                    onFilterChange();
                  }
                },
                {
                  label: 'Start 10-Question Full-Bank Session',
                  cls: 'btn-primary',
                  onClick: function () {
                    hideSessionPrompt();
                    startShortSession('topic', { ignoreFilters: true });
                  }
                }
              ]);
              return false;
            }
            hideSessionPrompt();
            showSessionNote(source === 'review'
              ? 'No flagged or checked-incorrect questions yet. Flag questions or check answers to build a review session.'
              : 'No matching questions are available for this short session.');
            return false;
          }

          var existingUnfinished = S.hasUnfinishedSession(activeSession)
            ? activeSession
            : (S.hasUnfinishedSession(pausedSession) ? pausedSession : null);

          if (existingUnfinished && !(extra && extra.forceReplace)) {
            var ansCount = S.countSessionAnswered(existingUnfinished);
            var totalCount = existingUnfinished.questionIds.length;
            var posNum = existingUnfinished.currentPos + 1;
            var msg = 'You already have an unfinished session: ' + existingUnfinished.label +
              ' (' + ansCount + ' of ' + totalCount + ' answered, Question ' + posNum +
              '). Resume it or replace it with ' + created.label + '?';
            showSessionNote('Existing unfinished session kept until you choose to replace it.');
            showSessionPrompt(msg, [
              {
                label: 'Resume ' + existingUnfinished.label,
                cls: 'btn-primary',
                onClick: function () {
                  resumeSavedSession();
                }
              },
              {
                label: 'Start New: ' + created.label,
                cls: 'btn-secondary',
                onClick: function () {
                  hideSessionPrompt();
                  startShortSession(source, Object.assign({}, extra || {}, { forceReplace: true }));
                }
              }
            ]);
            return false;
          }

          var savedOk = S.save(window.localStorage, 'cpp', created, quizData, sessionGuard);
          if (!savedOk && sessionGuard && sessionGuard.isConflicted()) {
            showSessionNote('Another tab updated the saved practice session. Review the conflict banner before replacing it.');
            return false;
          }

          activeSession = created;
          pausedSession = null;
          resultFilter = 'all';
          resultsShownCount = RESULTS_PAGE_SIZE;
          isTimerRunning = true;
          hideSessionPrompt();
          showSessionNote('');
          updateTimerDisplay();
          updateTimerButton();
          showQuizView();
          renderQuestion();
          window.scrollTo(0, 0);
          return true;
        }

        function pauseShortSession() {
          if (!activeSession) return;
          if (activeSession.submitted) {
            discardShortSession();
            return;
          }
          var savedOk = saveSession();
          if (!savedOk && sessionGuard && sessionGuard.isConflicted()) {
            showSessionNote('Another tab changed the saved practice session. Review the conflict banner above.');
            return;
          }
          pausedSession = activeSession;
          activeSession = null;
          resultFilter = 'all';
          resultsShownCount = RESULTS_PAGE_SIZE;
          isTimerRunning = state.isTimerRunning && !state.submitted;
          hideSessionPrompt();
          showSessionNote('Session exited and kept saved in this browser. Click Resume to continue where you left off.');
          updateTimerDisplay();
          updateTimerButton();
          if (state.submitted) {
            updateProgressUI();
            updateAllNavStates();
            showResultsView();
          } else {
            showQuizView();
            renderQuestion();
          }
        }

        function discardShortSession() {
          var cleared = clearSavedSession();
          if (!cleared && sessionGuard && sessionGuard.isConflicted()) {
            showSessionNote('Another tab updated the saved practice session. Review the conflict banner before discarding it.');
            return;
          }
          activeSession = null;
          pausedSession = null;
          resultFilter = 'all';
          resultsShownCount = RESULTS_PAGE_SIZE;
          isTimerRunning = state.isTimerRunning && !state.submitted;
          hideSessionPrompt();
          showSessionNote('Saved practice session discarded.');
          updateTimerDisplay();
          updateTimerButton();
          if (state.submitted) {
            updateProgressUI();
            updateAllNavStates();
            showResultsView();
          } else {
            showQuizView();
            renderQuestion();
          }
        }

        if (resumeSessionBtn) {
          resumeSessionBtn.addEventListener('click', resumeSavedSession);
        }
        if (discardSavedSessionBtn) {
          discardSavedSessionBtn.addEventListener('click', discardShortSession);
        }
        if (startTopicSessionBtn) {
          startTopicSessionBtn.addEventListener('click', function () {
            startShortSession('topic');
          });
        }
        if (startReviewSessionBtn) {
          startReviewSessionBtn.addEventListener('click', function () {
            startShortSession('review');
          });
        }
        if (startPathSessionBtn) {
          startPathSessionBtn.addEventListener('click', function () {
            startShortSession('path');
          });
        }
        if (exitSessionBtn) {
          exitSessionBtn.addEventListener('click', pauseShortSession);
        }
        if (discardSessionBtn) {
          discardSessionBtn.addEventListener('click', discardShortSession);
        }
        if (exitSessionResultsBtn) {
          exitSessionResultsBtn.addEventListener('click', discardShortSession);
        }
        if (newSessionBtn) {
          newSessionBtn.addEventListener('click', function () {
            var prevSource = activeSession ? activeSession.source : 'topic';
            if (prevSource === 'retry') prevSource = 'topic';
            startShortSession(prevSource, { forceReplace: Boolean(activeSession && activeSession.submitted) });
          });
        }
        if (retryMissedBtn) {
          retryMissedBtn.addEventListener('click', function () {
            if (!lastResultMissedIds.length) return;
            startShortSession('retry', {
              retryIds: lastResultMissedIds.slice(),
              size: activeSession ? lastResultMissedIds.length : Math.min(S.DEFAULT_SESSION_SIZE, lastResultMissedIds.length),
              forceReplace: Boolean(activeSession && activeSession.submitted)
            });
          });
        }

        prevBtn.addEventListener('click', function () {
          if (activeSession) {
            if (activeSession.currentPos > 0) goToSessionPos(activeSession.currentPos - 1);
            return;
          }
          var filtered = getFilteredIndices();
          var pos = filtered.indexOf(state.currentQuestion);
          if (pos > 0) {
            goToQuestion(filtered[pos - 1]);
          } else if (pos === -1 && state.currentQuestion > 0) {
            goToQuestion(state.currentQuestion - 1);
          }
        });

        nextBtn.addEventListener('click', function () {
          if (activeSession) {
            if (activeSession.currentPos < activeSession.questionIds.length - 1) goToSessionPos(activeSession.currentPos + 1);
            return;
          }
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
          if (activeSession) {
            if (!Number.isInteger(val) || val < 1 || val > activeSession.questionIds.length) {
              jumpInput.focus();
              return;
            }
            goToSessionPos(val - 1);
            jumpInput.value = '';
            if (drawer.isMobile()) {
              drawer.close(false);
              var sHeading = document.getElementById('active-question-text');
              if (sHeading) { sHeading.tabIndex = -1; sHeading.focus(); }
            }
            return;
          }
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
          searchQuery = searchInput ? searchInput.value.trim().toLowerCase() : '';
          if (!activeSession) {
            var filtered = getFilteredIndices();
            if (filtered.length > 0 && filtered.indexOf(state.currentQuestion) === -1) {
              state.currentQuestion = filtered[0];
            }
            renderQuestion();
          } else {
            updateSessionBarUI();
          }
          saveState();
        }

        categorySelect.addEventListener('change', onFilterChange);
        statusSelect.addEventListener('change', onFilterChange);
        if (searchInput) {
          searchInput.addEventListener('input', onFilterChange);
        }
        clearFiltersBtn.addEventListener('click', function () {
          categorySelect.value = 'all';
          statusSelect.value = 'all';
          if (searchInput) searchInput.value = '';
          searchQuery = '';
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

        // Submit confirmation with explicit scope
        submitBtn.addEventListener('click', function () {
          var submitTitle = document.getElementById('submit-dialog-title');
          if (activeSession && S) {
            var sStats = countStats();
            if (submitTitle) submitTitle.textContent = 'Submit Short Session?';
            confirmSubmitBtn.textContent = 'Submit Session';
            submitDialogSummary.textContent = S.formatSubmitSummary({
              isSession: true,
              total: sStats.total,
              answered: sStats.answered
            });
            openDialog(submitDialog);
            return;
          }

          var stats = countFullBankStats();
          var isFiltered = state.categoryFilter !== 'all' || state.statusFilter !== 'all' || searchQuery !== '';
          var filtered = isFiltered ? getFilteredIndices() : [];
          var fAnswered = 0;
          if (isFiltered) {
            for (var fi = 0; fi < filtered.length; fi++) {
              var fIdx = filtered[fi];
              var fAns = Object.prototype.hasOwnProperty.call(state.userAnswers, fIdx) ? state.userAnswers[fIdx] : null;
              if (Q.isAnswered(fAns, quizData[fIdx])) fAnswered++;
            }
          }
          var filterParts = [];
          if (state.categoryFilter !== 'all') filterParts.push(state.categoryFilter);
          if (state.statusFilter !== 'all') filterParts.push(state.statusFilter);
          if (searchQuery) filterParts.push('"' + searchQuery + '"');
          if (submitTitle) submitTitle.textContent = isFiltered ? 'Submit Full Quiz Bank?' : 'Submit Quiz?';
          confirmSubmitBtn.textContent = isFiltered ? 'Submit Full Bank' : 'Submit Quiz';
          submitDialogSummary.textContent = S
            ? S.formatSubmitSummary({
                isSession: false,
                isFiltered: isFiltered,
                filterLabel: filterParts.join(' · '),
                filterTotal: filtered.length,
                filterAnswered: fAnswered,
                total: total,
                answered: stats.answered
              })
            : ('You have answered ' + stats.answered + ' of ' + total + ' questions. Submit to view your final score?');
          openDialog(submitDialog);
        });

        confirmSubmitBtn.addEventListener('click', function () {
          closeDialog(submitDialog);
          isTimerRunning = false;
          if (activeSession) {
            activeSession.submitted = true;
            updateTimerButton();
            saveSession();
          } else {
            state.submitted = true;
            state.isTimerRunning = false;
            updateTimerButton();
            saveState();
          }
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
          if (activeSession && S) {
            S.clear(window.localStorage, 'cpp');
            activeSession = null;
          }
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
          if (searchInput) searchInput.value = '';
          searchQuery = '';
          showSessionNote('');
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
          if (activeSession && S) {
            var evalRes = S.evaluateSession(activeSession, quizData, Q.isAnswered, Q.evaluateAnswer);
            return {
              entries: evalRes.entries,
              correct: evalRes.correct,
              incorrect: evalRes.incorrect,
              unanswered: evalRes.unanswered,
              total: evalRes.total,
              missedIds: evalRes.missedIds
            };
          }

          var entries = [];
          var correct = 0;
          var incorrect = 0;
          var unanswered = 0;
          var incorrectIds = [];
          var unansweredIds = [];

          for (var i = 0; i < total; i++) {
            var q = quizData[i];
            var ans = Object.prototype.hasOwnProperty.call(state.userAnswers, i) ? state.userAnswers[i] : null;
            var hasAns = Q.isAnswered(ans, q);
            var isRight = hasAns && Q.evaluateAnswer(ans, q);
            var status = !hasAns ? 'unanswered' : (isRight ? 'correct' : 'incorrect');
            if (status === 'correct') correct++;
            else if (status === 'incorrect') {
              incorrect++;
              incorrectIds.push(q.id);
            } else {
              unanswered++;
              unansweredIds.push(q.id);
            }
            entries.push({ idx: i, q: q, ans: ans, hasAns: hasAns, isRight: isRight, status: status });
          }

          return {
            entries: entries,
            correct: correct,
            incorrect: incorrect,
            unanswered: unanswered,
            total: total,
            missedIds: incorrectIds.concat(unansweredIds)
          };
        }

        function renderItemStudyLinksHtml(category) {
          if (!S) return '';
          var links = S.getReviewLinks('cpp', category);
          if (!links.length) return '';
          return '<div class="result-study-links"><span>Review topic:</span>' +
            links.map(function (l) {
              return '<a href="' + Q.escapeHtml(l.href) + '">' + Q.escapeHtml(l.label) + '</a>';
            }).join('') +
            '</div>';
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
            var qHeading = activeSession && typeof item.pos === 'number'
              ? ('Session Q' + (item.pos + 1) + ' · Bank #' + (item.idx + 1))
              : ('Question ' + (item.idx + 1));

            html += '<article class="result-item ' + item.status + '">' +
              '<div class="result-item-head">' +
                '<span class="kicker">' + qHeading + '</span>' +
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
              (!item.isRight ? renderItemStudyLinksHtml(item.q.category) : '') +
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
          var denom = data.total;
          var pct = denom > 0 ? Math.round((data.correct / denom) * 100) : 0;
          var elapsed = activeSession ? activeSession.timeElapsed : state.timeElapsed;
          lastResultMissedIds = data.missedIds || [];

          if (resultsKicker) {
            resultsKicker.textContent = activeSession
              ? ('Short Session Summary · ' + activeSession.label)
              : 'Quiz Summary';
          }
          scoreEl.textContent = (activeSession ? 'Session Score: ' : '') + data.correct + ' / ' + denom + ' (' + pct + '%)';
          scoreDetailsEl.textContent = activeSession
            ? ('Completed in ' + formatTime(elapsed) + '. Full-bank progress stays separate.')
            : ('Completed in ' + formatTime(elapsed) + '.');
          resultsStatsEl.innerHTML =
            '<div class="stat-box"><span class="stat-value">' + data.correct + '</span><span class="stat-label">Correct</span></div>' +
            '<div class="stat-box"><span class="stat-value">' + data.incorrect + '</span><span class="stat-label">Incorrect</span></div>' +
            '<div class="stat-box"><span class="stat-value">' + data.unanswered + '</span><span class="stat-label">Unanswered</span></div>' +
            '<div class="stat-box"><span class="stat-value">' + formatTime(elapsed) + '</span><span class="stat-label">Time</span></div>';

          if (retryMissedBtn) {
            if (lastResultMissedIds.length > 0) {
              var retryCount = activeSession ? lastResultMissedIds.length : Math.min(S.DEFAULT_SESSION_SIZE, lastResultMissedIds.length);
              retryMissedBtn.hidden = false;
              retryMissedBtn.textContent = 'Retry Missed Questions (' + retryCount + ')';
            } else {
              retryMissedBtn.hidden = true;
            }
          }
          if (newSessionBtn) newSessionBtn.hidden = !activeSession;
          if (exitSessionResultsBtn) exitSessionResultsBtn.hidden = !activeSession;
          if (retakeBtn) retakeBtn.hidden = Boolean(activeSession);
          if (reviewBackBtn) reviewBackBtn.textContent = activeSession ? 'Back to Session' : 'Back to Questions';

          if (resultsStudyLinks && S) {
            var missedCats = [];
            for (var mi = 0; mi < data.entries.length; mi++) {
              if (!data.entries[mi].isRight) missedCats.push(data.entries[mi].q.category);
            }
            var links = S.collectReviewLinksForCategories('cpp', missedCats).slice(0, 6);
            if (links.length > 0) {
              resultsStudyLinks.innerHTML =
                '<p class="results-study-links-title">Review matching study modules and interactive labs for missed topics</p>' +
                '<div class="results-study-link-list">' +
                  links.map(function (l) {
                    return '<a href="' + Q.escapeHtml(l.href) + '">' + Q.escapeHtml(l.label) + '</a>';
                  }).join('') +
                '</div>';
              resultsStudyLinks.hidden = false;
            } else {
              resultsStudyLinks.innerHTML = '';
              resultsStudyLinks.hidden = true;
            }
          }

          if (categoryBreakdownCard && categoryBreakdownBody) {
            var catMap = Object.create(null);
            for (var bi = 0; bi < data.entries.length; bi++) {
              var bItem = data.entries[bi];
              var bCat = bItem.q.category || 'General';
              if (!catMap[bCat]) catMap[bCat] = { topic: bCat, correct: 0, total: 0 };
              catMap[bCat].total++;
              if (bItem.isRight) catMap[bCat].correct++;
            }
            var catRows = Object.keys(catMap).map(function (k) {
              var r = catMap[k];
              r.pct = r.total > 0 ? Math.round((r.correct / r.total) * 100) : 0;
              return r;
            });
            catRows.sort(function (a, b) {
              if (a.pct !== b.pct) return a.pct - b.pct;
              return a.topic.localeCompare(b.topic);
            });
            if (catRows.length > 0) {
              categoryBreakdownBody.innerHTML = catRows.map(function (r) {
                return '<tr>' +
                  '<td>' + Q.escapeHtml(r.topic) + '</td>' +
                  '<td>' + r.correct + '</td>' +
                  '<td>' + r.total + '</td>' +
                  '<td><strong>' + r.pct + '%</strong></td>' +
                '</tr>';
              }).join('');
              categoryBreakdownCard.hidden = false;
            } else {
              categoryBreakdownBody.innerHTML = '';
              categoryBreakdownCard.hidden = true;
            }
          }

          quizView.hidden = true;
          resultsContainer.classList.add('active');
          renderResultsList(data);
          updateProgressUI();
          window.scrollTo({ top: 0, behavior: 'instant' });
          if (scoreEl) {
            scoreEl.tabIndex = -1;
            scoreEl.focus({ preventScroll: true });
          }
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
          isTimerRunning = true;
          if (activeSession) {
            activeSession.submitted = false;
            updateTimerButton();
            saveSession();
          } else {
            state.submitted = false;
            state.isTimerRunning = true;
            updateTimerButton();
            saveState();
          }
          showQuizView();
          renderQuestion();
        });

        // Timer
        function updateTimerDisplay() {
          var elapsed = activeSession ? activeSession.timeElapsed : state.timeElapsed;
          timerEl.textContent = formatTime(elapsed);
        }

        function updateTimerButton() {
          toggleTimerBtn.textContent = isTimerRunning ? 'Pause Timer' : 'Resume Timer';
        }

        function startTimer() {
          if (timerInterval) clearInterval(timerInterval);
          timerInterval = setInterval(function () {
            if (isTimerRunning) {
              if (activeSession) {
                activeSession.timeElapsed++;
                updateTimerDisplay();
                if (activeSession.timeElapsed % 5 === 0) saveSession();
              } else {
                state.timeElapsed++;
                updateTimerDisplay();
                if (state.timeElapsed % 5 === 0) saveState();
              }
            }
          }, 1000);
        }

        toggleTimerBtn.addEventListener('click', function () {
          modulePausedTimer = false;
          isTimerRunning = !isTimerRunning;
          if (!activeSession) state.isTimerRunning = isTimerRunning;
          updateTimerButton();
          saveActive();
        });

        window.addEventListener('quiz-storage-resolved', function (ev) {
          if (!ev || !ev.detail || ev.detail.key === STORAGE_KEY) {
            saveState();
          }
        });
        window.addEventListener('beforeunload', function () {
          saveActive();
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
            isTimerRunning = activeSession ? !activeSession.submitted : (!state.submitted && state.isTimerRunning);
          }
          updateTimerButton();
        }
        if (studyModules.length) {
          studyModules.forEach(function (module) { module.addEventListener('toggle', syncModuleTimer); });
          syncModuleTimer();
        }

        var launchedFromQuery = false;
        if (requestedSession && S) {
          if (requestedSession === 'resume') {
            launchedFromQuery = resumeSavedSession();
          } else if (requestedSession === 'review') {
            launchedFromQuery = startShortSession('review');
          } else if (requestedSession === 'path') {
            launchedFromQuery = startShortSession('path');
          } else if (requestedSession === '10' || requestedSession === 'topic') {
            launchedFromQuery = startShortSession('topic');
          }
        }

        if (!launchedFromQuery) {
          if (activeSession && activeSession.submitted) {
            updateProgressUI();
            updateAllNavStates();
            showResultsView();
          } else if (activeSession) {
            renderQuestion();
          } else if (state.submitted) {
            updateProgressUI();
            updateAllNavStates();
            showResultsView();
          } else {
            renderQuestion();
            if (requestedIndex >= 0 || firstInCategory >= 0) {
              saveState();
            }
          }
        }

        if (requestedIndex >= 0 || firstInCategory >= 0 || requestedSession) {
          var cleanUrl = new URL(window.location.href);
          cleanUrl.searchParams.delete('question');
          cleanUrl.searchParams.delete('category');
          cleanUrl.searchParams.delete('session');
          try { window.history.replaceState(null, '', cleanUrl); } catch (_) {}
        }
      });
    })();
