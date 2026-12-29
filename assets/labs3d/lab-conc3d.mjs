/* ==========================================================================
   Lab J: 3D C++ Multithreading, Mutex Locks & Deadlock Simulator (Three.js)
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
import { CONCURRENCY_SCENARIOS, getConcurrencyTrace } from './sim-logic.mjs';

export function initConc3dLab(panel, helpers) {
  const L = window.mcqLabs;
  let scenarioId = 'race';
  let modeId = 'unsafe';
  let stepIdx = 0;
  let playing = false;
  let playTimer = null;
  let dockCollapsed = false;

  panel.innerHTML =
    '<div class="lab-panel-head">' +
      '<div>' +
        '<span class="kicker">Lab J &middot; C++20 Concurrency &amp; Synchronization</span>' +
        '<h2>C++ Multithreading, Mutexes &amp; Deadlocks</h2>' +
      '</div>' +
      '<div class="lab-meta-inline">' +
        '<span id="conc3d-metric">Counter: 0 &middot; Status: Ready</span>' +
      '</div>' +
    '</div>' +
    '<p class="lab-guide">' +
      '<strong>How to explore:</strong> Compare unsynchronized C++ data races and AB-BA circular-wait deadlocks against <code>std::mutex</code>, <code>std::atomic</code>, <code>std::scoped_lock</code>, and <code>std::condition_variable</code>.' +
    '</p>' +
    '<div class="lab-controls">' +
      '<div class="lab-preset-row" role="group" aria-label="Concurrency scenarios">' +
        Object.values(CONCURRENCY_SCENARIOS).map((sc) =>
          `<button type="button" class="lab-chip" data-conc-scenario="${sc.id}" aria-pressed="${sc.id === scenarioId ? 'true' : 'false'}">${L.esc(sc.label)}</button>`
        ).join('') +
      '</div>' +
      '<div class="lab-preset-row" id="conc3d-modes" role="group" aria-label="Synchronization mode"></div>' +
    '</div>' +
    '<div class="lab3d-stage" data-testid="conc3d-stage">' +
      '<div class="lab3d-hud-top">' +
        '<span class="lab3d-hud-title" id="conc3d-hud-title">Data Race vs Mutex</span>' +
        '<span class="lab3d-hud-sep" aria-hidden="true">&middot;</span>' +
        '<span class="lab3d-hud-step" id="conc3d-hud-step">Step 1 / 4</span>' +
      '</div>' +
      '<div class="lab3d-mount" id="conc3d-canvas-mount"></div>' +
      '<div class="lab3d-dock-wrap" id="conc3d-dock-wrap">' +
        '<button type="button" class="lab3d-dock-toggle" id="conc3d-dock-toggle" aria-expanded="true">Hide Controls</button>' +
        '<div class="lab3d-dock" id="conc3d-dock">' +
          '<div class="lab3d-dock-group">' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="conc3d-prev">Prev</button>' +
            '<button type="button" class="btn btn-primary lab3d-btn-sm" id="conc3d-play">Play</button>' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="conc3d-next">Next</button>' +
            '<button type="button" class="btn btn-ghost lab3d-btn-sm" id="conc3d-reset">Reset</button>' +
          '</div>' +
          '<div class="lab3d-dock-group" role="group" aria-label="Concurrency camera presets">' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-conc-cam="overview">Overview</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-conc-cam="locks">Lock Gates</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-conc-cam="shared">Shared State</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" id="conc3d-labels-toggle" aria-pressed="true">Labels: ON</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="lab-status" id="conc3d-status" role="status" aria-live="polite"></div>' +
    '<div class="lab3d-inspect-bar" id="conc3d-inspect">Click any CPU Thread Core, Mutex Gate, or Shared Memory block to inspect lock ownership and memory visibility.</div>' +
    '<div class="lab-split">' +
      '<div class="lab-subcard">' +
        '<h3 class="lab-subcard-title">Synchronized C++20 Code</h3>' +
        '<div id="conc3d-code"></div>' +
      '</div>' +
      '<div class="lab-subcard">' +
        '<h3 class="lab-subcard-title" id="conc3d-lesson-title">Guided Lesson</h3>' +
        '<p class="lab-lesson-summary" id="conc3d-lesson-summary"></p>' +
        '<ul class="lab-lesson-list" id="conc3d-lesson-list"></ul>' +
      '</div>' +
    '</div>' +
    '<div id="conc3d-check-slot"></div>';

  const mountEl = panel.querySelector('#conc3d-canvas-mount');
  const viewport = createStudioViewport(mountEl, {
    ariaLabel: '3D C++ Multithreading, Mutex Locks and Deadlock Simulator viewport',
    cameraPos: [0, 6.4, 10.6],
    target: [0, 0.85, 0.25],
    minDistance: 4.5,
    maxDistance: 21
  });

  const staticGroup = new THREE.Group();
  const dynamicGroup = new THREE.Group();
  let pulseBeads = [];

  if (viewport) {
    viewport.scene.add(staticGroup);
    viewport.scene.add(dynamicGroup);

    // Architectural multi-core platform
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(11.0, 0.24, 5.8),
      new THREE.MeshStandardMaterial({ color: sceneColors.neutralDeep, roughness: 0.68, metalness: 0.24 })
    );
    base.position.y = 0.12;
    base.receiveShadow = true;
    base.castShadow = true;
    staticGroup.add(base);

    const railMat = new THREE.MeshStandardMaterial({ color: sceneColors.primary, roughness: 0.24, metalness: 0.78 });
    const railF = new THREE.Mesh(new THREE.BoxGeometry(11.15, 0.08, 0.14), railMat);
    railF.position.set(0, 0.26, 2.86);
    staticGroup.add(railF);
    const railB = railF.clone();
    railB.position.z = -2.86;
    staticGroup.add(railB);

    const shadow = createContactShadowDisc(6.2);
    shadow.position.y = 0.015;
    staticGroup.add(shadow);

    viewport.onUpdate((dt, elapsed) => {
      let animating = false;
      for (let i = 0; i < pulseBeads.length; i++) {
        const b = pulseBeads[i];
        const t = (elapsed * 0.65 + b.phase) % 1;
        b.curve.getPoint(t, b.mesh.position);
        animating = true;
      }
      return animating;
    });
  }

  function rebuild3d(trace) {
    if (!viewport) return;
    clearGroup(dynamicGroup);
    pulseBeads = [];
    const pickables = [];
    const labels = [];

    const st = trace.steps[stepIdx];
    const anchors = {
      t1: new THREE.Vector3(-3.8, 0.24, 0.45),
      t2: new THREE.Vector3(3.8, 0.24, 0.45),
      lockA: scenarioId === 'deadlock' ? new THREE.Vector3(-1.35, 0.24, 1.55) : new THREE.Vector3(0, 0.24, 1.55),
      lockB: new THREE.Vector3(1.35, 0.24, 1.55),
      mem: new THREE.Vector3(0, 0.24, -1.5)
    };

    const t1Danger = st.deadlocked || (st.hazard && /Loaded|Stored|Overwrote|Wants|FROZEN/i.test(st.t1));
    const t2Danger = st.deadlocked || (st.hazard && /Loaded|Stored|Overwrote|Wants|FROZEN/i.test(st.t2));
    const t1Ok = /HOLDS|Done|Push|fetch_add|count =/i.test(st.t1);
    const t2Ok = /HOLDS|Done|Pop|Processed|fetch_add/i.test(st.t2);

    // Thread 1 Core
    const t1Title = scenarioId === 'ringbuf' ? 'Producer Thread' : 'Thread T1 (Core 0)';
    const t1Slab = createCompositeSlab({
      width: 2.15,
      height: 1.05,
      depth: 1.85,
      bodyColor: t1Danger ? sceneColors.redDeep : t1Ok ? sceneColors.tealDeep : sceneColors.primary,
      accentColor: t1Danger ? sceneColors.redLight : t1Ok ? sceneColors.tealLight : sceneColors.primaryLight,
      glow: true,
      title: t1Title,
      subtitle: st.t1,
      labelBg: t1Danger ? sceneColors.redDeep : sceneColors.neutralDeep,
      labelAccent: t1Danger ? sceneColors.redLight : t1Ok ? sceneColors.tealLight : sceneColors.primaryLight,
      anisotropy: viewport.maxAnisotropy,
      inspect: {
        title: t1Title,
        detail: `Current state: ${st.t1}. Executes concurrently on hardware Core 0 with its own private register file.`
      }
    });
    t1Slab.position.copy(anchors.t1);
    dynamicGroup.add(t1Slab);
    pickables.push(t1Slab);
    labels.push({
      title: scenarioId === 'ringbuf' ? 'Producer (T1)' : 'Thread T1',
      sub: st.t1,
      tone: t1Danger ? 'danger' : t1Ok ? 'ok' : 'active',
      object: t1Slab,
      offsetY: 1.18,
      inspect: t1Slab.userData.inspect
    });

    // Thread 2 Core
    const t2Title = scenarioId === 'ringbuf' ? 'Consumer Thread' : 'Thread T2 (Core 1)';
    const t2Warn = /BLOCKED|Sleeping|Waiting/i.test(st.t2);
    const t2Slab = createCompositeSlab({
      width: 2.15,
      height: 1.05,
      depth: 1.85,
      bodyColor: t2Danger ? sceneColors.redDeep : t2Warn ? sceneColors.amberDeep : t2Ok ? sceneColors.tealDeep : sceneColors.primary,
      accentColor: t2Danger ? sceneColors.redLight : t2Warn ? sceneColors.amberLight : t2Ok ? sceneColors.tealLight : sceneColors.primaryLight,
      glow: true,
      title: t2Title,
      subtitle: st.t2,
      labelBg: t2Danger ? sceneColors.redDeep : sceneColors.neutralDeep,
      labelAccent: t2Danger ? sceneColors.redLight : t2Warn ? sceneColors.amberLight : t2Ok ? sceneColors.tealLight : sceneColors.primaryLight,
      anisotropy: viewport.maxAnisotropy,
      inspect: {
        title: t2Title,
        detail: `Current state: ${st.t2}. Executes concurrently on hardware Core 1.`
      }
    });
    t2Slab.position.copy(anchors.t2);
    dynamicGroup.add(t2Slab);
    pickables.push(t2Slab);
    labels.push({
      title: scenarioId === 'ringbuf' ? 'Consumer (T2)' : 'Thread T2',
      sub: st.t2,
      tone: t2Danger ? 'danger' : t2Warn ? 'warn' : t2Ok ? 'ok' : 'active',
      object: t2Slab,
      offsetY: 1.18,
      inspect: t2Slab.userData.inspect
    });

    // Mutex Lock Gate(s)
    if (scenarioId === 'deadlock') {
      const lockA = createCompositeSlab({
        width: 1.75,
        height: 0.9,
        depth: 1.35,
        bodyColor: st.deadlocked ? sceneColors.redDeep : sceneColors.pinkDeep,
        accentColor: st.deadlocked ? sceneColors.redLight : sceneColors.pinkLight,
        glow: true,
        title: 'Mutex A (mtxA)',
        subtitle: st.deadlocked ? 'DEADLOCK' : st.lock,
        labelBg: st.deadlocked ? sceneColors.redDeep : sceneColors.pinkDeep,
        labelAccent: st.deadlocked ? sceneColors.redLight : sceneColors.pinkLight,
        anisotropy: viewport.maxAnisotropy,
        inspect: {
          title: 'std::mutex mtxA',
          detail: st.deadlocked
            ? 'Held by Thread T1 while Thread T2 blocks forever waiting for it.'
            : 'Synchronizes access to Account A. Acquire with std::scoped_lock(mtxA, mtxB) to avoid circular wait.'
        }
      });
      lockA.position.copy(anchors.lockA);
      dynamicGroup.add(lockA);
      pickables.push(lockA);
      labels.push({
        title: 'Mutex A',
        sub: st.deadlocked ? 'Held T1 / Wait T2' : (trace.mode === 'scoped_lock' ? 'scoped_lock' : 'Held by T1'),
        tone: st.deadlocked ? 'danger' : 'purple',
        object: lockA,
        offsetY: 1.02,
        inspect: lockA.userData.inspect
      });

      const lockB = createCompositeSlab({
        width: 1.75,
        height: 0.9,
        depth: 1.35,
        bodyColor: st.deadlocked ? sceneColors.redDeep : sceneColors.pinkDeep,
        accentColor: st.deadlocked ? sceneColors.redLight : sceneColors.pinkLight,
        glow: true,
        title: 'Mutex B (mtxB)',
        subtitle: st.deadlocked ? 'DEADLOCK' : st.lock,
        labelBg: st.deadlocked ? sceneColors.redDeep : sceneColors.pinkDeep,
        labelAccent: st.deadlocked ? sceneColors.redLight : sceneColors.pinkLight,
        anisotropy: viewport.maxAnisotropy,
        inspect: {
          title: 'std::mutex mtxB',
          detail: st.deadlocked
            ? 'Held by Thread T2 while Thread T1 blocks forever waiting for it.'
            : 'Synchronizes access to Account B.'
        }
      });
      lockB.position.copy(anchors.lockB);
      dynamicGroup.add(lockB);
      pickables.push(lockB);
      labels.push({
        title: 'Mutex B',
        sub: st.deadlocked ? 'Held T2 / Wait T1' : (trace.mode === 'scoped_lock' ? 'scoped_lock' : 'Held by T2'),
        tone: st.deadlocked ? 'danger' : 'purple',
        object: lockB,
        offsetY: 1.02,
        inspect: lockB.userData.inspect
      });
    } else {
      const noLock = st.lock === 'NONE';
      const lockGate = createCompositeSlab({
        width: 2.35,
        height: 0.85,
        depth: 1.4,
        bodyColor: noLock ? sceneColors.redDeep : trace.mode === 'atomic' ? sceneColors.cyanDeep : sceneColors.pinkDeep,
        accentColor: noLock ? sceneColors.redLight : trace.mode === 'atomic' ? sceneColors.cyanLight : sceneColors.pinkLight,
        glow: !noLock || st.hazard,
        title: scenarioId === 'ringbuf' ? 'Mutex + CondVar' : (trace.mode === 'atomic' ? 'Hardware Atomic' : 'std::mutex mtx'),
        subtitle: st.lock,
        labelBg: noLock ? sceneColors.redDeep : sceneColors.neutralDeep,
        labelAccent: noLock ? sceneColors.redLight : sceneColors.pinkLight,
        anisotropy: viewport.maxAnisotropy,
        inspect: {
          title: scenarioId === 'ringbuf' ? 'std::mutex + std::condition_variable' : 'Synchronization Gate',
          detail: noLock
            ? 'No lock or atomic protection is active! Both threads race into shared memory simultaneously.'
            : `Synchronization status: ${st.lock}. Guarantees data-race-free execution under the C++ memory model.`
        }
      });
      lockGate.position.copy(anchors.lockA);
      dynamicGroup.add(lockGate);
      pickables.push(lockGate);
      labels.push({
        title: scenarioId === 'ringbuf' ? 'Mutex + CV' : (trace.mode === 'atomic' ? 'LOCK XADD Bus' : 'Mutex Gate'),
        sub: st.lock,
        tone: noLock ? 'danger' : trace.mode === 'atomic' ? 'ok' : 'purple',
        object: lockGate,
        offsetY: 0.98,
        inspect: lockGate.userData.inspect
      });
    }

    // Shared Memory Counter OR 4-Slot Ring Buffer
    if (scenarioId === 'ringbuf' && Array.isArray(st.queue)) {
      for (let q = 0; q < 4; q++) {
        const full = st.queue[q] === 1;
        const slot = createCompositeSlab({
          width: 1.22,
          height: full ? 0.92 : 0.48,
          depth: 1.25,
          bodyColor: full ? sceneColors.tealDeep : sceneColors.neutralDeep,
          accentColor: full ? sceneColors.tealLight : sceneColors.neutralMid,
          glow: full,
          title: `Slot ${q}`,
          subtitle: full ? 'JOB' : 'Empty',
          labelBg: sceneColors.neutralDeep,
          labelAccent: full ? sceneColors.tealLight : sceneColors.neutralMid,
          anisotropy: viewport.maxAnisotropy,
          inspect: {
            title: `Bounded Queue Slot [${q}]`,
            detail: full ? 'Contains a queued Job waiting for Consumer pop().' : 'Empty slot ready for Producer push().'
          }
        });
        slot.position.set(-2.05 + q * 1.37, 0.24, -1.55);
        dynamicGroup.add(slot);
        pickables.push(slot);
        labels.push({
          title: `Slot ${q}`,
          sub: full ? 'JOB' : 'Empty',
          tone: full ? 'ok' : 'default',
          compact: true,
          object: slot,
          offsetY: full ? 1.05 : 0.62,
          inspect: slot.userData.inspect
        });
      }
    } else {
      const memSlab = createCompositeSlab({
        width: 2.85,
        height: 0.95,
        depth: 1.65,
        bodyColor: st.hazard ? sceneColors.redDeep : st.counter >= 2 ? sceneColors.tealDeep : sceneColors.primaryDeep,
        accentColor: st.hazard ? sceneColors.redLight : st.counter >= 2 ? sceneColors.tealLight : sceneColors.primaryLight,
        glow: st.hazard || st.counter > 0,
        title: scenarioId === 'deadlock' ? `Commits: ${st.counter}` : `shared_count = ${st.counter}`,
        subtitle: st.hazard ? 'RACE / CORRUPT!' : 'Shared Heap/Global',
        labelBg: st.hazard ? sceneColors.redDeep : sceneColors.neutralDeep,
        labelAccent: st.hazard ? sceneColors.redLight : st.counter >= 2 ? sceneColors.tealLight : sceneColors.primaryLight,
        anisotropy: viewport.maxAnisotropy,
        inspect: {
          title: scenarioId === 'deadlock' ? 'Shared Ledger State' : `Shared Variable (shared_count = ${st.counter})`,
          detail: st.hazard
            ? 'Unsynchronized concurrent writes caused a Data Race / Deadlock hazard.'
            : `Consistent shared memory value: ${st.counter}.`
        }
      });
      memSlab.position.copy(anchors.mem);
      dynamicGroup.add(memSlab);
      pickables.push(memSlab);
      labels.push({
        title: scenarioId === 'deadlock' ? `Completed: ${st.counter}` : `shared_count = ${st.counter}`,
        sub: st.hazard ? (st.deadlocked ? 'FROZEN (0 commits)' : 'LOST UPDATE!') : (st.counter === 2 ? 'EXACT (Expected 2)' : 'Shared RAM'),
        tone: st.hazard ? 'danger' : st.counter >= 2 ? 'ok' : 'active',
        object: memSlab,
        offsetY: 1.08,
        inspect: memSlab.userData.inspect
      });
    }

    // Animated beams for thread/lock interactions
    for (let i = 0; i < st.beams.length; i++) {
      const b = st.beams[i];
      const p1 = anchors[b.from];
      const p2 = anchors[b.to];
      if (!p1 || !p2) continue;
      const color = b.kind === 'danger' ? sceneColors.red : b.kind === 'warn' ? sceneColors.amber : sceneColors.teal;
      const tube = createCurvedTube(
        p1.clone().add(new THREE.Vector3(0, 0.92, 0)),
        p2.clone().add(new THREE.Vector3(0, 0.92, 0)),
        {
          color,
          arcHeight: 0.95 + (i % 2) * 0.45,
          radius: b.kind === 'danger' ? 0.072 : 0.058,
          emissiveIntensity: 0.55
        }
      );
      dynamicGroup.add(tube);

      const bead = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 14, 14),
        new THREE.MeshStandardMaterial({ color: sceneColors.white, emissive: new THREE.Color(color), emissiveIntensity: 0.95 })
      );
      dynamicGroup.add(bead);
      pulseBeads.push({ mesh: bead, curve: tube.userData.curve, phase: i * 0.27 });
    }

    viewport.setContinuous(pulseBeads.length > 0);
    viewport.setInteractables(pickables, (info) => {
      panel.querySelector('#conc3d-inspect').innerHTML =
        `<strong>${L.esc(info.title)}:</strong> ${L.esc(info.detail)}`;
    });
    viewport.setLabels(labels);
    viewport.requestRender();
  }

  function renderModeButtons(trace) {
    const box = panel.querySelector('#conc3d-modes');
    box.innerHTML = trace.modes.map((m) =>
      `<button type="button" class="lab-chip" data-conc-mode="${m.id}" aria-pressed="${m.id === trace.mode ? 'true' : 'false'}">${L.esc(m.label)}</button>`
    ).join('');
  }

  function renderUI() {
    const trace = getConcurrencyTrace(scenarioId, modeId);
    modeId = trace.mode;
    if (stepIdx >= trace.steps.length) stepIdx = trace.steps.length - 1;
    const st = trace.steps[stepIdx];

    renderModeButtons(trace);
    panel.querySelector('#conc3d-hud-title').textContent = `${trace.label}`;
    panel.querySelector('#conc3d-hud-step').textContent = `Step ${stepIdx + 1} / ${trace.steps.length}`;
    panel.querySelector('#conc3d-metric').textContent =
      `State: ${st.lock} | Counter: ${st.counter}`;

    const statusEl = panel.querySelector('#conc3d-status');
    statusEl.className = 'lab-status ' + (st.hazard || st.deadlocked ? 'is-ub' : stepIdx === trace.steps.length - 1 ? 'is-ok' : '');
    statusEl.innerHTML = `<strong>${L.esc(st.label)}:</strong> ${L.esc(st.desc)}`;

    panel.querySelector('#conc3d-code').innerHTML = L.renderCodeListing(trace.code, st.line, Boolean(st.hazard || st.deadlocked));
    panel.querySelector('#conc3d-lesson-title').textContent = trace.lesson.title;
    panel.querySelector('#conc3d-lesson-summary').textContent = trace.lesson.summary;
    panel.querySelector('#conc3d-lesson-list').innerHTML = trace.lesson.takeaways
      .map((t) => `<li>${L.esc(t)}</li>`)
      .join('');

    panel.querySelector('#conc3d-prev').disabled = stepIdx === 0;
    panel.querySelector('#conc3d-next').disabled = stepIdx >= trace.steps.length - 1;
    panel.querySelector('#conc3d-play').textContent = playing ? 'Pause' : 'Play';

    panel.querySelectorAll('[data-conc-scenario]').forEach((b) => {
      b.setAttribute('aria-pressed', b.getAttribute('data-conc-scenario') === scenarioId ? 'true' : 'false');
    });

    helpers.renderConceptCheck(panel.querySelector('#conc3d-check-slot'), `conc3d-${scenarioId}`, trace.check);
    rebuild3d(trace);
  }

  function stopPlay() {
    playing = false;
    if (playTimer) {
      window.clearInterval(playTimer);
      playTimer = null;
    }
    const btn = panel.querySelector('#conc3d-play');
    if (btn) btn.textContent = 'Play';
  }

  panel.addEventListener('click', (ev) => {
    const scBtn = ev.target.closest('[data-conc-scenario]');
    if (scBtn) {
      stopPlay();
      scenarioId = scBtn.getAttribute('data-conc-scenario');
      modeId = CONCURRENCY_SCENARIOS[scenarioId].modes[0].id;
      stepIdx = 0;
      playTone(480, 0.05, 'triangle', 0.03);
      renderUI();
      return;
    }
    const modeBtn = ev.target.closest('[data-conc-mode]');
    if (modeBtn) {
      stopPlay();
      modeId = modeBtn.getAttribute('data-conc-mode');
      stepIdx = 0;
      playTone(540, 0.05, 'sine', 0.03);
      renderUI();
      return;
    }
    const camBtn = ev.target.closest('[data-conc-cam]');
    if (camBtn && viewport) {
      const p = camBtn.getAttribute('data-conc-cam');
      if (p === 'overview') viewport.flyTo([0, 6.4, 10.6], [0, 0.85, 0.25]);
      else if (p === 'locks') viewport.flyTo([0, 4.4, 7.2], [0, 0.8, 1.4]);
      else if (p === 'shared') viewport.flyTo([0, 5.2, -7.8], [0, 0.8, -1.5]);
    }
  });

  panel.querySelector('#conc3d-prev').addEventListener('click', () => {
    stopPlay();
    if (stepIdx > 0) {
      stepIdx--;
      renderUI();
    }
  });

  panel.querySelector('#conc3d-next').addEventListener('click', () => {
    stopPlay();
    const trace = getConcurrencyTrace(scenarioId, modeId);
    if (stepIdx < trace.steps.length - 1) {
      stepIdx++;
      playTone(440 + stepIdx * 35, 0.04, 'sine', 0.03);
      renderUI();
    }
  });

  panel.querySelector('#conc3d-play').addEventListener('click', () => {
    if (playing) {
      stopPlay();
      return;
    }
    const trace = getConcurrencyTrace(scenarioId, modeId);
    if (stepIdx >= trace.steps.length - 1) stepIdx = 0;
    playing = true;
    renderUI();
    playTimer = window.setInterval(() => {
      const cur = getConcurrencyTrace(scenarioId, modeId);
      if (stepIdx < cur.steps.length - 1) {
        stepIdx++;
        renderUI();
      } else {
        stopPlay();
      }
    }, 1350);
  });

  panel.querySelector('#conc3d-reset').addEventListener('click', () => {
    stopPlay();
    stepIdx = 0;
    if (viewport) viewport.flyTo([0, 6.4, 10.6], [0, 0.85, 0.25]);
    renderUI();
  });

  panel.querySelector('#conc3d-labels-toggle').addEventListener('click', (ev) => {
    if (!viewport) return;
    const next = !viewport.areLabelsVisible();
    viewport.setLabelsVisible(next);
    ev.target.setAttribute('aria-pressed', next ? 'true' : 'false');
    ev.target.textContent = next ? 'Labels: ON' : 'Labels: OFF';
  });

  const toggleDock = () => {
    dockCollapsed = !dockCollapsed;
    panel.querySelector('#conc3d-dock-wrap').classList.toggle('is-collapsed', dockCollapsed);
    const btn = panel.querySelector('#conc3d-dock-toggle');
    btn.setAttribute('aria-expanded', dockCollapsed ? 'false' : 'true');
    btn.textContent = dockCollapsed ? 'Show Controls' : 'Hide Controls';
  };
  panel.querySelector('#conc3d-dock-toggle').addEventListener('click', toggleDock);

  renderUI();

  return {
    setVisible(vis) {
      if (!vis) stopPlay();
      if (viewport) viewport.setActive(vis);
    },
    toggleDock,
    selectScenario(id) {
      if (CONCURRENCY_SCENARIOS[id]) {
        stopPlay();
        scenarioId = id;
        modeId = CONCURRENCY_SCENARIOS[id].modes[0].id;
        stepIdx = 0;
        renderUI();
      }
    }
  };
}
