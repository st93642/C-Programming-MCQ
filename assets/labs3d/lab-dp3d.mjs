/* ==========================================================================
   Lab N: Dynamic Programming & Memoization Visualizer
   Modes: 0/1 Knapsack (2D), Longest Common Subsequence (LCS),
          Coin Change (DP vs Greedy), Fibonacci Recursion vs Memoization
   ========================================================================== */
import * as THREE from 'three';
import {
  sceneColors,
  createLabelMaterial,
  createStudioViewport,
  createCompositeSlab,
  createNodeBeacon,
  createContactShadowDisc,
  createCurvedTube,
  createLabelTexture,
  clearGroup,
  playTone
} from './engine3d.mjs';
import {
  KNAPSACK_ITEMS,
  runKnapsackDpSteps,
  runLcsDpSteps,
  runCoinChangeDpSteps,
  buildFibTreeComparison
} from './dsa-logic.mjs';

const DP_LESSONS = {
  knapsack: {
    title: '0/1 Knapsack Problem (2D Table & Backtracking)',
    code: [
      'vector<vector<int>> dp(n + 1, vector<int>(W + 1, 0));',
      'for (int i = 1; i <= n; ++i) {',
      '  for (int w = 1; w <= W; ++w) {',
      '    dp[i][w] = dp[i - 1][w]; // Skip item i',
      '    if (wt[i] <= w)',
      '      dp[i][w] = max(dp[i][w], val[i] + dp[i - 1][w - wt[i]]);',
      '  }',
      '} // Optimal value = dp[n][W]'
    ],
    summary: 'Each cell dp[i][w] stores the maximum value achievable using the first i items within capacity w. Pillars rise proportionally to value, while beams trace whether each cell inherited Skip (i-1, w) or Take (i-1, w-wt[i]).',
    takeaways: [
      'Time complexity is O(n * W) (pseudo-polynomial in capacity W); space can be reduced from O(n * W) to O(W) by iterating w backward.',
      'Iterating w forward in a 1D array turns 0/1 Knapsack into Unbounded Knapsack (reusing the same item multiple times).',
      'Backtrack from dp[n][W]: whenever dp[i][w] != dp[i - 1][w], item i was chosen.'
    ],
    check: {
      prompt: 'When compressing 0/1 Knapsack from a 2D table dp[i][w] to a 1D array dp[w], in which direction must you iterate w?',
      options: [
        'Forward from 0 to W so each item can be reused immediately',
        'Backward from W down to wt[i] so dp[w - wt[i]] still holds the previous row (i - 1)',
        'Randomly to avoid cache misses',
        '1D space compression is mathematically impossible for 0/1 Knapsack'
      ],
      correct: 1,
      explanation: 'Iterating w from W down to wt[i] guarantees dp[w - wt[i]] has not been overwritten by item i yet, preserving the 0/1 constraint.'
    }
  },
  lcs: {
    title: 'Longest Common Subsequence (LCS)',
    code: [
      'vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));',
      'for (int i = 1; i <= m; ++i) {',
      '  for (int j = 1; j <= n; ++j) {',
      '    if (s1[i - 1] == s2[j - 1])',
      '      dp[i][j] = dp[i - 1][j - 1] + 1; // Diagonal match',
      '    else',
      '      dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]);',
      '  }',
      '} // Reconstruct by following diagonal matches'
    ],
    summary: 'LCS finds the longest subsequence shared by two strings ("ACDBE" and "ABCDE") without requiring contiguity. Matching characters jump diagonally (+1 from top-left); mismatches inherit the maximum of top or left.',
    takeaways: [
      'Time and space complexity are O(m * n), forming the backbone of git diff and DNA sequence alignment.',
      'Unlike Longest Common Substring (which resets to 0 on mismatch), LCS carries forward max(dp[i-1][j], dp[i][j-1]).',
      'Minimum edit operations using only insert/delete equals m + n - 2 * LCS(s1, s2).'
    ],
    check: {
      prompt: 'In Longest Common Subsequence (LCS), what recurrence runs when s1[i - 1] == s2[j - 1]?',
      options: [
        'dp[i][j] = 0',
        'dp[i][j] = dp[i - 1][j - 1] + 1',
        'dp[i][j] = dp[i - 1][j] + dp[i][j - 1]',
        'dp[i][j] = max(i, j)'
      ],
      correct: 1,
      explanation: 'When characters match, extend the optimal subsequence of the shorter prefixes by 1 via the diagonal cell dp[i - 1][j - 1] + 1.'
    }
  },
  coins: {
    title: 'Coin Change (Why DP Beats Greedy)',
    code: [
      'vector<int> dp(amount + 1, INF);',
      'dp[0] = 0;',
      'for (int a = 1; a <= amount; ++a) {',
      '  for (int c : coins) {',
      '    if (a >= c)',
      '      dp[a] = min(dp[a], dp[a - c] + 1);',
      '  }',
      '} // dp[11] = 2 coins (5 + 6), Greedy gave 4 coins (8+1+1+1)!'
    ],
    summary: 'For coins {1, 5, 6, 8} and target 11, a Greedy algorithm grabs 8 first and gets stuck paying 8+1+1+1 (4 coins). Bottom-up DP evaluates every sub-amount dp[a - c] + 1 and discovers 5 + 6 (2 coins).',
    takeaways: [
      'Time complexity is O(amount * coins.size()) and space is O(amount).',
      'Greedy only works on canonical coin systems (like US {1, 5, 10, 25}); arbitrary denominations require DP.',
      'Store a parallel choice[a] array to reconstruct the exact coins used in O(amount) time.'
    ],
    check: {
      prompt: 'With coin denominations {1, 5, 6, 8} and target amount 11, how many coins do Greedy vs Dynamic Programming use?',
      options: [
        'Both use 2 coins',
        'Greedy uses 4 coins (8+1+1+1), while DP finds the optimal 2 coins (5+6)',
        'Greedy uses 2 coins, while DP uses 3 coins',
        'Neither can make amount 11'
      ],
      correct: 1,
      explanation: 'Greedy makes a locally optimal choice (8) that leaves remainder 3 (forcing three 1s); DP checks dp[11-5]+1 and dp[11-6]+1 to find 5+6 = 2 coins.'
    }
  },
  fib: {
    title: 'Overlapping Subproblems: Naive Recursion vs Memoization',
    code: [
      '// Naive O(2^n): recomputes fib(3), fib(2), fib(1) repeatedly',
      'int fib_naive(int n) { return n <= 1 ? n : fib_naive(n-1) + fib_naive(n-2); }',
      '// Top-Down Memoization O(n): cache every subproblem once',
      'int fib_memo(int n, vector<int>& memo) {',
      '  if (n <= 1) return n;',
      '  if (memo[n] != -1) return memo[n]; // O(1) cache hit!',
      '  return memo[n] = fib_memo(n - 1, memo) + fib_memo(n - 2, memo);',
      '}'
    ],
    summary: 'Naive recursion evaluates fib(5) with 15 calls (9 redundant recomputations highlighted in red/amber). Memoization caches each unique k once, collapsing exponential O(2^n) trees into linear O(n) time.',
    takeaways: [
      'Every dynamic programming problem has two hallmarks: Optimal Substructure and Overlapping Subproblems.',
      'Top-down Memoization keeps natural recursion plus a cache table; Bottom-up Tabulation eliminates recursion stack overhead.',
      'With only two prior states needed, bottom-up Fibonacci runs in O(n) time and O(1) extra space.'
    ],
    check: {
      prompt: 'What two properties make a problem a strong candidate for Dynamic Programming?',
      options: [
        'Sorted input and prime array length',
        'Optimal substructure and overlapping subproblems',
        'Pointer arithmetic and virtual inheritance',
        'Negative edge weights and bipartite vertices'
      ],
      correct: 1,
      explanation: 'Optimal substructure lets you build the global answer from optimal sub-answers, and overlapping subproblems make caching/tabulating pay off.'
    }
  }
};

