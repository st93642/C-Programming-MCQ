/* ==========================================================================
   Lab F: 3D CPU 5-Stage Pipeline & Cache Hierarchy Simulator (Three.js)
   ========================================================================== */
import * as THREE from 'three';
import {
  sceneColors,
  createStudioViewport,
  createCompositeSlab,
  createContactShadowDisc,
  createCurvedTube,
  createLabelTexture,
  clearGroup,
  playTone
} from './engine3d.mjs';
import { PIPELINE_STAGES, computePipelineSchedule } from './sim-logic.mjs';

const CPU_LESSONS = {
  'data-hazard': {
    title: 'Data Hazards and EX-to-EX Forwarding',
    summary: 'When instruction I2 (SUB) reads register R1 right after I1 (ADD) computes it, naive pipelines must stall 2 cycles until I1 finishes Writeback (WB). Adding a dedicated hardware forwarding bus routes the ALU output straight from EX/MEM back into the EX stage for zero stall cycles.',
    takeaways: [
      'RAW (Read-After-Write) is a true data dependency that forwarding resolves for ALU-to-ALU chains.',
      'Load-use hazards (LW followed immediately by ADD) still require a 1-cycle bubble because data is only ready after MEM.',
      'Compilers schedule independent instructions into delay slots to keep pipelines full.'
    ],
    check: {
      prompt: 'With EX-to-EX forwarding enabled, how many stall cycles are needed between ADD R1, R2, R3 and SUB R4, R1, R5?',
      options: [
        '2 stall cycles',
        '0 stall cycles (result is bypassed directly from EX/MEM to EX)',
        '4 stall cycles',
        '5 stall cycles because the entire pipeline flushes'
      ],
      correct: 1,
      explanation: 'EX-to-EX forwarding feeds the ALU output of ADD directly into the ALU input of SUB on the very next cycle, eliminating both stall bubbles.'
    }
  },
  'control-hazard': {
    title: 'Control Hazards and Branch Prediction',
    summary: 'A conditional branch (BEQ) does not resolve its target until later in the pipeline. Speculative execution predicts the direction; a correct prediction maintains 1 instruction/cycle throughput, whereas a misprediction flushes speculatively fetched instructions.',
    takeaways: [
      'Every branch misprediction wastes cycles proportional to pipeline depth (2 bubbles here; 14-20 cycles on modern x86 CPUs).',
      'Branchless C++ code (conditional moves, bitmasks) avoids misprediction penalties on unpredictable data.',
      'Sorting data before conditional loops dramatically boosts branch predictor accuracy.'
    ],
    check: {
      prompt: 'Why does sorting an array before running a conditional branch loop in C++ often run 2x-4x faster?',
      options: [
        'Sorting shrinks integer byte width from 4 bytes to 1 byte',
        'The CPU branch predictor accurately predicts long runs of taken/not-taken branches, avoiding pipeline flushes',
        'Sorting disables the L1 cache',
        'Sorted arrays bypass the ALU completely'
      ],
      correct: 1,
      explanation: 'Predictable branch patterns eliminate expensive pipeline flushes caused by branch mispredictions.'
    }
  },
  'cache-locality': {
    title: 'Spatial Locality: Row-Major vs Column-Major Traversal',
    summary: 'C and C++ store 2D arrays contiguously in row-major order. Reading mat[r][c] across columns streams sequentially within a single L1 cache line (4 cycles/hit). Stepping down columns (mat[c][r]) jumps across memory strides, evicting cache lines and forcing costly L2/DRAM fetches.',
    takeaways: [
      'A single 64-byte cache line holds 16 contiguous 32-bit ints.',
      'L1 hits take ~4 cycles, L2 ~14 cycles, and main DRAM ~100-200 cycles.',
      'Loop interchange (putting the innermost index on the rightmost dimension) is one of the highest-ROI C++ optimizations.'
    ],
    check: {
      prompt: 'In C++, why is iterating mat[r][c] with c in the inner loop faster than iterating mat[c][r]?',
      options: [
        'C++ compilers forbid column indexing',
        'Elements along the same row sit contiguously in memory and share the same L1 cache line',
        'Column-major loops allocate heap memory on every iteration',
        'Row indices use fewer CPU registers'
      ],
      correct: 1,
      explanation: 'Because C++ lays out 2D arrays in row-major order, sequential column accesses achieve high spatial locality inside L1 cache lines.'
    }
  }
};

