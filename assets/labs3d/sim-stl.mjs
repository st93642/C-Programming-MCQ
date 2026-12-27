/* --------------------------------------------------------------------------
   8. C++ STL Containers: Memory Internals & Reallocation Engine (Lab L)
   -------------------------------------------------------------------------- */
export const STL_CONTAINER_META = {
  vector: {
    id: 'vector',
    label: 'std::vector<int>',
    layout: 'Single contiguous heap array',
    access: 'O(1) random access',
    insertEnd: 'Amortized O(1) push_back',
    invalidation: 'Reallocation invalidates ALL pointers, references & iterators',
    lesson: {
      title: 'Geometric Capacity Doubling and Contiguous Cache Locality',
      summary: 'std::vector stores all elements back-to-back in a single heap array with a capacity >= size. Pushing past capacity allocates a fresh 2x buffer, moves/copies every existing element, frees the old buffer, and invalidates every previously held pointer or iterator.',
      takeaways: [
        'Call vec.reserve(N) up front when the element count is known to eliminate intermediate reallocations and copies.',
        'Geometric growth (2x) makes N push_back calls do O(N) total copies, achieving amortized O(1) per push.',
        'Contiguous memory makes std::vector the default fastest container in C++ due to CPU L1 cache prefetching.'
      ]
    },
    check: {
      prompt: 'When std::vector<int> has size == capacity == 4 and you call push_back(99), what happens to existing iterators into the vector?',
      options: [
        'They automatically update to point to the new memory address',
        'All existing iterators, pointers, and references are invalidated because the buffer reallocates to a new address',
        'Only begin() is invalidated while end() remains valid',
        'push_back throws an exception instead of growing'
      ],
      correct: 1,
      explanation: 'Growing past capacity allocates a new contiguous block, copies/moves elements there, and frees the old block, invalidating every prior iterator and pointer.'
    }
  },
  deque: {
    id: 'deque',
    label: 'std::deque<int>',
    layout: 'Map array of fixed-size 4-element chunks',
    access: 'O(1) random access (2 dereferences)',
    insertEnd: 'O(1) push_front AND push_back',
    invalidation: 'push_front / push_back never move existing elements (references stay valid!)',
    lesson: {
      title: 'Segmented Chunks: Fast Front/Back Growth Without Full Reallocation',
      summary: 'Unlike std::vector, std::deque allocates fixed-size contiguous blocks (chunks) tracked by a central pointer map. Appending or prepending allocates a new chunk without copying existing elements, keeping element references valid across push_front and push_back.',
      takeaways: [
        'std::deque is the default backing container for std::queue and std::stack in the C++ standard library.',
        'Indexing d[i] computes chunk = map[i / chunkSize] and offset = i % chunkSize in O(1) time.',
        'References to elements remain valid on push_front/push_back, though iterators may invalidate if the map array grows.'
      ]
    },
    check: {
      prompt: 'Why is push_front() O(1) in std::deque<int> whereas inserting at index 0 is O(N) in std::vector<int>?',
      options: [
        'std::deque stores elements in a binary search tree',
        'std::deque allocates a new front chunk linked from its pointer map without shifting any existing elements',
        'std::deque forbids more than 4 elements',
        'std::vector cannot store elements at index 0'
      ],
      correct: 1,
      explanation: 'std::deque prepends a new fixed-size chunk via its central map array without moving existing elements, whereas std::vector must shift all N elements right.'
    }
  },
  unordered_map: {
    id: 'unordered_map',
    label: 'std::unordered_map',
    layout: 'Hash bucket array + separate-chaining linked lists',
    access: 'Average O(1) lookup, Worst O(N) collisions',
    insertEnd: 'Average O(1) insert; Rehash doubles buckets when load > 1.0',
    invalidation: 'Rehash invalidates iterators, but node pointers/references remain valid',
    lesson: {
      title: 'Hash Buckets, Collisions, Load Factor and Automatic Rehashing',
      summary: 'std::unordered_map hashes each key to select a bucket index (hash(key) % bucket_count) and chains colliding entries in a linked list. When load_factor = size / bucket_count exceeds max_load_factor (1.0), the map doubles its bucket array and re-distributes every node.',
      takeaways: [
        'Node-based chaining keeps pointers/references to elements stable even during a full rehash, unlike open-addressing hash maps.',
        'Calling map.reserve(N) pre-allocates buckets so bulk inserts skip expensive O(N) rehash passes.',
        'Poor hash functions cause long collision chains, degrading lookup from O(1) toward O(N).'
      ]
    },
    check: {
      prompt: 'What triggers an automatic rehash inside std::unordered_map during insertion?',
      options: [
        'Whenever any key is looked up with find()',
        'When size / bucket_count would exceed max_load_factor (default 1.0)',
        'Every time a key is erased',
        'Only when the keys are not in alphabetical order'
      ],
      correct: 1,
      explanation: 'When inserting a new element pushes load_factor above max_load_factor, std::unordered_map grows its bucket array and reassigns nodes to keep average lookup O(1).'
    }
  },
  list: {
    id: 'list',
    label: 'std::list<int>',
    layout: 'Non-contiguous doubly-linked heap nodes (prev / val / next)',
    access: 'O(N) traversal (no operator[])',
    insertEnd: 'O(1) insert/erase anywhere given an iterator',
    invalidation: 'Insert/erase NEVER invalidates iterators to other nodes',
    lesson: {
      title: 'Doubly-Linked Pointer Splicing vs Cache Locality',
      summary: 'std::list allocates each element in its own heap node containing prev and next pointers (16 bytes overhead per node on 64-bit). Splicing a node into the middle rewires 4 pointers in O(1) with zero iterator invalidation, at the cost of scattered heap addresses and cache misses.',
      takeaways: [
        'Erasing or inserting a node never invalidates pointers or iterators to any other element in the std::list.',
        'Despite O(1) middle splice, std::vector often outperforms std::list for small-to-medium N because contiguous scans avoid pointer-chasing cache misses.',
        'std::list::splice() can transfer nodes between two lists in O(1) without copying or allocating anything.'
      ]
    },
    check: {
      prompt: 'When you insert a new node in the middle of a std::list<int>, what happens to iterators pointing to other nodes?',
      options: [
        'All iterators are invalidated like a std::vector reallocation',
        'Every existing iterator and reference remains completely valid because no other nodes move in memory',
        'Only the head iterator stays valid',
        'All nodes are copied to a contiguous array'
      ],
      correct: 1,
      explanation: 'Each std::list node lives at its own stable heap address; inserting a new node only rewires adjacent prev/next pointers.'
    }
  }
};

