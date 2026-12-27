export const HEADER = 8;
export const ALIGN = 8;
export const POLICIES = ['first', 'best', 'worst'];

export function createHeap(capacity = 256) {
  if (!Number.isInteger(capacity) || capacity < 16 || capacity > 4096 || capacity % ALIGN) {
    throw new RangeError('Capacity must be a multiple of 8 between 16 and 4096.');
  }
  return { capacity, blocks: [{ start: 0, size: capacity, id: null, requested: 0 }] };
}

export function heapMetrics(heap) {
  let free = 0, largest = 0, requested = 0, slack = 0;
  for (const block of heap.blocks) {
    const payload = block.size - HEADER;
    if (block.id === null) { free += payload; largest = Math.max(largest, payload); }
    else { requested += block.requested; slack += payload - block.requested; }
  }
  return { free, largest, requested, slack, headers: heap.blocks.length * HEADER, scattered: free - largest };
}

function requiredSize(requested) {
  if (!Number.isInteger(requested) || requested < 1 || requested > 4096) {
    throw new RangeError('Request must be an integer from 1 to 4096 bytes.');
  }
  return HEADER + Math.ceil(requested / ALIGN) * ALIGN;
}

export function previewAllocation(heap, requested, policy) {
  if (!POLICIES.includes(policy)) throw new RangeError('Unknown allocation policy.');
  const needed = requiredSize(requested), scanned = [];
  let chosen = null;
  for (const block of heap.blocks) {
    if (block.id !== null) continue;
    scanned.push(block.start);
    if (block.size < needed) continue;
    if (chosen === null || (policy === 'best' && block.size < chosen.size) ||
        (policy === 'worst' && block.size > chosen.size)) chosen = block;
    if (policy === 'first') break;
  }
  return { needed, scanned, start: chosen === null ? null : chosen.start };
}

// Each operation returns snapshots and leaves the supplied heap unchanged.
export function applyHeapAction(heap, action, { policy = 'first', coalesce = true } = {}) {
  if (!POLICIES.includes(policy)) throw new RangeError('Unknown allocation policy.');
  const state = { capacity: heap.capacity, blocks: heap.blocks.map(block => ({ ...block })) };
  const frames = [];
  function snap(phase, highlight, message) {
    frames.push({ phase, highlight, message, blocks: state.blocks.map(block => ({ ...block })) });
  }
  function mergeFree() {
    let merged = 0;
    for (let i = 0; i + 1 < state.blocks.length;) {
      const left = state.blocks[i], right = state.blocks[i + 1];
      if (left.id === null && right.id === null) {
        left.size += right.size;
        state.blocks.splice(i + 1, 1);
        merged++;
        snap('merge', left.start, 'Merge adjacent free blocks at offset ' + left.start + '.');
      } else i++;
    }
    return merged;
  }
  let outcome;
  if (action.type === 'allocate') {
    if (typeof action.id !== 'string' || !/^[A-Z][A-Z0-9]{0,7}$/.test(action.id) ||
        state.blocks.some(block => block.id === action.id)) throw new RangeError('Use a unique allocation ID.');
    const choice = previewAllocation(state, action.size, policy);
    snap('request', null, 'Request ' + action.size + ' bytes. The block needs ' + choice.needed + ' bytes including alignment and header.');
    for (const start of choice.scanned) {
      const block = state.blocks.find(item => item.start === start);
      snap('scan', start, 'Free block at ' + start + (block.size >= choice.needed ? ' fits.' : ' is too small.'));
    }
    if (choice.start === null) {
      const metrics = heapMetrics(state);
      outcome = { ok: false, reason: metrics.free >= choice.needed - HEADER ? 'fragmented' : 'capacity' };
      snap('failure', null, outcome.reason === 'fragmented'
        ? 'Free payload is spread across blocks. No single block fits.'
        : 'No free block has enough payload for the aligned request.');
    } else {
      const index = state.blocks.findIndex(block => block.start === choice.start);
      const block = state.blocks[index], remainder = block.size - choice.needed;
      snap('choose', block.start, 'Choose the free block at offset ' + block.start + '.');
      if (remainder >= HEADER + ALIGN) {
        block.size = choice.needed;
        state.blocks.splice(index + 1, 0, { start: block.start + block.size, size: remainder, id: null, requested: 0 });
      }
      block.id = action.id; block.requested = action.size;
      outcome = { ok: true, id: action.id, start: block.start };
      snap('allocated', block.start, action.id + ' allocated at offset ' + block.start + '.');
    }
  } else if (action.type === 'free') {
    const block = state.blocks.find(item => item.id !== null && item.id === action.id);
    snap('request', block ? block.start : null, 'Find allocation ' + action.id + '.');
    if (!block) {
      outcome = { ok: false, reason: 'unknown' };
      snap('failure', null, 'That allocation is not live. The heap is unchanged.');
    } else {
      block.id = null; block.requested = 0;
      snap('freed', block.start, 'Mark the block at offset ' + block.start + ' free.');
      if (coalesce) mergeFree();
      outcome = { ok: true };
      snap('done', null, 'Free operation complete.');
    }
  } else if (action.type === 'coalesce') {
    snap('request', null, 'Look for adjacent free blocks.');
    const merged = mergeFree();
    outcome = { ok: true, merged };
    snap('done', null, merged + ' adjacent block merge(s) completed.');
  } else throw new RangeError('Unknown heap action.');
  return { state, frames, outcome };
}

export function replayHeap(actions, options, capacity = 256) {
  let state = createHeap(capacity);
  const operations = [];
  for (const action of actions) {
    const result = applyHeapAction(state, action, options);
    operations.push(result);
    state = result.state;
  }
  return { state, operations };
}
