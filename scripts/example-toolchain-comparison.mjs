import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sha256 } from './example-utils.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const files = ['reports/example-audit.json', 'reports/example-audit-clang.json',
  'reports/lab-module-audit.json', 'reports/lab-module-audit-clang.json'];
const reports = files.map(file => JSON.parse(read(file)));
const differences = [], failures = [];
for (const [left, right, group] of [[reports[0], reports[1], 'examples'], [reports[2], reports[3], 'labs-and-modules']]) {
  const key = e => (e.group || '') + '/' + e.id;
  const other = new Map(right.entries.map(e => [key(e), e]));
  for (const a of left.entries) {
    const b = other.get(key(a));
    other.delete(key(a));
    if (!b) { failures.push(group + '/' + key(a) + ' missing on Clang'); continue; }
    if (a.hash !== b.hash || (a.sourceHash && b.sourceHash && a.sourceHash !== b.sourceHash))
      failures.push(group + '/' + key(a) + ' source differs');
    if (a.outcome !== b.outcome) {
      const platform = new Set([a.outcome, b.outcome]);
      if (platform.size === 2 && platform.has('classified-platform-limitation') && platform.has('syntax-pass'))
        differences.push({ group, id: key(a), gcc: a.outcome, clang: b.outcome, reason: a.reason || b.reason });
      else failures.push(group + '/' + key(a) + ' outcome differs');
    }
    if (a.outcome === 'output-match' && (a.output !== b.output || a.exitCode !== b.exitCode))
      failures.push(group + '/' + key(a) + ' output differs');
  }
  for (const id of other.keys()) failures.push(group + '/' + id + ' missing on GCC');
  if (left.failures.length || right.failures.length) failures.push(group + ' contains required failures');
}
const result = { compilers: [reports[0].compiler, reports[1].compiler],
  fingerprints: Object.fromEntries([...files, 'scripts/example-toolchain-comparison.mjs']
    .map(file => [file, sha256(read(file))])), differences, failures };
const destination = path.join(root, 'reports/example-toolchain-comparison.json');
if (process.argv.includes('--check')) {
  if (!fs.existsSync(destination) || JSON.stringify(JSON.parse(fs.readFileSync(destination, 'utf8'))) !== JSON.stringify(result))
    throw new Error('Toolchain comparison is stale.');
} else fs.writeFileSync(destination, JSON.stringify(result, null, 2) + '\n');
console.log('Toolchain comparison', differences.length, 'platform differences,', failures.length, 'failures');
if (failures.length) process.exitCode = 1;
