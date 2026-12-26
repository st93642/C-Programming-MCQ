/* ==========================================================================
   Lab B: Bitwise & Two's Complement Simulator
   Toggleable 8-bit buttons (aria-pressed), unsigned/signed/hex/binary,
   live &, |, ^, ~, <<, >>, and two's complement negation (invert + 1 with carry).
   ========================================================================== */
(function () {
  'use strict';

  var L = window.mcqLabs;
  if (!L) return;

  var PRESETS = [
    { id: 'or54', label: 'x = 5; y = 4; x |= y', a: 5, b: 4, op: 'or', shift: 1, note: 'Bit 2 (value 4) is already 1 in x (00000101), so x |= y leaves x unchanged at 5!' },
    { id: 'neg5', label: 'Negate 5 (-5)', a: 5, b: 1, op: 'neg', shift: 1, note: 'Invert 00000101 to 11111010, then add 1. Carry enters bit 0 only, giving 11111011 (-5 signed, 251 unsigned).' },
    { id: 'neg128', label: 'Negate -128 (edge case)', a: 128, b: 1, op: 'neg', shift: 1, note: 'In 8-bit two\'s complement, -128 is 10000000. Inverting gives 01111111; adding 1 ripples carry across all 7 low bits back to 10000000 (overflow wraps in uint8_t).' },
    { id: 'mask', label: 'Mask: 0xA5 & 0x0F', a: 0xA5, b: 0x0F, op: 'and', shift: 1, note: 'AND with 0x0F keeps only the low nibble (bits 3..0) and clears the high nibble (bits 7..4).' },
    { id: 'xor', label: 'Toggle: 0x55 ^ 0xFF', a: 0x55, b: 0xFF, op: 'xor', shift: 1, note: 'XOR with 0xFF flips every bit, producing 0xAA (identical to ~A in 8 bits).' },
    { id: 'shl', label: 'Shift: 0x0D << 2', a: 0x0D, b: 0, op: 'shl', shift: 2, note: 'Left-shifting by 2 multiplies by 4 (13 * 4 = 52) when no 1-bits fall off the left edge.' }
  ];

  var OPS = [
    { id: 'and', label: 'A & B (AND)' },
    { id: 'or', label: 'A | B (OR)' },
    { id: 'xor', label: 'A ^ B (XOR)' },
    { id: 'not', label: '~A (NOT)' },
    { id: 'shl', label: 'A << k' },
    { id: 'shr', label: 'A >> k' },
    { id: 'neg', label: '-A (2\'s comp)' }
  ];

  function toSigned8(u) {
    u = u & 0xFF;
    return u >= 128 ? u - 256 : u;
  }

  function toBin8(u) {
    var s = (u & 0xFF).toString(2);
    while (s.length < 8) s = '0' + s;
    return s;
  }

  function fmtBinGrouped(u) {
    var s = toBin8(u);
    return '0b' + s.slice(0, 4) + '_' + s.slice(4);
  }

  function toHex8(u) {
    var s = (u & 0xFF).toString(16).toUpperCase();
    return '0x' + (s.length < 2 ? '0' + s : s);
  }

  function computeNegateSteps(a) {
    var inv = (~a) & 0xFF;
    var carries = [0, 0, 0, 0, 0, 0, 0, 0]; // carry-in to bit i (0..7)
    var carryOut = 0;
    var res = 0;
    var c = 1; // +1 into LSB
    for (var bit = 0; bit < 8; bit++) {
      carries[bit] = c;
      var invBit = (inv >> bit) & 1;
      var sum = invBit + c;
      if (sum & 1) res |= (1 << bit);
      c = sum >= 2 ? 1 : 0;
    }
    carryOut = c;
    return { inv: inv, res: res, carries: carries, carryOut: carryOut };
  }

  function computeOp(a, b, op, k) {
    a &= 0xFF;
    b &= 0xFF;
    k = Math.max(0, Math.min(7, k | 0));
    var val = 0;
    var expr = '';
    var desc = '';
    var droppedMask = 0;
    var neg = null;

    if (op === 'and') {
      val = a & b;
      expr = 'A & B';
      desc = 'Each output bit is 1 only where both A and B have 1.';
    } else if (op === 'or') {
      val = a | b;
      expr = 'A | B';
      desc = 'Each output bit is 1 where either A or B (or both) has 1.';
    } else if (op === 'xor') {
      val = a ^ b;
      expr = 'A ^ B';
      desc = 'Each output bit is 1 where A and B differ.';
    } else if (op === 'not') {
      val = (~a) & 0xFF;
      expr = '~A (as uint8_t)';
      desc = 'Every bit of A is flipped (0 becomes 1, 1 becomes 0).';
    } else if (op === 'shl') {
      val = (a << k) & 0xFF;
      droppedMask = k > 0 ? ((a >> (8 - k)) & ((1 << k) - 1)) : 0;
      expr = 'A << ' + k + ' (as uint8_t)';
      desc = 'Shifts all bits left by ' + k + ' positions, filling low bits with 0.' +
        (droppedMask ? ' Notice that ' + droppedMask.toString(2) + ' shifted past bit 7 and was truncated in uint8_t.' : '');
    } else if (op === 'shr') {
      val = (a >>> k) & 0xFF;
      droppedMask = k > 0 ? (a & ((1 << k) - 1)) : 0;
      expr = 'A >> ' + k + ' (logical on uint8_t)';
      desc = 'Logical right shift on unsigned uint8_t shifts bits right by ' + k + ' and fills high bits with 0.' +
        ' On signed int8_t, right-shifting a negative value is implementation-defined in C++ before C++20 (usually arithmetic, sign-extending bit 7) and arithmetic from C++20 onward.';
    } else if (op === 'neg') {
      neg = computeNegateSteps(a);
      val = neg.res;
      expr = '-A (~A + 1 in 8-bit two\'s complement)';
      desc = 'Two\'s complement negation inverts every bit of A (' + fmtBinGrouped(neg.inv) + ') and adds 1 (carry-out of bit 7 is ' + neg.carryOut + ').';
    }

    return { val: val, expr: expr, desc: desc, droppedMask: droppedMask, neg: neg };
  }

  function renderReadouts(u) {
    return (
      '<span class="badge">uint8: ' + u + '</span>' +
      '<span class="badge">int8: ' + toSigned8(u) + '</span>' +
      '<span class="badge">hex: ' + toHex8(u) + '</span>' +
      '<span class="badge">' + fmtBinGrouped(u) + '</span>'
    );
  }

  function renderInteractiveRow(which, value) {
    var html = '<div class="bit-row-scroll" tabindex="0" role="region" aria-label="8-bit toggle buttons for operand ' + which + '"><div class="bit-grid">';
    for (var bit = 7; bit >= 0; bit--) {
      var isOn = ((value >> bit) & 1) === 1;
      var weight = 1 << bit;
      html +=
        '<div class="bit-col">' +
          '<span class="bit-meta">b' + bit + '</span>' +
          '<button type="button" class="bit-btn signal-transition" data-bit-op="' + which + '" data-bit-pos="' + bit + '" ' +
          'aria-pressed="' + (isOn ? 'true' : 'false') + '" ' +
          'aria-label="Operand ' + which + ' bit ' + bit + ' (weight ' + weight + '), currently ' + (isOn ? '1' : '0') + '">' +
          (isOn ? '1' : '0') +
          '</button>' +
          '<span class="bit-meta">' + weight + '</span>' +
        '</div>';
    }
    html += '</div></div>';
    return html;
  }

  function renderStaticRow(label, value, diffMask, opts) {
    opts = opts || {};
    var html = '<div class="bit-row-scroll" tabindex="0" role="region" aria-label="' + L.esc(label) + '"><div class="bit-grid">';
    for (var bit = 7; bit >= 0; bit--) {
      var isOn = ((value >> bit) & 1) === 1;
      var changed = ((diffMask >> bit) & 1) === 1;
      var cls = 'bit-cell-static signal-transition';
      if (isOn) cls += ' is-one';
      if (changed) cls += ' is-changed cell-changed';
      html +=
        '<div class="bit-col">' +
          (opts.showHeader ? '<span class="bit-meta">b' + bit + '</span>' : '') +
          '<div class="' + cls + '">' + (isOn ? '1' : '0') + '</div>' +
        '</div>';
    }
    html += '</div></div>';
    return html;
  }

  function renderCarryRow(carries) {
    var html = '<div class="bit-row-scroll" tabindex="0" role="region" aria-label="Carry-in bits for two\'s complement negation"><div class="bit-grid">';
    for (var bit = 7; bit >= 0; bit--) {
      var c = carries[bit];
      html +=
        '<div class="bit-col">' +
          '<div class="bit-cell-static ' + (c ? 'is-carry' : 'is-carry-empty') + '">' + (c ? '+1' : '.') + '</div>' +
        '</div>';
    }
    html += '</div></div>';
    return html;
  }

  function mount(root) {
    var state = {
      a: 5,
      b: 4,
      op: 'or',
      shift: 1,
      activePreset: 'or54',
      lastDiffMask: 0
    };

    function render() {
      var res = computeOp(state.a, state.b, state.op, state.shift);
      var diffFromA = (state.a ^ res.val) & 0xFF;

      var presetBtns = '';
      for (var i = 0; i < PRESETS.length; i++) {
        var pr = PRESETS[i];
        presetBtns +=
          '<button type="button" class="lab-chip" data-bits-preset="' + pr.id + '" aria-pressed="' + (state.activePreset === pr.id ? 'true' : 'false') + '">' +
          L.esc(pr.label) + '</button>';
      }

      var opBtns = '';
      for (var j = 0; j < OPS.length; j++) {
        var op = OPS[j];
        opBtns +=
          '<button type="button" class="lab-chip" data-bits-op="' + op.id + '" aria-pressed="' + (state.op === op.id ? 'true' : 'false') + '">' +
          L.esc(op.label) + '</button>';
      }

      var activePresetObj = null;
      for (var p = 0; p < PRESETS.length; p++) {
        if (PRESETS[p].id === state.activePreset) activePresetObj = PRESETS[p];
      }

      var shiftControl = '';
      if (state.op === 'shl' || state.op === 'shr') {
        var optsHtml = '';
        for (var k = 0; k <= 7; k++) {
          optsHtml += '<option value="' + k + '"' + (k === state.shift ? ' selected' : '') + '>' + k + '</option>';
        }
        shiftControl =
          '<div class="field" style="max-width:10rem;flex:0 1 auto">' +
            '<label for="bits-shift-select">Shift count (k)</label>' +
            '<select id="bits-shift-select" data-bits-shift>' + optsHtml + '</select>' +
          '</div>';
      }

      var negBreakdown = '';
      if (state.op === 'neg' && res.neg) {
        negBreakdown =
          '<div class="lab-subcard">' +
            '<h3 class="lab-subcard-title">Two\'s Complement Negation Breakdown (Invert, then Add 1)</h3>' +
            '<p class="bit-neg-label">1. Original A = ' + state.a + ' (signed ' + toSigned8(state.a) + ')</p>' +
            renderStaticRow('Original A', state.a, 0, { showHeader: true }) +
            '<p class="bit-neg-label">2. Invert (~A, flip all 8 bits) = ' + fmtBinGrouped(res.neg.inv) + ' (' + toHex8(res.neg.inv) + ')</p>' +
            renderStaticRow('Inverted A', res.neg.inv, 0xFF) +
            '<p class="bit-neg-label">3. Carry-in (+1 into bit 0, ripples left through 1-bits)</p>' +
            renderCarryRow(res.neg.carries) +
            '<p class="bit-neg-label">4. Result (~A + 1) = ' + fmtBinGrouped(res.neg.res) + ' (uint8: ' + res.neg.res + ', int8: ' + toSigned8(res.neg.res) + ', carry-out: ' + res.neg.carryOut + ')</p>' +
            renderStaticRow('Two\'s complement result', res.neg.res, (res.neg.inv ^ res.neg.res) & 0xFF) +
          '</div>';
      }

      // Live summary table of all operations
      var summaryRows = '';
      for (var s = 0; s < OPS.length; s++) {
        var o = OPS[s];
        var r = computeOp(state.a, state.b, o.id, state.shift);
        var cls = o.id === state.op ? ' class="is-active"' : '';
        summaryRows +=
          '<tr' + cls + '>' +
          '<td><code>' + L.esc(o.label.replace('k', String(state.shift))) + '</code></td>' +
          '<td><code>' + fmtBinGrouped(r.val) + '</code></td>' +
          '<td><code>' + toHex8(r.val) + '</code></td>' +
          '<td>' + r.val + '</td>' +
          '<td>' + toSigned8(r.val) + '</td>' +
          '</tr>';
      }

      var statusText = res.expr + ' = ' + res.val + ' (signed ' + toSigned8(res.val) + ', ' + toHex8(res.val) + ', ' + fmtBinGrouped(res.val) + '). ' + res.desc;

      root.innerHTML =
        '<div class="lab-panel-head">' +
          '<div>' +
            '<span class="kicker">Lab B</span>' +
            '<h2>Bitwise &amp; Two\'s Complement Simulator</h2>' +
          '</div>' +
          '<span class="badge badge-accent">8-bit uint8_t / int8_t view</span>' +
        '</div>' +
        '<p class="lab-guide"><strong>What to do:</strong> click any bit cell in operand <b>A</b> or <b>B</b> to toggle it between 0 and 1, or load a preset. Choose an operation to see live bit-level highlighting and signed/unsigned values. For <b>-A</b>, inspect the invert-then-add-1 carry chain.</p>' +
        '<div class="callout callout-note"><span class="callout-label">C / C++ Integer Promotion Note</span>In real C and C++, <code>uint8_t</code> and <code>char</code> operands are promoted to <code>int</code> (usually 32-bit) before evaluating <code>&amp;</code>, <code>|</code>, <code>^</code>, <code>~</code>, <code>&lt;&lt;</code>, <code>&gt;&gt;</code>, or unary <code>-</code>. This 8-bit register shows the value stored back into a <code>uint8_t</code> (truncated modulo 256) and its <code>int8_t</code> two\'s complement interpretation.</div>' +
        '<div class="lab-preset-row" role="group" aria-label="Bitwise presets">' + presetBtns + '</div>' +
        (activePresetObj ? '<div class="lab-status is-note"><strong>Preset note: </strong>' + L.esc(activePresetObj.note) + '</div>' : '') +
        '<div class="lab-subcard bit-operand-block">' +
          '<div class="bit-operand-head">' +
            '<span class="bit-operand-title">Operand A</span>' +
            '<div class="bit-readouts">' + renderReadouts(state.a) + '</div>' +
          '</div>' +
          renderInteractiveRow('A', state.a) +
        '</div>' +
        '<div class="lab-subcard bit-operand-block">' +
          '<div class="bit-operand-head">' +
            '<span class="bit-operand-title">Operand B</span>' +
            '<div class="bit-readouts">' + renderReadouts(state.b) + '</div>' +
          '</div>' +
          renderInteractiveRow('B', state.b) +
        '</div>' +
        '<div class="lab-controls">' +
          '<div class="bit-op-row" role="group" aria-label="Bitwise operations">' + opBtns + '</div>' +
          shiftControl +
        '</div>' +
        '<div class="lab-status is-ok" role="status" aria-live="polite"><strong>Result: </strong>' + L.esc(statusText) + '</div>' +
        '<div class="lab-subcard bit-operand-block">' +
          '<div class="bit-operand-head">' +
            '<span class="bit-operand-title">Result: ' + L.esc(res.expr) + '</span>' +
            '<div class="bit-readouts">' + renderReadouts(res.val) + '</div>' +
          '</div>' +
          renderStaticRow('Operation result bits', res.val, state.lastDiffMask || diffFromA, { showHeader: true }) +
          '<div class="lab-legend" style="margin-top:0.35rem">' +
            '<span class="lab-legend-item"><span class="legend-swatch legend-swatch-on"></span>Bit = 1</span>' +
            '<span class="lab-legend-item"><span class="legend-swatch legend-swatch-off"></span>Bit = 0</span>' +
            '<span class="lab-legend-item"><span class="legend-swatch legend-swatch-stack"></span>Highlighted = differs from A</span>' +
          '</div>' +
        '</div>' +
        negBreakdown +
        '<div class="table-wrap" tabindex="0" role="region" aria-label="Bitwise operations comparison table">' +
          '<table>' +
            '<thead><tr><th>Operation</th><th>Binary (uint8_t)</th><th>Hex</th><th>Unsigned</th><th>Signed (int8_t)</th></tr></thead>' +
            '<tbody>' + summaryRows + '</tbody>' +
          '</table>' +
        '</div>';
    }

    root.addEventListener('click', function (ev) {
      var target = ev.target;
      if (!target || !target.closest) return;

      var bitBtn = target.closest('[data-bit-op][data-bit-pos]');
      if (bitBtn) {
        var which = bitBtn.getAttribute('data-bit-op');
        var bit = parseInt(bitBtn.getAttribute('data-bit-pos'), 10);
        var prevVal = computeOp(state.a, state.b, state.op, state.shift).val;
        if (which === 'A') state.a ^= (1 << bit);
        else state.b ^= (1 << bit);
        state.activePreset = '';
        var nextVal = computeOp(state.a, state.b, state.op, state.shift).val;
        state.lastDiffMask = (prevVal ^ nextVal) & 0xFF;
        render();
        var refocused = root.querySelector('[data-bit-op="' + which + '"][data-bit-pos="' + bit + '"]');
        if (refocused) refocused.focus();
        return;
      }

      var opBtn = target.closest('[data-bits-op]');
      if (opBtn) {
        var prev = computeOp(state.a, state.b, state.op, state.shift).val;
        state.op = opBtn.getAttribute('data-bits-op');
        state.activePreset = '';
        state.lastDiffMask = (prev ^ computeOp(state.a, state.b, state.op, state.shift).val) & 0xFF;
        render();
        return;
      }

      var presetBtn = target.closest('[data-bits-preset]');
      if (presetBtn) {
        var pid = presetBtn.getAttribute('data-bits-preset');
        for (var i = 0; i < PRESETS.length; i++) {
          if (PRESETS[i].id === pid) {
            state.a = PRESETS[i].a;
            state.b = PRESETS[i].b;
            state.op = PRESETS[i].op;
            state.shift = PRESETS[i].shift;
            state.activePreset = pid;
            state.lastDiffMask = 0;
            render();
            break;
          }
        }
      }
    });

    root.addEventListener('change', function (ev) {
      var target = ev.target;
      if (target && target.matches && target.matches('[data-bits-shift]')) {
        state.shift = parseInt(target.value, 10) || 0;
        state.activePreset = '';
        state.lastDiffMask = 0;
        render();
      }
    });

    render();
  }

  L.register('bits', mount);
})();
