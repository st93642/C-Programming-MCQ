/* ==========================================================================
   Pure DSA Simulation Engines (Zero DOM / Three.js dependencies)
   Covers:
   1. Graph Algorithms: BFS, DFS (discovery/finish + back edges), Kruskal MST
      with Disjoint Set Union (DSU), and Topological Sort (Kahn's Algorithm)
   2. Dynamic Programming: 0/1 Knapsack, Longest Common Subsequence (LCS),
      Coin Change (DP vs Greedy), and Fibonacci Recursion vs Memoization
   3. Trees & Algorithmic Patterns: Prefix Trie, Segment Tree (Range Sum &
      Point Update), Sliding Window, and Binary Search
   ========================================================================== */

/* --------------------------------------------------------------------------
   1. Graph Algorithms: BFS, DFS, Kruskal MST (DSU), Topological Sort
   -------------------------------------------------------------------------- */
export const DSA_UNDIRECTED_GRAPH = {
  nodes: [
    { id: 'A', x: -3.8, y: 1.8, z: 0.4 },
    { id: 'B', x: -1.6, y: 3.1, z: -1.4 },
    { id: 'C', x: -1.4, y: 0.9, z: 1.7 },
    { id: 'D', x: 1.0, y: 3.05, z: 0.9 },
    { id: 'E', x: 1.35, y: 0.65, z: -1.65 },
    { id: 'F', x: 3.7, y: 2.0, z: 0.2 }
  ],
  edges: [
    { id: 'A-B', from: 'A', to: 'B', w: 3 },
    { id: 'A-C', from: 'A', to: 'C', w: 2 },
    { id: 'B-C', from: 'B', to: 'C', w: 1 },
    { id: 'B-D', from: 'B', to: 'D', w: 4 },
    { id: 'C-D', from: 'C', to: 'D', w: 8 },
    { id: 'C-E', from: 'C', to: 'E', w: 3 },
    { id: 'D-E', from: 'D', to: 'E', w: 2 },
    { id: 'D-F', from: 'D', to: 'F', w: 5 },
    { id: 'E-F', from: 'E', to: 'F', w: 6 }
  ]
};

export const DSA_DAG_GRAPH = {
  nodes: [
    { id: 'C1', label: 'CS101 Intro', x: -4.0, y: 2.8, z: -0.9 },
    { id: 'C2', label: 'Discrete Math', x: -4.0, y: 1.0, z: 1.3 },
    { id: 'C3', label: 'Data Structs', x: -1.3, y: 2.3, z: 0.2 },
    { id: 'C4', label: 'Architecture', x: -1.3, y: 0.8, z: -1.5 },
    { id: 'C5', label: 'Algorithms', x: 1.5, y: 2.5, z: 0.9 },
    { id: 'C6', label: 'Compilers', x: 3.9, y: 1.7, z: -0.3 }
  ],
  edges: [
    { id: 'C1->C3', from: 'C1', to: 'C3' },
    { id: 'C2->C3', from: 'C2', to: 'C3' },
    { id: 'C1->C4', from: 'C1', to: 'C4' },
    { id: 'C3->C5', from: 'C3', to: 'C5' },
    { id: 'C2->C5', from: 'C2', to: 'C5' },
    { id: 'C3->C6', from: 'C3', to: 'C6' },
    { id: 'C4->C6', from: 'C4', to: 'C6' },
    { id: 'C5->C6', from: 'C5', to: 'C6' }
  ]
};

function buildUndirectedAdj() {
  const adj = {};
  for (const n of DSA_UNDIRECTED_GRAPH.nodes) adj[n.id] = [];
  for (const e of DSA_UNDIRECTED_GRAPH.edges) {
    adj[e.from].push({ to: e.to, edgeId: e.id });
    adj[e.to].push({ to: e.from, edgeId: e.id });
  }
  for (const k of Object.keys(adj)) {
    adj[k].sort((a, b) => a.to.localeCompare(b.to));
  }
  return adj;
}

