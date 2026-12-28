import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function loadClassicScript(relPath, context) {
  const code = fs.readFileSync(new URL('../' + relPath, import.meta.url), 'utf8');
  vm.runInNewContext(code, context, { filename: relPath });
}

function makeMemoryStorage() {
  const map = new Map();
  return {
    getItem(k) { return map.has(k) ? map.get(k) : null; },
    setItem(k, v) { map.set(k, String(v)); },
    removeItem(k) { map.delete(k); }
  };
}

function makeHarness() {
  const ctx = {
    window: {},
    globalThis: {},
    Map,
    Set,
    Array,
    Object,
    Number,
    String,
    Boolean,
    Math,
    JSON,
    RegExp,
    Error,
    TextEncoder,
    isFinite
  };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  loadClassicScript('assets/quiz-common.js', ctx);
  loadClassicScript('assets/quiz-progress.js', ctx);
  loadClassicScript('assets/quiz-session.js', ctx);
  loadClassicScript('assets/cpp-quiz-data.js', ctx);
  loadClassicScript('assets/css-quiz-data.js', ctx);
  const cssData = vm.runInNewContext(
    fs.readFileSync(new URL('../assets/css-quiz-data.js', import.meta.url), 'utf8') + '\nquizData;',
    {}
  );
  return {
    Q: ctx.mcqQuiz,
    quizProgress: ctx.quizProgress,
    quizSession: ctx.quizSession,
    cppQuestions: ctx.__CPP_QUIZ_DATA__,
    cssQuestions: cssData
  };
}

test('createSession builds a bounded 10-question topic session with stable IDs', () => {
  const { quizSession, cppQuestions } = makeHarness();
  const session = quizSession.createSession({
    kind: 'cpp',
    questions: cppQuestions,
    source: 'topic',
    category: 'Memory Management'
  });

  assert.ok(session);
  assert.equal(session.questionIds.length, 10);
  assert.equal(new Set(session.questionIds).size, 10);
  const byId = new Map(cppQuestions.map((q) => [q.id, q]));
  for (const id of session.questionIds) {
    assert.match(id, /^cpp-\d{4}$/);
    assert.equal(byId.get(id).category, 'Memory Management');
  }
});

test('createSession caps at available count when topic or review queue has fewer than 10 items', () => {
  const { quizSession, cssQuestions } = makeHarness();
  const isaSession = quizSession.createSession({
    kind: 'css',
    questions: cssQuestions,
    source: 'topic',
    category: 'ISA'
  });
  assert.ok(isaSession);
  assert.equal(isaSession.questionIds.length, 2);

  const reviewSession = quizSession.createSession({
    kind: 'css',
    questions: cssQuestions,
    source: 'review',
    reviewIds: [cssQuestions[0].id, cssQuestions[1].id, 'invalid-id', cssQuestions[0].id]
  });
  assert.ok(reviewSession);
  assert.deepEqual(Array.from(reviewSession.questionIds), [cssQuestions[0].id, cssQuestions[1].id]);
});

