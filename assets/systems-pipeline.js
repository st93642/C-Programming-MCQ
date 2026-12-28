(function () {
  'use strict';
  var module = document.getElementById('module-pipeline');
  if (!module) return;
  function openFromHash() { if (location.hash === '#module-pipeline') module.open = true; }
  openFromHash();
  window.addEventListener('hashchange', openFromHash);
  var select = module.querySelector('#pipeline-case');
  var forward = module.querySelector('#pipeline-forward');
  var slider = module.querySelector('#pipeline-step');
  var table = module.querySelector('#pipeline-table');
  var status = module.querySelector('#pipeline-status');
  var metrics = module.querySelector('#pipeline-metrics');
  var prev = module.querySelector('#pipeline-prev');
  var next = module.querySelector('#pipeline-next');
  var play = module.querySelector('#pipeline-play');
  var schedule, cycle = 1, timer = null;
  function stop() {
    if (timer !== null) window.mcqTraceMotion.clear(timer);
    timer = null; play.textContent = 'Play';
  }
  function buildTable() {
    table.textContent = '';
    var caption = document.createElement('caption');
    caption.textContent = 'Instruction timing by clock cycle';
    table.appendChild(caption);
    var head = document.createElement('thead'), header = document.createElement('tr');
    var first = document.createElement('th');
    first.scope = 'col'; first.textContent = 'Instruction'; header.appendChild(first);
    for (var c = 1; c <= schedule.total; c++) {
      var th = document.createElement('th');
      th.scope = 'col'; th.textContent = c; th.dataset.cycle = c; header.appendChild(th);
    }
    head.appendChild(header); table.appendChild(head);
    var body = document.createElement('tbody');
    schedule.rows.forEach(function (row, index) {
      var tr = document.createElement('tr'), label = document.createElement('th');
      label.scope = 'row'; label.textContent = 'I' + (index + 1) + ' · ' + row.text; tr.appendChild(label);
      schedule.grid[index].forEach(function (stage, col) {
        var cell = document.createElement('td');
        cell.dataset.cycle = col + 1; cell.textContent = stage || '·';
        if (!stage) cell.setAttribute('aria-label', 'No stage');
        if (stage.endsWith('*')) cell.classList.add('is-held');
        tr.appendChild(cell);
      });
      body.appendChild(tr);
    });
    table.appendChild(body);
  }
  function render() {
    slider.value = cycle;
    prev.disabled = cycle === 1;
    next.disabled = cycle === schedule.total;
    table.querySelectorAll('[data-cycle]').forEach(function (cell) {
      cell.classList.toggle('is-current', Number(cell.dataset.cycle) === cycle);
    });
    var wrap = table.parentElement;
    var column = table.querySelector('thead [data-cycle="' + cycle + '"]');
    if (wrap.clientWidth && column) {
      var bounds = wrap.getBoundingClientRect(), selected = column.getBoundingClientRect();
      if (selected.right > bounds.right) wrap.scrollLeft += selected.right - bounds.right + 4;
      else if (selected.left < bounds.left) wrap.scrollLeft -= bounds.left - selected.left + 4;
    }
    var activities = schedule.rows.map(function (row, index) {
      var stage = schedule.grid[index][cycle - 1];
      return stage ? 'I' + (index + 1) + ' in ' + stage : '';
    }).filter(Boolean);
    var held = schedule.grid.some(function (row) { return row[cycle - 1] === 'ID*'; });
    status.textContent = 'Cycle ' + cycle + ' of ' + schedule.total + '. ' + activities.join(', ') +
      (held ? '. EX has a bubble while decode waits.' : '.');
  }
  function load() {
    stop();
    schedule = window.systemsPipeline.schedule(window.systemsPipeline.presets[select.value], forward.checked);
    cycle = 1; slider.max = schedule.total;
    metrics.textContent = schedule.total + ' total cycles · ' + schedule.stalls +
      (schedule.stalls === 1 ? ' stall cycle · ' : ' stall cycles · ') +
      (schedule.total / schedule.rows.length).toFixed(2) + ' cycles per instruction including fill and drain.';
    buildTable(); render();
  }
  select.addEventListener('change', load);
  forward.addEventListener('change', load);
  slider.addEventListener('input', function () { stop(); cycle = Number(slider.value); render(); });
  prev.addEventListener('click', function () { stop(); cycle = Math.max(1, cycle - 1); render(); });
  next.addEventListener('click', function () { stop(); cycle = Math.min(schedule.total, cycle + 1); render(); });
  module.querySelector('#pipeline-reset').addEventListener('click', function () { stop(); cycle = 1; render(); });
  function start() {
    if (cycle === schedule.total) cycle = 1;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      cycle = schedule.total; render(); return;
    }
    render(); play.textContent = 'Pause';
    timer = window.mcqTraceMotion.start(function () {
      cycle++; render(); if (cycle === schedule.total) stop();
    }, Number(module.querySelector('#pipeline-speed').value), stop, status);
  }
  play.addEventListener('click', function () { if (timer !== null) stop(); else start(); });
  module.querySelector('#pipeline-speed').addEventListener('change', function () {
    if (timer !== null) { stop(); start(); }
  });
  module.addEventListener('toggle', function () { if (!module.open) stop(); else render(); });
  var answers = {
    alu: [0, ['Correct. Each ALU result can be forwarded to the next EX stage.', 'Forwarding supplies both dependent ALU results.', 'No stalls are needed for these ALU dependencies.']],
    load: [1, ['The load value is not ready for the next EX cycle.', 'Correct. The consumer waits one cycle for the load value.', 'One bubble is sufficient in this model.']],
    off: [1, ['Without forwarding the register file still holds the old value.', 'Correct. WB occurs before ID reads in the same cycle here.', 'The producer must first write the result.']],
    separated: [1, ['Loads can create read-after-write dependencies.', 'Correct. The independent instruction fills the gap.', 'The consumer receives the new value through forwarding.']]
  };
  module.querySelectorAll('[data-pipeline-exercise]').forEach(function (exercise) {
    var feedback = exercise.querySelector('.pipeline-feedback');
    exercise.addEventListener('change', function () { feedback.textContent = ''; });
    exercise.querySelector('button').addEventListener('click', function () {
      var selected = exercise.querySelector('input:checked');
      if (!selected) { feedback.textContent = 'Choose an answer first.'; return; }
      var answer = answers[exercise.dataset.pipelineExercise], index = Number(selected.value);
      feedback.textContent = (index === answer[0] ? '' : 'Try again. ') + answer[1][index];
    });
  });
  load();
})();