export function runBfsSteps(startId = 'A', targetId = 'F') {
  const adj = buildUndirectedAdj();
  const dist = {};
  const parent = {};
  for (const n of DSA_UNDIRECTED_GRAPH.nodes) {
    dist[n.id] = Infinity;
    parent[n.id] = null;
  }
  dist[startId] = 0;
  const queue = [startId];
  const visited = new Set([startId]);
  const order = [];
  const treeEdges = [];
  const steps = [
    {
      active: startId,
      queue: queue.slice(),
      visited: Array.from(visited),
      order: [],
      dist: { ...dist },
      treeEdges: [],
      path: [],
      line: 3,
      desc: `Enqueue source ${startId} with distance 0 (level 0).`
    }
  ];

  while (queue.length > 0) {
    const u = queue.shift();
    order.push(u);
    const newlyDiscovered = [];
    for (const nb of adj[u]) {
      if (!visited.has(nb.to)) {
        visited.add(nb.to);
        dist[nb.to] = dist[u] + 1;
        parent[nb.to] = u;
        queue.push(nb.to);
        treeEdges.push(nb.edgeId);
        newlyDiscovered.push(`${nb.to}(d=${dist[nb.to]})`);
      }
    }
    steps.push({
      active: u,
      queue: queue.slice(),
      visited: Array.from(visited),
      order: order.slice(),
      dist: { ...dist },
      treeEdges: treeEdges.slice(),
      path: [],
      line: newlyDiscovered.length ? 8 : 5,
      desc: newlyDiscovered.length
        ? `Dequeue ${u} (level ${dist[u]}). Discovered & enqueued: ${newlyDiscovered.join(', ')}.`
        : `Dequeue ${u} (level ${dist[u]}). All neighbors already visited.`
    });
  }

  const path = [];
  let cur = targetId;
  while (cur) {
    path.unshift(cur);
    cur = parent[cur];
  }
  steps.push({
    active: targetId,
    queue: [],
    visited: Array.from(visited),
    order: order.slice(),
    dist: { ...dist },
    treeEdges: treeEdges.slice(),
    path,
    line: 11,
    desc: `BFS complete! Shortest unweighted path ${path.join(' -> ')} (${dist[targetId]} hops).`
  });

  return { steps, order, dist, shortestHops: dist[targetId], path };
}

export function runDfsSteps(startId = 'A') {
  const adj = buildUndirectedAdj();
  const color = {};
  const disc = {};
  const fin = {};
  for (const n of DSA_UNDIRECTED_GRAPH.nodes) {
    color[n.id] = 'unvisited';
    disc[n.id] = 0;
    fin[n.id] = 0;
  }

  let timer = 0;
  const stack = [];
  const treeEdges = [];
  const backEdges = [];
  const order = [];
  const steps = [
    {
      active: startId,
      stack: [],
      color: { ...color },
      disc: { ...disc },
      fin: { ...fin },
      treeEdges: [],
      backEdges: [],
      order: [],
      line: 1,
      desc: `Initialize all vertices UNVISITED (white). Begin recursive DFS at ${startId}.`
    }
  ];

  function dfs(u, parentId) {
    timer += 1;
    disc[u] = timer;
    color[u] = 'visiting';
    stack.push(u);
    order.push(u);
    steps.push({
      active: u,
      stack: stack.slice(),
      color: { ...color },
      disc: { ...disc },
      fin: { ...fin },
      treeEdges: treeEdges.slice(),
      backEdges: backEdges.slice(),
      order: order.slice(),
      line: 3,
      desc: `Discover ${u} (disc=${disc[u]}). Push ${u} onto call stack [${stack.join(' -> ')}].`
    });

    for (const nb of adj[u]) {
      if (nb.to === parentId) continue;
      if (color[nb.to] === 'unvisited') {
        treeEdges.push(nb.edgeId);
        dfs(nb.to, u);
      } else if (color[nb.to] === 'visiting' && !backEdges.includes(nb.edgeId)) {
        backEdges.push(nb.edgeId);
        steps.push({
          active: u,
          stack: stack.slice(),
          color: { ...color },
          disc: { ...disc },
          fin: { ...fin },
          treeEdges: treeEdges.slice(),
          backEdges: backEdges.slice(),
          order: order.slice(),
          line: 7,
          desc: `Back edge detected (${u} -> ${nb.to})! Vertex ${nb.to} is currently on the active recursion stack (cycle found).`
        });
      }
    }

    timer += 1;
    fin[u] = timer;
    color[u] = 'done';
    stack.pop();
    steps.push({
      active: u,
      stack: stack.slice(),
      color: { ...color },
      disc: { ...disc },
      fin: { ...fin },
      treeEdges: treeEdges.slice(),
      backEdges: backEdges.slice(),
      order: order.slice(),
      line: 9,
      desc: `Finish ${u} (disc=${disc[u]}, fin=${fin[u]}). Backtrack up the call stack.`
    });
  }

  dfs(startId, null);
  return { steps, order, disc, fin, treeEdges, backEdges };
}

