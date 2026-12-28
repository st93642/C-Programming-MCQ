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
  assert.ok(Array.isArray(search.ITEMS) && search.ITEMS.length >= 70);
  const labItems = search.ITEMS.filter(item => item.category === 'labs');
  assert.equal(labItems.length, 26, 'all 26 interactive labs should be indexed');
});

test('quick search ranks exact and topic matches accurately', () => {
  const astar = search.searchItems('A*');
  assert.equal(astar[0].href, 'labs.html#panel-astar');

  const alloc = search.searchItems('allocator');
  assert.equal(alloc[0].href, 'labs.html#panel-allocator');

  const splunk = search.searchItems('splunk');
  assert.equal(splunk[0].href, 'soc_analyst_guide.html#splunk');

  const ownership = search.searchItems('object lifetime ownership');
  assert.equal(ownership[0].href, 'cpp-questions.html#module-ownership');

  const kmp = search.searchItems('kmp');
  assert.ok(kmp.some(item => item.href === 'dsa.html#ch-strings'));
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

  for (const item of search.ITEMS) {
    const [file, hash] = item.href.split('#');
    assert.ok(file && file.endsWith('.html'), `valid html target: ${item.href}`);
    if (!fileCache.has(file)) {
      fileCache.set(file, fs.readFileSync(new URL(`../${file}`, import.meta.url), 'utf8'));
    }
    const html = fileCache.get(file);
    if (hash) {
      const inHtml = html.includes(`id="${hash}"`) || html.includes(`id='${hash}'`);
      const inDsa = file === 'dsa.html' && dsaStudio.includes(`id: '${hash}'`);
      assert.ok(inHtml || inDsa, `anchor #${hash} must exist in ${file}`);
    }
  }
});