export function createVectorState() {
  return {
    items: [10, 20],
    capacity: 2,
    dataAddr: 0x401000,
    reallocCount: 0,
    totalCopies: 0,
    iteratorsInvalidated: false,
    lastOp: 'init',
    lastEvent: 'Initialized std::vector<int> with size 2, capacity 2 at 0x401000.'
  };
}

export function vectorPushBack(state, value) {
  const nextItems = state.items.slice();
  let capacity = state.capacity;
  let dataAddr = state.dataAddr;
  let reallocCount = state.reallocCount;
  let totalCopies = state.totalCopies;
  let iteratorsInvalidated = false;
  let lastEvent = '';

  if (nextItems.length >= capacity) {
    const oldCap = capacity;
    const oldAddr = `0x${dataAddr.toString(16)}`;
    const copied = nextItems.length;
    capacity = Math.max(2, capacity * 2);
    dataAddr += 0x100;
    reallocCount += 1;
    totalCopies += copied;
    iteratorsInvalidated = true;
    nextItems.push(value);
    lastEvent = `REALLOCATION! Capacity doubled ${oldCap} -> ${capacity} (${oldAddr} -> 0x${dataAddr.toString(16)}), moved ${copied} elements, pushed ${value}. All prior iterators INVALIDATED!`;
  } else {
    nextItems.push(value);
    lastEvent = `push_back(${value}) in O(1) directly into free slot [${nextItems.length - 1}] (no reallocation).`;
  }

  return {
    items: nextItems,
    capacity,
    dataAddr,
    reallocCount,
    totalCopies,
    iteratorsInvalidated,
    lastOp: 'push_back',
    lastEvent
  };
}

