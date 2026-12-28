(function () {
  'use strict';
  var module = document.getElementById('module-errors');
  if (!module) return;
  var feedback = {
    unwind: ['Outer is destroyed after inner.', 'Correct. Inner was constructed last.', 'Both constructed guards are destroyed.'],
    rethrow: ['Correct. A bare throw rethrows the current exception.', 'Throwing e creates a new exception object and can slice it.', 'Returning handles the exception without rethrowing it.'],
    guarantee: ['The basic guarantee preserves invariants and avoids leaks.', 'Correct. The strong guarantee preserves the original state on failure.', 'No guarantee does not promise unchanged state.'],
    noexcept: ['The exception cannot escape to the caller.', 'An escaping exception invokes termination.', 'Correct. An exception escaping a noexcept function calls terminate.'],
    errno: ['Correct. Clearing errno avoids mistaking an old range error for a new one.', 'Clearing errno does not make invalid input valid.', 'The end pointer still determines whether input was consumed.']
  };
  var correct = { unwind: 1, rethrow: 0, guarantee: 1, noexcept: 2, errno: 0 };
  function openFromHash() { if (location.hash === '#module-errors') module.open = true; }
  openFromHash();
  window.addEventListener('hashchange', openFromHash);
  module.querySelectorAll('[data-error-exercise]').forEach(function (exercise) {
    var status = exercise.querySelector('.module-feedback');
    exercise.addEventListener('change', function () { status.textContent = ''; });
    exercise.querySelector('button').addEventListener('click', function () {
      var selected = exercise.querySelector('input:checked');
      if (!selected) { status.textContent = 'Choose an answer first.'; return; }
      var key = exercise.dataset.errorExercise, index = Number(selected.value);
      status.textContent = (index === correct[key] ? '' : 'Try again. ') + feedback[key][index];
    });
  });
  var select = module.querySelector('#unwind-case');
  var slider = module.querySelector('#unwind-step');
  var stack = module.querySelector('#unwind-stack');
  var status = module.querySelector('#unwind-status');
  var prev = module.querySelector('#unwind-prev');
  var next = module.querySelector('#unwind-next');
  var play = module.querySelector('#unwind-play');
  var frames, step = 0, timer = null;
  function stop() {
    if (timer !== null) window.mcqTraceMotion.clear(timer);
    timer = null; play.textContent = 'Play trace';
  }
  function render() {
    var frame = frames[step];
    stack.textContent = '';
    frame.stack.slice().reverse().forEach(function (entry, index) {
      var item = document.createElement('div');
      item.className = 'unwind-frame' + (index === 0 ? ' is-active' : '');
      item.textContent = entry.name + ' · ' + (entry.guard ? 'guard alive' : 'no live guard');
      stack.appendChild(item);
    });
    slider.value = step;
    prev.disabled = step === 0;
    next.disabled = step === frames.length - 1;
    status.textContent = 'Step ' + (step + 1) + ' of ' + frames.length + ' · ' + frame.phase + '. ' + frame.message;
  }
  function load() {
    stop(); frames = window.cppUnwindTraces[select.value](); step = 0;
    slider.max = frames.length - 1; render();
  }
  select.addEventListener('change', load);
  slider.addEventListener('input', function () { stop(); step = Number(slider.value); render(); });
  prev.addEventListener('click', function () { stop(); step = Math.max(0, step - 1); render(); });
  next.addEventListener('click', function () { stop(); step = Math.min(frames.length - 1, step + 1); render(); });
  module.querySelector('#unwind-reset').addEventListener('click', function () { stop(); step = 0; render(); });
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
    module.querySelectorAll('[data-error-link]').forEach(function (link) {
      var url = new URL(link.href);
      url.searchParams.set('study', study); link.href = url.href;
    });
  }
})();
