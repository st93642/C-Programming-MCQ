(function () {
  'use strict';
  var module = document.getElementById('module-algorithms');
  if (!module) return;
  var feedback = {
    iterator: ['List iterators are bidirectional. Use list::sort.', 'Correct. Vector iterators are random access.', 'Forward-list iterators are forward iterators.'],
    compare: ['Correct. Less-than is a strict ordering for integers.', 'Less-than-or-equal is true for equal values.', 'Inequality is true in both directions for distinct values.'],
    search: ['Correct. The end iterator cannot be dereferenced.', 'An odd-sized range is valid for binary search.', 'The result can equal end.'],
    remove: ['Remove_if leaves the vector size unchanged.', 'Correct. Erase the tail to reduce the size.', 'Capacity is not the purpose of remove_if.'],
    erase: ['The old iterator is invalidated.', 'The returned iterator need not be begin.', 'Correct. Continue from the iterator returned by erase.']
  };
  var correct = { iterator: 1, compare: 0, search: 0, remove: 1, erase: 2 };
  function openFromHash() { if (location.hash === '#module-algorithms') module.open = true; }
  openFromHash();
  window.addEventListener('hashchange', openFromHash);
  module.querySelectorAll('[data-algorithm-exercise]').forEach(function (exercise) {
    var status = exercise.querySelector('.module-feedback');
    exercise.addEventListener('change', function () { status.textContent = ''; });
    exercise.querySelector('button').addEventListener('click', function () {
      var selected = exercise.querySelector('input:checked');
      if (!selected) { status.textContent = 'Choose an answer first.'; return; }
      var key = exercise.dataset.algorithmExercise, index = Number(selected.value);
      status.textContent = (index === correct[key] ? '' : 'Try again. ') + feedback[key][index];
    });
  });
  var select = module.querySelector('#algorithm-case');
  var slider = module.querySelector('#algorithm-step');
  var cells = module.querySelector('#algorithm-cells');
  var status = module.querySelector('#algorithm-status');
  var prev = module.querySelector('#algorithm-prev');
  var next = module.querySelector('#algorithm-next');
  var play = module.querySelector('#algorithm-play');
  var frames, step = 0, timer = null;
  function stop() {
    if (timer !== null) window.mcqTraceMotion.clear(timer);
    timer = null;
    play.textContent = 'Play trace';
  }
  function render() {
    var frame = frames[step];
    cells.textContent = '';
    frame.values.forEach(function (value, index) {
      var cell = document.createElement('div');
      cell.className = 'algorithm-cell is-' + frame.marks[index];
      var label = document.createElement('span');
      label.textContent = 'Index ' + index + ' · ' + frame.marks[index];
      var number = document.createElement('strong');
      number.textContent = value;
      cell.appendChild(label); cell.appendChild(number); cells.appendChild(cell);
    });
    slider.value = step;
    prev.disabled = step === 0;
    next.disabled = step === frames.length - 1;
    status.textContent = 'Step ' + (step + 1) + ' of ' + frames.length + '. ' + frame.message;
  }
  function load() {
    stop(); frames = window.cppAlgorithmTraces[select.value](); step = 0;
    slider.max = frames.length - 1; render();
  }
  select.addEventListener('change', load);
  slider.addEventListener('input', function () { stop(); step = Number(slider.value); render(); });
  prev.addEventListener('click', function () { stop(); step = Math.max(0, step - 1); render(); });
  next.addEventListener('click', function () { stop(); step = Math.min(frames.length - 1, step + 1); render(); });
  module.querySelector('#algorithm-reset').addEventListener('click', function () { stop(); step = 0; render(); });
  play.addEventListener('click', function () {
    if (timer !== null) { stop(); return; }
    if (step === frames.length - 1) step = 0;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      step = frames.length - 1; render(); return;
    }
    render(); play.textContent = 'Pause trace';
    timer = window.mcqTraceMotion.start(function () {
      step++; render();
      if (step === frames.length - 1) stop();
    }, 850, stop, status);
  });
  module.addEventListener('toggle', function () { if (!module.open) stop(); });
  load();
  var study = new URLSearchParams(location.search).get('study');
  if (['beginner', 'intermediate', 'exam'].includes(study)) {
    module.querySelectorAll('[data-algorithm-link]').forEach(function (link) {
      var url = new URL(link.href);
      url.searchParams.set('study', study); link.href = url.href;
    });
  }
})();