export function vectorPopBack(state) {
  if (state.items.length === 0) {
    return { ...state, iteratorsInvalidated: false, lastOp: 'pop_back', lastEvent: 'Vector is already empty.' };
  }
  const nextItems = state.items.slice(0, -1);
  const removed = state.items[state.items.length - 1];
  return {
    ...state,
    items: nextItems,
    iteratorsInvalidated: false,
    lastOp: 'pop_back',
    lastEvent: `pop_back() destroyed ${removed}. Size is now ${nextItems.length}; capacity stays ${state.capacity} (never shrinks automatically).`
  };
}

export function vectorReserve(state, newCap) {
  if (newCap <= state.capacity) {
    return {
      ...state,
      iteratorsInvalidated: false,
      lastOp: 'reserve',
      lastEvent: `reserve(${newCap}) is a no-op because capacity is already ${state.capacity}.`
    };
  }
  const oldAddr = `0x${state.dataAddr.toString(16)}`;
  const nextAddr = state.dataAddr + 0x100;
  const copied = state.items.length;
  return {
    items: state.items.slice(),
    capacity: newCap,
    dataAddr: nextAddr,
    reallocCount: state.reallocCount + 1,
    totalCopies: state.totalCopies + copied,
    iteratorsInvalidated: true,
    lastOp: 'reserve',
    lastEvent: `reserve(${newCap}) allocated new block at 0x${nextAddr.toString(16)} (was ${oldAddr}), copied ${copied} elements once so upcoming pushes stay O(1).`
  };
}

const DEQUE_CHUNK_SIZE = 4;

export function createDequeState() {
  return {
    chunks: [
      { id: 0, addr: '0x601000', slots: [null, 20, 30, null] }
    ],
    nextChunkId: 1,
    allocCount: 1,
    lastOp: 'init',
    lastEvent: 'Initialized std::deque<int> with 1 chunk (4 slots) holding [20, 30] in the middle.'
  };
}

function dequeElements(chunks) {
  const out = [];
  for (const ch of chunks) {
    for (const v of ch.slots) {
      if (v !== null) out.push(v);
    }
  }
  return out;
}

export function dequePushFront(state, value) {
  const chunks = state.chunks.map((c) => ({ ...c, slots: c.slots.slice() }));
  let nextChunkId = state.nextChunkId;
  let allocCount = state.allocCount;
  let first = chunks[0];
  // Find first non-null index in first chunk
  let firstFilled = first.slots.findIndex((v) => v !== null);
  let createdChunk = false;
  if (firstFilled === -1) {
    first.slots[2] = value;
  } else if (firstFilled > 0) {
    first.slots[firstFilled - 1] = value;
  } else {
    const addr = `0x${(0x601000 + nextChunkId * 0x40).toString(16)}`;
    const newChunk = { id: nextChunkId, addr, slots: [null, null, null, value] };
    chunks.unshift(newChunk);
    nextChunkId++;
    allocCount++;
    createdChunk = true;
  }
  return {
    chunks,
    nextChunkId,
    allocCount,
    size: dequeElements(chunks).length,
    lastOp: 'push_front',
    lastEvent: createdChunk
      ? `push_front(${value}) allocated a new front chunk at ${chunks[0].addr} in O(1) without moving any existing elements!`
      : `push_front(${value}) filled free slot in front chunk ${chunks[0].addr} in O(1).`
  };
}

