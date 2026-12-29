/* ==========================================================================
   Lab M: Graph Algorithms (BFS, DFS, Kruskal MST + DSU, Topological Sort)
   ========================================================================== */
import * as THREE from 'three';
import {
  sceneColors,
  createStudioViewport,
  createNodeBeacon,
  createContactShadowDisc,
  createCurvedTube,
  clearGroup,
  playTone
} from './engine3d.mjs';
import {
  DSA_UNDIRECTED_GRAPH,
  DSA_DAG_GRAPH,
  runBfsSteps,
  runDfsSteps,
  runKruskalMstSteps,
  runTopoSortSteps
} from './dsa-logic.mjs';

const GRAPH_LESSONS = {
  bfs: {
    title: 'Breadth-First Search (Shortest Unweighted Paths)',
    subtitle: 'Explore vertices level by level using a FIFO std::queue.',
    code: [
      'std::queue<int> q; q.push(start);',
      'dist[start] = 0; visited[start] = true;',
      'while (!q.empty()) {',
      '  int u = q.front(); q.pop();',
      '  for (int v : adj[u]) {',
      '    if (!visited[v]) {',
      '      visited[v] = true;',
      '      dist[v] = dist[u] + 1; q.push(v);',
      '    }',
      '  }',
      '} // dist[target] = minimum hop count'
    ],
    summary: 'BFS expands all neighbors at distance k before touching any vertex at distance k + 1. Because every edge has unit cost, the first time BFS discovers a vertex is guaranteed to be along a shortest hop path.',
    takeaways: [
      'Time complexity is O(V + E) with adjacency lists; space complexity is O(V) for the queue and visited array.',
      'Mark vertices visited at enqueue time (not dequeue time) to prevent duplicate entries from exploding queue size.',
      'Use BFS for unweighted shortest paths, connected components, and bipartite 2-coloring.'
    ],
    check: {
      prompt: 'When implementing BFS in C++, why must you mark a neighbor visited when pushing it into std::queue rather than when popping it?',
      options: [
        'std::queue cannot store vertices that are unvisited',
        'Marking on push prevents multiple parents from enqueuing the same node repeatedly',
        'Marking on pop changes BFS into Kruskal MST',
        'It reduces adjacency list memory from O(E) to O(1)'
      ],
      correct: 1,
      explanation: 'If a vertex is only marked when popped, every earlier neighbor pointing to it will enqueue duplicate copies, wasting memory and time.'
    }
  },
  dfs: {
    title: 'Depth-First Search (Discovery/Finish & Cycle Detection)',
    subtitle: 'Plunge along one branch using the call stack and classify back edges.',
    code: [
      'void dfs(int u, int parent) {',
      '  color[u] = VISITING; disc[u] = ++timer;',
      '  for (int v : adj[u]) {',
      '    if (v == parent) continue;',
      '    if (color[v] == UNVISITED) dfs(v, u);',
      '    else if (color[v] == VISITING)',
      '      hasCycle = true; // Back edge!',
      '  }',
      '  color[u] = DONE; fin[u] = ++timer;',
      '}'
    ],
    summary: 'DFS tracks 3 states (UNVISITED, VISITING, DONE) and discovery/finish timestamps. Encountering an edge to a VISITING ancestor on the active call stack proves a cycle exists.',
    takeaways: [
      'Time complexity is O(V + E); recursion depth reaches O(V) on skewed graphs (use an explicit stack if V is huge).',
      'Parenthesis theorem: for any two vertices, [disc, fin] intervals are either disjoint or strictly nested.',
      'DFS underpins topological sorting, strongly connected components (Tarjan/Kosaraju), and bridge detection.'
    ],
    check: {
      prompt: 'During DFS with 3-state coloring (UNVISITED, VISITING, DONE), what does an edge pointing to a VISITING vertex indicate?',
      options: [
        'A disconnected component',
        'A back edge that closes a cycle',
        'The shortest weighted path',
        'A leaf node with zero children'
      ],
      correct: 1,
      explanation: 'A VISITING vertex is an active ancestor currently on the DFS call stack, so any edge back to it completes a cycle.'
    }
  },
  mst: {
    title: "Kruskal's MST & Disjoint Set Union (Union-Find)",
    subtitle: 'Sort edges by weight and greedily accept non-cyclic edges using DSU.',
    code: [
      'std::sort(edges.begin(), edges.end()); // by weight',
      'DSU dsu(V); int mstWeight = 0;',
      'for (const auto& [w, u, v] : edges) {',
      '  if (dsu.find(u) == dsu.find(v))',
      '    continue; // Cycle detected -> skip!',
      '  dsu.unite(u, v);',
      '  mstWeight += w; // Accept edge into MST',
      '} // Done once V - 1 edges are selected'
    ],
    summary: 'Kruskal builds a Minimum Spanning Tree by scanning edges from lightest to heaviest. Disjoint Set Union (with path compression and union by rank) tests whether endpoints are already connected in nearly O(1) amortized time.',
    takeaways: [
      'Sorting dominates runtime at O(E log E); each DSU find/union runs in O(alpha(V)), practically constant.',
      'A spanning tree of V connected vertices always contains exactly V - 1 edges and zero cycles.',
      'Prefer Kruskal for sparse graphs and Prim with a min-heap for dense graphs.'
    ],
    check: {
      prompt: 'How many edges does a Minimum Spanning Tree of a connected graph with V = 6 vertices always contain?',
      options: [
        'V = 6 edges',
        'V - 1 = 5 edges',
        'V * (V - 1) / 2 = 15 edges',
        'It depends on the edge weights'
      ],
      correct: 1,
      explanation: 'Any tree spanning V vertices has exactly V - 1 edges; adding one more edge necessarily forms a cycle.'
    }
  },
  topo: {
    title: "Topological Sort (Kahn's In-Degree Algorithm)",
    subtitle: 'Order directed dependencies so every prerequisite executes first.',
    code: [
      'std::queue<int> q;',
      'for (int i = 0; i < V; ++i)',
      '  if (indeg[i] == 0) q.push(i);',
      'while (!q.empty()) {',
      '  int u = q.front(); q.pop();',
      '  order.push_back(u);',
      '  for (int v : adj[u])',
      '    if (--indeg[v] == 0) q.push(v);',
      '}',
      'bool isDAG = (order.size() == V);'
    ],
    summary: "Kahn's algorithm repeatedly emits vertices whose remaining prerequisite count (in-degree) is 0, then decrements the in-degrees of their outgoing dependents. If fewer than V nodes are emitted, the directed graph contains a cycle.",
    takeaways: [
      'Runs in O(V + E) time and detects directed cycles automatically if output.size() < V.',
      'Used in C++ build systems (CMake/Make), package managers, course scheduling, and task pipelines.',
      'A DAG can have multiple valid topological orders whenever 2+ nodes have in-degree 0 simultaneously.'
    ],
    check: {
      prompt: "In Kahn's algorithm, what does it mean if the queue empties while order.size() < V?",
      options: [
        'The graph has negative edge weights',
        'The directed graph contains at least one cycle (not a DAG)',
        'Every vertex has in-degree 0',
        'The graph is a complete binary tree'
      ],
      correct: 1,
      explanation: 'Vertices trapped inside a directed cycle never drop to in-degree 0, so Kahn exits early with fewer than V emitted vertices.'
    }
  }
};