export function initDp3dLab(panel, helpers) {
  const L = window.mcqLabs;
  let mode = 'knapsack';
  const knapData = runKnapsackDpSteps(5, KNAPSACK_ITEMS);
  const lcsData = runLcsDpSteps('ACDBE', 'ABCDE');
  const coinData = runCoinChangeDpSteps([1, 5, 6, 8], 11);
  let fibN = 5;
  let fibMemoOn = true;
  let fibData = buildFibTreeComparison(fibN);

  let stepIdx = 0;
  let playing = false;
  let playTimer = null;
  let dockCollapsed = false;

  panel.innerHTML =
    '<div class="lab-panel-head">' +
      '<div>' +
        '<span class="kicker">Lab N &middot; DSA Dynamic Programming</span>' +
        '<h2>Dynamic Programming &amp; Memoization</h2>' +
      '</div>' +
      '<div class="lab-meta-inline">' +
        '<span id="dp3d-metric">0/1 Knapsack &middot; O(n * W)</span>' +
      '</div>' +
    '</div>' +
    '<p class="lab-guide">' +
      '<strong>How to explore:</strong> Watch recurrence dependencies light up across 2D DP tables (0/1 Knapsack, LCS), compare bottom-up Coin Change against the Greedy trap, and toggle Memoization on the Fibonacci call tree.' +
    '</p>' +
    '<div class="lab-controls">' +
      '<div class="lab-preset-row" role="group" aria-label="Dynamic programming problems">' +
        '<button type="button" class="lab-chip" data-dp-mode="knapsack" aria-pressed="true">0/1 Knapsack</button>' +
        '<button type="button" class="lab-chip" data-dp-mode="lcs" aria-pressed="false">LCS Strings</button>' +
        '<button type="button" class="lab-chip" data-dp-mode="coins" aria-pressed="false">Coin Change</button>' +
        '<button type="button" class="lab-chip" data-dp-mode="fib" aria-pressed="false">Fib Memoization</button>' +
      '</div>' +
      '<div class="lab-preset-row" id="dp3d-extra-actions"></div>' +
    '</div>' +
    '<div class="lab3d-stage" data-testid="dp3d-stage">' +
      '<div class="lab3d-hud-top">' +
        '<span class="lab3d-hud-title" id="dp3d-hud-title">0/1 Knapsack DP Table</span>' +
        '<span class="lab3d-hud-sep" aria-hidden="true">&middot;</span>' +
        '<span class="lab3d-hud-step" id="dp3d-hud-step">Step 1</span>' +
      '</div>' +
      '<div class="lab3d-mount" id="dp3d-canvas-mount"></div>' +
      '<div class="lab3d-dock-wrap" id="dp3d-dock-wrap">' +
        '<button type="button" class="lab3d-dock-toggle" id="dp3d-dock-toggle" aria-expanded="true">Hide Controls</button>' +
        '<div class="lab3d-dock" id="dp3d-dock">' +
          '<div class="lab3d-dock-group" id="dp3d-steppers">' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="dp3d-prev">Prev</button>' +
            '<button type="button" class="btn btn-primary lab3d-btn-sm" id="dp3d-play">Play</button>' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="dp3d-next">Next</button>' +
            '<button type="button" class="btn btn-ghost lab3d-btn-sm" id="dp3d-jump-end">Final</button>' +
            '<button type="button" class="btn btn-ghost lab3d-btn-sm" id="dp3d-reset">Reset</button>' +
          '</div>' +
          '<div class="lab3d-dock-group" role="group" aria-label="Camera presets">' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-dp-cam="iso">Isometric</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-dp-cam="front">Front</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-dp-cam="top">Top-Down</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" id="dp3d-labels-toggle" aria-pressed="true">Labels: ON</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="lab-status" id="dp3d-status" role="status" aria-live="polite"></div>' +
    '<div class="lab3d-inspect-bar" id="dp3d-inspect">Click any DP cell pillar or call-tree node above to inspect its subproblem state and recurrence value.</div>' +
    '<div class="lab-split">' +
      '<div class="lab-subcard">' +
        '<h3 class="lab-subcard-title" id="dp3d-detail-title">Recurrence &amp; C++ Implementation</h3>' +
        '<div id="dp3d-detail-summary" style="margin-bottom:0.65rem"></div>' +
        '<div class="code-listing" id="dp3d-code"></div>' +
      '</div>' +
      '<div class="lab-subcard">' +
        '<h3 class="lab-subcard-title" id="dp3d-lesson-title">Guided Lesson</h3>' +
        '<p class="lab-lesson-summary" id="dp3d-lesson-summary"></p>' +
        '<ul class="lab-lesson-list" id="dp3d-lesson-list"></ul>' +
      '</div>' +
    '</div>' +
    '<div id="dp3d-check-slot"></div>';

  const mountEl = panel.querySelector('#dp3d-canvas-mount');
  const viewport = createStudioViewport(mountEl, {
    ariaLabel: 'Interactive dynamic programming and memoization viewport',
    cameraPos: [0.6, 6.8, 11.4],
    target: [0, 1.0, 0.2],
    minDistance: 4.5,
    maxDistance: 25
  });

  const dynamicGroup = new THREE.Group();
  let pulseBeads = [];

  if (viewport) {
    viewport.scene.add(dynamicGroup);
    viewport.onUpdate((dt, elapsed) => {
      if (!pulseBeads.length) return false;
      for (let i = 0; i < pulseBeads.length; i++) {
        const b = pulseBeads[i];
        const t = (elapsed * 0.6 + b.phase) % 1;
        b.curve.getPoint(t, b.mesh.position);
      }
      return true;
    });
  }

  function addPulse(curve, color, phase) {
    const bead = new THREE.Mesh(
      new THREE.SphereGeometry(0.1, 12, 12),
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
    if (mode === 'knapsack') return knapData.steps;
    if (mode === 'lcs') return lcsData.steps;
    if (mode === 'coins') return coinData.steps;
    return [fibData];
  }

  function render2dGrid(rows, cols, mat, activeR, activeC, deps, highlightCells, maxVal, rowLabels, colLabels, pickables, labels) {
    const stepX = 1.24;
    const stepZ = 1.18;
    const startX = -((cols - 1) * stepX) / 2;
    const startZ = -((rows - 1) * stepZ) / 2;
    const depMap = new Map();
    for (const d of deps) depMap.set(`${d.r},${d.c}`, d.kind);
    const hlSet = new Set((highlightCells || []).map((c) => `${c.r},${c.c}`));

    const posMap = {};
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const val = mat[r][c];
        const key = `${r},${c}`;
        const isActive = r === activeR && c === activeC;
        const depKind = depMap.get(key);
        const isHl = hlSet.has(key);
        const h = 0.36 + (val / Math.max(maxVal, 1)) * 2.15;

        let bodyColor = sceneColors.neutralDeep;
        let accentColor = sceneColors.neutralMid;
        if (isActive) {
          bodyColor = sceneColors.amber;
          accentColor = sceneColors.amberLight;
        } else if (isHl) {
          bodyColor = sceneColors.tealDeep;
          accentColor = sceneColors.tealLight;
        } else if (depKind === 'take' || depKind === 'match') {
          bodyColor = sceneColors.teal;
          accentColor = sceneColors.tealLight;
        } else if (depKind === 'skip') {
          bodyColor = sceneColors.primary;
          accentColor = sceneColors.primaryLight;
        } else if (val > 0) {
          bodyColor = sceneColors.primaryDeep;
          accentColor = sceneColors.primaryLight;
        }

        const x = startX + c * stepX;
        const z = startZ + r * stepZ;
        const slab = createCompositeSlab({
          width: 0.94,
          height: h,
          depth: 0.88,
          bodyColor,
          accentColor,
          glow: isActive || isHl || Boolean(depKind),
          title: String(val),
          subtitle: `${r},${c}`,
          labelBg: sceneColors.neutralDeep,
          labelAccent: '#' + accentColor.toString(16).padStart(6, '0'),
          anisotropy: viewport.maxAnisotropy,
          inspect: { text: `dp[${r}][${c}] (${rowLabels[r]}, ${colLabels[c]}) = ${val}` }
        });
        slab.position.set(x, 0, z);
        dynamicGroup.add(slab);
        pickables.push(slab);
        posMap[key] = new THREE.Vector3(x, h + 0.08, z);

        if (isActive || isHl || depKind) {
          labels.push({
            title: `dp[${r}][${c}]=${val}`,
            sub: isActive ? 'ACTIVE' : isHl ? 'OPTIMAL' : depKind.toUpperCase(),
            tone: isActive ? 'warn' : (isHl || depKind === 'take' || depKind === 'match') ? 'ok' : 'active',
            compact: true,
            object: slab,
            offsetY: h + 0.16,
            inspect: slab.userData.inspect
          });
        }
      }
    }

    // Crisp 3D floor apron plaques for column & row headers (zero floating-label overlap)
    for (let c = 0; c < cols; c++) {
      const tex = createLabelTexture(colLabels[c], '', {
        width: 256,
        height: 112,
        titleSize: 56,
        bg: sceneColors.neutralDeep,
        accent: sceneColors.primaryLight,
        anisotropy: viewport.maxAnisotropy
      });
      const plate = new THREE.Mesh(
        new THREE.PlaneGeometry(0.92, 0.44),
        createLabelMaterial(tex)
      );
      plate.rotation.x = -Math.PI / 2 + 0.12;
      plate.position.set(startX + c * stepX, 0.03, startZ + (rows - 1) * stepZ + 0.86);
      dynamicGroup.add(plate);
    }
    for (let r = 0; r < rows; r++) {
      const tex = createLabelTexture(rowLabels[r], '', {
        width: 384,
        height: 112,
        titleSize: 44,
        bg: sceneColors.neutralDeep,
        accent: sceneColors.cyanLight,
        anisotropy: viewport.maxAnisotropy
      });
      const plate = new THREE.Mesh(
        new THREE.PlaneGeometry(1.52, 0.46),
        createLabelMaterial(tex)
      );
      plate.rotation.x = -Math.PI / 2 + 0.12;
      plate.position.set(startX - 1.38, 0.03, startZ + r * stepZ);
      dynamicGroup.add(plate);
    }

    // Dependency beams into active cell
    const targetPos = posMap[`${activeR},${activeC}`];
    if (targetPos && deps.length) {
      for (let i = 0; i < deps.length; i++) {
        const d = deps[i];
        const srcPos = posMap[`${d.r},${d.c}`];
        if (!srcPos) continue;
        const beamCol = (d.kind === 'take' || d.kind === 'match') ? sceneColors.teal : sceneColors.primary;
        const tube = createCurvedTube(srcPos, targetPos, {
          color: beamCol,
          arcHeight: 0.7,
          radius: 0.055,
          emissiveIntensity: 0.65
        });
        dynamicGroup.add(tube);
        addPulse(tube.userData.curve, beamCol, i * 0.35);
      }
    }
  }

  function rebuild3d() {
    if (!viewport) return;
    clearGroup(dynamicGroup);
    pulseBeads = [];
    const pickables = [];
    const labels = [];

    if (mode === 'knapsack') {
      const st = knapData.steps[stepIdx];
      const rowLabels = ['0:none', ...KNAPSACK_ITEMS.map((it, idx) => `${idx + 1}:${it.name}(w${it.wt})`)];
      const colLabels = Array.from({ length: knapData.capacity + 1 }, (_, w) => `W=${w}`);
      render2dGrid(
        KNAPSACK_ITEMS.length + 1,
        knapData.capacity + 1,
        st.dp,
        st.row,
        st.col,
        st.deps,
        st.backtrackCells || [],
        knapData.optimalValue,
        rowLabels,
        colLabels,
        pickables,
        labels
      );
    } else if (mode === 'lcs') {
      const st = lcsData.steps[stepIdx];
      const rowLabels = ['""', ...lcsData.s1.split('').map((ch, idx) => `i${idx + 1}:'${ch}'`)];
      const colLabels = ['""', ...lcsData.s2.split('').map((ch, idx) => `j${idx + 1}:'${ch}'`)];
      render2dGrid(
        lcsData.s1.length + 1,
        lcsData.s2.length + 1,
        st.dp,
        st.row,
        st.col,
        st.deps,
        st.lcsPath || [],
        lcsData.length,
        rowLabels,
        colLabels,
        pickables,
        labels
      );
    } else if (mode === 'coins') {
      const st = coinData.steps[stepIdx];
      const count = st.dp.length;
      const spacing = 0.88;
      const startX = -((count - 1) * spacing) / 2;
      const posByA = {};

      for (let a = 0; a < count; a++) {
        const val = st.dp[a];
        const isInf = val >= 999;
        const isCur = a === st.amount;
        const isFrom = a === st.fromAmount;
        const isFinal = stepIdx === coinData.steps.length - 1 && a === coinData.amount;
        const h = isInf ? 0.42 : 0.48 + Math.min(val, 6) * 0.44;
        const bodyColor = isFinal ? sceneColors.tealDeep : isCur ? sceneColors.amber : isFrom ? sceneColors.teal : isInf ? sceneColors.neutral : sceneColors.primary;
        const accentColor = isFinal ? sceneColors.tealLight : isCur ? sceneColors.amberLight : isFrom ? sceneColors.tealLight : isInf ? sceneColors.neutralMid : sceneColors.primaryLight;

        const slab = createCompositeSlab({
          width: 0.72,
          height: h,
          depth: 0.85,
          bodyColor,
          accentColor,
          glow: isCur || isFrom || isFinal,
          title: isInf ? 'INF' : String(val),
          subtitle: `$${a}`,
          labelBg: sceneColors.neutralDeep,
          labelAccent: '#' + accentColor.toString(16).padStart(6, '0'),
          anisotropy: viewport.maxAnisotropy,
          inspect: { text: `dp[${a}] = ${isInf ? 'INF' : `${val} coin(s)`}${st.choice[a] > 0 ? ` (last coin added: ${st.choice[a]})` : ''}` }
        });
        slab.position.set(startX + a * spacing, 0, 0);
        dynamicGroup.add(slab);
        pickables.push(slab);
        posByA[a] = new THREE.Vector3(startX + a * spacing, h + 0.1, 0);

        if (isCur || isFrom || isFinal || a === 0) {
          labels.push({
            title: `dp[${a}]=${isInf ? 'INF' : val}`,
            sub: isCur && st.coinUsed > 0 ? `+coin ${st.coinUsed}` : isFinal ? 'OPTIMAL' : isFrom ? 'PREV' : 'BASE',
            tone: isFinal || isFrom ? 'ok' : isCur ? 'warn' : 'default',
            compact: true,
            object: slab,
            offsetY: h + 0.16,
            inspect: slab.userData.inspect
          });
        }
        const shadow = createContactShadowDisc(0.45);
        shadow.position.set(startX + a * spacing, 0.015, 0);
        dynamicGroup.add(shadow);
      }

      if (st.fromAmount >= 0 && posByA[st.fromAmount] && posByA[st.amount]) {
        const tube = createCurvedTube(posByA[st.fromAmount], posByA[st.amount], {
          color: sceneColors.teal,
          arcHeight: 1.0,
          radius: 0.06,
          emissiveIntensity: 0.7
        });
        dynamicGroup.add(tube);
        addPulse(tube.userData.curve, sceneColors.tealLight, 0);
      }
    } else if (mode === 'fib') {
      const byId = {};
      for (const nd of fibData.nodes) byId[nd.id] = nd;

      for (const e of fibData.edges) {
        const p = byId[e.from];
        const c = byId[e.to];
        const isPruned = fibMemoOn && c.isCached;
        const tube = createCurvedTube(
          new THREE.Vector3(p.x, p.y + 0.22, 0),
          new THREE.Vector3(c.x, c.y + 0.22, 0),
          {
            color: isPruned ? sceneColors.teal : c.isCached ? sceneColors.red : sceneColors.primary,
            arcHeight: 0.1,
            radius: 0.038,
            emissiveIntensity: isPruned ? 0.45 : 0.25
          }
        );
        dynamicGroup.add(tube);
      }

      for (const nd of fibData.nodes) {
        const cached = nd.isCached;
        const bodyColor = cached ? (fibMemoOn ? sceneColors.tealDeep : sceneColors.red) : sceneColors.primary;
        const accentColor = cached ? (fibMemoOn ? sceneColors.tealLight : sceneColors.redLight) : sceneColors.primaryLight;
        const beacon = createNodeBeacon({
          radius: 0.36,
          label: `f(${nd.k})`,
          sub: cached ? (fibMemoOn ? 'HIT' : 'DUP') : `=${nd.val}`,
          bodyColor,
          accentColor,
          labelAccent: '#' + accentColor.toString(16).padStart(6, '0'),
          active: !cached || fibMemoOn,
          anisotropy: viewport.maxAnisotropy,
          inspect: {
            text: `fib(${nd.k}) = ${nd.val} - ${cached ? (fibMemoOn ? 'O(1) Memoization Cache Hit (subtree pruned!)' : 'Redundant recomputation in naive O(2^n) recursion!') : 'First computation (stored in memo table)'}`
          }
        });
        beacon.position.set(nd.x, nd.y, 0);
        dynamicGroup.add(beacon);
        pickables.push(beacon);
        if (nd.depth <= 2 || nd.k === 2) {
          labels.push({
            title: `fib(${nd.k})=${nd.val}`,
            sub: cached ? (fibMemoOn ? 'MEMO HIT' : 'RECOMPUTED') : 'COMPUTE',
            tone: cached ? (fibMemoOn ? 'ok' : 'danger') : 'active',
            compact: true,
            object: beacon,
            offsetY: 0.54,
            inspect: beacon.userData.inspect
          });
        }
      }
    }

    viewport.setInteractables(pickables, (info) => {
      panel.querySelector('#dp3d-inspect').innerHTML = `<strong>Inspected Subproblem:</strong> ${L.esc(info.text)}`;
    });
    viewport.setLabels(labels);
    viewport.setContinuous(pulseBeads.length > 0);
    viewport.requestRender();
  }

  function renderExtraActions() {
    const box = panel.querySelector('#dp3d-extra-actions');
    const steppers = panel.querySelector('#dp3d-steppers');
    if (mode === 'fib') {
      steppers.style.display = 'none';
      box.innerHTML =
        `<button type="button" class="btn btn-primary" id="dp3d-memo-toggle">Memoization: ${fibMemoOn ? 'ON (O(n))' : 'OFF (Naive O(2^n))'}</button>` +
        '<button type="button" class="btn btn-secondary" id="dp3d-fib-n">Toggle n=4 / n=5</button>';
      box.querySelector('#dp3d-memo-toggle').addEventListener('click', () => {
        fibMemoOn = !fibMemoOn;
        playTone(fibMemoOn ? 620 : 340, 0.05, 'triangle', 0.03);
        renderExtraActions();
        renderUI();
      });
      box.querySelector('#dp3d-fib-n').addEventListener('click', () => {
        fibN = fibN === 5 ? 4 : 5;
        fibData = buildFibTreeComparison(fibN);
        renderExtraActions();
        renderUI();
      });
    } else {
      steppers.style.display = 'flex';
      box.innerHTML = '';
    }
  }

  function renderUI() {
    const lesson = DP_LESSONS[mode];
    const steps = currentSteps();
    const st = steps[stepIdx];

    panel.querySelectorAll('[data-dp-mode]').forEach((b) => {
      b.setAttribute('aria-pressed', b.getAttribute('data-dp-mode') === mode ? 'true' : 'false');
    });

    const hudTitle = panel.querySelector('#dp3d-hud-title');
    const hudStep = panel.querySelector('#dp3d-hud-step');
    const metricEl = panel.querySelector('#dp3d-metric');
    const statusEl = panel.querySelector('#dp3d-status');
    const detailSummary = panel.querySelector('#dp3d-detail-summary');

    let activeLine = st.line || 0;

    if (mode === 'knapsack') {
      hudTitle.textContent = '0/1 Knapsack DP Table';
      hudStep.textContent = `Step ${stepIdx + 1} / ${steps.length}`;
      metricEl.textContent = `Capacity W=${knapData.capacity} | Optimal = ${knapData.optimalValue}`;
      statusEl.className = 'lab-status' + (st.decision === 'done' ? ' is-ok' : '');
      statusEl.innerHTML = `<strong>Knapsack Step ${stepIdx + 1}:</strong> ${L.esc(st.desc)}`;
      detailSummary.innerHTML =
        '<div class="var-pills">' +
        KNAPSACK_ITEMS.map((it) => {
          const picked = (st.chosen || []).some((c) => c.id === it.id);
          return `<span class="var-pill ${picked ? 'is-changed' : ''}">${it.name}: <strong>w=${it.wt}, v=${it.val}</strong></span>`;
        }).join('') +
        '</div>';
    } else if (mode === 'lcs') {
      hudTitle.textContent = `LCS("${lcsData.s1}", "${lcsData.s2}")`;
      hudStep.textContent = `Step ${stepIdx + 1} / ${steps.length}`;
      metricEl.textContent = `LCS Length = ${lcsData.length} ("${lcsData.lcs}")`;
      statusEl.className = 'lab-status' + (st.match ? ' is-ok' : '');
      statusEl.innerHTML = `<strong>LCS Step ${stepIdx + 1}:</strong> ${L.esc(st.desc)}`;
      detailSummary.innerHTML =
        `<p class="stl-meta-note">String 1: <code>"${lcsData.s1}"</code> &middot; String 2: <code>"${lcsData.s2}"</code> &middot; Current cell: <strong>dp[${st.row}][${st.col}] = ${st.dp[st.row][st.col]}</strong></p>`;
    } else if (mode === 'coins') {
      hudTitle.textContent = `Coin Change {${coinData.coins.join(', ')}} -> ${coinData.amount}`;
      hudStep.textContent = `Step ${stepIdx + 1} / ${steps.length}`;
      metricEl.textContent = `DP: ${coinData.minCoins} coins vs Greedy: ${coinData.greedyCoins.length} coins`;
      statusEl.className = 'lab-status' + (stepIdx === steps.length - 1 ? ' is-ok' : '');
      statusEl.innerHTML = `<strong>Coin Change Step ${stepIdx + 1}:</strong> ${L.esc(st.desc)}`;
      detailSummary.innerHTML =
        `<p class="stl-meta-note">Denominations: <code>{${coinData.coins.join(', ')}}</code> &middot; Greedy: <strong>${coinData.greedyCoins.length} coins</strong> &middot; DP Optimal: <strong>${coinData.minCoins} coins (${coinData.bestCoins.join(' + ')})</strong></p>`;
    } else {
      hudTitle.textContent = `fib(${fibData.n}) = ${fibData.result}`;
      hudStep.textContent = fibMemoOn ? `${fibData.uniqueSubproblems} unique calls (Memoized)` : `${fibData.naiveCalls} total calls (Naive)`;
      metricEl.textContent = fibMemoOn
        ? `Memoized: ${fibData.uniqueSubproblems} unique calls (${fibData.redundantCalls} cached)`
        : `Naive O(2^n): ${fibData.naiveCalls} calls (${fibData.redundantCalls} redundant)`;
      statusEl.className = 'lab-status ' + (fibMemoOn ? 'is-ok' : 'is-warn');
      statusEl.innerHTML = fibMemoOn
        ? `<strong>Memoization ON:</strong> Computes only <strong>${fibData.uniqueSubproblems}</strong> unique states; <strong>${fibData.redundantCalls}</strong> overlapping calls return in O(1) from cache.`
        : `<strong>Naive Recursion (Memo OFF):</strong> Executes <strong>${fibData.naiveCalls}</strong> function calls with <strong>${fibData.redundantCalls}</strong> duplicate recomputations (red nodes).`;
      detailSummary.innerHTML =
        '<div class="var-pills">' +
        `<span class="var-pill">Naive calls: <strong>${fibData.naiveCalls}</strong></span>` +
        `<span class="var-pill is-changed">Unique states: <strong>${fibData.uniqueSubproblems}</strong></span>` +
        `<span class="var-pill">Saved calls: <strong>${fibData.redundantCalls}</strong></span>` +
        '</div>';
      activeLine = fibMemoOn ? 6 : 2;
    }

    panel.querySelector('#dp3d-code').innerHTML = L.renderCodeListing(lesson.code, activeLine);

    panel.querySelector('#dp3d-lesson-title').textContent = lesson.title;
    panel.querySelector('#dp3d-lesson-summary').textContent = lesson.summary;
    panel.querySelector('#dp3d-lesson-list').innerHTML = lesson.takeaways.map((t) => `<li>${L.esc(t)}</li>`).join('');

    if (mode !== 'fib') {
      panel.querySelector('#dp3d-prev').disabled = stepIdx === 0;
      panel.querySelector('#dp3d-next').disabled = stepIdx >= steps.length - 1;
      panel.querySelector('#dp3d-play').textContent = playing ? 'Pause' : 'Play';
    }

    helpers.renderConceptCheck(panel.querySelector('#dp3d-check-slot'), `dp3d-${mode}`, lesson.check);
    rebuild3d();
  }

  function stopPlay() {
    playing = false;
    if (playTimer) {
      window.clearInterval(playTimer);
      playTimer = null;
    }
    const btn = panel.querySelector('#dp3d-play');
    if (btn) btn.textContent = 'Play';
  }

  panel.addEventListener('click', (ev) => {
    const mBtn = ev.target.closest('[data-dp-mode]');
    if (mBtn) {
      stopPlay();
      mode = mBtn.getAttribute('data-dp-mode');
      stepIdx = 0;
      playTone(460, 0.05, 'triangle', 0.03);
      renderExtraActions();
      renderUI();
      return;
    }
    const camBtn = ev.target.closest('[data-dp-cam]');
    if (camBtn && viewport) {
      const c = camBtn.getAttribute('data-dp-cam');
      if (c === 'iso') viewport.flyTo([0.6, 6.8, 11.4], [0, 1.0, 0.2]);
      else if (c === 'front') viewport.flyTo([0, 3.0, 12.2], [0, 1.2, 0]);
      else if (c === 'top') viewport.flyTo([0, 12.4, 2.2], [0, 0.5, 0.2]);
    }
  });

  panel.querySelector('#dp3d-prev').addEventListener('click', () => {
    stopPlay();
    if (stepIdx > 0) stepIdx -= 1;
    renderUI();
  });

  panel.querySelector('#dp3d-next').addEventListener('click', () => {
    stopPlay();
    if (stepIdx < currentSteps().length - 1) stepIdx += 1;
    playTone(500, 0.04, 'sine', 0.025);
    renderUI();
  });

  panel.querySelector('#dp3d-jump-end').addEventListener('click', () => {
    stopPlay();
    stepIdx = currentSteps().length - 1;
    playTone(620, 0.05, 'triangle', 0.03);
    renderUI();
  });

  panel.querySelector('#dp3d-play').addEventListener('click', () => {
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
    }, 520);
  });

  panel.querySelector('#dp3d-reset').addEventListener('click', () => {
    stopPlay();
    stepIdx = 0;
    renderUI();
  });

  panel.querySelector('#dp3d-labels-toggle').addEventListener('click', (ev) => {
    if (!viewport) return;
    const next = !viewport.areLabelsVisible();
    viewport.setLabelsVisible(next);
    ev.target.setAttribute('aria-pressed', next ? 'true' : 'false');
    ev.target.textContent = next ? 'Labels: ON' : 'Labels: OFF';
  });

  const toggleDock = () => {
    dockCollapsed = !dockCollapsed;
    panel.querySelector('#dp3d-dock-wrap').classList.toggle('is-collapsed', dockCollapsed);
    const btn = panel.querySelector('#dp3d-dock-toggle');
    btn.setAttribute('aria-expanded', dockCollapsed ? 'false' : 'true');
    btn.textContent = dockCollapsed ? 'Show Controls' : 'Hide Controls';
  };
  panel.querySelector('#dp3d-dock-toggle').addEventListener('click', toggleDock);

  renderExtraActions();
  renderUI();

  return {
    setVisible(vis) {
      if (!vis) stopPlay();
      if (viewport) viewport.setActive(vis);
    },
    toggleDock,
    selectScenario(id) {
      if (DP_LESSONS[id]) {
        stopPlay();
        mode = id;
        stepIdx = 0;
        renderExtraActions();
        renderUI();
      }
    }
  };
}
