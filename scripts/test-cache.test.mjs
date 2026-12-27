import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { runSuites } from './test-cache.mjs';

test('changed, missing and failed inputs cannot reuse a passing result', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'study-test-cache-'));
  try {
    fs.mkdirSync(path.join(root, 'scripts'));
    fs.mkdirSync(path.join(root, 'data'));
    for (const file of ['scripts/test-changed.mjs', 'scripts/test-cache.mjs', 'data/input.txt'])
      fs.writeFileSync(path.join(root, file), 'initial');
    const suites = { example: ['data'] }, baseline = {};
    let runs = 0, status = 0;
    const run = () => { runs++; return status; };
    const check = () => runSuites(root, suites, baseline, run, () => {});
    assert.equal(check(), true);
    assert.equal(check(), true);
    assert.equal(runs, 1);
    fs.writeFileSync(path.join(root, 'data/input.txt'), 'changed');
    status = 1;
    assert.equal(check(), false);
    assert.equal(baseline.example, undefined);
    status = 0;
    assert.equal(check(), true);
    assert.equal(runs, 3);
    fs.writeFileSync(path.join(root, 'scripts/test-cache.mjs'), 'changed');
    assert.equal(check(), true);
    assert.equal(runs, 4);
    fs.rmSync(path.join(root, 'data'), { recursive: true });
    assert.equal(check(), false);
    assert.equal(baseline.example, undefined);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
