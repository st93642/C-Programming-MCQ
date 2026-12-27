import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../exam_answers_all_questions.html', import.meta.url), 'utf8');
const cards = [...html.matchAll(/<!-- Question (\d+) -->([\s\S]*?<\/article>)/g)];
function card(number) {
  const match = cards.find((entry) => Number(entry[1]) === number);
  assert.ok(match, `Missing question ${number}`);
  return match[2];
}
function correctOptions(number) {
  return [...card(number).matchAll(/<div class="answer-option is-correct">([^<]*)<\/div>/g)]
    .map((match) => match[1]);
}

test('exam contains each numbered question once', () => {
  assert.deepEqual(cards.map((entry) => Number(entry[1])), Array.from({ length: 40 }, (_, i) => i + 1));
});
test('portable identifiers exclude reserved double underscores', () => {
  assert.deepEqual(correctOptions(26), ['hello_world_42', 'helloWorld']);
  assert.match(card(26), /reserved for the implementation/);
});
test('type-size answers state their assumptions', () => {
  assert.match(card(22), /LP64 describes the relative widths/);
  assert.match(card(35), /sizeof\(short int\) == 2/);
  assert.deepEqual(correctOptions(35), ['12']);
});
test('compilation and math explanations retain important qualifications', () => {
  assert.match(card(23), /intermediate representation/);
  assert.match(card(32), /commonly return <code>NaN<\/code>/);
});
