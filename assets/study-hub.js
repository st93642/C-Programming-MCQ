(function () {
  'use strict';
  var pathKey = 'mcq-study-paths-v1';
  var paths = window.studyPaths;
  var select = document.getElementById('study-path-select');
  var content = document.getElementById('study-path-content');
  var pathStatus = document.getElementById('study-path-status');
  function readPath() {
    var state = { selected: 'beginner', completed: {}, last: {} };
    Object.keys(paths).forEach(function (p) {
      state.completed[p] = paths[p].steps.map(function () { return false; });
      state.last[p] = 0;
    });
    try {
      var saved = JSON.parse(localStorage.getItem(pathKey) || 'null');
      if (saved && studyBackup.validValue(pathKey, saved)) state = saved;
    } catch (_) {}
    var requested = new URLSearchParams(location.search).get('path');
    if (Object.hasOwn(paths, requested)) state.selected = requested;
    return state;
  }
  var state = readPath();
  function savePath() {
    try { localStorage.setItem(pathKey, JSON.stringify(state)); return true; }
    catch (_) { pathStatus.textContent = 'Browser storage is unavailable. Progress could not be saved.'; return false; }
  }
  function node(tag, text, cls) {
    var el = document.createElement(tag);
    if (text) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  }
  function pathLink(href, path) {
    if (href.startsWith('index.html')) return href;
    var url = new URL(href, location.href);
    url.searchParams.set('study', path);
    return url.pathname.split('/').pop() + url.search + url.hash;
  }
  function hasQuizAnswers(raw) {
    if (!raw) return false;
    try {
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return false;
      if (parsed.version === 2 && parsed.records && typeof parsed.records === 'object') {
        return Object.keys(parsed.records).some(function (id) {
          var r = parsed.records[id];
          if (!r || typeof r !== 'object') return false;
          if (r.checked) return true;
          var a = r.answer;
          if (a === null || a === undefined || a === '') return false;
          return Array.isArray(a) ? a.length > 0 : true;
        });
      }
      var ua = parsed.userAnswers;
      if (Array.isArray(ua)) {
        return ua.some(function (a) { return a !== null && a !== undefined && a !== '' && (!Array.isArray(a) || a.length > 0); });
      }
      if (ua && typeof ua === 'object') {
        return Object.keys(ua).some(function (k) {
          var a = ua[k];
          return a !== null && a !== undefined && a !== '' && (!Array.isArray(a) || a.length > 0);
        });
      }
    } catch (_) {}
    return false;
  }

  function hasObjectProgress(raw, valueCheck) {
    if (!raw) return false;
    try {
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return false;
      return Object.values(parsed).some(valueCheck);
    } catch (_) {}
    return false;
  }

  function hasSessionAnswer(val) {
    if (val === null || val === undefined || val === '') return false;
    return Array.isArray(val) ? val.length > 0 : true;
  }

  function readUnfinishedSession(bank) {
    var key = bank === 'cpp' ? 'mcq-cpp-session-v1' : 'css-session-v1';
    try {
      var parsed = JSON.parse(localStorage.getItem(key) || 'null');
      if (!parsed || typeof parsed !== 'object' || parsed.submitted) return null;
      if (!Array.isArray(parsed.questionIds) || !parsed.questionIds.length) return null;
      var total = parsed.questionIds.length;
      var answered = 0;
      if (parsed.version === 2 && parsed.records && typeof parsed.records === 'object') {
        parsed.questionIds.forEach(function (id) {
          var rec = parsed.records[String(id)];
          if (rec && typeof rec === 'object' && hasSessionAnswer(rec.answer)) answered += 1;
        });
      } else if (parsed.answers && typeof parsed.answers === 'object') {
        parsed.questionIds.forEach(function (id) {
          if (hasSessionAnswer(parsed.answers[String(id)])) answered += 1;
        });
      }
      var idx = Number.isInteger(parsed.currentPos)
        ? parsed.currentPos
        : (Number.isInteger(parsed.currentIndex) ? parsed.currentIndex : 0);
      if (idx < 0) idx = 0;
      if (idx >= total) idx = total - 1;
      var label = typeof parsed.label === 'string' && parsed.label.trim()
        ? parsed.label.trim()
        : (total + '-Question Practice');
      return {
        bank: bank,
        bankName: bank === 'cpp' ? 'C/C++ Quiz' : 'Computer Systems Quiz',
        href: (bank === 'cpp' ? 'cpp-questions.html' : 'computer-systems-structure-quiz.html') + '?session=resume',
        label: label,
        answered: answered,
        total: total,
        questionNumber: idx + 1
      };
    } catch (_) {
      return null;
    }
  }

  function hasActiveSession(key) {
    try {
      var parsed = JSON.parse(localStorage.getItem(key) || 'null');
      return Boolean(parsed && Array.isArray(parsed.questionIds) && parsed.questionIds.length > 0);
    } catch (_) {
      return false;
    }
  }

  function hasReturningProgress() {
    try {
      var anyStep = Object.keys(state.completed || {}).some(function (k) {
        return Array.isArray(state.completed[k]) && state.completed[k].some(Boolean);
      });
      if (anyStep) return true;
      if (hasQuizAnswers(localStorage.getItem('mcq-cpp-quiz-state-v1'))) return true;
      if (hasQuizAnswers(localStorage.getItem('css-quiz-state-v1'))) return true;
      if (hasActiveSession('mcq-cpp-session-v1') || hasActiveSession('css-session-v1')) return true;
      if (hasObjectProgress(localStorage.getItem('dsa-quiz-progress-v1'), function (v) { return Number.isInteger(v); })) return true;
      if (hasObjectProgress(localStorage.getItem('soc-triage-progress-v1'), function (v) { return Number.isInteger(v); })) return true;
      if (hasObjectProgress(localStorage.getItem('mcq-labs-mastery-v1'), function (v) { return v === true; })) return true;
      if (countFlaggedItems() > 0) return true;
    } catch (_) {}
    return false;
  }

  function countFlaggedItems() {
    try {
      var flags = studyFlags.read();
      return (flags.cpp ? flags.cpp.length : 0) + (flags.css ? flags.css.length : 0) + (flags.dsa ? flags.dsa.length : 0);
    } catch (_) {
      return 0;
    }
  }

  var resumeBar = document.getElementById('home-resume-bar');
  var heroEyebrow = document.getElementById('home-next-eyebrow');
  var heroDesc = document.getElementById('home-next-desc');
  var heroPrimaryCta = document.getElementById('home-primary-cta');
  var heroReviewCta = document.getElementById('home-review-cta');

  function renderResumeBar() {
    if (!resumeBar) return;
    var sessions = [readUnfinishedSession('cpp'), readUnfinishedSession('css')].filter(Boolean);
    resumeBar.replaceChildren();
    if (!sessions.length) {
      resumeBar.hidden = true;
      return;
    }
    sessions.forEach(function (info) {
      var item = node('div', null, 'home-resume-item');
      item.dataset.resumeBank = info.bank;
      var copy = node('div', null, 'home-resume-copy');
      copy.appendChild(node('p', 'Unfinished Practice · ' + info.bankName, 'home-resume-eyebrow'));
      copy.appendChild(node(
        'p',
        info.label + ' · ' + info.answered + ' of ' + info.total + ' answered · Question ' + info.questionNumber + ' of ' + info.total,
        'home-resume-desc'
      ));
      var cta = node('a', sessions.length > 1 ? 'Resume ' + info.bankName : 'Resume practice', 'btn btn-primary');
      cta.href = info.href;
      cta.setAttribute('aria-label', 'Resume ' + info.bankName + ' practice: ' + info.label + ', ' + info.answered + ' of ' + info.total + ' answered');
      item.append(copy, cta);
      resumeBar.appendChild(item);
    });
    resumeBar.hidden = false;
  }

  function syncHeroAction(pathId, path, done, nextIdx) {
    renderResumeBar();
    if (!heroPrimaryCta) return;
    var returning = done > 0 || hasReturningProgress();
    var stepIdx = nextIdx >= 0 ? nextIdx : 0;
    var step = path.steps[stepIdx];
    var trackName = pathId === 'beginner' ? 'Beginner' : pathId === 'intermediate' ? 'Intermediate' : 'Exam Prep';

    if (nextIdx < 0) {
      if (heroEyebrow) heroEyebrow.textContent = trackName + ' track complete';
      if (heroDesc) heroDesc.textContent = done + ' of ' + path.steps.length + ' sessions complete. Revisit ' + step.title + ' or review mistakes.';
      heroPrimaryCta.textContent = 'Review ' + trackName + ' track';
    } else if (returning) {
      if (heroEyebrow) heroEyebrow.textContent = 'Continue ' + trackName + ' track';
      if (heroDesc) heroDesc.textContent = done + ' of ' + path.steps.length + ' sessions complete · Next: ' + step.title;
      heroPrimaryCta.textContent = 'Continue studying';
    } else {
      if (heroEyebrow) heroEyebrow.textContent = 'Start here · ' + trackName + ' track';
      if (heroDesc) heroDesc.textContent = 'Step 1 of ' + path.steps.length + ': ' + step.title + ' (progress saves locally).';
      heroPrimaryCta.textContent = 'Start studying';
    }
    heroPrimaryCta.href = pathLink(step.links[0][1], pathId);
    heroPrimaryCta.onclick = function () {
      state.last[pathId] = stepIdx;
      savePath();
    };

    if (heroReviewCta) {
      var flagged = countFlaggedItems();
      heroReviewCta.textContent = flagged > 0 ? 'Review mistakes (' + flagged + ' flagged)' : 'Review mistakes';
    }
  }

  if (heroReviewCta) {
    heroReviewCta.addEventListener('click', function () {
      var buildBtn = document.getElementById('build-review');
      if (buildBtn && !banks) buildBtn.click();
    });
  }

  function renderPath() {
    var p = state.selected, path = paths[p];
    select.value = p;
    content.replaceChildren();
    var meta = node('div', null, 'study-path-meta');
    var metaText = node('div', null, 'study-path-meta-text');
    metaText.appendChild(node('p', path.scope));
    metaText.appendChild(node('p', path.prerequisite));
    var done = state.completed[p].filter(Boolean).length;
    metaText.appendChild(node('p', done + ' of ' + path.steps.length + ' sessions complete', 'study-path-count'));
    meta.appendChild(metaText);
    var next = !state.completed[p][state.last[p]] ? state.last[p] : state.completed[p].indexOf(false);
    if (next >= 0) {
      var resume = node('a', 'Continue: ' + path.steps[next].title, 'btn btn-primary');
      resume.href = pathLink(path.steps[next].links[0][1], p);
      resume.addEventListener('click', function () { state.last[p] = next; savePath(); });
      meta.appendChild(resume);
    }
    syncHeroAction(p, path, done, next);
    content.appendChild(meta);
    var list = node('ol', null, 'study-steps-list');
    path.steps.forEach(function (step, i) {
      var item = node('li');
      var label = node('label', null, 'study-step');
      var check = node('input');
      check.type = 'checkbox';
      check.checked = state.completed[p][i];
      label.append(check, node('span', step.title));
      item.appendChild(label);
      if (step.summary) {
        item.appendChild(node('p', step.summary, 'study-step-summary'));
      }
      check.addEventListener('change', function () {
        state.completed[p][i] = check.checked;
        state.last[p] = i;
        if (savePath()) pathStatus.textContent = 'Session progress saved.';
        renderPath();
        content.querySelectorAll('input')[i].focus();
      });
      var links = node('div', null, 'study-links');
      step.links.forEach(function (link) {
        var a = node('a', link[0]);
        a.href = pathLink(link[1], p);
        a.addEventListener('click', function () { state.last[p] = i; savePath(); });
        links.appendChild(a);
      });
      item.appendChild(links);
      list.appendChild(item);
    });
    content.appendChild(list);
  }
  select.addEventListener('change', function () {
    state.selected = select.value;
    if (savePath()) pathStatus.textContent = 'Study path selected.';
    renderPath();
  });
  window.addEventListener('storage', function () {
    renderResumeBar();
  });
  window.addEventListener('study-progress-changed', function () {
    renderResumeBar();
  });
  renderPath();

  var scriptLoads = {};
  function loadScript(src) {
    if (!scriptLoads[src]) scriptLoads[src] = new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      script.src = src;
      script.onload = resolve;
      script.onerror = function () { delete scriptLoads[src]; script.remove(); reject(new Error('Could not load question banks.')); };
      document.head.appendChild(script);
    });
    return scriptLoads[src];
  }
  function stored(key) {
    try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (_) { return null; }
  }
  var reviewStatus = document.getElementById('review-status');
  var reviewList = document.getElementById('study-review-list');
  var more = document.getElementById('review-more');
  var queue = [], shown = 0, banks = null;
  function buildQueue() {
    var flags = studyFlags.read(), result = [];
    ['cpp', 'css'].forEach(function (bank) {
      var questions = banks[bank];
      var raw = stored(bank === 'cpp' ? 'mcq-cpp-quiz-state-v1' : 'css-quiz-state-v1');
      var decoded = quizProgress.decode(raw, questions, bank);
      questions.forEach(function (q, i) {
        var flagged = flags[bank].includes(q.id);
        var checked = decoded && (bank === 'cpp' ? decoded.checked[i] : decoded.checkedMap[i]);
        var answer = decoded && decoded.userAnswers[i];
        var missed = Boolean(checked && mcqQuiz.isAnswered(answer, q) && !mcqQuiz.evaluateAnswer(answer, q));
        if (flagged || missed) result.push({ bank: bank, q: q, flagged: flagged, missed: missed });
      });
    });
    var answers = stored('dsa-quiz-progress-v1') || {};
    banks.dsa.forEach(function (q) {
      var flagged = flags.dsa.includes(q.id);
      var missed = Number.isInteger(answers[q.id]) && answers[q.id] !== q.correct;
      if (flagged || missed) result.push({ bank: 'dsa', q: q, flagged: flagged, missed: missed });
    });
    queue = result;
    shown = 0;
    reviewList.replaceChildren();
    var oldSessionLinks = document.getElementById('study-review-session-links');
    if (oldSessionLinks) oldSessionLinks.remove();
    var cppCount = result.filter(function (item) { return item.bank === 'cpp'; }).length;
    var cssCount = result.filter(function (item) { return item.bank === 'css'; }).length;
    if (cppCount > 0 || cssCount > 0) {
      var linkRow = node('div', null, 'study-review-session-links');
      linkRow.id = 'study-review-session-links';
      if (cppCount > 0) {
        var cppBtn = node('a', 'Start 10-Q C/C++ Review (' + Math.min(10, cppCount) + ')', 'btn btn-secondary');
        cppBtn.href = 'cpp-questions.html?session=review';
        linkRow.appendChild(cppBtn);
      }
      if (cssCount > 0) {
        var cssBtn = node('a', 'Start 10-Q Systems Review (' + Math.min(10, cssCount) + ')', 'btn btn-secondary');
        cssBtn.href = 'computer-systems-structure-quiz.html?session=review';
        linkRow.appendChild(cssBtn);
      }
      reviewStatus.insertAdjacentElement('afterend', linkRow);
    }
    showMore();
  }
  function showMore() {
    var end = Math.min(shown + 50, queue.length);
    for (; shown < end; shown++) {
      var entry = queue[shown];
      var item = node('li');
      var a = node('a', (entry.bank === 'cpp' ? 'C/C++' : entry.bank === 'css' ? 'Systems' : 'DSA') + ' · ' + entry.q.question);
      var page = entry.bank === 'cpp' ? 'cpp-questions.html' : entry.bank === 'css' ? 'computer-systems-structure-quiz.html' : 'dsa.html';
      a.href = page + '?question=' + encodeURIComponent(entry.q.id) + (entry.bank === 'dsa' ? '#quizzes' : '');
      item.appendChild(a);
      item.appendChild(node('span', ' · ' + [entry.missed ? 'Missed' : '', entry.flagged ? 'Flagged' : ''].filter(Boolean).join(', ')));
      if (entry.flagged) {
        var remove = node('button', 'Remove flag', 'btn btn-ghost');
        remove.type = 'button';
        remove.addEventListener('click', function (e) {
          var btn = e.currentTarget;
          var bank = btn.dataset.bank, id = btn.dataset.id;
          if (studyFlags.toggle(bank, id) === null) { reviewStatus.textContent = 'Could not save flag.'; return; }
          buildQueue();
          document.getElementById('build-review').focus();
        });
        remove.dataset.bank = entry.bank;
        remove.dataset.id = entry.q.id;
        item.appendChild(remove);
      }
      reviewList.appendChild(item);
    }
    more.hidden = shown >= queue.length;
    reviewStatus.textContent = queue.length ? 'Showing ' + shown + ' of ' + queue.length + ' review questions.' : 'No checked mistakes or flagged questions yet.';
  }
  document.getElementById('build-review').addEventListener('click', async function () {
    reviewStatus.textContent = 'Loading question banks…';
    try {
      if (!banks) {
        await loadScript('assets/cpp-quiz-data.js');
        await loadScript('assets/css-quiz-data.js');
        var dsa = location.protocol === 'file:' ? { DSA_QUIZ_BANK: [] } : await import('./dsa-quiz-data.mjs');
        banks = { cpp: window.__CPP_QUIZ_DATA__, css: quizData, dsa: dsa.DSA_QUIZ_BANK };
      }
      buildQueue();
      if (location.protocol === 'file:') reviewStatus.textContent += ' Open the local server to include DSA questions.';
    } catch (_) { reviewStatus.textContent = 'Could not load the review queue. Check the local server and try again.'; }
  });
  more.addEventListener('click', showMore);

  var backupStatus = document.getElementById('backup-status');
  var preview = document.getElementById('import-preview');
  var sections = document.getElementById('import-sections');
  var fileInput = document.getElementById('import-study');
  var pending = null, importAttempt = 0;
  function clearPreview() {
    pending = null;
    preview.hidden = true;
    sections.replaceChildren();
    fileInput.value = '';
  }
  async function ensureBackupBanks() {
    if (!window.studyBackupBanks) {
      await loadScript('assets/study-backup-banks.js');
    }
    if (!window.studyBackupBanks) {
      throw new Error('Could not load backup validation metadata.');
    }
  }
  document.getElementById('export-study').addEventListener('click', async function () {
    try {
      backupStatus.textContent = 'Preparing backup…';
      await ensureBackupBanks();
      var blob = new Blob([studyBackup.exportData(localStorage)], { type: 'application/json' });
      var url = URL.createObjectURL(blob), a = node('a');
      a.href = url;
      a.download = 'c-cpp-study-backup.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      backupStatus.textContent = 'Backup prepared for download.';
    } catch (e) { backupStatus.textContent = e.message; }
  });
  fileInput.addEventListener('change', async function () {
    var attempt = ++importAttempt, file = fileInput.files[0];
    pending = null;
    preview.hidden = true;
    sections.replaceChildren();
    if (!file) return;
    try {
      if (file.size > 2000000) throw new Error('Backup exceeds the 2 MB limit.');
      backupStatus.textContent = 'Validating backup…';
      await ensureBackupBanks();
      var entries = studyBackup.parse(await file.text());
      if (attempt !== importAttempt) return;
      pending = entries;
      Object.keys(entries).forEach(function (key) {
        var label = node('label'), check = node('input');
        check.type = 'checkbox';
        check.value = key;
        var exists = localStorage.getItem(key) !== null;
        check.checked = !exists;
        var previewCounts = studyBackup.preview(key, entries[key]);
        var summary = previewCounts ? ' · ' + previewCounts.retained + ' retained, ' + previewCounts.remapped +
          ' remapped, ' + previewCounts.dropped + ' dropped' : '';
        if (previewCounts && previewCounts.review) summary += ' · ' + previewCounts.review + ' questions need review';
        label.append(check, document.createTextNode(' ' + studyBackup.labels[key] + ' · ' + studyBackup.describe(key, entries[key]) + summary +
          (exists ? ' · replaces existing progress' : ' · new progress')));
        sections.appendChild(label);
      });
      preview.hidden = false;
      backupStatus.textContent = 'Backup validated. Review the sections before importing.';
    } catch (e) { if (attempt === importAttempt) { clearPreview(); backupStatus.textContent = e.message; } }
  });
  document.getElementById('cancel-import').addEventListener('click', function () {
    importAttempt++;
    clearPreview();
    backupStatus.textContent = 'Import canceled.';
  });
  var confirmDialog = document.getElementById('import-confirm-dialog');
  var confirmSummary = document.getElementById('import-confirm-summary');
  var confirmModalBtn = document.getElementById('confirm-import-modal-btn');
  var cancelModalBtn = document.getElementById('cancel-import-modal-btn');
  var pendingKeys = [];

  function runSelectedImport(keys) {
    try {
      studyBackup.replaceSelected(localStorage, pending, keys);
      clearPreview();
      state = readPath();
      window.dispatchEvent(new Event('study-progress-changed'));
      renderPath();
      if (banks) buildQueue();
      backupStatus.textContent = 'Selected progress imported. Reload other open study tabs before continuing. Quizzes with changed saved progress will pause saving.';
    } catch (e) { backupStatus.textContent = e.message; }
  }

  document.getElementById('confirm-import').addEventListener('click', function () {
    var keys = Array.from(sections.querySelectorAll('input:checked')).map(function (el) { return el.value; });
    if (!pending || !keys.length) { backupStatus.textContent = 'Select at least one section.'; return; }
    pendingKeys = keys;
    if (confirmDialog && typeof confirmDialog.showModal === 'function') {
      if (confirmSummary) {
        confirmSummary.textContent = 'Replace ' + keys.length + ' selected study progress ' +
          (keys.length === 1 ? 'section' : 'sections') + ' in this browser with the backup file? Unselected sections stay untouched.';
      }
      confirmDialog.showModal();
      return;
    }
    runSelectedImport(keys);
  });

  if (confirmModalBtn) {
    confirmModalBtn.addEventListener('click', function () {
      var keys = pendingKeys.slice();
      pendingKeys = [];
      if (confirmDialog && confirmDialog.open) confirmDialog.close();
      if (pending && keys.length) runSelectedImport(keys);
    });
  }
  if (cancelModalBtn) {
    cancelModalBtn.addEventListener('click', function () {
      pendingKeys = [];
      if (confirmDialog && confirmDialog.open) confirmDialog.close();
      document.getElementById('confirm-import').focus();
    });
  }
})();
