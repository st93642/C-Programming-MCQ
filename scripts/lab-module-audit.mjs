import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createToolchain } from './compiler-toolchain.mjs';
import { classifiedSource } from './example-context.mjs';
import { decodeHtml, sha256 } from './example-utils.mjs';
import { labExampleInventory } from './lab-example-inventory.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const cases = JSON.parse(read('docs/lab-example-cases.json'));
const lab = labExampleInventory(root);
const moduleNames = ['cpp', 'const', 'template', 'algorithm', 'error', 'concurrency', 'version'];
const reports = ['ownership', 'const', 'templates', 'algorithms', 'errors', 'concurrency', 'versions'];
const moduleReports = Object.fromEntries(reports.map(name => [name, JSON.parse(read('reports/cpp-' + name + '-audit.json'))]));
const modules = [...read('cpp-questions.html').matchAll(/<pre\b[^>]*data-(cpp|const|template|algorithm|error|concurrency|version)-example="([^"]+)"[^>]*><code>([\s\S]*?)<\/code><\/pre>/g)]
  .map(([, group, id, body]) => {
    const report = moduleReports[reports[moduleNames.indexOf(group)]];
    const evidence = report.examples.find(e => e.id === id);
    const code = decodeHtml(body);
    if (!evidence || evidence.sha256 !== sha256(code)) throw new Error('Stale module evidence: ' + group + '/' + id);
    return { id: group + '/' + id, code, hash: sha256(code), standard: evidence.standard || report.standard,
      output: evidence.output, exitCode: evidence.exitCode ?? 0 };
  });
if (Object.keys(cases).length !== lab.length || modules.length !==
    Object.values(moduleReports).reduce((n, r) => n + r.examples.length, 0))
  throw new Error('Example inventory count changed.');
for (const item of lab) if (cases[item.id]?.hash !== item.hash) throw new Error('Stale lab case: ' + item.id);

const files = ['cpp-questions.html', 'docs/lab-example-cases.json', 'scripts/lab-module-audit.mjs',
  'scripts/lab-example-inventory.mjs', 'scripts/compiler-toolchain.mjs', 'scripts/example-context.mjs',
  'scripts/example-utils.mjs', ...reports.map(name => 'reports/cpp-' + name + '-audit.json'),
  ...new Set(lab.map(x => x.file))];
const fingerprints = Object.fromEntries(files.map(file => [file, sha256(read(file))]));
const reportArg = process.argv.find(arg => arg.startsWith('--report='));
const reportFile = path.resolve(root, reportArg ? reportArg.slice(9) : 'reports/lab-module-audit.json');
if (process.argv.includes('--check')) {
  const saved = JSON.parse(fs.readFileSync(reportFile, 'utf8'));
  if (JSON.stringify(saved.fingerprints) !== JSON.stringify(fingerprints) || saved.failures.length)
    throw new Error('Lab and module audit is stale or failed.');
  console.log('Lab and module audit fingerprints match.');
  process.exit(0);
}

const toolchain = createToolchain();
const version = toolchain.run(['--version']);
if (version.status !== 0) throw new Error('C++ compiler unavailable.');
const compiler = version.stdout.split(/\r?\n/)[0];
const previous = process.argv.includes('--reuse') && fs.existsSync(reportFile)
  ? JSON.parse(fs.readFileSync(reportFile, 'utf8')) : null;
const cached = new Map(previous?.compiler === compiler &&
  JSON.stringify(previous.toolchain) === JSON.stringify(toolchain.description)
  ? previous.entries.map(e => [e.group + '/' + e.id, e]) : []);
const headers = ['iostream', 'vector', 'string', 'algorithm', 'utility', 'tuple', 'memory', 'mutex',
  'thread', 'atomic', 'queue', 'stack', 'map', 'set', 'limits', 'cstring', 'cstdlib', 'cstdint',
  'cstdio', 'climits', 'stdexcept', 'type_traits', 'numeric', 'iomanip', 'functional'];
