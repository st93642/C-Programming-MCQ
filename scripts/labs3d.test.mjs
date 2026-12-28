import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MEMORY_SCENARIOS,
  summarizeMemoryStep,
  computePipelineSchedule,
  insertAvl,
  layoutTreeNodes,
  searchTreePath,
  heapPush,
  heapPopMin,
  runDijkstraSteps,
  generateSortSteps,
  SOC_SCENARIOS,
  PAGING_WORKLOADS,
  simulatePagingWorkload,
  CONCURRENCY_SCENARIOS,
  getConcurrencyTrace,
  OOP_SCENARIOS,
  summarizeOopStep,
  createVectorState,
  vectorPushBack,
  vectorPopBack,
  vectorReserve,
  createDequeState,
  dequePushFront,
  dequePushBack,
  dequePopFront,
  createHashMapState,
  hashMapInsert,
  hashMapFind,
  createListState,
  listPushFront,
  listPushBack,
  listInsertMid,
  listEraseMid,
  COMPILER_SCENARIOS,
  summarizeCompilerStep,
  TEMPLATE_SCENARIOS,
  summarizeTemplateStep,
  SCHEDULER_SCENARIOS,
  runSchedulerSimulation,
  NETWORK_SCENARIOS,
  summarizeNetworkStep
} from '../assets/labs3d/sim-logic.mjs';
import {
  DSA_DAG_GRAPH,
  runBfsSteps,
  runDfsSteps,
  runKruskalMstSteps,
  runTopoSortSteps,
  runKnapsackDpSteps,
  runLcsDpSteps,
  runCoinChangeDpSteps,
  buildFibTreeComparison,
  createTrieRoot,
  trieInsert,
  trieSearchPrefix,
  layoutTrieNodes,
  buildSegmentTree,
  querySegmentTree,
  updateSegmentTree,
  runSlidingWindowSteps,
  runBinarySearchSteps
} from '../assets/labs3d/dsa-logic.mjs';
import {
  SOC_TRIAGE_DRILLS,
  evaluateTriageVerdict,
  filterGuideSections
} from '../assets/soc-triage.mjs';
import {
  DSA_TOPICS,
  DSA_QUIZ_BANK,
  filterDsaQuestions,
  scoreDsaAttempt,
  computeTopicBreakdown,
  evaluateComplexityCurves,
  buildVectorInsertAnimation,
  buildMonotonicDequeSteps,
  createHashTableState,
  hashTableInsert,
  generateSortRaceFrames,
  computeKmpLps,
  buildKmpMatchSteps
} from '../assets/dsa-quiz-data.mjs';
import {
  CPP20_SCENARIOS,
  summarizeCpp20Step,
  LINUX_SCENARIOS,
  summarizeLinuxStep,
  ipToUint32,
  matchCidrRoute,
  SAMPLE_ROUTING_TABLE,
  ROUTING_SCENARIOS,
  summarizeRoutingStep,
  runDsuSteps,
  runBellmanFordSteps,
  runFloydWarshallSteps,
  runEdmondsKarpSteps,
  createFenwickState,
  fenwickAddSteps,
  fenwickPrefixSumSteps
} from '../assets/labs3d/expansion-logic.mjs';

test('Memory 3D simulation tracks recursion depth, fragmentation, overflow hazards, and shared_ptr ref-counting', () => {
  const peak = summarizeMemoryStep('recursion', 4);
  assert.equal(peak.stackFrames, 5);
  assert.equal(peak.stackBytes, 160);
  assert.equal(peak.hasHazard, false);

  const fragHole = summarizeMemoryStep('heapfrag', 3);
  assert.equal(fragHole.heapFreeHoles, 1);
  assert.equal(fragHole.hasHazard, true);

  const overflow = summarizeMemoryStep('overflow', 2);
  assert.equal(overflow.hasHazard, true);
  assert.ok(MEMORY_SCENARIOS.raii.steps.length >= 4);

  assert.ok(MEMORY_SCENARIOS.shared_ptr.steps.length === 4);
  const sharedPeak = summarizeMemoryStep('shared_ptr', 1);
  assert.equal(sharedPeak.stackFrames, 2);
  assert.equal(sharedPeak.heapLiveBytes, 96);
  const sharedEnd = summarizeMemoryStep('shared_ptr', 3);
  assert.equal(sharedEnd.heapLiveBytes, 0);
});

