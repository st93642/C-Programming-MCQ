import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bankDigest, buildReport, inventory } from './provenance-lib.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
if (process.argv.includes('--fingerprint')) {
  const id = process.argv[process.argv.indexOf('--fingerprint') + 1];
  const question = inventory(root).find(q => q.id === id);
  if (!question) throw new Error('Unknown question ID: ' + id);
  console.log(question.fingerprint);
  process.exit(0);
}
const reviews = read('docs/question-reviews.json');
const compiler = read('reports/compiler-audit.json');
const questions = buildReport(root, reviews, compiler);
const counts = {};
for (const q of questions) counts[q.status] = (counts[q.status] || 0) + 1;
const header = {
  description: 'Correctness review inventory. Compiler evidence describes only the recorded compiler check.',
  compilerEvidenceCurrent: compiler.bankSha256 === bankDigest(root),
  counts
};
const output = JSON.stringify(header, null, 2).slice(0, -2) +
  ',\n  "questions": [\n' + questions.map(q => '    ' + JSON.stringify(q)).join(',\n') + '\n  ]\n}\n';
const target = path.join(root, 'reports/question-provenance.json');
if (process.argv.includes('--write')) {
  fs.writeFileSync(target, output);
} else if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8').replace(/\r\n/g, '\n') !== output) {
  console.error('Question provenance report is out of date. Run npm run audit:questions -- --write');
  process.exitCode = 1;
}
console.log('Question review status', counts);
