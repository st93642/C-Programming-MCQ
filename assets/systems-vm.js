(function () {
  'use strict';
  var module = document.getElementById('module-vm');
  if (!module) return;
  var model = window.systemsVm;
  function el(id) { return module.querySelector('#vm-' + id); }
  function openFromHash() { if (location.hash === '#module-vm') module.open = true; }
  openFromHash();
  window.addEventListener('hashchange', openFromHash);
  var cache = [], trace, step = 0, example = 0, timer = null;
  function stop() {
    if (timer !== null) window.mcqTraceMotion.clear(timer);
    timer = null;
    el('play').textContent = 'Play';
  }
  function hex(value, width) { return '0x' + model.hex(value, width); }
  function render() {
    var frame = trace.frames[step];
    el('va').textContent = hex(trace.address, 4);
    el('vpn').textContent = hex(trace.vpn, 2);
    el('offset').textContent = hex(trace.offset, 2);
    el('pa').textContent = frame.physical !== null ? hex(frame.physical, 4) :
      frame.phase === 'fault' ? 'Fault' : 'Pending';
    el('bits').textContent = 'Virtual address bits · ' + trace.vpn.toString(2).padStart(8, '0') +
      ' | ' + trace.offset.toString(2).padStart(8, '0');
    var stage = { split: 0, hit: 1, miss: 1, bypass: 1, walk: 1,
      permission: 2, update: 3, physical: 4, fault: 4 }[frame.phase];
    module.querySelectorAll('.vm-stages li').forEach(function (item, index) {
      var skipped = (index === 3 && (trace.status !== 'ok' || !el('tlb').checked)) ||
        (index === 2 && trace.status === 'unmapped');
      item.textContent = ['Split', 'Lookup', 'Permission', 'Cache', 'Result'][index] +
        (skipped && index < stage ? ' (skipped)' : '');
      item.classList.toggle('is-current', index === stage);
      item.classList.toggle('is-done', index < stage && !skipped);
      if (index === stage) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });
    el('step').value = step + 1;
    el('prev').disabled = step === 0;
    el('next').disabled = step === trace.frames.length - 1;
    el('status').textContent = 'Step ' + (step + 1) + ' of ' + trace.frames.length + '. ' + frame.message;
    var list = el('entries');
    list.textContent = '';
    if (!frame.tlb.length) {
      var empty = document.createElement('li');
      empty.textContent = el('tlb').checked ? 'Empty' : 'TLB disabled';
      list.appendChild(empty);
    } else {
      frame.tlb.forEach(function (entry) {
        var item = document.createElement('li');
        item.textContent = hex(entry.vpn, 2) + ' → ' + hex(entry.ppn, 2) +
          (entry.writable ? ' · read/write' : ' · read only');
        list.appendChild(item);
      });
    }
    module.querySelectorAll('.vm-pages [data-vpn]').forEach(function (row) {
      row.classList.toggle('is-current', Number(row.dataset.vpn) === trace.vpn &&
        ['walk', 'permission', 'fault'].includes(frame.phase));
    });
  }
  function begin(address, access) {
    stop();
    el('error').textContent = '';
    trace = model.translate(address, access, cache, el('tlb').checked);
    cache = trace.nextTlb;
    step = 0;
    el('step').max = trace.frames.length;
    render();
  }
  function loadExample() {
    var item = model.examples[example];
    el('address').value = model.hex(item.address, 4);
    el('access').value = item.access;
    begin(item.address, item.access);
  }
  el('translate').addEventListener('click', function () {
    stop();
    var value = el('address').value.trim();
    if (!/^(?:0x)?[0-9a-f]{1,4}$/i.test(value)) {
      el('error').textContent = 'Enter a hexadecimal address from 0000 to FFFF.';
      el('address').focus();
      return;
    }
    begin(parseInt(value.replace(/^0x/i, ''), 16), el('access').value);
  });
  el('example').addEventListener('click', function () {
    example = (example + 1) % model.examples.length;
    loadExample();
  });
  function reset() { cache = []; example = 0; loadExample(); }
  el('reset').addEventListener('click', reset);
  el('tlb').addEventListener('change', reset);
  el('step').addEventListener('input', function () { stop(); step = Number(el('step').value) - 1; render(); });
  el('prev').addEventListener('click', function () { stop(); step = Math.max(0, step - 1); render(); });
  el('next').addEventListener('click', function () { stop(); step = Math.min(trace.frames.length - 1, step + 1); render(); });
  function play() {
    if (step === trace.frames.length - 1) step = 0;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      step = trace.frames.length - 1; render(); return;
    }
    render();
    el('play').textContent = 'Pause';
    timer = window.mcqTraceMotion.start(function () {
      step++; render();
      if (step === trace.frames.length - 1) stop();
    }, Number(el('speed').value), stop, el('status'));
  }
  el('play').addEventListener('click', function () { if (timer !== null) stop(); else play(); });
  el('speed').addEventListener('change', function () { if (timer !== null) { stop(); play(); } });
  module.addEventListener('toggle', function () { if (!module.open) stop(); });
  var answers = {
    offset: [1, 'The low eight bits are the offset.'],
    miss: [0, 'A miss requires a page-table lookup in this model.'],
    write: [1, 'A read-only mapping denies the write.'],
    lru: [2, 'VPN 0x12 is the least recently used when 0x78 enters.']
  };
  module.querySelectorAll('[data-vm-exercise]').forEach(function (exercise) {
    exercise.querySelector('button').addEventListener('click', function () {
      var selected = exercise.querySelector('input:checked');
      var feedback = exercise.querySelector('[role="status"]');
      var answer = answers[exercise.dataset.vmExercise];
      feedback.textContent = !selected ? 'Choose an answer first.' :
        Number(selected.value) === answer[0] ? 'Correct. ' + answer[1] : 'Try again.';
    });
  });
  loadExample();
})();