test('CPU Pipeline & Cache simulation reflects forwarding speedup and row-major locality', () => {
  const noFwd = computePipelineSchedule('data-hazard', { forwarding: false });
  const withFwd = computePipelineSchedule('data-hazard', { forwarding: true });
  assert.ok(withFwd.totalCycles < noFwd.totalCycles);
  assert.equal(withFwd.stalls, 0);
  assert.equal(noFwd.stalls, 2);

  const predHit = computePipelineSchedule('control-hazard', { predictTaken: true });
  const predMiss = computePipelineSchedule('control-hazard', { predictTaken: false });
  assert.equal(predHit.flushes, 0);
  assert.equal(predMiss.flushes, 2);

  const rowMaj = computePipelineSchedule('cache-locality', { rowMajor: true });
  const colMaj = computePipelineSchedule('cache-locality', { rowMajor: false });
  assert.ok(rowMaj.l1HitRatePct > colMaj.l1HitRatePct);
  assert.ok(rowMaj.totalLatency < colMaj.totalLatency);
});

test('AVL tree self-balances on ascending insertion and searches accurately', () => {
  let root = null;
  const log = [];
  for (const val of [10, 20, 30, 40, 50, 25]) {
    root = insertAvl(root, val, log);
  }
  assert.ok(log.length >= 2);
  const layout = layoutTreeNodes(root);
  assert.equal(layout.nodes.length, 6);
  for (const node of layout.nodes) {
    assert.ok(Math.abs(node.bf) <= 1, `Node ${node.val} balance factor ${node.bf} out of AVL range`);
  }
  const found = searchTreePath(root, 25);
  assert.equal(found.found, true);
  assert.equal(found.path[found.path.length - 1], 25);
});

test('Min-Heap preserves min-heap invariant on push and extract-min', () => {
  let heap = [];
  for (const v of [42, 18, 35, 7, 29, 11]) {
    heap = heapPush(heap, v).heap;
  }
  assert.equal(heap[0], 7);
  const popped = heapPopMin(heap);
  assert.equal(popped.removed, 7);
  assert.equal(popped.heap[0], 11);
});

test('Dijkstra shortest path and sorting generators converge accurately', () => {
  const d = runDijkstraSteps('S', 'T');
  assert.equal(d.shortestDistance, 8);
  assert.equal(d.path[0], 'S');
  assert.equal(d.path[d.path.length - 1], 'T');

  const input = [42, 17, 89, 5, 63, 28, 12];
  const qs = generateSortSteps(input, 'quicksort');
  const ms = generateSortSteps(input, 'merge');
  const bs = generateSortSteps(input, 'bubble');
  assert.deepEqual(qs[qs.length - 1].array, [5, 12, 17, 28, 42, 63, 89]);
  assert.deepEqual(ms[ms.length - 1].array, [5, 12, 17, 28, 42, 63, 89]);
  assert.deepEqual(bs[bs.length - 1].array, [5, 12, 17, 28, 42, 63, 89]);
});

test('SOC Network scenarios switch cleanly between compromised and blocked when defense toggles', () => {
  for (const sc of Object.values(SOC_SCENARIOS)) {
    const openEv = sc.buildEvent(false, 1);
    const blockedEv = sc.buildEvent(true, 1);
    assert.equal(openEv.status, 'compromised');
    assert.equal(blockedEv.status, 'blocked');
    assert.ok(blockedEv.log.length > 10);
  }
});

test('Virtual Memory paging simulator distinguishes LRU vs FIFO and thrashing vs sequential TLB locality', () => {
  assert.ok(Object.keys(PAGING_WORKLOADS).length >= 3);
  const locLru = simulatePagingWorkload('locality', 'lru');
  const locFifo = simulatePagingWorkload('locality', 'fifo');
  assert.ok(locLru.pageFaults < locFifo.pageFaults, 'LRU should beat FIFO on hot-loop locality');
  assert.ok(locLru.totalLatency < locFifo.totalLatency);

  const thrash = simulatePagingWorkload('thrashing', 'lru');
  assert.equal(thrash.pageFaults, thrash.steps.length);
  assert.equal(thrash.tlbHits, 0);

  const seq = simulatePagingWorkload('sequential', 'lru');
  assert.ok(seq.tlbHitRatePct >= 60);
  assert.equal(seq.pageFaults, 3);
});

