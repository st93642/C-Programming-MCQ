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
  const context = vm.createContext({ window: { localStorage: storage }, URL, TextEncoder });
  for (const file of ['study-flags.js', 'study-backup-banks.js', 'study-backup.js', 'study-paths.js'])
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

test('unfinished sessions export and restore selectively with bank and revision checks', () => {
  const { studyBackup, studyBackupBanks, storage } = setup();
  for (const [kind, key, id] of [
    ['cpp', 'mcq-cpp-session-v1', 'cpp-0001'], ['css', 'css-session-v1', 'sys-0001']
  ]) {
    const q = studyBackupBanks[kind][id];
    const session = { version: 2, kind, source: 'topic', label: 'Practice', questionIds: [id],
      currentPos: 0, records: { [id]: { options: [...q.options], revision: q.revision,
        answer: q.type === 'multiple' ? [0] : 0, checked: true } }, submitted: false, timeElapsed: 12 };
    assert.equal(studyBackup.validValue(key, session), true);
    storage.setItem(key, JSON.stringify(session));
    const entries = studyBackup.parse(studyBackup.exportData(storage));
    assert.equal(entries[key].currentPos, 0);
    const changed = structuredClone(session);
    changed.records[id].revision++;
    assert.equal(studyBackup.preview(key, changed).dropped, 1);
    assert.equal(studyBackup.preview(key, changed).review, 1);
    changed.records[id].revision--;
    changed.records[id].options.reverse();
    assert.equal(studyBackup.preview(key, changed).remapped, 1);
    for (const bad of [{ ...session, kind: kind === 'cpp' ? 'css' : 'cpp' },
      { ...session, questionIds: [id, id] }, { ...session, currentPos: 1 },
      { ...session, records: { [id]: { ...session.records[id], answer: 999 } } }])
      assert.equal(studyBackup.validValue(key, bad), false);
    storage.setItem('dsa-quiz-progress-v1', '{"cmp-1":0}');
    storage.setItem(key, 'old');
    studyBackup.replaceSelected(storage, entries, [key]);
    assert.deepEqual(JSON.parse(storage.getItem(key)), session);
    assert.equal(storage.getItem('dsa-quiz-progress-v1'), '{"cmp-1":0}');
    storage.removeItem(key);
    storage.removeItem('dsa-quiz-progress-v1');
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

test('backup validates answer ranges, revisions, IDs and option orders', () => {
  const { studyBackup, studyBackupBanks } = setup();
  const key = 'mcq-cpp-quiz-state-v1';
  const id = 'cpp-0001';
  const q = studyBackupBanks.cpp[id];
  const saved = { version: 2, currentId: id, bankIds: [id], meta: {},
    records: { [id]: { options: [...q.options], revision: q.revision, answer: 0, checked: true, order: null } } };
  assert.equal(studyBackup.validValue(key, saved), true);
  const change = (patch) => ({ ...saved, records: { [id]: { ...saved.records[id], ...patch } } });
  for (const patch of [{ answer: 999 }, { answer: '0' }, { answer: [0] }, { revision: 0 }, { order: [0, 0] }])
    assert.equal(studyBackup.validValue(key, change(patch)), false);
  assert.equal(studyBackup.validValue(key, { ...saved, bankIds: [id, id] }), false);
  assert.equal(studyBackup.validValue(key, { ...saved, currentId: 'cpp-9999' }), false);
  assert.equal(studyBackup.validValue('dsa-quiz-progress-v1', { 'cmp-1': 99 }), false);
  assert.equal(studyBackup.validValue(key, { version: 1, userAnswers: { 0: 999 } }), false);
  assert.equal(studyBackup.validValue(key, { version: 1, userAnswers: { 7: 3 } }), true);
  const old = change({ options: [...q.options].reverse(), answer: 0 });
  assert.equal(studyBackup.validValue(key, old), true);
  assert.equal(studyBackup.preview(key, old).remapped, 1);
  assert.equal(studyBackup.preview(key, change({ revision: q.revision + 1 })).dropped, 1);
  const sys = { version: 2, currentId: 'sys-0001', bankIds: ['sys-0001'], meta: {},
    records: { 'sys-0001': { options: [...studyBackupBanks.css['sys-0001'].options],
      revision: 1, answer: 0, checked: true, order: [0, 0] } } };
  assert.equal(studyBackup.validValue('css-quiz-state-v1', sys), false);
});

test('backup size limit applies to UTF-8 bytes on import and export', () => {
  const { studyBackup, storage } = setup();
  assert.throws(() => studyBackup.parse('é'.repeat(1000001)), /2 MB/);
  storage.setItem('mcq-cpp-quiz-state-v1', JSON.stringify({
    version: 1, userAnswers: { 99999: 'é'.repeat(20000) }
  }));
  // A large set of individually valid legacy answers exceeds the export limit.
  const answers = Object.fromEntries(Array.from({ length: 60 }, (_, i) => [5000 + i, 'é'.repeat(20000)]));
  storage.setItem('mcq-cpp-quiz-state-v1', JSON.stringify({ version: 1, userAnswers: answers }));
  assert.throws(() => studyBackup.exportData(storage), /2 MB/);
});
