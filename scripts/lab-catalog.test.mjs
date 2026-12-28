import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const context = { window: {} };
vm.runInNewContext(fs.readFileSync(new URL('../assets/lab-catalog.js', import.meta.url), 'utf8'), context);
const catalog = context.window.labCatalog;

test('lab and track counts use only current checks and distinguish shared labs', () => {
  assert.equal(Object.keys(catalog.labs).length, 26);
  assert.equal(catalog.tracks.length, 27);
  const state = { 'memory3d-recursion': true, 'memory3d-raii': true, 'pat3d-trie': true,
    'memory3d-retired': true, 'unknown-check': true };
  assert.equal(catalog.countLabs(state), 2);
  assert.equal(catalog.trackComplete('pat-trees', state), true);
  assert.equal(catalog.trackComplete('pat-search', state), false);
  assert.equal(catalog.countLabs({ 'memory3d-retired': true }), 0);
  assert.equal(catalog.trackComplete('bit-addition', { 'core-bits': true }), false);
  assert.equal(catalog.trackComplete('bit-addition', { 'guided-addition': true }), true);
  assert.equal(catalog.trackComplete('short-circuit', { 'guided-short-circuit': true }), true);
});

test('each tutorial card has a unique catalog track', () => {
  const html = fs.readFileSync(new URL('../labs.html', import.meta.url), 'utf8');
  const cards = [...html.matchAll(/data-track-lab="([^"]+)"[^>]*>/g)];
  const ids = cards.map(m => m[0].match(/data-track-id="([^"]+)"/)?.[1] || m[1]);
  assert.equal(ids.length, catalog.tracks.length);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.every(id => catalog.tracks.some(track => track.id === id)));
});
