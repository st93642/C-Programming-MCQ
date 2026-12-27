import test from 'node:test';
import assert from 'node:assert/strict';
import { HEADER, createHeap, heapMetrics, previewAllocation, applyHeapAction, replayHeap } from '../assets/labs3d/sim-allocator.mjs';

const alloc = (id, size) => ({ type: 'allocate', id, size });
const free = id => ({ type: 'free', id });

function invariant(heap) {
  let end = 0;
  const ids = new Set();
  for (const block of heap.blocks) {
    assert.equal(block.start, end);
    assert.equal(block.size % 8, 0);
    assert.ok(block.size >= HEADER + 8);
    if (block.id === null) assert.equal(block.requested, 0);
    else {
      assert.ok(!ids.has(block.id)); ids.add(block.id);
      assert.ok(block.requested > 0 && block.requested <= block.size - HEADER);
    }
    end += block.size;
  }
  assert.equal(end, heap.capacity);
  const m = heapMetrics(heap);
  assert.equal(m.requested + m.slack + m.headers + m.free, heap.capacity);
  assert.equal(m.scattered, m.free - m.largest);
}

test('fragmentation blocks a request until adjacent allocations are freed', () => {
  const actions = [alloc('A', 48), alloc('B', 48), alloc('C', 48), alloc('D', 48),
    alloc('E', 24), free('A'), free('C'), alloc('F', 80), free('B'), alloc('G', 80)];
  const { state, operations } = replayHeap(actions);
  assert.deepEqual(operations[7].outcome, { ok: false, reason: 'fragmented' });
  assert.equal(heapMetrics(operations[6].state).free, 96);
  assert.equal(heapMetrics(operations[6].state).largest, 48);
  assert.equal(heapMetrics(operations[8].state).largest, 160);
  assert.equal(operations[9].outcome.start, 0);
  invariant(state);
  for (const operation of operations) {
    invariant(operation.state);
    for (const frame of operation.frames) invariant({ capacity: 256, blocks: frame.blocks });
  }
});

test('fit policies select different holes and ties use the lowest address', () => {
  const actions = [alloc('A', 80), alloc('B', 32), alloc('C', 48), alloc('D', 24), free('A'), free('C')];
  const heap = replayHeap(actions).state;
  assert.equal(previewAllocation(heap, 40, 'first').start, 0);
  assert.equal(previewAllocation(heap, 40, 'best').start, 128);
  assert.equal(previewAllocation(heap, 40, 'worst').start, 0);
  assert.deepEqual(previewAllocation(heap, 40, 'first').scanned, [0]);
  const tied = replayHeap([alloc('A', 16), alloc('B', 16), alloc('C', 16), free('A'), free('C')]).state;
  assert.equal(previewAllocation(tied, 16, 'best').start, 0);
});

test('deferred coalescing recovers header space and invalid frees leave state unchanged', () => {
  const initial = createHeap(64);
  const a = applyHeapAction(initial, alloc('A', 16), { coalesce: false });
  const b = applyHeapAction(a.state, alloc('B', 16), { coalesce: false });
  const c = applyHeapAction(b.state, free('A'), { coalesce: false });
  const d = applyHeapAction(c.state, free('B'), { coalesce: false });
  assert.equal(d.state.blocks.length, 3);
  const merged = applyHeapAction(d.state, { type: 'coalesce' });
  assert.equal(merged.outcome.merged, 2);
  assert.deepEqual(merged.state, initial);
  const invalid = applyHeapAction(merged.state, free('A'));
  assert.deepEqual(invalid.outcome, { ok: false, reason: 'unknown' });
  assert.deepEqual(invalid.state, initial);
  assert.deepEqual(initial, createHeap(64));
});

test('alignment, unsplittable tails, boundaries and invalid inputs', () => {
  const result = applyHeapAction(createHeap(32), alloc('A', 9));
  assert.equal(result.state.blocks.length, 1);
  assert.equal(heapMetrics(result.state).slack, 15);
  assert.equal(applyHeapAction(createHeap(16), alloc('A', 9)).outcome.ok, false);
  for (const capacity of [0, 15, 17, 4104]) assert.throws(() => createHeap(capacity), RangeError);
  for (const size of [0, -1, 1.5, 4097]) assert.throws(() => previewAllocation(createHeap(), size, 'first'), RangeError);
  assert.throws(() => previewAllocation(createHeap(), 8, 'unknown'), RangeError);
  assert.throws(() => applyHeapAction(result.state, alloc('A', 8)), RangeError);
});

test('deterministic mixed workloads preserve heap accounting for every policy', () => {
  for (const policy of ['first', 'best', 'worst']) for (const coalesce of [true, false]) {
    let heap = createHeap(), seed = 41;
    for (let i = 0; i < 100; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const live = heap.blocks.filter(b => b.id !== null);
      const action = i % 11 === 0 ? { type: 'coalesce' } :
        i % 3 === 0 && live.length ? free(live[seed % live.length].id) : alloc('A' + i, 1 + seed % 64);
      const before = structuredClone(heap);
      const result = applyHeapAction(heap, action, { policy, coalesce });
      assert.deepEqual(heap, before);
      heap = result.state; invariant(heap);
      if (coalesce && action.type === 'free') {
        assert.ok(!heap.blocks.some((b, j) => j && b.id === null && heap.blocks[j - 1].id === null));
      }
    }
  }
});
