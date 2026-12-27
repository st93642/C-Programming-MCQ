import test from 'node:test';
import assert from 'node:assert/strict';
import { referenceMatches, validateKmpInput, parseKmpPrediction } from '../assets/dsa-kmp-exercise.mjs';
import { buildKmpMatchSteps, computeKmpLps } from '../assets/dsa-quiz-data.mjs';

function words(max) {
  const all = [''];
  for (let length = 1; length <= max; length++) {
    for (let bits = 0; bits < 2 ** length; bits++) {
      all.push(Array.from({ length }, (_, i) => (bits >> i) & 1 ? 'A' : 'B').join(''));
    }
  }
  return all;
}

test('worked examples include overlapping matches and no matches', () => {
  assert.deepEqual(referenceMatches('ABABABABA', 'ABABA'), [0, 2, 4]);
  assert.deepEqual(referenceMatches('AAAAAAAAB', 'AAAB'), [5]);
  assert.deepEqual(referenceMatches('ABCABC', 'ABD'), []);
  assert.deepEqual(referenceMatches('', 'A'), []);
  assert.deepEqual(referenceMatches('A', 'AA'), []);
  assert.throws(() => referenceMatches('A', ''), RangeError);
  assert.deepEqual(computeKmpLps('ABABA'), [0, 0, 1, 2, 3]);
});

test('exhaustive short strings agree with independent search and prefix definitions', () => {
  const patterns = words(4).slice(1);
  for (const pattern of patterns) {
    const expectedLps = Array.from({ length: pattern.length }, (_, i) => {
      const prefix = pattern.slice(0, i + 1);
      for (let length = prefix.length - 1; length > 0; length--) {
        if (prefix.startsWith(prefix.slice(-length))) return length;
      }
      return 0;
    });
    assert.deepEqual(computeKmpLps(pattern), expectedLps);
    for (const text of words(6)) {
      const expected = referenceMatches(text, pattern);
      const trace = buildKmpMatchSteps(text, pattern);
      assert.deepEqual(trace.matches, expected, text + ' / ' + pattern);
      assert.ok(trace.comparisons <= 2 * text.length);
      const scans = trace.steps.filter(step => !['init', 'done'].includes(step.status));
      for (let i = 1; i < scans.length; i++) assert.ok(scans[i].i >= scans[i - 1].i);
      assert.equal(trace.steps.at(-1).status, 'done');
    }
  }
});

test('input and prediction validation handles boundaries and malformed values', () => {
  assert.equal(validateKmpInput('', 'A'), '');
  assert.equal(validateKmpInput('a'.repeat(32), '1'.repeat(12)), '');
  for (const [text, pattern] of [['a'.repeat(33), 'A'], ['A', ''], ['A', 'B'.repeat(13)], ['A B', 'A'], ['A', 'é']]) {
    assert.ok(validateKmpInput(text, pattern));
  }
  assert.deepEqual(parseKmpPrediction(' 0, 2, 4 '), [0, 2, 4]);
  assert.deepEqual(parseKmpPrediction('None'), []);
  for (const input of ['', '-1', '1,', '2, 2', '4, 2', '32', '0 2', '1.5']) {
    assert.equal(parseKmpPrediction(input), null);
  }
});