test('C++ Concurrency simulator models data races, mutex/atomic safety, AB-BA deadlock, and ring buffer', () => {
  assert.ok(Object.keys(CONCURRENCY_SCENARIOS).length >= 3);
  const raceUnsafe = getConcurrencyTrace('race', 'unsafe');
  const raceMutex = getConcurrencyTrace('race', 'mutex');
  const raceAtomic = getConcurrencyTrace('race', 'atomic');
  assert.equal(raceUnsafe.finalCounter, 1);
  assert.equal(raceUnsafe.hasHazard, true);
  assert.equal(raceMutex.finalCounter, 2);
  assert.equal(raceMutex.hasHazard, false);
  assert.equal(raceAtomic.finalCounter, 2);
  assert.equal(raceAtomic.hasHazard, false);

  const dlUnsafe = getConcurrencyTrace('deadlock', 'unsafe');
  const dlSafe = getConcurrencyTrace('deadlock', 'scoped_lock');
  assert.equal(dlUnsafe.endsInDeadlock, true);
  assert.equal(dlSafe.endsInDeadlock, false);
  assert.equal(dlSafe.finalCounter, 2);

  const ring = getConcurrencyTrace('ringbuf', 'sync');
  assert.equal(ring.finalCounter, 3);
  assert.equal(ring.hasHazard, false);
});

test('C++ OOP simulator models vtable dispatch, object slicing, diamond inheritance, and virtual destructors', () => {
  assert.equal(Object.keys(OOP_SCENARIOS).length, 4);
  const vtEnd = summarizeOopStep('vtable', 2);
  assert.equal(vtEnd.hasHazard, false);
  assert.match(vtEnd.dispatchTarget, /78\.5/);

  const sliced = summarizeOopStep('slicing', 1);
  assert.equal(sliced.hasHazard, true);
  const refSafe = summarizeOopStep('slicing', 2);
  assert.equal(refSafe.hasHazard, false);

  const diaBad = summarizeOopStep('diamond', 0);
  const diaGood = summarizeOopStep('diamond', 1);
  assert.equal(diaBad.hasHazard, true);
  assert.equal(diaGood.hasHazard, false);

  const leak = summarizeOopStep('vdtor', 1);
  const clean = summarizeOopStep('vdtor', 2);
  assert.equal(leak.hasHazard, true);
  assert.equal(clean.hasHazard, false);
  assert.equal(clean.objectBytes, 0);
});

test('STL Containers simulator models vector growth/invalidation, deque chunks, hash map rehash, and list splicing', () => {
  // std::vector geometric growth & iterator invalidation
  let v = createVectorState();
  assert.equal(v.items.length, 2);
  assert.equal(v.capacity, 2);
  v = vectorPushBack(v, 30);
  assert.equal(v.capacity, 4);
  assert.equal(v.reallocCount, 1);
  assert.equal(v.totalCopies, 2);
  assert.equal(v.iteratorsInvalidated, true);
  v = vectorPushBack(v, 40);
  assert.equal(v.capacity, 4);
  assert.equal(v.iteratorsInvalidated, false);
  v = vectorReserve(v, 8);
  assert.equal(v.capacity, 8);
  assert.equal(v.reallocCount, 2);
  v = vectorPopBack(v);
  assert.equal(v.items.length, 3);
  assert.equal(v.capacity, 8);

  // std::deque chunk growth without moving elements
  let d = createDequeState();
  d = dequePushFront(d, 10);
  assert.equal(d.chunks.length, 1);
  d = dequePushFront(d, 5);
  assert.equal(d.chunks.length, 2);
  d = dequePushBack(d, 40);
  d = dequePushBack(d, 50);
  assert.equal(d.chunks.length, 3);
  d = dequePopFront(d);
  assert.equal(d.size, 5);

  // std::unordered_map auto-rehash & lookup
  let hm = createHashMapState();
  assert.equal(hm.bucketCount, 4);
  hm = hashMapInsert(hm, 'gpu', 8);
  hm = hashMapInsert(hm, 'ssd', 512);
  assert.equal(hm.bucketCount, 4);
  hm = hashMapInsert(hm, 'nic', 10); // 5th item > load 1.0 -> rehash to 8
  assert.equal(hm.bucketCount, 8);
  assert.equal(hm.rehashCount, 1);
  assert.equal(hm.iteratorsInvalidated, true);
  const found = hashMapFind(hm, 'ssd');
  assert.equal(found.lastLookup.found, true);
  assert.equal(found.lastLookup.val, 512);
  const missed = hashMapFind(hm, 'missing_key');
  assert.equal(missed.lastLookup.found, false);

  // std::list doubly-linked O(1) splice
  let lst = createListState();
  assert.equal(lst.nodes.length, 3);
  lst = listPushFront(lst, 5);
  lst = listPushBack(lst, 99);
  lst = listInsertMid(lst, 42);
  assert.equal(lst.nodes.length, 6);
  lst = listEraseMid(lst);
  assert.equal(lst.nodes.length, 5);
});

