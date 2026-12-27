import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import '../assets/cpp-algorithm-traces.js';

test('algorithm lesson has five exercises and a current compiler audit', () => {
  const html = fs.readFileSync(new URL('../cpp-questions.html', import.meta.url), 'utf8');
  assert.equal((html.match(/data-algorithm-exercise="(?:iterator|compare|search|remove|erase)"/g) || []).length, 5);
  const result = spawnSync(process.execPath, ['scripts/cpp-algorithms-audit.mjs', '--check'], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
});

test('sorting trace preserves values and finishes in ascending order', () => {
  const frames = globalThis.cppAlgorithmTraces.sort();
  for (const frame of frames) {
    assert.deepEqual(frame.values.slice().sort((a, b) => a - b), [1, 2, 3, 4]);
    assert.equal(frame.marks.length, frame.values.length);
  }
  assert.deepEqual(frames[0].values, [4, 1, 3, 2]);
  assert.deepEqual(frames.at(-1).values, [1, 2, 3, 4]);
});

test('lower bound selects the first duplicate and removal distinguishes logical and physical ends', () => {
  const search = globalThis.cppAlgorithmTraces.search().at(-1);
  assert.equal(search.marks.indexOf('result'), 1);
  assert.equal(search.values[1], 3);
  const removal = globalThis.cppAlgorithmTraces.remove();
  assert.deepEqual(removal.at(-2).values, [1, 3, '?', '?', '?']);
  assert.deepEqual(removal.at(-2).marks, ['result', 'result', 'unknown', 'unknown', 'unknown']);
  assert.deepEqual(removal.at(-1).values, [1, 3]);
});
