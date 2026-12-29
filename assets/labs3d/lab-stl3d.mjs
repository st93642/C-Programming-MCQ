/* ==========================================================================
   Lab L: C++ STL Containers - Memory Internals, Reallocation & Hashing
   ========================================================================== */
import * as THREE from 'three';
import {
  sceneColors,
  createStudioViewport,
  createCompositeSlab,
  createNodeBeacon,
  createContactShadowDisc,
  createCurvedTube,
  clearGroup,
  playTone
} from './engine3d.mjs';
import {
  STL_CONTAINER_META,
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
  listEraseMid
} from './sim-logic.mjs';

const HASH_KEY_SEQUENCE = [
  ['gpu', 8],
  ['ssd', 512],
  ['nic', 10],
  ['mmu', 64],
  ['tlb', 32],
  ['alu', 16],
  ['dma', 128],
  ['irq', 7]
];

export function initStl3dLab(panel, helpers) {
  const L = window.mcqLabs;
  let mode = 'vector';
  let vecState = createVectorState();
  let vecNextVal = 30;
  let deqState = createDequeState();
  let deqFrontVal = 10;
  let deqBackVal = 40;
  let hmState = createHashMapState();
  let hmKeyIdx = 0;
  let listState = createListState();
  let listNextVal = 70;
  let dockCollapsed = false;
  let renderedActionMode = null;

  panel.innerHTML =
    '<div class="lab-panel-head">' +
      '<div>' +
        '<span class="kicker">Lab L &middot; Standard Template Library Internals</span>' +
        '<h2>C++ STL Containers: Memory Layout &amp; Reallocation</h2>' +
      '</div>' +
      '<div class="lab-meta-inline">' +
        '<span id="stl3d-metric">size 2 / cap 2 &middot; 0 reallocs</span>' +
      '</div>' +
    '</div>' +
    '<p class="lab-guide">' +
      '<strong>How to explore:</strong> Mutate each container live to observe how memory is laid out on the heap. Trigger geometric capacity doubling in <code>std::vector</code>, prepend chunks in <code>std::deque</code>, cause load-factor rehashing in <code>std::unordered_map</code>, and splice nodes in <code>std::list</code>.' +
    '</p>' +
    '<div class="lab-preset-row" role="group" aria-label="STL container selector">' +
      '<button type="button" class="lab-chip" data-stl-mode="vector" aria-pressed="true">std::vector (Contiguous)</button>' +
      '<button type="button" class="lab-chip" data-stl-mode="deque" aria-pressed="false">std::deque (Chunk Map)</button>' +
      '<button type="button" class="lab-chip" data-stl-mode="unordered_map" aria-pressed="false">std::unordered_map (Buckets)</button>' +
      '<button type="button" class="lab-chip" data-stl-mode="list" aria-pressed="false">std::list (Doubly-Linked)</button>' +
    '</div>' +
    '<div class="lab3d-stage" data-testid="stl3d-stage">' +
      '<div class="lab3d-hud-top">' +
        '<span class="lab3d-hud-title" id="stl3d-hud-title">std::vector&lt;int&gt;</span>' +
        '<span class="lab3d-hud-sep" aria-hidden="true">&middot;</span>' +
        '<span class="lab3d-hud-step" id="stl3d-hud-step">0x401000</span>' +
      '</div>' +
      '<div class="lab3d-mount" id="stl3d-canvas-mount"></div>' +
      '<div class="lab3d-dock-wrap" id="stl3d-dock-wrap">' +
        '<button type="button" class="lab3d-dock-toggle" id="stl3d-dock-toggle" aria-expanded="true">Hide Controls</button>' +
        '<div class="lab3d-dock" id="stl3d-dock">' +
          '<div class="lab3d-dock-group" id="stl3d-actions"></div>' +
          '<div class="lab3d-dock-group" role="group" aria-label="Camera presets">' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-cam="overview">Overview</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-cam="front">Front</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-cam="top">Top</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" id="stl3d-labels-toggle" aria-pressed="true">Labels: ON</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="lab-status" id="stl3d-status" role="status" aria-live="polite"></div>' +
    '<div class="lab3d-inspect-bar" id="stl3d-inspect">Click any slot, chunk, hash bucket, or heap node above to inspect its memory address and pointer links.</div>' +
    '<div class="lab-split">' +
      '<div class="lab-subcard">' +
        '<h3 class="lab-subcard-title">Container Complexity &amp; Invalidation Rules</h3>' +
        '<div id="stl3d-stats"></div>' +
      '</div>' +
      '<div class="lab-subcard">' +
        '<h3 class="lab-subcard-title" id="stl3d-lesson-title">Guided Lesson</h3>' +
        '<p class="lab-lesson-summary" id="stl3d-lesson-summary"></p>' +
        '<ul class="lab-lesson-list" id="stl3d-lesson-list"></ul>' +
      '</div>' +
    '</div>' +
    '<div id="stl3d-check-slot"></div>';

  const mountEl = panel.querySelector('#stl3d-canvas-mount');
  const viewport = createStudioViewport(mountEl, {
    ariaLabel: 'C++ STL containers heap memory internals interactive viewport',
    cameraPos: [0.0, 5.4, 11.8],
    target: [0, 1.0, 0],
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
        const t = (elapsed * 0.45 + b.phase) % 1;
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
        emissiveIntensity: 0.85,
        roughness: 0.2
      })
    );
    dynamicGroup.add(bead);
    pulseBeads.push({ mesh: bead, curve, phase });
  }

  function renderVectorScene(pickables, labels) {
    const cap = Math.min(vecState.capacity, 16);
    const slotW = cap <= 4 ? 1.38 : cap <= 8 ? 1.05 : 0.66;
    const gap = cap <= 4 ? 0.22 : cap <= 8 ? 0.14 : 0.08;
    const totalW = cap * slotW + (cap - 1) * gap;
    const startX = -totalW / 2 + slotW / 2;

    // Grounded contiguous heap tray
    const tray = new THREE.Mesh(
      new THREE.BoxGeometry(totalW + 0.8, 0.22, 2.3),
      new THREE.MeshStandardMaterial({ color: sceneColors.neutralDeep, roughness: 0.72, metalness: 0.2 })
    );
    tray.position.set(0, 0.11, 0);
    tray.receiveShadow = true;
    dynamicGroup.add(tray);

    const railColor = vecState.iteratorsInvalidated ? sceneColors.red : sceneColors.primary;
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(totalW + 0.9, 0.06, 2.4),
      new THREE.MeshStandardMaterial({ color: railColor, roughness: 0.25, metalness: 0.75 })
    );
    rail.position.set(0, 0.24, 0);
    dynamicGroup.add(rail);

    // Stack header block above slot 0 showing {data, size, capacity}
    const header = createCompositeSlab({
      width: 3.1,
      height: 0.66,
      depth: 1.25,
      bodyColor: vecState.iteratorsInvalidated ? sceneColors.redDeep : sceneColors.primaryDeep,
      accentColor: vecState.iteratorsInvalidated ? sceneColors.redLight : sceneColors.primaryLight,
      glow: true,
      title: 'vector<int> Stack Header',
      subtitle: `data=0x${vecState.dataAddr.toString(16)} | sz=${vecState.items.length} cap=${vecState.capacity}`,
      labelBg: vecState.iteratorsInvalidated ? sceneColors.redDeep : sceneColors.primaryDeep,
      labelAccent: vecState.iteratorsInvalidated ? sceneColors.redLight : sceneColors.primaryLight,
      anisotropy: viewport.maxAnisotropy,
      inspect: {
        title: 'std::vector<int> Control Header (24 B on Stack)',
        detail: `data = 0x${vecState.dataAddr.toString(16)}, size = ${vecState.items.length}, capacity = ${vecState.capacity}, reallocs = ${vecState.reallocCount}`
      }
    });
    header.position.set(-totalW / 4, 2.55, -0.5);
    dynamicGroup.add(header);
    pickables.push(header);
    labels.push({
      title: `Header (24 B)`,
      sub: `0x${vecState.dataAddr.toString(16)} · sz ${vecState.items.length}/${vecState.capacity}`,
      tone: vecState.iteratorsInvalidated ? 'danger' : 'active',
      compact: true,
      object: header,
      offsetY: 0.64,
      inspect: header.userData.inspect
    });

    // Pointer tube from Stack Header to Heap slot [0]
    const tube = createCurvedTube(
      new THREE.Vector3(-totalW / 4, 2.55, -0.1),
      new THREE.Vector3(startX, 1.05, 0),
      { color: railColor, arcHeight: 0.55, radius: 0.055 }
    );
    dynamicGroup.add(tube);
    addPulse(tube.userData.curve, railColor, 0);

    for (let i = 0; i < cap; i++) {
      const x = startX + i * (slotW + gap);
      const filled = i < vecState.items.length;
      const addrHex = `0x${(vecState.dataAddr + i * 4).toString(16)}`;
      if (filled) {
        const isNewest = i === vecState.items.length - 1;
        const slab = createCompositeSlab({
          width: slotW,
          height: 0.92,
          depth: 1.45,
          bodyColor: isNewest ? sceneColors.tealDeep : sceneColors.primary,
          accentColor: isNewest ? sceneColors.tealLight : sceneColors.primaryLight,
          glow: isNewest,
          title: String(vecState.items[i]),
          subtitle: `[${i}]`,
          labelBg: isNewest ? sceneColors.tealDeep : sceneColors.primaryDeep,
          labelAccent: isNewest ? sceneColors.tealLight : sceneColors.primaryLight,
          anisotropy: viewport.maxAnisotropy,
          inspect: {
            title: `vec[${i}] = ${vecState.items[i]}`,
            detail: `Contiguous address ${addrHex} (base + ${i * 4} B)`
          }
        });
        slab.position.set(x, 0.28, 0);
        dynamicGroup.add(slab);
        pickables.push(slab);
        // Only label every slot when cap <= 8 to avoid any horizontal clutter
        if (cap <= 8 || i === 0 || i === vecState.items.length - 1) {
          labels.push({
            title: `[${i}] = ${vecState.items[i]}`,
            sub: cap <= 6 ? addrHex : '',
            tone: isNewest ? 'ok' : 'active',
            compact: true,
            object: slab,
            offsetY: 0.98,
            inspect: slab.userData.inspect
          });
        }
      } else {
        // Reserved empty capacity bay (translucent ghost slot)
        const emptyGeo = new THREE.BoxGeometry(slotW * 0.92, 0.72, 1.32);
        const emptyMat = new THREE.MeshStandardMaterial({
          color: sceneColors.neutralMid,
          roughness: 0.5,
          metalness: 0.2,
          transparent: true,
          opacity: 0.34
        });
        const bay = new THREE.Mesh(emptyGeo, emptyMat);
        bay.position.set(x, 0.64, 0);
        bay.userData.inspect = {
          title: `Reserved Capacity Slot [${i}]`,
          detail: `Uninitialized memory at ${addrHex} ready for O(1) push_back`
        };
        dynamicGroup.add(bay);
        pickables.push(bay);
      }
    }
  }

  function renderDequeScene(pickables, labels) {
    const chunks = deqState.chunks;
    const chunkW = 2.6;
    const gap = 0.75;
    const totalW = chunks.length * chunkW + Math.max(0, chunks.length - 1) * gap;
    const startX = -totalW / 2 + chunkW / 2;

    // Elevated central Pointer Map slab
    const mapSlab = createCompositeSlab({
      width: Math.max(3.2, chunks.length * 1.45),
      height: 0.62,
      depth: 1.15,
      bodyColor: sceneColors.pink,
      accentColor: sceneColors.pinkLight,
      glow: true,
      title: `Deque Map Array (${chunks.length} ptr${chunks.length === 1 ? '' : 's'})`,
      subtitle: 'map[chunk_idx] -> 4-slot heap block',
      labelBg: sceneColors.pinkDeep,
      labelAccent: sceneColors.pinkLight,
      anisotropy: viewport.maxAnisotropy,
      inspect: {
        title: 'Central Pointer Map Array',
        detail: `Tracks ${chunks.length} independent heap chunk${chunks.length === 1 ? '' : 's'} (4 ints each). Growing at either end allocates a new chunk without copying existing elements.`
      }
    });
    mapSlab.position.set(0, 2.75, -0.4);
    dynamicGroup.add(mapSlab);
    pickables.push(mapSlab);
    labels.push({
      title: `Map Array (${chunks.length} chunks)`,
      sub: 'O(1) push_front & push_back',
      tone: 'purple',
      compact: true,
      object: mapSlab,
      offsetY: 0.65,
      inspect: mapSlab.userData.inspect
    });

    chunks.forEach((ch, ci) => {
      const cx = startX + ci * (chunkW + gap);
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(chunkW, 0.2, 1.85),
        new THREE.MeshStandardMaterial({ color: sceneColors.neutralDeep, roughness: 0.72, metalness: 0.2 })
      );
      base.position.set(cx, 0.1, 0);
      dynamicGroup.add(base);
      const shadow = createContactShadowDisc(1.55);
      shadow.position.set(cx, 0.015, 0);
      dynamicGroup.add(shadow);

      // Curved pointer from central map to this chunk
      const mapAnchorX = chunks.length > 1 ? (ci - (chunks.length - 1) / 2) * 0.95 : 0;
      const tube = createCurvedTube(
        new THREE.Vector3(mapAnchorX, 2.75, -0.1),
        new THREE.Vector3(cx, 1.0, 0),
        { color: sceneColors.pink, arcHeight: 0.35, radius: 0.048 }
      );
      dynamicGroup.add(tube);
      addPulse(tube.userData.curve, sceneColors.pinkLight, ci * 0.27);

      const vals = ch.slots.map((v) => (v === null ? '_' : String(v))).join(' | ');
      labels.push({
        title: `Chunk #${ci} (${ch.addr})`,
        sub: `[ ${vals} ]`,
        tone: 'active',
        compact: true,
        pos: [cx, 1.22, 0],
        offsetY: 0,
        inspect: {
          title: `Deque Chunk #${ci} @ ${ch.addr}`,
          detail: `Slots: [ ${vals} ] (4 contiguous ints per block)`
        }
      });

      const miniW = 0.54;
      for (let si = 0; si < 4; si++) {
        const sx = cx - 0.9 + si * 0.6;
        const val = ch.slots[si];
        if (val !== null) {
          const block = createCompositeSlab({
            width: miniW,
            height: 0.76,
            depth: 1.2,
            bodyColor: sceneColors.cyanDeep,
            accentColor: sceneColors.cyanLight,
            title: String(val),
            labelBg: sceneColors.cyanDeep,
            labelAccent: sceneColors.cyanLight,
            anisotropy: viewport.maxAnisotropy,
            inspect: {
              title: `Chunk #${ci} Slot ${si} = ${val}`,
              detail: `Address ${ch.addr} + ${si * 4} B`
            }
          });
          block.position.set(sx, 0.22, 0);
          dynamicGroup.add(block);
          pickables.push(block);
        } else {
          const empty = new THREE.Mesh(
            new THREE.BoxGeometry(miniW * 0.88, 0.45, 1.05),
            new THREE.MeshStandardMaterial({ color: sceneColors.neutralMid, transparent: true, opacity: 0.32 })
          );
          empty.position.set(sx, 0.45, 0);
          dynamicGroup.add(empty);
        }
      }
    });
  }

  function renderHashMapScene(pickables, labels) {
    const bCount = hmState.bucketCount;
    const bStep = bCount <= 4 ? 2.15 : bCount <= 8 ? 1.38 : 0.92;
    const startX = -((bCount - 1) * bStep) / 2;

    // Spine rail
    const spine = new THREE.Mesh(
      new THREE.BoxGeometry(bCount * bStep + 0.6, 0.2, 1.5),
      new THREE.MeshStandardMaterial({ color: sceneColors.neutralDeep, roughness: 0.75, metalness: 0.2 })
    );
    spine.position.set(0, 0.1, -2.0);
    dynamicGroup.add(spine);

    for (let bi = 0; bi < bCount; bi++) {
      const bx = startX + bi * bStep;
      const chain = hmState.buckets[bi];
      const isHitBucket = hmState.lastLookup && hmState.lastLookup.bucket === bi;
      const bucketSlab = createCompositeSlab({
        width: Math.min(1.25, bStep - 0.16),
        height: 0.68,
        depth: 1.1,
        bodyColor: isHitBucket ? sceneColors.tealDeep : chain.length > 1 ? sceneColors.amberDeep : sceneColors.neutral,
        accentColor: isHitBucket ? sceneColors.tealLight : chain.length > 1 ? sceneColors.amberLight : sceneColors.neutralLight,
        glow: isHitBucket || chain.length > 1,
        title: `B${bi}`,
        subtitle: `${chain.length} node${chain.length === 1 ? '' : 's'}`,
        labelBg: isHitBucket ? sceneColors.tealDeep : sceneColors.neutralDeep,
        labelAccent: isHitBucket ? sceneColors.tealLight : sceneColors.neutralMid,
        anisotropy: viewport.maxAnisotropy,
        inspect: {
          title: `Hash Bucket #${bi}`,
          detail: chain.length
            ? `Contains ${chain.length} chained node(s): ${chain.map((e) => `"${e.key}":${e.val}`).join(' -> ')}`
            : 'Empty bucket (head = nullptr)'
        }
      });
      bucketSlab.position.set(bx, 0.22, -2.0);
      dynamicGroup.add(bucketSlab);
      pickables.push(bucketSlab);

      if (bCount <= 8) {
        labels.push({
          title: `B${bi}`,
          sub: chain.length ? `${chain.length} key${chain.length === 1 ? '' : 's'}` : 'null',
          tone: isHitBucket ? 'ok' : chain.length > 1 ? 'warn' : 'default',
          compact: true,
          object: bucketSlab,
          offsetY: 0.72,
          inspect: bucketSlab.userData.inspect
        });
      }

      // Render chained key-value nodes extending forward along +Z
      let prevPos = new THREE.Vector3(bx, 0.52, -1.45);
      chain.forEach((entry, ci) => {
        const nz = 0.05 + ci * 1.85;
        const isLookupKey = hmState.lastLookup && hmState.lastLookup.key === entry.key;
        const node = createNodeBeacon({
          radius: 0.46,
          label: entry.key,
          sub: `=${entry.val}`,
          bodyColor: isLookupKey ? sceneColors.tealDeep : ci > 0 ? sceneColors.amberDeep : sceneColors.primary,
          accentColor: isLookupKey ? sceneColors.tealLight : ci > 0 ? sceneColors.amberLight : sceneColors.primaryLight,
          active: isLookupKey || ci > 0,
          anisotropy: viewport.maxAnisotropy,
          inspect: {
            title: `Entry "${entry.key}" => ${entry.val}`,
            detail: `Hashed to Bucket #${bi} · Chain depth ${ci + 1}${ci > 0 ? ' (Collision chain)' : ''}`
          }
        });
        node.position.set(bx, 0.02, nz);
        dynamicGroup.add(node);
        pickables.push(node);

        const curPos = new THREE.Vector3(bx, 0.42, nz - 0.45);
        const linkColor = isLookupKey ? sceneColors.teal : ci > 0 ? sceneColors.amber : sceneColors.primary;
        const tube = createCurvedTube(prevPos, curPos, { color: linkColor, arcHeight: 0.42, radius: 0.045 });
        dynamicGroup.add(tube);
        if (isLookupKey) addPulse(tube.userData.curve, sceneColors.tealLight, ci * 0.25);
        prevPos = new THREE.Vector3(bx, 0.42, nz + 0.45);

        labels.push({
          title: `"${entry.key}": ${entry.val}`,
          sub: ci > 0 ? 'chained' : '',
          tone: isLookupKey ? 'ok' : ci > 0 ? 'warn' : 'active',
          compact: true,
          object: node,
          offsetY: 0.72,
          inspect: node.userData.inspect
        });
      });
    }
  }

  function renderListScene(pickables, labels) {
    const nodes = listState.nodes;
    const count = nodes.length;
    const spacing = count <= 5 ? 2.1 : 1.55;
    const startX = -((count - 1) * spacing) / 2;
    const coords = [];

    nodes.forEach((n, idx) => {
      const x = startX + idx * spacing;
      // Stagger Z slightly to emphasize non-contiguous heap allocation!
      const z = (idx % 2 === 0 ? -0.75 : 0.75);
      coords.push(new THREE.Vector3(x, 0.45, z));

      const isHi = n.id === listState.highlightId;
      const slab = createCompositeSlab({
        width: 1.45,
        height: 0.78,
        depth: 1.25,
        bodyColor: isHi ? sceneColors.tealDeep : sceneColors.pinkDeep,
        accentColor: isHi ? sceneColors.tealLight : sceneColors.pinkLight,
        glow: isHi,
        title: String(n.val),
        subtitle: n.addr,
        labelBg: isHi ? sceneColors.tealDeep : sceneColors.pinkDeep,
        labelAccent: isHi ? sceneColors.tealLight : sceneColors.pinkLight,
        anisotropy: viewport.maxAnisotropy,
        inspect: {
          title: `std::list Node ${n.val} @ ${n.addr}`,
          detail: `prev: ${idx > 0 ? nodes[idx - 1].addr : 'nullptr'} · next: ${idx < count - 1 ? nodes[idx + 1].addr : 'nullptr'} (24 B heap node)`
        }
      });
      slab.position.set(x, 0.04, z);
      dynamicGroup.add(slab);
      pickables.push(slab);

      const shadow = createContactShadowDisc(0.95);
      shadow.position.set(x, 0.015, z);
      dynamicGroup.add(shadow);

      labels.push({
        title: `val=${n.val}`,
        sub: n.addr,
        tone: isHi ? 'ok' : 'purple',
        compact: true,
        object: slab,
        offsetY: 0.86,
        inspect: slab.userData.inspect
      });
    });

    // Bidirectional next (violet upper arc) and prev (pink lower arc) links
    for (let i = 0; i < coords.length - 1; i++) {
      const pA = coords[i];
      const pB = coords[i + 1];
      const nextTube = createCurvedTube(
        new THREE.Vector3(pA.x + 0.62, 0.62, pA.z),
        new THREE.Vector3(pB.x - 0.62, 0.62, pB.z),
        { color: sceneColors.primary, arcHeight: 0.72, radius: 0.045 }
      );
      dynamicGroup.add(nextTube);
      addPulse(nextTube.userData.curve, sceneColors.primaryLight, i * 0.22);

      const prevTube = createCurvedTube(
        new THREE.Vector3(pB.x - 0.62, 0.3, pB.z),
        new THREE.Vector3(pA.x + 0.62, 0.3, pA.z),
        { color: sceneColors.pink, arcHeight: 0.15, arcZ: 0.35, radius: 0.038 }
      );
      dynamicGroup.add(prevTube);
    }
  }

  function rebuildScene() {
    if (!viewport) return;
    clearGroup(dynamicGroup);
    pulseBeads = [];
    const pickables = [];
    const labels = [];

    if (mode === 'vector') renderVectorScene(pickables, labels);
    else if (mode === 'deque') renderDequeScene(pickables, labels);
    else if (mode === 'unordered_map') renderHashMapScene(pickables, labels);
    else renderListScene(pickables, labels);

    viewport.setContinuous(pulseBeads.length > 0);
    viewport.setInteractables(pickables, (info) => {
      const el = panel.querySelector('#stl3d-inspect');
      el.innerHTML = `<strong>${L.esc(info.title)}</strong> &middot; ${L.esc(info.detail)}`;
    });
    viewport.setLabels(labels);
    viewport.requestRender();
  }

  function renderDockActions() {
    const box = panel.querySelector('#stl3d-actions');
    // Keep the focused action button in the DOM while the simulation advances.
    if (renderedActionMode === mode) {
      if (mode === 'unordered_map') {
        const nextPair = HASH_KEY_SEQUENCE[hmKeyIdx % HASH_KEY_SEQUENCE.length];
        box.querySelector('[data-act="hm-insert"]').textContent = 'insert("' + nextPair[0] + '")';
      }
      return;
    }
    renderedActionMode = mode;
    if (mode === 'vector') {
      box.innerHTML =
        '<button type="button" class="btn btn-primary lab3d-btn-sm" data-act="vec-push">push_back()</button>' +
        '<button type="button" class="btn btn-secondary lab3d-btn-sm" data-act="vec-pop">pop_back()</button>' +
        '<button type="button" class="btn btn-secondary lab3d-btn-sm" data-act="vec-reserve">reserve(+4)</button>' +
        '<button type="button" class="btn btn-ghost lab3d-btn-sm" data-act="reset">Reset</button>';
    } else if (mode === 'deque') {
      box.innerHTML =
        '<button type="button" class="btn btn-primary lab3d-btn-sm" data-act="deq-pf">push_front()</button>' +
        '<button type="button" class="btn btn-primary lab3d-btn-sm" data-act="deq-pb">push_back()</button>' +
        '<button type="button" class="btn btn-secondary lab3d-btn-sm" data-act="deq-pop">pop_front()</button>' +
        '<button type="button" class="btn btn-ghost lab3d-btn-sm" data-act="reset">Reset</button>';
    } else if (mode === 'unordered_map') {
      const nextPair = HASH_KEY_SEQUENCE[hmKeyIdx % HASH_KEY_SEQUENCE.length];
      box.innerHTML =
        `<button type="button" class="btn btn-primary lab3d-btn-sm" data-act="hm-insert">insert("${L.esc(nextPair[0])}")</button>` +
        '<button type="button" class="btn btn-secondary lab3d-btn-sm" data-act="hm-find">find("ram")</button>' +
        '<button type="button" class="btn btn-ghost lab3d-btn-sm" data-act="reset">Reset</button>';
    } else {
      box.innerHTML =
        '<button type="button" class="btn btn-primary lab3d-btn-sm" data-act="list-mid">insert(mid)</button>' +
        '<button type="button" class="btn btn-secondary lab3d-btn-sm" data-act="list-pf">push_front()</button>' +
        '<button type="button" class="btn btn-secondary lab3d-btn-sm" data-act="list-pb">push_back()</button>' +
        '<button type="button" class="btn btn-secondary lab3d-btn-sm" data-act="list-erase">erase(mid)</button>' +
        '<button type="button" class="btn btn-ghost lab3d-btn-sm" data-act="reset">Reset</button>';
    }
  }

  function renderUI() {
    const meta = STL_CONTAINER_META[mode];
    panel.querySelector('#stl3d-hud-title').textContent = meta.label;

    let hudStep = '';
    let metricText = '';
    let statusMsg = '';
    let isWarn = false;

    if (mode === 'vector') {
      hudStep = `0x${vecState.dataAddr.toString(16)}`;
      metricText = `size ${vecState.items.length} / cap ${vecState.capacity} · ${vecState.reallocCount} reallocs · ${vecState.totalCopies} moves`;
      statusMsg = vecState.lastEvent;
      isWarn = vecState.iteratorsInvalidated;
    } else if (mode === 'deque') {
      const sz = deqState.chunks.reduce((s, c) => s + c.slots.filter((v) => v !== null).length, 0);
      hudStep = `${deqState.chunks.length} chunk${deqState.chunks.length === 1 ? '' : 's'}`;
      metricText = `size ${sz} · ${deqState.chunks.length} chunks · 0 element copies`;
      statusMsg = deqState.lastEvent;
    } else if (mode === 'unordered_map') {
      const load = (hmState.size / hmState.bucketCount).toFixed(2);
      hudStep = `load ${load}`;
      metricText = `${hmState.size} keys / ${hmState.bucketCount} buckets · ${hmState.rehashCount} rehash${hmState.rehashCount === 1 ? '' : 'es'}`;
      statusMsg = hmState.lastEvent;
      isWarn = hmState.iteratorsInvalidated;
    } else {
      hudStep = `${listState.nodes.length} nodes`;
      metricText = `${listState.nodes.length} heap nodes · ${listState.nodes.length * 24} B total`;
      statusMsg = listState.lastEvent;
    }

    panel.querySelector('#stl3d-hud-step').textContent = hudStep;
    panel.querySelector('#stl3d-metric').textContent = metricText;

    const statusEl = panel.querySelector('#stl3d-status');
    statusEl.className = 'lab-status' + (isWarn ? ' is-ub' : ' is-ok');
    statusEl.innerHTML = `<strong>${L.esc(meta.label)}:</strong> ${L.esc(statusMsg)}`;

    panel.querySelector('#stl3d-stats').innerHTML =
      '<dl class="stl-kv">' +
        '<dt>Memory Layout</dt><dd>' + L.esc(meta.layout) + '</dd>' +
        '<dt>Element Access</dt><dd>' + L.esc(meta.access) + '</dd>' +
        '<dt>Insertion / Growth</dt><dd>' + L.esc(meta.insertEnd) + '</dd>' +
        '<dt>Iterator Safety</dt><dd>' + L.esc(meta.invalidation) + '</dd>' +
      '</dl>';

    panel.querySelector('#stl3d-lesson-title').textContent = meta.lesson.title;
    panel.querySelector('#stl3d-lesson-summary').textContent = meta.lesson.summary;
    panel.querySelector('#stl3d-lesson-list').innerHTML = meta.lesson.takeaways
      .map((t) => `<li>${L.esc(t)}</li>`)
      .join('');

    panel.querySelectorAll('[data-stl-mode]').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-stl-mode') === mode ? 'true' : 'false');
    });

    renderDockActions();
    helpers.renderConceptCheck(panel.querySelector('#stl3d-check-slot'), `stl3d-${mode}`, meta.check);
    rebuildScene();
  }

  panel.addEventListener('click', (ev) => {
    const modeBtn = ev.target.closest('[data-stl-mode]');
    if (modeBtn) {
      mode = modeBtn.getAttribute('data-stl-mode');
      playTone(460, 0.05, 'triangle', 0.03);
      if (viewport) {
        if (mode === 'unordered_map') viewport.flyTo([0.0, 6.2, 10.6], [0, 0.6, -0.4]);
        else viewport.flyTo([0.0, 5.4, 11.8], [0, 1.0, 0]);
      }
      renderUI();
      return;
    }

    const actBtn = ev.target.closest('[data-act]');
    if (actBtn) {
      const act = actBtn.getAttribute('data-act');
      if (act === 'vec-push') {
        if (vecState.items.length < 16) {
          vecState = vectorPushBack(vecState, vecNextVal);
          vecNextVal += 10;
        }
      } else if (act === 'vec-pop') {
        vecState = vectorPopBack(vecState);
      } else if (act === 'vec-reserve') {
        vecState = vectorReserve(vecState, Math.min(16, vecState.capacity + 4));
      } else if (act === 'deq-pf') {
        if (deqState.chunks.length < 4 || deqState.chunks[0].slots[0] === null) {
          deqState = dequePushFront(deqState, deqFrontVal);
          deqFrontVal = Math.max(1, deqFrontVal - 2);
        }
      } else if (act === 'deq-pb') {
        if (deqState.chunks.length < 4 || deqState.chunks[deqState.chunks.length - 1].slots[3] === null) {
          deqState = dequePushBack(deqState, deqBackVal);
          deqBackVal += 10;
        }
      } else if (act === 'deq-pop') {
        deqState = dequePopFront(deqState);
      } else if (act === 'hm-insert') {
        if (hmState.size < 10) {
          const [k, v] = HASH_KEY_SEQUENCE[hmKeyIdx % HASH_KEY_SEQUENCE.length];
          hmKeyIdx++;
          hmState = hashMapInsert(hmState, k, v);
        }
      } else if (act === 'hm-find') {
        hmState = hashMapFind(hmState, 'ram');
      } else if (act === 'list-pf') {
        if (listState.nodes.length < 7) {
          listState = listPushFront(listState, listNextVal);
          listNextVal += 7;
        }
      } else if (act === 'list-pb') {
        if (listState.nodes.length < 7) {
          listState = listPushBack(listState, listNextVal);
          listNextVal += 7;
        }
      } else if (act === 'list-mid') {
        if (listState.nodes.length < 7) {
          listState = listInsertMid(listState, listNextVal);
          listNextVal += 7;
        }
      } else if (act === 'list-erase') {
        listState = listEraseMid(listState);
      } else if (act === 'reset') {
        if (mode === 'vector') { vecState = createVectorState(); vecNextVal = 30; }
        else if (mode === 'deque') { deqState = createDequeState(); deqFrontVal = 10; deqBackVal = 40; }
        else if (mode === 'unordered_map') { hmState = createHashMapState(); hmKeyIdx = 0; }
        else { listState = createListState(); listNextVal = 70; }
      }
      playTone(500, 0.04, 'sine', 0.03);
      renderUI();
      return;
    }

    const camBtn = ev.target.closest('[data-cam]');
    if (camBtn && viewport) {
      const p = camBtn.getAttribute('data-cam');
      if (p === 'overview') viewport.flyTo([0.0, 5.4, 11.8], [0, 1.0, 0]);
      else if (p === 'front') viewport.flyTo([0.0, 2.2, 11.2], [0, 1.0, 0]);
      else if (p === 'top') viewport.flyTo([0.0, 11.8, 3.2], [0, 0.2, 0]);
    }
  });

  panel.querySelector('#stl3d-labels-toggle').addEventListener('click', (ev) => {
    if (!viewport) return;
    const next = !viewport.areLabelsVisible();
    viewport.setLabelsVisible(next);
    ev.target.setAttribute('aria-pressed', next ? 'true' : 'false');
    ev.target.textContent = next ? 'Labels: ON' : 'Labels: OFF';
  });

  const toggleDock = () => {
    dockCollapsed = !dockCollapsed;
    panel.querySelector('#stl3d-dock-wrap').classList.toggle('is-collapsed', dockCollapsed);
    const btn = panel.querySelector('#stl3d-dock-toggle');
    btn.setAttribute('aria-expanded', dockCollapsed ? 'false' : 'true');
    btn.textContent = dockCollapsed ? 'Show Controls' : 'Hide Controls';
  };
  panel.querySelector('#stl3d-dock-toggle').addEventListener('click', toggleDock);

  renderUI();

  return {
    setVisible(vis) {
      if (viewport) viewport.setActive(vis);
    },
    toggleDock,
    selectScenario(id) {
      if (STL_CONTAINER_META[id]) {
        mode = id;
        renderUI();
      }
    }
  };
}
