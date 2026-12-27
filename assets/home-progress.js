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

  function countTruthy(obj) {
    if (!obj || typeof obj !== 'object') return 0;
    var n = 0;
    var keys = Object.keys(obj);
    for (var i = 0; i < keys.length; i++) {
      if (obj[keys[i]] !== null && obj[keys[i]] !== undefined && obj[keys[i]] !== false) {
        n += 1;
      }
    }
    return n;
  }

  function initHomeProgress() {
    var root = document.getElementById('home-progress-strip');
    if (!root) return;

    var cppState = safeParse('mcq-cpp-quiz-state-v1');
    var cppDone = cppState && cppState.answers ? countTruthy(cppState.answers) : 0;

    var sysState = safeParse('css-quiz-state-v1');
    var sysDone = sysState && sysState.answers ? countTruthy(sysState.answers) : 0;

    var dsaState = safeParse('dsa-quiz-progress-v1');
    var dsaDone = dsaState ? countTruthy(dsaState) : 0;

    var labState = safeParse('mcq-labs-mastery-v1');
    var labDone = labState ? countTruthy(labState) : 0;

    var metrics = [
      { label: 'DSA Quiz', value: dsaDone + ' / 64', href: 'dsa.html#quizzes' },
      { label: 'Labs Verified', value: labDone + ' / 19', href: 'labs.html' },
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

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHomeProgress);
  } else {
    initHomeProgress();
  }
})();
