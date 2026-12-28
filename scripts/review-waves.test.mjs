import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

test('all JS-referenced cross-page HTML hash links resolve to real panel/element targets', () => {
  const htmlIds = new Map();
  const htmlFiles = [
    'index.html',
    'cpp-questions.html',
    'computer-systems-structure-quiz.html',
    'exam_answers_all_questions.html',
    'soc_analyst_guide.html',
    'dsa.html',
    'labs.html',
  ];

  for (const file of htmlFiles) {
    const html = readText(file);
    const ids = new Set();
    for (const m of html.matchAll(/\bid=["']([^"']+)["']/g)) {
      ids.add(m[1]);
    }
    htmlIds.set(file, ids);
  }

  const dsaStudio = readText('assets/dsa-studio.mjs');
  const guidedLabs = readText('assets/guided-labs.js');
  const dsaViews = new Set(['tutorial', 'animations', 'labs', 'quizzes']);

  const jsSources = [
    'assets/quiz-session.js',
    'assets/study-paths.js',
    'assets/quick-search-index.js',
    'assets/study-hub.js',
  ];

  const refRe = /['"`]([a-z0-9_-]+\.html(?:\?[^'"`#]*)?#([a-z0-9_-]+))['"`]/gi;
  let checked = 0;

  for (const rel of jsSources) {
    const src = readText(rel);
    for (const match of src.matchAll(refRe)) {
      const fullRef = match[1];
      const hash = match[2];
      const file = fullRef.split('#')[0].split('?')[0];
      assert.ok(htmlIds.has(file), `${rel}: unknown target HTML ${file} in ${fullRef}`);
      checked++;
      const existsStatic = htmlIds.get(file).has(hash);
      const existsDsaView = file === 'dsa.html' && dsaViews.has(hash) && htmlIds.get('dsa.html').has(`dsa-view-${hash}`);
      const existsDsaChapter = file === 'dsa.html' && dsaStudio.includes(`id: '${hash}'`);
      const existsDsaPractice = file === 'dsa.html' && hash === 'kmp-practice' && dsaStudio.includes(`id = '${hash}'`);
      const existsLabSlug = file === 'labs.html' && htmlIds.get('labs.html').has(`panel-${hash}`);
      const existsGuided = file === 'labs.html' && guidedLabs.includes(`'${hash}'`);
      assert.ok(
        existsStatic || existsDsaView || existsDsaChapter || existsDsaPractice || existsLabSlug || existsGuided,
        `${rel}: broken cross-page hash target "${fullRef}"`,
      );
    }
  }

  assert.ok(checked >= 50, `expected at least 50 JS cross-page hash links, checked ${checked}`);
});

test('study-hub does not falsely treat auto-saved empty quiz state as returning progress', () => {
  const studyHubSrc = readText('assets/study-hub.js');
  const fnStart = studyHubSrc.indexOf('function hasQuizAnswers(');
  const fnEnd = studyHubSrc.indexOf('function countFlaggedItems(');
  assert.ok(fnStart > 0 && fnEnd > fnStart, 'returning-progress helpers should exist');

  function evalHasReturning(storageObj) {
    const ctx = {
      state: { completed: { beginner: [false, false, false, false] } },
      localStorage: {
        getItem(k) {
          return Object.prototype.hasOwnProperty.call(storageObj, k) ? storageObj[k] : null;
        },
      },
      studyFlags: {
        read() {
          return { cpp: [], css: [], dsa: [] };
        },
      },
    };
    const snippet = `
      function countFlaggedItems() {
        var f = studyFlags.read();
        return f.cpp.length + f.css.length + f.dsa.length;
      }
      ${studyHubSrc.slice(fnStart, fnEnd)}
      hasReturningProgress();
    `;
    return vm.runInNewContext(snippet, ctx);
  }

  // Empty default auto-saved C/C++ quiz state (only timer/seed, zero answers)
  const emptyCppState = JSON.stringify({
    version: 2,
    seed: 123456,
    currentQuestion: 0,
    records: {},
    timeElapsed: 15,
    isTimerRunning: true,
    submitted: false,
  });
  assert.equal(
    evalHasReturning({ 'mcq-cpp-quiz-state-v1': emptyCppState }),
    false,
    'empty auto-saved quiz state must not trigger returning-user hero copy',
  );

  // Real answer in v2 records triggers returning progress
  const answeredCppState = JSON.stringify({
    version: 2,
    seed: 123456,
    records: { 'cpp-0001': { answer: 2, checked: false } },
  });
  assert.equal(
    evalHasReturning({ 'mcq-cpp-quiz-state-v1': answeredCppState }),
    true,
    'answered quiz state must trigger returning-user hero copy',
  );

  // Real DSA quiz answer triggers returning progress
  assert.equal(
    evalHasReturning({ 'dsa-quiz-progress-v1': JSON.stringify({ 'dsa-01': 1 }) }),
    true,
  );
  assert.equal(
    evalHasReturning({ 'dsa-quiz-progress-v1': '{}' }),
    false,
  );
});

test('all HTML pages forbid unsafe-inline in script-src and index.html defers backup bank loading', () => {
  const htmlFiles = [
    'index.html',
    'cpp-questions.html',
    'computer-systems-structure-quiz.html',
    'exam_answers_all_questions.html',
    'soc_analyst_guide.html',
    'dsa.html',
    'labs.html',
  ];

  for (const file of htmlFiles) {
    const html = readText(file);
    const m = html.match(/http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i);
    assert.ok(m, `${file} must declare CSP meta`);
    const scriptDirective = m[1].split(';').map((s) => s.trim()).find((s) => s.startsWith('script-src'));
    assert.ok(scriptDirective, `${file} must declare script-src`);
    assert.ok(
      !scriptDirective.includes('unsafe-inline'),
      `${file} script-src must not allow unsafe-inline: ${scriptDirective}`,
    );
  }

  const indexHtml = readText('index.html');
  assert.ok(
    !indexHtml.includes('assets/study-backup-banks.js'),
    'index.html should lazy-load study-backup-banks.js on demand instead of eagerly',
  );
});

test('importmap CSP hash normalizes LF and CRLF identically for dsa.html and labs.html', async () => {
  const { computeImportMapHash, buildExpectedCsp } = await import('./validate.mjs');
  for (const file of ['dsa.html', 'labs.html']) {
    const html = readText(file);
    const scriptMatch = html.match(/<script\s+type="importmap">([\s\S]*?)<\/script>/i);
    assert.ok(scriptMatch, `${file} must contain an inline importmap`);
    const lfContent = scriptMatch[1].replace(/\r\n?/g, '\n');
    const crlfContent = lfContent.replace(/\n/g, '\r\n');
    const crContent = lfContent.replace(/\n/g, '\r');

    const lfHash = computeImportMapHash(lfContent);
    const crlfHash = computeImportMapHash(crlfContent);
    const crHash = computeImportMapHash(crContent);
    assert.equal(crlfHash, lfHash, `${file} CRLF importmap hash must match LF hash`);
    assert.equal(crHash, lfHash, `${file} CR importmap hash must match LF hash`);

    const cspMatch = html.match(/http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i);
    assert.ok(cspMatch, `${file} must declare CSP meta`);
    const expectedLf = buildExpectedCsp({
      scripts: [{ attrs: new Map([['type', 'importmap']]), content: lfContent }]
    });
    const expectedCrlf = buildExpectedCsp({
      scripts: [{ attrs: new Map([['type', 'importmap']]), content: crlfContent }]
    });
    assert.equal(expectedCrlf, expectedLf);
    assert.equal(cspMatch[1], expectedLf, `${file} CSP must match LF/CRLF normalized importmap hash`);
  }
});

test('study-hub reads unfinished v1 and v2 quiz sessions for Home resume action and ignores submitted sessions', () => {
  const studyHubSrc = readText('assets/study-hub.js');
  const fnStart = studyHubSrc.indexOf('function hasSessionAnswer(');
  const fnEnd = studyHubSrc.indexOf('function hasActiveSession(');
  assert.ok(fnStart > 0 && fnEnd > fnStart, 'readUnfinishedSession helper should exist');

  function evalReadUnfinished(storageObj, bank) {
    const ctx = {
      localStorage: {
        getItem(k) {
          return Object.prototype.hasOwnProperty.call(storageObj, k) ? storageObj[k] : null;
        },
      },
      JSON,
      Array,
      Number,
      Object,
    };
    return vm.runInNewContext(`${studyHubSrc.slice(fnStart, fnEnd)}\nreadUnfinishedSession(${JSON.stringify(bank)});`, ctx);
  }

  const v2Session = JSON.stringify({
    version: 2,
    label: 'Arrays (10-question session)',
    questionIds: ['cpp-0001', 'cpp-0002', 'cpp-0003'],
    currentPos: 2,
    records: {
      'cpp-0001': { answer: 1, checked: true },
      'cpp-0002': { answer: [0, 2], checked: false }
    },
    submitted: false
  });
  const resCpp = evalReadUnfinished({ 'mcq-cpp-session-v1': v2Session }, 'cpp');
  assert.equal(resCpp.bankName, 'C/C++ Quiz');
  assert.equal(resCpp.label, 'Arrays (10-question session)');
  assert.equal(resCpp.answered, 2);
  assert.equal(resCpp.total, 3);
  assert.equal(resCpp.questionNumber, 3);
  assert.equal(resCpp.href, 'cpp-questions.html?session=resume');

  // Submitted session must not appear as unfinished
  const doneSession = JSON.stringify({
    version: 2,
    label: 'Done',
    questionIds: ['sys-0001'],
    currentPos: 0,
    records: { 'sys-0001': { answer: 0, checked: true } },
    submitted: true
  });
  assert.equal(evalReadUnfinished({ 'css-session-v1': doneSession }, 'css'), null);
});