test('Compilation & Linker simulator models 4-stage pipeline, undefined references, ODR violations, and static vs dynamic linking', () => {
  assert.equal(Object.keys(COMPILER_SCENARIOS).length, 4);
  const prepEnd = summarizeCompilerStep('preprocess', 3);
  assert.equal(prepEnd.activeStage, 'link');
  assert.equal(prepEnd.hasHazard, false);

  const symFail = summarizeCompilerStep('symbols', 1);
  const symOk = summarizeCompilerStep('symbols', 2);
  assert.equal(symFail.hasHazard, true);
  assert.equal(symOk.hasHazard, false);

  const odrFail = summarizeCompilerStep('odr', 0);
  const odrFix = summarizeCompilerStep('odr', 1);
  assert.equal(odrFail.hasHazard, true);
  assert.equal(odrFix.hasHazard, false);

  const dynStatic = summarizeCompilerStep('dynlink', 0);
  const dynShared = summarizeCompilerStep('dynlink', 1);
  assert.ok(dynStatic.totalBytes > dynShared.totalBytes);
});

test('Templates & Move Semantics simulator distinguishes O(N) deep copy from O(1) std::move and zero-cost RVO/constexpr', () => {
  assert.equal(Object.keys(TEMPLATE_SCENARIOS).length, 4);
  const deepCopy = summarizeTemplateStep('move', 1);
  const moved = summarizeTemplateStep('move', 2);
  assert.equal(deepCopy.copies, 1024);
  assert.equal(deepCopy.hasHazard, true);
  assert.equal(moved.copies, 0);
  assert.equal(moved.moves, 1);
  assert.equal(moved.hasHazard, false);

  const rvo = summarizeTemplateStep('nrvo', 1);
  assert.equal(rvo.copies, 0);
  assert.equal(rvo.moves, 0);

  const ce = summarizeTemplateStep('constexpr', 0);
  assert.equal(ce.hasHazard, false);
});

test('OS CPU Scheduler simulator computes deterministic FCFS, SJF, Round-Robin, and Priority metrics', () => {
  assert.equal(Object.keys(SCHEDULER_SCENARIOS).length, 4);
  const fcfs = runSchedulerSimulation('fcfs');
  const sjf = runSchedulerSimulation('sjf');
  const rr1 = runSchedulerSimulation('rr', 1);
  const rr4 = runSchedulerSimulation('rr', 4);
  const pri = runSchedulerSimulation('priority');

  assert.equal(fcfs.totalTicks, 12);
  assert.equal(sjf.totalTicks, 12);
  assert.ok(sjf.avgWaiting <= fcfs.avgWaiting, 'SJF should have avg waiting <= FCFS');
  assert.ok(rr1.contextSwitches > rr4.contextSwitches, 'Smaller RR quantum should trigger more context switches');
  assert.equal(pri.ticks[2].running.pid, 'P3', 'Highest priority P3 (pri 1) should preempt immediately at t=2');
});

test('TCP/IP & TLS 1.3 Network Stack simulator tracks handshake states, encapsulation layers, and congestion loss', () => {
  assert.equal(Object.keys(NETWORK_SCENARIOS).length, 4);
  const syn = summarizeNetworkStep('tcp_handshake', 0);
  const est = summarizeNetworkStep('tcp_handshake', 2);
  assert.equal(syn.clientState, 'SYN_SENT');
  assert.equal(est.clientState, 'ESTABLISHED');
  assert.equal(est.serverState, 'ESTABLISHED');

  const encap = summarizeNetworkStep('encap', 0);
  assert.equal(encap.layerCount, 4);

  const tlsEnd = summarizeNetworkStep('tls13', 2);
  assert.equal(tlsEnd.clientState, 'TLS_ESTABLISHED');

  const drop = summarizeNetworkStep('congestion', 1);
  const recover = summarizeNetworkStep('congestion', 2);
  assert.equal(drop.hasHazard, true);
  assert.equal(recover.hasHazard, false);
});

