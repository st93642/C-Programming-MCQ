(function () {
  'use strict';
  var module = document.getElementById('module-templates');
  if (!module) return;
  var feedback = {
    conflict: ['The two arguments must deduce the same T.', 'Correct. One argument deduces int and the other double.', 'Deduction does not convert an argument to resolve conflicting T deductions.'],
    value: ['By-value deduction drops top-level const.', 'A plain auto variable is not a reference here.', 'Correct. The new variable is an int.'],
    reference: ['Correct. T is const int and the parameter is const int&.', 'The reference pattern preserves const on the referred-to type.', 'T is const int. The parameter adds the reference.'],
    class: ['The constructor argument is a double.', 'Correct. The constructor provides an implicit deduction guide.', 'The constructor provides enough information to deduce T.'],
    decltype: ['Parentheses make this an lvalue expression for decltype.', 'Correct. An int lvalue expression yields int&.', 'An rvalue reference is not deduced from this lvalue.']
  };
  var correct = { conflict: 1, value: 2, reference: 0, 'class': 1, decltype: 1 };
  function openFromHash() { if (location.hash === '#module-templates') module.open = true; }
  openFromHash();
  window.addEventListener('hashchange', openFromHash);
  module.querySelectorAll('[data-template-exercise]').forEach(function (exercise) {
    var status = exercise.querySelector('.module-feedback');
    exercise.addEventListener('change', function () { status.textContent = ''; });
    exercise.querySelector('button').addEventListener('click', function () {
      var selected = exercise.querySelector('input:checked');
      if (!selected) { status.textContent = 'Choose an answer first.'; return; }
      var key = exercise.dataset.templateExercise, index = Number(selected.value);
      status.textContent = (index === correct[key] ? '' : 'Try again. ') + feedback[key][index];
    });
  });
  var cases = {
    value: ['Pattern T, argument const int.', 'By value, top-level const is removed. T is int.', 'The parameter is int.'],
    reference: ['Pattern T&, argument a const int lvalue.', 'The reference pattern retains const. T is const int.', 'The parameter is const int&.'],
    conflict: ['Pattern T, T. Arguments int and double.', 'The first argument suggests int. The second suggests double.', 'Deduction fails because T has conflicting deductions.'],
    explicit: ['Call larger<double>(3, 4.5). T is explicitly double.', 'No deduction for T is needed.', 'The int argument converts to double. Both parameters are double.']
  };
  var select = module.querySelector('#deduction-case');
  var stages = Array.from(module.querySelectorAll('[data-deduction-stage]'));
  var prev = module.querySelector('#deduction-prev');
  var next = module.querySelector('#deduction-next');
  var status = module.querySelector('#deduction-status');
  var step = 0, playback = null;
  function stop() {
    if (playback !== null) window.mcqTraceMotion.clear(playback);
    playback = null;
  }
  function render() {
    stages.forEach(function (stage, index) {
      stage.querySelector('p').textContent = index <= step ? cases[select.value][index] : 'Pending';
      stage.classList.toggle('is-reached', index <= step);
      stage.classList.toggle('is-current', index === step);
    });
    prev.disabled = step === 0;
    next.disabled = step === stages.length - 1;
    status.textContent = 'Step ' + (step + 1) + ' of ' + stages.length + '. ' + cases[select.value][step];
  }
  select.addEventListener('change', function () { stop(); step = 0; render(); });
  prev.addEventListener('click', function () { stop(); step = Math.max(0, step - 1); render(); });
  next.addEventListener('click', function () { stop(); step = Math.min(stages.length - 1, step + 1); render(); });
  module.querySelector('#deduction-replay').addEventListener('click', function () {
    stop(); step = 0; render();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      step = stages.length - 1; render(); return;
    }
    playback = window.mcqTraceMotion.start(function () {
      step += 1; render();
      if (step === stages.length - 1) stop();
    }, 850, stop, status);
  });
  module.addEventListener('toggle', function () { if (!module.open) stop(); });
  render();
  var study = new URLSearchParams(location.search).get('study');
  if (['beginner', 'intermediate', 'exam'].includes(study)) {
    module.querySelectorAll('[data-template-link]').forEach(function (link) {
      var url = new URL(link.href);
      url.searchParams.set('study', study);
      link.href = url.href;
    });
  }
})();
