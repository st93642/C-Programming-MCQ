import test from 'node:test';
import assert from 'node:assert/strict';
import '../assets/systems-vm-model.js';

const { translate, examples, hex } = globalThis.systemsVm;
const last = result => result.frames.at(-1);
const phases = result => result.frames.map(frame => frame.phase);

test('translation preserves the offset and combines it with the physical page', () => {
  const result = translate(0x1234, 'read', [], true);
  assert.equal(result.vpn, 0x12);
  assert.equal(result.offset, 0x34);
  assert.equal(result.status, 'ok');
  assert.equal(last(result).physical, 0x0534);
  assert.deepEqual(phases(result), ['split', 'miss', 'walk', 'permission', 'update', 'physical']);
  assert.deepEqual(result.nextTlb, [{ vpn: 0x12, ppn: 0x05, writable: true }]);
  assert.equal(hex(0x534, 4), '0534');
  assert.equal(last(translate(0x9aff, 'write', [], false)).physical, 0x2aff);
});

test('hits reuse mappings with different offsets and update LRU order without mutating input', () => {
  const first = translate(0x1234, 'read', [], true);
  const second = translate(0x3408, 'read', first.nextTlb, true);
  const before = structuredClone(second.nextTlb);
  const hit = translate(0x12ab, 'read', second.nextTlb, true);
  assert.ok(phases(hit).includes('hit'));
  assert.equal(last(hit).physical, 0x05ab);
  assert.deepEqual(hit.nextTlb.map(entry => entry.vpn), [0x12, 0x34]);
  assert.deepEqual(second.nextTlb, before);
  const third = translate(0x7802, 'read', hit.nextTlb, true);
  assert.deepEqual(third.nextTlb.map(entry => entry.vpn), [0x78, 0x12]);
  assert.match(third.frames.at(-2).message, /evict.*0x34/i);
});

test('permission and unmapped faults produce no physical address or cache changes', () => {
  const mapped = translate(0x3408, 'read', [], true);
  for (const entries of [[], mapped.nextTlb]) {
    const denied = translate(0x3408, 'write', entries, true);
    assert.equal(denied.status, 'protection');
    assert.equal(last(denied).physical, null);
    assert.deepEqual(denied.nextTlb, entries);
    assert.equal(last(denied).phase, 'fault');
  }
  const unmapped = translate(0x5601, 'read', mapped.nextTlb, true);
  assert.equal(unmapped.status, 'unmapped');
  assert.equal(last(unmapped).physical, null);
  assert.deepEqual(unmapped.nextTlb, mapped.nextTlb);
});

test('disabled TLB always uses the page table and clears cached entries', () => {
  const cached = translate(0x1234, 'read', [], true).nextTlb;
  const result = translate(0x1234, 'read', cached, false);
  assert.deepEqual(phases(result), ['split', 'bypass', 'walk', 'permission', 'physical']);
  assert.deepEqual(result.nextTlb, []);
  assert.equal(last(result).physical, 0x0534);
});

test('worked examples and input boundaries are valid', () => {
  let cache = [];
  const statuses = examples.map(({ address, access }) => {
    const result = translate(address, access, cache, true);
    cache = result.nextTlb;
    return result.status;
  });
  assert.deepEqual(statuses, ['ok', 'ok', 'ok', 'protection', 'unmapped', 'ok', 'ok']);
  for (const address of [-1, 0x10000, 1.5, NaN, '1234']) {
    assert.throws(() => translate(address, 'read', [], true), RangeError);
  }
  assert.throws(() => translate(0, 'execute', [], true), RangeError);
  assert.equal(translate(0, 'read', [], true).status, 'unmapped');
  assert.equal(translate(0xffff, 'read', [], true).status, 'unmapped');
});