test('DSA Graph simulator computes exact BFS shortest hops, DFS back edges, Kruskal MST, and Kahn topological order', () => {
  const bfs = runBfsSteps('A', 'F');
  assert.equal(bfs.shortestHops, 3);
  assert.equal(bfs.path[0], 'A');
  assert.equal(bfs.path[bfs.path.length - 1], 'F');

  const dfs = runDfsSteps('A');
  assert.equal(dfs.order.length, 6);
  assert.ok(dfs.backEdges.length >= 1, 'Cyclic undirected graph should produce at least one DFS back edge');
  for (const id of dfs.order) {
    assert.ok(dfs.disc[id] > 0 && dfs.fin[id] > dfs.disc[id]);
  }

  const mst = runKruskalMstSteps();
  assert.equal(mst.accepted.length, 5);
  assert.equal(mst.totalWeight, 13);
  assert.ok(mst.rejected.length >= 2, 'Kruskal should reject cycle-forming edges via DSU');

  const topo = runTopoSortSteps();
  assert.equal(topo.isDag, true);
  assert.equal(topo.order.length, DSA_DAG_GRAPH.nodes.length);
  for (const e of DSA_DAG_GRAPH.edges) {
    assert.ok(
      topo.order.indexOf(e.from) < topo.order.indexOf(e.to),
      `Topological order must place ${e.from} before ${e.to}`
    );
  }
});

test('DSA Dynamic Programming simulator solves 0/1 Knapsack, LCS, Coin Change vs Greedy, and Fibonacci Memoization', () => {
  const knap = runKnapsackDpSteps(5);
  assert.equal(knap.optimalValue, 22);
  const totalWt = knap.chosen.reduce((acc, it) => acc + it.wt, 0);
  const totalVal = knap.chosen.reduce((acc, it) => acc + it.val, 0);
  assert.ok(totalWt <= 5);
  assert.equal(totalVal, 22);

  const lcs = runLcsDpSteps('ACDBE', 'ABCDE');
  assert.equal(lcs.length, 4);
  assert.equal(lcs.lcs.length, 4);

  const coins = runCoinChangeDpSteps([1, 5, 6, 8], 11);
  assert.equal(coins.minCoins, 2);
  assert.equal(coins.greedyCoins.length, 4);
  assert.ok(coins.minCoins < coins.greedyCoins.length, 'DP must beat Greedy on {1,5,6,8} -> 11');

  const fib = buildFibTreeComparison(5);
  assert.equal(fib.result, 5);
  assert.equal(fib.naiveCalls, 15);
  assert.equal(fib.uniqueSubproblems, 6);
  assert.equal(fib.redundantCalls, 9);
});

test('DSA Trees & Patterns simulator models Prefix Trie, Segment Tree range sum/update, Sliding Window, and Binary Search', () => {
  const root = createTrieRoot();
  for (const w of ['cat', 'car', 'card', 'dog']) trieInsert(root, w);
  const pref = trieSearchPrefix(root, 'ca');
  assert.equal(pref.prefixFound, true);
  assert.equal(pref.exactWord, false);
  assert.deepEqual(pref.completions, ['car', 'card', 'cat']);
  const exact = trieSearchPrefix(root, 'card');
  assert.equal(exact.exactWord, true);
  assert.ok(layoutTrieNodes(root).nodes.length >= 9);

  const arr = [3, 1, 4, 2, 6, 5, 1, 7];
  const seg = buildSegmentTree(arr);
  const q1 = querySegmentTree(seg, 1, 5);
  assert.equal(q1.sum, 1 + 4 + 2 + 6 + 5);
  assert.ok(q1.contributing.length <= 4);
  const upd = updateSegmentTree(seg, 3, 12);
  const q2 = querySegmentTree(upd.state, 1, 5);
  assert.equal(q2.sum, 1 + 4 + 12 + 6 + 5);
  assert.equal(upd.updatedNodes.length, 4);

  const sw = runSlidingWindowSteps([2, 3, 1, 2, 4, 3, 1, 5], 7);
  assert.equal(sw.bestLen, 2);
  assert.deepEqual(sw.bestRange, [4, 5]);

  const bsFound = runBinarySearchSteps([4, 9, 14, 19, 23, 28, 34, 41, 47, 55, 62, 71], 41);
  assert.equal(bsFound.found, true);
  assert.equal(bsFound.foundIndex, 7);
  assert.ok(bsFound.comparisons <= 4);

  const bsMiss = runBinarySearchSteps([4, 9, 14, 19, 23, 28, 34, 41, 47, 55, 62, 71], 50);
  assert.equal(bsMiss.found, false);
});

