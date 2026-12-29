    function sentenceCase(text) {
      if (!text) {
        return text;
      }
      return text.charAt(0).toUpperCase() + text.slice(1);
    }

    function cleanSourceReferences(text, kind) {
      let value = String(text || '').replace(/\s+/g, ' ').trim();
      if (!value) {
        return value;
      }

      if (kind === 'question') {
        value = value
          .replace(/^According to the [^,?]+,\s*/i, '')
          .replace(/^In the presentation,\s*/i, '')
          .replace(/^In the [^,?]+ presentation,\s*/i, '')
          .replace(/^In the [^,?]+ slides?,\s*/i, '')
          .replace(/^In the [^,?]+ slide deck,\s*/i, '')
          .replace(/ in the course materials?/ig, '')
          .replace(/ in the course notes/ig, '')
          .replace(/ in the materials/ig, '')
          .replace(/ in the notes/ig, '')
          .replace(/ in the [^?.,]+ notes/ig, '')
          .replace(/ in the [a-z0-9-]+ notes/ig, '')
          .replace(/ from the [^?]+ presentation/ig, '')
          .replace(/ according to the [^?]+ presentation/ig, '')
          .replace(/ according to the [^?]+ slides?/ig, '')
          .replace(/ according to the [^?]+ slide deck/ig, '')
          .replace(/ according to the slide rule/ig, '')
          .replace(/ in the [^?]+ presentation/ig, '')
          .replace(/ in the [^?]+ slide deck/ig, '')
          .replace(/ in the [^?]+ slides/ig, '')
          .replace(/ given in the [^?]+ slides/ig, '')
          .replace(/ according to the presentation/ig, '')
          .replace(/ according to the slides/ig, '')
          .replace(/ in the presentation/ig, '')
          .replace(/ in the slides/ig, '')
          .replace(/ in the slide deck/ig, '')
          .replace(/\s{2,}/g, ' ')
          .trim();

        return sentenceCase(value);
      }

      value = value
        .replace(/^Both the [^,.]*(?:presentation|presentations|slides?|handout|notes?|materials?|conspect|chapter)[^,.]* (?:state|states|say|says|explain|explains|describe|describes|define|defines)\s+(?:that\s+)?/i, '')
        .replace(/^The [^,.]*(?:presentation|presentations|slides?|slide deck|handout|notes?|materials?|conspect|chapter)[^,.]* (?:state|states|say|says|explain|explains|describe|describes|define|defines|list|lists|note|notes|show|shows|identify|identifies|attribute|attributes|place|places|expand|expands)\s+(?:that\s+)?/i, '')
        .replace(/ in the [^.,]+ notes/ig, '')
        .replace(/ according to the [^.,]+ slides?/ig, '')
        .replace(/ according to the [^.,]+ slide deck/ig, '')
        .replace(/\s{2,}/g, ' ')
        .trim();

      return sentenceCase(value);
    }

    function sanitizeQuizData(items) {
      const categoryMap = {
        'Course Intro': 'Introduction',
        'Control Unit Slides': 'Control Unit',
        'Memory Slides': 'Memory',
        'Functional Organization Slides': 'Functional Organization',
        'External Memory Slides': 'External Memory'
      };

      const questionOverrides = new Map([
        ['In the von Neumann proposal summarized in the course material, which three main parts form the computer architecture?', 'In the von Neumann model, which three main parts form the computer architecture?'],
        ['What does the Princeton architecture mean in the course notes?', 'Which architecture uses the same memory for both instructions and data?'],
        ['Which four lines are identified in the SPI presentation?', 'Which four signal lines are used in SPI?'],
        ['Why does the presentation load 2 * myStr into the Z pointer before calling puts?', 'Why is 2 * myStr loaded into the Z pointer before calling puts?'],
        ['In the presentation, bitrate refers to what?', 'What does bitrate refer to?'],
        ['In the presentation, baudrate refers to what?', 'What does baudrate refer to?'],
        ['What does the presentation say assemblers essentially perform?', 'What do assemblers essentially perform?'],
        ['How large is the status register in the AVR status-register presentation?', 'How large is the AVR status register?'],
        ['For an input-output instruction in the same presentation, what is the value of the last bit?', 'For an input-output instruction, what is the value of the last bit?'],
        ['In the control-unit notes, what is a microoperation?', 'What is a microoperation?'],
        ['What is the Intel 8085 according to the presentation?', 'What is the Intel 8085?'],
        ['What is the core idea of Von Neumann architecture in the functional-organization presentation?', 'What is the core idea of Von Neumann architecture?'],
        ['How is external memory described in the external-memory presentation?', 'How is external memory described?'],
        ['What does the instruction buffer register hold according to the slide deck?', 'What does the instruction buffer register hold?'],
        ['Which item is presented as an SPI advantage?', 'Which SPI feature allows simultaneous sending and receiving of data?']
      ]);

      items.forEach((item) => {
        if (categoryMap[item.category]) {
          item.category = categoryMap[item.category];
        }

        if (item.question === 'What does the Princeton architecture mean in the course notes?') {
          item.options = [
            'Von Neumann architecture',
            'Harvard architecture',
            'RISC architecture',
            'EPIC architecture'
          ];
          item.correct = 0;
          item.explanation = 'Von Neumann architecture stores instructions and data in the same memory, while Harvard architecture separates them.';
        }

        if (item.question === 'Which item is presented as an SPI advantage?') {
          item.explanation = 'Separate MOSI and MISO lines let SPI support full-duplex data transfer.';
        }

        if (item.explanation === 'The MPA input list in the notes includes the clock, instruction register, flags, and control signals from the control bus.') {
          item.explanation = 'The inputs include the clock, instruction register, flags, and control signals from the control bus.';
        }

        item.question = questionOverrides.get(item.question) || cleanSourceReferences(item.question, 'question');
        item.explanation = cleanSourceReferences(item.explanation, 'explanation');
      });
    }

    sanitizeQuizData(quizData);

    (function () {
      'use strict';

      const STORAGE_KEY = 'css-quiz-state-v1';
      const TOTAL = quizData.length;
      const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
      const S = window.quizSession;
      const idToIndex = new Map(quizData.map((q, i) => [q.id, i]));

      // ---------- Safe escaping & code formatting ----------
      function escapeHtml(value) {
        return String(value == null ? '' : value)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
      }

      function looksLikeCodeSnippet(text) {
        const candidate = String(text || '').trim();
        if (!candidate) return false;
        let score = 0;
        if ((candidate.match(/;/g) || []).length >= 1) score += 2;
        if (candidate.indexOf('\n') !== -1) score += 1;
        const patterns = [
          /\b(?:int|char|float|double|bool|void|const|long|short|unsigned|signed|for|while|if|else|switch|case|return|ldi|lds|sts|rcall|ret|cpi|breq|rjmp)\b/,
          /[{}]/,
          /<<|>>/,
          /\b[A-Za-z_]\w*\s*\([^)]*\)/,
          /\[[^\]]*\]/,
          /->/
        ];
        for (let i = 0; i < patterns.length; i++) {
          if (patterns[i].test(candidate)) score += 1;
        }
        return score >= 3;
      }

      let codeBlockCounter = 0;
      let tableWrapCounter = 0;

      function renderCodeBlock(codeText, label) {
        // Preserve newlines strictly so // comments only ever extend to end-of-line.
        codeBlockCounter += 1;
        const lines = String(codeText || '').replace(/\r\n?/g, '\n').split('\n');
        const safeLines = lines.map((line) => escapeHtml(line));
        const ariaLabel = escapeHtml((label || 'Code snippet') + ' ' + codeBlockCounter);
        return '<pre class="code-block" tabindex="0" role="region" aria-label="' + ariaLabel + '"><code>' +
          safeLines.join('\n') +
          '</code></pre>';
      }

      function formatTextWithCode(text, label) {
        const normalized = String(text || '').replace(/\r\n?/g, '\n').trim();
        if (!normalized) return '';
        const lines = normalized.split('\n');
        const codeStart = lines.findIndex((line) => looksLikeCodeSnippet(line));
        if (codeStart > 0) {
          const lead = lines.slice(0, codeStart).join('\n').trim();
          const code = lines.slice(codeStart).join('\n').trim();
          if (code) {
            return (lead ? '<span class="question-copy">' + escapeHtml(lead).replace(/\n/g, '<br>') + '</span>' : '') +
              renderCodeBlock(code, label);
          }
        }
        if (looksLikeCodeSnippet(normalized)) {
          return renderCodeBlock(normalized, label);
        }
        return escapeHtml(normalized).replace(/\n/g, '<br>');
      }

      function formatOptionHtml(text, label) {
        const value = String(text || '').trim();
        if (!value) return '';
        if (looksLikeCodeSnippet(value)) {
          return renderCodeBlock(value, label);
        }
        return escapeHtml(value).replace(/\n/g, '<br>');
      }

      function renderDiagramHtml(diagram, label) {
        if (!diagram) return '';
        if (diagram.kind === 'svg') {
          var svg = diagram.svg.replace('<text x="36" y="42">Word line (Select)</text>',
            '<text x="140" y="42">Word line (Select)</text>').replace('<text x="196" y="76" text-anchor="middle"',
            '<text x="204" y="78" text-anchor="start"');
          return '<figure class="diagram-figure">' +
            svg +
            '<figcaption class="diagram-caption">' + escapeHtml(diagram.caption || 'Reconstructed diagram') + '</figcaption>' +
            '</figure>';
        }
        if (diagram.kind === 'table' && Array.isArray(diagram.headers) && Array.isArray(diagram.rows)) {
          tableWrapCounter += 1;
          const tableLabel = escapeHtml((label || diagram.caption || 'Truth table') + ' ' + tableWrapCounter);
          const thead = '<thead><tr>' +
            diagram.headers.map((h) => '<th scope="col">' + escapeHtml(h) + '</th>').join('') +
            '</tr></thead>';
          const tbody = '<tbody>' +
            diagram.rows.map((row) => '<tr>' +
              row.map((cell) => '<td>' + escapeHtml(cell) + '</td>').join('') +
              '</tr>').join('') +
            '</tbody>';
          return '<figure class="diagram-figure">' +
            '<div class="table-wrap" tabindex="0" role="region" aria-label="' + tableLabel + '"><table class="truth-table">' + thead + tbody + '</table></div>' +
            '<figcaption class="diagram-caption">' + escapeHtml(diagram.caption || 'Reconstructed truth table') + '</figcaption>' +
            '</figure>';
        }
        return '';
      }

      // ---------- Option shuffling rules ----------
      const PIN_TO_END_RE = /\b(?:all of the above|none of the above|all of these|none of these|both of the above|neither of the above)\b/i;
      const LETTER_REF_RE = /(?:\bboth\s+[a-f]\s+(?:and|&)\s+[a-f]\b|\boptions?\s+[a-f]\b|\bchoices?\s+[a-f]\b|\b[a-f]\s+and\s+[a-f]\s+only\b|\babove\b|\bbelow\b)/i;

      function fisherYates(arr) {
        const out = arr.slice();
        for (let i = out.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = out[i];
          out[i] = out[j];
          out[j] = tmp;
        }
        return out;
      }

      function createOptionOrder(options) {
        const count = options.length;
        const base = [];
        for (let i = 0; i < count; i++) base.push(i);
        if (count <= 1) return base;

        // Do not shuffle if any option references other option letters or positions
        for (let i = 0; i < count; i++) {
          if (LETTER_REF_RE.test(options[i])) {
            return base;
          }
        }

        // Pin All/None of the above options to the end
        const movable = [];
        const pinned = [];
        for (let i = 0; i < count; i++) {
          if (PIN_TO_END_RE.test(options[i])) {
            pinned.push(i);
          } else {
            movable.push(i);
          }
        }

        return fisherYates(movable).concat(pinned);
      }

      function createAllOptionOrders() {
        return quizData.map((q) => createOptionOrder(q.options || []));
      }

      function isValidOrder(order, optLen) {
        if (!Array.isArray(order) || order.length !== optLen) return false;
        const seen = new Set();
        for (let i = 0; i < order.length; i++) {
          const v = order[i];
          if (typeof v !== 'number' || !Number.isInteger(v) || v < 0 || v >= optLen || seen.has(v)) {
            return false;
          }
          seen.add(v);
        }
        return true;
      }

      // ---------- State & localStorage persistence ----------
      function freshState() {
        return {
          currentQuestion: 0,
          userAnswers: Array(TOTAL).fill(null),
          checkedMap: {},
          optionOrders: createAllOptionOrders(),
          timeElapsed: 0,
          isTimerRunning: true,
          submitted: false,
          resultFilter: 'all',
          activeCategory: 'ALL',
          searchQuery: ''
        };
      }

      function loadState() {
        const fallback = freshState();
        try {
          const raw = window.localStorage.getItem(STORAGE_KEY);
          if (!raw) return fallback;
          const parsed = window.quizProgress.decode(JSON.parse(raw), quizData, 'css');
          if (!parsed || typeof parsed !== 'object') return fallback;

          if (typeof parsed.currentQuestion === 'number' && parsed.currentQuestion >= 0 && parsed.currentQuestion < TOTAL) {
            fallback.currentQuestion = Math.floor(parsed.currentQuestion);
          }
          if (Array.isArray(parsed.userAnswers) && parsed.userAnswers.length === TOTAL) {
            fallback.userAnswers = parsed.userAnswers.map((v, i) => {
              const q = quizData[i];
              if (q.type === 'shortanswer' || q.options.length === 0) {
                return typeof v === 'string' ? v : null;
              }
              return (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < q.options.length) ? v : null;
            });
          }
          if (parsed.checkedMap && typeof parsed.checkedMap === 'object' && !Array.isArray(parsed.checkedMap)) {
            fallback.checkedMap = parsed.checkedMap;
          }
          if (Array.isArray(parsed.optionOrders) && parsed.optionOrders.length === TOTAL) {
            fallback.optionOrders = parsed.optionOrders.map((ord, i) =>
              isValidOrder(ord, quizData[i].options.length) ? ord : createOptionOrder(quizData[i].options)
            );
          }
          if (typeof parsed.timeElapsed === 'number' && Number.isFinite(parsed.timeElapsed) && parsed.timeElapsed >= 0) {
            fallback.timeElapsed = Math.floor(parsed.timeElapsed);
          }
          if (typeof parsed.isTimerRunning === 'boolean') {
            fallback.isTimerRunning = parsed.isTimerRunning;
          }
          if (typeof parsed.submitted === 'boolean') {
            fallback.submitted = parsed.submitted;
          }
          if (['all', 'incorrect', 'unanswered', 'correct'].indexOf(parsed.resultFilter) !== -1) {
            fallback.resultFilter = parsed.resultFilter;
          }
          if (typeof parsed.activeCategory === 'string') {
            fallback.activeCategory = parsed.activeCategory;
          }
          if (typeof parsed.searchQuery === 'string') {
            fallback.searchQuery = parsed.searchQuery;
          }
        } catch (err) {
          // Ignore storage read errors (e.g. restricted privacy mode)
        }
        return fallback;
      }

      const storageGuard = window.quizStorageGuard.create(STORAGE_KEY, { label: 'full-bank progress' });
      let pendingSessionClear = false;
      const sessionGuard = S ? window.quizStorageGuard.create(S.storageKey('css'), {
        label: 'practice session',
        onResolve: () => {
          if (activeSession) {
            saveSession();
          } else if (pendingSessionClear) {
            pendingSessionClear = false;
            clearSavedSession();
          }
        }
      }) : null;
      let state = loadState();
      const urlParams = new URLSearchParams(window.location.search);
      const requestedId = urlParams.get('question');
      const requestedSession = urlParams.get('session');
      const requestedStudyPath = urlParams.get('study');
      const requestedIndex = quizData.findIndex((q) => q.id === requestedId);
      if (requestedIndex >= 0) {
        state.currentQuestion = requestedIndex;
        state.activeCategory = 'ALL';
        state.searchQuery = '';
        state.submitted = false;
      }

      const savedSessionOnLoad = S ? S.load(window.localStorage, 'css', quizData) : null;
      let activeSession = null;
      let pausedSession = null;
      if (savedSessionOnLoad) {
        if (requestedIndex >= 0) {
          if (S.hasUnfinishedSession(savedSessionOnLoad)) pausedSession = savedSessionOnLoad;
        } else {
          activeSession = savedSessionOnLoad;
        }
      }

      let sessionTimerRunning = activeSession ? !activeSession.submitted : false;
      let timerInterval = null;
      let rovingNavIdx = activeSession
        ? (idToIndex.get(activeSession.questionIds[activeSession.currentPos]) ?? 0)
        : state.currentQuestion;
      let lastTriggerEl = null;
      let lastResultMissedIds = [];

      function saveState() {
        try {
          storageGuard.save(window.quizProgress.encode(state, quizData, 'css'));
        } catch (err) {
          // Ignore storage quota/access errors
        }
      }

      function saveSession() {
        if (S && activeSession) {
          return S.save(window.localStorage, 'css', activeSession, quizData, sessionGuard);
        }
        return false;
      }

      function clearSavedSession() {
        if (!S) return true;
        const ok = S.clear(window.localStorage, 'css', sessionGuard);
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
          const id = activeSession.questionIds[activeSession.currentPos];
          const mapped = idToIndex.get(id);
          return mapped !== undefined ? mapped : 0;
        }
        return state.currentQuestion;
      }

      function isAnsweredVal(val, q) {
        if (val === null || val === undefined) return false;
        if (q && (q.type === 'shortanswer' || !Array.isArray(q.options) || q.options.length === 0)) {
          return typeof val === 'string' && val.trim().length > 0;
        }
        return val !== '';
      }

      function isAnswerCorrect(val, q) {
        if (!isAnsweredVal(val, q)) return false;
        return val === q.correct;
      }

      function getUserAnswer(qIndex) {
        if (activeSession) {
          const qId = quizData[qIndex].id;
          return Object.prototype.hasOwnProperty.call(activeSession.answers, qId)
            ? activeSession.answers[qId]
            : null;
        }
        return state.userAnswers[qIndex];
      }

      function setUserAnswer(qIndex, val) {
        const q = quizData[qIndex];
        if (activeSession) {
          if (!isAnsweredVal(val, q)) {
            delete activeSession.answers[q.id];
          } else {
            activeSession.answers[q.id] = val;
          }
          return;
        }
        state.userAnswers[qIndex] = isAnsweredVal(val, q) ? val : null;
      }

      function isQuestionChecked(qIndex) {
        if (activeSession) {
          return activeSession.checked[quizData[qIndex].id] === true;
        }
        return Boolean(state.checkedMap[qIndex]);
      }

      function setQuestionChecked(qIndex, flag) {
        if (activeSession) {
          const qId = quizData[qIndex].id;
          if (flag) activeSession.checked[qId] = true;
          else delete activeSession.checked[qId];
          return;
        }
        if (flag) state.checkedMap[qIndex] = true;
        else delete state.checkedMap[qIndex];
      }

      // ---------- DOM references ----------
      const sidebar = document.getElementById('sidebar');
      const sidebarToggle = document.getElementById('sidebar-toggle');
      const sidebarClose = document.getElementById('sidebar-close');
      const sidebarBackdrop = document.getElementById('sidebar-backdrop');
      const categoryFilter = document.getElementById('category-filter');
      const searchInput = document.getElementById('search-input');
      const questionNav = document.getElementById('question-nav');
      const navMatchCount = document.getElementById('nav-match-count');
      const navEmpty = document.getElementById('nav-empty');

      const sidebarProgressText = document.getElementById('sidebar-progress-text');
      const sidebarProgressBar = document.getElementById('sidebar-progress-bar');
      const sidebarProgressFill = document.getElementById('sidebar-progress-fill');
      const statAnswered = document.getElementById('stat-answered');
      const statUnanswered = document.getElementById('stat-unanswered');
      const statChecked = document.getElementById('stat-checked');

      const headerTotalCount = document.getElementById('header-total-count');
      const timerEl = document.getElementById('timer');
      const toggleTimerBtn = document.getElementById('toggle-timer');

      const sessionLauncher = document.getElementById('session-launcher');
      const resumeSessionBtn = document.getElementById('resume-session-btn');
      const discardSavedSessionBtn = document.getElementById('discard-saved-session-btn');
      const startTopicSessionBtn = document.getElementById('start-topic-session-btn');
      const startReviewSessionBtn = document.getElementById('start-review-session-btn');
      const startPathSessionBtn = document.getElementById('start-path-session-btn');
      const sessionBanner = document.getElementById('session-banner');
      const sessionBannerText = document.getElementById('session-banner-text');
      const sessionProgressFill = document.getElementById('session-progress-fill');
      const exitSessionBtn = document.getElementById('exit-session-btn');
      const discardSessionBtn = document.getElementById('discard-session-btn');
      const sessionPrompt = document.getElementById('session-prompt');
      const sessionPromptText = document.getElementById('session-prompt-text');
      const sessionPromptActions = document.getElementById('session-prompt-actions');
      const sessionStatusNote = document.getElementById('session-status-note');

      const quizCard = document.getElementById('quiz-card');
      const questionKicker = document.getElementById('question-kicker');
      const questionCategory = document.getElementById('question-category');
      const questionText = document.getElementById('question-text');
      const questionDiagram = document.getElementById('question-diagram');
      const optionsMount = document.getElementById('options-mount');
      const checkBtn = document.getElementById('check-btn');
      const clearAnswerBtn = document.getElementById('clear-answer-btn');
      const feedbackBox = document.getElementById('answer-feedback');
      const prevBtn = document.getElementById('prev-btn');
      const nextBtn = document.getElementById('next-btn');
      const submitBtn = document.getElementById('submit-btn');
      const resetBtn = document.getElementById('reset-btn');

      const resultsSection = document.getElementById('results-section');
      const resultsKicker = document.getElementById('results-kicker');
      const scoreHeading = document.getElementById('score-heading');
      const scoreDetails = document.getElementById('score-details');
      const resultsStudyLinks = document.getElementById('results-study-links');
      const categoryBreakdownBody = document.getElementById('category-breakdown-body');
      const resultsList = document.getElementById('results-list');
      const retryMissedBtn = document.getElementById('retry-missed-btn');
      const newSessionBtn = document.getElementById('new-session-btn');
      const reviewBackBtn = document.getElementById('review-back-btn');
      const retakeBtn = document.getElementById('retake-btn');
      const exitSessionResultsBtn = document.getElementById('exit-session-results-btn');

      const submitDialog = document.getElementById('submit-dialog');
      const submitDialogTitle = document.getElementById('submit-dialog-title');
      const submitDialogSummary = document.getElementById('submit-dialog-summary');
      const confirmSubmitBtn = document.getElementById('confirm-submit-btn');
      const resetDialog = document.getElementById('reset-dialog');
      const confirmResetBtn = document.getElementById('confirm-reset-btn');

      headerTotalCount.textContent = String(TOTAL);
      sidebarProgressBar.setAttribute('aria-valuemax', String(TOTAL));

      // ---------- Helpers ----------
      function formatTime(totalSeconds) {
        const mins = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
        const secs = (totalSeconds % 60).toString().padStart(2, '0');
        return mins + ':' + secs;
      }

      function showSessionNote(message) {
        if (!sessionStatusNote) return;
        if (!message) {
          sessionStatusNote.textContent = '';
          sessionStatusNote.hidden = true;
        } else {
          sessionStatusNote.textContent = message;
          sessionStatusNote.hidden = false;
        }
      }

      function countFullBankAnswered() {
        let count = 0;
        for (let i = 0; i < TOTAL; i++) {
          if (isAnsweredVal(state.userAnswers[i], quizData[i])) count++;
        }
        return count;
      }

      function countFullBankChecked() {
        return Object.keys(state.checkedMap).filter((k) => state.checkedMap[k]).length;
      }

      function countActiveStats() {
        if (activeSession && S) {
          const evalRes = S.evaluateSession(activeSession, quizData, isAnsweredVal, isAnswerCorrect);
          return {
            total: evalRes.total,
            answered: evalRes.answered,
            unanswered: evalRes.unanswered,
            checked: evalRes.checked
          };
        }
        const answered = countFullBankAnswered();
        return {
          total: TOTAL,
          answered: answered,
          unanswered: TOTAL - answered,
          checked: countFullBankChecked()
        };
      }

      function collectReviewIds() {
        const seen = new Set();
        const ids = [];
        try {
          if (window.studyFlags && typeof window.studyFlags.read === 'function') {
            const flags = window.studyFlags.read().css || [];
            flags.forEach((id) => {
              if (idToIndex.has(id) && !seen.has(id)) {
                seen.add(id);
                ids.push(id);
              }
            });
          }
        } catch (_) {}
        for (let i = 0; i < TOTAL; i++) {
          const q = quizData[i];
          const ans = state.userAnswers[i];
          if (state.checkedMap[i] && isAnsweredVal(ans, q) && !isAnswerCorrect(ans, q) && !seen.has(q.id)) {
            seen.add(q.id);
            ids.push(q.id);
          }
        }
        return ids;
      }

      function collectUnansweredIds() {
        const ids = [];
        for (let i = 0; i < TOTAL; i++) {
          if (!isAnsweredVal(state.userAnswers[i], quizData[i])) {
            ids.push(quizData[i].id);
          }
        }
        return ids;
      }

      function getFilteredIndices() {
        const cat = state.activeCategory || 'ALL';
        const q = (state.searchQuery || '').trim().toLowerCase();
        const matches = [];
        for (let i = 0; i < TOTAL; i++) {
          const item = quizData[i];
          if (cat !== 'ALL' && item.category !== cat) continue;
          if (q) {
            const hay = ((i + 1) + ' ' + item.question + ' ' + item.category + ' ' + item.options.join(' ')).toLowerCase();
            if (hay.indexOf(q) === -1) continue;
          }
          matches.push(i);
        }
        return matches;
      }

      function getGridColumns() {
        const style = window.getComputedStyle(questionNav);
        const cols = style.gridTemplateColumns ? style.gridTemplateColumns.trim().split(/\s+/).length : 5;
        return Math.max(1, cols);
      }

      // Share the mobile drawer's focus and visibility behavior with the C/C++ quiz.
      const drawer = window.mcqQuiz.initSidebarDrawer();
      function isMobileViewport() { return drawer.isMobile(); }
      function closeSidebar(restoreFocus) { drawer.close(restoreFocus); }

      // ---------- Dialog helpers ----------
      function openDialog(dialog, trigger) {
        lastTriggerEl = trigger || document.activeElement;
        if (typeof dialog.showModal === 'function') {
          dialog.showModal();
        } else {
          dialog.setAttribute('open', '');
        }
      }

      function closeDialog(dialog) {
        if (typeof dialog.close === 'function' && dialog.open) {
          dialog.close();
        } else {
          dialog.removeAttribute('open');
        }
        if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
          lastTriggerEl.focus();
        }
        lastTriggerEl = null;
      }

      document.querySelectorAll('[data-dialog-close]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-dialog-close');
          const dlg = document.getElementById(id);
          if (dlg) closeDialog(dlg);
        });
      });

      [submitDialog, resetDialog].forEach((dlg) => {
        dlg.addEventListener('cancel', (e) => {
          e.preventDefault();
          closeDialog(dlg);
        });
        dlg.addEventListener('click', (e) => {
          if (e.target === dlg) closeDialog(dlg);
        });
      });

      // ---------- Populate categories ----------
      const categoryCounts = new Map();
      quizData.forEach((item) => {
        categoryCounts.set(item.category, (categoryCounts.get(item.category) || 0) + 1);
      });
      categoryCounts.forEach((count, category) => {
        const opt = document.createElement('option');
        opt.value = category;
        opt.textContent = category + ' (' + count + ')';
        categoryFilter.appendChild(opt);
      });
      if (state.activeCategory !== 'ALL' && !categoryCounts.has(state.activeCategory)) {
        state.activeCategory = 'ALL';
      }
      categoryFilter.value = state.activeCategory;
      searchInput.value = state.searchQuery;

      // ---------- Build question navigator with roving tabindex ----------
      const navButtons = [];
      for (let i = 0; i < TOTAL; i++) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'q-nav-btn';
        btn.textContent = String(i + 1);
        btn.setAttribute('data-q-index', String(i));
        btn.setAttribute('aria-label', 'Go to question ' + (i + 1));
        btn.setAttribute('tabindex', i === rovingNavIdx ? '0' : '-1');
        btn.addEventListener('click', () => {
          if (activeSession && btn.hasAttribute('data-session-pos')) {
            goToSessionPos(Number(btn.getAttribute('data-session-pos')));
          } else {
            goToQuestion(i);
          }
          if (isMobileViewport()) {
            closeSidebar(false);
            const heading = document.getElementById('question-text');
            heading.tabIndex = -1;
            heading.focus();
          }
        });
        navButtons.push(btn);
        questionNav.appendChild(btn);
      }

      function setRovingFocus(idx, shouldFocus) {
        if (idx < 0 || idx >= TOTAL) return;
        navButtons[rovingNavIdx].setAttribute('tabindex', '-1');
        rovingNavIdx = idx;
        navButtons[rovingNavIdx].setAttribute('tabindex', '0');
        if (shouldFocus) {
          navButtons[rovingNavIdx].focus();
        }
      }

      function getVisibleNavIndices() {
        if (activeSession) {
          return activeSession.questionIds
            .map((id) => idToIndex.get(id))
            .filter((idx) => idx !== undefined);
        }
        return getFilteredIndices();
      }

      questionNav.addEventListener('keydown', (e) => {
        const visible = getVisibleNavIndices();
        if (visible.length === 0) return;
        let pos = visible.indexOf(rovingNavIdx);
        if (pos === -1) pos = 0;
        const cols = getGridColumns();
        let nextPos = pos;

        if (e.key === 'ArrowRight') nextPos = Math.min(visible.length - 1, pos + 1);
        else if (e.key === 'ArrowLeft') nextPos = Math.max(0, pos - 1);
        else if (e.key === 'ArrowDown') nextPos = Math.min(visible.length - 1, pos + cols);
        else if (e.key === 'ArrowUp') nextPos = Math.max(0, pos - cols);
        else if (e.key === 'Home') nextPos = 0;
        else if (e.key === 'End') nextPos = visible.length - 1;
        else return;

        e.preventDefault();
        setRovingFocus(visible[nextPos], true);
      });

      function updateSubmitButtonLabel() {
        if (!submitBtn) return;
        if (activeSession) {
          submitBtn.textContent = 'Submit Session (' + activeSession.questionIds.length + ')';
          return;
        }
        const isFiltered = state.activeCategory !== 'ALL' || Boolean((state.searchQuery || '').trim());
        submitBtn.textContent = isFiltered ? ('Submit Full Bank (' + TOTAL + ')') : 'Submit Quiz';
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
        actions.forEach((act) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'btn ' + (act.cls || 'btn-secondary');
          btn.textContent = act.label;
          btn.addEventListener('click', act.onClick);
          sessionPromptActions.appendChild(btn);
        });
        sessionPrompt.hidden = false;
      }

      function updateSessionBarUI() {
        if (!sessionLauncher || !sessionBanner) return;
        if (activeSession) {
          sessionLauncher.hidden = true;
          sessionBanner.hidden = false;
          const stats = countActiveStats();
          const len = activeSession.questionIds.length;
          const pos = activeSession.currentPos + 1;
          const pct = len > 0 ? Math.round((stats.answered / len) * 100) : 0;
          if (sessionBannerText) {
            sessionBannerText.textContent = activeSession.label + ' · Question ' + pos + ' of ' + len +
              ' · ' + stats.answered + ' answered, ' + stats.checked + ' checked · Full-bank progress kept separate';
          }
          if (sessionProgressFill) {
            sessionProgressFill.style.width = pct + '%';
          }
        } else {
          sessionLauncher.hidden = false;
          sessionBanner.hidden = true;
          const hasPaused = Boolean(S && S.hasUnfinishedSession(pausedSession));
          if (resumeSessionBtn) {
            resumeSessionBtn.hidden = !hasPaused;
            if (hasPaused) {
              const pAns = S.countSessionAnswered(pausedSession);
              resumeSessionBtn.textContent = 'Resume: ' + pausedSession.label + ' (' + pAns + '/' + pausedSession.questionIds.length + ')';
            }
          }
          if (discardSavedSessionBtn) {
            discardSavedSessionBtn.hidden = !hasPaused;
          }
          if (startTopicSessionBtn) {
            startTopicSessionBtn.textContent = state.activeCategory !== 'ALL'
              ? ('10-Q Session: ' + state.activeCategory)
              : '10-Question Session';
          }
          if (startReviewSessionBtn) {
            const revCount = collectReviewIds().length;
            startReviewSessionBtn.textContent = revCount > 0 ? ('Review Queue (' + revCount + ')') : 'Review Queue';
          }
          if (startPathSessionBtn && S) {
            const selPath = S.readSelectedPath(window.localStorage);
            startPathSessionBtn.textContent = 'Path: ' + S.pathDisplayName(selPath).replace(' path', '');
          }
        }
        updateSubmitButtonLabel();
      }

      function updateProgressAndNav() {
        const stats = countActiveStats();
        const denom = stats.total;
        const pct = denom > 0 ? Math.round((stats.answered / denom) * 100) : 0;

        sidebarProgressText.textContent = stats.answered + ' / ' + denom;
        sidebarProgressBar.setAttribute('aria-valuemax', String(denom));
        sidebarProgressBar.setAttribute('aria-valuenow', String(stats.answered));
        sidebarProgressFill.style.width = pct + '%';
        statAnswered.textContent = String(stats.answered);
        statUnanswered.textContent = String(stats.unanswered);
        statChecked.textContent = String(stats.checked);

        const sessionPosByIndex = new Map();
        if (activeSession) {
          activeSession.questionIds.forEach((id, pos) => {
            const idx = idToIndex.get(id);
            if (idx !== undefined) sessionPosByIndex.set(idx, pos);
          });
        }

        const visibleIndices = getVisibleNavIndices();
        const visibleSet = new Set(visibleIndices);
        navMatchCount.textContent = activeSession
          ? (visibleIndices.length + ' in session')
          : (visibleSet.size + ' shown');
        navEmpty.hidden = visibleSet.size > 0;

        const currentIdx = getActiveQuestionIndex();
        let activeVisible = false;
        for (let i = 0; i < TOTAL; i++) {
          const btn = navButtons[i];
          const isVis = visibleSet.has(i);
          btn.hidden = !isVis;
          btn.classList.remove('active', 'answered', 'checked-wrong');

          if (activeSession && sessionPosByIndex.has(i)) {
            const pos = sessionPosByIndex.get(i);
            btn.textContent = String(pos + 1);
            btn.setAttribute('data-session-pos', String(pos));
            btn.style.order = String(pos);
          } else {
            btn.textContent = String(i + 1);
            btn.removeAttribute('data-session-pos');
            btn.style.order = '';
          }

          const isCurrent = i === currentIdx;
          const ans = getUserAnswer(i);
          const hasAns = isAnsweredVal(ans, quizData[i]);
          const isChecked = isQuestionChecked(i);
          const isWrong = isChecked && hasAns && !isAnswerCorrect(ans, quizData[i]);

          if (isCurrent) {
            btn.classList.add('active');
            btn.setAttribute('aria-current', 'true');
            if (isVis) activeVisible = true;
          } else {
            btn.removeAttribute('aria-current');
            if (isWrong) {
              btn.classList.add('checked-wrong');
            } else if (hasAns) {
              btn.classList.add('answered');
            }
          }

          let statusText = 'unanswered';
          if (isWrong) statusText = 'answered, checked incorrect';
          else if (isChecked && hasAns) statusText = 'answered, checked correct';
          else if (hasAns) statusText = 'answered';
          const labelPrefix = activeSession && sessionPosByIndex.has(i)
            ? ('Session question ' + (sessionPosByIndex.get(i) + 1))
            : ('Question ' + (i + 1));
          btn.setAttribute('aria-label', labelPrefix + ', ' + statusText);
        }

        // Ensure exactly 1 visible button has tabindex="0"
        if (visibleIndices.length > 0) {
          if (activeVisible) {
            setRovingFocus(currentIdx, false);
          } else if (!visibleSet.has(rovingNavIdx)) {
            setRovingFocus(visibleIndices[0], false);
          }
        }
        updateSessionBarUI();
      }

      // ---------- Feedback rendering ----------
      function renderFeedback(qIndex) {
        const q = quizData[qIndex];
        const isChecked = isQuestionChecked(qIndex);
        if (!isChecked) {
          feedbackBox.innerHTML = '';
          checkBtn.textContent = 'Check Answer';
          return;
        }

        const userAns = getUserAnswer(qIndex);
        if (!isAnsweredVal(userAns, q)) {
          feedbackBox.innerHTML =
            '<div class="callout callout-note">' +
            '<span class="callout-label">Notice</span>' +
            '<p>Please select an answer first.</p>' +
            '</div>';
          checkBtn.textContent = 'Check Answer';
          return;
        }

        const isCorrect = isAnswerCorrect(userAns, q);
        const calloutClass = isCorrect ? 'callout-success' : 'callout-error';
        const label = isCorrect ? 'Correct' : 'Incorrect';
        let html = '<div class="callout ' + calloutClass + '">';
        html += '<span class="callout-label">' + label + '</span>';
        if (!isCorrect) {
          html += '<p>Correct answer: <strong>' + formatOptionHtml(q.options[q.correct], 'Question ' + (qIndex + 1) + ' correct answer code snippet') + '</strong></p>';
        }
        if (q.explanation) {
          html += '<p>' + escapeHtml(q.explanation) + '</p>';
        }
        html += '</div>';
        feedbackBox.innerHTML = html;
        checkBtn.textContent = 'Answer Checked';
      }

      // ---------- Option highlight sync (preserves keyboard focus!) ----------
      function updateOptionStylesInPlace() {
        const qIndex = getActiveQuestionIndex();
        const q = quizData[qIndex];
        const userAns = getUserAnswer(qIndex);
        const isChecked = isQuestionChecked(qIndex) && isAnsweredVal(userAns, q);

        const labels = optionsMount.querySelectorAll('label.option');
        labels.forEach((label) => {
          const origIdx = Number(label.getAttribute('data-orig-idx'));
          const input = label.querySelector('input[type="radio"]');
          const isSelected = userAns === origIdx;
          label.classList.toggle('is-selected', isSelected);
          label.classList.remove('is-correct', 'is-incorrect');
          if (input) input.checked = isSelected;

          if (isChecked) {
            if (origIdx === q.correct) {
              label.classList.add('is-correct');
            } else if (isSelected && origIdx !== q.correct) {
              label.classList.add('is-incorrect');
            }
          }
        });
        clearAnswerBtn.disabled = !isAnsweredVal(userAns, q);
      }

      function selectOption(origIdx) {
        const qIndex = getActiveQuestionIndex();
        setUserAnswer(qIndex, origIdx);
        // If user changes their answer after checking, clear check state
        if (isQuestionChecked(qIndex)) {
          setQuestionChecked(qIndex, false);
        }
        saveActive();
        updateOptionStylesInPlace();
        renderFeedback(qIndex);
        updateProgressAndNav();
      }

      function updatePrevNext() {
        if (activeSession) {
          prevBtn.disabled = activeSession.currentPos <= 0;
          nextBtn.disabled = activeSession.currentPos >= activeSession.questionIds.length - 1;
          return;
        }
        const filtered = getFilteredIndices();
        const pos = filtered.indexOf(state.currentQuestion);
        if (pos === -1) {
          prevBtn.disabled = state.currentQuestion <= 0;
          nextBtn.disabled = state.currentQuestion >= TOTAL - 1;
        } else {
          prevBtn.disabled = pos <= 0;
          nextBtn.disabled = pos >= filtered.length - 1;
        }
      }

      // ---------- Render active question ----------
      function renderQuestion() {
        const qIndex = getActiveQuestionIndex();
        const q = quizData[qIndex];
        const userAns = getUserAnswer(qIndex);

        questionKicker.textContent = activeSession
          ? ('Session Question ' + (activeSession.currentPos + 1) + ' of ' + activeSession.questionIds.length)
          : ('Question ' + (qIndex + 1) + ' of ' + TOTAL);
        questionCategory.textContent = activeSession
          ? (q.category + ' · Bank #' + (qIndex + 1))
          : q.category;
        questionText.innerHTML = formatTextWithCode(q.question, 'Question ' + (qIndex + 1) + ' code snippet');
        const oldFlag = document.getElementById('systems-study-flag');
        if (oldFlag) oldFlag.remove();
        const flag = window.studyFlags.button('css', q.id);
        flag.id = 'systems-study-flag';
        flag.addEventListener('click', () => {
          updateSessionBarUI();
        });
        clearAnswerBtn.parentElement.insertBefore(flag, clearAnswerBtn);
        questionDiagram.innerHTML = renderDiagramHtml(q.diagram, 'Question ' + (qIndex + 1) + ' truth table');

        optionsMount.innerHTML = '';

        if (q.type === 'shortanswer' || q.options.length === 0) {
          const wrap = document.createElement('div');
          wrap.className = 'field';
          const lbl = document.createElement('label');
          lbl.setAttribute('for', 'short-answer-' + qIndex);
          lbl.textContent = 'Your answer';
          const input = document.createElement('input');
          input.type = 'text';
          input.id = 'short-answer-' + qIndex;
          input.placeholder = 'Type your answer here...';
          input.value = typeof userAns === 'string' ? userAns : '';
          input.addEventListener('input', (e) => {
            setUserAnswer(qIndex, e.target.value);
            if (isQuestionChecked(qIndex)) {
              setQuestionChecked(qIndex, false);
              renderFeedback(qIndex);
            }
            clearAnswerBtn.disabled = !isAnsweredVal(e.target.value, q);
            saveActive();
            updateProgressAndNav();
          });
          wrap.appendChild(lbl);
          wrap.appendChild(input);
          optionsMount.appendChild(wrap);
        } else {
          const fieldset = document.createElement('fieldset');
          fieldset.className = 'options';
          const legend = document.createElement('legend');
          legend.className = 'sr-only';
          legend.textContent = 'Choose one answer for question ' + (qIndex + 1);
          fieldset.appendChild(legend);

          const order = state.optionOrders[qIndex];
          order.forEach((origIdx, displayPos) => {
            const optText = q.options[origIdx];
            const label = document.createElement('label');
            label.className = 'option';
            label.setAttribute('data-orig-idx', String(origIdx));

            const input = document.createElement('input');
            input.type = 'radio';
            input.name = 'question-' + qIndex;
            input.value = String(origIdx);
            input.checked = userAns === origIdx;
            input.addEventListener('change', () => {
              selectOption(origIdx);
            });

            const keySpan = document.createElement('span');
            keySpan.className = 'option-key';
            keySpan.setAttribute('aria-hidden', 'true');
            keySpan.textContent = (OPTION_LETTERS[displayPos] || String(displayPos + 1)) + '.';

            const textSpan = document.createElement('span');
            textSpan.className = 'option-text';
            textSpan.innerHTML = formatOptionHtml(optText, 'Question ' + (qIndex + 1) + ' option ' + (OPTION_LETTERS[displayPos] || String(displayPos + 1)) + ' code snippet');

            label.appendChild(input);
            label.appendChild(keySpan);
            label.appendChild(textSpan);
            fieldset.appendChild(label);
          });

          optionsMount.appendChild(fieldset);
          updateOptionStylesInPlace();
        }

        clearAnswerBtn.disabled = !isAnsweredVal(userAns, q);
        renderFeedback(qIndex);
        updatePrevNext();
        updateProgressAndNav();
      }

      function showQuizView() {
        quizCard.hidden = false;
        resultsSection.hidden = true;
        renderQuestion();
      }

      function goToQuestion(idx) {
        if (idx < 0 || idx >= TOTAL) return;
        state.currentQuestion = idx;
        state.submitted = false;
        saveState();
        showQuizView();
        if (navButtons[idx] && !navButtons[idx].hidden) {
          navButtons[idx].scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'nearest', inline: 'nearest' });
        }
      }

      function goToSessionPos(pos) {
        if (!activeSession) return;
        if (pos < 0 || pos >= activeSession.questionIds.length) return;
        activeSession.currentPos = pos;
        activeSession.submitted = false;
        saveSession();
        showQuizView();
        const idx = getActiveQuestionIndex();
        if (navButtons[idx] && !navButtons[idx].hidden) {
          navButtons[idx].scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'nearest', inline: 'nearest' });
        }
      }

      function buildSessionOptions(source, extraOpts) {
        const opts = Object.assign({
          kind: 'css',
          questions: quizData,
          source: source,
          size: S.DEFAULT_SESSION_SIZE,
          priorityIds: collectUnansweredIds()
        }, extraOpts || {});
        delete opts.forceReplace;
        delete opts.ignoreFilters;

        const isFiltered = !(extraOpts && extraOpts.ignoreFilters) && (
          state.activeCategory !== 'ALL' || Boolean((state.searchQuery || '').trim())
        );

        if (source === 'topic') {
          if (isFiltered) {
            const filtered = getFilteredIndices();
            opts.candidateIds = filtered.map((i) => quizData[i].id);
            const filteredCount = Math.min(S.DEFAULT_SESSION_SIZE, filtered.length);
            if ((state.searchQuery || '').trim()) {
              opts.label = 'Filtered Practice (' + filteredCount + '-question session)';
            } else {
              opts.category = state.activeCategory;
              opts.label = state.activeCategory + ' (' + filteredCount + '-question session)';
            }
          }
        } else if (source === 'review') {
          opts.reviewIds = collectReviewIds();
        } else if (source === 'path') {
          const validPaths = ['beginner', 'intermediate', 'exam'];
          opts.pathId = (extraOpts && extraOpts.pathId) || (validPaths.indexOf(requestedStudyPath) !== -1
            ? requestedStudyPath
            : S.readSelectedPath(window.localStorage));
        }
        return { opts: opts, isFiltered: isFiltered };
      }

      function resumeSavedSession() {
        const target = activeSession || pausedSession;
        if (!target) return false;
        activeSession = target;
        pausedSession = null;
        hideSessionPrompt();
        showSessionNote('');
        sessionTimerRunning = !activeSession.submitted;
        updateTimerUI();
        if (activeSession.submitted) {
          showResultsView();
        } else {
          showQuizView();
        }
        return true;
      }

      function startShortSession(source, extraOpts) {
        if (!S) return false;
        const built = buildSessionOptions(source, extraOpts);
        const created = S.createSession(built.opts);
        if (!created) {
          if (source === 'topic' && built.isFiltered) {
            const emptyMsg = 'No questions match your current filter (0 matches). Clear filters or deliberately start a 10-question full-bank session.';
            showSessionNote(emptyMsg);
            showSessionPrompt(emptyMsg, [
              {
                label: 'Clear filters',
                cls: 'btn-secondary',
                onClick: () => {
                  state.activeCategory = 'ALL';
                  state.searchQuery = '';
                  categoryFilter.value = 'ALL';
                  searchInput.value = '';
                  hideSessionPrompt();
                  showSessionNote('');
                  saveState();
                  updateProgressAndNav();
                  if (!activeSession) {
                    renderQuestion();
                  }
                }
              },
              {
                label: 'Start 10-Question Full-Bank Session',
                cls: 'btn-primary',
                onClick: () => {
                  hideSessionPrompt();
                  startShortSession('topic', { ignoreFilters: true });
                }
              }
            ]);
            return false;
          }
          hideSessionPrompt();
          showSessionNote(source === 'review'
            ? 'No flagged questions or checked mistakes yet. Flag a question or check an answer to build your review queue.'
            : 'No matching questions were available for that session.');
          return false;
        }

        const existingUnfinished = S.hasUnfinishedSession(activeSession)
          ? activeSession
          : (S.hasUnfinishedSession(pausedSession) ? pausedSession : null);

        if (existingUnfinished && !(extraOpts && extraOpts.forceReplace)) {
          const ansCount = S.countSessionAnswered(existingUnfinished);
          const totalCount = existingUnfinished.questionIds.length;
          const posNum = existingUnfinished.currentPos + 1;
          const msg = 'You already have an unfinished session: ' + existingUnfinished.label +
            ' (' + ansCount + ' of ' + totalCount + ' answered, Question ' + posNum +
            '). Resume it or replace it with ' + created.label + '?';
          showSessionNote('Existing unfinished session kept until you choose to replace it.');
          showSessionPrompt(msg, [
            {
              label: 'Resume ' + existingUnfinished.label,
              cls: 'btn-primary',
              onClick: () => {
                resumeSavedSession();
              }
            },
            {
              label: 'Start New: ' + created.label,
              cls: 'btn-secondary',
              onClick: () => {
                hideSessionPrompt();
                startShortSession(source, Object.assign({}, extraOpts || {}, { forceReplace: true }));
              }
            }
          ]);
          return false;
        }

        const savedOk = S.save(window.localStorage, 'css', created, quizData, sessionGuard);
        if (!savedOk && sessionGuard && sessionGuard.isConflicted()) {
          showSessionNote('Another tab updated the saved practice session. Review the conflict banner before replacing it.');
          return false;
        }

        activeSession = created;
        pausedSession = null;
        sessionTimerRunning = true;
        state.resultFilter = 'all';
        hideSessionPrompt();
        showSessionNote('');
        updateTimerUI();
        showQuizView();
        window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
        return true;
      }

      function pauseShortSession() {
        if (!activeSession) return;
        if (activeSession.submitted) {
          discardShortSession();
          return;
        }
        const savedOk = saveSession();
        if (!savedOk && sessionGuard && sessionGuard.isConflicted()) {
          showSessionNote('Another tab changed the saved practice session. Review the conflict banner above.');
          return;
        }
        pausedSession = activeSession;
        activeSession = null;
        sessionTimerRunning = false;
        hideSessionPrompt();
        showSessionNote('Session exited and kept saved in this browser. Click Resume to continue where you left off.');
        updateTimerUI();
        if (state.submitted) {
          showResultsView();
        } else {
          showQuizView();
        }
      }

      function discardShortSession() {
        const cleared = clearSavedSession();
        if (!cleared && sessionGuard && sessionGuard.isConflicted()) {
          showSessionNote('Another tab updated the saved practice session. Review the conflict banner before discarding it.');
          return;
        }
        activeSession = null;
        pausedSession = null;
        sessionTimerRunning = false;
        hideSessionPrompt();
        showSessionNote('Saved practice session discarded.');
        updateTimerUI();
        if (state.submitted) {
          showResultsView();
        } else {
          showQuizView();
        }
      }

      // ---------- Results view ----------
      function computeResults() {
        const byCategory = new Map();
        if (activeSession && S) {
          const evalRes = S.evaluateSession(activeSession, quizData, isAnsweredVal, isAnswerCorrect);
          evalRes.entries.forEach((entry) => {
            if (!byCategory.has(entry.q.category)) {
              byCategory.set(entry.q.category, { total: 0, correct: 0 });
            }
            const stat = byCategory.get(entry.q.category);
            stat.total += 1;
            if (entry.isRight) stat.correct += 1;
          });
          return {
            total: evalRes.total,
            correct: evalRes.correct,
            answered: evalRes.answered,
            unanswered: evalRes.unanswered,
            byCategory: byCategory,
            entries: evalRes.entries,
            missedIds: evalRes.missedIds
          };
        }

        let correct = 0;
        let answered = 0;
        const incorrectIds = [];
        const unansweredIds = [];
        const entries = [];

        for (let i = 0; i < TOTAL; i++) {
          const q = quizData[i];
          const ans = state.userAnswers[i];
          const hasAns = isAnsweredVal(ans, q);
          const isRight = hasAns && isAnswerCorrect(ans, q);
          const status = !hasAns ? 'unanswered' : (isRight ? 'correct' : 'incorrect');

          if (hasAns) answered++;
          if (isRight) correct++;
          else if (status === 'incorrect') incorrectIds.push(q.id);
          else unansweredIds.push(q.id);

          if (!byCategory.has(q.category)) {
            byCategory.set(q.category, { total: 0, correct: 0 });
          }
          const stat = byCategory.get(q.category);
          stat.total += 1;
          if (isRight) stat.correct += 1;

          entries.push({ idx: i, q: q, ans: ans, hasAns: hasAns, isRight: isRight, status: status });
        }

        return {
          total: TOTAL,
          correct: correct,
          answered: answered,
          unanswered: TOTAL - answered,
          byCategory: byCategory,
          entries: entries,
          missedIds: incorrectIds.concat(unansweredIds)
        };
      }

      function renderItemStudyLinksHtml(category) {
        if (!S) return '';
        const links = S.getReviewLinks('css', category);
        if (!links.length) return '';
        return '<div class="result-study-links"><span>Review topic:</span>' +
          links.map((l) => '<a href="' + escapeHtml(l.href) + '">' + escapeHtml(l.label) + '</a>').join('') +
          '</div>';
      }

      function renderResultsList(resData) {
        const data = resData || computeResults();
        const filter = state.resultFilter || 'all';
        document.querySelectorAll('[data-result-filter]').forEach((btn) => {
          btn.setAttribute('aria-pressed', btn.getAttribute('data-result-filter') === filter ? 'true' : 'false');
        });

        let html = '';
        let shown = 0;
        for (let k = 0; k < data.entries.length; k++) {
          const entry = data.entries[k];
          const i = entry.idx;
          const q = entry.q;
          const status = entry.status;

          if (filter !== 'all' && filter !== status) continue;
          shown++;

          const badgeClass = status === 'correct' ? 'badge-success' : (status === 'incorrect' ? 'badge-error' : 'badge-note');
          const statusLabel = status === 'correct' ? 'Correct' : (status === 'incorrect' ? 'Incorrect' : 'Unanswered');
          const userText = entry.hasAns
            ? (q.options && q.options[entry.ans] !== undefined
              ? formatOptionHtml(q.options[entry.ans], 'Question ' + (i + 1) + ' selected answer code snippet')
              : escapeHtml(entry.ans))
            : 'No answer';
          const qTitle = activeSession && typeof entry.pos === 'number'
            ? ('Session Q' + (entry.pos + 1) + ' · Bank #' + (i + 1))
            : ('Question ' + (i + 1));

          html += '<article class="result-item is-' + status + '">' +
            '<div class="result-meta">' +
              '<span class="kicker">' + qTitle + ' &middot; ' + escapeHtml(q.category) + '</span>' +
              '<span class="badge ' + badgeClass + '">' + statusLabel + '</span>' +
            '</div>' +
            '<div class="result-q">' + formatTextWithCode(q.question, 'Question ' + (i + 1) + ' code snippet') + '</div>' +
            (q.diagram ? renderDiagramHtml(q.diagram, 'Question ' + (i + 1) + ' truth table') : '') +
            '<p class="result-line"><strong>Your answer:</strong> ' + userText + '</p>' +
            (entry.isRight ? '' : '<p class="result-line"><strong>Correct answer:</strong> ' + formatOptionHtml(q.options[q.correct], 'Question ' + (i + 1) + ' correct answer code snippet') + '</p>') +
            (q.explanation ? '<p class="result-explanation"><strong>Explanation:</strong> ' + escapeHtml(q.explanation) + '</p>' : '') +
            (!entry.isRight ? renderItemStudyLinksHtml(q.category) : '') +
          '</article>';
        }

        if (shown === 0) {
          resultsList.innerHTML = '<div class="empty-state">No questions in this filter category.</div>';
        } else {
          resultsList.innerHTML = html;
        }
      }

      function showResultsView() {
        if (activeSession) {
          activeSession.submitted = true;
          sessionTimerRunning = false;
          saveSession();
        } else {
          state.submitted = true;
          state.isTimerRunning = false;
          saveState();
        }
        updateTimerUI();

        const res = computeResults();
        const denom = res.total;
        const pct = denom > 0 ? Math.round((res.correct / denom) * 100) : 0;
        const elapsed = activeSession ? activeSession.timeElapsed : state.timeElapsed;
        lastResultMissedIds = res.missedIds || [];

        if (resultsKicker) {
          resultsKicker.textContent = activeSession
            ? ('Short Session Summary · ' + activeSession.label)
            : 'Quiz Results';
        }
        scoreHeading.textContent = (activeSession ? 'Session Score: ' : 'Your Score: ') +
          res.correct + ' / ' + denom + ' (' + pct + '%)';
        const topicCountLabel = res.byCategory.size === 1 ? '1 topic' : (res.byCategory.size + ' topics');
        scoreDetails.textContent = activeSession
          ? (res.answered + ' answered, ' + res.unanswered + ' unanswered, across ' + topicCountLabel +
            ' in ' + formatTime(elapsed) + '. Full-bank progress stays separate.')
          : (res.answered + ' answered, ' + res.unanswered + ' unanswered, across ' + topicCountLabel +
            ' in ' + formatTime(elapsed) + '.');

        if (retryMissedBtn) {
          if (lastResultMissedIds.length > 0) {
            const retryCount = activeSession
              ? lastResultMissedIds.length
              : Math.min(S ? S.DEFAULT_SESSION_SIZE : 10, lastResultMissedIds.length);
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
          const missedCats = [];
          for (let i = 0; i < res.entries.length; i++) {
            if (!res.entries[i].isRight) missedCats.push(res.entries[i].q.category);
          }
          const links = S.collectReviewLinksForCategories('css', missedCats).slice(0, 6);
          if (links.length > 0) {
            resultsStudyLinks.innerHTML =
              '<p class="results-study-links-title">Review matching study modules and interactive labs for missed topics</p>' +
              '<div class="results-study-link-list">' +
                links.map((l) => '<a href="' + escapeHtml(l.href) + '">' + escapeHtml(l.label) + '</a>').join('') +
              '</div>';
            resultsStudyLinks.hidden = false;
          } else {
            resultsStudyLinks.innerHTML = '';
            resultsStudyLinks.hidden = true;
          }
        }

        let tbodyHtml = '';
        res.byCategory.forEach((stat, cat) => {
          const catPct = Math.round((stat.correct / stat.total) * 100);
          tbodyHtml += '<tr>' +
            '<td>' + escapeHtml(cat) + '</td>' +
            '<td>' + stat.correct + '</td>' +
            '<td>' + stat.total + '</td>' +
            '<td>' + catPct + '%</td>' +
          '</tr>';
        });
        categoryBreakdownBody.innerHTML = tbodyHtml;

        quizCard.hidden = true;
        resultsSection.hidden = false;
        renderResultsList(res);
        updateProgressAndNav();
        window.scrollTo({ top: 0, behavior: 'instant' });
        if (scoreHeading) {
          scoreHeading.tabIndex = -1;
          scoreHeading.focus({ preventScroll: true });
        }
      }

      // ---------- Timer ----------
      const studyModules = Array.from(document.querySelectorAll('.systems-study'));
      let studyOpen = studyModules.some(module => module.open);
      studyModules.forEach(module => module.addEventListener('toggle', () => {
        studyOpen = studyModules.some(item => item.open);
        updateTimerUI();
      }));
      function updateTimerUI() {
        const elapsed = activeSession ? activeSession.timeElapsed : state.timeElapsed;
        const isSubmitted = activeSession ? activeSession.submitted : state.submitted;
        const running = activeSession ? sessionTimerRunning : state.isTimerRunning;
        timerEl.textContent = formatTime(elapsed);
        toggleTimerBtn.textContent = studyOpen ? 'Paused for study' : running ? 'Pause' : 'Resume';
        toggleTimerBtn.setAttribute('aria-pressed', studyOpen || !running ? 'true' : 'false');
        toggleTimerBtn.disabled = isSubmitted || studyOpen;
      }

      function startTimerLoop() {
        if (timerInterval) clearInterval(timerInterval);
        timerInterval = setInterval(() => {
          if (studyOpen) return;
          if (activeSession) {
            if (sessionTimerRunning && !activeSession.submitted) {
              activeSession.timeElapsed += 1;
              timerEl.textContent = formatTime(activeSession.timeElapsed);
              if (activeSession.timeElapsed % 5 === 0) {
                saveSession();
              }
            }
          } else if (state.isTimerRunning && !state.submitted) {
            state.timeElapsed += 1;
            timerEl.textContent = formatTime(state.timeElapsed);
            if (state.timeElapsed % 5 === 0) {
              saveState();
            }
          }
        }, 1000);
      }

      toggleTimerBtn.addEventListener('click', () => {
        if (activeSession) {
          if (activeSession.submitted) return;
          sessionTimerRunning = !sessionTimerRunning;
          saveSession();
          updateTimerUI();
          return;
        }
        if (state.submitted) return;
        state.isTimerRunning = !state.isTimerRunning;
        saveState();
        updateTimerUI();
      });

      // ---------- Session launcher listeners ----------
      if (resumeSessionBtn) {
        resumeSessionBtn.addEventListener('click', resumeSavedSession);
      }
      if (discardSavedSessionBtn) {
        discardSavedSessionBtn.addEventListener('click', discardShortSession);
      }
      if (startTopicSessionBtn) {
        startTopicSessionBtn.addEventListener('click', () => {
          startShortSession('topic');
        });
      }
      if (startReviewSessionBtn) {
        startReviewSessionBtn.addEventListener('click', () => {
          startShortSession('review');
        });
      }
      if (startPathSessionBtn) {
        startPathSessionBtn.addEventListener('click', () => {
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
        newSessionBtn.addEventListener('click', () => {
          let prevSource = activeSession ? activeSession.source : 'topic';
          if (prevSource === 'retry') prevSource = 'topic';
          startShortSession(prevSource, { forceReplace: Boolean(activeSession && activeSession.submitted) });
        });
      }
      if (retryMissedBtn) {
        retryMissedBtn.addEventListener('click', () => {
          if (!lastResultMissedIds.length) return;
          startShortSession('retry', {
            retryIds: lastResultMissedIds.slice(),
            size: activeSession
              ? lastResultMissedIds.length
              : Math.min(S ? S.DEFAULT_SESSION_SIZE : 10, lastResultMissedIds.length),
            forceReplace: Boolean(activeSession && activeSession.submitted)
          });
        });
      }

      // ---------- Action listeners ----------
      checkBtn.addEventListener('click', () => {
        const qIndex = getActiveQuestionIndex();
        const userAns = getUserAnswer(qIndex);
        if (!isAnsweredVal(userAns, quizData[qIndex])) {
          feedbackBox.innerHTML =
            '<div class="callout callout-note">' +
            '<span class="callout-label">Notice</span>' +
            '<p>Please select an answer first.</p>' +
            '</div>';
          return;
        }
        setQuestionChecked(qIndex, true);
        saveActive();
        updateOptionStylesInPlace();
        renderFeedback(qIndex);
        updateProgressAndNav();
      });

      clearAnswerBtn.addEventListener('click', () => {
        const qIndex = getActiveQuestionIndex();
        setUserAnswer(qIndex, null);
        setQuestionChecked(qIndex, false);
        saveActive();
        updateOptionStylesInPlace();
        renderFeedback(qIndex);
        updateProgressAndNav();
      });

      prevBtn.addEventListener('click', () => {
        if (activeSession) {
          if (activeSession.currentPos > 0) goToSessionPos(activeSession.currentPos - 1);
          return;
        }
        const filtered = getFilteredIndices();
        const pos = filtered.indexOf(state.currentQuestion);
        if (pos > 0) {
          goToQuestion(filtered[pos - 1]);
        } else if (pos === -1 && state.currentQuestion > 0) {
          goToQuestion(state.currentQuestion - 1);
        }
      });

      nextBtn.addEventListener('click', () => {
        if (activeSession) {
          if (activeSession.currentPos < activeSession.questionIds.length - 1) goToSessionPos(activeSession.currentPos + 1);
          return;
        }
        const filtered = getFilteredIndices();
        const pos = filtered.indexOf(state.currentQuestion);
        if (pos !== -1 && pos < filtered.length - 1) {
          goToQuestion(filtered[pos + 1]);
        } else if (pos === -1 && state.currentQuestion < TOTAL - 1) {
          goToQuestion(state.currentQuestion + 1);
        }
      });

      submitBtn.addEventListener('click', () => {
        if (activeSession && S) {
          const sStats = countActiveStats();
          if (submitDialogTitle) submitDialogTitle.textContent = 'Submit Short Session?';
          confirmSubmitBtn.textContent = 'Submit Session';
          submitDialogSummary.textContent = S.formatSubmitSummary({
            isSession: true,
            total: sStats.total,
            answered: sStats.answered
          });
          openDialog(submitDialog, submitBtn);
          return;
        }

        const answered = countFullBankAnswered();
        const isFiltered = state.activeCategory !== 'ALL' || Boolean((state.searchQuery || '').trim());
        const filtered = isFiltered ? getFilteredIndices() : [];
        let fAnswered = 0;
        if (isFiltered) {
          for (let fi = 0; fi < filtered.length; fi++) {
            const idx = filtered[fi];
            if (isAnsweredVal(state.userAnswers[idx], quizData[idx])) fAnswered++;
          }
        }
        const filterParts = [];
        if (state.activeCategory !== 'ALL') filterParts.push(state.activeCategory);
        if ((state.searchQuery || '').trim()) filterParts.push('search "' + state.searchQuery.trim() + '"');

        if (submitDialogTitle) submitDialogTitle.textContent = isFiltered ? 'Submit Full Quiz Bank?' : 'Submit Quiz?';
        confirmSubmitBtn.textContent = isFiltered ? 'Submit Full Bank' : 'Submit Quiz';
        submitDialogSummary.textContent = S
          ? S.formatSubmitSummary({
              isSession: false,
              isFiltered: isFiltered,
              filterLabel: filterParts.join(' · '),
              filterTotal: filtered.length,
              filterAnswered: fAnswered,
              total: TOTAL,
              answered: answered
            })
          : ('You have answered ' + answered + ' of ' + TOTAL + ' questions (' + (TOTAL - answered) + ' unanswered). Submit now to view your full score and breakdown?');
        openDialog(submitDialog, submitBtn);
      });

      confirmSubmitBtn.addEventListener('click', () => {
        closeDialog(submitDialog);
        showResultsView();
      });

      resetBtn.addEventListener('click', () => {
        openDialog(resetDialog, resetBtn);
      });

      confirmResetBtn.addEventListener('click', () => {
        closeDialog(resetDialog);
        if (activeSession && S) {
          S.clear(window.localStorage, 'css');
          activeSession = null;
          sessionTimerRunning = false;
        }
        state = freshState();
        categoryFilter.value = 'ALL';
        searchInput.value = '';
        showSessionNote('');
        saveState();
        updateTimerUI();
        showQuizView();
        if (isMobileViewport()) closeSidebar(false);
      });

      retakeBtn.addEventListener('click', () => {
        openDialog(resetDialog, retakeBtn);
      });

      reviewBackBtn.addEventListener('click', () => {
        if (activeSession) {
          activeSession.submitted = false;
          sessionTimerRunning = true;
          saveSession();
        } else {
          state.submitted = false;
          state.isTimerRunning = true;
          saveState();
        }
        updateTimerUI();
        showQuizView();
      });

      document.querySelectorAll('[data-result-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.resultFilter = btn.getAttribute('data-result-filter') || 'all';
          if (!activeSession) saveState();
          renderResultsList();
        });
      });

      categoryFilter.addEventListener('change', () => {
        state.activeCategory = categoryFilter.value;
        if (!activeSession) {
          const filtered = getFilteredIndices();
          if (filtered.length > 0 && filtered.indexOf(state.currentQuestion) === -1) {
            state.currentQuestion = filtered[0];
          }
          renderQuestion();
        } else {
          updateSessionBarUI();
        }
        saveState();
      });

      searchInput.addEventListener('input', () => {
        state.searchQuery = searchInput.value;
        saveState();
        updateProgressAndNav();
        if (!activeSession) updatePrevNext();
      });

      window.addEventListener('quiz-storage-resolved', (ev) => {
        if (!ev || !ev.detail || ev.detail.key === STORAGE_KEY) {
          saveState();
        }
      });
      window.addEventListener('beforeunload', () => {
        saveActive();
      });

      // ---------- Init ----------
      updateTimerUI();
      startTimerLoop();

      let launchedFromQuery = false;
      if (requestedSession && S) {
        if (requestedSession === 'resume') launchedFromQuery = resumeSavedSession();
        else if (requestedSession === 'review') launchedFromQuery = startShortSession('review');
        else if (requestedSession === 'path') launchedFromQuery = startShortSession('path');
        else if (requestedSession === '10' || requestedSession === 'topic') launchedFromQuery = startShortSession('topic');
      }

      if (!launchedFromQuery) {
        if (activeSession && activeSession.submitted) {
          showResultsView();
        } else if (activeSession) {
          showQuizView();
        } else if (state.submitted) {
          showResultsView();
        } else {
          showQuizView();
          if (requestedIndex >= 0) {
            saveState();
          }
        }
      }

      if (requestedIndex >= 0 || requestedSession) {
        const cleanUrl = new URL(window.location.href);
        cleanUrl.searchParams.delete('question');
        cleanUrl.searchParams.delete('session');
        try { window.history.replaceState(null, '', cleanUrl); } catch (_) {}
      }
    })();