export function dequePushBack(state, value) {
  const chunks = state.chunks.map((c) => ({ ...c, slots: c.slots.slice() }));
  let nextChunkId = state.nextChunkId;
  let allocCount = state.allocCount;
  const last = chunks[chunks.length - 1];
  let lastFilled = -1;
  for (let i = DEQUE_CHUNK_SIZE - 1; i >= 0; i--) {
    if (last.slots[i] !== null) {
      lastFilled = i;
      break;
    }
  }
  let createdChunk = false;
  if (lastFilled === -1) {
    last.slots[1] = value;
  } else if (lastFilled < DEQUE_CHUNK_SIZE - 1) {
    last.slots[lastFilled + 1] = value;
  } else {
    const addr = `0x${(0x601000 + nextChunkId * 0x40).toString(16)}`;
    const newChunk = { id: nextChunkId, addr, slots: [value, null, null, null] };
    chunks.push(newChunk);
    nextChunkId++;
    allocCount++;
    createdChunk = true;
  }
  return {
    chunks,
    nextChunkId,
    allocCount,
    size: dequeElements(chunks).length,
    lastOp: 'push_back',
    lastEvent: createdChunk
      ? `push_back(${value}) appended a new chunk at ${chunks[chunks.length - 1].addr} in O(1) with zero element copies.`
      : `push_back(${value}) filled free slot in tail chunk ${chunks[chunks.length - 1].addr} in O(1).`
  };
}

export function dequePopFront(state) {
  const chunks = state.chunks.map((c) => ({ ...c, slots: c.slots.slice() }));
  const first = chunks[0];
  const idx = first.slots.findIndex((v) => v !== null);
  if (idx === -1) {
    return { ...state, size: 0, lastOp: 'pop_front', lastEvent: 'Deque is empty.' };
  }
  const removed = first.slots[idx];
  first.slots[idx] = null;
  const isEmpty = first.slots.every((v) => v === null);
  if (isEmpty && chunks.length > 1) {
    chunks.shift();
  }
  return {
    ...state,
    chunks,
    size: dequeElements(chunks).length,
    lastOp: 'pop_front',
    lastEvent: `pop_front() removed ${removed} in O(1).`
  };
}

export function hashKeyToBucket(key, bucketCount) {
  let h = 2166136261;
  const s = String(key);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h % bucketCount;
}

export function createHashMapState() {
  let st = {
    bucketCount: 4,
    buckets: [[], [], [], []],
    size: 0,
    rehashCount: 0,
    maxLoadFactor: 1.0,
    iteratorsInvalidated: false,
    lastLookup: null,
    lastEvent: 'Initialized std::unordered_map with 4 buckets.'
  };
  st = hashMapInsert(st, 'cpu', 4);
  st = hashMapInsert(st, 'ram', 16);
  return {
    ...st,
    lastEvent: 'Initialized std::unordered_map (2 entries across 4 buckets, load factor 0.50).'
  };
}

export function hashMapInsert(state, key, val) {
  const k = String(key).trim();
  if (!k) return state;
  let bucketCount = state.bucketCount;
  let buckets = state.buckets.map((b) => b.map((e) => ({ ...e })));
  let size = state.size;
  let rehashCount = state.rehashCount;
  let iteratorsInvalidated = false;

  // Check if key already exists
  const curBucketIdx = hashKeyToBucket(k, bucketCount);
  const existing = buckets[curBucketIdx].find((e) => e.key === k);
  if (existing) {
    existing.val = val;
    return {
      ...state,
      buckets,
      iteratorsInvalidated: false,
      lastLookup: { key: k, bucket: curBucketIdx, found: true },
      lastEvent: `Updated existing key "${k}" = ${val} in Bucket #${curBucketIdx}.`
    };
  }

  let didRehash = false;
  if ((size + 1) / bucketCount > state.maxLoadFactor) {
    const oldCount = bucketCount;
    bucketCount = bucketCount * 2;
    const nextBuckets = Array.from({ length: bucketCount }, () => []);
    for (const chain of buckets) {
      for (const entry of chain) {
        const nb = hashKeyToBucket(entry.key, bucketCount);
        nextBuckets[nb].push(entry);
      }
    }
    buckets = nextBuckets;
    rehashCount += 1;
    iteratorsInvalidated = true;
    didRehash = true;
    void oldCount;
  }

  const targetBucket = hashKeyToBucket(k, bucketCount);
  buckets[targetBucket].push({ key: k, val });
  size += 1;
  const load = (size / bucketCount).toFixed(2);
  const chainLen = buckets[targetBucket].length;

  return {
    bucketCount,
    buckets,
    size,
    rehashCount,
    maxLoadFactor: state.maxLoadFactor,
    iteratorsInvalidated,
    lastLookup: { key: k, bucket: targetBucket, found: true },
    lastEvent: didRehash
      ? `AUTO-REHASH! Load exceeded 1.0 -> doubled buckets to ${bucketCount}, re-distributed all nodes, inserted "${k}":${val} into Bucket #${targetBucket} (load ${load}).`
      : chainLen > 1
        ? `COLLISION in Bucket #${targetBucket}! Chained "${k}":${val} (chain length ${chainLen}, load ${load}).`
        : `Inserted "${k}":${val} into Bucket #${targetBucket} in O(1) (load ${load}).`
  };
}