export function runKruskalMstSteps() {
  const sortedEdges = DSA_UNDIRECTED_GRAPH.edges
    .slice()
    .sort((a, b) => a.w - b.w || a.id.localeCompare(b.id));

  const parent = {};
  const rank = {};
  for (const n of DSA_UNDIRECTED_GRAPH.nodes) {
    parent[n.id] = n.id;
    rank[n.id] = 0;
  }

  function find(x) {
    if (parent[x] !== x) parent[x] = find(parent[x]);
    return parent[x];
  }

  function union(a, b) {
    const ra = find(a);
    const rb = find(b);
    if (ra === rb) return false;
    if (rank[ra] < rank[rb]) parent[ra] = rb;
    else if (rank[ra] > rank[rb]) parent[rb] = ra;
    else {
      parent[rb] = ra;
      rank[ra] += 1;
    }
    return true;
  }

  function snapshotRoots() {
    const roots = {};
    for (const n of DSA_UNDIRECTED_GRAPH.nodes) roots[n.id] = find(n.id);
    return roots;
  }

  const accepted = [];
  const rejected = [];
  let totalWeight = 0;
  const steps = [
    {
      edgeIndex: -1,
      candidate: null,
      decision: 'init',
      accepted: [],
      rejected: [],
      totalWeight: 0,
      components: snapshotRoots(),
      line: 2,
      desc: `Sort ${sortedEdges.length} edges by weight ascending. Each vertex starts in its own DSU set.`
    }
  ];

  for (let i = 0; i < sortedEdges.length; i++) {
    const e = sortedEdges[i];
    const ru = find(e.from);
    const rv = find(e.to);
    if (ru !== rv) {
      union(e.from, e.to);
      accepted.push(e.id);
      totalWeight += e.w;
      steps.push({
        edgeIndex: i,
        candidate: e,
        decision: 'accept',
        accepted: accepted.slice(),
        rejected: rejected.slice(),
        totalWeight,
        components: snapshotRoots(),
        line: 6,
        desc: `Accept edge ${e.from}-${e.to} (w=${e.w}): find(${e.from})=${ru} != find(${e.to})=${rv}. Union sets -> MST weight = ${totalWeight}.`
      });
    } else {
      rejected.push(e.id);
      steps.push({
        edgeIndex: i,
        candidate: e,
        decision: 'reject',
        accepted: accepted.slice(),
        rejected: rejected.slice(),
        totalWeight,
        components: snapshotRoots(),
        line: 5,
        desc: `Skip edge ${e.from}-${e.to} (w=${e.w}): find(${e.from}) == find(${e.to}) == ${ru}. Adding it would create a cycle!`
      });
    }
    if (accepted.length === DSA_UNDIRECTED_GRAPH.nodes.length - 1) {
      break;
    }
  }

  steps.push({
    edgeIndex: sortedEdges.length,
    candidate: null,
    decision: 'done',
    accepted: accepted.slice(),
    rejected: rejected.slice(),
    totalWeight,
    components: snapshotRoots(),
    line: 8,
    desc: `MST complete! Selected ${accepted.length} = V - 1 edges with minimum total weight ${totalWeight}.`
  });

  return { steps, accepted, rejected, totalWeight };
}

