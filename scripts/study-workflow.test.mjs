import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { DSA_QUIZ_BANK, DSA_TOPICS } from '../assets/dsa-quiz-data.mjs';

function setup() {
  const data = new Map();
  const storage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: (key) => data.delete(key),
  };
  const context = vm.createContext({ window: { localStorage: storage }, URL });
  for (const file of ['study-flags.js', 'study-backup.js', 'study-paths.js'])
    vm.runInContext(fs.readFileSync(new URL('../assets/' + file, import.meta.url), 'utf8'), context);
  return { ...context.window, storage };
}

test('guided links refer to existing chapters, labs, categories and quiz topics', () => {
  const { studyPaths } = setup();
  const studio = fs.readFileSync(new URL('../assets/dsa-studio.mjs', import.meta.url), 'utf8');
  const labs = fs.readFileSync(new URL('../labs.html', import.meta.url), 'utf8');
  const cpp = {};
  vm.runInNewContext(fs.readFileSync(new URL('../assets/cpp-quiz-data.js', import.meta.url), 'utf8'), { window: cpp });
  for (const path of Object.values(studyPaths)) {
    assert.equal(path.steps.length, 4);
    for (const step of path.steps) for (const [, href] of step.links) {
      const url = new URL(href, 'http://localhost/');
      const file = new URL('..' + url.pathname, import.meta.url);
      assert.ok(fs.existsSync(file), href);
      if (url.pathname === '/dsa.html' && url.hash.startsWith('#ch-'))
        assert.ok(studio.includes("id: '" + url.hash.slice(1) + "'"), href);
      if (url.pathname === '/labs.html')
        assert.ok(labs.includes('data-lab="' + url.hash.slice(1) + '"'), href);
      if (url.searchParams.has('category'))
        assert.ok(cpp.__CPP_QUIZ_DATA__.some((q) => q.category === url.searchParams.get('category')), href);
      if (url.searchParams.has('topic')) {
        assert.ok(DSA_TOPICS.some((t) => t.id === url.searchParams.get('topic')), href);
        assert.ok(DSA_QUIZ_BANK.some((q) => q.topic === url.searchParams.get('topic')), href);
      }
    }
  }
});

test('flags use bank IDs and backup rejects unsupported or malformed data', () => {
  const { studyFlags, studyBackup, storage } = setup();
  assert.equal(studyFlags.toggle('cpp', 'cpp-0001'), true);
  assert.equal(studyFlags.toggle('css', 'sys-0001'), true);
  assert.equal(studyFlags.toggle('cpp', 'sys-0001'), null);
  assert.equal(studyFlags.toggle('cpp', 'cpp-0001'), false);
  const backup = studyBackup.exportData(storage);
  assert.ok(studyBackup.parse(backup)['mcq-study-flags-v1']);
  assert.throws(() => studyBackup.parse('{"format":"c-cpp-study-backup","version":2,"entries":{}}'));
  assert.throws(() => studyBackup.parse('{"format":"c-cpp-study-backup","version":1,"entries":{"unrelated":{}}}'));
  assert.throws(() => studyBackup.parse('{"format":"c-cpp-study-backup","version":1,"entries":{"dsa-quiz-progress-v1":{"x":"bad"}}}'));
});

test('selective import preserves other storage and rolls back failed writes', () => {
  const { studyBackup, storage } = setup();
  storage.setItem('unrelated', 'keep');
  storage.setItem('dsa-quiz-progress-v1', '{"cmp-1":0}');
  const entries = { 'dsa-quiz-progress-v1': { 'cmp-1': 1 }, 'soc-triage-progress-v1': { drill: 1 } };
  const failing = { ...storage, setItem(key, value) {
    if (key === 'soc-triage-progress-v1') throw new Error('quota');
    storage.setItem(key, value);
  } };
  assert.throws(() => studyBackup.replaceSelected(failing, entries, Object.keys(entries)));
  assert.equal(storage.getItem('dsa-quiz-progress-v1'), '{"cmp-1":0}');
  studyBackup.replaceSelected(storage, entries, ['dsa-quiz-progress-v1']);
  assert.equal(storage.getItem('dsa-quiz-progress-v1'), '{"cmp-1":1}');
  assert.equal(storage.getItem('soc-triage-progress-v1'), null);
  assert.equal(storage.getItem('unrelated'), 'keep');
});