export function initCpu3dLab(panel, helpers) {
  const L = window.mcqLabs;
  let scenarioId = 'data-hazard';
  let forwarding = true;
  let predictTaken = true;
  let rowMajor = true;
  let cycleIdx = 0;
  let exploded = 0;
  let targetExploded = 0;
  let playing = false;
  let playTimer = null;
  let dockCollapsed = false;

  panel.innerHTML =
    '<div class="lab-panel-head">' +
      '<div>' +
        '<span class="kicker">Lab F &middot; Computer Architecture</span>' +
        '<h2>CPU Pipeline &amp; Cache Hierarchy</h2>' +
      '</div>' +
      '<div class="lab-meta-inline">' +
        '<span id="cpu3d-metric-primary">CPI: 2.00 &middot; 0 stalls</span>' +
      '</div>' +
    '</div>' +
    '<p class="lab-guide">' +
      '<strong>How to explore:</strong> Switch between Data Hazards, Branch Prediction, and L1/L2/DRAM Cache Locality. Toggle hardware optimizations live to watch the bypass bus, pipeline stalls, and cache-bank access latencies update cycle by cycle.' +
    '</p>' +
    '<div class="lab-controls">' +
      '<div class="lab-preset-row" role="group" aria-label="CPU architecture scenarios">' +
        '<button type="button" class="lab-chip" data-cpu-scenario="data-hazard" aria-pressed="true">Data Hazard &amp; Forwarding</button>' +
        '<button type="button" class="lab-chip" data-cpu-scenario="control-hazard" aria-pressed="false">Branch Prediction</button>' +
        '<button type="button" class="lab-chip" data-cpu-scenario="cache-locality" aria-pressed="false">L1 / L2 / DRAM Cache</button>' +
      '</div>' +
      '<button type="button" class="btn btn-secondary" id="cpu3d-opt-toggle" aria-pressed="true">Forwarding: ON</button>' +
    '</div>' +
    '<div class="lab3d-stage" data-testid="cpu3d-stage">' +
      '<div class="lab3d-hud-top">' +
        '<span class="lab3d-hud-title" id="cpu3d-hud-title">RAW Data Hazard</span>' +
        '<span class="lab3d-hud-sep" aria-hidden="true">&middot;</span>' +
        '<span class="lab3d-hud-step" id="cpu3d-hud-cycle">Cycle 1 / 8</span>' +
      '</div>' +
      '<div class="lab3d-mount" id="cpu3d-canvas-mount"></div>' +
      '<div class="lab3d-dock-wrap" id="cpu3d-dock-wrap">' +
        '<button type="button" class="lab3d-dock-toggle" id="cpu3d-dock-toggle" aria-expanded="true">Hide Controls</button>' +
        '<div class="lab3d-dock" id="cpu3d-dock">' +
          '<div class="lab3d-dock-group">' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="cpu3d-prev">Prev</button>' +
            '<button type="button" class="btn btn-primary lab3d-btn-sm" id="cpu3d-play">Play</button>' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="cpu3d-next">Next</button>' +
            '<button type="button" class="btn btn-ghost lab3d-btn-sm" id="cpu3d-reset">Reset</button>' +
          '</div>' +
          '<label class="lab3d-slider-label" for="cpu3d-explode">' +
            '<span>Die Lift: <strong id="cpu3d-explode-val">0%</strong></span>' +
            '<input type="range" id="cpu3d-explode" min="0" max="100" value="0" />' +
          '</label>' +
          '<div class="lab3d-dock-group" role="group" aria-label="CPU camera presets">' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-cpu-cam="die">Die Overview</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-cpu-cam="pipeline">Pipeline</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-cpu-cam="cache">Cache Deck</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" id="cpu3d-labels-toggle" aria-pressed="true">Labels: ON</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="lab-status" id="cpu3d-status" role="status" aria-live="polite"></div>' +
    '<div class="lab3d-inspect-bar" id="cpu3d-inspect">Click any 3D Pipeline Chamber (IF, ID, EX, MEM, WB) or Cache Bank (L1, L2, DRAM) to inspect latency and hardware role.</div>' +
    '<div class="lab-split">' +
      '<div class="lab-subcard">' +
        '<h3 class="lab-subcard-title" id="cpu3d-table-title">Live Cycle / Access Telemetry</h3>' +
        '<div class="table-wrap" id="cpu3d-telemetry"></div>' +
      '</div>' +
      '<div class="lab-subcard">' +
        '<h3 class="lab-subcard-title" id="cpu3d-lesson-title">Guided Lesson</h3>' +
        '<p class="lab-lesson-summary" id="cpu3d-lesson-summary"></p>' +
        '<ul class="lab-lesson-list" id="cpu3d-lesson-list"></ul>' +
      '</div>' +
    '</div>' +
    '<div id="cpu3d-check-slot"></div>';

  const mountEl = panel.querySelector('#cpu3d-canvas-mount');
  const viewport = createStudioViewport(mountEl, {
    ariaLabel: '3D CPU 5-Stage Pipeline and Cache Hierarchy viewport',
    cameraPos: [0.2, 6.8, 11.6],
    target: [0, 0.55, 0.15],
    minDistance: 4.5,
    maxDistance: 22
  });

  const dieGroup = new THREE.Group();
  const dynamicGroup = new THREE.Group();
  const stageSlots = {};
  const cacheSlots = {};
  let bypassTube = null;
  let pulseBeads = [];

  if (viewport) {
    viewport.scene.add(dieGroup);
    viewport.scene.add(dynamicGroup);

    // Sculpted Motherboard / Silicon Interposer Substrate (grounded y=0)
    const pcb = new THREE.Mesh(
      new THREE.BoxGeometry(11.6, 0.24, 6.2),
      new THREE.MeshStandardMaterial({ color: sceneColors.neutralDeep, roughness: 0.65, metalness: 0.22 })
    );
    pcb.position.y = 0.12;
    pcb.receiveShadow = true;
    pcb.castShadow = true;
    dieGroup.add(pcb);

    // Metallic bevel frame around silicon board
    const frameMat = new THREE.MeshStandardMaterial({ color: sceneColors.neutralMid, roughness: 0.24, metalness: 0.85 });
    const railF = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.09, 0.16), frameMat);
    railF.position.set(0, 0.26, 3.06);
    dieGroup.add(railF);
    const railB = railF.clone();
    railB.position.z = -3.06;
    dieGroup.add(railB);

    const shadow = createContactShadowDisc(6.4);
    shadow.position.y = 0.015;
    dieGroup.add(shadow);

    // 5 Pipeline Stages across front track (z = 1.15)
    const stageMeta = [
      { id: 'IF', title: 'IF: Fetch', sub: 'PC -> I-Cache', desc: 'Fetches next 32-bit instruction word from L1 Instruction Cache using Program Counter (PC).' },
      { id: 'ID', title: 'ID: Decode', sub: 'Reg File Read', desc: 'Decodes opcode and reads source registers (Rs, Rt) from the Register File.' },
      { id: 'EX', title: 'EX: Execute', sub: 'ALU / Branch', desc: 'Runs ALU arithmetic, computes effective memory addresses, and evaluates branch conditions.' },
      { id: 'MEM', title: 'MEM: Memory', sub: 'D-Cache R/W', desc: 'Reads or writes data memory through the L1 Data Cache for LW/SW instructions.' },
      { id: 'WB', title: 'WB: Writeback', sub: 'Commit Reg', desc: 'Commits final ALU or loaded result back into the destination register.' }
    ];

    const pickables = [];
    for (let i = 0; i < stageMeta.length; i++) {
      const m = stageMeta[i];
      const x = -4.2 + i * 2.1;
      const slab = createCompositeSlab({
        width: 1.75,
        height: 0.68,
        depth: 1.85,
        bodyColor: sceneColors.neutralDeep,
        accentColor: sceneColors.primary,
        title: m.title,
        subtitle: m.sub,
        labelBg: sceneColors.neutralDeep,
        labelAccent: sceneColors.primary,
        anisotropy: viewport.maxAnisotropy,
        inspect: {
          title: m.title,
          detail: m.desc
        }
      });
      slab.position.set(x, 0.24, 1.15);
      dieGroup.add(slab);
      stageSlots[m.id] = { x, z: 1.15, mesh: slab };
      pickables.push(slab);
    }

    // 3 Cache Hierarchy Banks across rear deck (z = -1.65)
    const cacheMeta = [
      { id: 'L1', x: -3.2, w: 2.3, body: sceneColors.tealDeep, accent: sceneColors.tealLight, title: 'L1 Cache (32KB)', sub: '4 cycles', desc: 'Fastest on-core SRAM cache (4 cycles). Holds contiguous 64-byte cache lines.' },
      { id: 'L2', x: 0.0, w: 2.8, body: sceneColors.primaryDeep, accent: sceneColors.primaryLight, title: 'L2 Cache (256KB)', sub: '14 cycles', desc: 'Unified per-core mid-level cache (~14 cycles) backing L1 misses.' },
      { id: 'DRAM', x: 3.4, w: 3.1, body: sceneColors.orangeDeep, accent: sceneColors.orangeLight, title: 'Main DRAM (GBs)', sub: '100+ cycles', desc: 'Off-chip dynamic RAM (~100-200 cycles). High latency penalty when spatial locality fails.' }
    ];
    const cacheLift = 0.9;
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(10.2, cacheLift, 2.0),
      new THREE.MeshStandardMaterial({ color: sceneColors.neutralMid, roughness: 0.6, metalness: 0.2 })
    );
    deck.position.set(0.3, 0.24 + cacheLift / 2, -1.65);
    deck.receiveShadow = true;
    dieGroup.add(deck);
    for (let i = 0; i < cacheMeta.length; i++) {
      const c = cacheMeta[i];
      const slab = createCompositeSlab({
        width: c.w,
        height: 0.78,
        depth: 1.7,
        bodyColor: c.body,
        accentColor: c.accent,
        title: c.title,
        subtitle: c.sub,
        labelBg: sceneColors.neutralDeep,
        labelAccent: '#' + c.accent.toString(16).padStart(6, '0'),
        anisotropy: viewport.maxAnisotropy,
        inspect: {
          title: c.title,
          detail: c.desc
        }
      });
      slab.position.set(c.x, 0.24 + cacheLift, -1.65);
      dieGroup.add(slab);
      cacheSlots[c.id] = { x: c.x, z: -1.65, mesh: slab };
      pickables.push(slab);
    }

    // Copper Forwarding Bypass Arch (MEM -> EX)
    bypassTube = createCurvedTube(
      new THREE.Vector3(stageSlots.MEM.x, 1.05, 1.15),
      new THREE.Vector3(stageSlots.EX.x, 1.05, 1.15),
      { color: sceneColors.amber, arcHeight: 1.55, radius: 0.065, emissiveIntensity: 0.55 }
    );
    bypassTube.visible = false;
    dieGroup.add(bypassTube);

    viewport.setInteractables(pickables, (info) => {
      panel.querySelector('#cpu3d-inspect').innerHTML =
        `<strong>${L.esc(info.title)}:</strong> ${L.esc(info.detail)}`;
    });

    viewport.onUpdate((dt, elapsed) => {
      let animating = false;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        exploded = targetExploded;
      } else if (Math.abs(exploded - targetExploded) > 0.002) {
        exploded = THREE.MathUtils.damp(exploded, targetExploded, 8, dt);
        animating = true;
      } else {
        exploded = targetExploded;
      }

      // Gently lift pipeline stages & cache banks with Die Lift slider
      Object.values(stageSlots).forEach((s) => {
        s.mesh.position.y = 0.24 + exploded * 0.75;
      });
      Object.values(cacheSlots).forEach((c) => {
        c.mesh.position.y = 0.24 + cacheLift + exploded * 1.15;
      });
      dynamicGroup.position.y = exploded * 0.75;

      for (let i = 0; i < pulseBeads.length; i++) {
        const b = pulseBeads[i];
        const t = (elapsed * 0.65 + b.phase) % 1;
        b.curve.getPoint(t, b.mesh.position);
        animating = true;
      }

      return animating;
    });
  }

  function getSchedule() {
    return computePipelineSchedule(scenarioId, { forwarding, predictTaken, rowMajor });
  }

  function rebuild3d(sched) {
    if (!viewport) return;
    clearGroup(dynamicGroup);
    pulseBeads = [];

    // Reset cache glow
    Object.values(cacheSlots).forEach((c) => {
      c.mesh.userData.trimMat.emissiveIntensity = 0.1;
    });
    Object.values(stageSlots).forEach((s) => {
      s.mesh.userData.trimMat.emissiveIntensity = 0.1;
    });

    const labels = [];
    const buildCacheLabels = (activeTier, accessCoord) => {
      const specs = [
        { id: 'L1', name: 'L1 Cache', lat: '4 cyc' },
        { id: 'L2', name: 'L2 Cache', lat: '14 cyc' },
        { id: 'DRAM', name: 'Main DRAM', lat: '100 cyc' }
      ];
      for (const s of specs) {
        const slot = cacheSlots[s.id];
        const hit = activeTier === s.id;
        labels.push({
          title: `${s.name} · ${s.lat}`,
          sub: hit && accessCoord ? `ACTIVE: ${accessCoord}` : (s.id === 'L1' ? '32 KB SRAM' : s.id === 'L2' ? '256 KB' : 'Off-Chip'),
          tone: hit ? (s.id === 'L1' ? 'ok' : s.id === 'L2' ? 'active' : 'danger') : 'default',
          compact: true,
          object: slot.mesh,
          offsetY: 1.48,
          inspect: slot.mesh.userData.inspect
        });
      }
    };

    if (scenarioId === 'cache-locality') {
      bypassTube.visible = false;
      const access = sched.accesses[Math.min(cycleIdx, sched.accesses.length - 1)];
      const targetCache = cacheSlots[access.tier];
      if (targetCache) {
        targetCache.mesh.userData.trimMat.emissiveIntensity = 0.9;
      }

      // Create 3D request beam from MEM stage straight to active cache bank (L1, L2, or DRAM)
      const beamColor = access.tier === 'L1' ? sceneColors.teal : access.tier === 'L2' ? sceneColors.primary : sceneColors.orange;
      const start = new THREE.Vector3(stageSlots.MEM.x, 1.0, 1.15);
      const end = new THREE.Vector3(targetCache.x, 1.95, -1.65);
      const tube = createCurvedTube(start, end, { color: beamColor, arcHeight: 1.35, radius: 0.075 });
      dynamicGroup.add(tube);

      const bead = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 14, 14),
        new THREE.MeshStandardMaterial({ color: sceneColors.white, emissive: new THREE.Color(beamColor), emissiveIntensity: 0.9 })
      );
      dynamicGroup.add(bead);
      pulseBeads.push({ mesh: bead, curve: tube.userData.curve, phase: 0 });

      // Floating 4x4 matrix element beacon above MEM stage
      const pill = createCompositeSlab({
        width: 1.65,
        height: 0.48,
        depth: 1.15,
        bodyColor: beamColor,
        accentColor: sceneColors.white,
        glow: true,
        title: access.coord,
        subtitle: `${access.tier} (${access.latency} cyc)`,
        labelBg: sceneColors.neutralDeep,
        labelAccent: '#' + beamColor.toString(16).padStart(6, '0'),
        anisotropy: viewport.maxAnisotropy
      });
      pill.position.set(stageSlots.MEM.x, 1.05, 1.15);
      dynamicGroup.add(pill);

      buildCacheLabels(access.tier, access.coord);
      for (const st of PIPELINE_STAGES) {
        const slot = stageSlots[st];
        const isMem = st === 'MEM';
        labels.push({
          title: isMem ? `MEM: ${access.coord}` : st,
          sub: isMem ? `${access.tier} (${access.latency} cyc)` : 'Idle',
          tone: isMem ? (access.tier === 'L1' ? 'ok' : access.tier === 'L2' ? 'active' : 'danger') : 'default',
          compact: true,
          object: slot.mesh,
          offsetY: isMem ? 1.05 : 0.62,
          inspect: slot.mesh.userData.inspect
        });
      }
      viewport.setLabels(labels);
      viewport.setContinuous(true);
      viewport.requestRender();
      return;
    }

    // Pipeline mode (data-hazard or control-hazard)
    const cyc = sched.cycles[Math.min(cycleIdx, sched.cycles.length - 1)];
    bypassTube.visible = Boolean(cyc.bypassActive);
    if (cyc.bypassActive) {
      const bead = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 14, 14),
        new THREE.MeshStandardMaterial({ color: sceneColors.white, emissive: new THREE.Color(sceneColors.amber), emissiveIntensity: 0.95 })
      );
      dynamicGroup.add(bead);
      pulseBeads.push({ mesh: bead, curve: bypassTube.userData.curve, phase: 0 });
    }

    for (let i = 0; i < PIPELINE_STAGES.length; i++) {
      const st = PIPELINE_STAGES[i];
      const instr = cyc.active[st];
      const slot = stageSlots[st];
      if (!instr) continue;

      slot.mesh.userData.trimMat.emissiveIntensity = 0.7;
      const colorNum = sceneColors[instr.color];
      const packet = createCompositeSlab({
        width: 1.52,
        height: 0.56,
        depth: 1.35,
        bodyColor: colorNum,
        accentColor: sceneColors.neutralLight,
        glow: true,
        title: `${instr.id}: ${instr.text.split(' ')[0]}`,
        subtitle: instr.text.slice(0, 18),
        labelBg: sceneColors.neutralDeep,
        labelAccent: colorNum,
        anisotropy: viewport.maxAnisotropy
      });
      packet.position.set(slot.x, 1.02, slot.z);
      dynamicGroup.add(packet);
    }

    // Show red stall / flush barrier cube if stalled
    if (cyc.stallActive) {
      const stallSlab = createCompositeSlab({
        width: 1.5,
        height: 0.62,
        depth: 1.3,
        bodyColor: sceneColors.redDeep,
        accentColor: sceneColors.redLight,
        glow: true,
        title: scenarioId === 'control-hazard' ? 'FLUSH!' : 'STALL',
        subtitle: 'NOP Bubble',
        labelBg: sceneColors.redDeep,
        labelAccent: sceneColors.redLight,
        anisotropy: viewport.maxAnisotropy
      });
      stallSlab.position.set(stageSlots.EX.x, 1.06, stageSlots.EX.z);
      dynamicGroup.add(stallSlab);
    }

    buildCacheLabels(null, null);
    for (let i = 0; i < PIPELINE_STAGES.length; i++) {
      const st = PIPELINE_STAGES[i];
      const instr = cyc.active[st];
      const slot = stageSlots[st];
      const isStalledEx = cyc.stallActive && st === 'EX';
      labels.push({
        title: isStalledEx ? `EX: ${scenarioId === 'control-hazard' ? 'FLUSH' : 'STALL'}` : (instr ? `${st}: ${instr.id}` : st),
        sub: isStalledEx ? 'NOP Bubble' : (instr ? instr.text.split(' ')[0] : 'Ready'),
        tone: isStalledEx ? 'danger' : (cyc.bypassActive && (st === 'EX' || st === 'MEM')) ? 'warn' : instr ? 'active' : 'default',
        compact: true,
        object: slot.mesh,
        offsetY: (instr || isStalledEx) ? 1.02 : 0.62,
        inspect: slot.mesh.userData.inspect
      });
    }

    viewport.setLabels(labels);
    viewport.setContinuous(pulseBeads.length > 0);
    viewport.requestRender();
  }

  function renderUI() {
    const sched = getSchedule();
    const lesson = CPU_LESSONS[scenarioId];
    const total = scenarioId === 'cache-locality' ? sched.accesses.length : sched.cycles.length;
    if (cycleIdx >= total) cycleIdx = total - 1;

    panel.querySelector('#cpu3d-hud-title').textContent = sched.title;
    panel.querySelector('#cpu3d-hud-cycle').textContent =
      scenarioId === 'cache-locality'
        ? `Access ${cycleIdx + 1} / ${total}`
        : `Cycle ${cycleIdx + 1} / ${total}`;

    const optBtn = panel.querySelector('#cpu3d-opt-toggle');
    if (scenarioId === 'data-hazard') {
      optBtn.textContent = `Forwarding: ${forwarding ? 'ON' : 'OFF'}`;
      optBtn.setAttribute('aria-pressed', forwarding ? 'true' : 'false');
      panel.querySelector('#cpu3d-metric-primary').textContent =
        `CPI: ${sched.cpi} | Total: ${sched.totalCycles} cycles | Stalls: ${sched.stalls}`;
    } else if (scenarioId === 'control-hazard') {
      optBtn.textContent = `Predict Branch: ${predictTaken ? 'Taken (Hit)' : 'Not Taken (Miss)'}`;
      optBtn.setAttribute('aria-pressed', predictTaken ? 'true' : 'false');
      panel.querySelector('#cpu3d-metric-primary').textContent =
        `CPI: ${sched.cpi} | Total: ${sched.totalCycles} cycles | Flushes: ${sched.flushes}`;
    } else {
      optBtn.textContent = `Traversal: ${rowMajor ? 'Row-Major mat[r][c]' : 'Column-Major mat[c][r]'}`;
      optBtn.setAttribute('aria-pressed', rowMajor ? 'true' : 'false');
      panel.querySelector('#cpu3d-metric-primary').textContent =
        `L1 Hit Rate: ${sched.l1HitRatePct}% | Total Latency: ${sched.totalLatency} cycles`;
    }

    const statusEl = panel.querySelector('#cpu3d-status');
    if (scenarioId === 'cache-locality') {
      const acc = sched.accesses[cycleIdx];
      statusEl.className = 'lab-status' + (acc.tier === 'DRAM' ? ' is-ub' : acc.tier === 'L1' ? ' is-ok' : ' is-note');
      statusEl.innerHTML =
        `<strong>${L.esc(acc.coord)} -> ${acc.tier} (${acc.latency} cycles):</strong> ` +
        (acc.tier === 'L1'
          ? 'Spatial locality hit! Neighboring matrix elements were already pulled into L1.'
          : acc.tier === 'L2'
            ? 'Evicted from L1 due to stride; fetched from L2 cache (14 cycles).'
            : 'Cold or conflict miss! Fetched full cache line from off-chip DRAM (100 cycles).');

      panel.querySelector('#cpu3d-telemetry').innerHTML =
        '<table><thead><tr><th>Step</th><th>Element</th><th>Tier</th><th>Latency</th></tr></thead><tbody>' +
        sched.accesses.slice(0, 8).map((a, idx) =>
          `<tr class="${idx === cycleIdx ? 'is-active' : ''}"><td>${a.step}</td><td><code>${L.esc(a.coord)}</code></td><td>${a.tier}</td><td>${a.latency} cyc</td></tr>`
        ).join('') +
        '</tbody></table>';
    } else {
      const cyc = sched.cycles[cycleIdx];
      statusEl.className = 'lab-status' + (cyc.stallActive ? ' is-ub' : cyc.bypassActive ? ' is-ok' : '');
      const activeList = PIPELINE_STAGES
        .filter((st) => cyc.active[st])
        .map((st) => `${st}=${cyc.active[st].id}`)
        .join(', ');
      statusEl.innerHTML =
        `<strong>Cycle ${cyc.cycle}:</strong> ${L.esc(activeList || 'Draining')}. ` +
        (cyc.stallActive
          ? 'Hazard stall/flush bubble inserted! Toggle the hardware optimization button to compare.'
          : cyc.bypassActive
            ? 'EX-to-EX forwarding bypass bus active: zero stall cycles!'
            : 'Instructions advance smoothly across all 5 pipeline stages.');

      panel.querySelector('#cpu3d-telemetry').innerHTML =
        '<table><thead><tr><th>Instr</th><th>Operation</th><th>Stage Now</th></tr></thead><tbody>' +
        sched.instructions.map((ins) => {
          const st = PIPELINE_STAGES.find((s) => cyc.active[s] && cyc.active[s].id === ins.id) || '-';
          return `<tr class="${st !== '-' ? 'is-active' : ''}"><td><strong>${ins.id}</strong></td><td><code>${L.esc(ins.text)}</code></td><td>${st}</td></tr>`;
        }).join('') +
        '</tbody></table>';
    }

    panel.querySelector('#cpu3d-lesson-title').textContent = lesson.title;
    panel.querySelector('#cpu3d-lesson-summary').textContent = lesson.summary;
    panel.querySelector('#cpu3d-lesson-list').innerHTML = lesson.takeaways
      .map((t) => `<li>${L.esc(t)}</li>`)
      .join('');

    panel.querySelector('#cpu3d-prev').disabled = cycleIdx === 0;
    panel.querySelector('#cpu3d-next').disabled = cycleIdx >= total - 1;
    panel.querySelector('#cpu3d-play').textContent = playing ? 'Pause' : 'Play';

    panel.querySelectorAll('[data-cpu-scenario]').forEach((b) => {
      b.setAttribute('aria-pressed', b.getAttribute('data-cpu-scenario') === scenarioId ? 'true' : 'false');
    });

    helpers.renderConceptCheck(panel.querySelector('#cpu3d-check-slot'), `cpu3d-${scenarioId}`, lesson.check);
    rebuild3d(sched);
  }

  function stopPlay() {
    playing = false;
    if (playTimer) {
      window.clearInterval(playTimer);
      playTimer = null;
    }
    const btn = panel.querySelector('#cpu3d-play');
    if (btn) btn.textContent = 'Play';
  }

  panel.addEventListener('click', (ev) => {
    const scBtn = ev.target.closest('[data-cpu-scenario]');
    if (scBtn) {
      stopPlay();
      scenarioId = scBtn.getAttribute('data-cpu-scenario');
      cycleIdx = 0;
      playTone(480, 0.05, 'triangle', 0.03);
      renderUI();
      return;
    }
    const camBtn = ev.target.closest('[data-cpu-cam]');
    if (camBtn && viewport) {
      const p = camBtn.getAttribute('data-cpu-cam');
      if (p === 'die') viewport.flyTo([0.2, 6.4, 10.8], [0, 0.9, -0.3]);
      else if (p === 'pipeline') viewport.flyTo([0, 3.8, 7.6], [0, 0.9, 1.15]);
      else if (p === 'cache') viewport.flyTo([0, 4.4, -7.8], [0, 0.9, -1.65]);
    }
  });

  panel.querySelector('#cpu3d-opt-toggle').addEventListener('click', () => {
    stopPlay();
    if (scenarioId === 'data-hazard') forwarding = !forwarding;
    else if (scenarioId === 'control-hazard') predictTaken = !predictTaken;
    else rowMajor = !rowMajor;
    cycleIdx = Math.min(cycleIdx, 2);
    playTone(540, 0.05, 'sine', 0.03);
    renderUI();
  });

  panel.querySelector('#cpu3d-prev').addEventListener('click', () => {
    stopPlay();
    if (cycleIdx > 0) {
      cycleIdx--;
      renderUI();
    }
  });

  panel.querySelector('#cpu3d-next').addEventListener('click', () => {
    stopPlay();
    const sched = getSchedule();
    const total = scenarioId === 'cache-locality' ? sched.accesses.length : sched.cycles.length;
    if (cycleIdx < total - 1) {
      cycleIdx++;
      playTone(420 + cycleIdx * 20, 0.04, 'sine', 0.03);
      renderUI();
    }
  });

  panel.querySelector('#cpu3d-play').addEventListener('click', () => {
    if (playing) {
      stopPlay();
      return;
    }
    const sched = getSchedule();
    const total = scenarioId === 'cache-locality' ? sched.accesses.length : sched.cycles.length;
    if (cycleIdx >= total - 1) cycleIdx = 0;
    playing = true;
    renderUI();
    playTimer = window.setInterval(() => {
      const s = getSchedule();
      const maxSteps = scenarioId === 'cache-locality' ? s.accesses.length : s.cycles.length;
      if (cycleIdx < maxSteps - 1) {
        cycleIdx++;
        renderUI();
      } else {
        stopPlay();
      }
    }, 1150);
  });

  panel.querySelector('#cpu3d-reset').addEventListener('click', () => {
    stopPlay();
    cycleIdx = 0;
    targetExploded = 0;
    panel.querySelector('#cpu3d-explode').value = '0';
    panel.querySelector('#cpu3d-explode-val').textContent = '0%';
    if (viewport) viewport.flyTo([0.2, 6.4, 10.8], [0, 0.9, -0.3]);
    renderUI();
  });

  panel.querySelector('#cpu3d-explode').addEventListener('input', (ev) => {
    const val = Number(ev.target.value) || 0;
    targetExploded = val / 100;
    panel.querySelector('#cpu3d-explode-val').textContent = `${val}%`;
    if (viewport) viewport.requestRender();
  });

  panel.querySelector('#cpu3d-labels-toggle').addEventListener('click', (ev) => {
    if (!viewport) return;
    const next = !viewport.areLabelsVisible();
    viewport.setLabelsVisible(next);
    ev.target.setAttribute('aria-pressed', next ? 'true' : 'false');
    ev.target.textContent = next ? 'Labels: ON' : 'Labels: OFF';
  });

  const toggleDock = () => {
    dockCollapsed = !dockCollapsed;
    panel.querySelector('#cpu3d-dock-wrap').classList.toggle('is-collapsed', dockCollapsed);
    const btn = panel.querySelector('#cpu3d-dock-toggle');
    btn.setAttribute('aria-expanded', dockCollapsed ? 'false' : 'true');
    btn.textContent = dockCollapsed ? 'Show Controls' : 'Hide Controls';
  };
  panel.querySelector('#cpu3d-dock-toggle').addEventListener('click', toggleDock);

  renderUI();

  return {
    setVisible(vis) {
      if (!vis) stopPlay();
      if (viewport) viewport.setActive(vis);
    },
    toggleDock,
    selectScenario(id) {
      if (CPU_LESSONS[id]) {
        stopPlay();
        scenarioId = id;
        cycleIdx = 0;
        renderUI();
      }
    }
  };
}