export function runTopoSortSteps() {
  const indeg = {};
  const adj = {};
  for (const n of DSA_DAG_GRAPH.nodes) {
    indeg[n.id] = 0;
    adj[n.id] = [];
  }
  for (const e of DSA_DAG_GRAPH.edges) {
    adj[e.from].push({ to: e.to, edgeId: e.id });
    indeg[e.to] += 1;
  }

  const queue = DSA_DAG_GRAPH.nodes.filter((n) => indeg[n.id] === 0).map((n) => n.id);
  const order = [];
  const removedEdges = [];
  const steps = [
    {
      active: null,
      queue: queue.slice(),
      order: [],
      indeg: { ...indeg },
      removedEdges: [],
      line: 3,
      desc: `Compute in-degrees for all ${DSA_DAG_GRAPH.nodes.length} DAG nodes. Seed queue with zero in-degree nodes: [${queue.join(', ')}].`
    }
  ];

  while (queue.length > 0) {
    const u = queue.shift();
    order.push(u);
    const unlocked = [];
    for (const nb of adj[u]) {
      indeg[nb.to] -= 1;
      removedEdges.push(nb.edgeId);
      if (indeg[nb.to] === 0) {
        queue.push(nb.to);
        unlocked.push(nb.to);
      }
    }
    steps.push({
      active: u,
      queue: queue.slice(),
      order: order.slice(),
      indeg: { ...indeg },
      removedEdges: removedEdges.slice(),
      line: unlocked.length ? 8 : 6,
      desc: unlocked.length
        ? `Emit ${u}. Decremented outgoing edges; unlocked zero in-degree node(s): ${unlocked.join(', ')}.`
        : `Emit ${u}. Decremented outgoing edges; remaining dependents still have prerequisites.`
    });
  }

  steps.push({
    active: null,
    queue: [],
    order: order.slice(),
    indeg: { ...indeg },
    removedEdges: removedEdges.slice(),
    line: 10,
    desc: `Valid topological ordering: ${order.join(' -> ')} (all ${order.length} nodes processed, acyclic DAG verified).`
  });

  return { steps, order, isDag: order.length === DSA_DAG_GRAPH.nodes.length };
}

/* --------------------------------------------------------------------------
   2. Dynamic Programming & Memoization Engines
   -------------------------------------------------------------------------- */
export const KNAPSACK_ITEMS = [
  { id: 'I1', name: 'Sensor', wt: 1, val: 6 },
  { id: 'I2', name: 'Battery', wt: 2, val: 10 },
  { id: 'I3', name: 'FPGA', wt: 3, val: 12 },
  { id: 'I4', name: 'NVMe', wt: 4, val: 16 }
];

export function runKnapsackDpSteps(capacity = 5, items = KNAPSACK_ITEMS) {
  const n = items.length;
  const dp = Array.from({ length: n + 1 }, () => Array(capacity + 1).fill(0));
  const clone = (m) => m.map((row) => row.slice());

  const steps = [
    {
      row: 0,
      col: 0,
      dp: clone(dp),
      deps: [],
      decision: 'init',
      chosen: [],
      line: 2,
      desc: `Base case: row 0 (0 items) and col 0 (capacity 0) are initialized to 0.`
    }
  ];

  for (let i = 1; i <= n; i++) {
    const item = items[i - 1];
    for (let w = 1; w <= capacity; w++) {
      const skip = dp[i - 1][w];
      let take = -1;
      const deps = [{ r: i - 1, c: w, kind: 'skip' }];
      if (item.wt <= w) {
        take = item.val + dp[i - 1][w - item.wt];
        deps.push({ r: i - 1, c: w - item.wt, kind: 'take' });
      }
      const picked = take > skip;
      dp[i][w] = picked ? take : skip;
      steps.push({
        row: i,
        col: w,
        dp: clone(dp),
        deps,
        decision: picked ? 'take' : 'skip',
        chosen: [],
        line: picked ? 6 : 4,
        desc: item.wt <= w
          ? `dp[${i}][${w}] (${item.name}, wt=${item.wt}, val=${item.val}): max(skip=${skip}, take=${item.val}+dp[${i - 1}][${w - item.wt}]=${take}) = ${dp[i][w]} (${picked ? 'TAKE' : 'SKIP'}).`
          : `dp[${i}][${w}] (${item.name}, wt=${item.wt} > ${w}): too heavy, inherit skip dp[${i - 1}][${w}] = ${skip}.`
      });
    }
  }

  // Backtrack optimal chosen items
  const chosen = [];
  const backtrackCells = [];
  let w = capacity;
  for (let i = n; i >= 1; i--) {
    backtrackCells.push({ r: i, c: w });
    if (dp[i][w] !== dp[i - 1][w]) {
      chosen.unshift(items[i - 1]);
      w -= items[i - 1].wt;
    }
  }
  backtrackCells.push({ r: 0, c: w });

  steps.push({
    row: n,
    col: capacity,
    dp: clone(dp),
    deps: [],
    decision: 'done',
    chosen,
    backtrackCells,
    line: 8,
    desc: `Optimal value dp[${n}][${capacity}] = ${dp[n][capacity]} using [${chosen.map((x) => `${x.name}(w=${x.wt},v=${x.val})`).join(' + ')}].`
  });

  return { steps, optimalValue: dp[n][capacity], chosen, items, capacity };
}