const preamble = headers.map(h => '#include <' + h + '>\n').join('') + 'using namespace std;\n';
const modern = '#include <concepts>\n#include <ranges>\n#include <span>\n';
const entries = [], failures = [];
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'study-lab-audit-'));
const exe = path.join(temp, process.platform === 'win32' && !process.env.CXX_WSL_DISTRO ? 'sample.exe' : 'sample');
try {
  for (const item of modules) {
    const prior = cached.get('module/' + item.id);
    if (prior?.outcome === 'output-match' && prior.hash === item.hash && prior.standard === item.standard &&
        prior.output === item.output && prior.exitCode === item.exitCode) {
      entries.push(prior);
      continue;
    }
    const build = toolchain.run(['-std=' + item.standard, '-pthread', '-pedantic-errors', '-x', 'c++', '-', '-o', exe],
      { input: item.code });
    const result = build.status === 0 ? toolchain.execute(exe, { input: '', timeout: 10000, cwd: temp }) : null;
    const output = result?.stdout?.replace(/\r\n/g, '\n') ?? null;
    const passed = result?.status === item.exitCode && output === item.output;
    entries.push({ group: 'module', id: item.id, hash: item.hash, standard: item.standard,
      outcome: passed ? 'output-match' : 'module-review', output, exitCode: result?.status ?? null,
      ...(!passed ? { diagnostics: (build.stderr || result?.stderr || '').slice(0, 3000) } : {}) });
    if (!passed) failures.push('module:' + item.id);
  }
  for (const item of lab) {
    const spec = cases[item.id], standard = spec.standard || 'c++20';
    const base = { group: 'lab-script', id: item.id, file: item.file, line: item.line,
      hash: item.hash, reason: spec.reason, kind: spec.kind };
    if (spec.kind !== 'compile') { entries.push({ ...base, outcome: 'classified-illustration' }); continue; }
    if (spec.platform && toolchain.description.targetOS !== 'linux' &&
        !(spec.platform === 'posix' && toolchain.description.targetOS === 'darwin')) {
      entries.push({ ...base, outcome: 'classified-platform-limitation' }); continue;
    }
    const source = spec.scope === 'complete' ? item.code :
      (standard === 'c++23' ? '#include <expected>\n' : '') +
      (standard !== 'c++17' ? modern : '') + preamble + classifiedSource(item.code, spec);
    const prior = cached.get('lab-script/' + item.id);
    if (prior && prior.sourceHash === sha256(source) && prior.standard === standard &&
        JSON.stringify(prior.context) === JSON.stringify(spec) &&
        ['syntax-pass', 'expected-error'].includes(prior.outcome)) {
      entries.push({ ...base, standard, context: spec, sourceHash: prior.sourceHash, outcome: prior.outcome });
      continue;
    }
    const build = toolchain.run(['-std=' + standard, '-pthread', '-pedantic-errors', '-fsyntax-only', '-x', 'c++', '-'],
      { input: source });
    const diagnostic = (build.stderr || build.error?.message || '').slice(0, 3000);
    const passed = spec.errors ? build.status !== null && build.status !== 0 &&
      spec.errors.every(pattern => new RegExp(pattern, 'i').test(diagnostic)) : build.status === 0;
    const outcome = passed ? (spec.errors ? 'expected-error' : 'syntax-pass') : 'syntax-review';
    entries.push({ ...base, standard, context: spec, sourceHash: sha256(source), outcome,
      ...(diagnostic && !passed ? { diagnostics: diagnostic } : {}) });
    if (!passed) failures.push(item.id);
  }
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}
const counts = {};
for (const entry of entries) counts[entry.outcome] = (counts[entry.outcome] || 0) + 1;
fs.writeFileSync(reportFile, JSON.stringify({ compiler, toolchain: toolchain.description,
  fingerprints, counts, failures, entries }, null, 2) + '\n');
console.log('Lab and module audit', counts, 'failures', failures);
if (failures.length) process.exitCode = 1;