test('DSA Quiz Bank has 80 valid C++/DSA questions across 10 topics and scores/filters accurately', () => {
  assert.equal(DSA_TOPICS.length, 11);
  assert.equal(DSA_QUIZ_BANK.length, 80);

  const ids = new Set();
  for (const q of DSA_QUIZ_BANK) {
    assert.ok(!ids.has(q.id), `Duplicate question id ${q.id}`);
    ids.add(q.id);
    assert.equal(q.options.length, 4);
    assert.ok(q.correct >= 0 && q.correct < 4);
    assert.ok(q.explanation.length > 20);
  }

  const byTopic = computeTopicBreakdown(DSA_QUIZ_BANK, {});
  assert.equal(Object.keys(byTopic).length, 10);
  for (const [topic, stats] of Object.entries(byTopic)) {
    assert.equal(stats.total, 8, `Expected 8 questions in topic ${topic}`);
  }

  const answers = {
    'cmp-1': DSA_QUIZ_BANK.find((q) => q.id === 'cmp-1').correct,
    'str-1': (DSA_QUIZ_BANK.find((q) => q.id === 'str-1').correct + 1) % 4
  };
  const score = scoreDsaAttempt(DSA_QUIZ_BANK, answers);
  assert.equal(score.answered, 2);
  assert.equal(score.correct, 1);
  assert.equal(score.mistakes, 1);
  assert.equal(score.accuracy, 50);

  const mistakes = filterDsaQuestions(DSA_QUIZ_BANK, 'all', true, answers);
  assert.equal(mistakes.length, 1);
  assert.equal(mistakes[0].id, 'str-1');
});

test('DSA Animation Engines compute Big-O curves, vector shift, monotonic deque, hash rehash, sorting race, and KMP LPS', () => {
  const c16 = evaluateComplexityCurves(16);
  assert.equal(c16.o1, 1);
  assert.equal(c16.ologn, 4);
  assert.equal(c16.on, 16);
  assert.equal(c16.onlogn, 64);
  assert.equal(c16.on2, 256);
  assert.equal(c16.o2n, 65536);

  const vecSteps = buildVectorInsertAnimation([12, 27, 41, 58], 1, 99);
  assert.equal(vecSteps[0].cap, 4);
  const lastVec = vecSteps[vecSteps.length - 1];
  assert.equal(lastVec.cap, 8);
  assert.deepEqual(lastVec.arr, [12, 99, 27, 41, 58]);

  const dq = buildMonotonicDequeSteps([1, 3, -1, -3, 5, 3, 6, 7], 3);
  assert.deepEqual(dq.result, [3, 3, 5, 5, 6, 7]);

  let ht = createHashTableState(5);
  for (const k of [12, 22, 7, 19, 32]) {
    ht = hashTableInsert(ht, k);
  }
  assert.equal(ht.buckets.length, 5);
  assert.equal(ht.rehashCount, 0);
  ht = hashTableInsert(ht, 44);
  assert.equal(ht.didRehash, true);
  assert.equal(ht.buckets.length, 10);
  assert.equal(ht.rehashCount, 1);
  assert.equal(ht.count, 6);

  const sample = [42, 17, 88, 25, 63, 9, 74, 31];
  const expected = [9, 17, 25, 31, 42, 63, 74, 88];
  for (const algo of ['insertion', 'merge', 'quick', 'heap']) {
    const run = generateSortRaceFrames(sample, algo);
    assert.deepEqual(run.sorted, expected, `${algo} did not sort array properly`);
    assert.ok(run.frames.length >= 2);
    assert.ok(run.comparisons > 0);
  }

  assert.deepEqual(computeKmpLps('ABABCABAB'), [0, 0, 1, 2, 0, 1, 2, 3, 4]);
  const kmp = buildKmpMatchSteps('ABABDABACDABABCABAB', 'ABABCABAB');
  assert.deepEqual(kmp.matches, [10]);
  assert.ok(kmp.comparisons <= 30);
  const kmpRep = buildKmpMatchSteps('AAAAAAAAAB', 'AAAB');
  assert.deepEqual(kmpRep.matches, [6]);
});

