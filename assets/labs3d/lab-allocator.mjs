import { HEADER, createHeap, heapMetrics, previewAllocation, replayHeap } from './sim-allocator.mjs';

const scenarios = {
  fragmentation: [
    { type: 'allocate', id: 'A', size: 48 }, { type: 'allocate', id: 'B', size: 48 },
    { type: 'allocate', id: 'C', size: 48 }, { type: 'allocate', id: 'D', size: 48 },
    { type: 'allocate', id: 'E', size: 24 }, { type: 'free', id: 'A' }, { type: 'free', id: 'C' },
    { type: 'allocate', id: 'F', size: 80 }, { type: 'free', id: 'B' },
    { type: 'allocate', id: 'G', size: 80 }
  ],
  policies: [
    { type: 'allocate', id: 'A', size: 80 }, { type: 'allocate', id: 'B', size: 32 },
    { type: 'allocate', id: 'C', size: 48 }, { type: 'allocate', id: 'D', size: 24 },
    { type: 'free', id: 'A' }, { type: 'free', id: 'C' }, { type: 'allocate', id: 'E', size: 40 }
  ]
};

export function initAllocatorLab(panel, { renderConceptCheck }) {
  panel.innerHTML =
    '<div class="lab-panel-head">' +
      '<div>' +
        '<span class="kicker">Systems &amp; Memory &middot; 256-Byte Heap Model</span>' +
        '<h2>Memory Allocator Lab</h2>' +
      '</div>' +
      '<span class="lab-meta-inline">8-byte alignment &middot; First / Best / Worst fit &middot; Coalescing</span>' +
    '</div>' +
    '<p class="lab-guide"><strong>How to use:</strong> Allocate and free blocks in a fixed 256-byte heap. Each block has an 8-byte header, requests round up to 8-byte alignment, and a split requires room for a header plus at least 8 payload bytes. Click any allocated block in the heap bar to select it for freeing.</p>' +
    '<div class="lab-subcard">' +
      '<div class="allocator-controls">' +
        '<label>Placement <select id="allocator-policy"><option value="first">First fit</option><option value="best">Best fit</option><option value="worst">Worst fit</option></select></label>' +
        '<label>Free blocks <select id="allocator-coalescing"><option value="immediate">Merge on free</option><option value="deferred">Merge manually</option></select></label>' +
        '<label>Request bytes <input id="allocator-size" type="number" min="1" max="256" step="1" value="48"></label>' +
        '<button class="btn btn-primary" type="button" id="allocator-allocate">Allocate</button>' +
        '<label>Live allocation <select id="allocator-live"></select></label>' +
        '<button class="btn btn-secondary" type="button" id="allocator-free">Free</button>' +
        '<button class="btn btn-secondary" type="button" id="allocator-merge">Coalesce free blocks</button>' +
      '</div>' +
      '<p id="allocator-preview" class="card-meta"></p><p id="allocator-notice" role="status"></p>' +
      '<div class="allocator-controls">' +
        '<label>Guided workload <select id="allocator-scenario"><option value="fragmentation">Fragmentation and merging</option><option value="policies">Compare fit policies</option></select></label>' +
        '<button class="btn btn-secondary" type="button" id="allocator-load">Load workload</button>' +
        '<button class="btn btn-secondary" type="button" id="allocator-run">Run next workload action</button>' +
        '<button class="btn btn-secondary" type="button" id="allocator-undo">Undo action</button>' +
        '<button class="btn btn-secondary" type="button" id="allocator-reset">Clear heap</button>' +
      '</div>' +
      '<p id="allocator-progress" class="card-meta"></p>' +
    '</div>' +
    '<div class="lab-subcard">' +
      '<label>Operation trace <select id="allocator-operation"></select></label>' +
      '<div class="allocator-visual" aria-hidden="true" id="allocator-visual"></div>' +
      '<p class="allocator-legend">Header &middot; Used payload &middot; Free payload &middot; Highlighted block</p>' +
      '<p id="allocator-metrics" class="card-meta"></p>' +
      '<div class="allocator-table-wrap"><table><caption>Blocks in the displayed frame</caption><thead><tr><th scope="col">Offset</th><th scope="col">Total bytes</th><th scope="col">Payload bytes</th><th scope="col">State</th></tr></thead><tbody id="allocator-blocks"></tbody></table></div>' +
      '<div class="allocator-controls">' +
        '<button class="btn btn-secondary" type="button" id="allocator-prev">Previous frame</button>' +
        '<button class="btn btn-secondary" type="button" id="allocator-next">Next frame</button>' +
        '<button class="btn btn-primary" type="button" id="allocator-play">Play trace</button>' +
        '<label>Speed <select id="allocator-speed"><option value="1000">Slow</option><option value="600" selected>Normal</option><option value="300">Fast</option></select></label>' +
      '</div>' +
      '<label for="allocator-step">Trace frame</label><input id="allocator-step" type="range" min="0" max="1" value="0">' +
      '<p id="allocator-status" class="lab-status" role="status"></p>' +
    '</div>' +
    '<div class="lab-subcard">' +
      '<h3 class="lab-subcard-title">Try a challenge</h3><ol class="lab-lesson-list"><li>Load the fragmentation workload and run through the failed 80-byte request.</li>' +
      '<li>Free B and inspect the merge. Try the next 80-byte request.</li>' +
      '<li>Load the policy workload. Change placement after its final action and compare the selected offset.</li></ol>' +
      '<details class="tutorial-deep"><summary>Worked guidance</summary><div class="tutorial-deep-body"><p>Freeing A and C leaves two separated 48-byte payloads. The 80-byte request cannot fit. Freeing B lets the three adjacent blocks merge. Changing policy replays the same action history from an empty heap.</p></div></details>' +
      '<p class="card-meta"><a href="cpp-questions.html#module-ownership">C++ lifetime &amp; ownership module</a> &middot; <a href="cpp-questions.html?category=Memory%20Management">Memory management practice</a> &middot; <a href="labs.html#memory3d">Memory and call stack lab</a> &middot; Reference: <a href="https://web.stanford.edu/class/archive/cs/cs107/cs107.1224/lectures/14/14-ManagingTheHeap1.html" target="_blank" rel="noopener noreferrer">Stanford CS107 Managing the heap</a></p>' +
    '</div>';
  const el = id => panel.querySelector('#allocator-' + id);
  let history = [], replay = replayHeap([]), operation = -1, frame = 0, timer = null;
  let scenario = 'fragmentation', cursor = 0, visible = !panel.hidden;
  const options = () => ({ policy: el('policy').value, coalesce: el('coalescing').value === 'immediate' });
  function stop() {
    if (timer !== null) window.clearInterval(timer);
    timer = null; el('play').textContent = 'Play trace';
  }
  function live() { return replay.state; }
  function frames() { return operation < 0 ? [] : replay.operations[operation].frames; }
  function currentBlocks() { return operation < 0 ? live().blocks : frames()[frame].blocks; }
  function rebuild() {
    stop();
    replay = replayHeap(history, options());
    operation = history.length - 1;
    frame = operation < 0 ? 0 : replay.operations[operation].frames.length - 1;
    render();
  }
  function describe(action) {
    return action.type === 'allocate' ? 'Allocate ' + action.id + ' (' + action.size + ' B)' :
      action.type === 'free' ? 'Free ' + action.id : 'Coalesce';
  }
  function append(action, fromScenario) {
    if (history.length >= 60) { el('notice').textContent = 'History limit reached. Undo or clear the heap.'; return; }
    if (!fromScenario) scenario = null;
    history.push(action);
    rebuild();
    el('notice').textContent = describe(action) + '. Inspect the trace or play it.';
  }
  function render() {
    const blocks = currentBlocks(), metric = heapMetrics({ blocks });
    const active = operation < 0 ? null : frames()[frame];
    const visual = el('visual'), table = el('blocks');
    visual.textContent = ''; table.textContent = '';
    for (const block of blocks) {
      const segment = document.createElement('div');
      segment.className = 'allocator-segment' + (active?.highlight === block.start ? ' is-highlight' : '');
      segment.style.flexGrow = block.size;
      const header = document.createElement('span');
      header.className = 'allocator-header'; header.textContent = 'H';
      header.style.flexGrow = HEADER;
      const payload = document.createElement('span');
      payload.className = block.id ? 'allocator-used' : 'allocator-free';
      payload.style.flexGrow = block.size - HEADER;
      payload.textContent = block.id || 'Free';
      segment.title = block.id
        ? 'Block ' + block.id + ' at offset ' + block.start + ' (' + block.requested + ' B requested, ' + block.size + ' B total)'
        : 'Free block at offset ' + block.start + ' (' + (block.size - HEADER) + ' B payload)';
      segment.addEventListener('click', () => {
        if (block.id && [...el('live').options].some(opt => opt.value === block.id)) {
          el('live').value = block.id;
          el('notice').textContent = 'Selected live block ' + block.id + ' at offset ' + block.start + '. Click Free to release it.';
        } else {
          el('notice').textContent = block.id
            ? 'Block ' + block.id + ' (offset ' + block.start + ') is not live in the latest heap frame.'
            : 'Free region at offset ' + block.start + ' (' + (block.size - HEADER) + ' B payload available).';
        }
      });
      segment.append(header, payload); visual.appendChild(segment);
      const row = document.createElement('tr');
      [block.start, block.size, block.size - HEADER,
        block.id ? block.id + ' · requested ' + block.requested + ' B' : 'Free'].forEach(value => {
        const cell = document.createElement('td'); cell.textContent = value; row.appendChild(cell);
      });
      if (active?.highlight === block.start) row.className = 'is-highlight';
      table.appendChild(row);
    }
    el('metrics').textContent = 'Requested ' + metric.requested + ' B · Internal slack ' + metric.slack +
      ' B · Headers ' + metric.headers + ' B · Free payload ' + metric.free +
      ' B · Largest free payload ' + metric.largest + ' B · Free outside largest block ' + metric.scattered + ' B.';
    el('operation').textContent = '';
    if (!history.length) {
      const opt = document.createElement('option'); opt.textContent = 'No operations'; el('operation').appendChild(opt);
    } else history.forEach((action, index) => {
      const opt = document.createElement('option');
      opt.value = index; opt.textContent = (index + 1) + '. ' + describe(action) +
        (replay.operations[index].outcome.ok ? '' : ' · failed');
      el('operation').appendChild(opt);
    });
    el('operation').disabled = !history.length;
    if (history.length) el('operation').value = operation;
    el('step').max = Math.max(1, frames().length - 1);
    el('step').value = frame;
    el('step').disabled = !history.length;
    el('prev').disabled = frame === 0;
    el('next').disabled = !history.length || frame === frames().length - 1;
    el('play').disabled = !history.length;
    el('status').textContent = active ? 'Frame ' + (frame + 1) + ' of ' + frames().length + ' · ' + active.message : 'Empty heap. Ready to allocate.';
    const liveSelect = el('live'), old = liveSelect.value;
    liveSelect.textContent = '';
    for (const block of live().blocks.filter(b => b.id !== null)) {
      const opt = document.createElement('option'); opt.value = block.id;
      opt.textContent = block.id + ' · ' + block.requested + ' B at ' + block.start;
      liveSelect.appendChild(opt);
    }
    if ([...liveSelect.options].some(opt => opt.value === old)) liveSelect.value = old;
    liveSelect.disabled = !liveSelect.options.length;
    el('free').disabled = liveSelect.disabled || history.length >= 60;
    el('allocate').disabled = history.length >= 60;
    el('merge').disabled = history.length >= 60;
    el('undo').disabled = !history.length;
    el('run').disabled = !scenario || cursor >= scenarios[scenario].length || history.length >= 60;
    el('progress').textContent = scenario ? 'Workload action ' + cursor + ' of ' + scenarios[scenario].length :
      'Custom history · Load a workload to start guided steps.';
    preview();
  }
  function preview() {
    const size = Number(el('size').value);
    if (!Number.isInteger(size) || size < 1 || size > 256) {
      el('preview').textContent = 'Enter a whole number from 1 to 256.'; return;
    }
    const choices = ['first', 'best', 'worst'].map(policy => {
      const p = previewAllocation(live(), size, policy);
      return policy + ' fit: ' + (p.start === null ? 'no fit' : 'offset ' + p.start);
    });
    el('preview').textContent = 'Next request on the live heap · ' + choices.join(' · ') + '.';
  }
  function advance(value) {
    frame = Math.max(0, Math.min(frames().length - 1, value)); render();
  }
  function play() {
    if (!visible || !history.length) return;
    if (frame === frames().length - 1) advance(0);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      advance(frames().length - 1); return;
    }
    el('play').textContent = 'Pause trace';
    timer = window.setInterval(() => {
      advance(frame + 1);
      if (frame === frames().length - 1) stop();
    }, Number(el('speed').value));
  }
  function clear() { history = []; cursor = 0; rebuild(); }
  el('allocate').addEventListener('click', () => {
    const size = Number(el('size').value);
    if (!Number.isInteger(size) || size < 1 || size > 256) { preview(); return; }
    let id = 'M1', n = 1;
    while (history.some(a => a.type === 'allocate' && a.id === id)) id = 'M' + (++n);
    append({ type: 'allocate', id, size }, false);
  });
  el('free').addEventListener('click', () => { if (el('live').value) append({ type: 'free', id: el('live').value }, false); });
  el('merge').addEventListener('click', () => append({ type: 'coalesce' }, false));
  el('load').addEventListener('click', () => { scenario = el('scenario').value; clear(); el('notice').textContent = 'Workload loaded.'; });
  el('run').addEventListener('click', () => {
    if (!scenario || cursor >= scenarios[scenario].length) return;
    const action = scenarios[scenario][cursor++];
    append(action, true);
  });
  el('undo').addEventListener('click', () => {
    if (!history.length) return;
    history.pop(); if (scenario) cursor = Math.max(0, cursor - 1);
    rebuild(); el('notice').textContent = 'Last action removed.';
  });
  el('reset').addEventListener('click', () => { scenario = null; clear(); el('notice').textContent = 'Heap cleared.'; });
  el('policy').addEventListener('change', rebuild);
  el('coalescing').addEventListener('change', rebuild);
  el('size').addEventListener('input', preview);
  el('operation').addEventListener('change', () => { stop(); operation = Number(el('operation').value); frame = 0; render(); });
  el('step').addEventListener('input', () => { stop(); advance(Number(el('step').value)); });
  el('prev').addEventListener('click', () => { stop(); advance(frame - 1); });
  el('next').addEventListener('click', () => { stop(); advance(frame + 1); });
  el('play').addEventListener('click', () => { if (timer !== null) stop(); else play(); });
  el('speed').addEventListener('change', () => { if (timer !== null) { stop(); play(); } });
  rebuild();
  const slot = document.createElement('div'); panel.appendChild(slot);
  renderConceptCheck(slot, 'allocator-check', {
    prompt: 'Why can a request fail when the sum of free payload bytes exceeds the request?',
    options: ['The free space may be split into blocks that are each too small.', 'All free blocks automatically move together.', 'Headers never consume space.'],
    correct: 0,
    explanation: 'A request needs one contiguous block large enough for its aligned payload and header.'
  });
  return { setVisible(value) { visible = value; if (!value) stop(); } };
}
