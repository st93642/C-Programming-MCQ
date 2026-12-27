/* --------------------------------------------------------------------------
   3. 3D Data Structures & Algorithms Pure Engines
   -------------------------------------------------------------------------- */

// 3A. AVL / BST with height & rotation tracking
function avlHeight(node) {
  return node ? node.h : 0;
}

function updateHeight(node) {
  node.h = 1 + Math.max(avlHeight(node.left), avlHeight(node.right));
  return node;
}

function balanceFactor(node) {
  return node ? avlHeight(node.left) - avlHeight(node.right) : 0;
}

function rotateRight(y) {
  const x = y.left;
  const t2 = x.right;
  x.right = y;
  y.left = t2;
  updateHeight(y);
  updateHeight(x);
  return x;
}

function rotateLeft(x) {
  const y = x.right;
  const t2 = y.left;
  y.left = x;
  x.right = t2;
  updateHeight(x);
  updateHeight(y);
  return y;
}

export function insertAvl(root, val, log = []) {
  if (!root) {
    return { val, h: 1, left: null, right: null };
  }
  if (val < root.val) {
    root.left = insertAvl(root.left, val, log);
  } else if (val > root.val) {
    root.right = insertAvl(root.right, val, log);
  } else {
    return root;
  }
  updateHeight(root);
  const bf = balanceFactor(root);

  if (bf > 1 && val < root.left.val) {
    log.push(`Right Rotation (LL) at ${root.val}`);
    return rotateRight(root);
  }
  if (bf < -1 && val > root.right.val) {
    log.push(`Left Rotation (RR) at ${root.val}`);
    return rotateLeft(root);
  }
  if (bf > 1 && val > root.left.val) {
    log.push(`Left-Right Rotation (LR) at ${root.val}`);
    root.left = rotateLeft(root.left);
    return rotateRight(root);
  }
  if (bf < -1 && val < root.right.val) {
    log.push(`Right-Left Rotation (RL) at ${root.val}`);
    root.right = rotateRight(root.right);
    return rotateLeft(root);
  }
  return root;
}

export function layoutTreeNodes(root) {
  const nodes = [];
  const edges = [];
  function walk(node, depth, x, spread) {
    if (!node) return;
    nodes.push({
      val: node.val,
      depth,
      x,
      y: 3.6 - depth * 1.35,
      bf: balanceFactor(node),
      h: node.h
    });
    if (node.left) {
      const lx = x - spread;
      edges.push({ from: node.val, to: node.left.val, x1: x, y1: 3.6 - depth * 1.35, x2: lx, y2: 3.6 - (depth + 1) * 1.35 });
      walk(node.left, depth + 1, lx, spread * 0.54);
    }
    if (node.right) {
      const rx = x + spread;
      edges.push({ from: node.val, to: node.right.val, x1: x, y1: 3.6 - depth * 1.35, x2: rx, y2: 3.6 - (depth + 1) * 1.35 });
      walk(node.right, depth + 1, rx, spread * 0.54);
    }
  }
  walk(root, 0, 0, 2.75);
  return { nodes, edges };
}

export function searchTreePath(root, target) {
  const path = [];
  let cur = root;
  let found = false;
  while (cur) {
    path.push(cur.val);
    if (cur.val === target) {
      found = true;
      break;
    }
    cur = target < cur.val ? cur.left : cur.right;
  }
  return { path, found };
}

// 3B. Min-Heap (std::priority_queue)
export function heapPush(arr, value) {
  const next = arr.slice();
  const swaps = [];
  next.push(value);
  let i = next.length - 1;
  while (i > 0) {
    const parent = (i - 1) >> 1;
    if (next[parent] <= next[i]) break;
    swaps.push([parent, i]);
    const tmp = next[parent];
    next[parent] = next[i];
    next[i] = tmp;
    i = parent;
  }
  return { heap: next, swaps };
}

