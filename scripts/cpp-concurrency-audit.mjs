import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { decodeHtml, sha256 } from './example-utils.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(root, 'cpp-questions.html'), 'utf8');
const expected = {"join": "42\n", "mutex": "2000\n", "atomic": "2000\n", "condition": "42\n", "multilock": "100 100\n"};
const rejected = {"copy-thread": "#include <thread>\nint main() { std::thread a; std::thread b(a); }"};
const expectedExit = () => 0;
const examples = [...html.matchAll(/<pre data-concurrency-example="([^"]+)"><code>([\s\S]*?)<\/code><\/pre>/g)]
  .map(([, id, code]) => ({ id, code: decodeHtml(code) }));
if (examples.length !== Object.keys(expected).length ||
    new Set(examples.map(e => e.id)).size !== examples.length ||
    examples.some(e => !Object.hasOwn(expected, e.id))) throw new Error('Missing or duplicate concurrency examples.');

const reportFile = path.join(root, 'reports/cpp-concurrency-audit.json');
if (process.argv.includes('--check')) {
  const report = JSON.parse(fs.readFileSync(reportFile, 'utf8'));
  if (report.standard !== 'c++17' || JSON.stringify(report.flags) !== JSON.stringify(['-pthread']) || report.examples.length !== examples.length ||
      report.rejections.length !== Object.keys(rejected).length ||
      examples.some(e => !report.examples.some(r => r.id === e.id && r.sha256 === sha256(e.code) &&
        r.output === expected[e.id] && r.exitCode === expectedExit(e.id) && r.status === 'passed')) ||
      Object.entries(rejected).some(([id, code]) => !report.rejections.some(r =>
        r.id === id && r.sha256 === sha256(code) && r.rejected === true))) {
    throw new Error('Concurrency audit is stale. Run npm run audit:cpp-concurrency.');
  }
  console.log('Concurrency example audit matches.');
} else {
  const compiler = process.env.CXX || 'g++';
  function run(args, input) {
    const result = spawnSync(compiler, args, { input, encoding: 'utf8', timeout: 30000 });
    if (result.error) throw result.error;
    return result;
  }
  const version = run(['--version']);
  if (version.status !== 0) throw new Error('C++ compiler unavailable.');
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'concurrency-module-'));
  const exe = path.join(temp, process.platform === 'win32' ? 'example.exe' : 'example');
  const results = [], rejections = [];
  try {
    for (const example of examples) {
      const build = run(['-std=c++17', '-pthread', '-Wall', '-Wextra', '-pedantic-errors', '-x', 'c++', '-', '-o', exe], example.code);
      if (build.status !== 0) throw new Error(example.id + ': ' + build.stderr);
      const output = spawnSync(exe, [], { encoding: 'utf8', timeout: 10000, cwd: temp });
      if (output.status !== expectedExit(example.id) || output.stdout.replace(/\r\n/g, '\n') !== expected[example.id])
        throw new Error(example.id + ': unexpected output or exit status.');
      results.push({ id: example.id, sha256: sha256(example.code), status: 'passed', exitCode: output.status, output: expected[example.id] });
    }
    for (const [id, code] of Object.entries(rejected)) {
      const result = run(['-std=c++17', '-pthread', '-pedantic-errors', '-fsyntax-only', '-x', 'c++', '-'], code);
      if (result.status === null || result.status === 0) throw new Error(id + ': expected compilation failure.');
      rejections.push({ id, sha256: sha256(code), rejected: true });
    }
    fs.writeFileSync(reportFile, JSON.stringify({
      standard: 'c++17', flags: ['-pthread'], compiler: version.stdout.split(/\r?\n/)[0], examples: results, rejections,
    }, null, 2) + '\n');
    console.log('Compiled and ran ' + results.length + ' examples; rejected ' + rejections.length + ' invalid programs.');
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
}
