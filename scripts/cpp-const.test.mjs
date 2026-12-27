import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

test('const module has five exercises and a current compiled-example audit', () => {
  const html = fs.readFileSync(new URL('../cpp-questions.html', import.meta.url), 'utf8');
  assert.equal((html.match(/data-const-exercise="(?:pointer|alias|method|constexpr|cast)"/g) || []).length, 5);
  const result = spawnSync(process.execPath, ['scripts/cpp-const-audit.mjs', '--check'], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
});
