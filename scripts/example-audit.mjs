import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { DSA_QUIZ_BANK } from '../assets/dsa-quiz-data.mjs';
import { DSA_CONTEXTS } from './dsa-example-contexts.mjs';
import { sha256, htmlBlocks, cppFragment, wrapCpp } from './example-utils.mjs';
import { createToolchain } from './compiler-toolchain.mjs';
import { classifiedSource } from './example-context.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const files = [
  'assets/cpp-quiz-data.js', 'assets/dsa-studio.mjs', 'assets/dsa-quiz-data.mjs',
  'exam_answers_all_questions.html', 'labs.html', 'docs/example-audit-cases.json',
  'scripts/example-audit.mjs', 'scripts/example-utils.mjs', 'scripts/dsa-example-contexts.mjs',
  'scripts/compiler-toolchain.mjs', 'scripts/example-context.mjs', 'docs/example-classifications.json',
];
const fingerprints = Object.fromEntries(files.map(file => [file, sha256(read(file))]));
const reportArg = process.argv.find(arg => arg.startsWith('--report='));
const reportFile = path.resolve(root, reportArg ? reportArg.slice(9) : 'reports/example-audit.json');
if (process.argv.includes('--check')) {
  const saved = fs.existsSync(reportFile) ? JSON.parse(fs.readFileSync(reportFile, 'utf8')) : null;
  if (!saved || JSON.stringify(saved.fingerprints) !== JSON.stringify(fingerprints) || saved.failures.length) {
    console.error('Example audit is missing, stale or has failed required checks. Run the audit.');
    process.exit(1);
  }
  console.log('Example audit fingerprints match.');
  process.exit(0);
}
const toolchain = createToolchain();
const run = (args, options = {}) => toolchain.run(args, { cwd: root, ...options });
const version = run(['--version']);
if (version.status !== 0) throw new Error('Compiler unavailable. Set CXX to a GCC or Clang C++ executable.');
const compilerVersion = version.stdout.split(/\r?\n/)[0];
const previous = process.argv.includes('--reuse') && fs.existsSync(reportFile)
  ? JSON.parse(fs.readFileSync(reportFile, 'utf8')) : null;
const cached = new Map(previous?.compiler === compilerVersion &&
  previous.platform === process.platform && previous.arch === process.arch &&
  (JSON.stringify(previous.toolchain) === JSON.stringify(toolchain.description) ||
   (!previous.toolchain && !process.env.CXX_WSL_DISTRO))
  ? previous.entries.map(entry => [entry.id, entry]) : []);
const cases = JSON.parse(read('docs/example-audit-cases.json'));
const classifications = JSON.parse(read('docs/example-classifications.json'));
const preamble = ['iostream', 'cstdio', 'cstdlib', 'vector', 'string', 'cstring', 'cmath',
  'algorithm', 'memory', 'utility', 'cstdint', 'limits', 'iomanip', 'numeric', 'array',
  'map', 'set', 'stack', 'queue', 'list', 'type_traits', 'sstream', 'tuple', 'mutex']
  .map(h => '#include <' + h + '>\n').join('') + 'using namespace std;\n';