export function heapPopMin(arr) {
  if (arr.length === 0) return { heap: [], removed: null, swaps: [] };
  const next = arr.slice();
  const removed = next[0];
  const last = next.pop();
  const swaps = [];
  if (next.length > 0) {
    next[0] = last;
    let i = 0;
    while (true) {
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      let smallest = i;
      if (l < next.length && next[l] < next[smallest]) smallest = l;
      if (r < next.length && next[r] < next[smallest]) smallest = r;
      if (smallest === i) break;
      swaps.push([i, smallest]);
      const tmp = next[i];
      next[i] = next[smallest];
      next[smallest] = tmp;
      i = smallest;
    }
  }
  return { heap: next, removed, swaps };
}

// 3C. Weighted Graph Dijkstra
export const GRAPH_DATA = {
  nodes: [
    { id: 'S', label: 'S (0)', x: -3.6, y: 1.8, z: 0.4 },
    { id: 'A', label: 'A', x: -1.4, y: 2.9, z: -1.2 },
    { id: 'B', label: 'B', x: -1.2, y: 0.8, z: 1.6 },
    { id: 'C', label: 'C', x: 1.2, y: 2.6, z: 1.0 },
    { id: 'D', label: 'D', x: 1.4, y: 0.9, z: -1.4 },
    { id: 'T', label: 'T (Goal)', x: 3.7, y: 1.9, z: 0.1 }
  ],
  edges: [
    { from: 'S', to: 'A', w: 4 },
    { from: 'S', to: 'B', w: 2 },
    { from: 'B', to: 'A', w: 1 },
    { from: 'A', to: 'C', w: 3 },
    { from: 'B', to: 'D', w: 5 },
    { from: 'A', to: 'D', w: 6 },
    { from: 'C', to: 'T', w: 2 },
    { from: 'D', to: 'T', w: 1 },
    { from: 'C', to: 'D', w: 2 }
  ]
};

export function runDijkstraSteps(startId = 'S', targetId = 'T') {
  const dist = {};
  const prev = {};
  const visited = new Set();
  for (const n of GRAPH_DATA.nodes) {
    dist[n.id] = n.id === startId ? 0 : Infinity;
    prev[n.id] = null;
  }

  const adj = {};
  for (const n of GRAPH_DATA.nodes) adj[n.id] = [];
  for (const e of GRAPH_DATA.edges) {
    adj[e.from].push({ to: e.to, w: e.w });
    adj[e.to].push({ to: e.from, w: e.w });
  }

  const steps = [{
    active: startId,
    visited: [],
    dist: { ...dist },
    path: [],
    desc: `Initialize dist[${startId}] = 0 and all other vertices to infinity.`
  }];

  while (visited.size < GRAPH_DATA.nodes.length) {
    let u = null;
    let best = Infinity;
    for (const n of GRAPH_DATA.nodes) {
      if (!visited.has(n.id) && dist[n.id] < best) {
        best = dist[n.id];
        u = n.id;
      }
    }
    if (!u) break;
    visited.add(u);
    const relaxed = [];
    for (const edge of adj[u]) {
      if (visited.has(edge.to)) continue;
      const alt = dist[u] + edge.w;
      if (alt < dist[edge.to]) {
        dist[edge.to] = alt;
        prev[edge.to] = u;
        relaxed.push(`${edge.to}=${alt}`);
      }
    }
    steps.push({
      active: u,
      visited: Array.from(visited),
      dist: { ...dist },
      path: [],
      desc: relaxed.length
        ? `Visit ${u} (dist ${dist[u]}). Relaxed neighbors: ${relaxed.join(', ')}.`
        : `Visit ${u} (dist ${dist[u]}). No shorter paths found.`
    });
  }

  const path = [];
  let cur = targetId;
  while (cur) {
    path.unshift(cur);
    cur = prev[cur];
  }
  steps.push({
    active: targetId,
    visited: Array.from(visited),
    dist: { ...dist },
    path,
    desc: `Shortest path ${path.join(' -> ')} with total weight ${dist[targetId]}.`
  });
  return { steps, shortestDistance: dist[targetId], path };
}

