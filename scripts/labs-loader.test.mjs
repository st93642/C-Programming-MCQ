import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const bootUrl = new URL('assets/labs3d/boot3d.mjs', root);
const boot = readFileSync(bootUrl, 'utf8');

test('every standalone lab has a loader and each dynamic initializer exists', () => {
  const html = readFileSync(new URL('labs.html', root), 'utf8');
  const tabs = [...html.matchAll(/data-lab="([^"]+)"/g)].map(match => match[1]);
  const loaders = [...boot.matchAll(/^  '([^']+)': \(\) => import\('([^']+)'\)\.then\(module => module\.(\w+)\),/gm)];
  const light = [...boot.matchAll(/(\w+): init(?:Astar|Allocator|Optimizer)Lab/g)].map(match => match[1]);
  const core = ['pointers', 'bits', 'gates', 'trace'];
  assert.deepEqual([...core, ...light, ...loaders.map(match => match[1])].sort(), tabs.sort());
  for (const [, id, file, initializer] of loaders) {
    const source = readFileSync(new URL(file, bootUrl), 'utf8');
    assert.match(source, new RegExp('export function ' + initializer + '\\b'), id);
  }
});

test('the initial loader and 2D labs have no static Three.js dependency', () => {
  const visited = new Set();
  function visit(url) {
    if (visited.has(url.href)) return;
    visited.add(url.href);
    const source = readFileSync(url, 'utf8');
    for (const match of source.matchAll(/^(?:import|export)\s+[^\n]*?\sfrom\s+['"]([^'"]+)['"]/gm)) {
      const specifier = match[1];
      assert.ok(!specifier.startsWith('three'), url.pathname + ' imports ' + specifier);
      if (specifier.startsWith('.')) visit(new URL(specifier, url));
    }
  }
  visit(bootUrl);
});
