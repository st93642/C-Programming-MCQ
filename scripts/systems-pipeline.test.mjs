import test from 'node:test';
import assert from 'node:assert/strict';
import '../assets/systems-pipeline-model.js';

const { schedule, presets } = globalThis.systemsPipeline;

test('pipeline schedules match the three worked scenarios', () => {
  const expected = {
    alu: [[7, 0], [11, 4]],
    load: [[8, 1], [11, 4]],
    separated: [[7, 0], [8, 1]]
  };
  for (const [name, instructions] of Object.entries(presets)) {
    for (const [index, forwarding] of [true, false].entries()) {
      const result = schedule(instructions, forwarding);
      assert.deepEqual([result.total, result.stalls], expected[name][index], name + ' ' + forwarding);
      assert.equal(result.total, instructions.length + 4 + result.stalls);
      for (let cycle = 0; cycle < result.total; cycle++) {
        const stages = result.grid.map(row => row[cycle].replace('*', '')).filter(Boolean);
        assert.equal(new Set(stages).size, stages.length, 'Two instructions occupy the same stage');
      }
    }
  }
});

test('load-use waits for MEM and register zero never creates a dependency', () => {
  const load = schedule(presets.load, true);
  assert.equal(load.rows[1].ex, load.rows[0].ex + 2);
  assert.equal(load.grid[1][3], 'ID*');
  const zero = schedule([
    { text: 'write x0', kind: 'alu', dst: 0, src: [1] },
    { text: 'read x0', kind: 'alu', dst: 2, src: [0] }
  ], false);
  assert.equal(zero.stalls, 0);
  assert.deepEqual(zero.rows[1].dependencies, []);
  assert.equal(schedule([], true).total, 0);
});

test('a later write supersedes an earlier producer', () => {
  const result = schedule([
    { text: 'load x5', kind: 'load', dst: 5, src: [1] },
    { text: 'write x5', kind: 'alu', dst: 5, src: [2] },
    { text: 'read x5', kind: 'alu', dst: 6, src: [5] }
  ], true);
  assert.deepEqual(result.rows[2].dependencies, [{ reg: 5, producer: 2 }]);
  assert.equal(result.stalls, 0);
});
