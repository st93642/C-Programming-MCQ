import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { sha256, cppFragment } from './example-utils.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const manifest = JSON.parse(read('docs/historical-output-mapping.json'));
const report = JSON.parse(read('reports/example-audit.json'));
const bank = { window: {} };
vm.runInNewContext(read('assets/cpp-quiz-data.js'), bank);
const questions = new Map(bank.window.__CPP_QUIZ_DATA__.map(q => [q.id, q]));
const results = new Map(report.entries.filter(e => e.group === 'cpp-quiz').map(e => [e.id, e]));
const entries = manifest.entries.map(row => {
  const q = questions.get(row.id), result = results.get(row.id);
  const valid = q && sha256(q.question) === row.questionHash &&
    sha256(cppFragment(q.question) || '') === row.fragmentHash &&
    sha256(JSON.stringify([q.options, q.correct])) === row.answerHash &&
    q.options[q.correct] === row.output && result?.outcome === 'output-match' &&
    result.output === row.output && result.expectedOutput === row.output;
  return { id: row.id, decision: row.decision, output: row.output,
    outcome: valid ? 'output-match' : 'review' };
});
const failures = entries.filter(e => e.outcome !== 'output-match').map(e => e.id);
const output = { baseline: manifest.baseline, compiler: report.compiler,
  fingerprints: Object.fromEntries(['docs/historical-output-mapping.json', 'assets/cpp-quiz-data.js',
    'reports/example-audit.json', 'scripts/example-history.mjs', 'scripts/example-utils.mjs']
    .map(file => [file, sha256(read(file))])), failures, entries };
const destination = path.join(root, 'reports/example-history.json');
if (process.argv.includes('--check')) {
  if (!fs.existsSync(destination) || JSON.stringify(JSON.parse(fs.readFileSync(destination, 'utf8'))) !== JSON.stringify(output))
    throw new Error('Historical comparison is stale. Run the example history audit.');
} else fs.writeFileSync(destination, JSON.stringify(output, null, 2) + '\n');
console.log('Historical output comparison', entries.length, 'failures', failures.length);
if (failures.length) process.exitCode = 1;
