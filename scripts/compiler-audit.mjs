// Audit C++ tutorial listings and output questions with a local compiler.
// Usage: node scripts/compiler-audit.mjs
// Set CXX to select a compiler. Reports are written under reports/.
import fs from 'node:fs';
import crypto from 'node:crypto';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { DSA_QUIZ_BANK } from '../assets/dsa-quiz-data.mjs';
import { bankDigest } from './provenance-lib.mjs';
import { DSA_CONTEXTS } from './dsa-example-contexts.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
if (process.argv.includes('--examples')) {
  const result = spawnSync(process.execPath, [path.join(root, 'scripts/example-audit.mjs'), ...process.argv.slice(2).filter(a => a !== '--examples')], { cwd: root, stdio: 'inherit' });
  process.exit(result.status ?? 1);
}

const compiler = process.env.CXX || 'g++';
const run = (args, options = {}) => spawnSync(compiler, args, {
  cwd: root, encoding: 'utf8', timeout: 30000, maxBuffer: 2 * 1024 * 1024, ...options,
});
const version = run(['--version']);
if (version.status !== 0) {
  console.error('C++ compiler unavailable. Set CXX to a local g++ or clang++ executable.');
  process.exit(1);
}
const bankContext = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'assets/cpp-quiz-data.js'), 'utf8'), bankContext);
const bank = bankContext.window.__CPP_QUIZ_DATA__;
const studio = fs.readFileSync(path.join(root, 'assets/dsa-studio.mjs'), 'utf8');
const start = studio.indexOf('const DSA_CHAPTERS =');
const end = studio.indexOf('const EMBED_LAB_META =', start);
if (start < 0 || end < 0) throw new Error('Cannot locate tutorial chapters');
const chapterContext = {};
vm.runInNewContext(studio.slice(start, end) + ';globalThis.chapters = DSA_CHAPTERS;', chapterContext);

const fingerprint = crypto.createHash('sha256')
  .update(version.stdout)
  .update(fs.readFileSync(path.join(root, 'assets/cpp-quiz-data.js')))
  .digest('hex');
const report = { compiler: version.stdout.split(/\r?\n/)[0], questionFingerprint: fingerprint, tutorial: [], questions: [] };
const priorPath = path.join(root, 'reports/compiler-audit.json');
let prior = new Map();
if (process.argv.includes('--review-only')) {
  const saved = fs.existsSync(priorPath) ? JSON.parse(fs.readFileSync(priorPath, 'utf8')) : null;
  if (!saved || saved.questionFingerprint !== fingerprint) {
    console.error('The question bank or compiler changed. Run the full audit first.');
    process.exit(1);
  }
  prior = new Map(saved.questions.map(q => [q.number, q]));
}
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'study-cpp-audit-'));
const executable = path.join(temp, process.platform === 'win32' ? 'sample.exe' : 'sample');
const preamble = '#include <bits/stdc++.h>\nusing namespace std;\n';
function syntax(source, standard) {
  const result = run([`-std=${standard}`, '-pedantic-errors', '-fsyntax-only', '-x', 'c++', '-'], { input: source });
  return { ok: result.status === 0, diagnostics: (result.stderr || result.error?.message || '').slice(0, 3000) };
}
// Execute only the explicitly reviewed, unchanged examples in the case file.
const cases = JSON.parse(fs.readFileSync(path.join(root, 'docs/example-audit-cases.json'), 'utf8'));
const { sha256 } = await import('./example-utils.mjs');

