/* ==========================================================================
   Lab C: Logic Gate & Combinational Circuit Lab
   7 gates (AND, OR, NOT, NAND, NOR, XOR, XNOR), Half-Adder, and NAND-only
   builds of NOT, AND, and OR. Active wires glow (with 0/1 text cues).
   Synchronized clickable truth table.
   ========================================================================== */
(function () {
  'use strict';

  var L = window.mcqLabs;
  if (!L) return;

  function evalGate(type, a, b) {
    switch (type) {
      case 'AND': return (a & b) ? 1 : 0;
      case 'OR': return (a | b) ? 1 : 0;
      case 'NOT': return a ? 0 : 1;
      case 'NAND': return (a & b) ? 0 : 1;
      case 'NOR': return (a | b) ? 0 : 1;
      case 'XOR': return (a ^ b) ? 1 : 0;
      case 'XNOR': return (a ^ b) ? 0 : 1;
      default: return 0;
    }
  }

  var CIRCUITS = [
    { id: 'AND', label: 'AND', group: 'Basic Gates', inputsAll: ['A', 'B'], outputs: ['Y'], expr: 'Y = A && B', desc: 'Output is 1 only when both A and B are 1.', fn: function (a, b) { return { Y: evalGate('AND', a, b) }; } },
    { id: 'OR', label: 'OR', group: 'Basic Gates', inputsAll: ['A', 'B'], outputs: ['Y'], expr: 'Y = A || B', desc: 'Output is 1 when at least one input is 1.', fn: function (a, b) { return { Y: evalGate('OR', a, b) }; } },
    { id: 'NOT', label: 'NOT', group: 'Basic Gates', inputsAll: ['A'], outputs: ['Y'], expr: 'Y = !A', desc: 'Inverter: flips 0 to 1 and 1 to 0.', fn: function (a) { return { Y: evalGate('NOT', a, 0) }; } },
    { id: 'NAND', label: 'NAND', group: 'Basic Gates', inputsAll: ['A', 'B'], outputs: ['Y'], expr: 'Y = !(A && B)', desc: 'Universal gate: 0 only when both inputs are 1. Any Boolean circuit can be built from NAND alone.', fn: function (a, b) { return { Y: evalGate('NAND', a, b) }; } },
    { id: 'NOR', label: 'NOR', group: 'Basic Gates', inputsAll: ['A', 'B'], outputs: ['Y'], expr: 'Y = !(A || B)', desc: 'Universal gate: 1 only when both inputs are 0.', fn: function (a, b) { return { Y: evalGate('NOR', a, b) }; } },
    { id: 'XOR', label: 'XOR', group: 'Basic Gates', inputsAll: ['A', 'B'], outputs: ['Y'], expr: 'Y = A ^ B', desc: 'Exclusive OR: 1 when inputs differ.', fn: function (a, b) { return { Y: evalGate('XOR', a, b) }; } },
    { id: 'XNOR', label: 'XNOR', group: 'Basic Gates', inputsAll: ['A', 'B'], outputs: ['Y'], expr: 'Y = (A == B)', desc: 'Equivalence gate: 1 when inputs match.', fn: function (a, b) { return { Y: evalGate('XNOR', a, b) }; } },
    { id: 'HALF_ADDER', label: 'Half-Adder', group: 'Combinational', inputsAll: ['A', 'B'], outputs: ['S', 'C'], expr: 'S = A ^ B,  C = A && B', desc: 'Adds two 1-bit inputs: Sum (S) is XOR, Carry-out (C) is AND.', fn: function (a, b) { return { S: a ^ b, C: a & b }; } },
    { id: 'NAND_NOT', label: 'NAND -> NOT', group: 'NAND-Only Builds', inputsAll: ['A'], outputs: ['Y'], expr: 'Y = NAND(A, A) = !A', desc: 'Tie both inputs of a NAND gate together to get a NOT inverter.', fn: function (a) { return { Y: evalGate('NAND', a, a) }; } },
    { id: 'NAND_AND', label: 'NAND -> AND', group: 'NAND-Only Builds', inputsAll: ['A', 'B'], outputs: ['Y'], expr: 'Y = NAND(NAND(A, B), NAND(A, B)) = A && B', desc: 'Invert the output of a NAND gate using a second NAND wired as NOT.', fn: function (a, b) { var t = evalGate('NAND', a, b); return { t: t, Y: evalGate('NAND', t, t) }; } },
    { id: 'NAND_OR', label: 'NAND -> OR', group: 'NAND-Only Builds', inputsAll: ['A', 'B'], outputs: ['Y'], expr: 'Y = NAND(NAND(A, A), NAND(B, B)) = A || B', desc: 'By De Morgan\'s law, !( !A && !B ) = A || B: invert both inputs first, then feed them into a third NAND.', fn: function (a, b) { var na = evalGate('NAND', a, a); var nb = evalGate('NAND', b, b); return { na: na, nb: nb, Y: evalGate('NAND', na, nb) }; } }
  ];

  function getCircuit(id) {
    for (var i = 0; i < CIRCUITS.length; i++) {
      if (CIRCUITS[i].id === id) return CIRCUITS[i];
    }
    return CIRCUITS[0];
  }

  function svgWire(d, val, pal) {
    return (
      '<path class="wire-transition' + (val ? ' wire-active' : '') + '" d="' + d + '" fill="none" ' +
      'stroke="' + (val ? pal.wireOn : pal.wireOff) + '" ' +
      'stroke-width="' + (val ? '3.4' : '2.2') + '" ' +
      'stroke-linecap="round" stroke-linejoin="round"></path>'
    );
  }

  function svgGate(type, x, y, active, pal, label) {
    var fill = active ? pal.gateFillOn : pal.gateFill;
    var stroke = active ? pal.gateStrokeOn : pal.gateStroke;
    var sw = active ? 2.6 : 2;
    var textInk = active ? pal.gateTextOn : pal.ink;
    var body = '';

    if (type === 'NOT') {
      body =
        '<polygon points="-20,-16 14,0 -20,16" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + sw + '"></polygon>' +
        '<circle cx="19" cy="0" r="5" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + sw + '"></circle>' +
        '<text x="-7" y="4" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10.5" font-weight="700" fill="' + textInk + '">' + L.esc(label || 'NOT') + '</text>';
    } else if (type === 'AND' || type === 'NAND') {
      body =
        '<path d="M -28 -22 L 2 -22 A 22 22 0 0 1 2 22 L -28 22 Z" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + sw + '"></path>' +
        (type === 'NAND' ? '<circle cx="29" cy="0" r="5" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + sw + '"></circle>' : '') +
        '<text x="-4" y="4" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="11.5" font-weight="700" fill="' + textInk + '">' + L.esc(label || type) + '</text>';
    } else {
      body =
        ((type === 'XOR' || type === 'XNOR') ? '<path d="M -33 -22 Q -22 0 -33 22" fill="none" stroke="' + stroke + '" stroke-width="' + sw + '" stroke-linecap="round"></path>' : '') +
        '<path d="M -26 -22 Q -14 0 -26 22 L -4 22 Q 17 22 29 0 Q 17 -22 -4 -22 Z" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + sw + '"></path>' +
        ((type === 'NOR' || type === 'XNOR') ? '<circle cx="34" cy="0" r="5" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + sw + '"></circle>' : '') +
        '<text x="-2" y="4" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="11" font-weight="700" fill="' + textInk + '">' + L.esc(label || type) + '</text>';
    }
    return '<g transform="translate(' + x + ',' + y + ')">' + body + '</g>';
  }

  function svgPin(x, y, name, val, pal) {
    return (
      '<g class="svg-pin-btn" transform="translate(' + x + ',' + y + ')" ' +
      'data-gate-pin="' + L.esc(name) + '">' +
        '<rect x="-32" y="-17" width="64" height="34" rx="8" fill="' + (val ? pal.pinOnBg : pal.pinOffBg) + '" stroke="' + (val ? pal.pinOnStroke : pal.pinOffStroke) + '" stroke-width="2"></rect>' +
        '<text x="0" y="5" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="13.5" font-weight="700" fill="' + (val ? pal.badgeOnInk : pal.ink) + '">' + L.esc(name) + ' = ' + val + '</text>' +
      '</g>'
    );
  }

  function svgLamp(x, y, name, val, pal) {
    var txt = name + ' = ' + val;
    var w = Math.max(70, txt.length * 8.5 + 18);
    return (
      '<g transform="translate(' + x + ',' + y + ')"' + (val ? ' class="wire-active"' : '') + '>' +
        '<rect x="' + (-w / 2) + '" y="-18" width="' + w + '" height="36" rx="9" fill="' + (val ? pal.badgeOnBg : pal.badgeOffBg) + '" stroke="' + (val ? pal.badgeOnStroke : pal.badgeOffStroke) + '" stroke-width="2.4"></rect>' +
        '<text x="0" y="5" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="13.5" font-weight="700" fill="' + (val ? pal.badgeOnInk : pal.badgeOffInk) + '">' + L.esc(txt) + '</text>' +
      '</g>'
    );
  }

  function svgSignalPill(x, y, text, val, pal) {
    var w = Math.max(24, text.length * 7.2 + 12);
    return (
      '<g transform="translate(' + x + ',' + y + ')">' +
        '<rect x="' + (-w / 2) + '" y="-10" width="' + w + '" height="20" rx="5" fill="' + (val ? pal.badgeOnBg : pal.badgeOffBg) + '" stroke="' + (val ? pal.badgeOnStroke : pal.badgeOffStroke) + '" stroke-width="1.3"></rect>' +
        '<text x="0" y="4" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="11.5" font-weight="700" fill="' + (val ? pal.badgeOnInk : pal.badgeOffInk) + '">' + L.esc(text) + '</text>' +
      '</g>'
    );
  }

  function buildCircuitSvg(circuit, a, b) {
    var pal = L.svgPalette();
    var out = circuit.fn(a, b);
    var W = 600;
    var H = 200;
    var inner = '';

    if (circuit.id === 'NOT') {
      inner += svgWire('M 118 100 L 256 100', a, pal);
      inner += svgWire('M 300 100 L 456 100', out.Y, pal);
      inner += svgGate('NOT', 276, 100, out.Y, pal);
      inner += svgSignalPill(188, 78, String(a), a, pal);
      inner += svgSignalPill(378, 78, String(out.Y), out.Y, pal);
      inner += svgPin(86, 100, 'A', a, pal);
      inner += svgLamp(494, 100, 'Y', out.Y, pal);
    } else if (circuit.id === 'HALF_ADDER') {
      H = 220;
      inner += svgWire('M 118 68 L 258 68', a, pal);
      inner += svgWire('M 162 68 L 162 146 L 258 146', a, pal);
      inner += '<circle cx="162" cy="68" r="4" fill="' + (a ? pal.wireOn : pal.wireOff) + '"></circle>';
      inner += svgWire('M 118 172 L 194 172 L 194 94 L 258 94', b, pal);
      inner += svgWire('M 194 172 L 258 172', b, pal);
      inner += '<circle cx="194" cy="172" r="4" fill="' + (b ? pal.wireOn : pal.wireOff) + '"></circle>';
      inner += svgWire('M 315 81 L 452 81', out.S, pal);
      inner += svgWire('M 310 159 L 452 159', out.C, pal);
      inner += svgGate('XOR', 286, 81, out.S, pal, 'XOR');
      inner += svgGate('AND', 286, 159, out.C, pal, 'AND');
      inner += svgSignalPill(382, 60, 'A^B=' + out.S, out.S, pal);
      inner += svgSignalPill(382, 138, 'A&B=' + out.C, out.C, pal);
      inner += svgPin(86, 68, 'A', a, pal);
      inner += svgPin(86, 172, 'B', b, pal);
      inner += svgLamp(494, 81, 'Sum', out.S, pal);
      inner += svgLamp(494, 159, 'Carry', out.C, pal);
    } else if (circuit.id === 'NAND_NOT') {
      inner += svgWire('M 118 100 L 185 100 L 185 88 L 250 88', a, pal);
      inner += svgWire('M 185 100 L 185 112 L 250 112', a, pal);
      inner += '<circle cx="185" cy="100" r="4" fill="' + (a ? pal.wireOn : pal.wireOff) + '"></circle>';
      inner += svgWire('M 312 100 L 454 100', out.Y, pal);
      inner += svgGate('NAND', 278, 100, out.Y, pal, 'NAND');
      inner += svgSignalPill(218, 66, 'A=' + a, a, pal);
      inner += svgSignalPill(384, 78, '!A=' + out.Y, out.Y, pal);
      inner += svgPin(86, 100, 'A', a, pal);
      inner += svgLamp(492, 100, 'Y', out.Y, pal);
    } else if (circuit.id === 'NAND_AND') {
      W = 640;
      inner += svgWire('M 112 72 L 194 72', a, pal);
      inner += svgWire('M 112 128 L 194 128', b, pal);
      inner += svgWire('M 256 100 L 320 100 L 320 88 L 366 88', out.t, pal);
      inner += svgWire('M 320 100 L 320 112 L 366 112', out.t, pal);
      inner += '<circle cx="320" cy="100" r="4" fill="' + (out.t ? pal.wireOn : pal.wireOff) + '"></circle>';
      inner += svgWire('M 428 100 L 502 100', out.Y, pal);
      inner += svgGate('NAND', 222, 100, out.t, pal, 'NAND');
      inner += svgGate('NAND', 394, 100, out.Y, pal, 'NAND');
      inner += svgSignalPill(288, 70, 't=' + out.t, out.t, pal);
      inner += svgSignalPill(465, 78, 'Y=' + out.Y, out.Y, pal);
      inner += svgPin(80, 72, 'A', a, pal);
      inner += svgPin(80, 128, 'B', b, pal);
      inner += svgLamp(540, 100, 'Y', out.Y, pal);
    } else if (circuit.id === 'NAND_OR') {
      W = 650;
      H = 220;
      inner += svgWire('M 112 64 L 160 64 L 160 52 L 204 52', a, pal);
      inner += svgWire('M 160 64 L 160 76 L 204 76', a, pal);
      inner += '<circle cx="160" cy="64" r="4" fill="' + (a ? pal.wireOn : pal.wireOff) + '"></circle>';
      inner += svgWire('M 112 156 L 160 156 L 160 144 L 204 144', b, pal);
      inner += svgWire('M 160 156 L 160 168 L 204 168', b, pal);
      inner += '<circle cx="160" cy="156" r="4" fill="' + (b ? pal.wireOn : pal.wireOff) + '"></circle>';
      inner += svgWire('M 266 64 L 336 64 L 336 98 L 386 98', out.na, pal);
      inner += svgWire('M 266 156 L 336 156 L 336 122 L 386 122', out.nb, pal);
      inner += svgWire('M 448 110 L 516 110', out.Y, pal);
      inner += svgGate('NAND', 232, 64, out.na, pal, 'NAND');
      inner += svgGate('NAND', 232, 156, out.nb, pal, 'NAND');
      inner += svgGate('NAND', 414, 110, out.Y, pal, 'NAND');
      inner += svgSignalPill(302, 44, '!A=' + out.na, out.na, pal);
      inner += svgSignalPill(302, 178, '!B=' + out.nb, out.nb, pal);
      inner += svgSignalPill(482, 88, 'Y=' + out.Y, out.Y, pal);
      inner += svgPin(80, 64, 'A', a, pal);
      inner += svgPin(80, 156, 'B', b, pal);
      inner += svgLamp(554, 110, 'Y', out.Y, pal);
    } else {
      // Standard 2-input gate
      var inX = (circuit.id === 'XOR' || circuit.id === 'XNOR') ? 248 : 254;
      var outStart = (circuit.id === 'NAND' || circuit.id === 'NOR' || circuit.id === 'XNOR') ? 314 : 306;
      inner += svgWire('M 118 82 L ' + inX + ' 82', a, pal);
      inner += svgWire('M 118 118 L ' + inX + ' 118', b, pal);
      inner += svgWire('M ' + outStart + ' 100 L 456 100', out.Y, pal);
      inner += svgGate(circuit.id, 280, 100, out.Y, pal);
      inner += svgSignalPill(186, 60, 'A=' + a, a, pal);
      inner += svgSignalPill(186, 140, 'B=' + b, b, pal);
      inner += svgSignalPill(384, 78, 'Y=' + out.Y, out.Y, pal);
      inner += svgPin(86, 82, 'A', a, pal);
      inner += svgPin(86, 118, 'B', b, pal);
      inner += svgLamp(494, 100, 'Y', out.Y, pal);
    }

    var usesB = circuit.inputsAll.length > 1;
    var inLabel = usesB ? 'inputs A = ' + a + ', B = ' + b : 'input A = ' + a;
    var outParts = [];
    for (var ok = 0; ok < circuit.outputs.length; ok++) {
      var okey = circuit.outputs[ok];
      outParts.push(okey + ' = ' + out[okey]);
    }
    var outLabel = (circuit.outputs.length > 1 ? 'outputs ' : 'output ') + outParts.join(', ');

    return (
      '<svg class="lab-canvas lab-svg-gate" viewBox="36 0 ' + (W - 80) + ' ' + H + '" role="img" ' +
      'aria-label="Logic circuit diagram for ' + L.esc(circuit.label) + ', ' + L.esc(inLabel) + ', ' + L.esc(outLabel) + '">' +
        L.svgGridDefs('gate-grid-' + circuit.id, pal) +
        '<rect width="' + W + '" height="' + H + '" rx="10" fill="' + pal.canvasBg + '"></rect>' +
        '<rect width="' + W + '" height="' + H + '" rx="10" fill="url(#gate-grid-' + circuit.id + ')"></rect>' +
        inner +
      '</svg>'
    );
  }

  function buildCircuitCompact(circuit, a, b) {
    var out = circuit.fn(a, b);
    var stages = [];
    stages.push('<div class="gate-compact-inputs"><button type="button" class="lab-chip" data-gate-pin="A" aria-label="Toggle input A, currently ' + a + '">A = ' + a + '</button>' +
      (circuit.inputsAll.length > 1 ? '<button type="button" class="lab-chip" data-gate-pin="B" aria-label="Toggle input B, currently ' + b + '">B = ' + b + '</button>' : '') + '</div>');
    function box(text, active) {
      return '<div class="gate-compact-node' + (active ? ' is-on' : '') + '">' + L.esc(text) + '</div>';
    }
    if (circuit.id === 'HALF_ADDER') {
      stages.push('<div class="gate-compact-pair"><div>' + box('XOR = ' + out.S, out.S) + '<div class="gate-compact-arrow" aria-hidden="true">&#8595;</div>' + box('Sum = ' + out.S, out.S) + '</div><div>' +
        box('AND = ' + out.C, out.C) + '<div class="gate-compact-arrow" aria-hidden="true">&#8595;</div>' + box('Carry = ' + out.C, out.C) + '</div></div>');
    } else {
      if (circuit.id === 'NAND_AND') {
        stages.push(box('NAND(A, B) = ' + out.t, out.t));
        stages.push(box('NAND(' + out.t + ', ' + out.t + ')', out.Y));
      } else if (circuit.id === 'NAND_OR') {
        stages.push('<div class="gate-compact-pair">' + box('!A = ' + out.na, out.na) + box('!B = ' + out.nb, out.nb) + '</div>');
        stages.push(box('NAND(!A, !B)', out.Y));
      } else if (circuit.id === 'NAND_NOT') {
        stages.push(box('NAND(A, A)', out.Y));
      } else {
        stages.push(box(circuit.id, out.Y));
      }
      stages.push(box('Y = ' + out.Y, out.Y));
    }
    return '<div class="gate-compact" role="group" aria-label="Logic circuit diagram for ' + L.esc(circuit.label) + '">' +
      stages.join('<div class="gate-compact-arrow" aria-hidden="true">&#8595;</div>') + '</div>';
  }

  function mount(root) {
    var state = {
      circuitId: 'HALF_ADDER',
      a: 1,
      b: 0
    };

    function render() {
      var circuit = getCircuit(state.circuitId);
      var usesB = circuit.inputsAll.length > 1;
      var out = circuit.fn(state.a, state.b);

      var groups = ['Basic Gates', 'Combinational', 'NAND-Only Builds'];
      var pickerHtml = '';
      for (var g = 0; g < groups.length; g++) {
        var grp = groups[g];
        pickerHtml += '<div class="lab-preset-row" role="group" aria-label="' + grp + '">';
        pickerHtml += '<span class="badge">' + grp + '</span>';
        for (var i = 0; i < CIRCUITS.length; i++) {
          var c = CIRCUITS[i];
          if (c.group !== grp) continue;
          pickerHtml +=
            '<button type="button" class="lab-chip" data-gate-select="' + c.id + '" aria-pressed="' + (c.id === state.circuitId ? 'true' : 'false') + '">' +
            L.esc(c.label) + '</button>';
        }
        pickerHtml += '</div>';
      }

      // Truth table
      var rowsHtml = '';
      var combos = usesB ? [[0, 0], [0, 1], [1, 0], [1, 1]] : [[0, 0], [1, 0]];
      for (var r = 0; r < combos.length; r++) {
        var ra = combos[r][0];
        var rb = combos[r][1];
        var rout = circuit.fn(ra, rb);
        var isActive = ra === state.a && (!usesB || rb === state.b);
        rowsHtml +=
          '<tr class="' + (isActive ? 'is-active' : '') + '" data-gate-row-a="' + ra + '" data-gate-row-b="' + rb + '"' + (isActive ? ' aria-current="true"' : '') + '>' +
          '<td><code>' + ra + '</code></td>' +
          (usesB ? '<td><code>' + rb + '</code></td>' : '');
        for (var o = 0; o < circuit.outputs.length; o++) {
          var ok = circuit.outputs[o];
          var ov = rout[ok];
          rowsHtml += '<td class="' + (ov ? 'cell-hi' : 'cell-lo') + '"><code>' + ov + '</code></td>';
        }
        rowsHtml += '<td>' + (isActive ? '<span class="badge badge-success">Active</span>' : '<button type="button" class="trace-jump-btn" data-gate-row-a="' + ra + '" data-gate-row-b="' + rb + '" aria-label="Set inputs A=' + ra + (usesB ? ', B=' + rb : '') + '">Set</button>') + '</td></tr>';
      }

      var outSummary = [];
      for (var k = 0; k < circuit.outputs.length; k++) {
        var key = circuit.outputs[k];
        outSummary.push(key + ' = ' + out[key]);
      }

      root.innerHTML =
        '<div class="lab-panel-head">' +
          '<div>' +
            '<span class="kicker">Lab C</span>' +
            '<h2>Logic Gates &amp; Combinational Circuits</h2>' +
          '</div>' +
          '<span class="badge badge-accent">' + L.esc(circuit.expr) + '</span>' +
        '</div>' +
        '<p class="lab-guide"><strong>What to do:</strong> select a gate, the <b>Half-Adder</b>, or a <b>NAND-only build</b>. Toggle inputs using the buttons below or click directly on the SVG input pins. Every wire displays its explicit <code>0</code> or <code>1</code> pill alongside color glow, and clicking any truth table row updates the circuit.</p>' +
        pickerHtml +
        '<div class="lab-step-bar" role="group" aria-label="Circuit input toggles">' +
          '<button type="button" class="gate-input-btn" data-gate-toggle="A" aria-pressed="' + (state.a ? 'true' : 'false') + '">Input A = ' + state.a + '</button>' +
          (usesB ? '<button type="button" class="gate-input-btn" data-gate-toggle="B" aria-pressed="' + (state.b ? 'true' : 'false') + '">Input B = ' + state.b + '</button>' : '') +
        '</div>' +
        '<div class="lab-status is-ok" role="status" aria-live="polite"><strong>' + L.esc(circuit.label) + ': </strong>Inputs A=' + state.a + (usesB ? ', B=' + state.b : '') + ' produce <strong>' + L.esc(outSummary.join(', ')) + '</strong>. ' + L.esc(circuit.desc) + '</div>' +
        '<div class="lab-split">' +
          '<div class="lab-subcard">' +
            '<h3 class="lab-subcard-title">Live Schematic</h3>' +
            '<div class="lab-scroll gate-diagram" tabindex="0" role="region" aria-label="Logic gate schematic">' +
              buildCircuitSvg(circuit, state.a, state.b) + buildCircuitCompact(circuit, state.a, state.b) +
            '</div>' +
            '<div class="lab-legend" style="margin-top:0.65rem">' +
              '<span class="lab-legend-item"><span class="legend-swatch legend-swatch-on"></span>High (1) with glow</span>' +
              '<span class="lab-legend-item"><span class="legend-swatch legend-swatch-off"></span>Low (0)</span>' +
            '</div>' +
          '</div>' +
          '<div class="lab-subcard">' +
            '<h3 class="lab-subcard-title">Synchronized Truth Table</h3>' +
            '<div class="table-wrap" tabindex="0" role="region" aria-label="Synchronized truth table">' +
              '<table class="truth-table">' +
                '<thead><tr><th>A</th>' + (usesB ? '<th>B</th>' : '') +
                circuit.outputs.map(function (on) { return '<th>' + L.esc(on) + '</th>'; }).join('') +
                '<th>State</th></tr></thead>' +
                '<tbody>' + rowsHtml + '</tbody>' +
              '</table>' +
            '</div>' +
          '</div>' +
        '</div>';
    }

    function togglePin(pin) {
      if (pin === 'A') state.a = state.a ? 0 : 1;
      else if (pin === 'B') state.b = state.b ? 0 : 1;
      render();
    }

    root.addEventListener('click', function (ev) {
      var target = ev.target;
      if (!target || !target.closest) return;

      var sel = target.closest('[data-gate-select]');
      if (sel) {
        state.circuitId = sel.getAttribute('data-gate-select');
        render();
        return;
      }

      var tog = target.closest('[data-gate-toggle]');
      if (tog) {
        var pin = tog.getAttribute('data-gate-toggle');
        togglePin(pin);
        var nextBtn = root.querySelector('[data-gate-toggle="' + pin + '"]');
        if (nextBtn) nextBtn.focus();
        return;
      }

      var svgPinEl = target.closest('[data-gate-pin]');
      if (svgPinEl) {
        var sp = svgPinEl.getAttribute('data-gate-pin');
        togglePin(sp);
        var refoc = root.querySelector('[data-gate-toggle="' + sp + '"]');
        if (refoc) refoc.focus();
        return;
      }

      var row = target.closest('[data-gate-row-a]');
      if (row) {
        state.a = parseInt(row.getAttribute('data-gate-row-a'), 10) ? 1 : 0;
        state.b = parseInt(row.getAttribute('data-gate-row-b'), 10) ? 1 : 0;
        render();
      }
    });

    document.addEventListener('mcq:labs-theme', function () {
      render();
    });

    render();
  }

  L.register('gates', mount);
})();