test('session persists across reload separately from full-bank progress and computes independent score + retry IDs', () => {
  const { Q, quizProgress, quizSession, cppQuestions } = makeHarness();
  const storage = makeMemoryStorage();

  // Save full-bank progress with 1 answered question
  const fullState = {
    version: 1,
    seed: 42,
    currentQuestion: 0,
    userAnswers: { 0: cppQuestions[0].correct },
    checked: { 0: true },
    timeElapsed: 15,
    isTimerRunning: true,
    submitted: false,
    categoryFilter: 'all',
    statusFilter: 'all'
  };
  storage.setItem('mcq-cpp-quiz-state-v1', JSON.stringify(quizProgress.encode(fullState, cppQuestions, 'cpp')));

  // Start a 10-question session on Pointers & References
  const session = quizSession.createSession({
    kind: 'cpp',
    questions: cppQuestions,
    source: 'topic',
    category: 'Pointers & References'
  });
  const byId = new Map(cppQuestions.map((q) => [q.id, q]));

  // Answer first question right, second question wrong, leave rest unanswered
  const q0 = byId.get(session.questionIds[0]);
  const q1 = byId.get(session.questionIds[1]);
  session.answers[q0.id] = q0.type === 'multiple' ? q0.correct.slice() : q0.correct;
  session.checked[q0.id] = true;
  const wrongIdx = q1.type === 'multiple'
    ? [q1.options.findIndex((_, i) => !q1.correct.includes(i))]
    : q1.options.findIndex((_, i) => i !== q1.correct);
  session.answers[q1.id] = wrongIdx;
  session.checked[q1.id] = true;
  session.currentPos = 2;
  session.timeElapsed = 44;

  assert.equal(quizSession.save(storage, 'cpp', session), true);

  // Reload session from storage
  const reloaded = quizSession.load(storage, 'cpp', cppQuestions);
  assert.ok(reloaded);
  assert.equal(reloaded.currentPos, 2);
  assert.equal(reloaded.timeElapsed, 44);
  assert.deepEqual(JSON.parse(JSON.stringify(reloaded.answers[q0.id])), JSON.parse(JSON.stringify(session.answers[q0.id])));
  assert.equal(reloaded.checked[q1.id], true);

  // Evaluate session score separately from full bank
  const result = quizSession.evaluateSession(reloaded, cppQuestions, Q.isAnswered, Q.evaluateAnswer);
  assert.equal(result.total, 10);
  assert.equal(result.correct, 1);
  assert.equal(result.incorrect, 1);
  assert.equal(result.unanswered, 8);
  assert.equal(result.percent, 10);
  assert.equal(result.missedIds[0], q1.id);
  assert.equal(result.missedIds.length, 9);

  // Retry missed items builds a focused retry session
  const retry = quizSession.createSession({
    kind: 'cpp',
    questions: cppQuestions,
    source: 'retry',
    retryIds: result.missedIds
  });
  assert.equal(retry.questionIds.length, 9);
  assert.equal(retry.questionIds[0], q1.id);

  // Full-bank storage was never mutated by the short session
  const decodedFull = quizProgress.decode(JSON.parse(storage.getItem('mcq-cpp-quiz-state-v1')), cppQuestions, 'cpp');
  assert.equal(Object.keys(decodedFull.userAnswers).length, 1);
  assert.equal(decodedFull.userAnswers[0], cppQuestions[0].correct);
});

test('path session reads saved study path and maps categories to study links', () => {
  const { quizSession, cppQuestions, cssQuestions } = makeHarness();
  const storage = makeMemoryStorage();
  storage.setItem('mcq-study-paths-v1', JSON.stringify({
    selected: 'intermediate',
    completed: { beginner: [false, false, false, false], intermediate: [false, false, false, false], exam: [false, false, false, false] },
    last: { beginner: 0, intermediate: 0, exam: 0 }
  }));

  const selectedPath = quizSession.readSelectedPath(storage);
  assert.equal(selectedPath, 'intermediate');

  const pathSession = quizSession.createSession({
    kind: 'cpp',
    questions: cppQuestions,
    source: 'path',
    pathId: selectedPath
  });
  assert.ok(pathSession);
  assert.equal(pathSession.questionIds.length, 10);
  assert.match(pathSession.label, /Intermediate path/);

  const memLinks = quizSession.getReviewLinks('cpp', 'Memory Management');
  assert.ok(memLinks.some((l) => l.href === '#module-ownership'));
  assert.ok(memLinks.some((l) => l.href === 'labs.html#panel-memory3d'));

  const vmLinks = quizSession.getReviewLinks('css', 'Internal Memory');
  assert.ok(vmLinks.some((l) => l.href === '#module-vm'));
  assert.ok(vmLinks.some((l) => l.href === 'labs.html#panel-vm3d'));

  const sysPathSession = quizSession.createSession({
    kind: 'css',
    questions: cssQuestions,
    source: 'path',
    pathId: 'beginner'
  });
  assert.equal(sysPathSession.questionIds.length, 10);
});

test('formatSubmitSummary makes active filter vs full-bank and short-session scope explicit', () => {
  const { quizSession } = makeHarness();

  const sessionMsg = quizSession.formatSubmitSummary({
    isSession: true,
    total: 10,
    answered: 7
  });
  assert.match(sessionMsg, /Short session \(10 questions\)/);
  assert.match(sessionMsg, /7 of 10/);
  assert.match(sessionMsg, /3 unanswered/);
  assert.match(sessionMsg, /full-bank progress unchanged/i);

  const filteredMsg = quizSession.formatSubmitSummary({
    isSession: false,
    isFiltered: true,
    filterLabel: 'Arrays',
    filterTotal: 40,
    filterAnswered: 12,
    total: 1095,
    answered: 25
  });
  assert.match(filteredMsg, /full bank of 1095 questions/i);
  assert.match(filteredMsg, /Arrays/);
  assert.match(filteredMsg, /12 of 40 answered \(28 unanswered\)/);
  assert.match(filteredMsg, /25 of 1095 answered \(1070 unanswered\)/);
});