// 3D. Sorting steps generator (Quicksort & Bubble Sort)
export function generateSortSteps(initialArr, algo = 'quicksort') {
  const arr = initialArr.slice();
  const steps = [{ array: arr.slice(), compare: [], pivot: -1, sorted: [], comps: 0, swaps: 0, desc: `Initial unsorted array [${arr.join(', ')}].` }];
  let comps = 0;
  let swaps = 0;

  if (algo === 'merge') {
    const aux = arr.slice();
    function ms(lo, hi) {
      if (lo >= hi) return;
      const mid = (lo + hi) >> 1;
      ms(lo, mid);
      ms(mid + 1, hi);
      let i = lo;
      let j = mid + 1;
      let k = lo;
      while (i <= mid && j <= hi) {
        comps++;
        if (arr[i] <= arr[j]) {
          aux[k++] = arr[i++];
        } else {
          aux[k++] = arr[j++];
        }
      }
      while (i <= mid) aux[k++] = arr[i++];
      while (j <= hi) aux[k++] = arr[j++];
      for (let p = lo; p <= hi; p++) {
        arr[p] = aux[p];
        swaps++;
      }
      const range = [];
      for (let p = lo; p <= hi; p++) range.push(p);
      steps.push({
        array: arr.slice(),
        compare: range,
        pivot: mid,
        sorted: lo === 0 && hi === arr.length - 1 ? range : [],
        comps,
        swaps,
        desc: `Merged sorted halves [${lo}..${mid}] and [${mid + 1}..${hi}] -> [${arr.slice(lo, hi + 1).join(', ')}].`
      });
    }
    ms(0, arr.length - 1);
  } else if (algo === 'bubble') {
    const sorted = [];
    for (let i = 0; i < arr.length; i++) {
      let swapped = false;
      for (let j = 0; j < arr.length - i - 1; j++) {
        comps++;
        if (arr[j] > arr[j + 1]) {
          const t = arr[j];
          arr[j] = arr[j + 1];
          arr[j + 1] = t;
          swaps++;
          swapped = true;
          steps.push({
            array: arr.slice(),
            compare: [j, j + 1],
            pivot: -1,
            sorted: sorted.slice(),
            comps,
            swaps,
            desc: `Swapped ${arr[j + 1]} and ${arr[j]} at indices [${j}, ${j + 1}].`
          });
        }
      }
      sorted.push(arr.length - 1 - i);
      if (!swapped) break;
    }
  } else {
    const sortedSet = new Set();
    function qs(lo, hi) {
      if (lo >= hi) {
        if (lo === hi) sortedSet.add(lo);
        return;
      }
      const pivotVal = arr[hi];
      let i = lo;
      for (let j = lo; j < hi; j++) {
        comps++;
        if (arr[j] <= pivotVal) {
          if (i !== j) {
            const t = arr[i];
            arr[i] = arr[j];
            arr[j] = t;
            swaps++;
            steps.push({
              array: arr.slice(),
              compare: [i, j],
              pivot: hi,
              sorted: Array.from(sortedSet),
              comps,
              swaps,
              desc: `Partition pivot ${pivotVal}: swapped index ${i} and ${j}.`
            });
          }
          i++;
        }
      }
      if (i !== hi) {
        const t = arr[i];
        arr[i] = arr[hi];
        arr[hi] = t;
        swaps++;
      }
      sortedSet.add(i);
      steps.push({
        array: arr.slice(),
        compare: [i],
        pivot: i,
        sorted: Array.from(sortedSet),
        comps,
        swaps,
        desc: `Placed pivot ${arr[i]} into final sorted slot [${i}].`
      });
      qs(lo, i - 1);
      qs(i + 1, hi);
    }
    qs(0, arr.length - 1);
  }

  steps.push({
    array: arr.slice(),
    compare: [],
    pivot: -1,
    sorted: arr.map((_, idx) => idx),
    comps,
    swaps,
    desc: `Sorted complete in ${comps} comparisons and ${swaps} swaps: [${arr.join(', ')}].`
  });
  return steps;
}
