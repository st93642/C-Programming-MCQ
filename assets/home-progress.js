/* ==========================================================================
   Home Page Live Local Study Progress Summary (index.html)
   Reads existing localStorage keys from C/C++ Quiz, Computer Systems Quiz,
   DSA Quiz Studio, and Interactive Labs mastery without writing anything.
   ========================================================================== */
(function () {
  'use strict';

  function safeParse(key) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function hasAnswer(value) {
    return value !== null && value !== undefined && value !== false && value !== '' && !(Array.isArray(value) && value.length === 0);
  }

  function countTruthy(obj) {
    if (!obj || typeof obj !== 'object') return 0;
    var n = 0;
    var keys = Object.keys(obj);
    for (var i = 0; i < keys.length; i++) {
      if (hasAnswer(obj[keys[i]])) n += 1;
    }
    return n;
  }

  function countQuizAnswers(state) {
    if (!state || typeof state !== 'object') return 0;
    if (state.version === 2 && state.records && typeof state.records === 'object') {
      return Object.keys(state.records).filter(function (id) { return hasAnswer(state.records[id] && state.records[id].answer); }).length;
    }
    return countTruthy(Object.prototype.hasOwnProperty.call(state, 'userAnswers') ? state.userAnswers : state.answers);
  }

  function renderSiteProgress(done, total) {
    var box = document.getElementById('site-progress');
    if (!box) return;
    var pct = total ? Math.round(done / total * 100) : 0;
    if (done > 0 && pct === 0) pct = 1;
    var bar = box.querySelector('[data-site-progress-bar]');
    box.querySelector('[data-site-progress-pct]').textContent = pct + '%';
    bar.setAttribute('aria-valuenow', String(pct));
    bar.firstElementChild.style.width = pct + '%';
    box.querySelector('[data-site-progress-caption]').textContent =
      done.toLocaleString('en-US') + ' of ' + total.toLocaleString('en-US') + ' items done';
  }

  function initHomeProgress(ev) {
    var root = document.getElementById('home-progress-strip');
    if (!window.labCatalog) return;

    var cppState = safeParse('mcq-cpp-quiz-state-v1');
    var cppDone = countQuizAnswers(cppState);

    var sysState = safeParse('css-quiz-state-v1');
    var sysDone = countQuizAnswers(sysState);

    var dsaState = safeParse('dsa-quiz-progress-v1');
    var dsaDone = dsaState ? countTruthy(dsaState) : 0;

    var labState = safeParse('mcq-labs-mastery-v1');
    var labDone = window.labCatalog.countLabs(labState || {});

    var labTotal = Object.keys(window.labCatalog.labs).length;
    renderSiteProgress(
      Math.min(cppDone, 1095) + Math.min(sysDone, 210) + Math.min(dsaDone, 80) + labDone,
      1095 + 210 + 80 + labTotal
    );
    if (!root || ev === true) return;

    var metrics = [
      { label: 'DSA Quiz', value: dsaDone + ' / 80', href: 'dsa.html#quizzes' },
      { label: 'Labs Verified', value: labDone + ' / ' + Object.keys(window.labCatalog.labs).length, href: 'labs.html' },
      { label: 'C/C++ Quiz', value: cppDone + ' / 1,095', href: 'cpp-questions.html' },
      { label: 'Systems Quiz', value: sysDone + ' / 210', href: 'computer-systems-structure-quiz.html' }
    ];

    root.innerHTML = metrics.map(function (m) {
      return (
        '<a class="home-stat-item" href="' + m.href + '">' +
          '<span class="home-stat-label">' + m.label + '</span>' +
          '<strong class="home-stat-value">' + m.value + '</strong>' +
        '</a>'
      );
    }).join('');
  }

  window.addEventListener('storage', initHomeProgress);
  window.addEventListener('study-progress-changed', initHomeProgress);
  var pending = 0;
  function schedule() {
    window.clearTimeout(pending);
    pending = window.setTimeout(function () { initHomeProgress(true); }, 300);
  }
  document.addEventListener('click', schedule);
  document.addEventListener('change', schedule);
  window.addEventListener('pageshow', schedule);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHomeProgress);
  } else {
    initHomeProgress();
  }
})();
