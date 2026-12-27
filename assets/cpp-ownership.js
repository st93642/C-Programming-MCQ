(function () {
  'use strict';
  var module = document.getElementById('module-ownership');
  if (!module) return;
  var feedback = {
    lifetime: [
      'A reference does not extend the lifetime of a local object returned by reference.',
      'Correct. The local string is destroyed when the function exits, leaving a dangling reference.',
      'Returning a reference does not move the local string. Return by value to give the caller a value.'
    ],
    cleanup: [
      'Correct. Stack unwinding destroys fully constructed automatic objects in the scopes being exited.',
      'C++ scope cleanup does not depend on a garbage collector.',
      'Destructors also run during exception unwinding when the scope is exited.'
    ],
    move: [
      'A unique_ptr cannot share ownership through a move.',
      'The source unique_ptr is empty after ownership is transferred.',
      'Correct. The destination owns the object and the source is empty.'
    ],
    weak: [
      'A shared_ptr adds an owning reference and can extend the parent’s lifetime.',
      'Correct. A weak_ptr can observe the parent and lock it while it is still alive.',
      'A unique_ptr cannot be copied and would represent exclusive ownership.'
    ]
  };
  var correct = { lifetime: 1, cleanup: 0, move: 2, weak: 1 };
  function openFromHash() {
    if (location.hash === '#module-ownership') module.open = true;
  }
  openFromHash();
  window.addEventListener('hashchange', openFromHash);
  module.querySelectorAll('[data-exercise]').forEach(function (exercise) {
    var status = exercise.querySelector('.module-feedback');
    exercise.addEventListener('change', function () { status.textContent = ''; });
    exercise.querySelector('button').addEventListener('click', function () {
      var selected = exercise.querySelector('input:checked');
      if (!selected) { status.textContent = 'Choose an answer first.'; return; }
      var key = exercise.dataset.exercise, index = Number(selected.value);
      status.textContent = (index === correct[key] ? '' : 'Try again. ') + feedback[key][index];
    });
  });
  var study = new URLSearchParams(location.search).get('study');
  if (['beginner', 'intermediate', 'exam'].includes(study)) {
    module.querySelectorAll('[data-module-link]').forEach(function (link) {
      var url = new URL(link.href);
      url.searchParams.set('study', study);
      link.href = url.href;
    });
  }
})();
