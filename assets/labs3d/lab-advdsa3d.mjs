/* ==========================================================================
   Lab T: Advanced DSA 3D Lab
   Disjoint Set Union (DSU), Bellman-Ford Negative Edges & Cycle Detection,
   Floyd-Warshall All-Pairs Matrix Waves, and Edmonds-Karp Max-Flow / Min-Cut.
   Scoped via panel.querySelector so it mounts cleanly in BOTH labs.html and dsa.html.
   ========================================================================== */
import * as THREE from 'three';
import {
  sceneColors,
  createStudioViewport,
  createCompositeSlab,
  createContactShadowDisc,
  createCurvedTube,
  clearGroup,
  playTone
} from './engine3d.mjs';
import {
  runDsuSteps,
  runBellmanFordSteps,
  runFloydWarshallSteps,
  runEdmondsKarpSteps
} from './expansion-logic.mjs';

const DSU_OPS = [
  { type: 'union', a: 0, b: 1 },
  { type: 'union', a: 2, b: 3 },
  { type: 'union', a: 1, b: 3 },
  { type: 'union', a: 4, b: 5 },
  { type: 'union', a: 3, b: 5 },
  { type: 'find', x: 5 },
  { type: 'union', a: 0, b: 5 }
];

const BF_NODES = ['S', 'A', 'B', 'C', 'D'];
const BF_EDGES_CLEAN = [
  { u: 0, v: 1, w: 4 },
  { u: 0, v: 2, w: 5 },
  { u: 1, v: 3, w: 3 },
  { u: 2, v: 1, w: -3 },
  { u: 3, v: 4, w: 2 },
  { u: 2, v: 4, w: 4 }
];
const BF_EDGES_CYCLE = [
  { u: 0, v: 1, w: 2 },
  { u: 1, v: 2, w: 2 },
  { u: 2, v: 3, w: -6 },
  { u: 3, v: 1, w: 2 },
  { u: 2, v: 4, w: 3 }
];

const FW_LABELS = ['A', 'B', 'C', 'D'];
const FW_INF = 1e9;
const FW_MATRIX = [
  [0, 3, FW_INF, 7],
  [8, 0, 2, FW_INF],
  [5, FW_INF, 0, 1],
  [2, FW_INF, FW_INF, 0]
];

const FLOW_NODES = ['S', 'A', 'B', 'C', 'T'];
const FLOW_EDGES = [
  { u: 0, v: 1, cap: 10 },
  { u: 0, v: 2, cap: 8 },
  { u: 1, v: 2, cap: 2 },
  { u: 1, v: 3, cap: 6 },
  { u: 2, v: 4, cap: 7 },
  { u: 3, v: 4, cap: 10 }
];

