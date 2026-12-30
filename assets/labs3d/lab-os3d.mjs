/* ==========================================================================
   Lab I: 3D Virtual Memory, Paging, TLB & Page Fault Simulator (Three.js)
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
import { PAGING_WORKLOADS, simulatePagingWorkload } from './sim-logic.mjs';

export function initOs3dLab(panel, helpers) {
  const L = window.mcqLabs;
  let workloadId = 'locality';
  let policy = 'lru';
  let stepIdx = 0;
  let playing = false;
  let playTimer = null;
  let dockCollapsed = false;

  panel.innerHTML =
    '<div class="lab-panel-head">' +
      '<div>' +
        '<span class="kicker">Lab I &middot; Operating Systems &amp; MMU</span>' +
        '<h2>Virtual Memory, Paging &amp; TLB</h2>' +
      '</div>' +
      '<div class="lab-meta-inline">' +
        '<span id="os3d-metric">TLB Hit: 0% &middot; Faults: 0</span>' +
      '</div>' +
    '</div>' +
    '<p class="lab-guide">' +
      '<strong>How to explore:</strong> Watch how the MMU translates virtual addresses through the 2-entry L1 TLB, Page Table, 3 Physical RAM Frames, and NVMe Swap Disk. Toggle <strong>LRU vs FIFO</strong> to compare eviction faults live.' +
    '</p>' +
    '<div class="lab-controls">' +
      '<div class="lab-preset-row" role="group" aria-label="Virtual memory workloads">' +
        Object.values(PAGING_WORKLOADS).map((wl) =>
          `<button type="button" class="lab-chip" data-os-workload="${wl.id}" aria-pressed="${wl.id === workloadId ? 'true' : 'false'}">${L.esc(wl.label)}</button>`
        ).join('') +
      '</div>' +
      '<button type="button" class="btn btn-secondary" id="os3d-policy-toggle" aria-pressed="true">Eviction Policy: LRU</button>' +
    '</div>' +
    '<div class="lab3d-stage" data-testid="os3d-stage">' +
      '<div class="lab3d-hud-top">' +
        '<span class="lab3d-hud-title" id="os3d-hud-title">Hot-Loop Locality</span>' +
        '<span class="lab3d-hud-sep" aria-hidden="true">&middot;</span>' +
        '<span class="lab3d-hud-step" id="os3d-hud-step">Access 1 / 8</span>' +
      '</div>' +
      '<div class="lab3d-mount" id="os3d-canvas-mount"></div>' +
      '<div class="lab3d-dock-wrap" id="os3d-dock-wrap">' +
        '<button type="button" class="lab3d-dock-toggle" id="os3d-dock-toggle" aria-expanded="true">Hide Controls</button>' +
        '<div class="lab3d-dock" id="os3d-dock">' +
          '<div class="lab3d-dock-group">' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="os3d-prev">Prev</button>' +
            '<button type="button" class="btn btn-primary lab3d-btn-sm" id="os3d-play">Play</button>' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="os3d-next">Next</button>' +
            '<button type="button" class="btn btn-ghost lab3d-btn-sm" id="os3d-reset">Reset</button>' +
          '</div>' +
          '<div class="lab3d-dock-group" role="group" aria-label="MMU camera presets">' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-os-cam="overview">Overview</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-os-cam="mmu">MMU &amp; TLB</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-os-cam="ram">RAM &amp; Swap</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" id="os3d-labels-toggle" aria-pressed="true">Labels: ON</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="lab-status" id="os3d-status" role="status" aria-live="polite"></div>' +
    '<div class="lab3d-inspect-bar" id="os3d-inspect">Click any MMU unit, TLB slot, Page Table, Physical Frame, or NVMe Swap block to inspect its address translation role.</div>' +
    '<div class="lab-split">' +
      '<div class="lab-subcard">' +
        '<h3 class="lab-subcard-title">Virtual-to-Physical Translation Trace</h3>' +
        '<div class="table-wrap" id="os3d-telemetry"></div>' +
      '</div>' +
      '<div class="lab-subcard">' +
        '<h3 class="lab-subcard-title" id="os3d-lesson-title">Guided Lesson</h3>' +
        '<p class="lab-lesson-summary" id="os3d-lesson-summary"></p>' +
        '<ul class="lab-lesson-list" id="os3d-lesson-list"></ul>' +
      '</div>' +
    '</div>' +
    '<div id="os3d-check-slot"></div>';

  const mountEl = panel.querySelector('#os3d-canvas-mount');
  const viewport = createStudioViewport(mountEl, {
    ariaLabel: '3D Virtual Memory, Paging, TLB and Page Fault Simulator viewport',
    cameraPos: [0.1, 7.6, 12.2],
    target: [0, 0.75, 0.2],
    minDistance: 4.5,
    maxDistance: 22
  });

  const staticGroup = new THREE.Group();
  const dynamicGroup = new THREE.Group();
  let pulseBeads = [];

  // Fixed world anchors for clean non-overlapping spatial reading
  const POS = {
    cpu: new THREE.Vector3(-4.5, 0.24, 0.15),
    tlb0: new THREE.Vector3(-1.85, 0.24, -1.45),
    tlb1: new THREE.Vector3(-1.85, 0.24, 1.65),
    pt: new THREE.Vector3(1.1, 0.24, -1.7),
    swap: new THREE.Vector3(1.1, 0.24, 1.85),
    ram0: new THREE.Vector3(4.1, 0.24, -2.15),
    ram1: new THREE.Vector3(4.1, 0.24, 0.1),
    ram2: new THREE.Vector3(4.1, 0.24, 2.35)
  };

  if (viewport) {
    viewport.scene.add(staticGroup);
    viewport.scene.add(dynamicGroup);

    // Grounded architectural system board
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(12.4, 0.24, 6.8),
      new THREE.MeshStandardMaterial({ color: sceneColors.neutralDeep, roughness: 0.68, metalness: 0.24 })
    );
    board.position.y = 0.12;
    board.receiveShadow = true;
    board.castShadow = true;
    staticGroup.add(board);

    const railMat = new THREE.MeshStandardMaterial({ color: sceneColors.primary, roughness: 0.26, metalness: 0.78 });
    const frontRail = new THREE.Mesh(new THREE.BoxGeometry(12.55, 0.08, 0.14), railMat);
    frontRail.position.set(0, 0.26, 3.36);
    staticGroup.add(frontRail);
    const backRail = frontRail.clone();
    backRail.position.z = -3.36;
    staticGroup.add(backRail);

    const shadow = createContactShadowDisc(6.6);
    shadow.position.y = 0.015;
    staticGroup.add(shadow);

    viewport.onUpdate((dt, elapsed) => {
      let animating = false;
      for (let i = 0; i < pulseBeads.length; i++) {
        const b = pulseBeads[i];
        const t = (elapsed * 0.62 + b.phase) % 1;
        b.curve.getPoint(t, b.mesh.position);
        animating = true;
      }
      return animating;
    });
  }

  function rebuild3d(sim) {
    if (!viewport) return;
    clearGroup(dynamicGroup);
    pulseBeads = [];
    const pickables = [];
    const labels = [];

    const st = sim.steps[stepIdx];
    const isTlbHit = st.outcome === 'TLB_HIT';
    const isPtHit = st.outcome === 'PT_HIT';
    const isFault = st.outcome === 'PAGE_FAULT';

    // 1. CPU / MMU Address Generator
    const cpuSlab = createCompositeSlab({
      width: 1.95,
      height: 1.05,
      depth: 2.1,
      bodyColor: sceneColors.primaryDeep,
      accentColor: sceneColors.primaryLight,
      glow: true,
      title: `CPU: ${st.virtualAddr}`,
      subtitle: `VPN ${st.vpn} | ${st.offset}`,
      labelBg: sceneColors.neutralDeep,
      labelAccent: sceneColors.primaryLight,
      anisotropy: viewport.maxAnisotropy,
      inspect: {
        title: `CPU / MMU Request (${st.virtualAddr})`,
        detail: `Splits virtual address into Virtual Page Number VPN ${st.vpn} + 12-bit offset ${st.offset}. Outcome: ${st.outcome.replace('_', ' ')} (${st.latency} cycles).`
      }
    });
    cpuSlab.position.copy(POS.cpu);
    dynamicGroup.add(cpuSlab);
    pickables.push(cpuSlab);
    labels.push({
      title: `CPU MMU · VPN ${st.vpn}`,
      sub: `${st.virtualAddr} (${st.latency} cyc)`,
      tone: isTlbHit ? 'ok' : isFault ? 'danger' : 'active',
      compact: true,
      object: cpuSlab,
      offsetY: 1.18,
      inspect: cpuSlab.userData.inspect
    });

    // 2. 2-Entry L1 TLB Cache
    const tlbAnchors = [POS.tlb0, POS.tlb1];
    let matchedTlbAnchor = POS.tlb0;
    for (let i = 0; i < 2; i++) {
      const entry = st.tlb[i] || null;
      const isHitSlot = entry && entry.vpn === st.vpn;
      if (isHitSlot) matchedTlbAnchor = tlbAnchors[i];
      const slab = createCompositeSlab({
        width: 1.85,
        height: 0.78,
        depth: 1.55,
        bodyColor: isHitSlot ? (isTlbHit ? sceneColors.tealDeep : sceneColors.primary) : sceneColors.neutralDeep,
        accentColor: isHitSlot ? (isTlbHit ? sceneColors.tealLight : sceneColors.primaryLight) : sceneColors.neutralMid,
        glow: Boolean(isHitSlot),
        title: entry ? `TLB[${i}]: VPN ${entry.vpn}` : `TLB[${i}]: Empty`,
        subtitle: entry ? `-> Frame ${entry.frameIdx}` : '1 cycle lookup',
        labelBg: sceneColors.neutralDeep,
        labelAccent: isHitSlot ? sceneColors.tealLight : sceneColors.neutralMid,
        anisotropy: viewport.maxAnisotropy,
        inspect: {
          title: `L1 TLB Slot ${i}`,
          detail: entry
            ? `Caches translation VPN ${entry.vpn} -> Physical Frame ${entry.frameIdx} (1-cycle associative lookup).`
            : 'Empty hardware TLB cache slot awaiting a translated page entry.'
        }
      });
      slab.position.copy(tlbAnchors[i]);
      dynamicGroup.add(slab);
      pickables.push(slab);
      labels.push({
        title: `TLB[${i}] ${entry ? `VPN ${entry.vpn}->F${entry.frameIdx}` : 'Empty'}`,
        sub: isHitSlot && isTlbHit ? 'TLB HIT (1 cyc)' : '1-cyc cache',
        tone: isHitSlot && isTlbHit ? 'ok' : isHitSlot ? 'active' : 'default',
        compact: true,
        object: slab,
        offsetY: 0.9,
        inspect: slab.userData.inspect
      });
    }

    // 3. Page Table (RAM PTE Directory)
    const residentCount = st.frames.filter(Boolean).length;
    const ptSlab = createCompositeSlab({
      width: 2.0,
      height: 0.92,
      depth: 1.7,
      bodyColor: isPtHit ? sceneColors.primary : isFault ? sceneColors.amberDeep : sceneColors.neutral,
      accentColor: isPtHit ? sceneColors.primaryLight : isFault ? sceneColors.amberLight : sceneColors.neutralLight,
      glow: isPtHit || isFault,
      title: 'Page Table (PTE)',
      subtitle: `${residentCount}/3 Valid in RAM`,
      labelBg: sceneColors.neutralDeep,
      labelAccent: isPtHit ? sceneColors.primaryLight : isFault ? sceneColors.amberLight : sceneColors.neutralLight,
      anisotropy: viewport.maxAnisotropy,
      inspect: {
        title: 'OS Page Table (PTE Directory)',
        detail: `Consulted on TLB miss (~25 cycles). Maps each VPN to a Physical Frame or marks Valid=0 when swapped out to disk.`
      }
    });
    ptSlab.position.copy(POS.pt);
    dynamicGroup.add(ptSlab);
    pickables.push(ptSlab);
    labels.push({
      title: 'Page Table',
      sub: isPtHit ? 'PTE HIT (25 cyc)' : isFault ? 'Valid=0 -> Trap!' : `${residentCount}/3 Valid`,
      tone: isPtHit ? 'active' : isFault ? 'warn' : 'default',
      compact: true,
      object: ptSlab,
      offsetY: 1.04,
      inspect: ptSlab.userData.inspect
    });

    // 4. NVMe Swap Disk
    const swapSlab = createCompositeSlab({
      width: 2.0,
      height: 0.85,
      depth: 1.7,
      bodyColor: isFault ? sceneColors.redDeep : sceneColors.neutralDeep,
      accentColor: isFault ? sceneColors.redLight : sceneColors.neutralLight,
      glow: isFault,
      title: 'NVMe Swap Disk',
      subtitle: isFault ? `Load VPN ${st.vpn}` : 'Backing Store',
      labelBg: isFault ? sceneColors.redDeep : sceneColors.neutralDeep,
      labelAccent: isFault ? sceneColors.redLight : sceneColors.neutralLight,
      anisotropy: viewport.maxAnisotropy,
      inspect: {
        title: 'NVMe Swap / Backing Store',
        detail: isFault
          ? `Servicing Page Fault (~10,000 cycles): paging in VPN ${st.vpn}${st.evictedVpn !== null ? ` after evicting VPN ${st.evictedVpn}` : ''}.`
          : 'Secondary storage holding non-resident virtual pages (~10,000+ cycles per page fault).'
      }
    });
    swapSlab.position.copy(POS.swap);
    dynamicGroup.add(swapSlab);
    pickables.push(swapSlab);
    labels.push({
      title: 'NVMe Swap Disk',
      sub: isFault
        ? (st.evictedVpn !== null ? `Evict ${st.evictedVpn} / Load ${st.vpn}` : `Fault: Load VPN ${st.vpn}`)
        : '10,000 cyc I/O',
      tone: isFault ? 'danger' : 'default',
      compact: true,
      object: swapSlab,
      offsetY: 0.98,
      inspect: swapSlab.userData.inspect
    });

    // 5. 3 Physical RAM Frames
    const ramAnchors = [POS.ram0, POS.ram1, POS.ram2];
    for (let f = 0; f < 3; f++) {
      const frame = st.frames[f];
      const isTarget = f === st.frameIdx;
      const bodyColor = isTarget
        ? (isTlbHit ? sceneColors.tealDeep : isPtHit ? sceneColors.primary : sceneColors.amberDeep)
        : frame ? sceneColors.pinkDeep : sceneColors.neutralDeep;
      const accentColor = isTarget
        ? (isTlbHit ? sceneColors.tealLight : isPtHit ? sceneColors.primaryLight : sceneColors.amberLight)
        : frame ? sceneColors.pinkLight : sceneColors.neutralMid;
      const slab = createCompositeSlab({
        width: 2.1,
        height: 0.82,
        depth: 1.5,
        bodyColor,
        accentColor,
        glow: isTarget,
        title: `RAM Frame ${f}`,
        subtitle: frame ? `VPN ${frame.vpn} (use@${frame.lastUsed + 1})` : 'Free Frame',
        labelBg: sceneColors.neutralDeep,
        labelAccent: '#' + accentColor.toString(16).padStart(6, '0'),
        anisotropy: viewport.maxAnisotropy,
        inspect: {
          title: `Physical RAM Frame ${f} (0x${f}000)`,
          detail: frame
            ? `Currently holds Virtual Page VPN ${frame.vpn}. Loaded at access #${frame.loadedAt + 1}; last used at access #${frame.lastUsed + 1}.`
            : 'Free 4 KB physical RAM frame ready to receive a paged-in virtual page.'
        }
      });
      slab.position.copy(ramAnchors[f]);
      dynamicGroup.add(slab);
      pickables.push(slab);
      labels.push({
        title: `Frame ${f}: ${frame ? `VPN ${frame.vpn}` : 'Free'}`,
        sub: isTarget
          ? (st.evictedVpn !== null ? `Replaced VPN ${st.evictedVpn}` : `Phys ${st.physicalAddr}`)
          : (frame ? (policy === 'fifo' ? `in #${frame.loadedAt + 1}` : `used #${frame.lastUsed + 1}`) : 'Available'),
        tone: isTarget ? (isTlbHit ? 'ok' : isFault ? 'warn' : 'active') : frame ? 'purple' : 'default',
        compact: true,
        object: slab,
        offsetY: 0.95,
        inspect: slab.userData.inspect
      });
    }

    // 6. Animated 3D Dataflow Tubes & Pulses
    const addArc = (p1, p2, color, height, phase) => {
      const a = p1.clone().add(new THREE.Vector3(0, 0.88, 0));
      const b = p2.clone().add(new THREE.Vector3(0, 0.88, 0));
      const tube = createCurvedTube(a, b, {
        color,
        arcHeight: height,
        radius: 0.06,
        emissiveIntensity: 0.5
      });
      dynamicGroup.add(tube);
      const bead = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 14, 14),
        new THREE.MeshStandardMaterial({ color: sceneColors.white, emissive: new THREE.Color(color), emissiveIntensity: 0.95 })
      );
      dynamicGroup.add(bead);
      pulseBeads.push({ mesh: bead, curve: tube.userData.curve, phase });
    };

    const targetRam = ramAnchors[st.frameIdx];
    if (isTlbHit) {
      addArc(POS.cpu, matchedTlbAnchor, sceneColors.teal, 0.9, 0);
      addArc(matchedTlbAnchor, targetRam, sceneColors.teal, 1.35, 0.45);
    } else if (isPtHit) {
      addArc(POS.cpu, POS.pt, sceneColors.primary, 1.15, 0);
      addArc(POS.pt, targetRam, sceneColors.primary, 0.95, 0.45);
    } else {
      addArc(POS.cpu, POS.pt, sceneColors.amber, 1.15, 0);
      const side = new THREE.Vector3(-1.15, 0, 0);
      addArc(POS.pt.clone().add(side), POS.swap.clone().add(side), sceneColors.red, 0.85, 0.25);
      addArc(POS.swap.clone().add(new THREE.Vector3(1.1, 0, 0)), targetRam, sceneColors.amber, 1.1, 0.55);
    }

    viewport.setContinuous(true);
    viewport.setInteractables(pickables, (info) => {
      panel.querySelector('#os3d-inspect').innerHTML =
        `<strong>${L.esc(info.title)}:</strong> ${L.esc(info.detail)}`;
    });
    viewport.setLabels(labels);
    viewport.requestRender();
  }

  function renderUI() {
    const sim = simulatePagingWorkload(workloadId, policy);
    if (stepIdx >= sim.steps.length) stepIdx = sim.steps.length - 1;
    const st = sim.steps[stepIdx];

    panel.querySelector('#os3d-hud-title').textContent = `${sim.label} (${policy.toUpperCase()})`;
    panel.querySelector('#os3d-hud-step').textContent = `Access ${stepIdx + 1} / ${sim.steps.length}`;
    panel.querySelector('#os3d-metric').textContent =
      `TLB Hit: ${sim.tlbHitRatePct}% | Faults: ${sim.pageFaults}/${sim.steps.length} | Total: ${sim.totalLatency.toLocaleString()} cyc`;

    const polBtn = panel.querySelector('#os3d-policy-toggle');
    polBtn.textContent = `Eviction Policy: ${policy.toUpperCase()}`;
    polBtn.setAttribute('aria-pressed', policy === 'lru' ? 'true' : 'false');

    const statusEl = panel.querySelector('#os3d-status');
    statusEl.className = 'lab-status ' + (st.outcome === 'TLB_HIT' ? 'is-ok' : st.outcome === 'PAGE_FAULT' ? 'is-ub' : 'is-note');
    statusEl.innerHTML = `<strong>Access #${st.step} (${L.esc(st.virtualAddr)} -> ${L.esc(st.physicalAddr)}):</strong> ${L.esc(st.desc)}`;

    panel.querySelector('#os3d-telemetry').innerHTML =
      '<table class="lab-stack-table"><thead><tr><th>#</th><th>Virtual</th><th>Physical</th><th>Outcome</th><th>Cycles</th></tr></thead><tbody>' +
      sim.steps.map((row, idx) =>
        `<tr class="${idx === stepIdx ? 'is-active' : ''}">` +
          `<td>${row.step}</td>` +
          `<td data-label="Virtual"><code>${L.esc(row.virtualAddr)}</code> (VPN ${row.vpn})</td>` +
          `<td data-label="Physical"><code>${L.esc(row.physicalAddr)}</code> (F${row.frameIdx})</td>` +
          `<td data-label="Outcome">${row.outcome === 'TLB_HIT' ? 'TLB Hit' : row.outcome === 'PT_HIT' ? 'PT Hit' : 'Page Fault'}</td>` +
          `<td data-label="Cycles">${row.latency.toLocaleString()}</td>` +
        '</tr>'
      ).join('') +
      '</tbody></table>';

    panel.querySelector('#os3d-lesson-title').textContent = sim.lesson.title;
    panel.querySelector('#os3d-lesson-summary').textContent = sim.lesson.summary;
    panel.querySelector('#os3d-lesson-list').innerHTML = sim.lesson.takeaways
      .map((t) => `<li>${L.esc(t)}</li>`)
      .join('');

    panel.querySelector('#os3d-prev').disabled = stepIdx === 0;
    panel.querySelector('#os3d-next').disabled = stepIdx >= sim.steps.length - 1;
    panel.querySelector('#os3d-play').textContent = playing ? 'Pause' : 'Play';

    panel.querySelectorAll('[data-os-workload]').forEach((b) => {
      b.setAttribute('aria-pressed', b.getAttribute('data-os-workload') === workloadId ? 'true' : 'false');
    });

    helpers.renderConceptCheck(panel.querySelector('#os3d-check-slot'), `os3d-${workloadId}`, sim.check);
    rebuild3d(sim);
  }

  function stopPlay() {
    playing = false;
    if (playTimer) {
      window.clearInterval(playTimer);
      playTimer = null;
    }
    const btn = panel.querySelector('#os3d-play');
    if (btn) btn.textContent = 'Play';
  }

  panel.addEventListener('click', (ev) => {
    const wlBtn = ev.target.closest('[data-os-workload]');
    if (wlBtn) {
      stopPlay();
      workloadId = wlBtn.getAttribute('data-os-workload');
      stepIdx = 0;
      playTone(480, 0.05, 'triangle', 0.03);
      renderUI();
      return;
    }
    const camBtn = ev.target.closest('[data-os-cam]');
    if (camBtn && viewport) {
      const p = camBtn.getAttribute('data-os-cam');
      if (p === 'overview') viewport.flyTo([0.1, 7.6, 12.2], [0, 0.75, 0.2]);
      else if (p === 'mmu') viewport.flyTo([-4.4, 5.2, 7.6], [-2.2, 0.75, 0.1]);
      else if (p === 'ram') viewport.flyTo([5.4, 5.4, 7.8], [2.4, 0.75, 0.2]);
    }
  });

  panel.querySelector('#os3d-policy-toggle').addEventListener('click', () => {
    stopPlay();
    policy = policy === 'lru' ? 'fifo' : 'lru';
    playTone(540, 0.05, 'sine', 0.03);
    renderUI();
  });

  panel.querySelector('#os3d-prev').addEventListener('click', () => {
    stopPlay();
    if (stepIdx > 0) {
      stepIdx--;
      renderUI();
    }
  });

  panel.querySelector('#os3d-next').addEventListener('click', () => {
    stopPlay();
    const sim = simulatePagingWorkload(workloadId, policy);
    if (stepIdx < sim.steps.length - 1) {
      stepIdx++;
      playTone(430 + stepIdx * 24, 0.04, 'sine', 0.03);
      renderUI();
    }
  });

  panel.querySelector('#os3d-play').addEventListener('click', () => {
    if (playing) {
      stopPlay();
      return;
    }
    const sim = simulatePagingWorkload(workloadId, policy);
    if (stepIdx >= sim.steps.length - 1) stepIdx = 0;
    playing = true;
    renderUI();
    playTimer = window.setInterval(() => {
      const cur = simulatePagingWorkload(workloadId, policy);
      if (stepIdx < cur.steps.length - 1) {
        stepIdx++;
        renderUI();
      } else {
        stopPlay();
      }
    }, 1250);
  });

  panel.querySelector('#os3d-reset').addEventListener('click', () => {
    stopPlay();
    stepIdx = 0;
    if (viewport) viewport.flyTo([0.1, 7.6, 12.2], [0, 0.75, 0.2]);
    renderUI();
  });

  panel.querySelector('#os3d-labels-toggle').addEventListener('click', (ev) => {
    if (!viewport) return;
    const next = !viewport.areLabelsVisible();
    viewport.setLabelsVisible(next);
    ev.target.setAttribute('aria-pressed', next ? 'true' : 'false');
    ev.target.textContent = next ? 'Labels: ON' : 'Labels: OFF';
  });

  const toggleDock = () => {
    dockCollapsed = !dockCollapsed;
    panel.querySelector('#os3d-dock-wrap').classList.toggle('is-collapsed', dockCollapsed);
    const btn = panel.querySelector('#os3d-dock-toggle');
    btn.setAttribute('aria-expanded', dockCollapsed ? 'false' : 'true');
    btn.textContent = dockCollapsed ? 'Show Controls' : 'Hide Controls';
  };
  panel.querySelector('#os3d-dock-toggle').addEventListener('click', toggleDock);

  renderUI();

  return {
    setVisible(vis) {
      if (!vis) stopPlay();
      if (viewport) viewport.setActive(vis);
    },
    toggleDock,
    selectScenario(id) {
      if (PAGING_WORKLOADS[id]) {
        stopPlay();
        workloadId = id;
        stepIdx = 0;
        renderUI();
      }
    }
  };
}