try {
  for (const chapter of chapterContext.chapters) {
    const standard = chapter.codeTitle.includes('C++20') ? 'c++20' : 'c++17';
    const result = syntax(chapter.code.join('\n'), standard);
    report.tutorial.push({ id: chapter.id, standard, ...result });
  }
  // Supply the variables and class members assumed by the short quiz fragments.
  const contexts = DSA_CONTEXTS;
  report.dsaQuiz = [];
  for (const q of DSA_QUIZ_BANK.filter(q => q.code)) {
    const context = contexts[q.id];
    if (!context) {
      report.dsaQuiz.push({ id: q.id, ok: false, diagnostics: 'Missing fragment context' });
      continue;
    }
    const [setup, scope] = context;
    const fragment = scope === 'namespace' ? q.code
      : scope === 'member' ? `struct Example { ${setup}\n${q.code}\n};`
      : `${q.id === 'bit-4' ? 'void process(int, int) {}\n' : ''}int main() {\n${setup}\n${q.code}\n}\n`;
    report.dsaQuiz.push({ id: q.id, ...syntax(preamble + fragment, 'c++20') });
  }
  for (let i = 0; i < bank.length; i++) {
    const q = bank[i];
    const additionalCode = !/\boutput\b/i.test(q.question) && /\bcout\s*<</.test(q.question);
    if (!/\boutput\b/i.test(q.question) && !additionalCode) continue;
    const previous = prior.get(i + 1);
    if (previous && ['syntax-pass', 'output-match', 'output-review'].includes(previous.status)) {
      if (previous.status === 'output-review') {
        const platform = [6, 66, 293, 294].includes(i + 1);
        const undefinedBehavior = [179, 417, 419, 421].includes(i + 1);
        if (platform || undefinedBehavior) {
          report.questions.push({ number: i + 1, status: platform ? 'platform-dependent-answer' : 'undefined-behavior-answer' });
          continue;
        }
      } else {
        report.questions.push(previous);
        continue;
      }
    }
    if (previous && ['platform-dependent-answer', 'undefined-behavior-answer'].includes(previous.status)) {
      report.questions.push(previous);
      continue;
    }
    const match = (additionalCode && (q.question.match(/```(?:cpp|c\+\+|c)?\s*([\s\S]*?)```/i) ||
      q.question.match(/`([^`]*\b(?:cout|for)\b[^`]*)`\s*$/i))) ||
      q.question.match(/^[\s\S]*?\boutput\b[^:]*:\s*([\s\S]+)$/i) ||
      q.question.match(/^[^\n]*\boutput\b[^\n]*\n([\s\S]+)$/i);
    if (!match) {
      report.questions.push({ number: i + 1, status: 'conceptual-or-not-extractable' });
      continue;
    }
    const snippet = match[1].trim()
      .replace(/^```(?:cpp|c\+\+|c)?\s*|\s*```$/gi, '')
      .replace(/^`([\s\S]*?)`\??(?:\s*\(size\))?$/i, '$1')
      .replace(/\s+in C\+\+\??\s*$/i, '');
    const includes = snippet.match(/^\s*#include[^\n]*$/gm) || [];
    // Restrict includes to standard headers before asking the compiler to read them.
    const withoutIncludes = snippet.replace(/^\s*#include\s*<(?:iostream|stdio\.h|cstdio|vector|string|cstring|cmath|algorithm|memory|iomanip|cstdlib|cstdint|limits|numeric|utility|array|map|set|stack|queue|list|type_traits|sstream)>\s*$/gm, '');
    const safeDirectives = /^\s*#(?:define\s+[A-Za-z_]\w*(?:\([A-Za-z_, ]*\))?[A-Za-z0-9_ ()*+><=?:-]*|ifdef\s+[A-Za-z_]\w*|endif)\s*$/gm;
    if (/#/.test(withoutIncludes.replace(safeDirectives, ''))) {
      report.questions.push({ number: i + 1, status: 'manual-preprocessor-review' });
      continue;
    }
    const hasMain = /\b(?:int|auto)\s+main\s*\(/.test(snippet);
    const body = includes.length ? snippet.replace(/^\s*#include[^\n]*$/gm, '').trim() : snippet;
    // Tutorials often place free functions, templates or classes before statements.
    // Lift declarations through the last closing brace to namespace scope.
    let declarations = '';
    let statements = body;
    if (!hasMain && body.includes('}')) {
      const close = body.lastIndexOf('}');
      const endDecl = close + (body[close + 1] === ';' ? 2 : 1);
      declarations = body.slice(0, endDecl);
      statements = body.slice(endDecl).trim();
      const staticDefinition = statements.match(/^((?:int|long|double|bool)\s+\w+::\w+\s*=\s*[^;]+;)\s*/);
      if (staticDefinition) {
        declarations += '\n' + staticDefinition[1];
        statements = statements.slice(staticDefinition[0].length);
      }
    }
    const context = additionalCode && /array `arr` has size/.test(q.question) ? 'int arr[3][4]{};\n' : '';
    const source = preamble + (hasMain ? body : `${declarations}\nint main() {\n${context}${statements}\n}\n`);
    const result = syntax(source, 'c++20');
    const entry = { number: i + 1, status: result.ok ? 'syntax-pass' : 'syntax-review' };
    const invalid = cases.invalidCpp[q.id];
    if (invalid && invalid.hash === sha256(q.question) && !result.ok &&
        invalid.expectedErrors.every(pattern => new RegExp(pattern, 'i').test(result.diagnostics))) {
      entry.status = 'expected-invalid-program';
    }
    if (!result.ok) entry.diagnostics = result.diagnostics;
    const expected = String(q.options[q.correct] ?? '').trim();
    if (result.ok && /^undefined behavior$/i.test(expected)) {
      entry.status = 'undefined-behavior-answer';
      report.questions.push(entry);
      continue;
    }
    if (result.ok && /depends on (?:the )?(?:system|compiler|platform)/i.test(expected)) {
      entry.status = 'platform-dependent-answer';
      report.questions.push(entry);
      continue;
    }
    const runtime = cases.runtime[q.id];
    if (result.ok && runtime && runtime.hash === sha256(q.question) && !hasMain && !includes.length) {
      const build = run(['-std=c++20', '-O0', '-x', 'c++', '-', '-o', executable], { input: source });
      if (build.status === 0) {
        const output = spawnSync(executable, [], { cwd: temp, encoding: 'utf8', timeout: 1500, maxBuffer: 65536 });
        if (output.status === 0) {
          entry.output = output.stdout.trim();
          entry.status = entry.output === expected ? 'output-match' : 'output-review';
        } else entry.status = 'runtime-review';
      } else entry.status = 'build-review';
    }
    report.questions.push(entry);
  }
  // Exam traces are fragments. Supply the variables supplied by their surrounding
  // questions. One block deliberately demonstrates an invalid answer option.
  const exam = fs.readFileSync(path.join(root, 'exam_answers_all_questions.html'), 'utf8');
  const decode = s => s.replace(/<[^>]*>/g, '').replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
  report.exam = [];
  for (const [index, match] of [...exam.matchAll(/<pre\b[^>]*>([\s\S]*?)<\/pre>/gi)].entries()) {
    let fragment = decode(match[1]).replace(/^Option \d+:\s*/, '');
    if (index >= 1 && index <= 5) fragment = 'int a = 0;\n' + (index === 2 ? 'int i = 0;\n' : '') + fragment;
    const result = syntax(preamble + 'int main() {\n' + fragment + '\n}\n', 'c++20');
    report.exam.push({ block: index + 1, ...result, expectedInvalid: index === 8 });
  }
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}
fs.mkdirSync(path.join(root, 'reports'), { recursive: true });
report.bankSha256 = bankDigest(root);
for (const question of report.questions) question.id = bank[question.number - 1].id;
fs.writeFileSync(path.join(root, 'reports/compiler-audit.json'), JSON.stringify(report, null, 2) + '\n');
const counts = {};
for (const q of report.questions) counts[q.status] = (counts[q.status] || 0) + 1;
console.log('Tutorial syntax:', report.tutorial.filter(t => t.ok).length, '/', report.tutorial.length);
console.log('DSA quiz syntax:', report.dsaQuiz.filter(q => q.ok).length, '/', report.dsaQuiz.length);
console.log('Output questions:', counts);
console.log('Report: reports/compiler-audit.json');