const MODE_META = {
  dsu: {
    label: 'Union-Find (DSU)',
    code: [
      'int find(int x) {',
      '  return parent[x] == x ? x : parent[x] = find(parent[x]);',
      '}',
      'bool unite(int a, int b) {',
      '  a = find(a); b = find(b); if (a == b) return false;',
      '  if (ranks[a] < ranks[b]) std::swap(a, b);',
      '  parent[b] = a; if (ranks[a] == ranks[b]) ++ranks[a]; return true;',
      '}'
    ],
    lesson: {
      title: 'Amortized O(alpha(N)) Connectivity with Path Compression',
      summary: 'Combining Union by Rank with Path Compression flattens trees during find(x), giving near-constant amortized time per connectivity query and powering Kruskal MST.',
      takeaways: [
        'Each root stores parent[r] == r; non-root nodes point upward to their parent.',
        'Calling find(5) rewires intermediate nodes directly to the root, shrinking future lookups to 1 hop.',
        'unite(a, b) returning false detects a cycle in an undirected graph immediately.'
      ]
    },
    check: {
      prompt: 'What is the amortized time complexity per operation of Disjoint Set Union with BOTH Union by Rank and Path Compression?',
      options: [
        'O(N) linear time per operation',
        'O(alpha(N)) inverse Ackermann time (practically <= 4 steps for any realistic N)',
        'O(log^2 N) per operation',
        'O(V * E) per operation'
      ],
      correct: 1,
      explanation: 'Pairing Union by Rank (or Size) with Path Compression yields O(alpha(N)) amortized time, where alpha(N) <= 4 for all practical dataset sizes.'
    }
  },
  bellman_ford: {
    label: 'Bellman-Ford (Neg Edges)',
    code: [
      'std::vector<int> dist(V, INF); dist[src] = 0;',
      'for (int pass = 1; pass <= V - 1; ++pass)',
      '  for (auto [u, v, w] : edges)',
      '    if (dist[u] < INF && dist[u] + w < dist[v]) dist[v] = dist[u] + w;',
      '// Pass V: if ANY edge still relaxes -> Negative-Weight Cycle!',
      'for (auto [u, v, w] : edges)',
      '  if (dist[u] < INF && dist[u] + w < dist[v]) return NEG_CYCLE;'
    ],
    lesson: {
      title: 'Handling Negative Edge Weights & Detecting Negative Cycles',
      summary: 'Unlike Dijkstra (which locks visited vertices greedily and fails on negative edges), Bellman-Ford relaxes all E edges V - 1 times and uses a V-th pass to detect reachable negative cycles.',
      takeaways: [
        'Any simple shortest path in a V-vertex graph uses at most V - 1 edges.',
        'If an edge can still be relaxed on Pass V, a negative-weight cycle exists (shortest path is -infinity).',
        'Runtime is O(V * E), making it ideal when negative edges appear or graph sizes are moderate.'
      ]
    },
    check: {
      prompt: 'Why does Bellman-Ford run one extra V-th relaxation pass after completing V - 1 passes?',
      options: [
        'To sort edges by ascending weight',
        'Because any relaxation still possible on Pass V proves a reachable negative-weight cycle exists',
        'To convert a directed graph into an undirected tree',
        'Because Dijkstra requires V passes to finish'
      ],
      correct: 1,
      explanation: 'A simple shortest path has at most V - 1 edges. Further improvement on Pass V is only possible by traversing a negative-weight cycle.'
    }
  },
  floyd_warshall: {
    label: 'Floyd-Warshall (All-Pairs)',
    code: [
      '// Intermediate pivot vertex k MUST be the outermost loop!',
      'for (int k = 0; k < V; ++k)',
      '  for (int i = 0; i < V; ++i)',
      '    for (int j = 0; j < V; ++j)',
      '      dist[i][j] = std::min(dist[i][j], dist[i][k] + dist[k][j]);'
    ],
    lesson: {
      title: 'All-Pairs Shortest Paths in O(V^3) via Pivot DP',
      summary: 'Floyd-Warshall progressively allows vertices {0..k} as intermediate waypoints. Watch the 4x4 3D distance pillars drop in height whenever routing through pivot k beats the previous path.',
      takeaways: [
        'Loop order k -> i -> j is mandatory; placing k inside breaks the DP invariant.',
        'Negative diagonal entry dist[i][i] < 0 after completion indicates a negative cycle.',
        'Best for dense small graphs (V <= 400) where all-pairs distances are needed.'
      ]
    },
    check: {
      prompt: 'In Floyd-Warshall, which loop variable MUST be the outermost loop to preserve the dynamic programming invariant?',
      options: [
        'Source vertex i',
        'Destination vertex j',
        'Intermediate pivot vertex k',
        'Loop order does not affect correctness'
      ],
      correct: 2,
      explanation: 'Pivot k must be outermost so dist[i][k] and dist[k][j] already contain optimal paths using intermediate nodes {0..k-1}.'
    }
  },
  max_flow: {
    label: 'Edmonds-Karp Max-Flow',
    code: [
      'while (bfs_find_augmenting_path(S, T, parent)) {',
      '  int bottleneck = INF;',
      '  for (int v = T; v != S; v = parent[v])',
      '    bottleneck = std::min(bottleneck, cap[parent[v]][v] - flow[parent[v]][v]);',
      '  for (int v = T; v != S; v = parent[v]) {',
      '    flow[parent[v]][v] += bottleneck; flow[v][parent[v]] -= bottleneck;',
      '  }',
      '  maxFlow += bottleneck;',
      '}'
    ],
    lesson: {
      title: 'Shortest Augmenting Paths & Max-Flow Min-Cut Theorem',
      summary: 'Edmonds-Karp implements Ford-Fulkerson using BFS to pick the fewest-edge augmenting path in the residual network, guaranteeing O(V * E^2) worst-case time.',
      takeaways: [
        'Every augmenting path is limited by its minimum residual capacity (the bottleneck edge).',
        'Reverse residual edges (flow[v][u] -= bottleneck) allow the algorithm to undo suboptimal earlier flow choices.',
        'When BFS can no longer reach sink T, total flow equals the capacity of the minimum S-T cut.'
      ]
    },
    check: {
      prompt: 'Why does Edmonds-Karp maintain reverse residual edges (subtracting flow in the opposite direction)?',
      options: [
        'To turn the directed network into an undirected spanning tree',
        'To allow later augmenting paths to push back and redirect earlier suboptimal flow assignments',
        'To double the capacity of every pipe in the graph',
        'To prevent BFS from visiting vertex S'
      ],
      correct: 1,
      explanation: 'Reverse residual capacity lets subsequent augmenting paths cancel or reroute earlier greedy flow so the global maximum flow is always reached.'
    }
  }
};

