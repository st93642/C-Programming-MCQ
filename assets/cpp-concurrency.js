(function () {
  'use strict';
  var module = document.getElementById('module-concurrency');
  if (!module) return;
  var feedback = {
    join: ['A thread destructor does not automatically join.', 'Correct. Destroying a joinable thread calls terminate.', 'A thread destructor does not detach.'],
    race: ['Correct. Conflicting unsynchronized non-atomic accesses cause a data race.', 'A data race has undefined behavior.', 'Ordinary int increments are not atomic operations.'],
    guard: ['The guard keeps the mutex until its scope ends.', 'Destruction also occurs during exception unwinding.', 'Correct. The guard releases the mutex in its destructor.'],
    wait: ['Correct. The predicate is checked under the lock before and after waiting.', 'Spurious wakeups can still occur.', 'The wait operation needs a locked unique_lock.'],
    atomic: ['Relaxed ordering alone does not publish unrelated data.', 'Correct. Relaxed operations do not provide that synchronization.', 'The value does not change the ordering guarantees.']
  };
  var correct = { join: 1, race: 0, guard: 2, wait: 0, atomic: 1 };
  function openFromHash() { if (location.hash === '#module-concurrency') module.open = true; }
  openFromHash();
  window.addEventListener('hashchange', openFromHash);
  module.querySelectorAll('[data-concurrency-exercise]').forEach(function (exercise) {
    var status = exercise.querySelector('.module-feedback');
    exercise.addEventListener('change', function () { status.textContent = ''; });
    exercise.querySelector('button').addEventListener('click', function () {
      var selected = exercise.querySelector('input:checked');
      if (!selected) { status.textContent = 'Choose an answer first.'; return; }
      var key = exercise.dataset.concurrencyExercise, index = Number(selected.value);
      status.textContent = (index === correct[key] ? '' : 'Try again. ') + feedback[key][index];
    });
  });
  var select = module.querySelector('#concurrency-case');
  var slider = module.querySelector('#concurrency-step');
  var state = module.querySelector('#concurrency-state');
  var status = module.querySelector('#concurrency-status');
  var prev = module.querySelector('#concurrency-prev');
  var next = module.querySelector('#concurrency-next');
  var play = module.querySelector('#concurrency-play');
  var frames, step = 0, timer = null;
  function stop() {
    if (timer !== null) window.mcqTraceMotion.clear(timer);
    timer = null; play.textContent = 'Play trace';
  }
  function render() {
    var frame = frames[step];
    state.textContent = '';
    [['Shared counter', frame.shared], ['Thread A local', frame.a], ['Thread B local', frame.b],
      ['Mutex owner', frame.owner], ['Active thread', frame.active]].forEach(function (entry) {
      var cell = document.createElement('div');
      cell.className = 'concurrency-cell';
      if (frame.active && (entry[0] === 'Active thread' || entry[0] === 'Thread ' + frame.active + ' local')) {
        cell.classList.add('is-active');
      }
      var label = document.createElement('span'), value = document.createElement('strong');
      label.textContent = entry[0]; value.textContent = entry[1] === null ? 'None' : entry[1];
      cell.appendChild(label); cell.appendChild(value); state.appendChild(cell);
    });
    slider.value = step;
    prev.disabled = step === 0;
    next.disabled = step === frames.length - 1;
    status.textContent = 'Step ' + (step + 1) + ' of ' + frames.length + '. ' + frame.message;
  }
  function load() {
    stop(); frames = window.cppConcurrencyTraces[select.value](); step = 0;
    slider.max = frames.length - 1; render();
  }
  select.addEventListener('change', load);
  slider.addEventListener('input', function () { stop(); step = Number(slider.value); render(); });
  prev.addEventListener('click', function () { stop(); step = Math.max(0, step - 1); render(); });
  next.addEventListener('click', function () { stop(); step = Math.min(frames.length - 1, step + 1); render(); });
  module.querySelector('#concurrency-reset').addEventListener('click', function () { stop(); step = 0; render(); });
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
    module.querySelectorAll('[data-concurrency-link]').forEach(function (link) {
      var url = new URL(link.href);
      url.searchParams.set('study', study); link.href = url.href;
    });
  }
})();
