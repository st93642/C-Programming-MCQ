import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import '../assets/cpp-unwind-traces.js';

test('exception lesson has five exercises and a current compiler audit', () => {
  const html = fs.readFileSync(new URL('../cpp-questions.html', import.meta.url), 'utf8');
  assert.equal((html.match(/data-error-exercise="(?:unwind|rethrow|guarantee|noexcept|errno)"/g) || []).length, 5);
  const result = spawnSync(process.execPath, ['scripts/cpp-errors-audit.mjs', '--check'], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
});

test('unwinding destroys guards from inner to outer before reaching main', () => {
  const frames = globalThis.cppUnwindTraces.caught();
  const cleanup = frames.filter(f => f.phase === 'cleanup');
  assert.equal(cleanup.length, 2);
  assert.deepEqual(cleanup[0].stack.map(f => f.guard), [false, true, false]);
  assert.deepEqual(cleanup[1].stack.map(f => f.guard), [false, false]);
  assert.equal(frames.at(-1).stack.length, 1);
  assert.equal(frames.at(-1).phase, 'handling');
});

test('rethrow keeps the outer guard alive until propagation resumes', () => {
  const frames = globalThis.cppUnwindTraces.rethrow();
  const handler = frames.find(f => f.phase === 'handling' && f.stack.length === 2);
  assert.ok(handler);
  assert.equal(handler.stack[1].guard, true);
  assert.ok(frames.some(f => f.message.startsWith('Throw;')));
  const normal = globalThis.cppUnwindTraces.normal();
  assert.ok(normal.every(f => f.phase !== 'throwing' && f.phase !== 'handling'));
  assert.equal(normal.at(-1).phase, 'complete');
});
