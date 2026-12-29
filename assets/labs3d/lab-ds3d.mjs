/* ==========================================================================
   Lab G: 3D Data Structures & Algorithms Sandbox (Three.js)
   Modes: AVL Tree Rotations, Min-Heap, Weighted Graph Dijkstra, 3D Sorting
   ========================================================================== */
import * as THREE from 'three';
import {
  sceneColors,
  createStudioViewport,
  createNodeBeacon,
  createCompositeSlab,
  createContactShadowDisc,
  createCurvedTube,
  clearGroup,
  playTone
} from './engine3d.mjs';
import {
  insertAvl,
  layoutTreeNodes,
  searchTreePath,
  heapPush,
  heapPopMin,
  GRAPH_DATA,
  runDijkstraSteps,
  generateSortSteps
} from './sim-logic.mjs';

const DS_LESSONS = {
  avl: {
    title: 'Self-Balancing AVL Trees (O(log n) Guaranteed)',
    summary: 'Standard Binary Search Trees degenerate into O(n) linked lists when fed sorted data. AVL trees track each node balance factor (height(left) - height(right)) and execute Left or Right rotations automatically whenever |bf| > 1.',
    takeaways: [
      'C++ std::map and std::set use Red-Black trees (a closely related self-balancing BST) for O(log n) lookup/insert.',
      'Inserting 10, 20, 30 triggers an RR Left Rotation around 10, promoting 20 to the root.',
      'Lookups visit at most ~1.44 log2(n) nodes even in worst-case ascending input.'
    ],
    check: {
      prompt: 'What triggers an automatic rotation in an AVL tree after insertion?',
      options: [
        'Any node having an even key value',
        'A node balance factor (left height minus right height) becoming +2 or -2',
        'The tree exceeding 10 total nodes',
        'Deleting the leaf node with the smallest value'
      ],
      correct: 1,
      explanation: 'AVL trees maintain |balanceFactor| <= 1 at every node; reaching +2 or -2 immediately invokes LL, RR, LR, or RL rotations.'
    }
  },
  heap: {
    title: 'Binary Min-Heap & Flat std::vector Indexing',
    summary: 'std::priority_queue stores a complete binary tree inside a contiguous array with zero pointer overhead! For index i, its children sit at 2*i + 1 and 2*i + 2, and its parent sits at floor((i - 1) / 2).',
    takeaways: [
      'Push appends to the end and Sifts Up in O(log n).',
      'Pop swaps the root with the last element and Sifts Down in O(log n).',
      'Contiguous storage makes binary heaps extraordinarily cache-friendly compared to pointer trees.'
    ],
    check: {
      prompt: 'In a 0-indexed binary heap stored inside std::vector, where are the left and right children of index 3?',
      options: [
        'Indices 4 and 5',
        'Indices 6 and 7',
        'Indices 7 and 8',
        'Indices 9 and 10'
      ],
      correct: 2,
      explanation: 'Left child is 2*i + 1 = 2(3) + 1 = 7, and right child is 2*i + 2 = 8.'
    }
  },
  dijkstra: {
    title: 'Dijkstra Shortest Path on Weighted Graphs',
    summary: 'Dijkstra expands vertices in increasing order of tentative distance from source S using a min-priority queue. Each edge relaxation checks whether dist[u] + w(u, v) improves dist[v].',
    takeaways: [
      'Complexity with a binary min-heap is O((V + E) log V).',
      'Requires non-negative edge weights; negative edges require Bellman-Ford.',
      'Once a vertex is popped from the priority queue, its shortest distance from S is finalized.'
    ],
    check: {
      prompt: 'Why does Dijkstra algorithm fail when graphs contain negative-weight edges?',
      options: [
        'Priority queues cannot hold negative integers',
        'It assumes once a node is visited, no future path through unvisited nodes can shorten its distance',
        'Graphs with negative edges cannot be represented with adjacency lists',
        'Dijkstra only works on binary trees'
      ],
      correct: 1,
      explanation: 'Greedy finalization breaks if a negative edge discovered later reduces an already finalized vertex distance.'
    }
  },
  sort: {
    title: 'Sorting: Quicksort vs Merge Sort vs Bubble Sort',
    summary: 'Quicksort partitions in-place around a pivot in O(n log n) average time; Merge Sort splits and merges sorted halves for guaranteed O(n log n) stable performance; Bubble Sort swaps adjacent inversions in O(n^2).',
    takeaways: [
      'C++ std::sort uses Introsort (Quicksort + Heapsort fallback + Insertion Sort); std::stable_sort uses Merge Sort.',
      'Merge Sort guarantees O(n log n) worst-case time and stability, at the cost of O(n) auxiliary buffer space.',
      'Compare total comparisons and swaps/writes across Quicksort, Merge Sort, and Bubble Sort on the exact same input.'
    ],
    check: {
      prompt: 'How does C++ std::sort (Introsort) avoid Quicksort O(n^2) worst-case performance?',
      options: [
        'By switching to Bubble Sort after 3 swaps',
        'By falling back to Heapsort if recursion depth exceeds 2 * log2(n)',
        'By copying elements into a linked list',
        'By refusing to sort arrays larger than 1024 items'
      ],
      correct: 1,
      explanation: 'Introsort monitors recursion depth and switches to O(n log n) Heapsort whenever Quicksort partitions degrade.'
    }
  }
};

