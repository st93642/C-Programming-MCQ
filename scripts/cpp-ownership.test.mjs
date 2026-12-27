import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

test('ownership module has four exercises and a current compiled-example audit', () => {
  const html = fs.readFileSync(new URL('../cpp-questions.html', import.meta.url), 'utf8');
  assert.equal((html.match(/data-exercise="(?:lifetime|cleanup|move|weak)"/g) || []).length, 4);
  const result = spawnSync(process.execPath, ['scripts/cpp-ownership-audit.mjs', '--check'], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
});