export function hashMapFind(state, key) {
  const k = String(key).trim();
  const bucketIdx = hashKeyToBucket(k, state.bucketCount);
  const chain = state.buckets[bucketIdx];
  let probes = 0;
  let foundEntry = null;
  for (const entry of chain) {
    probes++;
    if (entry.key === k) {
      foundEntry = entry;
      break;
    }
  }
  return {
    ...state,
    iteratorsInvalidated: false,
    lastLookup: { key: k, bucket: bucketIdx, found: Boolean(foundEntry), probes, val: foundEntry ? foundEntry.val : null },
    lastEvent: foundEntry
      ? `find("${k}") -> HIT in Bucket #${bucketIdx} after ${probes} probe${probes === 1 ? '' : 's'} (value = ${foundEntry.val}).`
      : `find("${k}") -> MISS in Bucket #${bucketIdx} (${chain.length} node${chain.length === 1 ? '' : 's'} checked).`
  };
}

export function createListState() {
  return {
    nodes: [
      { id: 1, val: 12, addr: '0x5010' },
      { id: 2, val: 34, addr: '0x5090' },
      { id: 3, val: 56, addr: '0x5040' }
    ],
    nextId: 4,
    nextAddr: 0x50d0,
    highlightId: null,
    lastEvent: 'Initialized std::list<int> with 3 non-contiguous doubly-linked heap nodes.'
  };
}

export function listPushFront(state, val) {
  const node = { id: state.nextId, val, addr: `0x${state.nextAddr.toString(16)}` };
  return {
    nodes: [node, ...state.nodes],
    nextId: state.nextId + 1,
    nextAddr: state.nextAddr + 0x50,
    highlightId: node.id,
    lastEvent: `push_front(${val}) allocated node at ${node.addr} and spliced head pointers in O(1). Other iterators stay valid.`
  };
}

export function listPushBack(state, val) {
  const node = { id: state.nextId, val, addr: `0x${state.nextAddr.toString(16)}` };
  return {
    nodes: [...state.nodes, node],
    nextId: state.nextId + 1,
    nextAddr: state.nextAddr + 0x50,
    highlightId: node.id,
    lastEvent: `push_back(${val}) allocated node at ${node.addr} and linked tail->next in O(1).`
  };
}

export function listInsertMid(state, val) {
  const node = { id: state.nextId, val, addr: `0x${state.nextAddr.toString(16)}` };
  const mid = Math.floor(state.nodes.length / 2);
  const nextNodes = state.nodes.slice();
  nextNodes.splice(mid, 0, node);
  return {
    nodes: nextNodes,
    nextId: state.nextId + 1,
    nextAddr: state.nextAddr + 0x50,
    highlightId: node.id,
    lastEvent: `insert(mid, ${val}) spliced node ${node.addr} at position ${mid} by rewiring 4 prev/next pointers in O(1). Zero elements moved!`
  };
}

export function listEraseMid(state) {
  if (state.nodes.length === 0) {
    return { ...state, highlightId: null, lastEvent: 'List is already empty.' };
  }
  const mid = Math.floor(state.nodes.length / 2);
  const removed = state.nodes[mid];
  const nextNodes = state.nodes.slice();
  nextNodes.splice(mid, 1);
  return {
    ...state,
    nodes: nextNodes,
    highlightId: null,
    lastEvent: `erase(mid) unlinked and freed node ${removed.val} (${removed.addr}) in O(1). All remaining iterators stay valid!`
  };
}
