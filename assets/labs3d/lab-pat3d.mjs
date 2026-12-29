/* ==========================================================================
   Lab O: Trees & Algorithmic Patterns
   Modes: Prefix Trie (Autocomplete), Segment Tree (Range Sum & Point Update),
          Sliding Window (O(n) Two Pointers), Binary Search (O(log n))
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
  createTrieRoot,
  trieInsert,
  trieSearchPrefix,
  layoutTrieNodes,
  buildSegmentTree,
  querySegmentTree,
  updateSegmentTree,
  runSlidingWindowSteps,
  runBinarySearchSteps
} from './dsa-logic.mjs';

const PAT_LESSONS = {
  trie: {
    title: 'Prefix Trie (O(L) Autocomplete & Dictionary Lookup)',
    code: [
      'struct TrieNode { TrieNode* next[26]{}; bool isEnd = false; };',
      'void insert(TrieNode* root, const string& w) {',
      '  auto* cur = root;',
      '  for (char c : w) {',
      '    if (!cur->next[c - \'a\']) cur->next[c - \'a\'] = new TrieNode();',
      '    cur = cur->next[c - \'a\'];',
      '  }',
      '  cur->isEnd = true;',
      '}'
    ],
    summary: 'A Trie shares common string prefixes along a single root-to-node path. Lookup and insertion depend only on word length L (O(L)), independent of how many millions of words live in the dictionary.',
    takeaways: [
      'Unlike hash maps, Tries support prefix queries (startsWith) and lexicographical autocomplete natively in O(L).',
      'Terminal nodes carry an isEnd flag so "car" and "card" can coexist cleanly along the same path.',
      'Tradeoff: fixed 26-pointer arrays per node consume more memory than hash tables unless compressed (Radix Tree).'
    ],
    check: {
      prompt: 'What is the time complexity of searching for a prefix of length L in a Prefix Trie containing N words?',
      options: [
        'O(N * L)',
        'O(L), independent of the total number of stored words N',
        'O(N log N)',
        'O(2^L)'
      ],
      correct: 1,
      explanation: 'At each character you follow one child pointer directly, visiting at most L nodes regardless of N.'
    }
  },
  segtree: {
    title: 'Segment Tree (O(log n) Range Query & Point Update)',
    code: [
      'int query(int idx, int l, int r, int ql, int qr) {',
      '  if (ql > r || qr < l) return 0; // Disjoint',
      '  if (ql <= l && r <= qr) return tree[idx]; // Covered',
      '  int mid = (l + r) / 2;',
      '  return query(2*idx, l, mid, ql, qr)',
      '       + query(2*idx + 1, mid + 1, r, ql, qr);',
      '} // Visits at most 4 * log2(n) nodes!'
    ],
    summary: 'A Segment Tree caches aggregate sums for hierarchical sub-intervals [l..r]. Answering any range sum [L, R] combines O(log n) completely covered nodes, and updating a single array element only refreshes its O(log n) ancestors.',
    takeaways: [
      'Build takes O(n) time and 4*n flat array slots; both range queries and point updates run in O(log n).',
      'Prefix sums give O(1) queries but O(n) updates; Segment Trees win whenever queries and mutations interleave.',
      'Works for any associative operation: sum, min, max, GCD, or bitwise XOR.'
    ],
    check: {
      prompt: 'Why choose a Segment Tree over a simple Prefix Sum array when answering range queries?',
      options: [
        'Prefix sums cannot compute sums of positive integers',
        'Segment Trees support both point updates and range queries in O(log n), whereas Prefix Sums need O(n) per update',
        'Segment Trees use zero memory',
        'Prefix sums require sorting the input array'
      ],
      correct: 1,
      explanation: 'Updating arr[i] invalidates all suffix entries in a prefix sum array (O(n)), while a Segment Tree updates only the O(log n) leaf-to-root path.'
    }
  },
  window: {
    title: 'Sliding Window / Two Pointers (O(n) Monotonic Scan)',
    code: [
      'int left = 0, sum = 0, best = INT_MAX;',
      'for (int right = 0; right < n; ++right) {',
      '  sum += nums[right]; // Expand window',
      '  while (sum >= target) {',
      '    best = min(best, right - left + 1);',
      '    sum -= nums[left++]; // Shrink window',
      '  }',
      '} // Each pointer moves at most n times -> O(n)!'
    ],
    summary: 'Instead of checking all O(n^2) subarrays, expand the right pointer R until the window satisfies sum >= target, then shrink the left pointer L to find the tightest valid span. Both L and R only move forward.',
    takeaways: [
      'Even though there is a while loop inside a for loop, L increments at most n times total, guaranteeing O(n) amortized runtime.',
      'Requires a monotonic invariant (here all positive numbers guarantee expanding increases sum and shrinking decreases sum).',
      'If negative numbers are present, monotonicity breaks and you need prefix sums + monotonic deque or hash map.'
    ],
    check: {
      prompt: 'Why is the Sliding Window pattern O(n) time despite having a while loop nested inside a for loop?',
      options: [
        'Because the while loop can only execute once per program',
        'Because both left and right pointers move strictly forward across the array at most n times each (<= 2n total steps)',
        'Because the compiler deletes the inner loop',
        'Because it uses binary search on every index'
      ],
      correct: 1,
      explanation: 'Each element enters the window once (when R advances) and leaves at most once (when L advances), bounding total work to O(n).'
    }
  },
  bsearch: {
    title: 'Binary Search (O(log n) Halving & Overflow-Safe Mid)',
    code: [
      'int lo = 0, hi = (int)arr.size() - 1;',
      'while (lo <= hi) {',
      '  int mid = lo + (hi - lo) / 2; // Prevents int overflow!',
      '  if (arr[mid] == target) return mid;',
      '  if (arr[mid] < target) lo = mid + 1;',
      '  else hi = mid - 1;',
      '}',
      'return -1; // Not found'
    ],
    summary: 'Binary Search compares target against the midpoint of a sorted range and discards half of the remaining candidates every iteration. Searching 1,000,000 sorted elements takes at most 20 comparisons.',
    takeaways: [
      'Always compute mid = lo + (hi - lo) / 2 in C++ so (lo + hi) never overflows a 32-bit signed int.',
      'C++ STL provides std::binary_search, std::lower_bound (first >= target), and std::upper_bound (first > target).',
      'Binary search generalizes beyond arrays to any monotonic predicate ("Binary Search on the Answer").'
    ],
    check: {
      prompt: 'Why is int mid = lo + (hi - lo) / 2 preferred over (lo + hi) / 2 in C++?',
      options: [
        'It executes in O(1) while (lo + hi) / 2 is O(log n)',
        'It avoids signed 32-bit integer overflow when lo and hi are both large',
        'It works on unsorted arrays',
        'It returns a floating-point index'
      ],
      correct: 1,
      explanation: 'When lo + hi exceeds INT_MAX (2,147,483,647), signed integer overflow causes Undefined Behavior; lo + (hi - lo) / 2 stays safely within bounds.'
    }
  }
};

export function initPat3dLab(panel, helpers) {
  const L = window.mcqLabs;
  let mode = 'trie';

  // Trie state
  let trieRoot = createTrieRoot();
  const INITIAL_WORDS = ['cat', 'car', 'card', 'care', 'dog', 'dot'];
  for (const w of INITIAL_WORDS) trieInsert(trieRoot, w);
  let trieHighlight = [];
  let trieNote = `Loaded ${INITIAL_WORDS.length} words: [${INITIAL_WORDS.join(', ')}]. Insert a word or search a prefix!`;

  // Segment tree state
  let segState = buildSegmentTree([3, 1, 4, 2, 6, 5, 1, 7]);
  let segHighlight = { ql: 1, qr: 5, sum: 18, visited: [], contributing: [] };
  segHighlight = querySegmentTree(segState, 1, 5);
  let segUpdated = [];
  let segNote = `Range Sum [1..5] = ${segHighlight.sum} using ${segHighlight.contributing.length} O(log n) segment node(s).`;

  // Sliding window state
  const winData = runSlidingWindowSteps([2, 3, 1, 2, 4, 3, 1, 5], 7);
  let winIdx = 0;

  // Binary search state
  let bsTarget = 41;
  let bsData = runBinarySearchSteps([4, 9, 14, 19, 23, 28, 34, 41, 47, 55, 62, 71], bsTarget);
  let bsIdx = 0;

  let playing = false;
  let playTimer = null;
  let dockCollapsed = false;

  panel.innerHTML =
    '<div class="lab-panel-head">' +
      '<div>' +
        '<span class="kicker">Lab O &middot; DSA Trees &amp; Algorithmic Patterns</span>' +
        '<h2>Prefix Trie, Segment Tree, Sliding Window &amp; Binary Search</h2>' +
      '</div>' +
      '<div class="lab-meta-inline">' +
        '<span id="pat3d-metric">Prefix Trie &middot; O(L)</span>' +
      '</div>' +
    '</div>' +
    '<p class="lab-guide">' +
      '<strong>How to explore:</strong> Insert words and query prefixes in a live Trie, run O(log n) range sums and point updates on a Segment Tree, slide L/R pointers across a subarray window, or halve a sorted array with Binary Search.' +
    '</p>' +
    '<div class="lab-controls">' +
      '<div class="lab-preset-row" role="group" aria-label="DSA tree and pattern modes">' +
        '<button type="button" class="lab-chip" data-pat-mode="trie" aria-pressed="true">Prefix Trie</button>' +
        '<button type="button" class="lab-chip" data-pat-mode="segtree" aria-pressed="false">Segment Tree</button>' +
        '<button type="button" class="lab-chip" data-pat-mode="window" aria-pressed="false">Sliding Window</button>' +
        '<button type="button" class="lab-chip" data-pat-mode="bsearch" aria-pressed="false">Binary Search</button>' +
      '</div>' +
      '<div class="lab-preset-row" id="pat3d-mode-actions"></div>' +
    '</div>' +
    '<div class="lab3d-stage" data-testid="pat3d-stage">' +
      '<div class="lab3d-hud-top">' +
        '<span class="lab3d-hud-title" id="pat3d-hud-title">Prefix Trie</span>' +
        '<span class="lab3d-hud-sep" aria-hidden="true">&middot;</span>' +
        '<span class="lab3d-hud-step" id="pat3d-hud-step">O(L) lookup</span>' +
      '</div>' +
      '<div class="lab3d-mount" id="pat3d-canvas-mount"></div>' +
      '<div class="lab3d-dock-wrap" id="pat3d-dock-wrap">' +
        '<button type="button" class="lab3d-dock-toggle" id="pat3d-dock-toggle" aria-expanded="true">Hide Controls</button>' +
        '<div class="lab3d-dock" id="pat3d-dock">' +
          '<div class="lab3d-dock-group" id="pat3d-steppers">' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="pat3d-prev">Prev</button>' +
            '<button type="button" class="btn btn-primary lab3d-btn-sm" id="pat3d-play">Play</button>' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="pat3d-next">Next</button>' +
            '<button type="button" class="btn btn-ghost lab3d-btn-sm" id="pat3d-reset">Reset</button>' +
          '</div>' +
          '<div class="lab3d-dock-group" role="group" aria-label="Camera presets">' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-pat-cam="iso">Isometric</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-pat-cam="front">Front</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-pat-cam="top">Top-Down</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" id="pat3d-labels-toggle" aria-pressed="true">Labels: ON</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="lab-status" id="pat3d-status" role="status" aria-live="polite"></div>' +
    '<div class="lab3d-inspect-bar" id="pat3d-inspect">Click any node or array element above to inspect its prefix, range interval, or pointer state.</div>' +
    '<div class="lab-split">' +
      '<div class="lab-subcard">' +
        '<h3 class="lab-subcard-title" id="pat3d-detail-title">Live State &amp; C++ Reference</h3>' +
        '<div id="pat3d-detail-body" style="margin-bottom:0.65rem"></div>' +
        '<div class="code-listing" id="pat3d-code"></div>' +
      '</div>' +
      '<div class="lab-subcard">' +
        '<h3 class="lab-subcard-title" id="pat3d-lesson-title">Guided Lesson</h3>' +
        '<p class="lab-lesson-summary" id="pat3d-lesson-summary"></p>' +
        '<ul class="lab-lesson-list" id="pat3d-lesson-list"></ul>' +
      '</div>' +
    '</div>' +
    '<div id="pat3d-check-slot"></div>';

  const mountEl = panel.querySelector('#pat3d-canvas-mount');
  const viewport = createStudioViewport(mountEl, {
    ariaLabel: 'Interactive prefix trie, segment tree, sliding window, and binary search viewport',
    cameraPos: [0, 5.2, 11.4],
    target: [0, 1.9, 0],
    minDistance: 4.5,
    maxDistance: 24
  });

  const dynamicGroup = new THREE.Group();
  if (viewport) viewport.scene.add(dynamicGroup);

  function rebuild3d() {
    if (!viewport) return;
    clearGroup(dynamicGroup);
    const pickables = [];
    const labels = [];

    if (mode === 'trie') {
      const { nodes, edges } = layoutTrieNodes(trieRoot);
      const posMap = {};
      for (const n of nodes) posMap[n.id] = n;
      const hlSet = new Set(trieHighlight);

      for (const e of edges) {
        const p = posMap[e.from];
        const c = posMap[e.to];
        const active = hlSet.has(e.from) && hlSet.has(e.to);
        const tube = createCurvedTube(
          new THREE.Vector3(p.x, p.y + 0.2, 0),
          new THREE.Vector3(c.x, c.y + 0.2, 0),
          { color: active ? sceneColors.teal : sceneColors.neutralMid, arcHeight: 0.1, radius: active ? 0.055 : 0.036, emissiveIntensity: active ? 0.6 : 0.1 }
        );
        dynamicGroup.add(tube);
      }

      for (const n of nodes) {
        const active = hlSet.has(n.id);
        const isRoot = n.id === '*';
        const bodyColor = active ? sceneColors.tealDeep : n.isEnd ? sceneColors.pink : isRoot ? sceneColors.neutral : sceneColors.primary;
        const accentColor = active ? sceneColors.tealLight : n.isEnd ? sceneColors.pinkLight : sceneColors.primaryLight;
        const beacon = createNodeBeacon({
          radius: 0.36,
          label: isRoot ? 'ROOT' : n.ch.toUpperCase(),
          sub: n.isEnd ? 'END' : '',
          bodyColor,
          accentColor,
          labelAccent: '#' + accentColor.toString(16).padStart(6, '0'),
          active: active || n.isEnd,
          anisotropy: viewport.maxAnisotropy,
          inspect: { text: isRoot ? 'Trie Root (*)' : `Prefix "${n.prefix}" (${n.isEnd ? 'complete word (isEnd=true)' : 'intermediate prefix node'})` }
        });
        beacon.position.set(n.x, n.y, 0);
        dynamicGroup.add(beacon);
        pickables.push(beacon);
        if (active || n.isEnd || isRoot) {
          labels.push({
            title: isRoot ? 'root' : n.prefix,
            sub: n.isEnd ? 'WORD' : undefined,
            tone: active ? 'ok' : n.isEnd ? 'purple' : 'default',
            compact: true,
            object: beacon,
            offsetY: 0.56,
            inspect: beacon.userData.inspect
          });
        }
      }
    } else if (mode === 'segtree') {
      const { tree } = segState;
      const contribSet = new Set(segHighlight.contributing || []);
      const visitedSet = new Set(segHighlight.visited || []);
      const updSet = new Set(segUpdated);

      for (let i = 1; i < tree.length; i++) {
        const node = tree[i];
        if (!node) continue;
        for (const childIdx of [i * 2, i * 2 + 1]) {
          const ch = tree[childIdx];
          if (!ch) continue;
          const isUpd = updSet.has(i) && updSet.has(childIdx);
          const isVis = visitedSet.has(i) && visitedSet.has(childIdx);
          const tube = createCurvedTube(
            new THREE.Vector3(node.x, node.y + 0.2, 0),
            new THREE.Vector3(ch.x, ch.y + 0.2, 0),
            {
              color: isUpd ? sceneColors.amber : isVis ? sceneColors.teal : sceneColors.neutralMid,
              arcHeight: 0.1,
              radius: isUpd || isVis ? 0.05 : 0.034,
              emissiveIntensity: isUpd || isVis ? 0.55 : 0.1
            }
          );
          dynamicGroup.add(tube);
        }
      }

      for (let i = 1; i < tree.length; i++) {
        const node = tree[i];
        if (!node) continue;
        const isContrib = contribSet.has(i);
        const isUpd = updSet.has(i);
        const isVis = visitedSet.has(i);
        const bodyColor = isUpd ? sceneColors.amber : isContrib ? sceneColors.tealDeep : isVis ? sceneColors.primary : sceneColors.neutral;
        const accentColor = isUpd ? sceneColors.amberLight : isContrib ? sceneColors.tealLight : isVis ? sceneColors.primaryLight : sceneColors.neutralLight;

        const beacon = createNodeBeacon({
          radius: node.l === node.r ? 0.36 : 0.42,
          label: String(node.sum),
          sub: `[${node.l}..${node.r}]`,
          bodyColor,
          accentColor,
          labelAccent: '#' + accentColor.toString(16).padStart(6, '0'),
          active: isContrib || isUpd,
          anisotropy: viewport.maxAnisotropy,
          inspect: { text: `tree[${i}] covers range [${node.l}..${node.r}] with sum = ${node.sum}` }
        });
        beacon.position.set(node.x, node.y, 0);
        dynamicGroup.add(beacon);
        pickables.push(beacon);
        if (isContrib || isUpd || node.depth <= 1) {
          labels.push({
            title: `${node.sum}`,
            sub: `[${node.l}..${node.r}]`,
            tone: isUpd ? 'warn' : isContrib ? 'ok' : isVis ? 'active' : 'default',
            compact: true,
            object: beacon,
            offsetY: 0.58,
            inspect: beacon.userData.inspect
          });
        }
        if (node.l === node.r) {
          const tex = createLabelTexture(`${node.sum}`, `[${node.l}]`, {
            width: 192,
            height: 128,
            titleSize: 54,
            subSize: 34,
            bg: isUpd ? sceneColors.amberDeep : isContrib ? sceneColors.tealDeep : sceneColors.neutralDeep,
            accent: isUpd ? sceneColors.amberLight : isContrib ? sceneColors.tealLight : sceneColors.primaryLight,
            anisotropy: viewport.maxAnisotropy
          });
          const plaque = new THREE.Mesh(
            new THREE.PlaneGeometry(0.95, 0.56),
            createLabelMaterial(tex)
          );
          plaque.rotation.x = -Math.PI / 2;
          plaque.position.set(node.x, 0.03, 0.82);
          dynamicGroup.add(plaque);
        }
      }
    } else if (mode === 'window') {
      const st = winData.steps[winIdx];
      const arr = winData.arr;
      const spacing = 1.08;
      const startX = -((arr.length - 1) * spacing) / 2;

      for (let i = 0; i < arr.length; i++) {
        const inWin = st.right >= st.left && i >= st.left && i <= st.right;
        const inBest = st.bestRange && i >= st.bestRange[0] && i <= st.bestRange[1];
        const isL = i === st.left;
        const isR = i === st.right;
        const h = 0.65 + arr[i] * 0.36;
        const bodyColor = st.action === 'done' && inBest
          ? sceneColors.tealDeep
          : inWin
            ? (st.action === 'valid' ? sceneColors.teal : sceneColors.primary)
            : sceneColors.neutral;
        const accentColor = st.action === 'done' && inBest
          ? sceneColors.tealLight
          : isL || isR
            ? sceneColors.amberLight
            : inWin ? sceneColors.primaryLight : sceneColors.neutralMid;

        const slab = createCompositeSlab({
          width: 0.84,
          height: h,
          depth: 0.9,
          bodyColor,
          accentColor,
          glow: inWin || isL || isR,
          title: String(arr[i]),
          subtitle: `[${i}]`,
          labelBg: sceneColors.neutralDeep,
          labelAccent: '#' + accentColor.toString(16).padStart(6, '0'),
          anisotropy: viewport.maxAnisotropy,
          inspect: { text: `nums[${i}] = ${arr[i]} (${inWin ? 'inside active window' : 'outside window'})` }
        });
        slab.position.set(startX + i * spacing, 0, 0);
        dynamicGroup.add(slab);
        pickables.push(slab);

        const tagParts = [];
        if (isL) tagParts.push('L');
        if (isR) tagParts.push('R');
        if (tagParts.length || (st.action === 'done' && inBest)) {
          labels.push({
            title: tagParts.length ? `${tagParts.join('/')} = [${i}]` : `[${i}]=${arr[i]}`,
            sub: tagParts.length ? `val=${arr[i]}` : 'BEST',
            tone: st.action === 'done' || st.action === 'valid' ? 'ok' : 'warn',
            compact: true,
            object: slab,
            offsetY: h + 0.16,
            inspect: slab.userData.inspect
          });
        }
        const shadow = createContactShadowDisc(0.5);
        shadow.position.set(startX + i * spacing, 0.015, 0);
        dynamicGroup.add(shadow);
      }
    } else if (mode === 'bsearch') {
      const st = bsData.steps[bsIdx];
      const arr = bsData.arr;
      const spacing = 0.82;
      const startX = -((arr.length - 1) * spacing) / 2;

      for (let i = 0; i < arr.length; i++) {
        const activeRange = i >= st.lo && i <= st.hi;
        const isMid = i === st.mid;
        const isFound = i === st.foundIndex;
        const isLo = i === st.lo;
        const isHi = i === st.hi;
        const h = 0.52 + (arr[i] / 75) * 2.4;

        const bodyColor = isFound ? sceneColors.tealDeep : isMid ? sceneColors.amber : activeRange ? sceneColors.primary : sceneColors.neutralDeep;
        const accentColor = isFound ? sceneColors.tealLight : isMid ? sceneColors.amberLight : activeRange ? sceneColors.primaryLight : sceneColors.neutralMid;

        const slab = createCompositeSlab({
          width: 0.68,
          height: h,
          depth: 0.78,
          bodyColor,
          accentColor,
          glow: isFound || isMid,
          title: String(arr[i]),
          subtitle: `[${i}]`,
          labelBg: sceneColors.neutralDeep,
          labelAccent: '#' + accentColor.toString(16).padStart(6, '0'),
          anisotropy: viewport.maxAnisotropy,
          inspect: { text: `arr[${i}] = ${arr[i]} (${isFound ? 'MATCH!' : activeRange ? 'inside active [lo..hi]' : 'eliminated half'})` }
        });
        slab.position.set(startX + i * spacing, 0, 0);
        dynamicGroup.add(slab);
        pickables.push(slab);

        const ptrs = [];
        if (isLo) ptrs.push('lo');
        if (isMid) ptrs.push('mid');
        if (isHi) ptrs.push('hi');
        if (ptrs.length || isFound) {
          labels.push({
            title: isFound ? `FOUND [${i}]` : ptrs.join('/'),
            sub: `arr[${i}]=${arr[i]}`,
            tone: isFound ? 'ok' : isMid ? 'warn' : 'active',
            compact: true,
            object: slab,
            offsetY: h + 0.16,
            inspect: slab.userData.inspect
          });
        }
        const shadow = createContactShadowDisc(0.42);
        shadow.position.set(startX + i * spacing, 0.015, 0);
        dynamicGroup.add(shadow);
      }
    }

    viewport.setInteractables(pickables, (info) => {
      panel.querySelector('#pat3d-inspect').innerHTML = `<strong>Selected Element:</strong> ${L.esc(info.text)}`;
    });
    viewport.setLabels(labels);
    viewport.requestRender();
  }

  function renderModeActions() {
    const box = panel.querySelector('#pat3d-mode-actions');
    const steppers = panel.querySelector('#pat3d-steppers');

    if (mode === 'trie') {
      steppers.style.display = 'none';
      box.innerHTML =
        '<input type="text" id="pat3d-trie-word" value="code" maxlength="8" aria-label="Word or prefix for Trie" style="width:7.2rem" />' +
        '<button type="button" class="btn btn-primary" id="pat3d-trie-insert">Insert Word</button>' +
        '<button type="button" class="btn btn-secondary" id="pat3d-trie-search">Search Prefix</button>' +
        '<button type="button" class="btn btn-ghost" id="pat3d-trie-reset">Reset Trie</button>';

      box.querySelector('#pat3d-trie-insert').addEventListener('click', () => {
        const raw = box.querySelector('#pat3d-trie-word').value;
        const res = trieInsert(trieRoot, raw);
        if (!res.word) {
          trieNote = 'Enter letters a-z to insert into the Trie.';
        } else {
          trieHighlight = res.path;
          trieNote = `Inserted "${res.word}" (${res.createdNodes} new node(s) created, marked isEnd=true).`;
          playTone(540, 0.05, 'triangle', 0.03);
        }
        renderUI();
      });

      box.querySelector('#pat3d-trie-search').addEventListener('click', () => {
        const raw = box.querySelector('#pat3d-trie-word').value;
        const res = trieSearchPrefix(trieRoot, raw);
        trieHighlight = res.path;
        trieNote = res.prefixFound
          ? `Prefix "${res.query}" found! Exact word: ${res.exactWord ? 'YES' : 'NO'} | Completions: [${res.completions.join(', ')}].`
          : `Prefix "${res.query}" not found in Trie.`;
        playTone(res.prefixFound ? 600 : 300, 0.05, 'sine', 0.03);
        renderUI();
      });

      box.querySelector('#pat3d-trie-reset').addEventListener('click', () => {
        trieRoot = createTrieRoot();
        for (const w of INITIAL_WORDS) trieInsert(trieRoot, w);
        trieHighlight = [];
        trieNote = `Reset Trie to [${INITIAL_WORDS.join(', ')}].`;
        renderUI();
      });
    } else if (mode === 'segtree') {
      steppers.style.display = 'none';
      box.innerHTML =
        '<button type="button" class="btn btn-primary" id="pat3d-seg-q1">Query [1..5]</button>' +
        '<button type="button" class="btn btn-secondary" id="pat3d-seg-q2">Query [2..7]</button>' +
        '<button type="button" class="btn btn-secondary" id="pat3d-seg-upd">Update arr[3] += 5</button>';

      box.querySelector('#pat3d-seg-q1').addEventListener('click', () => {
        segUpdated = [];
        segHighlight = querySegmentTree(segState, 1, 5);
        segNote = `Range Sum [1..5] = ${segHighlight.sum} (combined ${segHighlight.contributing.length} teal interval nodes in O(log n)).`;
        playTone(560, 0.05, 'sine', 0.03);
        renderUI();
      });

      box.querySelector('#pat3d-seg-q2').addEventListener('click', () => {
        segUpdated = [];
        segHighlight = querySegmentTree(segState, 2, 7);
        segNote = `Range Sum [2..7] = ${segHighlight.sum} (combined ${segHighlight.contributing.length} teal interval nodes in O(log n)).`;
        playTone(580, 0.05, 'sine', 0.03);
        renderUI();
      });

      box.querySelector('#pat3d-seg-upd').addEventListener('click', () => {
        const nextVal = segState.arr[3] + 5;
        const res = updateSegmentTree(segState, 3, nextVal);
        segState = res.state;
        segUpdated = res.updatedNodes;
        segHighlight = { ql: -1, qr: -1, sum: 0, visited: [], contributing: [] };
        segNote = `Point Update arr[3] = ${nextVal}: refreshed only ${res.updatedNodes.length} ancestor nodes along leaf-to-root path in O(log n)!`;
        playTone(640, 0.05, 'triangle', 0.03);
        renderUI();
      });
    } else if (mode === 'window') {
      steppers.style.display = 'flex';
      box.innerHTML = '<span class="card-meta">Target sum &gt;= 7 &middot; Use Prev / Play / Next in the dock to slide L and R.</span>';
    } else if (mode === 'bsearch') {
      steppers.style.display = 'flex';
      box.innerHTML =
        `<button type="button" class="btn btn-secondary" id="pat3d-bs-target">Target: ${bsTarget} (${bsTarget === 41 ? 'Found' : bsTarget === 14 ? 'Left half' : 'Not found'})</button>`;
      box.querySelector('#pat3d-bs-target').addEventListener('click', () => {
        stopPlay();
        bsTarget = bsTarget === 41 ? 14 : bsTarget === 14 ? 50 : 41;
        bsData = runBinarySearchSteps(bsData.arr, bsTarget);
        bsIdx = 0;
        renderModeActions();
        renderUI();
      });
    }
  }

  function renderUI() {
    const lesson = PAT_LESSONS[mode];
    panel.querySelectorAll('[data-pat-mode]').forEach((b) => {
      b.setAttribute('aria-pressed', b.getAttribute('data-pat-mode') === mode ? 'true' : 'false');
    });

    const hudTitle = panel.querySelector('#pat3d-hud-title');
    const hudStep = panel.querySelector('#pat3d-hud-step');
    const metricEl = panel.querySelector('#pat3d-metric');
    const statusEl = panel.querySelector('#pat3d-status');
    const detailBody = panel.querySelector('#pat3d-detail-body');
    let activeLine = 0;

    if (mode === 'trie') {
      const { nodes } = layoutTrieNodes(trieRoot);
      const wordCount = nodes.filter((n) => n.isEnd).length;
      hudTitle.textContent = 'Prefix Trie';
      hudStep.textContent = `${nodes.length} nodes | ${wordCount} words`;
      metricEl.textContent = `${nodes.length} Trie nodes | O(L) lookup`;
      statusEl.className = 'lab-status is-ok';
      statusEl.innerHTML = `<strong>Trie State:</strong> ${L.esc(trieNote)}`;
      const allWords = trieSearchPrefix(trieRoot, '').completions;
      detailBody.innerHTML =
        '<div class="var-pills">' +
        allWords.map((w) => `<span class="var-pill ${trieHighlight.includes(w) ? 'is-changed' : ''}"><strong>${L.esc(w)}</strong></span>`).join('') +
        '</div>';
      activeLine = 5;
    } else if (mode === 'segtree') {
      hudTitle.textContent = 'Segment Tree (Sum)';
      hudStep.textContent = `Root [0..7] = ${segState.tree[1].sum}`;
      metricEl.textContent = `Query/Update: O(log n) | Base n=${segState.arr.length}`;
      statusEl.className = 'lab-status is-ok';
      statusEl.innerHTML = `<strong>Segment Tree:</strong> ${L.esc(segNote)}`;
      detailBody.innerHTML =
        '<div class="var-pills">' +
        segState.arr.map((v, i) => `<span class="var-pill">[${i}] = <strong>${v}</strong></span>`).join('') +
        '</div>';
      activeLine = segUpdated.length ? 5 : 3;
    } else if (mode === 'window') {
      const st = winData.steps[winIdx];
      hudTitle.textContent = 'Sliding Window (Sum >= 7)';
      hudStep.textContent = `Step ${winIdx + 1} / ${winData.steps.length}`;
      metricEl.textContent = `Window sum=${st.sum} | Best len=${st.bestLen === Infinity ? '-' : st.bestLen}`;
      statusEl.className = 'lab-status' + (st.action === 'valid' || st.action === 'done' ? ' is-ok' : '');
      statusEl.innerHTML = `<strong>Step ${winIdx + 1}:</strong> ${L.esc(st.desc)}`;
      detailBody.innerHTML =
        '<div class="var-pills">' +
        `<span class="var-pill">L = <strong>${st.left}</strong></span>` +
        `<span class="var-pill">R = <strong>${st.right}</strong></span>` +
        `<span class="var-pill is-changed">Sum = <strong>${st.sum}</strong></span>` +
        `<span class="var-pill">Best = <strong>${st.bestLen === Infinity ? '-' : st.bestLen}</strong></span>` +
        '</div>';
      activeLine = st.line;
      panel.querySelector('#pat3d-prev').disabled = winIdx === 0;
      panel.querySelector('#pat3d-next').disabled = winIdx >= winData.steps.length - 1;
    } else {
      const st = bsData.steps[bsIdx];
      hudTitle.textContent = `Binary Search (target=${bsTarget})`;
      hudStep.textContent = `Step ${bsIdx + 1} / ${bsData.steps.length}`;
      metricEl.textContent = `O(log n) | Comparisons: ${st.comparisons}`;
      statusEl.className = 'lab-status' + (st.foundIndex >= 0 ? ' is-ok' : bsIdx === bsData.steps.length - 1 && !bsData.found ? ' is-warn' : '');
      statusEl.innerHTML = `<strong>Step ${bsIdx + 1}:</strong> ${L.esc(st.desc)}`;
      detailBody.innerHTML =
        '<div class="var-pills">' +
        `<span class="var-pill">lo = <strong>${st.lo}</strong></span>` +
        `<span class="var-pill is-changed">mid = <strong>${st.mid >= 0 ? st.mid : '-'}</strong></span>` +
        `<span class="var-pill">hi = <strong>${st.hi}</strong></span>` +
        `<span class="var-pill">Comps = <strong>${st.comparisons}</strong></span>` +
        '</div>';
      activeLine = st.line;
      panel.querySelector('#pat3d-prev').disabled = bsIdx === 0;
      panel.querySelector('#pat3d-next').disabled = bsIdx >= bsData.steps.length - 1;
    }

    panel.querySelector('#pat3d-code').innerHTML = L.renderCodeListing(lesson.code, activeLine);

    panel.querySelector('#pat3d-lesson-title').textContent = lesson.title;
    panel.querySelector('#pat3d-lesson-summary').textContent = lesson.summary;
    panel.querySelector('#pat3d-lesson-list').innerHTML = lesson.takeaways.map((t) => `<li>${L.esc(t)}</li>`).join('');
    panel.querySelector('#pat3d-play').textContent = playing ? 'Pause' : 'Play';

    helpers.renderConceptCheck(panel.querySelector('#pat3d-check-slot'), `pat3d-${mode}`, lesson.check);
    rebuild3d();
  }

  function stopPlay() {
    playing = false;
    if (playTimer) {
      window.clearInterval(playTimer);
      playTimer = null;
    }
    const btn = panel.querySelector('#pat3d-play');
    if (btn) btn.textContent = 'Play';
  }

  panel.addEventListener('click', (ev) => {
    const mBtn = ev.target.closest('[data-pat-mode]');
    if (mBtn) {
      stopPlay();
      mode = mBtn.getAttribute('data-pat-mode');
      playTone(470, 0.05, 'triangle', 0.03);
      renderModeActions();
      renderUI();
      return;
    }
    const camBtn = ev.target.closest('[data-pat-cam]');
    if (camBtn && viewport) {
      const c = camBtn.getAttribute('data-pat-cam');
      if (c === 'iso') viewport.flyTo([0, 5.2, 11.4], [0, 1.9, 0]);
      else if (c === 'front') viewport.flyTo([0, 2.3, 12.0], [0, 1.8, 0]);
      else if (c === 'top') viewport.flyTo([0, 11.8, 2.5], [0, 1.4, 0]);
    }
  });

  panel.querySelector('#pat3d-prev').addEventListener('click', () => {
    stopPlay();
    if (mode === 'window' && winIdx > 0) winIdx -= 1;
    if (mode === 'bsearch' && bsIdx > 0) bsIdx -= 1;
    renderUI();
  });

  panel.querySelector('#pat3d-next').addEventListener('click', () => {
    stopPlay();
    if (mode === 'window' && winIdx < winData.steps.length - 1) winIdx += 1;
    if (mode === 'bsearch' && bsIdx < bsData.steps.length - 1) bsIdx += 1;
    renderUI();
  });

  panel.querySelector('#pat3d-play').addEventListener('click', () => {
    if (playing) {
      stopPlay();
      return;
    }
    if (mode === 'window' && winIdx >= winData.steps.length - 1) winIdx = 0;
    if (mode === 'bsearch' && bsIdx >= bsData.steps.length - 1) bsIdx = 0;
    playing = true;
    renderUI();
    playTimer = window.setInterval(() => {
      if (mode === 'window') {
        if (winIdx < winData.steps.length - 1) {
          winIdx += 1;
          renderUI();
        } else stopPlay();
      } else if (mode === 'bsearch') {
        if (bsIdx < bsData.steps.length - 1) {
          bsIdx += 1;
          renderUI();
        } else stopPlay();
      } else {
        stopPlay();
      }
    }, 680);
  });

  panel.querySelector('#pat3d-reset').addEventListener('click', () => {
    stopPlay();
    winIdx = 0;
    bsIdx = 0;
    renderUI();
  });

  panel.querySelector('#pat3d-labels-toggle').addEventListener('click', (ev) => {
    if (!viewport) return;
    const next = !viewport.areLabelsVisible();
    viewport.setLabelsVisible(next);
    ev.target.setAttribute('aria-pressed', next ? 'true' : 'false');
    ev.target.textContent = next ? 'Labels: ON' : 'Labels: OFF';
  });

  const toggleDock = () => {
    dockCollapsed = !dockCollapsed;
    panel.querySelector('#pat3d-dock-wrap').classList.toggle('is-collapsed', dockCollapsed);
    const btn = panel.querySelector('#pat3d-dock-toggle');
    btn.setAttribute('aria-expanded', dockCollapsed ? 'false' : 'true');
    btn.textContent = dockCollapsed ? 'Show Controls' : 'Hide Controls';
  };
  panel.querySelector('#pat3d-dock-toggle').addEventListener('click', toggleDock);

  renderModeActions();
  renderUI();

  return {
    setVisible(vis) {
      if (!vis) stopPlay();
      if (viewport) viewport.setActive(vis);
    },
    toggleDock,
    selectScenario(id) {
      if (PAT_LESSONS[id]) {
        stopPlay();
        mode = id;
        renderModeActions();
        renderUI();
      }
    }
  };
}
