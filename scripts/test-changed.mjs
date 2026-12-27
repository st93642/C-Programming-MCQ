// Runs only the test files whose inputs changed since they last passed.
// Passing state is "frozen" in .test-baseline.json (content hashes of each suite's inputs).
// Usage: node scripts/test-changed.mjs [--force]
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASELINE = path.join(ROOT, '.test-baseline.json');

// suite -> files/dirs whose content it depends on
const SUITES = {
  'scripts/quiz-progress.test.mjs': ['scripts/quiz-progress.test.mjs', 'assets/quiz-progress.js', 'assets/cpp-quiz-data.js', 'assets/css-quiz-data.js'],
  'scripts/exam-content.test.mjs': ['scripts/exam-content.test.mjs', 'exam_answers_all_questions.html'],
  'scripts/dsa-content.test.mjs': ['scripts/dsa-content.test.mjs', 'assets/dsa-quiz-data.mjs'],
  'scripts/question-audit.test.mjs': ['scripts/question-audit.test.mjs', 'assets/cpp-quiz-data.js'],
  'scripts/quiz-common.test.mjs': ['scripts/quiz-common.test.mjs', 'assets/quiz-common.js'],
  'scripts/server.test.mjs': [
    'scripts/server.test.mjs', 'server.js', 'package.json', 'bun.lock',
    'index.html', 'labs.html', 'dsa.html', 'assets/theme.css', 'LICENSE',
    'node_modules/express/package.json', 'node_modules/three/package.json',
    'node_modules/three/build/three.module.js',
    'node_modules/three/examples/jsm/controls/OrbitControls.js',
  ],
  'scripts/labs3d.test.mjs': [
    'scripts/labs3d.test.mjs',
    'assets/labs3d',
    'assets/dsa-quiz-data.mjs',
    'assets/dsa-studio.mjs',
    'assets/soc-triage.mjs',
  ],
};

function listFiles(rel) {
  const abs = path.join(ROOT, rel);
  if (!fs.existsSync(abs)) return [];
  if (fs.statSync(abs).isFile()) return [rel];
  return fs
    .readdirSync(abs, { withFileTypes: true })
    .flatMap((d) => listFiles(path.posix.join(rel, d.name)))
    .sort();
}

function hashInputs(inputs) {
  const h = crypto.createHash('sha256').update(process.version).update('\0');
  for (const rel of inputs.flatMap(listFiles)) {
    h.update(rel).update('\0').update(fs.readFileSync(path.join(ROOT, rel), 'utf8').replace(/\r\n/g, '\n')).update('\0');
  }
  return h.digest('hex');
}

const force = process.argv.includes('--force');
const baseline = fs.existsSync(BASELINE) ? JSON.parse(fs.readFileSync(BASELINE, 'utf8')) : {};
let failed = false;

for (const [suite, inputs] of Object.entries(SUITES)) {
  const hash = hashInputs(inputs);
  if (!force && baseline[suite] === hash) {
    console.log(`skip  ${suite} (unchanged since last pass)`);
    continue;
  }
  console.log(`run   ${suite}`);
  const r = spawnSync(process.execPath, ['--test', suite], { cwd: ROOT, stdio: 'inherit' });
  if (r.status === 0) {
    baseline[suite] = hash;
  } else {
    delete baseline[suite];
    failed = true;
  }
}

fs.writeFileSync(BASELINE, JSON.stringify(baseline, null, 2) + '\n');
process.exit(failed ? 1 : 0);