test('SOC Guide triage drills and live section filter validate verdicts and search tokens', () => {
  assert.equal(SOC_TRIAGE_DRILLS.length, 6);
  const ids = new Set();
  for (const drill of SOC_TRIAGE_DRILLS) {
    assert.ok(!ids.has(drill.id), `Duplicate SOC drill id: ${drill.id}`);
    ids.add(drill.id);
    assert.equal(drill.options.length, 4);
    assert.ok(drill.answerIndex >= 0 && drill.answerIndex < 4);
    assert.ok(drill.mitre.startsWith('T1'));
    const ok = evaluateTriageVerdict(drill.id, drill.answerIndex);
    assert.equal(ok.isCorrect, true);
    const wrongIdx = (drill.answerIndex + 1) % 4;
    const bad = evaluateTriageVerdict(drill.id, wrongIdx);
    assert.equal(bad.isCorrect, false);
  }

  assert.equal(evaluateTriageVerdict('unknown-id', 0), null);
  assert.equal(evaluateTriageVerdict('kerberoasting', 99), null);

  const sampleSections = [
    { id: 'splunk', searchText: 'Splunk Enterprise SIEM Platform index=security stats count' },
    { id: 'sentinel', searchText: 'Microsoft Sentinel KQL SecurityEvent 4625 Kerberoasting' },
    { id: 'linux', searchText: 'Linux Log Analysis auth.log auditd cron' }
  ];
  assert.deepEqual(filterGuideSections(sampleSections, ''), ['splunk', 'sentinel', 'linux']);
  assert.deepEqual(filterGuideSections(sampleSections, 'kql 4625'), ['sentinel']);
  assert.deepEqual(filterGuideSections(sampleSections, 'nonexistent_token_xyz'), []);
  const cachedSections = sampleSections.map(section => ({
    id: section.id, searchTextLower: section.searchText.toLowerCase()
  }));
  for (const query of [' KQL 4625 ', 'LINUX log', '', 'missing']) {
    assert.deepEqual(filterGuideSections(cachedSections, query), filterGuideSections(sampleSections, query));
  }
});

test('Modern C++20/23 and Linux Kernel simulators expose 4 scenarios each with deterministic step summaries', () => {
  assert.equal(Object.keys(CPP20_SCENARIOS).length, 4);
  const cBad = summarizeCpp20Step('concepts', 2);
  const cGood = summarizeCpp20Step('concepts', 1);
  assert.equal(cBad.hasHazard, true);
  assert.equal(cGood.hasHazard, false);
  assert.equal(summarizeCpp20Step('ranges', 2).step.stages.length, 3);
  assert.equal(summarizeCpp20Step('coroutines', 1).step.stages.length, 3);
  assert.equal(summarizeCpp20Step('span_expected', 2).hasHazard, true);

  assert.equal(Object.keys(LINUX_SCENARIOS).length, 4);
  const cowSplit = summarizeLinuxStep('fork_cow', 2);
  assert.equal(cowSplit.hasHazard, true);
  assert.equal(summarizeLinuxStep('fd_pipe', 2).hasHazard, false);
  assert.equal(summarizeLinuxStep('epoll_io', 0).hasHazard, true);
  assert.equal(summarizeLinuxStep('epoll_io', 2).hasHazard, false);
  assert.equal(summarizeLinuxStep('namespaces', 2).hasHazard, false);
});

test('Network Routing simulator performs exact CIDR Longest-Prefix Match and models ARP, DNS, and NAT', () => {
  assert.equal(ipToUint32('10.20.4.15'), ((10 << 24) | (20 << 16) | (4 << 8) | 15) >>> 0);
  assert.equal(matchCidrRoute('10.20.4.15', SAMPLE_ROUTING_TABLE).winner.cidr, '10.20.4.0/24');
  assert.equal(matchCidrRoute('10.20.9.1', SAMPLE_ROUTING_TABLE).winner.cidr, '10.20.0.0/16');
  assert.equal(matchCidrRoute('10.1.2.3', SAMPLE_ROUTING_TABLE).winner.cidr, '10.0.0.0/8');
  assert.equal(matchCidrRoute('8.8.8.8', SAMPLE_ROUTING_TABLE).winner.cidr, '0.0.0.0/0');

  assert.equal(Object.keys(ROUTING_SCENARIOS).length, 4);
  assert.equal(summarizeRoutingStep('cidr_lpm', 2).step.nodes.length, 4);
  assert.equal(summarizeRoutingStep('arp_hop', 2).step.nodes.length, 4);
  assert.equal(summarizeRoutingStep('dns_recursive', 2).step.nodes.length, 4);
  assert.equal(summarizeRoutingStep('nat_pat', 2).step.nodes.length, 4);
});