export function runLcsDpSteps(s1 = 'ACDBE', s2 = 'ABCDE') {
  const m = s1.length;
  const n = s2.length;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  const clone = (mat) => mat.map((row) => row.slice());

  const steps = [
    {
      row: 0,
      col: 0,
      dp: clone(dp),
      deps: [],
      match: false,
      lcsPath: [],
      line: 2,
      desc: `Compare "${s1}" vs "${s2}". Base row 0 and col 0 are 0 (empty prefix has LCS length 0).`
    }
  ];

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const isMatch = s1[i - 1] === s2[j - 1];
      let deps;
      if (isMatch) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
        deps = [{ r: i - 1, c: j - 1, kind: 'match' }];
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
        deps = [
          { r: i - 1, c: j, kind: dp[i - 1][j] >= dp[i][j - 1] ? 'take' : 'skip' },
          { r: i, c: j - 1, kind: dp[i][j - 1] > dp[i - 1][j] ? 'take' : 'skip' }
        ];
      }
      steps.push({
        row: i,
        col: j,
        dp: clone(dp),
        deps,
        match: isMatch,
        lcsPath: [],
        line: isMatch ? 5 : 7,
        desc: isMatch
          ? `Match '${s1[i - 1]}' == '${s2[j - 1]}': dp[${i}][${j}] = dp[${i - 1}][${j - 1}] + 1 = ${dp[i][j]}.`
          : `Mismatch '${s1[i - 1]}' != '${s2[j - 1]}': dp[${i}][${j}] = max(up=${dp[i - 1][j]}, left=${dp[i][j - 1]}) = ${dp[i][j]}.`
      });
    }
  }

  let i = m;
  let j = n;
  const lcsChars = [];
  const lcsPath = [];
  while (i > 0 && j > 0) {
    lcsPath.push({ r: i, c: j });
    if (s1[i - 1] === s2[j - 1]) {
      lcsChars.unshift(s1[i - 1]);
      i -= 1;
      j -= 1;
    } else if (dp[i - 1][j] >= dp[i][j - 1]) {
      i -= 1;
    } else {
      j -= 1;
    }
  }
  const lcs = lcsChars.join('');
  steps.push({
    row: m,
    col: n,
    dp: clone(dp),
    deps: [],
    match: true,
    lcsPath,
    lcs,
    line: 9,
    desc: `LCS length = ${dp[m][n]} -> "${lcs}". Diagonal jumps mark each matched character.`
  });

  return { steps, length: dp[m][n], lcs, s1, s2 };
}

