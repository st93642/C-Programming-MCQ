import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { OPTIMIZER_EXAMPLES, sourceLines, optimizerStages, execute } from '../assets/labs3d/sim-optimizer.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const hash = text => createHash('sha256').update(text).digest('hex');
const read = file => fs.readFileSync(path.join(root, file), 'utf8').replace(/\r\n/g, '\n');
const fingerprints = Object.fromEntries(
  ['assets/labs3d/sim-optimizer.mjs', 'scripts/optimizer-cpp-audit.mjs'].map(file => [file, hash(read(file))])
);
const reportFile = path.join(root, 'reports/optimizer-cpp-audit.json');
if (process.argv.includes('--check')) {
  const saved = fs.existsSync(reportFile) ? JSON.parse(fs.readFileSync(reportFile, 'utf8')) : null;
  if (!saved || JSON.stringify(saved.fingerprints) !== JSON.stringify(fingerprints) || saved.failures.length) {
    console.error('Optimizer C++ audit is missing, stale or failed. Run npm run audit:optimizer-cpp.');
    process.exit(1);
  }
  console.log('Optimizer C++ audit fingerprints match.');
  process.exit(0);
}
const compiler = process.env.CXX || 'g++';
function run(command, args) {
  const result = spawnSync(command, args, { encoding: 'utf8', timeout: 30000, maxBuffer: 2 * 1024 * 1024 });
  if (result.status !== 0) throw new Error(result.error?.message || result.stderr || command + ' failed');
  return result.stdout;
}
const version = run(compiler, ['--version']).split(/\r?\n/)[0];
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'optimizer-cpp-'));
const entries = [], failures = [];
try {
  for (const [name, example] of Object.entries(OPTIMIZER_EXAMPLES)) {
    const source = '#include <iostream>\n' + sourceLines(example).join('\n') +
      '\nint main() { for (int x = -20; x <= 20; ++x) for (int y = -20; y <= 20; ++y) std::cout << calculate(x, y) << "\\n"; }\n';
    const cpp = path.join(temp, 'example.cpp'), exe = path.join(temp, process.platform === 'win32' ? 'example.exe' : 'example');
    fs.writeFileSync(cpp, source);
    const stages = optimizerStages(example);
    for (const optimization of ['-O0', '-O2']) {
      try {
        run(compiler, ['-std=c++17', optimization, cpp, '-o', exe]);
        const values = run(exe, []).trim().split(/\r?\n/).map(Number);
        if (values.length !== 41 * 41) throw new Error('Unexpected output count');
        let index = 0;
        for (let x = -20; x <= 20; x++) for (let y = -20; y <= 20; y++) {
          for (const stage of stages) {
            if (execute(stage.ir, { x, y }).result !== values[index]) {
              throw new Error('Mismatch at ' + [x, y, stage.title].join(', '));
            }
          }
          index++;
        }
        entries.push({ example: name, standard: 'c++17', optimization, sourceHash: hash(source), inputPairs: index, passes: stages.length });
      } catch (error) {
        failures.push({ example: name, optimization, error: error.message });
      }
    }
  }
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}
fs.writeFileSync(reportFile, JSON.stringify({ compiler: version, fingerprints, entries, failures }, null, 2) + '\n');
console.log(version + ' · ' + entries.length + ' builds passed · ' + failures.length + ' failures');
if (failures.length) process.exitCode = 1;
