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
          return '<figure class="diagram-figure">' +
            diagram.svg +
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

      const storageGuard = window.quizStorageGuard.create(STORAGE_KEY);
      let state = loadState();
      const requestedId = new URLSearchParams(window.location.search).get('question');
      const requestedIndex = quizData.findIndex((q) => q.id === requestedId);
      if (requestedIndex >= 0) {
        state.currentQuestion = requestedIndex;
        state.activeCategory = 'ALL';
        state.searchQuery = '';
        state.submitted = false;
      }
      let timerInterval = null;
      let rovingNavIdx = state.currentQuestion;
      let lastTriggerEl = null;

      function saveState() {
        try {
          storageGuard.save(window.quizProgress.encode(state, quizData, 'css'));
        } catch (err) {
          // Ignore storage quota/access errors
        }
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
      const scoreHeading = document.getElementById('score-heading');
      const scoreDetails = document.getElementById('score-details');
      const categoryBreakdownBody = document.getElementById('category-breakdown-body');
      const resultsList = document.getElementById('results-list');
      const reviewBackBtn = document.getElementById('review-back-btn');
      const retakeBtn = document.getElementById('retake-btn');

      const submitDialog = document.getElementById('submit-dialog');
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

      function countAnswered() {
        let count = 0;
        for (let i = 0; i < TOTAL; i++) {
          const ans = state.userAnswers[i];
          if (ans !== null && ans !== '') count++;
        }
        return count;
      }

      function countChecked() {
        return Object.keys(state.checkedMap).filter((k) => state.checkedMap[k]).length;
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
          goToQuestion(i);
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

      function updateProgressAndNav() {
        const answered = countAnswered();
        const unanswered = TOTAL - answered;
        const checked = countChecked();
        const pct = TOTAL > 0 ? Math.round((answered / TOTAL) * 100) : 0;

        sidebarProgressText.textContent = answered + ' / ' + TOTAL;
        sidebarProgressBar.setAttribute('aria-valuenow', String(answered));
        sidebarProgressFill.style.width = pct + '%';
        statAnswered.textContent = String(answered);
        statUnanswered.textContent = String(unanswered);
        statChecked.textContent = String(checked);

        const visibleSet = new Set(getFilteredIndices());
        navMatchCount.textContent = visibleSet.size + ' shown';
        navEmpty.hidden = visibleSet.size > 0;

        let activeVisible = false;
        for (let i = 0; i < TOTAL; i++) {
          const btn = navButtons[i];
          const isVis = visibleSet.has(i);
          btn.hidden = !isVis;
          btn.classList.remove('active', 'answered', 'checked-wrong');

          const isCurrent = i === state.currentQuestion;
          const hasAns = state.userAnswers[i] !== null && state.userAnswers[i] !== '';
          const isChecked = Boolean(state.checkedMap[i]);
          const isWrong = isChecked && hasAns && state.userAnswers[i] !== quizData[i].correct;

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
          btn.setAttribute('aria-label', 'Question ' + (i + 1) + ', ' + statusText);
        }

        // Ensure exactly 1 visible button has tabindex="0"
        if (visibleSet.size > 0) {
          if (activeVisible) {
            setRovingFocus(state.currentQuestion, false);
          } else if (!visibleSet.has(rovingNavIdx)) {
            const firstVis = Array.from(visibleSet)[0];
            setRovingFocus(firstVis, false);
          }
        }
      }

      // ---------- Feedback rendering ----------
      function renderFeedback(qIndex) {
        const q = quizData[qIndex];
        const isChecked = Boolean(state.checkedMap[qIndex]);
        if (!isChecked) {
          feedbackBox.innerHTML = '';
          checkBtn.textContent = 'Check Answer';
          return;
        }

        const userAns = state.userAnswers[qIndex];
        if (userAns === null || userAns === '') {
          feedbackBox.innerHTML =
            '<div class="callout callout-error">' +
            '<span class="callout-label">No selection</span>' +
            '<p>Please select an answer before checking.</p>' +
            '</div>';
          checkBtn.textContent = 'Check Answer';
          return;
        }

        const isCorrect = userAns === q.correct;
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
        const qIndex = state.currentQuestion;
        const q = quizData[qIndex];
        const userAns = state.userAnswers[qIndex];
        const isChecked = Boolean(state.checkedMap[qIndex]) && userAns !== null && userAns !== '';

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
        clearAnswerBtn.disabled = (userAns === null || userAns === '');
      }

      function selectOption(origIdx) {
        const qIndex = state.currentQuestion;
        state.userAnswers[qIndex] = origIdx;
        // If user changes their answer after checking, update feedback immediately or clear check state
        if (state.checkedMap[qIndex]) {
          delete state.checkedMap[qIndex];
        }
        saveState();
        updateOptionStylesInPlace();
        renderFeedback(qIndex);
        updateProgressAndNav();
      }

      // ---------- Render active question ----------
      function renderQuestion() {
        const qIndex = state.currentQuestion;
        const q = quizData[qIndex];

        questionKicker.textContent = 'Question ' + (qIndex + 1) + ' of ' + TOTAL;
        questionCategory.textContent = q.category;
        questionText.innerHTML = formatTextWithCode(q.question, 'Question ' + (qIndex + 1) + ' code snippet');
        const oldFlag = document.getElementById('systems-study-flag');
        if (oldFlag) oldFlag.remove();
        const flag = window.studyFlags.button('css', q.id);
        flag.id = 'systems-study-flag';
        clearAnswerBtn.parentElement.appendChild(flag);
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
          input.value = state.userAnswers[qIndex] || '';
          input.addEventListener('input', (e) => {
            state.userAnswers[qIndex] = e.target.value;
            clearAnswerBtn.disabled = !e.target.value;
            saveState();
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
            input.checked = state.userAnswers[qIndex] === origIdx;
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

        clearAnswerBtn.disabled = (state.userAnswers[qIndex] === null || state.userAnswers[qIndex] === '');
        renderFeedback(qIndex);

        prevBtn.disabled = qIndex === 0;
        nextBtn.disabled = qIndex === TOTAL - 1;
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

      // ---------- Results view ----------
      function computeResults() {
        let correct = 0;
        let answered = 0;
        const byCategory = new Map();

        for (let i = 0; i < TOTAL; i++) {
          const q = quizData[i];
          const ans = state.userAnswers[i];
          const hasAns = ans !== null && ans !== '';
          const isRight = hasAns && ans === q.correct;

          if (hasAns) answered++;
          if (isRight) correct++;

          if (!byCategory.has(q.category)) {
            byCategory.set(q.category, { total: 0, correct: 0 });
          }
          const stat = byCategory.get(q.category);
          stat.total += 1;
          if (isRight) stat.correct += 1;
        }

        return { correct, answered, unanswered: TOTAL - answered, byCategory };
      }

      function renderResultsList() {
        const filter = state.resultFilter || 'all';
        document.querySelectorAll('[data-result-filter]').forEach((btn) => {
          btn.setAttribute('aria-pressed', btn.getAttribute('data-result-filter') === filter ? 'true' : 'false');
        });

        let html = '';
        let shown = 0;
        for (let i = 0; i < TOTAL; i++) {
          const q = quizData[i];
          const ans = state.userAnswers[i];
          const hasAns = ans !== null && ans !== '';
          const isRight = hasAns && ans === q.correct;
          const status = !hasAns ? 'unanswered' : (isRight ? 'correct' : 'incorrect');

          if (filter !== 'all' && filter !== status) continue;
          shown++;

          const badgeClass = status === 'correct' ? 'badge-success' : (status === 'incorrect' ? 'badge-error' : 'badge-note');
          const statusLabel = status === 'correct' ? 'Correct' : (status === 'incorrect' ? 'Incorrect' : 'Unanswered');
          const userText = hasAns ? formatOptionHtml(q.options[ans], 'Question ' + (i + 1) + ' selected answer code snippet') : 'No answer';

          html += '<article class="result-item is-' + status + '">' +
            '<div class="result-meta">' +
              '<span class="kicker">Question ' + (i + 1) + ' &middot; ' + escapeHtml(q.category) + '</span>' +
              '<span class="badge ' + badgeClass + '">' + statusLabel + '</span>' +
            '</div>' +
            '<div class="result-q">' + formatTextWithCode(q.question, 'Question ' + (i + 1) + ' code snippet') + '</div>' +
            (q.diagram ? renderDiagramHtml(q.diagram, 'Question ' + (i + 1) + ' truth table') : '') +
            '<p class="result-line"><strong>Your answer:</strong> ' + userText + '</p>' +
            (isRight ? '' : '<p class="result-line"><strong>Correct answer:</strong> ' + formatOptionHtml(q.options[q.correct], 'Question ' + (i + 1) + ' correct answer code snippet') + '</p>') +
            (q.explanation ? '<p class="result-explanation"><strong>Explanation:</strong> ' + escapeHtml(q.explanation) + '</p>' : '') +
          '</article>';
        }

        if (shown === 0) {
          resultsList.innerHTML = '<div class="empty-state">No questions in this filter category.</div>';
        } else {
          resultsList.innerHTML = html;
        }
      }

      function showResultsView() {
        state.submitted = true;
        state.isTimerRunning = false;
        saveState();
        updateTimerUI();

        const res = computeResults();
        const pct = Math.round((res.correct / TOTAL) * 100);
        scoreHeading.textContent = 'Your Score: ' + res.correct + ' / ' + TOTAL + ' (' + pct + '%)';
        scoreDetails.textContent =
          res.answered + ' answered, ' + res.unanswered + ' unanswered, across ' + res.byCategory.size +
          ' topics in ' + formatTime(state.timeElapsed) + '.';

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
        renderResultsList();
        updateProgressAndNav();
        window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
      }

      // ---------- Timer ----------
      const studyModules = Array.from(document.querySelectorAll('.systems-study'));
      let studyOpen = studyModules.some(module => module.open);
      studyModules.forEach(module => module.addEventListener('toggle', () => {
        studyOpen = studyModules.some(item => item.open);
        updateTimerUI();
      }));
      function updateTimerUI() {
        timerEl.textContent = formatTime(state.timeElapsed);
        toggleTimerBtn.textContent = studyOpen ? 'Paused for study' : state.isTimerRunning ? 'Pause' : 'Resume';
        toggleTimerBtn.setAttribute('aria-pressed', studyOpen || !state.isTimerRunning ? 'true' : 'false');
        toggleTimerBtn.disabled = state.submitted || studyOpen;
      }

      function startTimerLoop() {
        if (timerInterval) clearInterval(timerInterval);
        timerInterval = setInterval(() => {
          if (state.isTimerRunning && !state.submitted && !studyOpen) {
            state.timeElapsed += 1;
            timerEl.textContent = formatTime(state.timeElapsed);
            if (state.timeElapsed % 5 === 0) {
              saveState();
            }
          }
        }, 1000);
      }

      toggleTimerBtn.addEventListener('click', () => {
        if (state.submitted) return;
        state.isTimerRunning = !state.isTimerRunning;
        saveState();
        updateTimerUI();
      });

      // ---------- Action listeners ----------
      checkBtn.addEventListener('click', () => {
        const qIndex = state.currentQuestion;
        const userAns = state.userAnswers[qIndex];
        if (userAns === null || userAns === '') {
          feedbackBox.innerHTML =
            '<div class="callout callout-error">' +
            '<span class="callout-label">No selection</span>' +
            '<p>Please select an answer first.</p>' +
            '</div>';
          return;
        }
        state.checkedMap[qIndex] = true;
        saveState();
        updateOptionStylesInPlace();
        renderFeedback(qIndex);
        updateProgressAndNav();
      });

      clearAnswerBtn.addEventListener('click', () => {
        const qIndex = state.currentQuestion;
        state.userAnswers[qIndex] = null;
        delete state.checkedMap[qIndex];
        saveState();
        updateOptionStylesInPlace();
        renderFeedback(qIndex);
        updateProgressAndNav();
      });

      prevBtn.addEventListener('click', () => {
        if (state.currentQuestion > 0) goToQuestion(state.currentQuestion - 1);
      });

      nextBtn.addEventListener('click', () => {
        if (state.currentQuestion < TOTAL - 1) goToQuestion(state.currentQuestion + 1);
      });

      submitBtn.addEventListener('click', () => {
        const answered = countAnswered();
        const unanswered = TOTAL - answered;
        submitDialogSummary.textContent =
          'You have answered ' + answered + ' of ' + TOTAL + ' questions (' + unanswered + ' unanswered). Submit now to view your full score and breakdown?';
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
        state = freshState();
        categoryFilter.value = 'ALL';
        searchInput.value = '';
        saveState();
        updateTimerUI();
        showQuizView();
        if (isMobileViewport()) closeSidebar(false);
      });

      retakeBtn.addEventListener('click', () => {
        openDialog(resetDialog, retakeBtn);
      });

      reviewBackBtn.addEventListener('click', () => {
        state.submitted = false;
        saveState();
        updateTimerUI();
        showQuizView();
      });

      document.querySelectorAll('[data-result-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.resultFilter = btn.getAttribute('data-result-filter') || 'all';
          saveState();
          renderResultsList();
        });
      });

      categoryFilter.addEventListener('change', () => {
        state.activeCategory = categoryFilter.value;
        saveState();
        updateProgressAndNav();
      });

      searchInput.addEventListener('input', () => {
        state.searchQuery = searchInput.value;
        saveState();
        updateProgressAndNav();
      });

      window.addEventListener('quiz-storage-resolved', saveState);
      window.addEventListener('beforeunload', () => {
        saveState();
      });

      // ---------- Init ----------
      updateTimerUI();
      startTimerLoop();
      if (state.submitted) {
        showResultsView();
      } else {
        showQuizView();
        if (requestedIndex >= 0) {
          saveState();
          const cleanUrl = new URL(window.location.href);
          cleanUrl.searchParams.delete('question');
          try { window.history.replaceState(null, '', cleanUrl); } catch (_) {}
        }
      }
    })();
