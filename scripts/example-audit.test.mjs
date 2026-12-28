import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cppFragment, wrapCpp, htmlBlocks, sha256 } from './example-utils.mjs';
import { classifiedSource } from './example-context.mjs';
import { labExampleInventory } from './lab-example-inventory.mjs';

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

test('classified fragments retain their intended scope', () => {
  const source = classifiedSource('struct T {};\nT t;', { scope: 'split', split: 1 });
  assert.match(source, /struct T \{\};\nint main\(\) \{\nT t;/);
  assert.equal(classifiedSource('int main() {}', { scope: 'complete' }), 'int main() {}');
  assert.throws(() => classifiedSource('', { scope: 'unknown' }));
});

test('lab inventory and historical output evidence are current', () => {
  assert.ok(labExampleInventory(process.cwd()).length > 0);
  for (const script of ['scripts/lab-module-audit.mjs', 'scripts/example-history.mjs',
    'scripts/example-toolchain-comparison.mjs']) {
    const result = spawnSync(process.execPath, [script, '--check'], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr || result.stdout);
  }
});

test('published Clang audits match their sources', () => {
  for (const [script, report] of [
    ['scripts/example-audit.mjs', 'reports/example-audit-clang.json'],
    ['scripts/lab-module-audit.mjs', 'reports/lab-module-audit-clang.json'],
  ]) {
    const result = spawnSync(process.execPath, [script, '--check', '--report=' + report], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr || result.stdout);
  }
});