export function runCoinChangeDpSteps(coins = [1, 5, 6, 8], amount = 11) {
  const INF = 999;
  const dp = Array(amount + 1).fill(INF);
  const choice = Array(amount + 1).fill(-1);
  dp[0] = 0;

  // Compute greedy baseline to highlight why greedy fails on {1, 5, 6, 8} for amount 11 (8+1+1+1 = 4 coins vs 5+6 = 2 coins)
  const descCoins = coins.slice().sort((a, b) => b - a);
  let rem = amount;
  const greedyCoins = [];
  for (const c of descCoins) {
    while (rem >= c) {
      greedyCoins.push(c);
      rem -= c;
    }
  }

  const steps = [
    {
      amount: 0,
      dp: dp.slice(),
      choice: choice.slice(),
      fromAmount: -1,
      coinUsed: -1,
      bestCoins: [],
      line: 2,
      desc: `Base case dp[0] = 0 coins. All amounts 1..${amount} start at INF. Note: Greedy picks [${greedyCoins.join('+')}] = ${greedyCoins.length} coins!`
    }
  ];

  for (let a = 1; a <= amount; a++) {
    let bestPrev = -1;
    let bestCoin = -1;
    for (const c of coins) {
      if (a - c >= 0 && dp[a - c] + 1 < dp[a]) {
        dp[a] = dp[a - c] + 1;
        choice[a] = c;
        bestPrev = a - c;
        bestCoin = c;
      }
    }
    steps.push({
      amount: a,
      dp: dp.slice(),
      choice: choice.slice(),
      fromAmount: bestPrev,
      coinUsed: bestCoin,
      bestCoins: [],
      line: 6,
      desc: bestCoin !== -1
        ? `dp[${a}] = dp[${bestPrev}] + 1 = ${dp[a]} coin(s) (using coin ${bestCoin}).`
        : `dp[${a}] remains unreachable (INF).`
    });
  }

  const bestCoins = [];
  let cur = amount;
  while (cur > 0 && choice[cur] !== -1) {
    bestCoins.push(choice[cur]);
    cur -= choice[cur];
  }

  steps.push({
    amount,
    dp: dp.slice(),
    choice: choice.slice(),
    fromAmount: -1,
    coinUsed: -1,
    bestCoins,
    line: 8,
    desc: `DP optimal for ${amount}: ${dp[amount]} coins [${bestCoins.join(' + ')}], beating Greedy's ${greedyCoins.length} coins [${greedyCoins.join('+')}]!`
  });

  return { steps, minCoins: dp[amount], bestCoins, greedyCoins, coins, amount };
}

export function buildFibTreeComparison(n = 5) {
  const nodes = [];
  const edges = [];
  const memoSeen = new Set();
  let nextId = 0;

  function build(k, depth, x, spread, parentId) {
    const id = `f${nextId++}`;
    const isCached = memoSeen.has(k);
    if (!isCached) memoSeen.add(k);
    const val = k <= 1 ? k : null;
    nodes.push({ id, k, depth, x, y: 4.0 - depth * 0.92, isCached, val });
    if (parentId) edges.push({ from: parentId, to: id, isCached });
    if (k <= 1) return k;
    const leftVal = build(k - 1, depth + 1, x - spread, spread * 0.54, id);
    const rightVal = build(k - 2, depth + 1, x + spread, spread * 0.54, id);
    const computed = leftVal + rightVal;
    const rec = nodes.find((nd) => nd.id === id);
    if (rec) rec.val = computed;
    return computed;
  }

  const result = build(n, 0, 0, 2.55, null);
  const naiveCalls = nodes.length;
  const uniqueSubproblems = memoSeen.size;
  const redundantCalls = naiveCalls - uniqueSubproblems;
  return { n, result, nodes, edges, naiveCalls, uniqueSubproblems, redundantCalls };
}

/* --------------------------------------------------------------------------
   3. Trees & Algorithmic Patterns: Prefix Trie, Segment Tree, Sliding Window,
      Binary Search
   -------------------------------------------------------------------------- */
export function createTrieRoot() {
  return { ch: '*', isEnd: false, children: {} };
}

export function trieInsert(root, rawWord) {
  const word = String(rawWord || '').toLowerCase().replace(/[^a-z]/g, '').slice(0, 8);
  if (!word) return { word: '', inserted: false, path: ['*'] };
  let cur = root;
  const path = ['*'];
  let created = 0;
  for (let i = 0; i < word.length; i++) {
    const c = word[i];
    if (!cur.children[c]) {
      cur.children[c] = { ch: c, isEnd: false, children: {} };
      created += 1;
    }
    cur = cur.children[c];
    path.push(word.slice(0, i + 1));
  }
  const wasEnd = cur.isEnd;
  cur.isEnd = true;
  return { word, inserted: !wasEnd, createdNodes: created, path };
}

export function trieSearchPrefix(root, rawQuery) {
  const q = String(rawQuery || '').toLowerCase().replace(/[^a-z]/g, '').slice(0, 8);
  let cur = root;
  const path = ['*'];
  for (let i = 0; i < q.length; i++) {
    const c = q[i];
    if (!cur.children[c]) {
      return { query: q, prefixFound: false, exactWord: false, path, completions: [] };
    }
    cur = cur.children[c];
    path.push(q.slice(0, i + 1));
  }
  const completions = [];
  function collect(node, prefix) {
    if (node.isEnd) completions.push(prefix);
    const keys = Object.keys(node.children).sort();
    for (const k of keys) collect(node.children[k], prefix + k);
  }
  collect(cur, q);
  return { query: q, prefixFound: true, exactWord: Boolean(q && cur.isEnd), path, completions };
}

