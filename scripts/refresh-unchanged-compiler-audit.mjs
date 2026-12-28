import fs from 'node:fs';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { bankDigest } from './provenance-lib.mjs';

const bankFile = 'assets/cpp-quiz-data.js';
const reportFile = 'reports/compiler-audit.json';
const git = (...args) => execFileSync('git', args, { maxBuffer: 20 * 1024 * 1024 });
const hash = data => crypto.createHash('sha256').update(data).digest('hex');
const original = git('show', 'HEAD:' + bankFile);
const report = JSON.parse(git('show', 'HEAD:' + reportFile));
const version = spawnSync(process.env.CXX || 'g++', ['--version']);
if (version.status !== 0 || report.questionFingerprint !== hash(Buffer.concat([version.stdout, original])) ||
    report.compiler !== version.stdout.toString().split(/\r?\n/)[0])
  throw new Error('Compiler or baseline bank changed. Run the full audit.');
const dependencies = ['scripts/compiler-audit.mjs', 'scripts/example-utils.mjs',
  'scripts/dsa-example-contexts.mjs', 'docs/example-audit-cases.json', 'assets/dsa-studio.mjs',
  'assets/dsa-quiz-data.mjs', 'exam_answers_all_questions.html'];
if (git('diff', 'HEAD', '--', ...dependencies).length)
  throw new Error('Audit inputs changed. Run the full audit.');
function bank(source) {
  const context = { window: {} };
  vm.runInNewContext(source.toString(), context);
  return context.window.__CPP_QUIZ_DATA__;
}
const before = bank(original), currentBytes = fs.readFileSync(bankFile), after = bank(currentBytes);
if (before.length !== after.length) throw new Error('Bank length changed. Run the full audit.');
const candidate = q => /\boutput\b/i.test(q.question) || /\bcout\s*<</.test(q.question);
for (let i = 0; i < before.length; i++) {
  const a = before[i], b = after[i];
  if (a.id !== b.id || (candidate(a) || candidate(b)) &&
      JSON.stringify([a.question, a.options, a.correct, a.type]) !== JSON.stringify([b.question, b.options, b.correct, b.type]))
    throw new Error('Audited question input changed at ' + a.id + '. Run the full audit.');
}
report.questionFingerprint = hash(Buffer.concat([version.stdout, currentBytes]));
report.bankSha256 = bankDigest(process.cwd());
fs.writeFileSync(reportFile, JSON.stringify(report, null, 2) + '\n');
console.log('Reused compiler evidence for unchanged examples.');
