(function () {
  'use strict';
  var module = document.getElementById('module-versions');
  if (!module) return;
  var feedback = {
    binding: ['Structured bindings were added after C++14.', 'Correct. Structured bindings are a C++17 language feature.', 'They were already available in C++17.'],
    span: ['Correct. The span borrows the underlying storage.', 'A span does not own its elements.', 'Copying a span does not copy the elements.'],
    concept: ['Concepts constrain templates during compilation.', 'Concepts do not own objects.', 'Correct. A concept names a constraint.'],
    stop: ['Stop requests are cooperative.', 'Correct. The worker must observe the request.', 'A stop request does not detach the worker.'],
    expected: ['Optional is a C++17 feature. Expected came later.', 'Expected was added in C++23.', 'Correct. std::expected is a C++23 library feature.']
  };
  var correct = { binding: 1, span: 0, concept: 2, stop: 1, expected: 2 };
  function openFromHash() { if (location.hash === '#module-versions') module.open = true; }
  openFromHash();
  window.addEventListener('hashchange', openFromHash);
  module.querySelectorAll('[data-version-exercise]').forEach(function (exercise) {
    var status = exercise.querySelector('.module-feedback');
    exercise.addEventListener('change', function () { status.textContent = ''; });
    exercise.querySelector('button').addEventListener('click', function () {
      var selected = exercise.querySelector('input:checked');
      if (!selected) { status.textContent = 'Choose an answer first.'; return; }
      var key = exercise.dataset.versionExercise, index = Number(selected.value);
      status.textContent = (index === correct[key] ? '' : 'Try again. ') + feedback[key][index];
    });
  });
  var select = module.querySelector('#version-select');
  var list = module.querySelector('#version-features');
  var status = module.querySelector('#version-status');
  function render() {
    var features = window.cppVersionFeatures.forVersion(select.value);
    list.textContent = '';
    features.forEach(function (feature) {
      var card = document.createElement('div');
      card.className = 'version-feature' + (feature.available ? ' is-available' : '');
      var title = document.createElement('strong'), detail = document.createElement('p');
      title.textContent = feature.name;
      detail.textContent = feature.kind + ' · C++' + feature.version + ' · ' +
        (feature.available ? 'Available' : 'Introduced later') + '. ' + feature.detail;
      card.appendChild(title); card.appendChild(detail); list.appendChild(card);
    });
    status.textContent = 'C++' + select.value + ': ' + features.filter(function (f) { return f.available; }).length +
      ' of ' + features.length + ' listed features available in the standard.';
  }
  select.addEventListener('change', render);
  render();
  var study = new URLSearchParams(location.search).get('study');
  if (['beginner', 'intermediate', 'exam'].includes(study)) {
    module.querySelectorAll('[data-version-link]').forEach(function (link) {
      var url = new URL(link.href);
      url.searchParams.set('study', study); link.href = url.href;
    });
  }
})();
