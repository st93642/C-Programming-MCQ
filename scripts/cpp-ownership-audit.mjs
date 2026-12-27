import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { decodeHtml, sha256 } from './example-utils.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(root, 'cpp-questions.html'), 'utf8');
const expected = {
  'value-lifetime': 'Ada\n',
  'exception-cleanup': 'inside 1\nafter 0\n',
  'unique-transfer': 'source empty\nvalue 7\nreleased\n',
};
const examples = [...html.matchAll(/<pre data-cpp-example="([^"]+)"><code>([\s\S]*?)<\/code><\/pre>/g)]
  .map(([, id, code]) => ({ id, code: decodeHtml(code) }));
if (examples.length !== Object.keys(expected).length ||
    new Set(examples.map(e => e.id)).size !== examples.length ||
    examples.some(e => !Object.hasOwn(expected, e.id))) throw new Error('Missing or duplicate ownership examples.');

const reportFile = path.join(root, 'reports/cpp-ownership-audit.json');
if (process.argv.includes('--check')) {
  const report = JSON.parse(fs.readFileSync(reportFile, 'utf8'));
  if (report.standard !== 'c++17' || report.examples.length !== examples.length ||
      examples.some(e => !report.examples.some(r => r.id === e.id && r.sha256 === sha256(e.code) &&
        r.output === expected[e.id] && r.status === 'passed')) || report.copyRejected !== true) {
    throw new Error('Ownership audit is stale. Run npm run audit:cpp-module.');
  }
  console.log('Ownership example audit matches.');
} else {
  const compiler = process.env.CXX || 'g++';
  function run(args, input) {
    const result = spawnSync(compiler, args, { input, encoding: 'utf8', timeout: 30000 });
    if (result.error) throw result.error;
    return result;
  }
  const version = run(['--version']);
  if (version.status !== 0) throw new Error('C++ compiler unavailable.');
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'ownership-module-'));
  const exe = path.join(temp, process.platform === 'win32' ? 'example.exe' : 'example');
  const results = [];
  try {
    for (const example of examples) {
      const build = run(['-std=c++17', '-Wall', '-Wextra', '-pedantic-errors', '-x', 'c++', '-', '-o', exe], example.code);
      if (build.status !== 0) throw new Error(example.id + ': ' + build.stderr);
      const output = spawnSync(exe, [], { encoding: 'utf8', timeout: 2000, cwd: temp });
      if (output.status !== 0 || output.stdout.replace(/\r\n/g, '\n') !== expected[example.id])
        throw new Error(example.id + ': unexpected output or exit status.');
      results.push({ id: example.id, sha256: sha256(example.code), status: 'passed', output: expected[example.id] });
    }
    const copy = run(['-std=c++17', '-pedantic-errors', '-fsyntax-only', '-x', 'c++', '-'],
      '#include <memory>\nint main() { auto a = std::make_unique<int>(1); auto b = a; }\n');
    if (copy.status === null || copy.status === 0) throw new Error('Expected unique_ptr copy to be rejected.');
    fs.writeFileSync(reportFile, JSON.stringify({
      standard: 'c++17', compiler: version.stdout.split(/\r?\n/)[0], examples: results, copyRejected: true,
    }, null, 2) + '\n');
    console.log('Compiled and ran ' + results.length + ' examples; unique_ptr copy rejected.');
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
}