export function initAdvDsa3dLab(panel, helpers) {
  const L = window.mcqLabs;
  let mode = 'dsu';
  let bfVariant = 'clean';
  let stepIdx = 0;
  let playing = false;
  let playTimer = null;
  let dockCollapsed = false;

  const dsuRun = runDsuSteps(6, DSU_OPS);
  const bfCleanRun = runBellmanFordSteps(BF_NODES, BF_EDGES_CLEAN, 0);
  const bfCycleRun = runBellmanFordSteps(BF_NODES, BF_EDGES_CYCLE, 0);
  const fwRun = runFloydWarshallSteps(FW_LABELS, FW_MATRIX);
  const flowRun = runEdmondsKarpSteps(FLOW_NODES, FLOW_EDGES, 0, 4);

  function currentSteps() {
    if (mode === 'dsu') return dsuRun.steps;
    if (mode === 'bellman_ford') return bfVariant === 'cycle' ? bfCycleRun.steps : bfCleanRun.steps;
    if (mode === 'floyd_warshall') return fwRun.steps;
    return flowRun.steps;
  }

  panel.innerHTML =
    '<div class="lab-panel-head">' +
      '<div>' +
        '<span class="kicker">Advanced DSA &middot; Connectivity, Shortest Paths &amp; Flow</span>' +
        '<h2>DSU Forest, Bellman-Ford, Floyd-Warshall &amp; Max-Flow</h2>' +
      '</div>' +
      '<div class="lab-meta-inline">' +
        '<span data-role="metric">Components: 6</span>' +
      '</div>' +
    '</div>' +
    '<p class="lab-guide">' +
      '<strong>How to explore:</strong> Switch between Disjoint Set Union path compression, Bellman-Ford negative-edge relaxation (with negative-cycle detection), Floyd-Warshall 3D distance pillars, and Edmonds-Karp augmenting flow paths.' +
    '</p>' +
    '<div class="lab-preset-row" role="group" aria-label="Advanced DSA modes">' +
      Object.entries(MODE_META).map(([id, m]) =>
        `<button type="button" class="lab-chip" data-advdsa-mode="${id}" aria-pressed="${id === mode ? 'true' : 'false'}">${L.esc(m.label)}</button>`
      ).join('') +
      '<button type="button" class="lab-chip" data-action="bf-variant" hidden aria-pressed="false">Inject Negative Cycle</button>' +
    '</div>' +
    '<div class="lab3d-stage" data-testid="advdsa3d-stage">' +
      '<div class="lab3d-hud-top">' +
        '<span class="lab3d-hud-title" data-role="hud-title">Union-Find (DSU)</span>' +
        '<span class="lab3d-hud-sep" aria-hidden="true">&middot;</span>' +
        '<span class="lab3d-hud-step" data-role="hud-step">Step 1 / 8</span>' +
      '</div>' +
      '<div class="lab3d-mount" data-role="canvas-mount"></div>' +
      '<div class="lab3d-dock-wrap" data-role="dock-wrap">' +
        '<button type="button" class="lab3d-dock-toggle" data-role="dock-toggle" aria-expanded="true">Hide Controls</button>' +
        '<div class="lab3d-dock" data-role="dock">' +
          '<div class="lab3d-dock-group">' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" data-action="prev">Prev</button>' +
            '<button type="button" class="btn btn-primary lab3d-btn-sm" data-action="play">Play</button>' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" data-action="next">Next</button>' +
            '<button type="button" class="btn btn-ghost lab3d-btn-sm" data-action="reset">Reset</button>' +
          '</div>' +
          '<div class="lab3d-dock-group" role="group" aria-label="Camera presets">' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-cam="overview">Overview</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-cam="top">Top Down</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-action="labels" aria-pressed="true">Labels: ON</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="lab-status" data-role="status" role="status" aria-live="polite"></div>' +
    '<div class="lab3d-inspect-bar" data-role="inspect">Click any node or matrix pillar in the 3D viewport to inspect its parent, distance, or flow capacity.</div>' +
    '<div class="lab-split">' +
      '<div class="lab-subcard">' +
        '<h3 class="lab-subcard-title">Reference C++17 Implementation</h3>' +
        '<div data-role="code"></div>' +
      '</div>' +
      '<div class="lab-subcard">' +
        '<h3 class="lab-subcard-title" data-role="lesson-title">Guided Lesson</h3>' +
        '<p class="lab-lesson-summary" data-role="lesson-summary"></p>' +
        '<ul class="lab-lesson-list" data-role="lesson-list"></ul>' +
      '</div>' +
    '</div>' +
    '<div data-role="check-slot"></div>';

  const q = (sel) => panel.querySelector(sel);
  const mountEl = q('[data-role="canvas-mount"]');
  const viewport = createStudioViewport(mountEl, {
    ariaLabel: 'Advanced DSA 3D simulation viewport',
    cameraPos: [0.0, 6.2, 12.6],
    target: [0, 1.0, 0],
    minDistance: 4.5,
    maxDistance: 24
  });

  const dynamicGroup = new THREE.Group();
  let pulseBeads = [];

  if (viewport) {
    viewport.scene.add(dynamicGroup);
    viewport.onUpdate((dt, elapsed) => {
      let animating = false;
      for (let i = 0; i < pulseBeads.length; i++) {
        const b = pulseBeads[i];
        const t = (elapsed * 0.55 + b.phase) % 1;
        b.curve.getPoint(t, b.mesh.position);
        animating = true;
      }
      return animating;
    });
  }

  function rebuildDsuScene(step) {
    const pickables = [];
    const labels = [];
    const xs = [-5.0, -3.0, -1.0, 1.0, 3.0, 5.0];

    // Compute tree depth for clean vertical stratification
    const depths = step.parent.map((_, i) => {
      let d = 0;
      let cur = i;
      while (step.parent[cur] !== cur && d < 8) {
        cur = step.parent[cur];
        d++;
      }
      return d;
    });

    const nodeVecs = xs.map((x, i) => new THREE.Vector3(x, 2.65 - depths[i] * 0.92, 0));

    nodeVecs.forEach((pos, i) => {
      const isRoot = step.parent[i] === i;
      const isComp = step.compressed.includes(i);
      const isAct = step.activeNodes.includes(i);
      const bodyColor = isComp ? sceneColors.tealDeep : isAct ? sceneColors.primary : isRoot ? sceneColors.pink : sceneColors.neutral;
      const accentColor = isComp ? sceneColors.tealLight : isAct ? sceneColors.primaryLight : isRoot ? sceneColors.pinkLight : sceneColors.neutralLight;
      const slab = createCompositeSlab({
        width: 1.5,
        height: 0.85,
        depth: 1.35,
        bodyColor,
        accentColor,
        glow: isRoot || isAct || isComp,
        title: `Node ${i}`,
        subtitle: isRoot ? `ROOT r=${step.rank[i]}` : `p=${step.parent[i]}`,
        labelBg: sceneColors.neutralDeep,
        labelAccent: isComp ? sceneColors.tealLight : sceneColors.primaryLight,
        anisotropy: viewport.maxAnisotropy,
        inspect: {
          zone: 'DSU FOREST',
          title: `Node ${i}`,
          detail: `parent[${i}] = ${step.parent[i]}, rank[${i}] = ${step.rank[i]}${isRoot ? ' (Representative Root)' : ''}`
        }
      });
      slab.position.copy(pos);
      dynamicGroup.add(slab);
      pickables.push(slab);

      const shadow = createContactShadowDisc(1.0);
      shadow.position.set(pos.x, 0.02, pos.z);
      dynamicGroup.add(shadow);

      labels.push({
        title: `Node ${i}`,
        sub: isRoot ? `Root (r=${step.rank[i]})` : `-> ${step.parent[i]}`,
        object: slab,
        offsetY: 0.92,
        compact: true,
        tone: isComp ? 'ok' : isRoot ? 'purple' : isAct ? 'active' : 'default',
        inspect: slab.userData.inspect
      });
    });

    step.parent.forEach((p, i) => {
      if (p === i) return;
      const isComp = step.compressed.includes(i);
      const tube = createCurvedTube(nodeVecs[i], nodeVecs[p], {
        color: isComp ? sceneColors.tealLight : sceneColors.primaryLight,
        arcHeight: Math.max(nodeVecs[i].y, nodeVecs[p].y) + 0.85,
        radius: isComp ? 0.065 : 0.045,
        emissiveIntensity: isComp ? 0.65 : 0.35
      });
      dynamicGroup.add(tube);
      if (isComp) {
        const bead = new THREE.Mesh(
          new THREE.SphereGeometry(0.12, 14, 14),
          new THREE.MeshStandardMaterial({ color: sceneColors.tealLight, emissive: sceneColors.tealLight, emissiveIntensity: 0.85 })
        );
        dynamicGroup.add(bead);
        pulseBeads.push({ mesh: bead, curve: tube.userData.curve, phase: i * 0.2 });
      }
    });

    return { pickables, labels };
  }

  function rebuildGraphScene(nodes, edges, step, isFlow) {
    const pickables = [];
    const labels = [];
    const coords = [
      new THREE.Vector3(-4.8, 0.75, 0.0),
      new THREE.Vector3(-1.4, 0.75, -2.1),
      new THREE.Vector3(-1.4, 0.75, 2.1),
      new THREE.Vector3(2.0, 0.75, -1.7),
      new THREE.Vector3(4.8, 0.75, 0.6)
    ];

    nodes.forEach((name, i) => {
      const pos = coords[i];
      let sub = '';
      let tone = 'active';
      let bodyColor = sceneColors.primary;
      let accentColor = sceneColors.primaryLight;

      if (isFlow) {
        const onPath = step.path.includes(i);
        sub = i === 0 ? 'Source' : i === nodes.length - 1 ? `Flow=${step.maxFlow}` : onPath ? 'Augmenting' : 'Relay';
        tone = onPath ? 'ok' : i === 0 || i === nodes.length - 1 ? 'purple' : 'default';
        bodyColor = onPath ? sceneColors.tealDeep : i === 0 || i === nodes.length - 1 ? sceneColors.pink : sceneColors.neutral;
        accentColor = onPath ? sceneColors.tealLight : i === 0 || i === nodes.length - 1 ? sceneColors.pinkLight : sceneColors.neutralLight;
      } else {
        const d = step.dist[i];
        sub = d >= 1e8 ? 'd=INF' : `d=${d}`;
        const isNeg = step.negativeCycle;
        tone = isNeg ? 'danger' : d < 1e8 ? 'ok' : 'default';
        bodyColor = isNeg ? sceneColors.redDeep : d < 1e8 ? sceneColors.tealDeep : sceneColors.neutral;
        accentColor = isNeg ? sceneColors.redLight : d < 1e8 ? sceneColors.tealLight : sceneColors.neutralLight;
      }

      const slab = createCompositeSlab({
        width: 1.7,
        height: 0.92,
        depth: 1.45,
        bodyColor,
        accentColor,
        glow: tone !== 'default',
        title: `Vertex ${name}`,
        subtitle: sub,
        labelBg: sceneColors.neutralDeep,
        labelAccent: sceneColors.primaryLight,
        anisotropy: viewport.maxAnisotropy,
        inspect: {
          zone: isFlow ? 'FLOW NETWORK' : 'BELLMAN-FORD',
          title: `Vertex ${name}`,
          detail: isFlow ? `Role: ${sub}` : `Current shortest distance: ${sub}`
        }
      });
      slab.position.copy(pos);
      dynamicGroup.add(slab);
      pickables.push(slab);

      const shadow = createContactShadowDisc(1.1);
      shadow.position.set(pos.x, 0.02, pos.z);
      dynamicGroup.add(shadow);

      labels.push({
        title: name,
        sub,
        object: slab,
        offsetY: 0.95,
        compact: true,
        tone,
        inspect: slab.userData.inspect
      });
    });

    const edgeList = isFlow ? step.edgeFlows : edges;
    edgeList.forEach((e, idx) => {
      const a = coords[e.u].clone();
      const b = coords[e.v].clone();
      a.y += 0.35;
      b.y += 0.35;

      let active = false;
      let color = sceneColors.neutralMid;
      if (isFlow) {
        for (let k = 0; k < step.path.length - 1; k++) {
          if (step.path[k] === e.u && step.path[k + 1] === e.v) active = true;
        }
        color = active ? sceneColors.tealLight : e.flow > 0 ? sceneColors.primaryLight : sceneColors.neutralMid;
      } else {
        active = step.activeEdge === idx;
        color = active ? (step.negativeCycle ? sceneColors.redLight : sceneColors.amberLight) : e.w < 0 ? sceneColors.pinkLight : sceneColors.neutralMid;
      }

      const tube = createCurvedTube(a, b, {
        color,
        arcHeight: active ? 2.45 : 1.75,
        radius: active ? 0.07 : 0.04,
        emissiveIntensity: active ? 0.65 : 0.25
      });
      dynamicGroup.add(tube);

      if (active) {
        const bead = new THREE.Mesh(
          new THREE.SphereGeometry(0.14, 16, 16),
          new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.85 })
        );
        dynamicGroup.add(bead);
        pulseBeads.push({ mesh: bead, curve: tube.userData.curve, phase: idx * 0.2 });
      }

      const mid = tube.userData.curve.getPoint(0.5);
      labels.push({
        title: isFlow ? `${e.flow}/${e.cap}` : `w=${e.w}`,
        sub: '',
        pos: [mid.x, mid.y + 0.25, mid.z],
        compact: true,
        tone: active ? (step.negativeCycle ? 'danger' : 'ok') : 'default'
      });
    });

    return { pickables, labels };
  }

  function rebuildFloydScene(step) {
    const pickables = [];
    const labels = [];
    const n = FW_LABELS.length;
    const spacing = 2.1;
    const offset = ((n - 1) * spacing) / 2;

    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const val = step.matrix[i][j];
        const isInf = val >= 1e8;
        const wasUpdated = step.updated.some(([a, b]) => a === i && b === j);
        const h = isInf ? 0.35 : Math.max(0.45, Math.min(2.7, 0.45 + val * 0.22));
        const bodyColor = wasUpdated ? sceneColors.tealDeep : i === j ? sceneColors.pink : isInf ? sceneColors.neutral : sceneColors.primary;
        const accentColor = wasUpdated ? sceneColors.tealLight : i === j ? sceneColors.pinkLight : isInf ? sceneColors.neutralMid : sceneColors.primaryLight;

        const slab = createCompositeSlab({
          width: 1.55,
          height: h,
          depth: 1.55,
          bodyColor,
          accentColor,
          glow: wasUpdated,
          title: `${FW_LABELS[i]}->${FW_LABELS[j]}`,
          subtitle: isInf ? 'INF' : `${val}`,
          labelBg: sceneColors.neutralDeep,
          labelAccent: wasUpdated ? sceneColors.tealLight : sceneColors.primaryLight,
          anisotropy: viewport.maxAnisotropy,
          inspect: {
            zone: 'FLOYD-WARSHALL MATRIX',
            title: `dist[${FW_LABELS[i]}][${FW_LABELS[j]}]`,
            detail: isInf ? 'Currently unreachable (INF)' : `Shortest distance = ${val}${wasUpdated ? ' (Improved on this pivot!)' : ''}`
          }
        });
        slab.position.set(j * spacing - offset, 0.1 + h * 0.5, i * spacing - offset);
        dynamicGroup.add(slab);
        pickables.push(slab);

        if (wasUpdated || i === j) {
          labels.push({
            title: `${FW_LABELS[i]}->${FW_LABELS[j]}`,
            sub: isInf ? 'INF' : `${val}`,
            object: slab,
            offsetY: h * 0.5 + 0.45,
            compact: true,
            tone: wasUpdated ? 'ok' : 'purple',
            inspect: slab.userData.inspect
          });
        }
      }
    }

    return { pickables, labels };
  }

  function rebuildScene() {
    if (!viewport) return;
    clearGroup(dynamicGroup);
    pulseBeads = [];
    const steps = currentSteps();
    const step = steps[stepIdx];
    let res = { pickables: [], labels: [] };

    if (mode === 'dsu') {
      res = rebuildDsuScene(step);
    } else if (mode === 'bellman_ford') {
      const edges = bfVariant === 'cycle' ? BF_EDGES_CYCLE : BF_EDGES_CLEAN;
      res = rebuildGraphScene(BF_NODES, edges, step, false);
    } else if (mode === 'floyd_warshall') {
      res = rebuildFloydScene(step);
    } else {
      res = rebuildGraphScene(FLOW_NODES, FLOW_EDGES, step, true);
    }

    viewport.setContinuous(pulseBeads.length > 0);
    viewport.setInteractables(res.pickables, handlePick);
    viewport.setLabels(res.labels);
    viewport.requestRender();
  }

  function render() {
    const meta = MODE_META[mode];
    const steps = currentSteps();
    stepIdx = Math.max(0, Math.min(steps.length - 1, stepIdx));
    const step = steps[stepIdx];
    const isWarn = Boolean(step.negativeCycle);

    q('[data-role="hud-title"]').textContent = meta.label;
    q('[data-role="hud-step"]').textContent = `Step ${stepIdx + 1} / ${steps.length}`;

    let metric = '';
    if (mode === 'dsu') metric = `Components: ${step.components} · Compressed: ${step.compressed.length}`;
    else if (mode === 'bellman_ford') metric = `Pass ${step.pass} · ${step.negativeCycle ? 'NEGATIVE CYCLE' : 'Relaxing'}`;
    else if (mode === 'floyd_warshall') metric = step.k < 0 ? 'Pivot: Init' : `Pivot k=${FW_LABELS[step.k]} · Improved: ${step.updated.length}`;
    else metric = `Max-Flow: ${step.maxFlow} · Bottleneck: +${step.bottleneck}`;
    q('[data-role="metric"]').textContent = metric;

    const statusEl = q('[data-role="status"]');
    statusEl.className = 'lab-status' + (isWarn ? ' is-warn' : '');
    statusEl.textContent = step.desc;

    const activeLine = mode === 'dsu' ? 2 : mode === 'bellman_ford' ? (step.negativeCycle ? 7 : 4) : mode === 'floyd_warshall' ? 5 : 6;
    q('[data-role="code"]').innerHTML = L.renderCodeListing(meta.code, activeLine, isWarn);
    q('[data-role="lesson-title"]').textContent = meta.lesson.title;
    q('[data-role="lesson-summary"]').textContent = meta.lesson.summary;
    q('[data-role="lesson-list"]').innerHTML = meta.lesson.takeaways.map((t) => `<li>${L.esc(t)}</li>`).join('');

    panel.querySelectorAll('[data-advdsa-mode]').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-advdsa-mode') === mode ? 'true' : 'false');
    });

    const bfBtn = q('[data-action="bf-variant"]');
    bfBtn.hidden = mode !== 'bellman_ford';
    bfBtn.setAttribute('aria-pressed', bfVariant === 'cycle' ? 'true' : 'false');
    bfBtn.textContent = bfVariant === 'cycle' ? 'Negative Cycle: ON' : 'Inject Negative Cycle';

    q('[data-action="prev"]').disabled = stepIdx === 0;
    q('[data-action="next"]').disabled = stepIdx === steps.length - 1;

    rebuildScene();
  }

  function stopPlay() {
    playing = false;
    if (playTimer) {
      window.clearInterval(playTimer);
      playTimer = null;
    }
    const playBtn = q('[data-action="play"]');
    if (playBtn) playBtn.textContent = 'Play';
  }

  function selectScenario(nextMode) {
    if (!MODE_META[nextMode]) return;
    stopPlay();
    mode = nextMode;
    stepIdx = 0;
    if (helpers && helpers.renderConceptCheck) {
      helpers.renderConceptCheck(q('[data-role="check-slot"]'), `advdsa3d-${mode}`, MODE_META[mode].check);
    }
    render();
  }

  panel.querySelectorAll('[data-advdsa-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectScenario(btn.getAttribute('data-advdsa-mode'));
      playTone(480, 0.05);
    });
  });

  q('[data-action="bf-variant"]').addEventListener('click', () => {
    stopPlay();
    bfVariant = bfVariant === 'clean' ? 'cycle' : 'clean';
    stepIdx = 0;
    render();
  });

  q('[data-action="prev"]').addEventListener('click', () => {
    stopPlay();
    if (stepIdx > 0) {
      stepIdx--;
      playTone(390, 0.05);
      render();
    }
  });

  q('[data-action="next"]').addEventListener('click', () => {
    stopPlay();
    const steps = currentSteps();
    if (stepIdx < steps.length - 1) {
      stepIdx++;
      playTone(steps[stepIdx].negativeCycle ? 230 : 540, 0.06);
      render();
    }
  });

  q('[data-action="reset"]').addEventListener('click', () => {
    stopPlay();
    stepIdx = 0;
    render();
  });

  q('[data-action="play"]').addEventListener('click', () => {
    if (playing) {
      stopPlay();
      return;
    }
    const steps = currentSteps();
    if (stepIdx >= steps.length - 1) stepIdx = 0;
    playing = true;
    q('[data-action="play"]').textContent = 'Pause';
    render();
    playTimer = window.setInterval(() => {
      const cur = currentSteps();
      if (stepIdx < cur.length - 1) {
        stepIdx++;
        render();
      } else {
        stopPlay();
      }
    }, 1500);
  });

  panel.querySelectorAll('[data-cam]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!viewport) return;
      const preset = btn.getAttribute('data-cam');
      if (preset === 'overview') viewport.flyTo([0.0, 6.2, 12.6], [0, 1.0, 0]);
      else if (preset === 'top') viewport.flyTo([0.0, 12.8, 2.8], [0, 0.4, 0]);
    });
  });

  const labelsToggle = q('[data-action="labels"]');
  labelsToggle.addEventListener('click', () => {
    const next = labelsToggle.getAttribute('aria-pressed') !== 'true';
    labelsToggle.setAttribute('aria-pressed', next ? 'true' : 'false');
    labelsToggle.textContent = next ? 'Labels: ON' : 'Labels: OFF';
    if (viewport) viewport.setLabelsVisible(next);
  });

  const dockWrap = q('[data-role="dock-wrap"]');
  const dockToggle = q('[data-role="dock-toggle"]');
  const toggleDock = () => {
    dockCollapsed = !dockCollapsed;
    dockWrap.classList.toggle('is-collapsed', dockCollapsed);
    dockToggle.setAttribute('aria-expanded', dockCollapsed ? 'false' : 'true');
    dockToggle.textContent = dockCollapsed ? 'Controls' : 'Hide Controls';
  };
  dockToggle.addEventListener('click', toggleDock);

  function handlePick(info) {
    q('[data-role="inspect"]').innerHTML =
      `<strong>${L.esc(info.zone)} &middot; ${L.esc(info.title)}</strong> - ${L.esc(info.detail)}`;
    playTone(620, 0.04);
  }

  selectScenario(mode);

  return {
    selectScenario,
    setVisible(visible) {
      if (viewport) viewport.setActive(visible);
      if (!visible) stopPlay();
    },
    toggleDock
  };
}
