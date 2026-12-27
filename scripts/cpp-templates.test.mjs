import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

test('template module includes five exercises, a deduction lab and a current audit', () => {
  const html = fs.readFileSync(new URL('../cpp-questions.html', import.meta.url), 'utf8');
  assert.equal((html.match(/data-template-exercise="(?:conflict|value|reference|class|decltype)"/g) || []).length, 5);
  assert.equal((html.match(/data-deduction-stage="[012]"/g) || []).length, 3);
  const result = spawnSync(process.execPath, ['scripts/cpp-templates-audit.mjs', '--check'], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
});
