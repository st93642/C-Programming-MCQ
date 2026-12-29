/* ==========================================================================
   Lab P: TCP/IP Encapsulation, Handshake & TLS 1.3 Network Stack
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
import { NETWORK_SCENARIOS, summarizeNetworkStep } from './sim-logic.mjs';

const NET_COLORS = {
  active: { body: sceneColors.primary, accent: sceneColors.primaryLight, labelBg: sceneColors.primaryDeep, labelAccent: sceneColors.primaryLight, tone: 'active' },
  ok: { body: sceneColors.tealDeep, accent: sceneColors.tealLight, labelBg: sceneColors.tealDeep, labelAccent: sceneColors.tealLight, tone: 'ok' },
  purple: { body: sceneColors.pink, accent: sceneColors.pinkLight, labelBg: sceneColors.pinkDeep, labelAccent: sceneColors.pinkLight, tone: 'purple' },
  warn: { body: sceneColors.amberDeep, accent: sceneColors.amberLight, labelBg: sceneColors.amberDeep, labelAccent: sceneColors.amberLight, tone: 'warn' },
  danger: { body: sceneColors.redDeep, accent: sceneColors.redLight, labelBg: sceneColors.redDeep, labelAccent: sceneColors.redLight, tone: 'danger' },
  muted: { body: sceneColors.neutral, accent: sceneColors.neutralLight, labelBg: sceneColors.neutralDeep, labelAccent: sceneColors.neutralMid, tone: 'default' }
};

export function initNet3dLab(panel, helpers) {
  const L = window.mcqLabs;
  let scenarioId = 'tcp_handshake';
  let stepIdx = 0;
  let exploded = 0.0;
  let targetExploded = 0.0;
  let playing = false;
  let playTimer = null;
  let dockCollapsed = false;

  panel.innerHTML =
    '<div class="lab-panel-head">' +
      '<div>' +
        '<span class="kicker">Lab P &middot; Networking &amp; Cryptography Protocols</span>' +
        '<h2>TCP/IP Encapsulation, Handshake &amp; TLS 1.3 Stack</h2>' +
      '</div>' +
      '<div class="lab-meta-inline">' +
        '<span id="net3d-metric">Client: SYN_SENT &middot; Server: LISTEN</span>' +
      '</div>' +
    '</div>' +
    '<p class="lab-guide">' +
      '<strong>How to explore:</strong> Step through the TCP 3-way handshake, OSI L2/L3/L4/L7 packet encapsulation across a router, the 1-RTT TLS 1.3 handshake, and TCP AIMD congestion control. Use Layer Split to separate packet headers cleanly.' +
    '</p>' +
    '<div class="lab-preset-row" role="group" aria-label="Network protocol scenarios">' +
      Object.values(NETWORK_SCENARIOS).map((sc) =>
        `<button type="button" class="lab-chip" data-net-scenario="${sc.id}" aria-pressed="${sc.id === scenarioId ? 'true' : 'false'}">${L.esc(sc.label)}</button>`
      ).join('') +
    '</div>' +
    '<div class="lab3d-stage" data-testid="net3d-stage">' +
      '<div class="lab3d-hud-top">' +
        '<span class="lab3d-hud-title" id="net3d-hud-title">TCP 3-Way Handshake</span>' +
        '<span class="lab3d-hud-sep" aria-hidden="true">&middot;</span>' +
        '<span class="lab3d-hud-step" id="net3d-hud-step">Step 1 / 4</span>' +
      '</div>' +
      '<div class="lab3d-mount" id="net3d-canvas-mount"></div>' +
      '<div class="lab3d-dock-wrap" id="net3d-dock-wrap">' +
        '<button type="button" class="lab3d-dock-toggle" id="net3d-dock-toggle" aria-expanded="true">Hide Controls</button>' +
        '<div class="lab3d-dock" id="net3d-dock">' +
          '<div class="lab3d-dock-group">' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="net3d-prev">Prev</button>' +
            '<button type="button" class="btn btn-primary lab3d-btn-sm" id="net3d-play">Play</button>' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="net3d-next">Next</button>' +
            '<button type="button" class="btn btn-ghost lab3d-btn-sm" id="net3d-reset">Reset</button>' +
          '</div>' +
          '<label class="lab3d-slider-label" for="net3d-explode">' +
            '<span>Layer Split: <strong id="net3d-explode-val">0%</strong></span>' +
            '<input type="range" id="net3d-explode" min="0" max="100" value="0" />' +
          '</label>' +
          '<div class="lab3d-dock-group" role="group" aria-label="Camera presets">' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-cam="overview">Overview</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-cam="packet">Packet Stack</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-cam="server">Server</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" id="net3d-labels-toggle" aria-pressed="true">Labels: ON</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="lab-status" id="net3d-status" role="status" aria-live="polite"></div>' +
    '<div class="lab3d-inspect-bar" id="net3d-inspect">Click the Client endpoint, any protocol header slab in the packet stack, or the Server endpoint above to inspect its state.</div>' +
    '<div class="lab-split">' +
      '<div class="lab-subcard">' +
        '<h3 class="lab-subcard-title">Synchronized Protocol Flight Trace</h3>' +
        '<div id="net3d-code"></div>' +
      '</div>' +
      '<div class="lab-subcard">' +
        '<h3 class="lab-subcard-title" id="net3d-lesson-title">Guided Lesson</h3>' +
        '<p class="lab-lesson-summary" id="net3d-lesson-summary"></p>' +
        '<ul class="lab-lesson-list" id="net3d-lesson-list"></ul>' +
      '</div>' +
    '</div>' +
    '<div id="net3d-check-slot"></div>';

  const mountEl = panel.querySelector('#net3d-canvas-mount');
  const viewport = createStudioViewport(mountEl, {
    ariaLabel: 'TCP/IP encapsulation, handshake, and TLS 1.3 stack viewport',
    cameraPos: [0.0, 5.3, 12.6],
    target: [0, 1.5, 0],
    minDistance: 4.5,
    maxDistance: 23
  });

  const staticStage = new THREE.Group();
  const dynamicGroup = new THREE.Group();
  let layerMeshes = [];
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

    buildPlinth(-4.3, 2.7, 'CLIENT HOST', '10.0.1.5:51420', sceneColors.primary, sceneColors.primary);
    buildPlinth(0.0, 3.4, 'IN-FLIGHT PACKET', 'L2 -> L7 Protocol Stack', sceneColors.pink, sceneColors.pink);
    buildPlinth(4.3, 2.7, 'SERVER HOST', '93.184.216.34:443', sceneColors.teal, sceneColors.teal);

    viewport.onUpdate((dt, elapsed) => {
      let animating = false;
      if (Math.abs(exploded - targetExploded) > 0.002) {
        exploded = THREE.MathUtils.damp(exploded, targetExploded, 8, dt);
        animating = true;
      } else {
        exploded = targetExploded;
      }

      for (let i = 0; i < layerMeshes.length; i++) {
        const y = 0.38 + i * (0.78 + exploded * 0.58);
        layerMeshes[i].position.y = THREE.MathUtils.damp(layerMeshes[i].position.y, y, 9, dt);
        if (Math.abs(layerMeshes[i].position.y - y) > 0.005) animating = true;
      }

      for (let i = 0; i < pulseBeads.length; i++) {
        const bead = pulseBeads[i];
        const t = (elapsed * 0.55 + bead.phase) % 1;
        bead.curve.getPoint(t, bead.mesh.position);
        animating = true;
      }
      return animating;
    });
  }

  function rebuildScene(step) {
    if (!viewport) return;
    clearGroup(dynamicGroup);
    layerMeshes = [];
    pulseBeads = [];
    const pickables = [];
    const labels = [];

    const pktPal = NET_COLORS[step.packetKind] || NET_COLORS.active;

    // Client endpoint slab (Left)
    const clientSlab = createCompositeSlab({
      width: 2.3,
      height: 1.0,
      depth: 1.75,
      bodyColor: step.clientState.includes('ESTAB') ? sceneColors.tealDeep : sceneColors.primary,
      accentColor: step.clientState.includes('ESTAB') ? sceneColors.tealLight : sceneColors.primaryLight,
      glow: true,
      title: 'Client Socket',
      subtitle: `State: ${step.clientState}`,
      labelBg: sceneColors.primaryDeep,
      labelAccent: sceneColors.primaryLight,
      anisotropy: viewport.maxAnisotropy,
      inspect: {
        zone: 'CLIENT ENDPOINT',
        title: '10.0.1.5:51420',
        detail: `TCP/TLS State: ${step.clientState}`
      }
    });
    clientSlab.position.set(-4.3, 0.72, 0);
    dynamicGroup.add(clientSlab);
    pickables.push(clientSlab);
    labels.push({
      title: 'Client',
      sub: step.clientState,
      object: clientSlab,
      offsetY: 1.2,
      compact: true,
      tone: step.clientState.includes('ESTAB') ? 'ok' : 'active',
      inspect: clientSlab.userData.inspect
    });

    // Server endpoint slab (Right)
    const serverSlab = createCompositeSlab({
      width: 2.3,
      height: 1.0,
      depth: 1.75,
      bodyColor: step.serverState.includes('ESTAB') || step.serverState === 'DELIVERED' ? sceneColors.tealDeep : sceneColors.pink,
      accentColor: step.serverState.includes('ESTAB') || step.serverState === 'DELIVERED' ? sceneColors.tealLight : sceneColors.pinkLight,
      glow: true,
      title: 'Server Socket',
      subtitle: `State: ${step.serverState}`,
      labelBg: sceneColors.cyanDeep,
      labelAccent: sceneColors.tealLight,
      anisotropy: viewport.maxAnisotropy,
      inspect: {
        zone: 'SERVER ENDPOINT',
        title: '93.184.216.34:443',
        detail: `TCP/TLS State: ${step.serverState}`
      }
    });
    serverSlab.position.set(4.3, 0.72, 0);
    dynamicGroup.add(serverSlab);
    pickables.push(serverSlab);
    labels.push({
      title: 'Server',
      sub: step.serverState,
      object: serverSlab,
      offsetY: 1.2,
      compact: true,
      tone: step.serverState.includes('ESTAB') || step.serverState === 'DELIVERED' ? 'ok' : 'purple',
      inspect: serverSlab.userData.inspect
    });

    // Center Stacked Protocol Layers (bottom = L2, top = L7)
    const revLayers = step.layers.slice().reverse();
    for (let i = 0; i < revLayers.length; i++) {
      const layer = revLayers[i];
      const pal = NET_COLORS[layer.state] || NET_COLORS.active;
      const slab = createCompositeSlab({
        width: 2.85 - i * 0.14,
        height: 0.56,
        depth: 1.85 - i * 0.08,
        bodyColor: pal.body,
        accentColor: pal.accent,
        glow: i === revLayers.length - 1,
        title: layer.title,
        subtitle: layer.sub,
        labelBg: pal.labelBg,
        labelAccent: pal.labelAccent,
        anisotropy: viewport.maxAnisotropy,
        inspect: {
          zone: 'IN-FLIGHT PACKET LAYER',
          title: layer.title,
          detail: layer.sub
        }
      });
      const y = 0.38 + i * (0.78 + exploded * 0.58);
      slab.position.set(0, y, 0);
      dynamicGroup.add(slab);
      layerMeshes.push(slab);
      pickables.push(slab);
    }

    const topY = 0.38 + (revLayers.length - 1) * (0.78 + exploded * 0.58) + 0.95;
    labels.push({
      title: step.packetTitle,
      sub: step.packetSub,
      pos: [0, topY, 0],
      compact: true,
      tone: pktPal.tone
    });

    // Animated directional flight arc between Client and Server
    const fromPt = step.direction === 's2c' ? new THREE.Vector3(3.1, 1.2, 0) : new THREE.Vector3(-3.1, 1.2, 0);
    const toPt = step.direction === 's2c' ? new THREE.Vector3(-3.1, 1.2, 0) : new THREE.Vector3(3.1, 1.2, 0);
    const wireColor = pktPal.accent;
    const arc = createCurvedTube(fromPt, toPt, {
      color: wireColor,
      arcHeight: topY + 0.45,
      radius: 0.06,
      emissiveIntensity: 0.5
    });
    dynamicGroup.add(arc);

    for (let b = 0; b < 2; b++) {
      const bead = new THREE.Mesh(
        new THREE.SphereGeometry(0.15, 16, 16),
        new THREE.MeshStandardMaterial({ color: wireColor, emissive: wireColor, emissiveIntensity: 0.8, roughness: 0.2 })
      );
      dynamicGroup.add(bead);
      pulseBeads.push({ mesh: bead, curve: arc.userData.curve, phase: b * 0.5 });
    }

    viewport.setContinuous(pulseBeads.length > 0);
    viewport.setInteractables(pickables, handlePick);
    viewport.setLabels(labels);
    viewport.requestRender();
  }

  function render() {
    const info = summarizeNetworkStep(scenarioId, stepIdx);
    const sc = info.scenario;
    const step = info.step;

    panel.querySelector('#net3d-hud-title').textContent = sc.label;
    panel.querySelector('#net3d-hud-step').textContent = `Step ${info.stepIdx + 1} / ${info.totalSteps}`;
    panel.querySelector('#net3d-metric').textContent =
      `Client: ${info.clientState} · Server: ${info.serverState}`;

    const statusEl = panel.querySelector('#net3d-status');
    statusEl.className = 'lab-status' + (info.hasHazard ? ' is-warn' : '');
    statusEl.textContent = `${step.label}: ${step.desc}`;

    panel.querySelector('#net3d-code').innerHTML = L.renderCodeListing(sc.code, step.line, info.hasHazard);
    panel.querySelector('#net3d-lesson-title').textContent = sc.lesson.title;
    panel.querySelector('#net3d-lesson-summary').textContent = sc.lesson.summary;
    panel.querySelector('#net3d-lesson-list').innerHTML = sc.lesson.takeaways
      .map((t) => `<li>${L.esc(t)}</li>`)
      .join('');

    panel.querySelectorAll('[data-net-scenario]').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-net-scenario') === scenarioId ? 'true' : 'false');
    });

    panel.querySelector('#net3d-prev').disabled = info.stepIdx === 0;
    panel.querySelector('#net3d-next').disabled = info.stepIdx === info.totalSteps - 1;

    rebuildScene(step);
  }

  function stopPlay() {
    playing = false;
    if (playTimer) {
      window.clearInterval(playTimer);
      playTimer = null;
    }
    const playBtn = panel.querySelector('#net3d-play');
    if (playBtn) playBtn.textContent = 'Play';
  }

  function selectScenario(nextId) {
    if (!NETWORK_SCENARIOS[nextId]) return;
    stopPlay();
    scenarioId = nextId;
    stepIdx = 0;
    if (helpers && helpers.renderConceptCheck) {
      helpers.renderConceptCheck(panel.querySelector('#net3d-check-slot'), `net3d-${scenarioId}`, NETWORK_SCENARIOS[scenarioId].check);
    }
    render();
  }

  panel.querySelectorAll('[data-net-scenario]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectScenario(btn.getAttribute('data-net-scenario'));
      playTone(460, 0.05);
    });
  });

  panel.querySelector('#net3d-prev').addEventListener('click', () => {
    stopPlay();
    if (stepIdx > 0) {
      stepIdx--;
      playTone(390, 0.05);
      render();
    }
  });

  panel.querySelector('#net3d-next').addEventListener('click', () => {
    stopPlay();
    const sc = NETWORK_SCENARIOS[scenarioId];
    if (stepIdx < sc.steps.length - 1) {
      stepIdx++;
      playTone(sc.steps[stepIdx].packetKind === 'danger' ? 230 : 540, 0.06);
      render();
    }
  });

  panel.querySelector('#net3d-reset').addEventListener('click', () => {
    stopPlay();
    stepIdx = 0;
    targetExploded = 0;
    panel.querySelector('#net3d-explode').value = '0';
    panel.querySelector('#net3d-explode-val').textContent = '0%';
    render();
  });

  panel.querySelector('#net3d-play').addEventListener('click', () => {
    if (playing) {
      stopPlay();
      return;
    }
    const sc = NETWORK_SCENARIOS[scenarioId];
    if (stepIdx >= sc.steps.length - 1) stepIdx = 0;
    playing = true;
    panel.querySelector('#net3d-play').textContent = 'Pause';
    render();
    playTimer = window.setInterval(() => {
      const cur = NETWORK_SCENARIOS[scenarioId];
      if (stepIdx < cur.steps.length - 1) {
        stepIdx++;
        render();
      } else {
        stopPlay();
      }
    }, 1800);
  });

  panel.querySelector('#net3d-explode').addEventListener('input', (ev) => {
    const val = Number(ev.target.value);
    targetExploded = val / 100;
    panel.querySelector('#net3d-explode-val').textContent = `${val}%`;
    if (viewport) viewport.requestRender();
  });

  panel.querySelectorAll('[data-cam]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!viewport) return;
      const preset = btn.getAttribute('data-cam');
      if (preset === 'overview') viewport.flyTo([0.0, 5.3, 12.6], [0, 1.5, 0]);
      else if (preset === 'packet') viewport.flyTo([0.0, 3.8, 7.6], [0, 1.55, 0]);
      else if (preset === 'server') viewport.flyTo([4.5, 3.6, 8.2], [3.5, 1.2, 0]);
    });
  });

  const labelsToggle = panel.querySelector('#net3d-labels-toggle');
  labelsToggle.addEventListener('click', () => {
    const next = labelsToggle.getAttribute('aria-pressed') !== 'true';
    labelsToggle.setAttribute('aria-pressed', next ? 'true' : 'false');
    labelsToggle.textContent = next ? 'Labels: ON' : 'Labels: OFF';
    if (viewport) viewport.setLabelsVisible(next);
  });

  const dockWrap = panel.querySelector('#net3d-dock-wrap');
  const dockToggle = panel.querySelector('#net3d-dock-toggle');
  const toggleDock = () => {
    dockCollapsed = !dockCollapsed;
    dockWrap.classList.toggle('is-collapsed', dockCollapsed);
    dockToggle.setAttribute('aria-expanded', dockCollapsed ? 'false' : 'true');
    dockToggle.textContent = dockCollapsed ? 'Controls' : 'Hide Controls';
  };
  dockToggle.addEventListener('click', toggleDock);

  function handlePick(info) {
    panel.querySelector('#net3d-inspect').innerHTML =
      `<strong>${L.esc(info.zone)} &middot; ${L.esc(info.title)}</strong> - ${L.esc(info.detail)}`;
    playTone(620, 0.04);
  }

  selectScenario(scenarioId);

  return {
    selectScenario,
    setVisible(visible) {
      if (viewport) viewport.setActive(visible);
      if (!visible) stopPlay();
    },
    toggleDock
  };
}
