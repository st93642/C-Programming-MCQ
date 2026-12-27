import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cppFragment, wrapCpp, htmlBlocks, sha256 } from './example-utils.mjs';

test('fragment wrapping preserves statement blocks and lifts function definitions', () => {
  const loop = wrapCpp('for (int i = 0; i < 3; ++i) { cout << i; }');
  assert.match(loop.code, /^\nint main\(\)/);
  const fn = wrapCpp('constexpr int square(int x) { return x*x; }\ncout << square(5);');
  assert.match(fn.code, /^constexpr int square/);
  assert.match(fn.code, /int main\(\)[\s\S]*cout << square/);
  assert.equal(wrapCpp('#include "unknown.h"\ncout << 1;'), null);
});

test('HTML extraction preserves question identity and source fingerprints', () => {
  const blocks = htmlBlocks('<article data-question-id="exam-01">\n<pre>int x = 1 &lt; 2;</pre></article>', 'pre');
  assert.deepEqual(blocks, [{ text: 'int x = 1 < 2;', line: 2, id: 'exam-01' }]);
  assert.equal(sha256('a\r\nb'), sha256('a\nb'));
  assert.equal(cppFragment('What is the output of:\ncout << 2;'), 'cout << 2;');
});

test('published example audit matches its source and has no required failures', () => {
  const result = spawnSync(process.execPath, ['scripts/example-audit.mjs', '--check'], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr || result.stdout);
});
