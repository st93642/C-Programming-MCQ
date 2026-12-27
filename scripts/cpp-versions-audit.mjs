import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { decodeHtml, sha256 } from './example-utils.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(root, 'cpp-questions.html'), 'utf8');
const specs = {
  cpp17: { standard: 'c++17', output: '42 2 -1\n' },
  ranges: { standard: 'c++20', output: '1 6\n' },
  jthread: { standard: 'c++20', output: 'stopped\n' },
  coroutine: { standard: 'c++20', output: '1 2 \n' },
  expected: { standard: 'c++23', output: '4 zero overflow\n' }
};
const languageMacros = { 'c++17': '201703L', 'c++20': '202002L', 'c++23': '202302L' };
const rejected = {
  'concept-in-17': { standard: 'c++17', code: 'template<class T> concept C = true; int main() {}' },
  'expected-in-20': { standard: 'c++20', code: '#include <expected>\n#if !defined(__cpp_lib_expected) || __cpp_lib_expected < 202202L\n#error expected unavailable\n#endif\nint main() { std::expected<int, int> x(1); }' }
};
const examples = [...html.matchAll(/<pre data-version-example="([^"]+)"><code>([\s\S]*?)<\/code><\/pre>/g)]
  .map(([, id, code]) => ({ id, code: decodeHtml(code) }));
if (examples.length !== Object.keys(specs).length || new Set(examples.map(e => e.id)).size !== examples.length ||
    examples.some(e => !Object.hasOwn(specs, e.id))) throw new Error('Missing or duplicate version examples.');

const reportFile = path.join(root, 'reports/cpp-versions-audit.json');
if (process.argv.includes('--check')) {
  const report = JSON.parse(fs.readFileSync(reportFile, 'utf8'));
  if (JSON.stringify(report.flags) !== JSON.stringify(['-pthread']) ||
      Object.entries(languageMacros).some(([standard, value]) => report.languageMacros?.[standard] !== value) ||
      report.examples.length !== examples.length || report.rejections.length !== Object.keys(rejected).length ||
      examples.some(e => !report.examples.some(r => r.id === e.id && r.standard === specs[e.id].standard &&
        r.sha256 === sha256(e.code) && r.output === specs[e.id].output && r.status === 'passed')) ||
      Object.entries(rejected).some(([id, spec]) => !report.rejections.some(r => r.id === id &&
        r.standard === spec.standard && r.sha256 === sha256(spec.code) && r.rejected === true))) {
    throw new Error('Version audit is stale. Run npm run audit:cpp-versions.');
  }
  console.log('Version example audit matches.');
} else {
  const compiler = process.env.CXX || 'g++';
  function run(args, input) {
    const result = spawnSync(compiler, args, { input, encoding: 'utf8', timeout: 30000 });
    if (result.error) throw result.error;
    return result;
  }
  const version = run(['--version']);
  if (version.status !== 0) throw new Error('C++ compiler unavailable.');
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'versions-module-'));
  const exe = path.join(temp, process.platform === 'win32' ? 'example.exe' : 'example');
  const results = [], rejections = [];
  try {
    const observedMacros = {};
    for (const [standard, expected] of Object.entries(languageMacros)) {
      const probe = run(['-std=' + standard, '-dM', '-E', '-x', 'c++', '-'], '');
      const value = probe.stdout.match(/^#define __cplusplus (\d+L)$/m)?.[1];
      if (probe.status !== 0 || value !== expected) throw new Error(standard + ': unexpected __cplusplus value.');
      observedMacros[standard] = value;
    }
    for (const example of examples) {
      const spec = specs[example.id];
      const build = run(['-std=' + spec.standard, '-pthread', '-Wall', '-Wextra', '-pedantic-errors',
        '-x', 'c++', '-', '-o', exe], example.code);
      if (build.status !== 0) throw new Error(example.id + ': ' + build.stderr);
      const output = spawnSync(exe, [], { encoding: 'utf8', timeout: 10000, cwd: temp });
      if (output.status !== 0 || output.stdout.replace(/\r\n/g, '\n') !== spec.output)
        throw new Error(example.id + ': unexpected output or exit status.');
      results.push({ id: example.id, standard: spec.standard, sha256: sha256(example.code),
        status: 'passed', output: spec.output });
    }
    for (const [id, spec] of Object.entries(rejected)) {
      const result = run(['-std=' + spec.standard, '-pthread', '-pedantic-errors', '-fsyntax-only', '-x', 'c++', '-'], spec.code);
      if (result.status === null || result.status === 0) throw new Error(id + ': expected compilation failure.');
      rejections.push({ id, standard: spec.standard, sha256: sha256(spec.code), rejected: true });
    }
    fs.writeFileSync(reportFile, JSON.stringify({ compiler: version.stdout.split(/\r?\n/)[0],
      flags: ['-pthread'], languageMacros: observedMacros, examples: results, rejections }, null, 2) + '\n');
    console.log('Compiled and ran ' + results.length + ' examples across three standards; rejected ' + rejections.length + ' invalid programs.');
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
}
