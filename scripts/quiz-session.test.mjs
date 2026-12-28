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
  loadClassicScript('assets/quiz-storage-guard.js', ctx);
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
    quizStorageGuard: ctx.quizStorageGuard,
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

test('createSession respects zero, fewer than ten, and more than ten filtered candidate sets in both banks', () => {
  const { quizSession, cppQuestions, cssQuestions } = makeHarness();

  // Zero matches must return null instead of falling back to the full bank
  assert.equal(quizSession.createSession({
    kind: 'cpp',
    questions: cppQuestions,
    source: 'topic',
    category: 'Arrays',
    candidateIds: []
  }), null);
  assert.equal(quizSession.createSession({
    kind: 'css',
    questions: cssQuestions,
    source: 'topic',
    category: 'ISA',
    candidateIds: []
  }), null);

  // Fewer than 10 matches uses the exact filtered set
  const cppSmall = quizSession.createSession({
    kind: 'cpp',
    questions: cppQuestions,
    source: 'topic',
    category: 'Filtered',
    candidateIds: cppQuestions.slice(0, 4).map((q) => q.id)
  });
  assert.ok(cppSmall);
  assert.equal(cppSmall.questionIds.length, 4);

  const cssSmall = quizSession.createSession({
    kind: 'css',
    questions: cssQuestions,
    source: 'topic',
    category: 'Filtered',
    candidateIds: cssQuestions.slice(0, 3).map((q) => q.id)
  });
  assert.ok(cssSmall);
  assert.equal(cssSmall.questionIds.length, 3);

  // More than 10 matches caps at 10 unique items drawn from the candidate set
  const cppCandidateSet = new Set(cppQuestions.slice(0, 25).map((q) => q.id));
  const cppLarge = quizSession.createSession({
    kind: 'cpp',
    questions: cppQuestions,
    source: 'topic',
    category: 'Filtered',
    candidateIds: Array.from(cppCandidateSet)
  });
  assert.equal(cppLarge.questionIds.length, 10);
  assert.ok(cppLarge.questionIds.every((id) => cppCandidateSet.has(id)));

  const cssCandidateSet = new Set(cssQuestions.slice(0, 25).map((q) => q.id));
  const cssLarge = quizSession.createSession({
    kind: 'css',
    questions: cssQuestions,
    source: 'topic',
    category: 'Filtered',
    candidateIds: Array.from(cssCandidateSet)
  });
  assert.equal(cssLarge.questionIds.length, 10);
  assert.ok(cssLarge.questionIds.every((id) => cssCandidateSet.has(id)));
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

  assert.equal(quizSession.save(storage, 'cpp', session, cppQuestions), true);

  // Saved payload uses version 2 revision-aware records
  const storedRaw = JSON.parse(storage.getItem('mcq-cpp-session-v1'));
  assert.equal(storedRaw.version, 2);
  assert.ok(storedRaw.records && storedRaw.records[q0.id]);
  assert.ok(Array.isArray(storedRaw.records[q0.id].options));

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

test('session decoder handles option reordering, revision bumps, ambiguous options, and legacy v1 saves', () => {
  const { quizSession } = makeHarness();
  const baseQuestions = [
    { id: 'q-1', revision: 1, type: 'single', options: ['Alpha', 'Beta', 'Gamma', 'Delta'], correct: 1 },
    { id: 'q-2', revision: 1, type: 'multiple', options: ['Red', 'Green', 'Blue'], correct: [0, 2] },
    { id: 'q-3', revision: 1, type: 'single', options: ['One', 'Two'], correct: 0 }
  ];
  const storage = makeMemoryStorage();
  const session = {
    version: 2,
    kind: 'cpp',
    source: 'topic',
    label: 'Test',
    questionIds: ['q-1', 'q-2', 'q-3'],
    currentPos: 1,
    answers: { 'q-1': 1, 'q-2': [0, 2], 'q-3': 0 },
    checked: { 'q-1': true, 'q-2': true, 'q-3': true },
    timeElapsed: 20,
    submitted: true
  };
  assert.equal(quizSession.save(storage, 'cpp', session, baseQuestions), true);

  // Reordering options remaps answers cleanly by option text
  const reordered = [
    { id: 'q-1', revision: 1, type: 'single', options: ['Delta', 'Gamma', 'Beta', 'Alpha'], correct: 2 },
    { id: 'q-2', revision: 1, type: 'multiple', options: ['Blue', 'Red', 'Green'], correct: [0, 1] },
    { id: 'q-3', revision: 1, type: 'single', options: ['Two', 'One'], correct: 1 }
  ];
  const mapped = quizSession.load(storage, 'cpp', reordered);
  assert.equal(mapped.answers['q-1'], 2);
  assert.equal(mapped.checked['q-1'], true);
  assert.deepEqual(Array.from(mapped.answers['q-2']), [0, 1]);
  assert.equal(mapped.answers['q-3'], 1);
  assert.equal(mapped.submitted, true);

  // Advancing revision on q-1 drops q-1 answer and checked state and reopens submitted session
  const revised = [
    { id: 'q-1', revision: 2, type: 'single', options: ['Delta', 'Gamma', 'Beta', 'Alpha'], correct: 2 },
    reordered[1],
    reordered[2]
  ];
  const afterRev = quizSession.load(storage, 'cpp', revised);
  assert.equal(afterRev.answers['q-1'], undefined);
  assert.equal(afterRev.checked['q-1'], undefined);
  assert.deepEqual(Array.from(afterRev.answers['q-2']), [0, 1]);
  assert.equal(afterRev.submitted, false);

  // Duplicate/ambiguous option text clears the affected answer
  const ambiguous = [
    { id: 'q-1', revision: 1, type: 'single', options: ['Beta', 'Beta', 'Alpha', 'Delta'], correct: 0 },
    reordered[1],
    reordered[2]
  ];
  const afterAmb = quizSession.load(storage, 'cpp', ambiguous);
  assert.equal(afterAmb.answers['q-1'], undefined);
  assert.equal(afterAmb.checked['q-1'], undefined);
  assert.equal(afterAmb.submitted, false);

  // Legacy version 1 save recovers when revision is 1 and drops when revision > 1
  const legacyPayload = {
    version: 1,
    kind: 'cpp',
    source: 'topic',
    label: 'Legacy',
    questionIds: ['q-1', 'q-3'],
    currentPos: 0,
    answers: { 'q-1': 1, 'q-3': 0 },
    checked: { 'q-1': true, 'q-3': true },
    timeElapsed: 10,
    submitted: false
  };
  storage.setItem('mcq-cpp-session-v1', JSON.stringify(legacyPayload));
  const recovered = quizSession.load(storage, 'cpp', baseQuestions);
  assert.equal(recovered.answers['q-1'], 1);
  assert.equal(recovered.answers['q-3'], 0);

  const legacyAfterRev = quizSession.load(storage, 'cpp', [
    { ...baseQuestions[0], revision: 2 },
    baseQuestions[1],
    baseQuestions[2]
  ]);
  assert.equal(legacyAfterRev.answers['q-1'], undefined);
  assert.equal(legacyAfterRev.answers['q-3'], 0);
});

test('stale-tab storage guard blocks older session writes and removals without overwriting newer tab progress', () => {
  const { quizSession, quizStorageGuard, cppQuestions } = makeHarness();
  const storage = makeMemoryStorage();
  const key = quizSession.storageKey('cpp');

  // Install shared memory storage as global localStorage for quizStorageGuard
  const prevStorage = globalThis.localStorage;
  const ctx = {
    window: {},
    globalThis: {},
    localStorage: storage,
    CustomEvent: function CustomEvent(name, init) { this.type = name; this.detail = init && init.detail; },
    dispatchEvent() {},
    addEventListener() {},
    document: { hidden: false, addEventListener() {} },
    JSON,
    Object,
    Array,
    String,
    Number,
    Boolean
  };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  loadClassicScript('assets/quiz-storage-guard.js', ctx);

  let tabAConflicts = 0;
  const guardA = ctx.quizStorageGuard.create(key, {
    label: 'practice session',
    onConflict() { tabAConflicts++; }
  });

  const topicSession = quizSession.createSession({
    kind: 'cpp',
    questions: cppQuestions,
    source: 'topic',
    category: 'Arrays'
  });
  assert.equal(quizSession.save(storage, 'cpp', topicSession, cppQuestions, guardA), true);

  // Tab B opens after Tab A saved, then starts a newer path session and writes it
  const guardB = ctx.quizStorageGuard.create(key, { label: 'practice session' });
  const pathSession = quizSession.createSession({
    kind: 'cpp',
    questions: cppQuestions,
    source: 'path',
    pathId: 'beginner'
  });
  assert.equal(quizSession.save(storage, 'cpp', pathSession, cppQuestions, guardB), true);
  const newerRaw = storage.getItem(key);

  // Stale Tab A tries to advance/save its older topic session -> blocked!
  topicSession.currentPos = 3;
  assert.equal(quizSession.save(storage, 'cpp', topicSession, cppQuestions, guardA), false);
  assert.equal(tabAConflicts, 1);
  assert.equal(storage.getItem(key), newerRaw);

  // Stale Tab A tries to discard/clear its older topic session -> also blocked!
  assert.equal(quizSession.clear(storage, 'cpp', guardA), false);
  assert.equal(storage.getItem(key), newerRaw);

  // Newer Tab B can still clear cleanly
  assert.equal(quizSession.clear(storage, 'cpp', guardB), true);
  assert.equal(storage.getItem(key), null);
  assert.ok(quizStorageGuard);
  if (prevStorage !== undefined) globalThis.localStorage = prevStorage;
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
  assert.ok(vmLinks.some((l) => l.href === 'labs.html#panel-os3d'));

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
