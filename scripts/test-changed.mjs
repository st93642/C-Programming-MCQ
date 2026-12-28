// Runs only the test files whose inputs changed since they last passed.
// Passing state is "frozen" in .test-baseline.json (content hashes of each suite's inputs).
// Usage: node scripts/test-changed.mjs [--force]
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { runSuites } from './test-cache.mjs';
import { TEST_SUITES } from './test-inventory.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASELINE = path.join(ROOT, '.test-baseline.json');

const force = process.argv.includes('--force');
let baseline = {};
try {
  if (fs.existsSync(BASELINE)) baseline = JSON.parse(fs.readFileSync(BASELINE, 'utf8'));
  if (!baseline || typeof baseline !== 'object' || Array.isArray(baseline)) baseline = {};
} catch {
  console.warn('Ignoring unreadable test cache');
  baseline = {};
}

const ok = runSuites(ROOT, TEST_SUITES, baseline, suite =>
  spawnSync(process.execPath, ['--test', suite], { cwd: ROOT, stdio: 'inherit' }).status,
  console.log, force);
fs.writeFileSync(BASELINE, JSON.stringify(baseline, null, 2) + '\n');
process.exit(ok ? 0 : 1);
