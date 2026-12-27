import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import '../assets/cpp-version-features.js';

test('version lesson has five exercises and a current multi-standard audit', () => {
  const html = fs.readFileSync(new URL('../cpp-questions.html', import.meta.url), 'utf8');
  assert.equal((html.match(/data-version-exercise="(?:binding|span|concept|stop|expected)"/g) || []).length, 5);
  const result = spawnSync(process.execPath, ['scripts/cpp-versions-audit.mjs', '--check'], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
});

test('feature explorer distinguishes the three standard versions', () => {
  const features = globalThis.cppVersionFeatures;
  assert.equal(features.forVersion(17).filter(f => f.available).length, 2);
  assert.equal(features.forVersion(20).filter(f => f.available).length, 7);
  assert.equal(features.forVersion(23).filter(f => f.available).length, 8);
  assert.equal(features.forVersion(20).find(f => f.name === 'std::expected').available, false);
  assert.equal(features.forVersion(23).find(f => f.name === 'Coroutines').kind, 'Language');
});
