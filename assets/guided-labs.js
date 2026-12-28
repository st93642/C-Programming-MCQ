/* Guided practice alongside the exploratory Bits and Expression labs. */
(function () {
  'use strict';
  var models = window.guidedLabModels;
  var checks = {
    addition: {
      id: 'guided-addition',
      prompt: 'In 8-bit unsigned addition, what happens to the carry from bit 7?',
      options: ['It becomes bit 0', 'It is a separate carry-out beyond the low eight bits', 'It changes the sign of both inputs'],
      correct: 1,
      explanation: 'The low byte is the sum modulo 256. The carry-out is separate from those eight bits.'
    },
    short: {
      id: 'guided-short-circuit',
      prompt: 'When is the right operand of built-in logical AND evaluated?',
      options: ['Only when the left operand is true', 'Only when the left operand is false', 'Always'],
      correct: 0,
      explanation: 'Built-in && evaluates its right operand only if the left operand is true.'
    }
  };
  function mount(panel, kind, renderConceptCheck) {
    if (!panel || panel.querySelector('.guided-practice')) return;
    var addition = kind === 'addition', section = document.createElement('section');
    section.className = 'guided-practice';
    section.id = addition ? 'guided-addition' : 'guided-short-circuit';
    section.setAttribute('aria-label', addition ? 'Guided 8-bit addition' : 'Guided short-circuit evaluation');
    section.innerHTML =
      '<h2>' + (addition ? 'Guided 8-bit addition' : 'Guided short-circuit evaluation') + '</h2>' +
      '<p>' + (addition ? 'Predict the low byte, then follow the carry from bit 0 to bit 7.'
        : 'Predict the Boolean result, then inspect which operands run.') + '</p>' +
      '<div class="guided-inputs">' + (addition
        ? '<label>Operand A (0–255)<input data-input="a" type="number" min="0" max="255" step="1" value="127"></label>' +
          '<label>Operand B (0–255)<input data-input="b" type="number" min="0" max="255" step="1" value="1"></label>' +
          '<label>Example<select data-example><option value="127,1">Carry through seven bits</option><option value="255,1">Carry out of byte</option><option value="85,170">Alternating bits</option><option value="0,0">Zero</option></select></label>'
        : '<label>Expression<select data-input="kind"><option value="and">x != 0 && 10 / x > 1</option><option value="or">flag || ready()</option></select></label>' +
          '<label>x<select data-input="x">' + [0, 1, 2, 5, 10].map(function (x) { return '<option>' + x + '</option>'; }).join('') + '</select></label>' +
          '<label>flag<select data-input="flag"><option>false</option><option>true</option></select></label>' +
          '<label>ready() returns<select data-input="ready"><option>false</option><option>true</option></select></label>') +
      '</div><p data-input-error role="status"></p>' +
      '<form class="guided-prediction"><label>Predicted ' + (addition ? 'low byte (0–255)' : 'result') +
      (addition ? '<input data-prediction type="number" min="0" max="255" step="1" required>'
        : '<select data-prediction required><option value="">Choose a result</option><option value="true">true</option><option value="false">false</option></select>') +
      '</label><button class="btn" type="submit">Check prediction</button></form><p data-feedback role="status"></p>' +
      '<div class="guided-controls"><button class="btn btn-secondary" type="button" data-action="prev">Previous step</button>' +
      '<button class="btn" type="button" data-action="play">Play</button>' +
      '<button class="btn btn-secondary" type="button" data-action="next">Next step</button>' +
      '<button class="btn btn-secondary" type="button" data-action="reset">Reset trace</button>' +
      '<label>Playback speed<select data-speed><option value="1400">Slow</option><option value="800" selected>Normal</option><option value="400">Fast</option></select></label></div>' +
      '<p data-motion role="status"></p><div data-visual class="guided-visual"></div>' +
      '<p data-step role="status" aria-live="polite"></p><ol data-trace class="guided-trace"></ol>' +
      '<p><a href="cpp-questions.html?question=' + (addition ? 'cpp-0094' : 'cpp-0418') + '">Practice a related C/C++ question</a></p>' +
      '<div data-check></div>';
    panel.append(section);
    function q(s) { return section.querySelector(s); }
    function input(name) { return q('[data-input="' + name + '"]').value; }
    var frames = [], index = 0, unlocked = false, timer = null;
    var media = window.matchMedia('(prefers-reduced-motion: reduce)');
    function stop() {
      if (timer !== null) window.clearTimeout(timer);
      timer = null; q('[data-action="play"]').textContent = 'Play';
      q('[data-step]').setAttribute('aria-live', 'polite');
    }
    function validByte(s) { return s.trim() !== '' && Number.isInteger(Number(s)) && Number(s) >= 0 && Number(s) <= 255; }
    function rebuild() {
      stop(); index = 0; unlocked = false; q('[data-prediction]').value = '';
      q('[data-feedback]').textContent = '';
      if (addition && (!validByte(input('a')) || !validByte(input('b')))) {
        frames = []; q('[data-input-error]').textContent = 'Enter whole numbers from 0 to 255.';
      } else {
        frames = addition ? models.addition(Number(input('a')), Number(input('b')))
          : models.shortCircuit(input('kind'), Number(input('x')), input('flag') === 'true', input('ready') === 'true');
        q('[data-input-error]').textContent = '';
      }
      render();
    }
    function render() {
      var frame = frames[index], visual = q('[data-visual]');
      visual.replaceChildren(); q('[data-trace]').replaceChildren();
      if (frame && addition) {
        var a = Number(input('a')), b = Number(input('b'));
        function row(label, value, isResult) {
          var line = document.createElement('div'); line.className = 'guided-bit-row';
          var title = document.createElement('strong'); title.textContent = label; line.append(title);
          for (var bit = 7; bit >= 0; bit--) {
            var cell = document.createElement('span');
            cell.className = 'guided-bit' + (frame.bit === bit ? ' is-current' : '');
            cell.textContent = isResult && frame.bit < bit ? '·' : String((value >> bit) & 1);
            cell.setAttribute('aria-label', 'Bit ' + bit + ' ' + cell.textContent);
            line.append(cell);
          }
          visual.append(line);
        }
        var header = document.createElement('div'); header.className = 'guided-bit-row';
        header.append(document.createElement('span'));
        for (var position = 7; position >= 0; position--) {
          var label = document.createElement('span'); label.textContent = 'b' + position; header.append(label);
        }
        visual.append(header);
        row('A', a, false); row('B', b, false); row('Sum', frame.result, true);
        var carry = document.createElement('p');
        carry.textContent = frame.bit >= 0 && frame.bit < 8
          ? 'Carry in ' + frame.carryIn + ' · Carry out ' + frame.carryOut
          : frame.bit === 8 ? 'Final carry out ' + frame.carryOut : 'Carry starts at 0';
        visual.append(carry);
      } else if (frame) {
        var states = ['Left operand', 'Right operand', 'Result'];
        states.forEach(function (name, i) {
          var item = document.createElement('div'); item.className = 'guided-expression';
          var status = i === 0 ? (index >= 1 ? 'Evaluated' : 'Waiting') :
            i === 1 ? (index >= 2 ? (frames[2].phase === 'skip' ? 'Skipped' : 'Evaluated') : 'Waiting') :
              (index === 3 ? String(frame.result) : 'Waiting');
          item.textContent = name + ' · ' + status;
          if ((i === 0 && index === 1) || (i === 1 && index === 2) || (i === 2 && index === 3)) item.classList.add('is-current');
          visual.append(item);
        });
      }
      q('[data-step]').textContent = frame ? 'Step ' + (index + 1) + ' of ' + frames.length + (unlocked ? ' · ' + frame.text : ' · Check your prediction to begin.') : '';
      if (unlocked) frames.forEach(function (item, i) {
        var li = document.createElement('li'); li.textContent = item.text;
        if (i === index) { li.setAttribute('aria-current', 'step'); li.className = 'is-current'; }
        q('[data-trace]').append(li);
      });
      q('[data-action="prev"]').disabled = !unlocked || index === 0;
      q('[data-action="next"]').disabled = !unlocked || index >= frames.length - 1;
      q('[data-action="play"]').disabled = !unlocked || media.matches || frames.length < 2;
      q('[data-action="reset"]').disabled = !unlocked;
      var motionEl = q('[data-motion]');
      if (media.matches) {
        if (window.mcqMotion && typeof window.mcqMotion.populateNotice === 'function') {
          window.mcqMotion.populateNotice(motionEl, null);
        } else {
          motionEl.textContent = 'Automatic playback is off with reduced motion. Use Next step.';
        }
      } else {
        motionEl.textContent = '';
        motionEl.classList.remove('motion-notice-inline');
      }
    }
    function tick() {
      if (index >= frames.length - 1) { stop(); render(); return; }
      index++; render();
      if (index >= frames.length - 1) { stop(); render(); return; }
      timer = window.setTimeout(tick, Number(q('[data-speed]').value));
    }
    section.addEventListener('submit', function (event) {
      event.preventDefault(); stop();
      var value = q('[data-prediction]').value;
      var expected = frames.length ? frames[frames.length - 1].result : null;
      var correct = expected !== null && (addition ? validByte(value) && Number(value) === expected : value === String(expected));
      unlocked = correct; index = 0;
      q('[data-feedback]').textContent = correct ? 'Correct. Explore the trace below.' : 'Try again after checking the inputs and rules.';
      render();
    });
    section.addEventListener('input', function (event) {
      if (event.target.matches('[data-input]')) rebuild();
    });
    section.addEventListener('change', function (event) {
      if (event.target.matches('[data-example]')) {
        var pair = event.target.value.split(','); q('[data-input="a"]').value = pair[0]; q('[data-input="b"]').value = pair[1]; rebuild();
      } else if (event.target.matches('select[data-input]')) rebuild();
    });
    section.addEventListener('click', function (event) {
      var action = event.target.closest('[data-action]');
      if (!action || !unlocked) return;
      var name = action.getAttribute('data-action');
      if (name === 'play' && timer !== null) { stop(); return; }
      stop();
      if (name === 'prev') index = Math.max(0, index - 1);
      if (name === 'next') index = Math.min(frames.length - 1, index + 1);
      if (name === 'reset') index = 0;
      if (name === 'play' && !media.matches && !document.hidden) {
        if (index === frames.length - 1) index = 0;
        q('[data-action="play"]').textContent = 'Pause';
        q('[data-step]').setAttribute('aria-live', 'off');
        timer = window.setTimeout(tick, Number(q('[data-speed]').value));
      }
      render();
    });
    function pause() { if (timer !== null) { stop(); render(); } }
    document.addEventListener('visibilitychange', function () { if (document.hidden) pause(); });
    document.addEventListener('mcq:lab-change', function (event) {
      if (event.detail?.lab !== (addition ? 'bits' : 'trace')) pause();
    });
    media.addEventListener('change', function () { stop(); render(); });
    rebuild();
    renderConceptCheck(q('[data-check]'), checks[kind].id, checks[kind]);
  }
  window.mountGuidedLabs = function (renderConceptCheck) {
    mount(document.getElementById('panel-bits'), 'addition', renderConceptCheck);
    mount(document.getElementById('panel-trace'), 'short', renderConceptCheck);
  };
})();
