import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const context = { window: {} };
vm.runInNewContext(fs.readFileSync(new URL('../assets/cpp-quiz-data.js', import.meta.url), 'utf8'), context);
const bank = context.window.__CPP_QUIZ_DATA__;

test('Reviewed all-of-the-above items are valid multi-select questions', () => {
  const reviewed = bank.filter(q => q.legacyAllAbove);
  assert.equal(reviewed.length, 220);
  for (const q of reviewed) {
    assert.equal(q.type, 'multiple');
    assert.equal(q.correct.length, 3);
    assert.equal(new Set(q.correct).size, 3);
    assert.equal(new Set(q.options).size, 4);
    assert.ok(q.correct.every(i => Number.isInteger(i) && i >= 0 && i < q.options.length));
    assert.ok(q.options.every(o => !/^all of the above/i.test(o)));
    assert.ok(q.explanation.length > 0);
  }
});
