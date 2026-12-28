// Runs only the test files whose inputs changed since they last passed.
// Passing state is "frozen" in .test-baseline.json (content hashes of each suite's inputs).
// Usage: node scripts/test-changed.mjs [--force]
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { runSuites } from './test-cache.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASELINE = path.join(ROOT, '.test-baseline.json');

// suite -> files/dirs whose content it depends on
const SUITES = {
  'scripts/labs-loader.test.mjs': ['scripts/labs-loader.test.mjs', 'assets/labs3d', 'assets/labs.js', 'labs.html'],
  'scripts/optimizer.test.mjs': [
    'scripts/optimizer.test.mjs', 'scripts/optimizer-cpp-audit.mjs', 'reports/optimizer-cpp-audit.json',
    'assets/labs3d/sim-optimizer.mjs', 'assets/labs3d/lab-optimizer.mjs',
    'assets/labs3d/boot3d.mjs', 'assets/labs.js', 'assets/labs.css', 'labs.html',
  ],
  'scripts/allocator.test.mjs': [
    'scripts/allocator.test.mjs', 'assets/labs3d/sim-allocator.mjs', 'assets/labs3d/lab-allocator.mjs',
    'assets/labs3d/boot3d.mjs', 'assets/labs.js', 'assets/labs.css', 'labs.html',
  ],
  'scripts/astar.test.mjs': [
    'scripts/astar.test.mjs', 'assets/labs3d/sim-astar.mjs', 'assets/labs3d/lab-astar.mjs',
    'assets/labs3d/boot3d.mjs', 'assets/labs.js', 'assets/labs.css', 'labs.html',
  ],
  'scripts/soc-investigation.test.mjs': [
    'scripts/soc-investigation.test.mjs', 'assets/soc-investigation-model.js',
    'assets/soc-investigation.js', 'assets/soc-guide.css', 'soc_analyst_guide.html',
  ],
  'scripts/dsa-kmp-exercise.test.mjs': [
    'scripts/dsa-kmp-exercise.test.mjs', 'assets/dsa-kmp-exercise.mjs', 'assets/dsa-kmp-practice.mjs',
    'assets/dsa-quiz-data.mjs', 'assets/dsa-studio.mjs', 'assets/dsa-page.css', 'dsa.html',
  ],
  'scripts/systems-vm.test.mjs': [
    'scripts/systems-vm.test.mjs', 'assets/systems-vm-model.js', 'assets/systems-vm.js',
    'assets/systems-pipeline.css', 'assets/css-quiz.js', 'computer-systems-structure-quiz.html',
  ],
  'scripts/systems-pipeline.test.mjs': [
    'scripts/systems-pipeline.test.mjs', 'assets/systems-pipeline-model.js', 'assets/systems-pipeline.js',
    'assets/systems-pipeline.css', 'assets/css-quiz.js', 'computer-systems-structure-quiz.html',
  ],
  'scripts/cpp-versions.test.mjs': [
    'scripts/cpp-versions.test.mjs', 'scripts/cpp-versions-audit.mjs', 'scripts/example-utils.mjs',
    'assets/cpp-version-features.js', 'cpp-questions.html', 'reports/cpp-versions-audit.json',
  ],
  'scripts/cpp-concurrency.test.mjs': [
    'scripts/cpp-concurrency.test.mjs', 'scripts/cpp-concurrency-audit.mjs', 'scripts/example-utils.mjs',
    'assets/cpp-concurrency-traces.js', 'cpp-questions.html', 'reports/cpp-concurrency-audit.json',
  ],
  'scripts/cpp-errors.test.mjs': [
    'scripts/cpp-errors.test.mjs', 'scripts/cpp-errors-audit.mjs', 'scripts/example-utils.mjs',
    'assets/cpp-unwind-traces.js', 'cpp-questions.html', 'reports/cpp-errors-audit.json',
  ],
  'scripts/cpp-algorithms.test.mjs': [
    'scripts/cpp-algorithms.test.mjs', 'scripts/cpp-algorithms-audit.mjs', 'scripts/example-utils.mjs',
    'assets/cpp-algorithm-traces.js', 'cpp-questions.html', 'reports/cpp-algorithms-audit.json',
  ],
  'scripts/cpp-templates.test.mjs': [
    'scripts/cpp-templates.test.mjs', 'scripts/cpp-templates-audit.mjs', 'scripts/example-utils.mjs',
    'cpp-questions.html', 'reports/cpp-templates-audit.json',
  ],
  'scripts/cpp-const.test.mjs': [
    'scripts/cpp-const.test.mjs', 'scripts/cpp-const-audit.mjs', 'scripts/example-utils.mjs',
    'cpp-questions.html', 'reports/cpp-const-audit.json',
  ],
  'scripts/cpp-ownership.test.mjs': [
    'scripts/cpp-ownership.test.mjs', 'scripts/cpp-ownership-audit.mjs', 'scripts/example-utils.mjs',
    'cpp-questions.html', 'reports/cpp-ownership-audit.json',
  ],
  'scripts/study-workflow.test.mjs': [
    'scripts/study-workflow.test.mjs', 'assets/study-flags.js', 'assets/study-backup.js',
    'assets/study-paths.js', 'assets/dsa-studio.mjs', 'assets/dsa-quiz-data.mjs',
    'assets/cpp-quiz-data.js', 'labs.html',
  ],
  'scripts/example-audit.test.mjs': [
    'scripts/example-audit.test.mjs', 'scripts/example-audit.mjs', 'scripts/example-utils.mjs',
    'scripts/dsa-example-contexts.mjs', 'scripts/compiler-audit.mjs', 'docs/example-audit-cases.json',
    'assets/cpp-quiz-data.js', 'assets/dsa-studio.mjs', 'assets/dsa-quiz-data.mjs',
    'exam_answers_all_questions.html', 'labs.html', 'reports/example-audit.json',
  ],
  'scripts/provenance.test.mjs': [
    'scripts/provenance.test.mjs', 'scripts/provenance-lib.mjs', 'scripts/question-provenance.mjs',
    'assets/cpp-quiz-data.js', 'assets/css-quiz-data.js', 'assets/dsa-quiz-data.mjs',
    'exam_answers_all_questions.html', 'docs/question-reviews.json',
    'reports/compiler-audit.json', 'reports/question-provenance.json',
  ],
  'scripts/test-cache.test.mjs': ['scripts/test-cache.test.mjs'],
  'scripts/quiz-progress.test.mjs': ['scripts/quiz-progress.test.mjs', 'assets/quiz-progress.js', 'assets/cpp-quiz-data.js', 'assets/css-quiz-data.js'],
  'scripts/exam-content.test.mjs': ['scripts/exam-content.test.mjs', 'exam_answers_all_questions.html'],
  'scripts/dsa-content.test.mjs': ['scripts/dsa-content.test.mjs', 'assets/dsa-quiz-data.mjs'],
  'scripts/question-audit.test.mjs': ['scripts/question-audit.test.mjs', 'assets/cpp-quiz-data.js'],
  'scripts/quiz-common.test.mjs': ['scripts/quiz-common.test.mjs', 'assets/quiz-common.js'],
  'scripts/server.test.mjs': [
    'scripts/server.test.mjs', 'server.js', 'package.json', 'bun.lock',
    'index.html', 'labs.html', 'dsa.html', 'assets/theme.css', 'LICENSE',
    'cpp-questions.html', 'computer-systems-structure-quiz.html', 'exam_answers_all_questions.html', 'soc_analyst_guide.html',
    'node_modules/express/package.json', 'node_modules/three/package.json',
    'node_modules/three/build/three.module.js',
    'node_modules/three/examples/jsm/controls/OrbitControls.js',
  ],
  'scripts/labs3d.test.mjs': [
    'scripts/labs3d.test.mjs',
    'assets/labs3d',
    'assets/dsa-quiz-data.mjs',
    'assets/dsa-studio.mjs',
    'assets/soc-triage.mjs', 'assets/soc-triage.js',
  ],
};

const force = process.argv.includes('--force');
let baseline = {};
try {
  if (fs.existsSync(BASELINE)) baseline = JSON.parse(fs.readFileSync(BASELINE, 'utf8'));
  if (!baseline || typeof baseline !== 'object' || Array.isArray(baseline)) baseline = {};
} catch {
  console.warn('Ignoring unreadable test cache');
  baseline = {};
}

const ok = runSuites(ROOT, SUITES, baseline, suite =>
  spawnSync(process.execPath, ['--test', suite], { cwd: ROOT, stdio: 'inherit' }).status,
  console.log, force);
fs.writeFileSync(BASELINE, JSON.stringify(baseline, null, 2) + '\n');
process.exit(ok ? 0 : 1);
