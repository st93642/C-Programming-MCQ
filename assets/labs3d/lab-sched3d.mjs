/* ==========================================================================
   Lab O: OS Process Lifecycle & CPU Scheduler
   ========================================================================== */
import * as THREE from 'three';
import {
  sceneColors,
  createLabelMaterial,
  createStudioViewport,
  createCompositeSlab,
  createContactShadowDisc,
  createCurvedTube,
  createLabelTexture,
  clearGroup,
  playTone
} from './engine3d.mjs';
import { SCHEDULER_SCENARIOS, runSchedulerSimulation } from './sim-logic.mjs';

const SCHED_COLORS = {
  active: { body: sceneColors.primary, accent: sceneColors.primaryLight, labelBg: sceneColors.primaryDeep, labelAccent: sceneColors.primaryLight, tone: 'active' },
  ok: { body: sceneColors.tealDeep, accent: sceneColors.tealLight, labelBg: sceneColors.tealDeep, labelAccent: sceneColors.tealLight, tone: 'ok' },
  purple: { body: sceneColors.pink, accent: sceneColors.pinkLight, labelBg: sceneColors.pinkDeep, labelAccent: sceneColors.pinkLight, tone: 'purple' },
  warn: { body: sceneColors.amberDeep, accent: sceneColors.amberLight, labelBg: sceneColors.amberDeep, labelAccent: sceneColors.amberLight, tone: 'warn' }
};

