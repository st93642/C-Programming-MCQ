import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const context = { window: {} };
vm.runInNewContext(fs.readFileSync(new URL('../assets/quiz-progress.js', import.meta.url), 'utf8'), context);
const progress = context.window.quizProgress;
const plain = value => JSON.parse(JSON.stringify(value));
const questions = [
  { id: 'cpp-0001', options: ['A', 'B'] },
  { id: 'cpp-0002', options: ['C', 'D'] }
];

test('both question banks have unique permanent IDs', () => {
  const cpp = { window: {} };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/cpp-quiz-data.js', import.meta.url), 'utf8'), cpp);
  const sys = {};
  vm.runInNewContext(fs.readFileSync(new URL('../assets/css-quiz-data.js', import.meta.url), 'utf8') +
    ';globalThis.bank = quizData;', sys);
  for (const [bank, prefix] of [[cpp.window.__CPP_QUIZ_DATA__, 'cpp'], [sys.bank, 'sys']]) {
    const ids = Array.from(bank, q => q.id);
    assert.ok(ids.every(id => typeof id === 'string' && id.length > 0));
    assert.equal(new Set(ids).size, ids.length);
    assert.ok(ids.includes(prefix + '-0001'));
  }
});

test('C++ progress follows IDs and option text across reorder and insertion', () => {
  const saved = progress.encode({ currentQuestion: 1, userAnswers: { 0: 1, 1: 0 },
    checked: { 0: true }, seed: 12 }, questions, 'cpp');
  const reordered = [{ id: 'cpp-new', options: ['X'] }, questions[1],
    { ...questions[0], options: ['B', 'A'] }];
  const loaded = plain(progress.decode(saved, reordered, 'cpp'));
  assert.equal(loaded.currentQuestion, 1);
  assert.deepEqual(loaded.userAnswers, { 1: 0, 2: 0 });
  assert.equal(loaded.checked[2], true);
  assert.equal(progress.shuffleIndex('cpp-0001'), 0);
});

test('legacy positions use the original IDs after a reorder', () => {
  const loaded = plain(progress.decode({ version: 1, currentQuestion: 0,
    userAnswers: { 0: 1 }, checked: { 0: true } }, [...questions].reverse(), 'cpp'));
  assert.equal(loaded.currentQuestion, 1);
  assert.equal(loaded.userAnswers[1], 1);
  assert.equal(loaded.checked[1], true);
});

test('systems progress preserves option display order and handles removed questions', () => {
  const bank = [{ id: 'sys-0001', options: ['A', 'B'] }, { id: 'sys-0002', options: ['C', 'D'] }];
  const saved = progress.encode({ currentQuestion: 0, userAnswers: [1, 0],
    checkedMap: { 0: true }, optionOrders: [[1, 0], [0, 1]], submitted: true }, bank, 'css');
  const loaded = plain(progress.decode(saved, [{ ...bank[0], options: ['B', 'A'] }], 'css'));
  assert.deepEqual(loaded.userAnswers, [0]);
  assert.deepEqual(loaded.optionOrders, [[0, 1]]);
  assert.equal(loaded.checkedMap[0], true);
  assert.equal(loaded.submitted, false);
});

test('changed or ambiguous options and revisions do not preserve checked answers', () => {
  const saved = progress.encode({ currentQuestion: 0, userAnswers: { 0: 1 },
    checked: { 0: true }, submitted: true }, questions, 'cpp');
  const changed = [{ ...questions[0], options: ['A', 'B', 'B'] }, questions[1]];
  const loaded = plain(progress.decode(saved, changed, 'cpp'));
  assert.deepEqual(loaded.userAnswers, {});
  assert.deepEqual(loaded.checked, {});
  assert.equal(loaded.submitted, false);
  const revised = [{ ...questions[0], revision: 2 }, questions[1]];
  assert.deepEqual(plain(progress.decode(saved, revised, 'cpp')).userAnswers, {});
  assert.equal(progress.decode({ version: 99 }, questions, 'cpp'), null);
});

test('legacy multiple answers are normalized before grading in every view', () => {
  const cpp = { window: {} };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/cpp-quiz-data.js', import.meta.url), 'utf8'), cpp);
  const q = cpp.window.__CPP_QUIZ_DATA__.find(q => q.id === 'cpp-0008');
  const common = { window: {} };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/quiz-common.js', import.meta.url), 'utf8'), common);
  for (const [answer, correct, expected] of [[3, true, [0, 1, 2]], [1, false, [1]]]) {
    const raw = { version: 1, userAnswers: { 7: answer }, checked: { 7: true } };
    const decoded = progress.decode(raw, [q], 'cpp');
    assert.deepEqual(plain(decoded.userAnswers[0]), expected);
    assert.equal(decoded.checked[0], true);
    assert.equal(common.window.mcqQuiz.evaluateAnswer(decoded.userAnswers[0], q), correct);
    const edited = { ...q, revision: 2 };
    const saved = progress.encode(decoded, [q], 'cpp');
    const changed = progress.decode(saved, [edited], 'cpp');
    assert.equal(changed.checked[0], undefined);
  }
  const flaggedCorrect = progress.decode({ version: 1, userAnswers: { 7: 3 }, checked: { 7: true } }, [q], 'cpp');
  assert.equal(common.window.mcqQuiz.evaluateAnswer(flaggedCorrect.userAnswers[0], q), true);
});