const preamble20 = '#include <ranges>\n#include <bit>\n#include <span>\n' + preamble;
const entries = [], failures = [];
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'study-examples-'));
const exe = path.join(temp, process.platform === 'win32' && !process.env.CXX_WSL_DISTRO ? 'sample.exe' : 'sample');
function check(location, snippet, standard, context, code, expected = {}) {
  const source = expected.complete ? code :
    (standard === 'c++23' ? '#include <expected>\n' : '') +
    (standard !== 'c++17' ? preamble20 : preamble) + code;
  const sourceHash = sha256(source);
  const kind = expected.errors ? 'intentionally-invalid' : location.group === 'tutorial' ? 'complete-listing' : 'contextual-fragment';
  const prior = cached.get(location.id);
  if (prior?.sourceHash === sourceHash && prior.standard === standard &&
      ((prior.outcome === 'syntax-pass' && !expected.errors && expected.output === undefined) ||
       (prior.outcome === 'output-match' && prior.expectedOutput === expected.output &&
        (prior.inputHash || sha256('')) === sha256(expected.input || '')) ||
       (prior.outcome === 'expected-error' &&
        JSON.stringify(prior.expectedErrors) === JSON.stringify(expected.errors)))) {
    const reused = { ...location, hash: sha256(snippet), standard, context, kind, sourceHash, outcome: prior.outcome };
    for (const field of ['diagnostics', 'expectedErrors', 'expectedOutput', 'output', 'inputHash'])
      if (prior[field] !== undefined) reused[field] = prior[field];
    entries.push(reused);
    return;
  }
  const result = run(['-std=' + standard, '-pedantic-errors', '-fsyntax-only', '-x', 'c++', '-'], { input: source });
  const entry = { ...location, hash: sha256(snippet), standard, context,
    kind,
    sourceHash: sha256(source), outcome: result.status === 0 ? 'syntax-pass' : 'syntax-review' };
  const diagnostic = (result.stderr || result.error?.message || '').slice(0, 3000);
  if (result.status !== 0) entry.diagnostics = diagnostic;
  if (expected.errors) {
    entry.expectedErrors = expected.errors;
    const matched = result.status !== null && result.status !== 0 &&
      expected.errors.every(pattern => new RegExp(pattern, 'i').test(diagnostic));
    entry.outcome = matched ? 'expected-error' : 'expected-error-mismatch';
    if (!matched) failures.push(location.id);
  } else if (result.status !== 0) failures.push(location.id);
  if (expected.output !== undefined && result.status === 0) {
    const build = run(['-std=' + standard, '-O0', '-x', 'c++', '-', '-o', exe], { input: source });
    const execution = build.status === 0
      ? toolchain.execute(exe, { cwd: temp, input: expected.input || '', timeout: 1500, maxBuffer: 65536 }) : null;
    entry.expectedOutput = expected.output;
    if (expected.input) entry.inputHash = sha256(expected.input);
    entry.output = execution?.stdout?.trim() ?? null;
    entry.outcome = execution?.status === 0 && entry.output === expected.output ? 'output-match' : 'output-review';
    if (entry.outcome !== 'output-match') failures.push(location.id);
  } else if (expected.output !== undefined) failures.push(location.id);
  entries.push(entry);
}
function classified(location, snippet, spec, question = false) {
  if (!spec || spec.hash !== sha256(snippet)) {
    failures.push(location.id);
    throw new Error('Missing or stale classification for ' + location.id);
  }
  if (spec.kind !== 'compile') {
    entries.push({ ...location, hash: spec.hash, kind: spec.kind,
      outcome: 'classified-' + spec.kind, reason: spec.reason });
    return;
  }
  if (spec.platform && toolchain.description.targetOS !== 'linux' &&
      !(spec.platform === 'posix' && toolchain.description.targetOS === 'darwin')) {
    entries.push({ ...location, hash: spec.hash, kind: 'platform-limitation',
      outcome: 'classified-platform-limitation', reason: spec.reason });
    return;
  }
  let code = spec.code || snippet;
  if (question && spec.extract === 'fence') {
    const match = snippet.match(/```\s*([\s\S]*?)\s*```/);
    if (!match) throw new Error('Missing fence: ' + location.id);
    code = match[1];
  } else if (question && spec.extract === 'lines') code = snippet.split('\n').slice(1).join('\n');
  const standard = spec.standard || 'c++20';
  check(location, snippet, standard, { scope: spec.scope, setup: spec.setup || '',
    reason: spec.reason, platform: spec.platform }, classifiedSource(code, spec),
    { complete: spec.scope === 'complete', errors: spec.errors, output: spec.output, input: spec.input, required: true });
}
function manual(location, snippet, reason) {
  entries.push({ ...location, hash: sha256(snippet), kind: 'illustration-or-unresolved', outcome: 'manual-review', reason });
  failures.push(location.id);
}
function wrap(fragment, scope, setup = '', close = '') {
  if (scope === 'main') return 'int main() {\n' + setup + '\n' + fragment + '\n}\n';
  if (scope === 'member') return 'struct Example {\n' + setup + '\npublic:\n' + fragment + '\n};\n';
  return setup + '\n' + fragment + '\n' + close;
}
try {
  const studio = read('assets/dsa-studio.mjs');
  const start = studio.indexOf('const DSA_CHAPTERS =');
  const end = studio.indexOf('const EMBED_LAB_META =', start);
  if (start < 0 || end < 0) throw new Error('Cannot locate tutorial chapters');
  const context = {};
  vm.runInNewContext(studio.slice(start, end) + ';globalThis.chapters = DSA_CHAPTERS;', context);
  for (const chapter of context.chapters) {
    const code = chapter.code.join('\n');
    const standard = chapter.codeTitle.includes('C++20') ? 'c++20' : 'c++17';
    check({ group: 'tutorial', id: chapter.id, file: 'assets/dsa-studio.mjs', location: chapter.codeTitle },
      code, standard, 'Complete listing as displayed', code, { required: true, complete: true });
  }
  for (const q of DSA_QUIZ_BANK.filter(q => q.code)) {
    const loc = { group: 'dsa-quiz', id: q.id, file: 'assets/dsa-quiz-data.mjs', location: q.id };
    const spec = DSA_CONTEXTS[q.id];
    if (!spec) { manual(loc, q.code, 'Missing context'); failures.push(q.id); continue; }
    const [setup, scope] = spec;
    const extra = q.id === 'bit-4' ? 'void process(int, int) {}\n' : '';
    check(loc, q.code, 'c++20', { scope: scope || 'main', setup: extra + setup },
      extra + wrap(q.code, scope || 'main', setup), { required: true });
  }
  const cpp = { window: {} };
  vm.runInNewContext(read('assets/cpp-quiz-data.js'), cpp);
  for (const q of cpp.window.__CPP_QUIZ_DATA__) {
    const classification = classifications.cpp[q.id];
    if (classification) {
      if (classification.answerHash !== sha256(JSON.stringify([q.options, q.correct])))
        throw new Error('Changed answer for ' + q.id);
      classified({ group: 'cpp-quiz', id: q.id, file: 'assets/cpp-quiz-data.js', location: q.id },
        q.question, classification, true);
      continue;
    }
    if (!/\b(?:cout|cin|printf|scanf|sizeof)\b|```|\b(?:int|auto|const|double|void|char|struct|class)\s+[A-Za-z_]\w*\s*[=;({]/.test(q.question) &&
        !/\boutput\b/i.test(q.question)) continue;
    const loc = { group: 'cpp-quiz', id: q.id, file: 'assets/cpp-quiz-data.js', location: q.id };
    const answer = typeof q.correct === 'number' ? q.options[q.correct] : '';
    if (/^undefined behavior$/i.test(answer)) loc.interpretation = 'undefined behavior';
    else if (/depends on (?:the )?(?:system|compiler|platform)/i.test(answer)) loc.interpretation = 'platform dependent';
    const fragment = cppFragment(q.question);
    if (!fragment || !/[;{}]|<<|>>/.test(fragment)) {
      manual(loc, q.question, 'Conceptual prompt or fragment could not be extracted');
      continue;
    }
    const special = cases.cppContext?.[q.id];
    if (special && special.hash !== sha256(q.question)) {
      manual(loc, fragment, 'Pinned context changed'); failures.push(q.id); continue;
    }
    const wrapped = wrapCpp(fragment, special?.setup || '');
    if (!wrapped) { manual(loc, fragment, 'Preprocessor directives need review'); continue; }
    const runtime = cases.runtime[q.id], invalid = cases.invalidCpp[q.id];
    const pin = runtime || invalid;
    if (pin && pin.hash !== sha256(q.question)) {
      manual(loc, fragment, 'Pinned case changed'); failures.push(q.id); continue;
    }
    if (runtime && q.options[q.correct] !== runtime.expected) {
      manual(loc, fragment, 'Pinned answer changed'); failures.push(q.id); continue;
    }
    const expected = runtime ? { output: runtime.expected } : invalid ? { errors: invalid.expectedErrors } : {};
    const headers = (special?.headers || []).map(h => '#include <' + h + '>\n').join('');
    check(loc, fragment, 'c++20', wrapped.context + (headers ? ' Headers: ' + headers : ''),
      headers + wrapped.code, expected);
  }
  for (const [file, group, specs] of [
    ['exam_answers_all_questions.html', 'exam', cases.exam], ['labs.html', 'lab', cases.lab],
  ]) {
    const blocks = htmlBlocks(read(file), 'pre');
    const ord = {};
    blocks.forEach((block, index) => {
      const n = ord[block.id] = (ord[block.id] || 0) + 1;
      const key = group === 'exam' ? block.id + '/' + n : String(index + 1);
      const loc = { group, id: group + ':' + key, file, location: 'line ' + block.line };
      const spec = specs[key];
      if (!spec) {
        const classification = group === 'lab' ? classifications.lab[index + 1] : null;
        if (classification) classified(loc, block.text, classification);
        else manual(loc, block.text, 'No reviewed compilation context');
        return;
      }
      if (spec.hash !== sha256(block.text)) {
        manual(loc, block.text, 'Pinned fragment changed'); failures.push(loc.id); return;
      }
      const body = group === 'exam' ? block.text.replace(/^Option \d+:\s*/, '') : block.text;
      const code = spec.className
        ? 'struct ' + spec.className + ' {\n' + spec.setup + '\npublic:\n' + body + '\n};\n'
        : wrap(body, spec.scope, spec.setup, spec.close);
      const headers = (spec.headers || []).map(h => '#include <' + h + '>\n').join('');
      check(loc, block.text, spec.standard, { scope: spec.scope, setup: spec.setup,
        close: spec.close || '', className: spec.className, headers: spec.headers },
        headers + code,
        spec.expectedError ? { errors: [spec.expectedError] } : { required: true });
    });
  }
  // Inline lab code often names a type or command. Record these references for manual review.
  const labHtml = read('labs.html').replace(/<pre\b[^>]*>[\s\S]*?<\/pre>/gi,
    s => s.replace(/[^\n]/g, ' '));
  const inline = htmlBlocks(labHtml, 'code');
  if (inline.length !== classifications.inline.length) throw new Error('Inline classification count changed.');
  inline.forEach((block, index) => classified({
    group: 'lab-inline', id: 'lab-inline:' + (index + 1), file: 'labs.html', location: 'line ' + block.line,
  }, block.text, { ...classifications.inline[index], kind: 'reference' }));
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}
const counts = {};
for (const entry of entries) counts[entry.outcome] = (counts[entry.outcome] || 0) + 1;
const report = { compiler: compilerVersion, platform: process.platform, arch: process.arch, toolchain: toolchain.description,
  fingerprints, counts, failures, entries };
fs.writeFileSync(reportFile, JSON.stringify(report, null, 2) + '\n');
console.log('Example audit', counts, 'required failures', failures.length);
if (failures.length) process.exitCode = 1;