const COMP_PALETTE = {
  A: sceneColors.primary,
  B: sceneColors.teal,
  C: sceneColors.pink,
  D: sceneColors.amber,
  E: sceneColors.cyan,
  F: sceneColors.blue
};

export function initGraph3dLab(panel, helpers) {
  const L = window.mcqLabs;
  let mode = 'bfs';
  const bfsData = runBfsSteps('A', 'F');
  const dfsData = runDfsSteps('A');
  const mstData = runKruskalMstSteps();
  const topoData = runTopoSortSteps();

  let stepIdx = 0;
  let playing = false;
  let playTimer = null;
  let dockCollapsed = false;

  panel.innerHTML =
    '<div class="lab-panel-head">' +
      '<div>' +
        '<span class="kicker">Lab M &middot; DSA Graph Algorithms</span>' +
        '<h2>Graph Traversals, MST &amp; Topological Sort</h2>' +
      '</div>' +
      '<div class="lab-meta-inline">' +
        '<span id="graph3d-metric">BFS &middot; O(V + E)</span>' +
      '</div>' +
    '</div>' +
    '<p class="lab-guide">' +
      '<strong>How to explore:</strong> Step through Breadth-First Search wavefronts, Depth-First Search discovery/finish timestamps and cycle back-edges, Kruskal MST with Disjoint Set Union, and Kahn topological ordering on a dependency DAG.' +
    '</p>' +
    '<div class="lab-preset-row" role="group" aria-label="Graph algorithm modes">' +
      '<button type="button" class="lab-chip" data-g-mode="bfs" aria-pressed="true">BFS Shortest Hops</button>' +
      '<button type="button" class="lab-chip" data-g-mode="dfs" aria-pressed="false">DFS &amp; Back Edges</button>' +
      '<button type="button" class="lab-chip" data-g-mode="mst" aria-pressed="false">Kruskal MST (DSU)</button>' +
      '<button type="button" class="lab-chip" data-g-mode="topo" aria-pressed="false">Topological Sort (DAG)</button>' +
    '</div>' +
    '<div class="lab3d-stage" data-testid="graph3d-stage">' +
      '<div class="lab3d-hud-top">' +
        '<span class="lab3d-hud-title" id="graph3d-hud-title">Breadth-First Search</span>' +
        '<span class="lab3d-hud-sep" aria-hidden="true">&middot;</span>' +
        '<span class="lab3d-hud-step" id="graph3d-hud-step">Step 1</span>' +
      '</div>' +
      '<div class="lab3d-mount" id="graph3d-canvas-mount"></div>' +
      '<div class="lab3d-dock-wrap" id="graph3d-dock-wrap">' +
        '<button type="button" class="lab3d-dock-toggle" id="graph3d-dock-toggle" aria-expanded="true">Hide Controls</button>' +
        '<div class="lab3d-dock" id="graph3d-dock">' +
          '<div class="lab3d-dock-group">' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="graph3d-prev">Prev</button>' +
            '<button type="button" class="btn btn-primary lab3d-btn-sm" id="graph3d-play">Play</button>' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="graph3d-next">Next</button>' +
            '<button type="button" class="btn btn-ghost lab3d-btn-sm" id="graph3d-reset">Reset</button>' +
          '</div>' +
          '<div class="lab3d-dock-group" role="group" aria-label="Camera presets">' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-g-cam="iso">Isometric</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-g-cam="front">Front</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-g-cam="top">Top-Down</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" id="graph3d-labels-toggle" aria-pressed="true">Labels: ON</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="lab-status" id="graph3d-status" role="status" aria-live="polite"></div>' +
    '<div class="lab3d-inspect-bar" id="graph3d-inspect">Click any vertex beacon above to inspect its live state, timestamps, DSU root, or in-degree.</div>' +
    '<div class="lab-split">' +
      '<div class="lab-subcard">' +
        '<h3 class="lab-subcard-title" id="graph3d-state-title">Algorithm Queue &amp; State</h3>' +
        '<div id="graph3d-state-body"></div>' +
        '<div class="code-listing" id="graph3d-code" style="margin-top:0.75rem"></div>' +
      '</div>' +
      '<div class="lab-subcard">' +
        '<h3 class="lab-subcard-title" id="graph3d-lesson-title">Guided Lesson</h3>' +
        '<p class="lab-lesson-summary" id="graph3d-lesson-summary"></p>' +
        '<ul class="lab-lesson-list" id="graph3d-lesson-list"></ul>' +
      '</div>' +
    '</div>' +
    '<div id="graph3d-check-slot"></div>';

  const mountEl = panel.querySelector('#graph3d-canvas-mount');
  const viewport = createStudioViewport(mountEl, {
    ariaLabel: 'Interactive graph algorithms simulation viewport',
    cameraPos: [0.3, 6.2, 11.4],
    target: [0, 1.7, 0],
    minDistance: 4.5,
    maxDistance: 24
  });

  const dynamicGroup = new THREE.Group();
  let pulseBeads = [];

  if (viewport) {
    viewport.scene.add(dynamicGroup);
    viewport.onUpdate((dt, elapsed) => {
      if (!pulseBeads.length) return false;
      for (let i = 0; i < pulseBeads.length; i++) {
        const b = pulseBeads[i];
        const t = (elapsed * 0.55 + b.phase) % 1;
        b.curve.getPoint(t, b.mesh.position);
      }
      return true;
    });
  }

  function addPulse(curve, color, phase) {
    const bead = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 12, 12),
      new THREE.MeshStandardMaterial({
        color: sceneColors.white,
        emissive: new THREE.Color(color),
        emissiveIntensity: 0.9,
        roughness: 0.2
      })
    );
    dynamicGroup.add(bead);
    pulseBeads.push({ mesh: bead, curve, phase });
  }

  function currentSteps() {
    if (mode === 'bfs') return bfsData.steps;
    if (mode === 'dfs') return dfsData.steps;
    if (mode === 'mst') return mstData.steps;
    return topoData.steps;
  }

  function rebuild3d() {
    if (!viewport) return;
    clearGroup(dynamicGroup);
    pulseBeads = [];
    const pickables = [];
    const labels = [];
    const st = currentSteps()[stepIdx];

    if (mode === 'topo') {
      const posById = {};
      for (const n of DSA_DAG_GRAPH.nodes) posById[n.id] = new THREE.Vector3(n.x, n.y, n.z);
      const removedSet = new Set(st.removedEdges);
      const emittedSet = new Set(st.order);
      const queueSet = new Set(st.queue);

      for (let i = 0; i < DSA_DAG_GRAPH.edges.length; i++) {
        const e = DSA_DAG_GRAPH.edges[i];
        const isRemoved = removedSet.has(e.id);
        const tube = createCurvedTube(
          posById[e.from].clone().add(new THREE.Vector3(0, 0.25, 0)),
          posById[e.to].clone().add(new THREE.Vector3(0, 0.25, 0)),
          {
            color: isRemoved ? sceneColors.teal : sceneColors.neutralMid,
            arcHeight: 0.34,
            radius: isRemoved ? 0.065 : 0.04,
            emissiveIntensity: isRemoved ? 0.5 : 0.12
          }
        );
        dynamicGroup.add(tube);
        if (!isRemoved || e.from === st.active) {
          addPulse(tube.userData.curve, isRemoved ? sceneColors.tealLight : sceneColors.primaryLight, i * 0.17);
        }
      }

      for (const n of DSA_DAG_GRAPH.nodes) {
        const isActive = st.active === n.id;
        const isEmitted = emittedSet.has(n.id);
        const isReady = queueSet.has(n.id);
        const deg = st.indeg[n.id];
        const bodyColor = isActive ? sceneColors.amber : isEmitted ? sceneColors.tealDeep : isReady ? sceneColors.primary : sceneColors.neutral;
        const accentColor = isActive ? sceneColors.amberLight : isEmitted ? sceneColors.tealLight : isReady ? sceneColors.primaryLight : sceneColors.neutralLight;
        const beacon = createNodeBeacon({
          radius: 0.48,
          label: n.id,
          sub: isEmitted ? 'DONE' : `in=${deg}`,
          bodyColor,
          accentColor,
          labelAccent: '#' + accentColor.toString(16).padStart(6, '0'),
          active: isActive || isReady,
          anisotropy: viewport.maxAnisotropy,
          inspect: { text: `${n.id} (${n.label}): in-degree = ${deg}, status = ${isEmitted ? 'Emitted' : isReady ? 'Ready (in-degree 0)' : 'Blocked by prerequisites'}` }
        });
        beacon.position.set(n.x, n.y, n.z);
        dynamicGroup.add(beacon);
        pickables.push(beacon);
        labels.push({
          title: `${n.id} ${n.label}`,
          sub: isEmitted ? `order #${st.order.indexOf(n.id) + 1}` : `in-deg: ${deg}`,
          tone: isActive ? 'warn' : isEmitted ? 'ok' : isReady ? 'active' : 'default',
          compact: true,
          object: beacon,
          offsetY: 0.68,
          inspect: beacon.userData.inspect
        });

        const shadow = createContactShadowDisc(0.58);
        shadow.position.set(n.x, 0.015, n.z);
        dynamicGroup.add(shadow);
      }
    } else {
      const posById = {};
      for (const n of DSA_UNDIRECTED_GRAPH.nodes) posById[n.id] = new THREE.Vector3(n.x, n.y, n.z);

      const pathEdgeSet = new Set();
      if (mode === 'bfs' && st.path && st.path.length > 1) {
        for (let i = 0; i < st.path.length - 1; i++) {
          pathEdgeSet.add(`${st.path[i]}-${st.path[i + 1]}`);
          pathEdgeSet.add(`${st.path[i + 1]}-${st.path[i]}`);
        }
      }
      const treeSet = new Set(st.treeEdges || []);
      const backSet = new Set(st.backEdges || []);
      const accSet = new Set(st.accepted || []);
      const rejSet = new Set(st.rejected || []);

      for (let i = 0; i < DSA_UNDIRECTED_GRAPH.edges.length; i++) {
        const e = DSA_UNDIRECTED_GRAPH.edges[i];
        let color = sceneColors.neutralMid;
        let radius = 0.038;
        let emissive = 0.08;
        let pulseColor = null;

        if (mode === 'bfs') {
          const isPath = pathEdgeSet.has(e.id);
          const isTree = treeSet.has(e.id);
          if (isPath) {
            color = sceneColors.teal;
            radius = 0.08;
            emissive = 0.65;
            pulseColor = sceneColors.tealLight;
          } else if (isTree) {
            color = sceneColors.primary;
            radius = 0.058;
            emissive = 0.4;
          }
        } else if (mode === 'dfs') {
          if (backSet.has(e.id)) {
            color = sceneColors.red;
            radius = 0.072;
            emissive = 0.6;
            pulseColor = sceneColors.redLight;
          } else if (treeSet.has(e.id)) {
            color = sceneColors.teal;
            radius = 0.062;
            emissive = 0.45;
          }
        } else if (mode === 'mst') {
          const isCand = st.candidate && st.candidate.id === e.id;
          if (isCand && st.decision === 'reject') {
            color = sceneColors.red;
            radius = 0.08;
            emissive = 0.7;
            pulseColor = sceneColors.redLight;
          } else if (accSet.has(e.id)) {
            color = sceneColors.teal;
            radius = isCand ? 0.085 : 0.068;
            emissive = isCand ? 0.7 : 0.45;
            if (isCand) pulseColor = sceneColors.tealLight;
          } else if (rejSet.has(e.id)) {
            color = sceneColors.redDeep;
            radius = 0.03;
            emissive = 0.1;
          }
        }

        const tube = createCurvedTube(
          posById[e.from].clone().add(new THREE.Vector3(0, 0.25, 0)),
          posById[e.to].clone().add(new THREE.Vector3(0, 0.25, 0)),
          { color, arcHeight: 0.26, radius, emissiveIntensity: emissive }
        );
        dynamicGroup.add(tube);
        if (pulseColor) addPulse(tube.userData.curve, pulseColor, i * 0.2);

        if (mode === 'mst') {
          const mid = tube.userData.curve.getPoint(0.5);
          labels.push({
            title: `w=${e.w}`,
            tone: accSet.has(e.id) ? 'ok' : (st.candidate && st.candidate.id === e.id && st.decision === 'reject') ? 'danger' : 'default',
            compact: true,
            pos: [mid.x, mid.y + 0.1, mid.z]
          });
        }
      }

      for (const n of DSA_UNDIRECTED_GRAPH.nodes) {
        let bodyColor = sceneColors.neutral;
        let accentColor = sceneColors.neutralLight;
        let sub = '';
        let pinSub = '';
        let tone = 'default';
        let active = false;
        let inspectText = `Vertex ${n.id}`;

        if (mode === 'bfs') {
          const dVal = st.dist[n.id] === Infinity ? 'inf' : String(st.dist[n.id]);
          const inPath = st.path.includes(n.id);
          const isCur = st.active === n.id;
          const inQ = st.queue.includes(n.id);
          const vis = st.visited.includes(n.id);
          bodyColor = inPath ? sceneColors.tealDeep : isCur ? sceneColors.amber : inQ ? sceneColors.primary : vis ? sceneColors.primaryDeep : sceneColors.neutral;
          accentColor = inPath ? sceneColors.tealLight : isCur ? sceneColors.amberLight : inQ ? sceneColors.primaryLight : vis ? sceneColors.primaryLight : sceneColors.neutralLight;
          tone = inPath ? 'ok' : isCur ? 'warn' : inQ ? 'active' : 'default';
          active = isCur || inPath;
          sub = `lvl=${dVal}`;
          pinSub = inQ ? `d=${dVal} [Q]` : `d=${dVal}`;
          inspectText = `Vertex ${n.id}: BFS level/distance from A = ${dVal}${inQ ? ' (currently in FIFO queue)' : ''}`;
        } else if (mode === 'dfs') {
          const col = st.color[n.id];
          const isCur = st.active === n.id;
          bodyColor = isCur ? sceneColors.amber : col === 'visiting' ? sceneColors.pink : col === 'done' ? sceneColors.tealDeep : sceneColors.neutral;
          accentColor = isCur ? sceneColors.amberLight : col === 'visiting' ? sceneColors.pinkLight : col === 'done' ? sceneColors.tealLight : sceneColors.neutralLight;
          tone = isCur ? 'warn' : col === 'visiting' ? 'purple' : col === 'done' ? 'ok' : 'default';
          active = isCur || col === 'visiting';
          const dT = st.disc[n.id] || '-';
          const fT = st.fin[n.id] || '-';
          sub = `${dT}/${fT}`;
          pinSub = `d:${dT} f:${fT}`;
          inspectText = `Vertex ${n.id}: state=${col.toUpperCase()}, discovery=${dT}, finish=${fT}`;
        } else if (mode === 'mst') {
          const root = st.components[n.id];
          const isCandNode = st.candidate && (st.candidate.from === n.id || st.candidate.to === n.id);
          bodyColor = COMP_PALETTE[root] || sceneColors.neutral;
          accentColor = isCandNode ? (st.decision === 'reject' ? sceneColors.redLight : sceneColors.tealLight) : sceneColors.primaryLight;
          tone = isCandNode ? (st.decision === 'reject' ? 'danger' : 'ok') : 'active';
          active = Boolean(isCandNode);
          sub = `set:${root}`;
          pinSub = `DSU:${root}`;
          inspectText = `Vertex ${n.id}: Disjoint Set root = ${root}`;
        }

        const beacon = createNodeBeacon({
          radius: 0.48,
          label: n.id,
          sub,
          bodyColor,
          accentColor,
          labelAccent: '#' + accentColor.toString(16).padStart(6, '0'),
          active,
          anisotropy: viewport.maxAnisotropy,
          inspect: { text: inspectText }
        });
        beacon.position.set(n.x, n.y, n.z);
        dynamicGroup.add(beacon);
        pickables.push(beacon);
        labels.push({
          title: n.id,
          sub: pinSub,
          tone,
          compact: true,
          object: beacon,
          offsetY: 0.68,
          inspect: beacon.userData.inspect
        });

        const shadow = createContactShadowDisc(0.58);
        shadow.position.set(n.x, 0.015, n.z);
        dynamicGroup.add(shadow);
      }
    }

    viewport.setInteractables(pickables, (info) => {
      panel.querySelector('#graph3d-inspect').innerHTML = `<strong>Selected Vertex:</strong> ${L.esc(info.text)}`;
    });
    viewport.setLabels(labels);
    viewport.setContinuous(pulseBeads.length > 0);
    viewport.requestRender();
  }

  function renderUI() {
    const lesson = GRAPH_LESSONS[mode];
    const steps = currentSteps();
    const st = steps[stepIdx];

    panel.querySelectorAll('[data-g-mode]').forEach((b) => {
      b.setAttribute('aria-pressed', b.getAttribute('data-g-mode') === mode ? 'true' : 'false');
    });

    panel.querySelector('#graph3d-hud-title').textContent = lesson.title.split('(')[0].trim();
    panel.querySelector('#graph3d-hud-step').textContent = `Step ${stepIdx + 1} / ${steps.length}`;

    const metricEl = panel.querySelector('#graph3d-metric');
    const statusEl = panel.querySelector('#graph3d-status');
    const stateTitle = panel.querySelector('#graph3d-state-title');
    const stateBody = panel.querySelector('#graph3d-state-body');

    if (mode === 'bfs') {
      metricEl.textContent = `BFS O(V+E) | Shortest A->F: ${bfsData.shortestHops} hops`;
      statusEl.className = 'lab-status' + (st.path.length ? ' is-ok' : '');
      stateTitle.textContent = 'FIFO Queue & Visit Order';
      stateBody.innerHTML =
        `<p class="stl-meta-note" style="margin-bottom:0.45rem">Queue: <strong>[${st.queue.length ? st.queue.join(', ') : 'empty'}]</strong> &middot; Visited Order: <strong>${st.order.join(' -> ') || '-'}</strong></p>` +
        '<div class="var-pills">' +
        Object.entries(st.dist).map(([k, v]) => `<span class="var-pill ${st.active === k ? 'is-changed' : ''}">${k}: <strong>${v === Infinity ? 'inf' : v}</strong></span>`).join('') +
        '</div>';
    } else if (mode === 'dfs') {
      metricEl.textContent = `DFS O(V+E) | Back edges: ${st.backEdges.length}`;
      statusEl.className = 'lab-status' + (st.desc.includes('Back edge') ? ' is-warn' : stepIdx === steps.length - 1 ? ' is-ok' : '');
      stateTitle.textContent = 'Call Stack & Discovery / Finish Timestamps';
      stateBody.innerHTML =
        `<p class="stl-meta-note" style="margin-bottom:0.45rem">Active Stack: <strong>[${st.stack.length ? st.stack.join(' -> ') : 'empty'}]</strong> &middot; Back Edges: <strong>${st.backEdges.join(', ') || 'none'}</strong></p>` +
        '<div class="var-pills">' +
        Object.keys(st.disc).map((k) => `<span class="var-pill ${st.active === k ? 'is-changed' : ''}">${k}: <strong>${st.disc[k] || '-'}/${st.fin[k] || '-'}</strong></span>`).join('') +
        '</div>';
    } else if (mode === 'mst') {
      metricEl.textContent = `Kruskal O(E log E) | MST Weight: ${st.totalWeight}`;
      statusEl.className = 'lab-status' + (st.decision === 'reject' ? ' is-warn' : st.decision === 'done' ? ' is-ok' : '');
      stateTitle.textContent = 'Accepted MST Edges & DSU Component Roots';
      stateBody.innerHTML =
        `<p class="stl-meta-note" style="margin-bottom:0.45rem">Accepted (${st.accepted.length}/${DSA_UNDIRECTED_GRAPH.nodes.length - 1}): <strong>${st.accepted.join(', ') || 'none'}</strong> &middot; Weight: <strong>${st.totalWeight}</strong></p>` +
        '<div class="var-pills">' +
        Object.entries(st.components).map(([k, r]) => `<span class="var-pill">${k} &rarr; <strong>${r}</strong></span>`).join('') +
        '</div>';
    } else {
      metricEl.textContent = `Kahn DAG O(V+E) | Emitted ${st.order.length}/${DSA_DAG_GRAPH.nodes.length}`;
      statusEl.className = 'lab-status' + (stepIdx === steps.length - 1 ? ' is-ok' : '');
      stateTitle.textContent = 'Zero In-Degree Queue & Topological Output';
      stateBody.innerHTML =
        `<p class="stl-meta-note" style="margin-bottom:0.45rem">Ready Queue: <strong>[${st.queue.length ? st.queue.join(', ') : 'empty'}]</strong> &middot; Order: <strong>${st.order.join(' -> ') || '-'}</strong></p>` +
        '<div class="var-pills">' +
        Object.entries(st.indeg).map(([k, v]) => `<span class="var-pill ${st.active === k ? 'is-changed' : ''}">${k}: <strong>in=${v}</strong></span>`).join('') +
        '</div>';
    }

    statusEl.innerHTML = `<strong>Step ${stepIdx + 1}:</strong> ${L.esc(st.desc)}`;

    panel.querySelector('#graph3d-code').innerHTML = L.renderCodeListing(lesson.code, st.line);

    panel.querySelector('#graph3d-lesson-title').textContent = lesson.title;
    panel.querySelector('#graph3d-lesson-summary').textContent = lesson.summary;
    panel.querySelector('#graph3d-lesson-list').innerHTML = lesson.takeaways.map((t) => `<li>${L.esc(t)}</li>`).join('');

    panel.querySelector('#graph3d-prev').disabled = stepIdx === 0;
    panel.querySelector('#graph3d-next').disabled = stepIdx >= steps.length - 1;
    panel.querySelector('#graph3d-play').textContent = playing ? 'Pause' : 'Play';

    helpers.renderConceptCheck(panel.querySelector('#graph3d-check-slot'), `graph3d-${mode}`, lesson.check);
    rebuild3d();
  }

  function stopPlay() {
    playing = false;
    if (playTimer) {
      window.clearInterval(playTimer);
      playTimer = null;
    }
    const btn = panel.querySelector('#graph3d-play');
    if (btn) btn.textContent = 'Play';
  }

  panel.addEventListener('click', (ev) => {
    const mBtn = ev.target.closest('[data-g-mode]');
    if (mBtn) {
      stopPlay();
      mode = mBtn.getAttribute('data-g-mode');
      stepIdx = 0;
      playTone(460, 0.05, 'triangle', 0.03);
      renderUI();
      return;
    }
    const camBtn = ev.target.closest('[data-g-cam]');
    if (camBtn && viewport) {
      const c = camBtn.getAttribute('data-g-cam');
      if (c === 'iso') viewport.flyTo([0.3, 6.2, 11.4], [0, 1.7, 0]);
      else if (c === 'front') viewport.flyTo([0, 2.4, 11.8], [0, 1.7, 0]);
      else if (c === 'top') viewport.flyTo([0, 12.2, 2.4], [0, 1.2, 0]);
    }
  });

  panel.querySelector('#graph3d-prev').addEventListener('click', () => {
    stopPlay();
    if (stepIdx > 0) stepIdx -= 1;
    renderUI();
  });

  panel.querySelector('#graph3d-next').addEventListener('click', () => {
    stopPlay();
    if (stepIdx < currentSteps().length - 1) stepIdx += 1;
    playTone(510, 0.04, 'sine', 0.025);
    renderUI();
  });

  panel.querySelector('#graph3d-play').addEventListener('click', () => {
    if (playing) {
      stopPlay();
      return;
    }
    const maxIdx = currentSteps().length - 1;
    if (stepIdx >= maxIdx) stepIdx = 0;
    playing = true;
    renderUI();
    playTimer = window.setInterval(() => {
      if (stepIdx < currentSteps().length - 1) {
        stepIdx += 1;
        renderUI();
      } else {
        stopPlay();
      }
    }, 850);
  });

  panel.querySelector('#graph3d-reset').addEventListener('click', () => {
    stopPlay();
    stepIdx = 0;
    renderUI();
  });

  panel.querySelector('#graph3d-labels-toggle').addEventListener('click', (ev) => {
    if (!viewport) return;
    const next = !viewport.areLabelsVisible();
    viewport.setLabelsVisible(next);
    ev.target.setAttribute('aria-pressed', next ? 'true' : 'false');
    ev.target.textContent = next ? 'Labels: ON' : 'Labels: OFF';
  });

  const toggleDock = () => {
    dockCollapsed = !dockCollapsed;
    panel.querySelector('#graph3d-dock-wrap').classList.toggle('is-collapsed', dockCollapsed);
    const btn = panel.querySelector('#graph3d-dock-toggle');
    btn.setAttribute('aria-expanded', dockCollapsed ? 'false' : 'true');
    btn.textContent = dockCollapsed ? 'Show Controls' : 'Hide Controls';
  };
  panel.querySelector('#graph3d-dock-toggle').addEventListener('click', toggleDock);

  renderUI();

  return {
    setVisible(vis) {
      if (!vis) stopPlay();
      if (viewport) viewport.setActive(vis);
    },
    toggleDock,
    selectScenario(id) {
      if (GRAPH_LESSONS[id]) {
        stopPlay();
        mode = id;
        stepIdx = 0;
        renderUI();
      }
    }
  };
}
