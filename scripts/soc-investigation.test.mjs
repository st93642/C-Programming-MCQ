import test from 'node:test';
import assert from 'node:assert/strict';
import '../assets/soc-investigation-model.js';

const { stages, assess } = globalThis.socInvestigation;

test('fictional evidence has unique IDs and a chronological UTC timeline', () => {
  const events = stages.flatMap(stage => stage.events);
  const parsed = events.map(line => {
    const [id, timestamp, source, ...fields] = line.split(' ');
    assert.match(timestamp, /^2026-04-14T\d\d:\d\d:\d\dZ$/);
    assert.ok(source && fields.length);
    return { id, time: Date.parse(timestamp), fields: Object.fromEntries(fields.map(field => field.split('='))) };
  });
  assert.equal(new Set(parsed.map(event => event.id)).size, parsed.length);
  assert.ok(parsed.every((event, i) => Number.isFinite(event.time) && (!i || event.time > parsed[i - 1].time)));
  assert.equal(parsed.filter(event => event.fields.result === 'failure').length, 4);
  assert.equal(parsed[4].fields.result, 'success');
  assert.ok(parsed.slice(5, 7).every(event => event.fields.session === parsed[4].fields.session));
  assert.equal(parsed[7].fields.statement, 'denies_sign_in');
});

test('each decision has feedback and only the intended combination completes a stage', () => {
  stages.forEach((stage, stageIndex) => {
    for (const question of stage.questions) {
      assert.equal(question.options.length, question.feedback.length);
      assert.ok(question.feedback.every(Boolean));
    }
    for (let first = 0; first < 3; first++) for (let second = 0; second < 3; second++) {
      const result = assess(stageIndex, [first, second]);
      assert.equal(result.complete, first === stage.questions[0].correct && second === stage.questions[1].correct);
      assert.equal(result.results.length, 2);
    }
  });
});

test('incomplete and invalid decisions cannot complete a stage', () => {
  const sparse = [];
  sparse[1] = 0;
  for (const choices of [[], sparse, [1], [1, null], [1, 3], [1, '0'], [1, 0, 0]]) {
    assert.equal(assess(0, choices), null);
  }
  assert.equal(assess(-1, [1, 0]), null);
  assert.equal(assess(3, [1, 0]), null);
});
