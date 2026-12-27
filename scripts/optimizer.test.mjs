import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  OPTIMIZER_EXAMPLES, sourceLines, lower, foldConstants, eliminateCommon,
  eliminateDead, optimizerStages, execute, formatInstruction
} from '../assets/labs3d/sim-optimizer.mjs';

const expected = {
  mixed: (x, y) => 2 * (x + 12),
  constants: x => x * 20,
  reuse: (x, y) => (x + y) ** 2,
  dead: (x, y) => x - y
};

test('the compiled C++ comparison report is current', () => {
  const check = spawnSync(process.execPath, ['scripts/optimizer-cpp-audit.mjs', '--check'], { encoding: 'utf8' });
  assert.equal(check.status, 0, check.stderr);
});

test('all passes preserve each example for every supported input pair', () => {
  for (const [name, example] of Object.entries(OPTIMIZER_EXAMPLES)) {
    const stages = optimizerStages(example);
    for (let x = -20; x <= 20; x++) for (let y = -20; y <= 20; y++) {
      for (const stage of stages) {
        assert.equal(execute(stage.ir, { x, y }).result, expected[name](x, y), name + ' · ' + stage.title);
      }
    }
  }
});

test('combined passes expose folding, reuse and dead instructions', () => {
  const stages = optimizerStages(OPTIMIZER_EXAMPLES.mixed);
  assert.deepEqual(stages.map(stage => stage.ir.instructions.length), [5, 5, 3, 2]);
  assert.deepEqual(stages[1].changes, ['t1 becomes 12']);
  assert.ok(stages[2].changes.includes('t3 reuses t2'));
  assert.deepEqual(stages[3].changes, ['t4 removed']);
  assert.equal(formatInstruction(stages[3].ir.instructions[0]), 't2 = x + 12');
  assert.equal(stages[3].ir.result, 't5');
});

test('folding propagates through chains and dead elimination handles a constant return', () => {
  const example = {
    bindings: [['a', { op: '+', left: 2, right: 3 }], ['b', { op: '*', left: 'a', right: 4 }]],
    result: 'b'
  };
  const initial = lower(example), snapshot = structuredClone(initial);
  const folded = foldConstants(initial), common = eliminateCommon(folded.ir), dead = eliminateDead(common.ir);
  assert.equal(folded.ir.result, 20);
  assert.deepEqual(dead.ir, { instructions: [], result: 20 });
  assert.equal(execute(dead.ir, { x: 0, y: 0 }).result, 20);
  assert.deepEqual(initial, snapshot);
  assert.deepEqual(sourceLines(example), [
    'int calculate(int x, int y) {', '  const int a = (2 + 3);',
    '  const int b = (a * 4);', '  return b;', '}'
  ]);
});

test('common expressions commute only for addition and multiplication', () => {
  const example = {
    bindings: [
      ['a', { op: '-', left: 'x', right: 'y' }],
      ['b', { op: '-', left: 'y', right: 'x' }],
      ['c', { op: '*', left: 'x', right: 'y' }],
      ['d', { op: '*', left: 'y', right: 'x' }]
    ],
    result: { op: '+', left: { op: '+', left: 'a', right: 'b' }, right: { op: '+', left: 'c', right: 'd' } }
  };
  const stages = optimizerStages(example);
  assert.ok(stages[2].changes.includes('t4 reuses t3'));
  assert.equal(execute(stages[3].ir, { x: 3, y: 2 }).result, 12);
  assert.equal(stages[3].ir.instructions.filter(ins => ins.op === '-').length, 2);
});

test('dead chains are removed and invalid names and inputs are rejected', () => {
  const stages = optimizerStages(OPTIMIZER_EXAMPLES.dead);
  assert.deepEqual(stages[3].changes, ['t1 removed', 't2 removed']);
  assert.equal(stages[3].ir.instructions.length, 1);
  assert.throws(() => lower({ bindings: [], result: 'missing' }), /Unknown name/);
  assert.throws(() => lower({ bindings: [['x', 1]], result: 'x' }), /Duplicate name/);
  for (const x of [-21, 21, 1.5, NaN, undefined]) {
    assert.throws(() => execute(stages[0].ir, { x, y: 0 }), RangeError);
  }
});