export function initDs3dLab(panel, helpers) {
  const L = window.mcqLabs;
  let mode = 'avl';
  let avlRoot = null;
  let avlLog = ['Balanced initial tree [30, 15, 45, 10, 22, 55]'];
  let searchHighlight = [];
  for (const v of [30, 15, 45, 10, 22, 55]) avlRoot = insertAvl(avlRoot, v, []);

  let heapArr = [7, 14, 19, 28, 35, 42];
  let heapNote = 'Min-heap root is 7 at index 0.';

  const dijkstra = runDijkstraSteps('S', 'T');
  let graphStep = 0;

  let sortAlgo = 'quicksort';
  const SORT_SEED = [48, 19, 76, 12, 64, 31, 88, 25, 53, 9];
  let sortSteps = generateSortSteps(SORT_SEED, sortAlgo);
  let sortIdx = 0;

  let playing = false;
  let playTimer = null;
  let dockCollapsed = false;

  panel.innerHTML =
    '<div class="lab-panel-head">' +
      '<div>' +
        '<span class="kicker">Lab G &middot; Algorithms &amp; Graphs</span>' +
        '<h2>Data Structures &amp; Algorithms Sandbox</h2>' +
      '</div>' +
      '<div class="lab-meta-inline">' +
        '<span id="ds3d-metric">6 AVL nodes &middot; O(log n)</span>' +
      '</div>' +
    '</div>' +
    '<p class="lab-guide">' +
      '<strong>How to explore:</strong> Insert keys to trigger live AVL rotations, push or extract elements on a Min-Heap backed by a flat array, step through Dijkstra shortest paths, or compare Quicksort and Bubble Sort.' +
    '</p>' +
    '<div class="lab-controls">' +
      '<div class="lab-preset-row" role="group" aria-label="Data structure modes">' +
        '<button type="button" class="lab-chip" data-ds-mode="avl" aria-pressed="true">AVL Tree</button>' +
        '<button type="button" class="lab-chip" data-ds-mode="heap" aria-pressed="false">Min-Heap</button>' +
        '<button type="button" class="lab-chip" data-ds-mode="dijkstra" aria-pressed="false">Dijkstra Graph</button>' +
        '<button type="button" class="lab-chip" data-ds-mode="sort" aria-pressed="false">Sorting</button>' +
      '</div>' +
      '<div class="lab-preset-row" id="ds3d-mode-actions"></div>' +
    '</div>' +
    '<div class="lab3d-stage" data-testid="ds3d-stage">' +
      '<div class="lab3d-hud-top">' +
        '<span class="lab3d-hud-title" id="ds3d-hud-title">AVL Self-Balancing Tree</span>' +
        '<span class="lab3d-hud-sep" aria-hidden="true">&middot;</span>' +
        '<span class="lab3d-hud-step" id="ds3d-hud-stat">Height 3</span>' +
      '</div>' +
      '<div class="lab3d-mount" id="ds3d-canvas-mount"></div>' +
      '<div class="lab3d-dock-wrap" id="ds3d-dock-wrap">' +
        '<button type="button" class="lab3d-dock-toggle" id="ds3d-dock-toggle" aria-expanded="true">Hide Controls</button>' +
        '<div class="lab3d-dock" id="ds3d-dock">' +
          '<div class="lab3d-dock-group" id="ds3d-dock-steppers">' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="ds3d-prev">Prev</button>' +
            '<button type="button" class="btn btn-primary lab3d-btn-sm" id="ds3d-play">Play</button>' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="ds3d-next">Next</button>' +
            '<button type="button" class="btn btn-ghost lab3d-btn-sm" id="ds3d-reset">Reset</button>' +
          '</div>' +
          '<div class="lab3d-dock-group" role="group" aria-label="Algorithm camera presets">' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-ds-cam="orbit">Isometric</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-ds-cam="front">Front</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-ds-cam="top">Top-Down</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" id="ds3d-labels-toggle" aria-pressed="true">Labels: ON</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="lab-status" id="ds3d-status" role="status" aria-live="polite"></div>' +
    '<div class="lab-split">' +
      '<div class="lab-subcard">' +
        '<h3 class="lab-subcard-title" id="ds3d-detail-title">Structure State</h3>' +
        '<div id="ds3d-detail-body"></div>' +
      '</div>' +
      '<div class="lab-subcard">' +
        '<h3 class="lab-subcard-title" id="ds3d-lesson-title">Guided Lesson</h3>' +
        '<p class="lab-lesson-summary" id="ds3d-lesson-summary"></p>' +
        '<ul class="lab-lesson-list" id="ds3d-lesson-list"></ul>' +
      '</div>' +
    '</div>' +
    '<div id="ds3d-check-slot"></div>';

  const mountEl = panel.querySelector('#ds3d-canvas-mount');
  const viewport = createStudioViewport(mountEl, {
    ariaLabel: '3D Data Structures and Algorithms interactive viewport',
    cameraPos: [0, 5.1, 10.6],
    target: [0, 2.0, 0],
    minDistance: 4.5,
    maxDistance: 22
  });

  const dynamicGroup = new THREE.Group();
  if (viewport) {
    viewport.scene.add(dynamicGroup);
  }

  function rebuild3d() {
    if (!viewport) return;
    clearGroup(dynamicGroup);
    const pickables = [];
    const labels = [];

    if (mode === 'avl') {
      const { nodes, edges } = layoutTreeNodes(avlRoot);
      const searchSet = new Set(searchHighlight);
      for (const e of edges) {
        const activeEdge = searchSet.has(e.from) && searchSet.has(e.to);
        const tube = createCurvedTube(
          new THREE.Vector3(e.x1, e.y1 + 0.25, 0),
          new THREE.Vector3(e.x2, e.y2 + 0.25, 0),
          { color: activeEdge ? sceneColors.teal : sceneColors.neutralMid, arcHeight: 0.15, radius: 0.045, emissiveIntensity: activeEdge ? 0.6 : 0.1 }
        );
        dynamicGroup.add(tube);
      }
      for (const n of nodes) {
        const hit = searchSet.has(n.val);
        const beacon = createNodeBeacon({
          radius: 0.46,
          label: n.val,
          sub: `bf:${n.bf >= 0 ? '+' : ''}${n.bf}`,
          bodyColor: hit ? sceneColors.tealDeep : sceneColors.primary,
          accentColor: hit ? sceneColors.tealLight : sceneColors.primaryLight,
          labelAccent: hit ? sceneColors.tealLight : sceneColors.primaryLight,
          active: hit,
          anisotropy: viewport.maxAnisotropy,
          inspect: { text: `AVL Node ${n.val}: height = ${n.h}, balance factor = ${n.bf}` }
        });
        beacon.position.set(n.x, n.y, 0);
        dynamicGroup.add(beacon);
        pickables.push(beacon);
        labels.push({
          title: String(n.val),
          sub: `bf:${n.bf >= 0 ? '+' : ''}${n.bf}`,
          tone: hit ? 'ok' : 'active',
          compact: true,
          object: beacon,
          offsetY: 0.66,
          inspect: beacon.userData.inspect
        });

        const shadow = createContactShadowDisc(0.55);
        shadow.position.set(n.x, 0.015, 0);
        dynamicGroup.add(shadow);
      }
    } else if (mode === 'heap') {
      const positions = [];
      for (let i = 0; i < heapArr.length; i++) {
        const depth = Math.floor(Math.log2(i + 1));
        const levelStart = (1 << depth) - 1;
        const posInLevel = i - levelStart;
        const levelCount = 1 << depth;
        const span = 6.8;
        const x = ((posInLevel + 0.5) / levelCount - 0.5) * span;
        const y = 3.5 - depth * 1.25;
        positions.push(new THREE.Vector3(x, y, 0));
      }
      for (let i = 1; i < heapArr.length; i++) {
        const p = (i - 1) >> 1;
        const tube = createCurvedTube(
          positions[p].clone().add(new THREE.Vector3(0, 0.2, 0)),
          positions[i].clone().add(new THREE.Vector3(0, 0.2, 0)),
          { color: sceneColors.pink, arcHeight: 0.12, radius: 0.045, emissiveIntensity: 0.25 }
        );
        dynamicGroup.add(tube);
      }
      for (let i = 0; i < heapArr.length; i++) {
        const isRoot = i === 0;
        const beacon = createNodeBeacon({
          radius: 0.45,
          label: heapArr[i],
          sub: `idx[${i}]`,
          bodyColor: isRoot ? sceneColors.tealDeep : sceneColors.pinkDeep,
          accentColor: isRoot ? sceneColors.tealLight : sceneColors.pinkLight,
          labelAccent: isRoot ? sceneColors.tealLight : sceneColors.pinkLight,
          active: isRoot,
          anisotropy: viewport.maxAnisotropy,
          inspect: { text: `Heap[${i}] = ${heapArr[i]} (left: ${2 * i + 1}, right: ${2 * i + 2})` }
        });
        beacon.position.copy(positions[i]);
        dynamicGroup.add(beacon);
        pickables.push(beacon);
        labels.push({
          title: String(heapArr[i]),
          sub: `[${i}]`,
          tone: isRoot ? 'ok' : 'purple',
          compact: true,
          object: beacon,
          offsetY: 0.65,
          inspect: beacon.userData.inspect
        });
      }
    } else if (mode === 'dijkstra') {
      const st = dijkstra.steps[graphStep];
      const visitedSet = new Set(st.visited);
      const pathEdges = new Set();
      for (let i = 0; i < st.path.length - 1; i++) {
        pathEdges.add(`${st.path[i]}-${st.path[i + 1]}`);
        pathEdges.add(`${st.path[i + 1]}-${st.path[i]}`);
      }
      const posById = {};
      for (const n of GRAPH_DATA.nodes) posById[n.id] = new THREE.Vector3(n.x, n.y, n.z);

      for (const e of GRAPH_DATA.edges) {
        const isPath = pathEdges.has(`${e.from}-${e.to}`);
        const tube = createCurvedTube(
          posById[e.from].clone().add(new THREE.Vector3(0, 0.25, 0)),
          posById[e.to].clone().add(new THREE.Vector3(0, 0.25, 0)),
          {
            color: isPath ? sceneColors.teal : sceneColors.neutralMid,
            arcHeight: 0.28,
            radius: isPath ? 0.075 : 0.04,
            emissiveIntensity: isPath ? 0.65 : 0.1
          }
        );
        dynamicGroup.add(tube);
        const mid = tube.userData.curve.getPoint(0.5);
        labels.push({
          title: `w=${e.w}`,
          tone: isPath ? 'ok' : 'default',
          compact: true,
          pos: [mid.x, mid.y + 0.12, mid.z]
        });
      }

      for (const n of GRAPH_DATA.nodes) {
        const isActive = st.active === n.id;
        const isPathNode = st.path.includes(n.id);
        const isVis = visitedSet.has(n.id);
        const dVal = st.dist[n.id] === Infinity ? 'inf' : String(st.dist[n.id]);
        const bodyColor = isPathNode ? sceneColors.tealDeep : isActive ? sceneColors.amber : isVis ? sceneColors.primary : sceneColors.neutral;
        const accentColor = isPathNode ? sceneColors.tealLight : isActive ? sceneColors.amberLight : isVis ? sceneColors.primaryLight : sceneColors.neutralLight;
        const beacon = createNodeBeacon({
          radius: 0.48,
          label: n.id,
          sub: `d=${dVal}`,
          bodyColor,
          accentColor,
          labelAccent: '#' + accentColor.toString(16).padStart(6, '0'),
          active: isActive || isPathNode,
          anisotropy: viewport.maxAnisotropy,
          inspect: { text: `Vertex ${n.id}: tentative distance from S = ${dVal}` }
        });
        beacon.position.set(n.x, n.y, n.z);
        dynamicGroup.add(beacon);
        pickables.push(beacon);
        labels.push({
          title: n.id,
          sub: `d=${dVal}`,
          tone: isPathNode ? 'ok' : isActive ? 'warn' : isVis ? 'active' : 'default',
          compact: true,
          object: beacon,
          offsetY: 0.68,
          inspect: beacon.userData.inspect
        });

        const shadow = createContactShadowDisc(0.58);
        shadow.position.set(n.x, 0.015, n.z);
        dynamicGroup.add(shadow);
      }
    } else if (mode === 'sort') {
      const st = sortSteps[sortIdx];
      const arr = st.array;
      const cmpSet = new Set(st.compare);
      const sortedSet = new Set(st.sorted);
      const spacing = 0.92;
      const startX = -((arr.length - 1) * spacing) / 2;

      for (let i = 0; i < arr.length; i++) {
        const val = arr[i];
        const h = 0.55 + (val / 95) * 3.6;
        const isPivot = i === st.pivot;
        const isCmp = cmpSet.has(i);
        const isSorted = sortedSet.has(i);
        const bodyColor = isPivot ? sceneColors.amber : isCmp ? sceneColors.primary : isSorted ? sceneColors.tealDeep : sceneColors.neutral;
        const accentColor = isPivot ? sceneColors.amberLight : isCmp ? sceneColors.primaryLight : isSorted ? sceneColors.tealLight : sceneColors.neutralLight;

        const bar = createCompositeSlab({
          width: 0.72,
          height: h,
          depth: 0.72,
          bodyColor,
          accentColor,
          glow: isPivot || isCmp,
          title: String(val),
          subtitle: `[${i}]`,
          labelBg: sceneColors.neutralDeep,
          labelAccent: '#' + accentColor.toString(16).padStart(6, '0'),
          anisotropy: viewport.maxAnisotropy,
          inspect: { text: `Array[${i}] = ${val}` }
        });
        bar.position.set(startX + i * spacing, 0, 0);
        dynamicGroup.add(bar);
        pickables.push(bar);
        labels.push({
          title: String(val),
          sub: isPivot ? 'PIVOT' : `[${i}]`,
          tone: isPivot ? 'warn' : isCmp ? 'active' : isSorted ? 'ok' : 'default',
          compact: true,
          object: bar,
          offsetY: h + 0.14,
          inspect: bar.userData.inspect
        });

        const shadow = createContactShadowDisc(0.5);
        shadow.position.set(startX + i * spacing, 0.015, 0);
        dynamicGroup.add(shadow);
      }
    }

    viewport.setInteractables(pickables, (info) => {
      const statusEl = panel.querySelector('#ds3d-status');
      statusEl.innerHTML = `<strong>3D Node Selected:</strong> ${L.esc(info.text)}`;
    });
    viewport.setLabels(labels);
    viewport.requestRender();
  }

  function renderModeActions() {
    const box = panel.querySelector('#ds3d-mode-actions');
    const steppers = panel.querySelector('#ds3d-dock-steppers');
    if (mode === 'avl') {
      steppers.style.display = 'none';
      box.innerHTML =
        '<input type="number" id="ds3d-avl-val" min="1" max="99" value="65" aria-label="Integer value to insert or search" style="width:5.5rem" />' +
        '<button type="button" class="btn btn-primary" id="ds3d-avl-insert">Insert Key</button>' +
        '<button type="button" class="btn btn-secondary" id="ds3d-avl-search">Search Key</button>' +
        '<button type="button" class="btn btn-ghost" id="ds3d-avl-skew">Trigger RR Rotation</button>';
      box.querySelector('#ds3d-avl-insert').addEventListener('click', () => {
        const v = Number(box.querySelector('#ds3d-avl-val').value);
        if (!Number.isFinite(v)) return;
        searchHighlight = [v];
        const logs = [];
        avlRoot = insertAvl(avlRoot, Math.round(v), logs);
        avlLog = logs.length ? logs : [`Inserted ${Math.round(v)} (tree remained balanced).`];
        playTone(500, 0.05, 'triangle', 0.03);
        renderUI();
      });
      box.querySelector('#ds3d-avl-search').addEventListener('click', () => {
        const v = Number(box.querySelector('#ds3d-avl-val').value);
        const res = searchTreePath(avlRoot, Math.round(v));
        searchHighlight = res.path;
        avlLog = [res.found ? `Found ${Math.round(v)} via path: ${res.path.join(' -> ')}` : `${Math.round(v)} not found; traversed: ${res.path.join(' -> ')}`];
        renderUI();
      });
      box.querySelector('#ds3d-avl-skew').addEventListener('click', () => {
        avlRoot = null;
        const logs = [];
        for (const v of [10, 20, 30, 40, 50, 25]) {
          avlRoot = insertAvl(avlRoot, v, logs);
        }
        searchHighlight = [30];
        avlLog = logs.length ? logs : ['Balanced!'];
        playTone(620, 0.06, 'sine', 0.03);
        renderUI();
      });
    } else if (mode === 'heap') {
      steppers.style.display = 'none';
      box.innerHTML =
        '<input type="number" id="ds3d-heap-val" min="1" max="99" value="5" aria-label="Integer value to push into min-heap" style="width:5.5rem" />' +
        '<button type="button" class="btn btn-primary" id="ds3d-heap-push">Push (Sift Up)</button>' +
        '<button type="button" class="btn btn-secondary" id="ds3d-heap-pop">Extract Min</button>';
      box.querySelector('#ds3d-heap-push').addEventListener('click', () => {
        const v = Math.round(Number(box.querySelector('#ds3d-heap-val').value) || 5);
        if (heapArr.length >= 15) {
          heapNote = 'Heap capped at 15 nodes for crisp 3D display. Extract Min to make room.';
        } else {
          const res = heapPush(heapArr, v);
          heapArr = res.heap;
          heapNote = `Pushed ${v} with ${res.swaps.length} sift-up swap(s). New min = ${heapArr[0]}.`;
          playTone(540, 0.05, 'sine', 0.03);
        }
        renderUI();
      });
      box.querySelector('#ds3d-heap-pop').addEventListener('click', () => {
        if (heapArr.length === 0) return;
        const res = heapPopMin(heapArr);
        heapArr = res.heap;
        heapNote = `Extracted min ${res.removed} with ${res.swaps.length} sift-down swap(s).`;
        playTone(380, 0.05, 'triangle', 0.03);
        renderUI();
      });
    } else if (mode === 'dijkstra') {
      steppers.style.display = 'flex';
      box.innerHTML = '<span class="card-meta">Use Prev / Play / Next in the dock to step through edge relaxations from S to T.</span>';
    } else if (mode === 'sort') {
      steppers.style.display = 'flex';
      const algoLabel = sortAlgo === 'quicksort'
        ? 'Quicksort O(n log n)'
        : sortAlgo === 'merge'
          ? 'Merge Sort O(n log n) Stable'
          : 'Bubble Sort O(n^2)';
      box.innerHTML =
        `<button type="button" class="btn btn-secondary" id="ds3d-sort-algo">Algorithm: ${algoLabel}</button>`;
      box.querySelector('#ds3d-sort-algo').addEventListener('click', () => {
        stopPlay();
        sortAlgo = sortAlgo === 'quicksort' ? 'merge' : sortAlgo === 'merge' ? 'bubble' : 'quicksort';
        sortSteps = generateSortSteps(SORT_SEED, sortAlgo);
        sortIdx = 0;
        renderModeActions();
        renderUI();
      });
    }
  }

  function renderUI() {
    const lesson = DS_LESSONS[mode];
    panel.querySelectorAll('[data-ds-mode]').forEach((b) => {
      b.setAttribute('aria-pressed', b.getAttribute('data-ds-mode') === mode ? 'true' : 'false');
    });

    const statusEl = panel.querySelector('#ds3d-status');
    const detailTitle = panel.querySelector('#ds3d-detail-title');
    const detailBody = panel.querySelector('#ds3d-detail-body');

    if (mode === 'avl') {
      const layout = layoutTreeNodes(avlRoot);
      panel.querySelector('#ds3d-hud-title').textContent = 'AVL Self-Balancing Tree';
      panel.querySelector('#ds3d-hud-stat').textContent = `${layout.nodes.length} nodes | Height ${avlRoot ? avlRoot.h : 0}`;
      panel.querySelector('#ds3d-metric').textContent = `${layout.nodes.length} AVL nodes | O(log n)`;
      statusEl.className = 'lab-status is-ok';
      statusEl.innerHTML = `<strong>AVL Event:</strong> ${L.esc(avlLog.join(' | '))}`;
      detailTitle.textContent = 'Balance Factors & Heights';
      detailBody.innerHTML =
        '<div class="var-pills">' +
        layout.nodes.map((n) => `<span class="var-pill"><strong>${n.val}</strong> h=${n.h} bf=${n.bf >= 0 ? '+' : ''}${n.bf}</span>`).join('') +
        '</div>';
    } else if (mode === 'heap') {
      panel.querySelector('#ds3d-hud-title').textContent = 'Binary Min-Heap (std::priority_queue)';
      panel.querySelector('#ds3d-hud-stat').textContent = `${heapArr.length} items | top() = ${heapArr[0] ?? 'empty'}`;
      panel.querySelector('#ds3d-metric').textContent = `Min = ${heapArr[0] ?? '-'} | Push/Pop O(log n)`;
      statusEl.className = 'lab-status is-ok';
      statusEl.innerHTML = `<strong>Heap State:</strong> ${L.esc(heapNote)}`;
      detailTitle.textContent = 'Underlying Contiguous std::vector Layout';
      detailBody.innerHTML =
        '<div class="var-pills">' +
        heapArr.map((v, i) => `<span class="var-pill ${i === 0 ? 'is-changed' : ''}">[${i}] = <strong>${v}</strong></span>`).join('') +
        '</div>';
    } else if (mode === 'dijkstra') {
      const st = dijkstra.steps[graphStep];
      panel.querySelector('#ds3d-hud-title').textContent = 'Weighted Graph Dijkstra';
      panel.querySelector('#ds3d-hud-stat').textContent = `Step ${graphStep + 1} / ${dijkstra.steps.length}`;
      panel.querySelector('#ds3d-metric').textContent = `Shortest S -> T: ${dijkstra.shortestDistance}`;
      statusEl.className = 'lab-status' + (st.path.length ? ' is-ok' : '');
      statusEl.innerHTML = `<strong>Dijkstra Step ${graphStep + 1}:</strong> ${L.esc(st.desc)}`;
      detailTitle.textContent = 'Distance Table (dist[v])';
      detailBody.innerHTML =
        '<div class="var-pills">' +
        Object.entries(st.dist).map(([k, v]) => `<span class="var-pill ${st.active === k ? 'is-changed' : ''}">${k}: <strong>${v === Infinity ? 'inf' : v}</strong></span>`).join('') +
        '</div>';
      panel.querySelector('#ds3d-prev').disabled = graphStep === 0;
      panel.querySelector('#ds3d-next').disabled = graphStep >= dijkstra.steps.length - 1;
    } else if (mode === 'sort') {
      const st = sortSteps[sortIdx];
      panel.querySelector('#ds3d-hud-title').textContent =
        sortAlgo === 'quicksort' ? 'Quicksort Partitioning' : sortAlgo === 'merge' ? 'Merge Sort (Stable)' : 'Bubble Sort';
      panel.querySelector('#ds3d-hud-stat').textContent = `Step ${sortIdx + 1} / ${sortSteps.length}`;
      panel.querySelector('#ds3d-metric').textContent = `Comparisons: ${st.comps} | Writes/Swaps: ${st.swaps}`;
      statusEl.className = 'lab-status' + (sortIdx === sortSteps.length - 1 ? ' is-ok' : '');
      statusEl.innerHTML = `<strong>Sorting Trace:</strong> ${L.esc(st.desc)}`;
      detailTitle.textContent = 'Array Snapshot & Telemetry';
      detailBody.innerHTML =
        `<p class="stl-meta-note" style="margin-bottom:0.55rem">Comparisons: <strong>${st.comps}</strong> &middot; Swaps: <strong>${st.swaps}</strong></p>` +
        '<div class="var-pills">' +
        st.array.map((v, i) => `<span class="var-pill ${st.compare.includes(i) ? 'is-changed' : ''}">${v}</span>`).join('') +
        '</div>';
      panel.querySelector('#ds3d-prev').disabled = sortIdx === 0;
      panel.querySelector('#ds3d-next').disabled = sortIdx >= sortSteps.length - 1;
    }

    panel.querySelector('#ds3d-lesson-title').textContent = lesson.title;
    panel.querySelector('#ds3d-lesson-summary').textContent = lesson.summary;
    panel.querySelector('#ds3d-lesson-list').innerHTML = lesson.takeaways.map((t) => `<li>${L.esc(t)}</li>`).join('');
    panel.querySelector('#ds3d-play').textContent = playing ? 'Pause' : 'Play';

    helpers.renderConceptCheck(panel.querySelector('#ds3d-check-slot'), `ds3d-${mode}`, lesson.check);
    rebuild3d();
  }

  function stopPlay() {
    playing = false;
    if (playTimer) {
      window.clearInterval(playTimer);
      playTimer = null;
    }
    const btn = panel.querySelector('#ds3d-play');
    if (btn) btn.textContent = 'Play';
  }

  panel.addEventListener('click', (ev) => {
    const modeBtn = ev.target.closest('[data-ds-mode]');
    if (modeBtn) {
      stopPlay();
      mode = modeBtn.getAttribute('data-ds-mode');
      playTone(460, 0.05, 'triangle', 0.03);
      renderModeActions();
      renderUI();
      return;
    }
    const camBtn = ev.target.closest('[data-ds-cam]');
    if (camBtn && viewport) {
      const c = camBtn.getAttribute('data-ds-cam');
      if (c === 'orbit') viewport.flyTo([0, 5.1, 10.6], [0, 2.0, 0]);
      else if (c === 'front') viewport.flyTo([0, 2.5, 11.4], [0, 2.0, 0]);
      else if (c === 'top') viewport.flyTo([0, 11.5, 2.6], [0, 1.5, 0]);
    }
  });

  panel.querySelector('#ds3d-prev').addEventListener('click', () => {
    stopPlay();
    if (mode === 'dijkstra' && graphStep > 0) graphStep--;
    if (mode === 'sort' && sortIdx > 0) sortIdx--;
    renderUI();
  });

  panel.querySelector('#ds3d-next').addEventListener('click', () => {
    stopPlay();
    if (mode === 'dijkstra' && graphStep < dijkstra.steps.length - 1) graphStep++;
    if (mode === 'sort' && sortIdx < sortSteps.length - 1) sortIdx++;
    renderUI();
  });

  panel.querySelector('#ds3d-play').addEventListener('click', () => {
    if (playing) {
      stopPlay();
      return;
    }
    if (mode === 'dijkstra' && graphStep >= dijkstra.steps.length - 1) graphStep = 0;
    if (mode === 'sort' && sortIdx >= sortSteps.length - 1) sortIdx = 0;
    playing = true;
    renderUI();
    playTimer = window.setInterval(() => {
      if (mode === 'dijkstra') {
        if (graphStep < dijkstra.steps.length - 1) {
          graphStep++;
          renderUI();
        } else {
          stopPlay();
        }
      } else if (mode === 'sort') {
        if (sortIdx < sortSteps.length - 1) {
          sortIdx++;
          renderUI();
        } else {
          stopPlay();
        }
      } else {
        stopPlay();
      }
    }, 650);
  });

  panel.querySelector('#ds3d-reset').addEventListener('click', () => {
    stopPlay();
    graphStep = 0;
    sortIdx = 0;
    renderUI();
  });

  panel.querySelector('#ds3d-labels-toggle').addEventListener('click', (ev) => {
    if (!viewport) return;
    const next = !viewport.areLabelsVisible();
    viewport.setLabelsVisible(next);
    ev.target.setAttribute('aria-pressed', next ? 'true' : 'false');
    ev.target.textContent = next ? 'Labels: ON' : 'Labels: OFF';
  });

  const toggleDock = () => {
    dockCollapsed = !dockCollapsed;
    panel.querySelector('#ds3d-dock-wrap').classList.toggle('is-collapsed', dockCollapsed);
    const btn = panel.querySelector('#ds3d-dock-toggle');
    btn.setAttribute('aria-expanded', dockCollapsed ? 'false' : 'true');
    btn.textContent = dockCollapsed ? 'Show Controls' : 'Hide Controls';
  };
  panel.querySelector('#ds3d-dock-toggle').addEventListener('click', toggleDock);

  renderModeActions();
  renderUI();

  return {
    setVisible(vis) {
      if (!vis) stopPlay();
      if (viewport) viewport.setActive(vis);
    },
    toggleDock,
    selectScenario(id) {
      if (DS_LESSONS[id]) {
        stopPlay();
        mode = id;
        renderModeActions();
        renderUI();
      }
    }
  };
}
