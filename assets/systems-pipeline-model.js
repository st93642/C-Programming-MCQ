(function (root) {
  'use strict';
  var stages = ['IF', 'ID', 'EX', 'MEM', 'WB'];
  var presets = {
    alu: [
      { text: 'add x5, x1, x2', kind: 'alu', dst: 5, src: [1, 2] },
      { text: 'sub x6, x5, x3', kind: 'alu', dst: 6, src: [5, 3] },
      { text: 'add x7, x6, x4', kind: 'alu', dst: 7, src: [6, 4] }
    ],
    load: [
      { text: 'lw x5, 0(x1)', kind: 'load', dst: 5, src: [1] },
      { text: 'add x6, x5, x2', kind: 'alu', dst: 6, src: [5, 2] },
      { text: 'add x7, x6, x4', kind: 'alu', dst: 7, src: [6, 4] }
    ],
    separated: [
      { text: 'lw x5, 0(x1)', kind: 'load', dst: 5, src: [1] },
      { text: 'add x8, x2, x3', kind: 'alu', dst: 8, src: [2, 3] },
      { text: 'add x6, x5, x4', kind: 'alu', dst: 6, src: [5, 4] }
    ]
  };
  function schedule(instructions, forwarding) {
    var rows = [], writers = new Map(), stalls = 0;
    instructions.forEach(function (instruction, index) {
      var previous = rows[index - 1];
      var fetch = previous ? previous.id : 1;
      var id = previous ? previous.ex : 2;
      var ex = id + 1, dependencies = [];
      instruction.src.forEach(function (reg) {
        if (reg === 0 || !writers.has(reg)) return;
        var producer = writers.get(reg);
        var gap = forwarding ? (producer.kind === 'load' ? 2 : 1) : 3;
        ex = Math.max(ex, producer.ex + gap);
        if (!dependencies.some(function (d) { return d.reg === reg; }))
          dependencies.push({ reg: reg, producer: producer.index + 1 });
      });
      stalls += ex - (id + 1);
      var row = { index: index, text: instruction.text, kind: instruction.kind,
        fetch: fetch, id: id, ex: ex, wb: ex + 2, dependencies: dependencies };
      rows.push(row);
      if (instruction.dst !== 0 && instruction.dst != null)
        writers.set(instruction.dst, row);
    });
    var total = rows.length ? rows[rows.length - 1].wb : 0;
    var grid = rows.map(function (row) {
      var cells = [];
      for (var cycle = 1; cycle <= total; cycle++) {
        var stage = '';
        if (cycle >= row.fetch && cycle < row.id) stage = cycle === row.fetch ? 'IF' : 'IF*';
        else if (cycle >= row.id && cycle < row.ex) stage = cycle === row.id ? 'ID' : 'ID*';
        else if (cycle >= row.ex && cycle <= row.wb) stage = stages[cycle - row.ex + 2];
        cells.push(stage);
      }
      return cells;
    });
    return { rows: rows, grid: grid, total: total, stalls: stalls };
  }
  root.systemsPipeline = { presets: presets, stages: stages, schedule: schedule };
})(globalThis);
