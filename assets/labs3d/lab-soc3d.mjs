/* ==========================================================================
   Lab H: 3D SOC Network Topology & SIEM Packet Attack Simulator (Three.js)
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
import { SOC_NODES, SOC_SCENARIOS } from './sim-logic.mjs';

const NODE_STYLE = {
  external: { body: sceneColors.redDeep, accent: sceneColors.redLight, h: 1.15, w: 1.85, d: 1.35 },
  firewall: { body: sceneColors.amberDeep, accent: sceneColors.amberLight, h: 1.55, w: 1.45, d: 2.15 },
  server: { body: sceneColors.primaryDeep, accent: sceneColors.primaryLight, h: 1.85, w: 1.55, d: 1.45 },
  workstation: { body: sceneColors.neutral, accent: sceneColors.cyanLight, h: 0.95, w: 1.75, d: 1.35 },
  siem: { body: sceneColors.tealDeep, accent: sceneColors.tealLight, h: 1.5, w: 2.0, d: 1.6 }
};

export function initSoc3dLab(panel, helpers) {
  const L = window.mcqLabs;
  let scenarioId = 'ssh_brute';
  let defenseEnabled = false;
  let running = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seq = 1;
  let logEntries = [];
  let dockCollapsed = false;

  panel.innerHTML =
    '<div class="lab-panel-head">' +
      '<div>' +
        '<span class="kicker">Lab H &middot; SOC Telemetry &amp; Defense</span>' +
        '<h2>Network Topology &amp; Packet Attack Simulator</h2>' +
      '</div>' +
      '<div class="lab-meta-inline">' +
        '<span id="soc3d-mitre">T1110.001 Brute Force</span>' +
        '<span aria-hidden="true">&middot;</span>' +
        '<span id="soc3d-posture">Posture: Unmitigated</span>' +
      '</div>' +
    '</div>' +
    '<p class="lab-guide">' +
      '<strong>How to explore:</strong> Watch live attack packets traverse the enterprise network and generate SIEM events. Toggle the Perimeter Defense / EDR Rule to intercept malicious packets mid-flight while legitimate traffic continues.' +
    '</p>' +
    '<div class="lab-controls">' +
      '<div class="lab-preset-row" role="group" aria-label="SOC attack scenarios">' +
        Object.values(SOC_SCENARIOS).map((sc) =>
          `<button type="button" class="lab-chip" data-soc-scenario="${sc.id}" aria-pressed="${sc.id === scenarioId ? 'true' : 'false'}">${L.esc(sc.label)}</button>`
        ).join('') +
      '</div>' +
      '<button type="button" class="btn btn-primary" id="soc3d-defense-toggle" aria-pressed="false">Defense Rule: OFF (Click to Block)</button>' +
    '</div>' +
    '<div class="lab3d-stage" data-testid="soc3d-stage">' +
      '<div class="lab3d-hud-top">' +
        '<span class="lab3d-hud-title" id="soc3d-hud-title">SSH Brute Force</span>' +
        '<span class="lab3d-hud-sep" aria-hidden="true">&middot;</span>' +
        '<span class="lab3d-hud-step" id="soc3d-hud-state">ATTACK REACHING TARGET</span>' +
      '</div>' +
      '<div class="lab3d-mount" id="soc3d-canvas-mount"></div>' +
      '<div class="lab3d-dock-wrap" id="soc3d-dock-wrap">' +
        '<button type="button" class="lab3d-dock-toggle" id="soc3d-dock-toggle" aria-expanded="true">Hide Controls</button>' +
        '<div class="lab3d-dock" id="soc3d-dock">' +
          '<div class="lab3d-dock-group">' +
            '<button type="button" class="btn btn-primary lab3d-btn-sm" id="soc3d-emit">Send Attack Burst</button>' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="soc3d-pause">Pause Packets</button>' +
            '<button type="button" class="btn btn-ghost lab3d-btn-sm" id="soc3d-clear">Clear Logs</button>' +
          '</div>' +
          '<div class="lab3d-dock-group" role="group" aria-label="Network camera presets">' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-soc-cam="iso">Topology</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-soc-cam="fw">Firewall</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-soc-cam="siem">SIEM Hub</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" id="soc3d-labels-toggle" aria-pressed="true">Labels: ON</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="lab-status" id="soc3d-status" role="status" aria-live="polite"></div>' +
    '<div class="lab3d-inspect-bar" id="soc3d-inspect">Click any server rack, firewall, or SIEM node to inspect its IP address and telemetry role.</div>' +
    '<div class="lab-split">' +
      '<div class="lab-subcard">' +
        '<h3 class="lab-subcard-title" id="soc3d-query-title">SIEM Detection Query</h3>' +
        '<pre class="code-block" id="soc3d-query-code" style="margin-top:0"></pre>' +
        '<p class="lab-lesson-summary" id="soc3d-summary" style="margin-top:0.65rem"></p>' +
      '</div>' +
      '<div class="lab-subcard">' +
        '<h3 class="lab-subcard-title">Live SIEM Event Stream</h3>' +
        '<div class="soc-log-console" id="soc3d-logs" role="log" aria-live="polite"></div>' +
      '</div>' +
    '</div>' +
    '<div id="soc3d-check-slot"></div>';

  const mountEl = panel.querySelector('#soc3d-canvas-mount');
  const viewport = createStudioViewport(mountEl, {
    ariaLabel: '3D SOC Network Topology and Packet Attack Simulator',
    cameraPos: [0.2, 7.6, 12.6],
    target: [0, 0.55, 0.45],
    minDistance: 4.5,
    maxDistance: 22
  });

  const topologyGroup = new THREE.Group();
  const dynamicGroup = new THREE.Group();
  const nodePos = {};
  const nodeMeshes = {};
  let shieldMesh = null;
  let packetActors = [];

  if (viewport) {
    viewport.scene.add(topologyGroup);
    viewport.scene.add(dynamicGroup);

    const pickables = [];
    for (const n of SOC_NODES) {
      const st = NODE_STYLE[n.kind];
      const slab = createCompositeSlab({
        width: st.w,
        height: st.h,
        depth: st.d,
        bodyColor: st.body,
        accentColor: st.accent,
        glow: n.kind === 'siem' || n.kind === 'firewall',
        title: n.label,
        subtitle: n.ip,
        labelBg: sceneColors.neutralDeep,
        labelAccent: '#' + st.accent.toString(16).padStart(6, '0'),
        anisotropy: viewport.maxAnisotropy,
        inspect: {
          label: n.label,
          ip: n.ip,
          role: n.role
        }
      });
      slab.position.set(n.x, 0, n.z);
      topologyGroup.add(slab);
      pickables.push(slab);
      nodePos[n.id] = new THREE.Vector3(n.x, st.h * 0.55, n.z);
      nodeMeshes[n.id] = { mesh: slab, h: st.h, node: n };

      const shadow = createContactShadowDisc(1.35);
      shadow.position.set(n.x, 0.015, n.z);
      topologyGroup.add(shadow);
    }

    // Permanent subtle network conduits
    const links = [
      ['ext', 'fw'],
      ['fw', 'dmz'],
      ['fw', 'ws'],
      ['dmz', 'ad'],
      ['ws', 'ad'],
      ['dmz', 'siem'],
      ['ad', 'siem'],
      ['fw', 'siem']
    ];
    for (const [a, b] of links) {
      const conduit = createCurvedTube(nodePos[a], nodePos[b], {
        color: sceneColors.neutral,
        arcHeight: 0.32,
        radius: 0.032,
        emissiveIntensity: 0.08
      });
      topologyGroup.add(conduit);
    }

    // Translucent perimeter defense shield around Firewall (visible when defenseEnabled)
    const shieldGeo = new THREE.CylinderGeometry(1.55, 1.55, 2.2, 24, 1, true);
    const shieldMat = new THREE.MeshStandardMaterial({
      color: sceneColors.teal,
      emissive: new THREE.Color(sceneColors.teal),
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    shieldMesh = new THREE.Mesh(shieldGeo, shieldMat);
    shieldMesh.position.set(nodePos.fw.x, 1.1, nodePos.fw.z);
    shieldMesh.visible = false;
    topologyGroup.add(shieldMesh);

    viewport.setInteractables(pickables, (info) => {
      panel.querySelector('#soc3d-inspect').innerHTML =
        `<strong>${L.esc(info.label)}</strong> &middot; <code>${L.esc(info.ip)}</code> &middot; Role: ${L.esc(info.role)}`;
    });

    viewport.onUpdate((dt, elapsed) => {
      for (let i = 0; i < packetActors.length; i++) {
        const p = packetActors[i];
        if (running) p.current = (elapsed * p.speed + p.t) % 1;
        p.curve.getPoint(p.current ?? p.t, p.mesh.position);
      }
      if (running && shieldMesh && shieldMesh.visible) {
        shieldMesh.rotation.y = elapsed * 0.6;
      }
      return running;
    });
  }

  function pushLogEvent() {
    const sc = SOC_SCENARIOS[scenarioId];
    const ev = sc.buildEvent(defenseEnabled, seq++);
    logEntries.unshift(ev);
    if (logEntries.length > 7) logEntries.pop();
    renderLogs();
  }

  const logNodes = new Map();
  function renderLogs() {
    const box = panel.querySelector('#soc3d-logs');
    for (const [entry, node] of logNodes) {
      if (!logEntries.includes(entry)) { node.remove(); logNodes.delete(entry); }
    }
    if (logEntries.length === 0) {
      box.innerHTML = '<div class="soc-log-row">Waiting for telemetry... Click "Send Attack Burst" to inspect matching logs.</div>';
      return;
    }
    if (!logNodes.size) box.replaceChildren();
    for (let i = logEntries.length - 1; i >= 0; i--) {
      const ev = logEntries[i];
      if (logNodes.has(ev)) continue;
      const row = document.createElement('div'), tag = document.createElement('span'), code = document.createElement('code');
      row.className = 'soc-log-row is-' + ev.status;
      tag.className = 'soc-log-tag';
      tag.textContent = ev.status === 'blocked' ? 'BLOCKED' : ev.severity;
      code.textContent = ev.log;
      row.append(tag, code);
      box.prepend(row);
      logNodes.set(ev, row);
    }
  }

  function rebuild3dTraffic() {
    if (!viewport) return;
    clearGroup(dynamicGroup);
    packetActors = [];

    const sc = SOC_SCENARIOS[scenarioId];
    if (shieldMesh) shieldMesh.visible = defenseEnabled;

    const hopLimit = defenseEnabled ? Math.min(1, sc.path.length - 1) : sc.path.length - 1;
    const attackColor = defenseEnabled ? sceneColors.amber : sceneColors.red;

    // Attack path highlighted conduits + moving packet capsules
    for (let i = 0; i < hopLimit; i++) {
      const p1 = nodePos[sc.path[i]];
      const p2 = nodePos[sc.path[i + 1]];
      if (!p1 || !p2) continue;
      const tube = createCurvedTube(p1, p2, {
        color: attackColor,
        arcHeight: 0.72,
        radius: 0.06,
        emissiveIntensity: 0.55
      });
      dynamicGroup.add(tube);

      for (let k = 0; k < 2; k++) {
        const cap = new THREE.Mesh(
          new THREE.SphereGeometry(0.15, 14, 14),
          new THREE.MeshStandardMaterial({
            color: sceneColors.white,
            emissive: new THREE.Color(attackColor),
            emissiveIntensity: 0.9
          })
        );
        dynamicGroup.add(cap);
        packetActors.push({ mesh: cap, curve: tube.userData.curve, t: k * 0.5, speed: 0.45 });
      }
    }

    // Telemetry conduit to SIEM Collector (teal stream)
    const tp1 = nodePos[sc.telemetryPath[0]];
    const tp2 = nodePos[sc.telemetryPath[1]];
    if (tp1 && tp2) {
      const tTube = createCurvedTube(tp1, tp2, {
        color: sceneColors.teal,
        arcHeight: 0.95,
        radius: 0.05,
        emissiveIntensity: 0.45
      });
      dynamicGroup.add(tTube);

      const tOrb = new THREE.Mesh(
        new THREE.SphereGeometry(0.12, 12, 12),
        new THREE.MeshStandardMaterial({ color: sceneColors.white, emissive: new THREE.Color(sceneColors.teal), emissiveIntensity: 0.9 })
      );
      dynamicGroup.add(tOrb);
      packetActors.push({ mesh: tOrb, curve: tTube.userData.curve, t: 0.25, speed: 0.35 });
    }

    // Crisp status-aware screen-space labels for all 6 enterprise assets
    const attackerId = sc.path[0];
    const targetId = sc.path[sc.path.length - 1];
    const labels = SOC_NODES.map((n) => {
      const rec = nodeMeshes[n.id];
      let tone = 'default';
      let tag = n.ip;
      if (n.id === 'siem') {
        tone = 'ok';
        tag = `${n.ip} · SIEM`;
      } else if (n.id === 'fw' && defenseEnabled) {
        tone = 'ok';
        tag = `${n.ip} · BLOCK`;
      } else if (n.id === attackerId) {
        tone = 'danger';
        tag = `${n.ip} · SRC`;
      } else if (n.id === targetId) {
        tone = defenseEnabled ? 'ok' : 'danger';
        tag = `${n.ip} · ${defenseEnabled ? 'SAFE' : 'TARGET'}`;
      }
      return {
        title: n.label,
        sub: tag,
        tone,
        compact: true,
        object: rec.mesh,
        offsetY: n.id === 'ext' ? rec.h + 0.78 : rec.h + 0.16,
        inspect: rec.mesh.userData.inspect
      };
    });
    viewport.setLabels(labels);

    viewport.setContinuous(running);
    viewport.requestRender();
  }

  function renderUI() {
    const sc = SOC_SCENARIOS[scenarioId];
    panel.querySelector('#soc3d-mitre').textContent = sc.mitre;
    panel.querySelector('#soc3d-posture').textContent = defenseEnabled ? 'Posture: Contained' : 'Posture: Unmitigated';
    panel.querySelector('#soc3d-hud-title').textContent = sc.label;
    panel.querySelector('#soc3d-hud-state').textContent = defenseEnabled ? 'CONTAINED AT PERIMETER' : 'ATTACK REACHING TARGET';

    const defBtn = panel.querySelector('#soc3d-defense-toggle');
    defBtn.setAttribute('aria-pressed', defenseEnabled ? 'true' : 'false');
    defBtn.className = defenseEnabled ? 'btn btn-secondary' : 'btn btn-primary';
    defBtn.textContent = defenseEnabled ? 'Defense Rule: ON (Blocking Threat)' : 'Defense Rule: OFF (Click to Block)';

    const statusEl = panel.querySelector('#soc3d-status');
    statusEl.className = 'lab-status ' + (defenseEnabled ? 'is-ok' : 'is-ub');
    statusEl.innerHTML = defenseEnabled
      ? `<strong>Contained (${L.esc(sc.mitre)}):</strong> Perimeter WAF/IPS/EDR rule is intercepting malicious traffic and forwarding audit alerts to the SIEM.`
      : `<strong>Active Threat (${L.esc(sc.mitre)}):</strong> Malicious packets are reaching the target asset! Enable the Defense Rule above to block and compare logs.`;

    panel.querySelector('#soc3d-query-title').textContent = `Detection Query (${sc.queryLang})`;
    panel.querySelector('#soc3d-query-code').textContent = sc.query;
    panel.querySelector('#soc3d-summary').textContent = sc.summary;

    panel.querySelectorAll('[data-soc-scenario]').forEach((b) => {
      b.setAttribute('aria-pressed', b.getAttribute('data-soc-scenario') === scenarioId ? 'true' : 'false');
    });

    helpers.renderConceptCheck(panel.querySelector('#soc3d-check-slot'), `soc3d-${scenarioId}`, sc.check);
    rebuild3dTraffic();
    renderLogs();
  }

  panel.addEventListener('click', (ev) => {
    const scBtn = ev.target.closest('[data-soc-scenario]');
    if (scBtn) {
      scenarioId = scBtn.getAttribute('data-soc-scenario');
      logEntries = [];
      pushLogEvent();
      playTone(480, 0.05, 'triangle', 0.03);
      renderUI();
      return;
    }
    const camBtn = ev.target.closest('[data-soc-cam]');
    if (camBtn && viewport) {
      const p = camBtn.getAttribute('data-soc-cam');
      if (p === 'iso') viewport.flyTo([0.2, 6.8, 10.2], [0, 0.8, 0.3]);
      else if (p === 'fw') viewport.flyTo([-4.2, 4.2, 5.4], [-1.8, 0.9, 0.4]);
      else if (p === 'siem') viewport.flyTo([5.4, 4.4, 6.2], [3.0, 0.9, 1.4]);
    }
  });

  panel.querySelector('#soc3d-defense-toggle').addEventListener('click', () => {
    defenseEnabled = !defenseEnabled;
    playTone(defenseEnabled ? 640 : 320, 0.07, 'sine', 0.04);
    pushLogEvent();
    renderUI();
  });

  panel.querySelector('#soc3d-emit').addEventListener('click', () => {
    pushLogEvent();
    playTone(defenseEnabled ? 520 : 280, 0.05, 'triangle', 0.03);
  });

  panel.querySelector('#soc3d-pause').addEventListener('click', (ev) => {
    running = !running;
    ev.target.textContent = running ? 'Pause Packets' : 'Resume Packets';
    if (viewport) viewport.setContinuous(running);
  });

  panel.querySelector('#soc3d-clear').addEventListener('click', () => {
    logEntries = [];
    renderLogs();
  });

  panel.querySelector('#soc3d-labels-toggle').addEventListener('click', (ev) => {
    if (!viewport) return;
    const next = !viewport.areLabelsVisible();
    viewport.setLabelsVisible(next);
    ev.target.setAttribute('aria-pressed', next ? 'true' : 'false');
    ev.target.textContent = next ? 'Labels: ON' : 'Labels: OFF';
  });

  const toggleDock = () => {
    dockCollapsed = !dockCollapsed;
    panel.querySelector('#soc3d-dock-wrap').classList.toggle('is-collapsed', dockCollapsed);
    const btn = panel.querySelector('#soc3d-dock-toggle');
    btn.setAttribute('aria-expanded', dockCollapsed ? 'false' : 'true');
    btn.textContent = dockCollapsed ? 'Show Controls' : 'Hide Controls';
  };
  panel.querySelector('#soc3d-dock-toggle').addEventListener('click', toggleDock);

  pushLogEvent();
  renderUI();
  panel.querySelector('#soc3d-pause').textContent = running ? 'Pause Packets' : 'Resume Packets';

  return {
    setVisible(vis) {
      if (!vis) {
        running = false;
        panel.querySelector('#soc3d-pause').textContent = 'Resume Packets';
        if (viewport) viewport.setContinuous(false);
      }
      if (viewport) viewport.setActive(vis);
    },
    toggleDock,
    selectScenario(id) {
      if (SOC_SCENARIOS[id]) {
        scenarioId = id;
        logEntries = [];
        pushLogEvent();
        renderUI();
      }
    }
  };
}
