(function () {
  'use strict';
  var module = document.getElementById('module-const');
  if (!module) return;
  var feedback = {
    pointer: [
      'The const after the asterisk makes the pointer itself fixed.',
      'Correct. The pointer is fixed and its non-const int can be modified.',
      'The pointer is fixed, but the pointed-to int is writable.'
    ],
    alias: [
      'Correct. A const reference restricts access through that reference.',
      'The reference does not change the original object’s type.',
      'References cannot be reseated. Another non-const path can modify the int.'
    ],
    method: [
      'A non-const member function cannot be called through a const object.',
      'Correct. The trailing const qualifies the member function’s access to the object.',
      'The return type alone does not determine whether the function accepts a const object.'
    ],
    constexpr: [
      'A call to this non-constexpr function is not a constant expression.',
      'Correct. The initializer is a constant expression.',
      'A constexpr int definition needs an initializer.'
    ],
    cast: [
      'An object originally defined as const cannot be modified safely.',
      'A cast can compile. Modifying the originally const object has undefined behavior.',
      'Correct. Removing const from an access path does not make the original const object mutable.'
    ]
  };
  var correct = { pointer: 1, alias: 0, method: 1, constexpr: 1, cast: 2 };
  function openFromHash() { if (location.hash === '#module-const') module.open = true; }
  openFromHash();
  window.addEventListener('hashchange', openFromHash);
  module.querySelectorAll('[data-const-exercise]').forEach(function (exercise) {
    var status = exercise.querySelector('.module-feedback');
    exercise.addEventListener('change', function () { status.textContent = ''; });
    exercise.querySelector('button').addEventListener('click', function () {
      var selected = exercise.querySelector('input:checked');
      if (!selected) { status.textContent = 'Choose an answer first.'; return; }
      var key = exercise.dataset.constExercise, index = Number(selected.value);
      status.textContent = (index === correct[key] ? '' : 'Try again. ') + feedback[key][index];
    });
  });
  var study = new URLSearchParams(location.search).get('study');
  if (['beginner', 'intermediate', 'exam'].includes(study)) {
    module.querySelectorAll('[data-const-link]').forEach(function (link) {
      var url = new URL(link.href);
      url.searchParams.set('study', study);
      link.href = url.href;
    });
  }
})();
