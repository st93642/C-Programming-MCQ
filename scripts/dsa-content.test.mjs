import test from 'node:test';
import assert from 'node:assert/strict';
import { DSA_QUIZ_BANK, DSA_TOPICS } from '../assets/dsa-quiz-data.mjs';

const question = id => {
  const found = DSA_QUIZ_BANK.find(q => q.id === id);
  assert.ok(found, `Missing question ${id}`);
  return found;
};
const answer = id => {
  const q = question(id);
  return q.options[q.correct];
};

test('DSA topic labels and question IDs are unique', () => {
  assert.equal(new Set(DSA_TOPICS.map(t => t.label)).size, DSA_TOPICS.length);
  assert.equal(new Set(DSA_QUIZ_BANK.map(q => q.id)).size, DSA_QUIZ_BANK.length);
});

test('Doubling loop iteration count handles powers of two', () => {
  for (let n = 1; n <= 256; n++) {
    let count = 0;
    for (let i = 1; i < n; i *= 2) count++;
    assert.equal(count, Math.ceil(Math.log2(n)));
  }
  assert.match(question('cmp-1').explanation, /ceil\(log2 n\)/);
});

test('KMP example prefix table matches the pattern', () => {
  const pattern = 'ABABACA';
  const lps = Array(pattern.length).fill(0);
  for (let i = 1, len = 0; i < pattern.length;) {
    if (pattern[i] === pattern[len]) lps[i++] = ++len;
    else if (len) len = lps[len - 1];
    else i++;
  }
  assert.deepEqual(JSON.parse(answer('str-2')), lps);
});

test('Coin change example distinguishes greedy and optimal solutions', () => {
  const coins = [1, 5, 6, 8];
  const dp = Array(12).fill(Infinity);
  dp[0] = 0;
  for (let n = 1; n <= 11; n++) {
    for (const coin of coins) if (coin <= n) dp[n] = Math.min(dp[n], dp[n - coin] + 1);
  }
  let rest = 11, greedy = 0;
  for (const coin of [...coins].reverse()) {
    while (rest >= coin) { rest -= coin; greedy++; }
  }
  assert.equal(greedy, 4);
  assert.equal(dp[11], 2);
  assert.match(answer('dp-3'), /4 coins.*2 coins/);
});

test('Submask enumeration has 3^n - 2^n nonempty iterations', () => {
  for (let n = 0; n <= 8; n++) {
    let count = 0;
    for (let mask = 0; mask < 2 ** n; mask++) {
      for (let sub = mask; sub; sub = (sub - 1) & mask) count++;
    }
    assert.equal(count, 3 ** n - 2 ** n);
  }
  assert.match(answer('bit-4'), /3\^n/);
});

test('Unsigned high-bit example uses an in-range shift', () => {
  assert.equal(answer('bit-5'), '`1U << 31`');
});