test('Advanced DSA engines verify DSU path compression, Bellman-Ford negative cycles, Floyd-Warshall, Edmonds-Karp Max-Flow, and Fenwick BIT', () => {
  const dsu = runDsuSteps(8, [
    { type: 'union', a: 0, b: 1 },
    { type: 'union', a: 2, b: 3 },
    { type: 'union', a: 1, b: 3 },
    { type: 'union', a: 4, b: 5 },
    { type: 'union', a: 5, b: 6 },
    { type: 'union', a: 6, b: 7 },
    { type: 'union', a: 3, b: 7 },
    { type: 'find', x: 7 },
    { type: 'union', a: 2, b: 6 }
  ]);
  assert.equal(dsu.components, 1);
  assert.equal(dsu.finalParent[7], 0);
  const findStep = dsu.steps.find((s) => s.label.startsWith('find(7)'));
  assert.ok(findStep.compressed.length >= 1);

  const bfNodes = ['S', 'A', 'B', 'C', 'T'];
  const bfClean = runBellmanFordSteps(bfNodes, [
    { u: 0, v: 1, w: 6 },
    { u: 0, v: 2, w: 7 },
    { u: 1, v: 3, w: 5 },
    { u: 1, v: 2, w: 8 },
    { u: 2, v: 3, w: -3 },
    { u: 3, v: 1, w: -2 },
    { u: 1, v: 4, w: -4 },
    { u: 3, v: 4, w: 7 }
  ], 0);
  assert.equal(bfClean.hasNegativeCycle, false);
  assert.deepEqual(bfClean.dist, [0, 2, 7, 4, -2]);

  const bfNegCycle = runBellmanFordSteps(bfNodes, [
    { u: 0, v: 1, w: 1 },
    { u: 1, v: 2, w: -3 },
    { u: 2, v: 3, w: 1 },
    { u: 3, v: 1, w: -2 }
  ], 0);
  assert.equal(bfNegCycle.hasNegativeCycle, true);

  const INF = 1e9;
  const fw = runFloydWarshallSteps(['0', '1', '2', '3'], [
    [0, 3, INF, 7],
    [8, 0, 2, INF],
    [5, INF, 0, 1],
    [2, INF, INF, 0]
  ]);
  assert.deepEqual(fw.finalMatrix[0], [0, 3, 5, 6]);
  assert.deepEqual(fw.finalMatrix[1], [5, 0, 2, 3]);
  assert.deepEqual(fw.finalMatrix[3], [2, 5, 7, 0]);

  const ek = runEdmondsKarpSteps(
    ['S', 'A', 'B', 'C', 'D', 'T'],
    [
      { u: 0, v: 1, cap: 10 },
      { u: 0, v: 2, cap: 8 },
      { u: 1, v: 2, cap: 2 },
      { u: 1, v: 3, cap: 6 },
      { u: 2, v: 4, cap: 9 },
      { u: 3, v: 5, cap: 10 },
      { u: 4, v: 3, cap: 5 },
      { u: 4, v: 5, cap: 7 }
    ],
    0,
    5
  );
  assert.equal(ek.maxFlow, 15);
  assert.ok(ek.steps.length >= 4);

  const bit0 = createFenwickState([3, 2, -1, 6, 5, 4, -3, 3]);
  const s7 = fenwickPrefixSumSteps(bit0, 7);
  assert.equal(s7.sum, 3 + 2 - 1 + 6 + 5 + 4 - 3);
  assert.deepEqual(s7.visited.map((v) => v.index), [7, 6, 4]);
  const add3 = fenwickAddSteps(bit0, 3, 5);
  assert.deepEqual(add3.visited.map((v) => v.index), [3, 4, 8]);
  assert.equal(fenwickPrefixSumSteps(add3.nextState, 7).sum, s7.sum + 5);
});