export function layoutTrieNodes(root) {
  const nodes = [];
  const edges = [];

  function countLeaves(node) {
    const keys = Object.keys(node.children);
    if (!keys.length) return 1;
    return keys.reduce((acc, k) => acc + countLeaves(node.children[k]), 0);
  }

  const totalLeaves = Math.max(countLeaves(root), 1);
  const totalSpan = Math.min(9.6, Math.max(5.8, totalLeaves * 1.45));

  function walk(node, prefix, depth, xMin, xMax, parentId) {
    const x = (xMin + xMax) * 0.5;
    const y = 4.0 - depth * 1.05;
    const id = prefix || '*';
    nodes.push({ id, ch: node.ch, prefix, depth, x, y, isEnd: node.isEnd });
    if (parentId) edges.push({ from: parentId, to: id });

    const keys = Object.keys(node.children).sort();
    if (!keys.length) return;
    const childLeaves = keys.map((k) => countLeaves(node.children[k]));
    const sumLeaves = childLeaves.reduce((a, b) => a + b, 0);
    let cursor = xMin;
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const frac = childLeaves[i] / sumLeaves;
      const nextCursor = cursor + (xMax - xMin) * frac;
      walk(node.children[k], prefix + k, depth + 1, cursor, nextCursor, id);
      cursor = nextCursor;
    }
  }

  walk(root, '', 0, -totalSpan / 2, totalSpan / 2, null);
  return { nodes, edges };
}

// Segment Tree (Range Sum Query + Point Update)
export function buildSegmentTree(arr) {
  const n = arr.length;
  const tree = [];
  function build(idx, l, r, depth, xMin, xMax) {
    const x = (xMin + xMax) * 0.5;
    const y = 3.9 - depth * 1.12;
    if (l === r) {
      tree[idx] = { idx, l, r, sum: arr[l], depth, x, y };
      return arr[l];
    }
    const mid = (l + r) >> 1;
    const leftSum = build(idx * 2, l, mid, depth + 1, xMin, x);
    const rightSum = build(idx * 2 + 1, mid + 1, r, depth + 1, x, xMax);
    tree[idx] = { idx, l, r, sum: leftSum + rightSum, depth, x, y };
    return leftSum + rightSum;
  }
  build(1, 0, n - 1, 0, -5.1, 5.1);
  return { arr: arr.slice(), tree };
}

export function querySegmentTree(segState, ql, qr) {
  const visited = [];
  const contributing = [];
  const { tree } = segState;

  function query(idx) {
    const node = tree[idx];
    if (!node) return 0;
    visited.push(idx);
    if (ql > node.r || qr < node.l) return 0;
    if (ql <= node.l && node.r <= qr) {
      contributing.push(idx);
      return node.sum;
    }
    return query(idx * 2) + query(idx * 2 + 1);
  }

  const sum = query(1);
  return { ql, qr, sum, visited, contributing };
}

export function updateSegmentTree(segState, targetIdx, newVal) {
  const nextArr = segState.arr.slice();
  nextArr[targetIdx] = newVal;
  const rebuilt = buildSegmentTree(nextArr);
  const updatedNodes = [];

  function trace(idx) {
    const node = rebuilt.tree[idx];
    if (!node) return;
    updatedNodes.push(idx);
    if (node.l === node.r) return;
    const mid = (node.l + node.r) >> 1;
    if (targetIdx <= mid) trace(idx * 2);
    else trace(idx * 2 + 1);
  }
  trace(1);
  return { state: rebuilt, updatedNodes, targetIdx, newVal };
}

