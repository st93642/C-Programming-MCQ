import test from 'node:test';
import assert from 'node:assert/strict';
import '../assets/guided-lab-models.js';

const { addition, shortCircuit } = globalThis.guidedLabModels;

test('every byte pair has correct bit sums and carry propagation', () => {
  for (let a = 0; a < 256; a++) for (let b = 0; b < 256; b++) {
    const frames = addition(a, b);
    assert.equal(frames.length, 10);
    let carry = 0;
    for (let bit = 0; bit < 8; bit++) {
      const frame = frames[bit + 1], sum = ((a >> bit) & 1) + ((b >> bit) & 1) + carry;
      assert.equal(frame.bit, bit);
      assert.equal(frame.carryIn, carry);
      carry = sum >= 2 ? 1 : 0;
      assert.equal(frame.carryOut, carry);
      assert.equal(frame.result, (a + b) & ((1 << (bit + 1)) - 1));
    }
    assert.equal(frames[9].result, (a + b) & 255);
    assert.equal(frames[9].carryOut, (a + b) >> 8);
  }
  for (const invalid of [-1, 256, 1.5, NaN, '1']) assert.throws(() => addition(invalid, 0), RangeError);
});

test('logical traces evaluate only the required right operand', () => {
  for (const x of [0, 1, 2, 5, 10]) for (const flag of [false, true]) for (const ready of [false, true]) {
    const and = shortCircuit('and', x, flag, ready);
    assert.equal(and[2].phase, x === 0 ? 'skip' : 'right');
    assert.equal(and[3].result, x !== 0 && Math.trunc(10 / x) > 1);
    const or = shortCircuit('or', x, flag, ready);
    assert.equal(or[2].phase, flag ? 'skip' : 'right');
    assert.equal(or[3].result, flag || ready);
  }
  assert.throws(() => shortCircuit('and', -1, false, false), RangeError);
});
