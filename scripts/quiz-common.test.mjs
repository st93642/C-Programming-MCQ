import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const window = {
  localStorage: {
    getItem() { throw new Error('Storage unavailable'); },
    setItem() { throw new Error('Storage unavailable'); },
    removeItem() { throw new Error('Storage unavailable'); },
  },
};
vm.runInNewContext(fs.readFileSync(new URL('../assets/quiz-common.js', import.meta.url), 'utf8'), { window });
const quiz = window.mcqQuiz;
const order = (options, seed, index) => Array.from(quiz.getShuffledOrder(options, seed, index));

test('Quiz option order is reproducible and preserves pinned choices', () => {
  const options = ['one', 'two', 'three', 'All of the above'];
  const first = order(options, 123, 4);
  assert.deepEqual(first, order(options, 123, 4));
  assert.deepEqual([...first].sort(), [0, 1, 2, 3]);
  assert.equal(first.at(-1), 3);
});

test('Positional references retain their original order', () => {
  assert.deepEqual(order(['first', 'second', 'Both A and B'], 123, 0), [0, 1, 2]);
});

test('Answer evaluation handles multiple and accepted short answers', () => {
  assert.equal(quiz.evaluateAnswer([2, 0], { type: 'multiple', options: ['a', 'b', 'c'], correct: [0, 2] }), true);
  assert.equal(quiz.evaluateAnswer([0], { type: 'multiple', options: ['a', 'b', 'c'], correct: [0, 2] }), false);
  assert.equal(quiz.evaluateAnswer('  YES  ', { type: 'shortanswer', correct: 'yes' }), true);
});

test('Storage failures do not interrupt the quiz', () => {
  assert.doesNotThrow(() => quiz.safeStorageGet('test'));
  assert.doesNotThrow(() => quiz.safeStorageSet('test', {}));
  assert.doesNotThrow(() => quiz.safeStorageRemove('test'));
});
