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

const verbose = process.argv.includes('--verbose');
const suites = Object.keys(TEST_SUITES);
const run = spawnSync(process.execPath, ['--test', ...(verbose ? [] : ['--test-reporter=tap']), ...suites], {
  cwd: ROOT,
  encoding: 'utf8',
  stdio: verbose ? 'inherit' : 'pipe',
});
if (!verbose) {
  if (run.status === 0) {
    const out = String(run.stdout || '');
    const passMatch = out.match(/^# pass (\d+)/m);
    const totalMatch = out.match(/^# tests (\d+)/m);
    const passed = passMatch ? Number(passMatch[1]) : (totalMatch ? Number(totalMatch[1]) : suites.length);
    console.log(`PASS: ${passed} tests passed across ${suites.length} suites.`);
  } else {
    if (run.stdout) process.stdout.write(run.stdout);
    if (run.stderr) process.stderr.write(run.stderr);
  }
}
process.exit(run.status ?? 1);