export function initSched3dLab(panel, helpers) {
  const L = window.mcqLabs;
  let algo = 'fcfs';
  let quantum = 2;
  let tickIdx = 0;
  let playing = false;
  let playTimer = null;
  let dockCollapsed = false;
  let sim = runSchedulerSimulation(algo, quantum);

  panel.innerHTML =
    '<div class="lab-panel-head">' +
      '<div>' +
        '<span class="kicker">Lab O &middot; Operating Systems &amp; Scheduling</span>' +
        '<h2>OS Process Lifecycle &amp; CPU Scheduler</h2>' +
      '</div>' +
      '<div class="lab-meta-inline">' +
        '<span id="sched3d-metric">Avg Wait: 4.50 &middot; Context Switches: 3</span>' +
      '</div>' +
    '</div>' +
    '<p class="lab-guide">' +
      '<strong>How to explore:</strong> Compare FCFS, Shortest Job First, preemptive Round-Robin (tune Time Quantum q), and Priority scheduling across the same 4-process workload. Watch processes move from the Ready Queue onto the CPU Core and into Completed state.' +
    '</p>' +
    '<div class="lab-preset-row" role="group" aria-label="CPU scheduling algorithms">' +
      Object.values(SCHEDULER_SCENARIOS).map((sc) =>
        `<button type="button" class="lab-chip" data-sched-algo="${sc.id}" aria-pressed="${sc.id === algo ? 'true' : 'false'}">${L.esc(sc.label)}</button>`
      ).join('') +
    '</div>' +
    '<div class="lab3d-stage" data-testid="sched3d-stage">' +
      '<div class="lab3d-hud-top">' +
        '<span class="lab3d-hud-title" id="sched3d-hud-title">FCFS (Convoy Effect)</span>' +
        '<span class="lab3d-hud-sep" aria-hidden="true">&middot;</span>' +
        '<span class="lab3d-hud-step" id="sched3d-hud-step">Tick 1 / 12</span>' +
      '</div>' +
      '<div class="lab3d-mount" id="sched3d-canvas-mount"></div>' +
      '<div class="lab3d-dock-wrap" id="sched3d-dock-wrap">' +
        '<button type="button" class="lab3d-dock-toggle" id="sched3d-dock-toggle" aria-expanded="true">Hide Controls</button>' +
        '<div class="lab3d-dock" id="sched3d-dock">' +
          '<div class="lab3d-dock-group">' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="sched3d-prev">Prev</button>' +
            '<button type="button" class="btn btn-primary lab3d-btn-sm" id="sched3d-play">Play</button>' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="sched3d-next">Next</button>' +
            '<button type="button" class="btn btn-ghost lab3d-btn-sm" id="sched3d-reset">Reset</button>' +
          '</div>' +
          '<label class="lab3d-slider-label" for="sched3d-quantum">' +
            '<span>RR Quantum q: <strong id="sched3d-quantum-val">2</strong></span>' +
            '<input type="range" id="sched3d-quantum" min="1" max="4" value="2" />' +
          '</label>' +
          '<div class="lab3d-dock-group" role="group" aria-label="Camera presets">' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-cam="overview">Overview</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-cam="queue">Ready Queue</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-cam="core">CPU Core</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" id="sched3d-labels-toggle" aria-pressed="true">Labels: ON</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="lab-status" id="sched3d-status" role="status" aria-live="polite"></div>' +
    '<div class="lab3d-inspect-bar" id="sched3d-inspect">Click any process block in Ready Queue, CPU Core, or Completed deck above to inspect its PCB arrival, burst, and waiting time.</div>' +
    '<div class="lab-split">' +
      '<div class="lab-subcard">' +
        '<h3 class="lab-subcard-title">Scheduler Logic &amp; Process Metrics</h3>' +
        '<div id="sched3d-code"></div>' +
        '<div class="table-wrap" style="margin-top:0.75rem" tabindex="0" role="region" aria-label="Process scheduling metrics table"><table id="sched3d-table" class="lab-stack-table"></table></div>' +
      '</div>' +
      '<div class="lab-subcard">' +
        '<h3 class="lab-subcard-title" id="sched3d-lesson-title">Guided Lesson</h3>' +
        '<p class="lab-lesson-summary" id="sched3d-lesson-summary"></p>' +
        '<ul class="lab-lesson-list" id="sched3d-lesson-list"></ul>' +
      '</div>' +
    '</div>' +
    '<div id="sched3d-check-slot"></div>';

  const mountEl = panel.querySelector('#sched3d-canvas-mount');
  const viewport = createStudioViewport(mountEl, {
    ariaLabel: 'OS process ready queue and CPU scheduler viewport',
    cameraPos: [0.0, 5.2, 12.2],
    target: [0, 1.35, 0],
    minDistance: 4.5,
    maxDistance: 22
  });

  const staticStage = new THREE.Group();
  const dynamicGroup = new THREE.Group();
  let pulseBeads = [];

  if (viewport) {
    viewport.scene.add(staticStage);
    viewport.scene.add(dynamicGroup);

    const buildPlinth = (x, width, title, sub, accentHex, accentCss) => {
      const g = new THREE.Group();
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(width, 0.24, 2.4),
        new THREE.MeshStandardMaterial({ color: sceneColors.neutralDeep, roughness: 0.72, metalness: 0.2 })
      );
      base.position.y = 0.12;
      base.castShadow = true;
      base.receiveShadow = true;
      g.add(base);

      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.1, 0.06, 2.5),
        new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.25, metalness: 0.75 })
      );
      rail.position.y = 0.26;
      g.add(rail);

      const tex = createLabelTexture(title, sub, {
        width: 512,
        height: 120,
        titleSize: 33,
        subSize: 22,
        bg: sceneColors.neutralDeep,
        accent: accentCss,
        anisotropy: viewport.maxAnisotropy
      });
      const sign = new THREE.Mesh(
        new THREE.PlaneGeometry(width - 0.15, 0.6),
        createLabelMaterial(tex)
      );
      sign.rotation.x = -Math.PI * 0.22;
      sign.position.set(0, 0.42, 1.48);
      g.add(sign);

      const shadow = createContactShadowDisc(width * 0.65);
      shadow.position.y = 0.015;
      g.add(shadow);

      g.position.set(x, 0, 0);
      staticStage.add(g);
    };

    buildPlinth(-4.1, 2.9, 'READY QUEUE', 'Waiting PCBs', sceneColors.primary, sceneColors.primary);
    buildPlinth(0.0, 3.2, 'CPU CORE 0', 'Running Process', sceneColors.teal, sceneColors.teal);
    buildPlinth(4.1, 2.9, 'COMPLETED', 'Terminated Jobs', sceneColors.pink, sceneColors.pink);

    viewport.onUpdate((dt, elapsed) => {
      let animating = false;
      for (let i = 0; i < pulseBeads.length; i++) {
        const bead = pulseBeads[i];
        const t = (elapsed * 0.55 + bead.phase) % 1;
        bead.curve.getPoint(t, bead.mesh.position);
        animating = true;
      }
      return animating;
    });
  }

  function rebuildScene(tick) {
    if (!viewport) return;
    clearGroup(dynamicGroup);
    pulseBeads = [];
    const pickables = [];
    const labels = [];

    // Ready Queue (Left)
    for (let i = 0; i < tick.readyQueue.length; i++) {
      const p = tick.readyQueue[i];
      const pal = SCHED_COLORS[p.color] || SCHED_COLORS.active;
      const slab = createCompositeSlab({
        width: 2.35,
        height: 0.64,
        depth: 1.65,
        bodyColor: pal.body,
        accentColor: pal.accent,
        glow: false,
        title: `${p.pid} ${p.name}`,
        subtitle: `Rem: ${p.remaining}/${p.burst} | Pri ${p.priority}`,
        labelBg: pal.labelBg,
        labelAccent: pal.labelAccent,
        anisotropy: viewport.maxAnisotropy,
        inspect: {
          zone: 'READY QUEUE',
          title: `${p.pid} (${p.name})`,
          detail: `Remaining ${p.remaining}/${p.burst} ticks, Priority ${p.priority}`
        }
      });
      const y = 0.36 + i * 0.96;
      slab.position.set(-4.1, y, 0);
      dynamicGroup.add(slab);
      pickables.push(slab);
      if (i === 0) {
        labels.push({
          title: `Next: ${p.pid}`,
          sub: `${tick.readyQueue.length} waiting in queue`,
          object: slab,
          offsetY: 0.78,
          compact: true,
          tone: 'default',
          inspect: slab.userData.inspect
        });
      }
    }

    // Running Process on CPU Core (Center)
    if (tick.running) {
      const r = tick.running;
      const pal = SCHED_COLORS[r.color] || SCHED_COLORS.ok;
      const runSlab = createCompositeSlab({
        width: 2.65,
        height: 1.05,
        depth: 1.85,
        bodyColor: pal.body,
        accentColor: pal.accent,
        glow: true,
        title: `RUN: ${r.pid} ${r.name}`,
        subtitle: `Left: ${r.remaining}/${r.burst} | Pri ${r.priority}`,
        labelBg: pal.labelBg,
        labelAccent: pal.labelAccent,
        anisotropy: viewport.maxAnisotropy,
        inspect: {
          zone: 'CPU CORE 0 (RUNNING)',
          title: `${r.pid} (${r.name})`,
          detail: `Tick t=${tick.time}, Remaining ${r.remaining}/${r.burst}, Priority ${r.priority}`
        }
      });
      runSlab.position.set(0, 0.82, 0);
      dynamicGroup.add(runSlab);
      pickables.push(runSlab);
      labels.push({
        title: `CPU: ${r.pid} (${r.name})`,
        sub: tick.preempted ? 'Quantum expired -> Preempt!' : tick.finished ? 'Completed this tick!' : `Remaining: ${r.remaining} ticks`,
        object: runSlab,
        offsetY: 1.25,
        compact: true,
        tone: tick.preempted ? 'warn' : 'ok',
        inspect: runSlab.userData.inspect
      });

      // Dispatch / Preempt / Finish flow arc
      if (tick.preempted) {
        const arc = createCurvedTube(new THREE.Vector3(-0.6, 1.35, 0), new THREE.Vector3(-3.6, 1.25, 0), {
          color: sceneColors.amberLight,
          arcHeight: 1.45,
          radius: 0.06,
          emissiveIntensity: 0.5
        });
        dynamicGroup.add(arc);
        const bead = new THREE.Mesh(
          new THREE.SphereGeometry(0.14, 14, 14),
          new THREE.MeshStandardMaterial({ color: sceneColors.amberLight, emissive: sceneColors.amberLight, emissiveIntensity: 0.75 })
        );
        dynamicGroup.add(bead);
        pulseBeads.push({ mesh: bead, curve: arc.userData.curve, phase: 0 });
      } else if (tick.finished) {
        const arc = createCurvedTube(new THREE.Vector3(0.8, 1.35, 0), new THREE.Vector3(3.6, 1.15, 0), {
          color: sceneColors.tealLight,
          arcHeight: 1.35,
          radius: 0.06,
          emissiveIntensity: 0.5
        });
        dynamicGroup.add(arc);
        const bead = new THREE.Mesh(
          new THREE.SphereGeometry(0.14, 14, 14),
          new THREE.MeshStandardMaterial({ color: sceneColors.tealLight, emissive: sceneColors.tealLight, emissiveIntensity: 0.75 })
        );
        dynamicGroup.add(bead);
        pulseBeads.push({ mesh: bead, curve: arc.userData.curve, phase: 0 });
      } else {
        const arc = createCurvedTube(new THREE.Vector3(-3.2, 1.0, 0), new THREE.Vector3(-1.1, 1.2, 0), {
          color: sceneColors.primaryLight,
          arcHeight: 1.0,
          radius: 0.055,
          emissiveIntensity: 0.45
        });
        dynamicGroup.add(arc);
        const bead = new THREE.Mesh(
          new THREE.SphereGeometry(0.13, 14, 14),
          new THREE.MeshStandardMaterial({ color: sceneColors.primaryLight, emissive: sceneColors.primaryLight, emissiveIntensity: 0.7 })
        );
        dynamicGroup.add(bead);
        pulseBeads.push({ mesh: bead, curve: arc.userData.curve, phase: 0.2 });
      }
    }

    // Completed Jobs (Right)
    for (let i = 0; i < tick.completed.length; i++) {
      const pid = tick.completed[i];
      const st = sim.stats.find((s) => s.pid === pid);
      const slab = createCompositeSlab({
        width: 2.35,
        height: 0.62,
        depth: 1.65,
        bodyColor: sceneColors.tealDeep,
        accentColor: sceneColors.tealLight,
        glow: false,
        title: `${pid} Done (t=${st ? st.finish : ''})`,
        subtitle: st ? `Wait: ${st.waiting} | Turn: ${st.turnaround}` : 'Terminated',
        labelBg: sceneColors.tealDeep,
        labelAccent: sceneColors.tealLight,
        anisotropy: viewport.maxAnisotropy,
        inspect: {
          zone: 'COMPLETED',
          title: `${pid} (${st ? st.name : ''})`,
          detail: st ? `Arrived t=${st.arrival}, Burst=${st.burst}, Wait=${st.waiting}, Turnaround=${st.turnaround}` : 'Done'
        }
      });
      const y = 0.36 + i * 0.88;
      slab.position.set(4.1, y, 0);
      dynamicGroup.add(slab);
      pickables.push(slab);
      if (i === tick.completed.length - 1) {
        labels.push({
          title: `Done: ${tick.completed.join(', ')}`,
          sub: `${tick.completed.length} / 4 finished`,
          object: slab,
          offsetY: 0.76,
          compact: true,
          tone: 'ok',
          inspect: slab.userData.inspect
        });
      }
    }

    viewport.setContinuous(pulseBeads.length > 0);
    viewport.setInteractables(pickables, handlePick);
    viewport.setLabels(labels);
    viewport.requestRender();
  }

  function render() {
    const tick = sim.ticks[Math.max(0, Math.min(tickIdx, sim.ticks.length - 1))];
    const sc = sim.scenario;

    panel.querySelector('#sched3d-hud-title').textContent = sc.label + (algo === 'rr' ? ` (q=${quantum})` : '');
    panel.querySelector('#sched3d-hud-step').textContent = `Tick ${tick.time + 1} / ${sim.totalTicks}`;
    panel.querySelector('#sched3d-metric').textContent =
      `Avg Wait: ${sim.avgWaiting} · Avg Turnaround: ${sim.avgTurnaround} · Switches: ${sim.contextSwitches}`;

    const statusEl = panel.querySelector('#sched3d-status');
    statusEl.className = 'lab-status' + (tick.preempted ? ' is-warn' : '');
    statusEl.textContent = tick.event;

    panel.querySelector('#sched3d-code').innerHTML = L.renderCodeListing(sc.code, tick.contextSwitch ? 3 : 4, false);
    panel.querySelector('#sched3d-table').innerHTML =
      '<thead><tr><th>PID</th><th>Task</th><th>Arr</th><th>Burst</th><th>Pri</th><th>Wait</th><th>Turn</th></tr></thead><tbody>' +
      sim.stats.map((s) =>
        `<tr><td><strong>${L.esc(s.pid)}</strong></td><td data-label="Task">${L.esc(s.name)}</td><td data-label="Arr">${s.arrival}</td><td data-label="Burst">${s.burst}</td><td data-label="Pri">${s.priority}</td><td data-label="Wait">${s.waiting}</td><td data-label="Turn">${s.turnaround}</td></tr>`
      ).join('') +
      '</tbody>';

    panel.querySelector('#sched3d-lesson-title').textContent = sc.lesson.title;
    panel.querySelector('#sched3d-lesson-summary').textContent = sc.lesson.summary;
    panel.querySelector('#sched3d-lesson-list').innerHTML = sc.lesson.takeaways
      .map((t) => `<li>${L.esc(t)}</li>`)
      .join('');

    panel.querySelectorAll('[data-sched-algo]').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-sched-algo') === algo ? 'true' : 'false');
    });

    panel.querySelector('#sched3d-prev').disabled = tickIdx === 0;
    panel.querySelector('#sched3d-next').disabled = tickIdx >= sim.ticks.length - 1;

    rebuildScene(tick);
  }

  function stopPlay() {
    playing = false;
    if (playTimer) {
      window.clearInterval(playTimer);
      playTimer = null;
    }
    const btn = panel.querySelector('#sched3d-play');
    if (btn) btn.textContent = 'Play';
  }

  function selectScenario(nextAlgo) {
    if (!SCHEDULER_SCENARIOS[nextAlgo]) return;
    stopPlay();
    algo = nextAlgo;
    tickIdx = 0;
    sim = runSchedulerSimulation(algo, quantum);
    if (helpers && helpers.renderConceptCheck) {
      helpers.renderConceptCheck(panel.querySelector('#sched3d-check-slot'), `sched3d-${algo}`, SCHEDULER_SCENARIOS[algo].check);
    }
    render();
  }

  panel.querySelectorAll('[data-sched-algo]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectScenario(btn.getAttribute('data-sched-algo'));
      playTone(460, 0.05);
    });
  });

  panel.querySelector('#sched3d-prev').addEventListener('click', () => {
    stopPlay();
    if (tickIdx > 0) {
      tickIdx--;
      playTone(390, 0.04);
      render();
    }
  });

  panel.querySelector('#sched3d-next').addEventListener('click', () => {
    stopPlay();
    if (tickIdx < sim.ticks.length - 1) {
      tickIdx++;
      playTone(540, 0.05);
      render();
    }
  });

  panel.querySelector('#sched3d-reset').addEventListener('click', () => {
    stopPlay();
    tickIdx = 0;
    render();
  });

  panel.querySelector('#sched3d-play').addEventListener('click', () => {
    if (playing) {
      stopPlay();
      return;
    }
    if (tickIdx >= sim.ticks.length - 1) tickIdx = 0;
    playing = true;
    panel.querySelector('#sched3d-play').textContent = 'Pause';
    render();
    playTimer = window.setInterval(() => {
      if (tickIdx < sim.ticks.length - 1) {
        tickIdx++;
        render();
      } else {
        stopPlay();
      }
    }, 1150);
  });

  panel.querySelector('#sched3d-quantum').addEventListener('input', (ev) => {
    quantum = Number(ev.target.value);
    panel.querySelector('#sched3d-quantum-val').textContent = String(quantum);
    if (algo !== 'rr') algo = 'rr';
    sim = runSchedulerSimulation(algo, quantum);
    tickIdx = Math.min(tickIdx, sim.ticks.length - 1);
    render();
  });

  panel.querySelectorAll('[data-cam]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!viewport) return;
      const preset = btn.getAttribute('data-cam');
      if (preset === 'overview') viewport.flyTo([0.0, 5.2, 12.2], [0, 1.35, 0]);
      else if (preset === 'queue') viewport.flyTo([-4.3, 3.6, 8.2], [-3.5, 1.2, 0]);
      else if (preset === 'core') viewport.flyTo([0.0, 3.4, 7.6], [0, 1.25, 0]);
    });
  });

  const labelsToggle = panel.querySelector('#sched3d-labels-toggle');
  labelsToggle.addEventListener('click', () => {
    const next = labelsToggle.getAttribute('aria-pressed') !== 'true';
    labelsToggle.setAttribute('aria-pressed', next ? 'true' : 'false');
    labelsToggle.textContent = next ? 'Labels: ON' : 'Labels: OFF';
    if (viewport) viewport.setLabelsVisible(next);
  });

  const dockWrap = panel.querySelector('#sched3d-dock-wrap');
  const dockToggle = panel.querySelector('#sched3d-dock-toggle');
  const toggleDock = () => {
    dockCollapsed = !dockCollapsed;
    dockWrap.classList.toggle('is-collapsed', dockCollapsed);
    dockToggle.setAttribute('aria-expanded', dockCollapsed ? 'false' : 'true');
    dockToggle.textContent = dockCollapsed ? 'Controls' : 'Hide Controls';
  };
  dockToggle.addEventListener('click', toggleDock);

  function handlePick(info) {
    panel.querySelector('#sched3d-inspect').innerHTML =
      `<strong>${L.esc(info.zone)} &middot; ${L.esc(info.title)}</strong> - ${L.esc(info.detail)}`;
    playTone(620, 0.04);
  }

  selectScenario(algo);

  return {
    selectScenario,
    setVisible(visible) {
      if (viewport) viewport.setActive(visible);
      if (!visible) stopPlay();
    },
    toggleDock
  };
}
