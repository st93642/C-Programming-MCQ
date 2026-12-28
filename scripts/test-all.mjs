// Runs the backup bank manifest check and every suite in the shared test inventory.
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { TEST_SUITES } from './test-inventory.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const manifest = spawnSync(process.execPath, ['scripts/backup-bank-manifest.mjs', '--check'], {
  cwd: ROOT,
  stdio: 'inherit',
});
if (manifest.status !== 0) {
  process.exit(manifest.status ?? 1);
}

const suites = Object.keys(TEST_SUITES);
const run = spawnSync(process.execPath, ['--test', ...suites], {
  cwd: ROOT,
  stdio: 'inherit',
});
process.exit(run.status ?? 1);