// Sliding Window: Minimum Size Subarray with Sum >= Target (O(n))
export function runSlidingWindowSteps(arr = [2, 3, 1, 2, 4, 3, 1, 5], target = 7) {
  let left = 0;
  let sum = 0;
  let bestLen = Infinity;
  let bestRange = null;
  const steps = [
    {
      left: 0,
      right: -1,
      sum: 0,
      bestLen: Infinity,
      bestRange: null,
      action: 'init',
      line: 2,
      desc: `Find shortest contiguous subarray with sum >= ${target}. Initialize L=0, sum=0.`
    }
  ];

  for (let right = 0; right < arr.length; right++) {
    sum += arr[right];
    steps.push({
      left,
      right,
      sum,
      bestLen,
      bestRange,
      action: 'expand',
      line: 4,
      desc: `Expand R -> ${right} (add ${arr[right]}): window [${left}..${right}] has sum = ${sum}.`
    });
    while (sum >= target) {
      const len = right - left + 1;
      if (len < bestLen) {
        bestLen = len;
        bestRange = [left, right];
      }
      steps.push({
        left,
        right,
        sum,
        bestLen,
        bestRange,
        action: 'valid',
        line: 6,
        desc: `Valid window [${left}..${right}] (sum=${sum} >= ${target}, len=${len}). Best len = ${bestLen}. Now shrink from L.`
      });
      sum -= arr[left];
      left += 1;
      steps.push({
        left,
        right,
        sum,
        bestLen,
        bestRange,
        action: 'shrink',
        line: 7,
        desc: `Shrink L -> ${left} (removed ${arr[left - 1]}): remaining sum = ${sum}.`
      });
    }
  }

  steps.push({
    left: bestRange ? bestRange[0] : 0,
    right: bestRange ? bestRange[1] : -1,
    sum: bestRange ? arr.slice(bestRange[0], bestRange[1] + 1).reduce((a, b) => a + b, 0) : 0,
    bestLen,
    bestRange,
    action: 'done',
    line: 9,
    desc: bestRange
      ? `Complete in O(n)! Shortest valid window is [${bestRange[0]}..${bestRange[1]}] = [${arr.slice(bestRange[0], bestRange[1] + 1).join(', ')}] (len ${bestLen}).`
      : `No subarray reaches sum >= ${target}.`
  });

  return { steps, arr, target, bestLen: bestLen === Infinity ? 0 : bestLen, bestRange };
}

// Binary Search (O(log n))
export function runBinarySearchSteps(arr = [4, 9, 14, 19, 23, 28, 34, 41, 47, 55, 62, 71], target = 41) {
  let lo = 0;
  let hi = arr.length - 1;
  let foundIndex = -1;
  const steps = [
    {
      lo,
      mid: -1,
      hi,
      foundIndex: -1,
      comparisons: 0,
      line: 2,
      desc: `Search for ${target} in sorted array of ${arr.length} elements: lo=${lo}, hi=${hi}.`
    }
  ];
  let comparisons = 0;

  while (lo <= hi) {
    const mid = lo + ((hi - lo) >> 1);
    comparisons += 1;
    if (arr[mid] === target) {
      foundIndex = mid;
      steps.push({
        lo,
        mid,
        hi,
        foundIndex,
        comparisons,
        line: 5,
        desc: `mid=${mid} (arr[${mid}]=${arr[mid]} == ${target}): FOUND in ${comparisons} comparison(s)!`
      });
      break;
    }
    if (arr[mid] < target) {
      steps.push({
        lo,
        mid,
        hi,
        foundIndex: -1,
        comparisons,
        line: 6,
        desc: `mid=${mid} (arr[${mid}]=${arr[mid]} < ${target}): discard left half [${lo}..${mid}], set lo = ${mid + 1}.`
      });
      lo = mid + 1;
    } else {
      steps.push({
        lo,
        mid,
        hi,
        foundIndex: -1,
        comparisons,
        line: 7,
        desc: `mid=${mid} (arr[${mid}]=${arr[mid]} > ${target}): discard right half [${mid}..${hi}], set hi = ${mid - 1}.`
      });
      hi = mid - 1;
    }
  }

  if (foundIndex === -1) {
    steps.push({
      lo,
      mid: -1,
      hi,
      foundIndex: -1,
      comparisons,
      line: 9,
      desc: `lo (${lo}) > hi (${hi}): target ${target} is NOT in the array (${comparisons} comparisons).`
    });
  }

  return { steps, arr, target, found: foundIndex !== -1, foundIndex, comparisons };
}
