import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildReport } from './provenance-lib.mjs';
import { spawnSync } from 'node:child_process';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = file => JSON.parse(fs.readFileSync(new URL('../' + file, import.meta.url), 'utf8'));

test('review status and compiler evidence require matching fingerprints', () => {
  const reviews = read('docs/question-reviews.json');
  const compiler = read('reports/compiler-audit.json');
  const stale = { ...reviews, 'cpp-0383': { ...reviews['cpp-0383'], fingerprint: 'outdated' } };
  const report = buildReport(root, stale, { ...compiler, bankSha256: 'outdated' });
  assert.equal(report.find(q => q.id === 'cpp-0383').status, 'review-stale');
  assert.ok(report.every(q => !q.compilerEvidence));
  assert.equal(new Set(report.map(q => q.id)).size, report.length);
});

test('published question inventory matches the current sources', () => {
  const result = spawnSync(process.execPath, ['scripts/question-provenance.mjs'], { cwd: root, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr || result.stdout);
});
