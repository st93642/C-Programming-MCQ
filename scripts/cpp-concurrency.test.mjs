import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import '../assets/cpp-concurrency-traces.js';

test('concurrency lesson has five exercises and a current compiler audit', () => {
  const html = fs.readFileSync(new URL('../cpp-questions.html', import.meta.url), 'utf8');
  assert.equal((html.match(/data-concurrency-exercise="(?:join|race|guard|wait|atomic)"/g) || []).length, 5);
  const result = spawnSync(process.execPath, ['scripts/cpp-concurrency-audit.mjs', '--check'], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
});

test('the illustrative race loses an update while protected and atomic traces retain both', () => {
  const traces = globalThis.cppConcurrencyTraces;
  assert.equal(traces.race().at(-1).shared, 1);
  assert.equal(traces.mutex().at(-1).shared, 2);
  assert.equal(traces.atomic().at(-1).shared, 2);
  assert.ok(traces.mutex().every(f => f.owner === null || ['A', 'B'].includes(f.owner)));
  assert.ok(traces.atomic().every(f => f.owner === null));
});
