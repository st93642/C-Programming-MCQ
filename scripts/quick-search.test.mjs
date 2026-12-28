import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const indexSource = fs.readFileSync(new URL('../assets/quick-search-index.js', import.meta.url), 'utf8');
const context = { globalThis: {} };
context.window = context.globalThis;
vm.runInNewContext(indexSource, context);
const search = context.window.compendiumSearch;

test('quick search index loads as classic script with expected catalogs', () => {
  assert.ok(search, 'compendiumSearch should be attached');
  assert.ok(Array.isArray(search.ITEMS) && search.ITEMS.length >= 80);
  const labPanels = search.ITEMS.filter(item => item.href.startsWith('labs.html#panel-'));
  assert.equal(labPanels.length, 26, 'all 26 interactive labs should be indexed');
  const guidedItems = search.ITEMS.filter(item => item.href.startsWith('labs.html#guided-'));
  assert.equal(guidedItems.length, 2, 'both guided exercises should be indexed directly');
});

test('quick search ranks exact, guided exercise, and topic matches accurately', () => {
  const astar = search.searchItems('A*');
  assert.equal(astar[0].href, 'labs.html#panel-astar');

  const alloc = search.searchItems('allocator');
  assert.equal(alloc[0].href, 'labs.html#panel-allocator');

  const splunk = search.searchItems('splunk');
  assert.equal(splunk[0].href, 'soc_analyst_guide.html#splunk');

  const ownership = search.searchItems('object lifetime ownership');
  assert.equal(ownership[0].href, 'cpp-questions.html#module-ownership');

  const addition = search.searchItems('8-bit addition');
  assert.equal(addition[0].href, 'labs.html#guided-addition');

  const shortCircuit = search.searchItems('short circuit');
  assert.equal(shortCircuit[0].href, 'labs.html#guided-short-circuit');

  const kmp = search.searchItems('kmp');
  assert.ok(kmp.some(item => item.href === 'dsa.html#kmp-practice'));
  assert.ok(kmp.some(item => item.href === 'dsa.html#ch-strings'));

  const dsaAnim = search.searchItems('DSA Live Animations');
  assert.equal(dsaAnim[0].href, 'dsa.html#animations');
});

test('quick search marks server-required destinations and exposes scope metadata', () => {
  const astar = search.searchItems('A*')[0];
  assert.equal(astar.requiresServer, true);

  const dsaTutorial = search.searchItems('DSA Tutorial')[0];
  assert.equal(dsaTutorial.requiresServer, true);

  const sentinel = search.searchItems('sentinel')[0];
  assert.equal(sentinel.requiresServer, false);

  const blankMeta = search.searchWithMeta('', { category: 'all', limit: 20 });
  assert.equal(blankMeta.hasQuery, false);
  assert.equal(blankMeta.items.length, 20);
  assert.equal(blankMeta.totalMatches, search.ITEMS.length);
  assert.equal(blankMeta.truncated, true);

  const catMeta = search.searchWithMeta('', { category: 'soc', limit: 20 });
  assert.equal(catMeta.truncated, false);
  assert.equal(catMeta.items.length, catMeta.totalInCategory);
});

test('quick search supports category filters and empty states', () => {
  const onlyLabs = search.searchItems('pipeline', { category: 'labs' });
  assert.ok(onlyLabs.length > 0);
  assert.ok(onlyLabs.every(item => item.category === 'labs'));

  const onlySystems = search.searchItems('pipeline', { category: 'systems' });
  assert.equal(onlySystems[0].href, 'computer-systems-structure-quiz.html#module-pipeline');

  const none = search.searchItems('zxqv-nonexistent-query-999');
  assert.equal(none.length, 0);
});

test('every indexed href and hash anchor resolves on disk', () => {
  const fileCache = new Map();
  const dsaStudio = fs.readFileSync(new URL('../assets/dsa-studio.mjs', import.meta.url), 'utf8');
  const guidedLabs = fs.readFileSync(new URL('../assets/guided-labs.js', import.meta.url), 'utf8');
  const dsaViews = new Set(['tutorial', 'animations', 'labs', 'quizzes']);

  for (const item of search.ITEMS) {
    const [fileWithQuery, hash] = item.href.split('#');
    const file = fileWithQuery.split('?')[0];
    assert.ok(file && file.endsWith('.html'), `valid html target: ${item.href}`);
    if (!fileCache.has(file)) {
      fileCache.set(file, fs.readFileSync(new URL(`../${file}`, import.meta.url), 'utf8'));
    }
    const html = fileCache.get(file);
    if (hash) {
      const inHtml = html.includes(`id="${hash}"`) || html.includes(`id='${hash}'`);
      const inDsaView = file === 'dsa.html' && dsaViews.has(hash) && html.includes(`id="dsa-view-${hash}"`);
      const inDsaChapter = file === 'dsa.html' && dsaStudio.includes(`id: '${hash}'`);
      const inDsaPractice = file === 'dsa.html' && hash === 'kmp-practice' && dsaStudio.includes(`id = '${hash}'`);
      const inGuided = file === 'labs.html' && guidedLabs.includes(`'${hash}'`);
      assert.ok(
        inHtml || inDsaView || inDsaChapter || inDsaPractice || inGuided,
        `anchor #${hash} must exist in ${file}`
      );
    }
  }
});

test('quick search indexes Exam Review topic filters and short session launchers', () => {
  const examPointers = search.searchItems('Exam Review Pointers');
  assert.equal(examPointers[0].href, 'exam_answers_all_questions.html?topic=pointers');

  const cppShort = search.searchItems('10-question practice session');
  assert.ok(cppShort.some(item => item.href === 'cpp-questions.html?session=10'));
  assert.ok(cppShort.some(item => item.href === 'computer-systems-structure-quiz.html?session=10'));
});

test('shared Exam Review topic catalog agrees with exam_answers_all_questions.html cards and filter buttons', () => {
  const html = fs.readFileSync(new URL('../exam_answers_all_questions.html', import.meta.url), 'utf8');
  const cardCounts = {};
  for (const m of html.matchAll(/<article[^>]*class="[^"]*question-card[^"]*"[^>]*data-topic="([^"]+)"/g)) {
    cardCounts[m[1]] = (cardCounts[m[1]] || 0) + 1;
  }
  const totalCards = Object.values(cardCounts).reduce((a, b) => a + b, 0);
  assert.equal(totalCards, 40);
  assert.ok(Array.isArray(search.EXAM_TOPICS) && search.EXAM_TOPICS.length === Object.keys(cardCounts).length);

  for (const topic of search.EXAM_TOPICS) {
    assert.equal(topic.count, cardCounts[topic.id], `EXAM_TOPICS count for ${topic.id} must match HTML cards`);
    const entry = search.ITEMS.find(item => item.href === `exam_answers_all_questions.html?topic=${topic.id}`);
    assert.ok(entry, `Quick Search entry missing for topic ${topic.id}`);
    assert.equal(entry.title, `Exam Review: ${topic.label} (${cardCounts[topic.id]} Qs)`);
    const escapedLabel = topic.label.replace(/&/g, '&amp;');
    const btnRe = new RegExp(`data-topic-filter="${topic.id}"[^>]*>${escapedLabel} \\(${cardCounts[topic.id]}\\)<`);
    assert.match(html, btnRe, `Static Exam Review button for ${topic.id} must match shared catalog`);
  }
});
