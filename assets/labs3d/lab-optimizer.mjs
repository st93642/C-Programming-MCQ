import { OPTIMIZER_EXAMPLES, sourceLines, optimizerStages, execute, formatInstruction } from './sim-optimizer.mjs';

const svgNS = 'http://www.w3.org/2000/svg';

export function initOptimizerLab(panel, { renderConceptCheck }) {
  panel.innerHTML =
    '<div class="lab-panel-head">' +
      '<div>' +
        '<span class="kicker">Compilers &amp; IR &middot; Pass Pipeline Visualizer</span>' +
        '<h2>Compiler Optimization Lab</h2>' +
      '</div>' +
      '<span class="lab-meta-inline">Constant folding &middot; CSE &middot; Dead-code elimination</span>' +
    '</div>' +
    '<p class="lab-goal"><strong>Goal:</strong> Step through Combined passes to watch constant folding, CSE, and dead-code elimination shrink the IR while preserving the return value.</p>' +
    '<div class="lab-subcard">' +
      '<div class="optimizer-controls">' +
        '<label>Example <select id="optimizer-example"></select></label>' +
        '<label>Input x <input id="optimizer-x" type="number" min="-20" max="20" step="1" value="4"></label>' +
        '<label>Input y <input id="optimizer-y" type="number" min="-20" max="20" step="1" value="3"></label>' +
      '</div><p id="optimizer-input-status" role="status"></p>' +
      '<div class="optimizer-stages" role="group" aria-label="Optimization stages" id="optimizer-stages"></div>' +
      '<div class="optimizer-controls">' +
        '<button class="btn btn-secondary" type="button" id="optimizer-prev">Previous pass</button>' +
        '<button class="btn btn-primary" type="button" id="optimizer-play">Play passes</button>' +
        '<button class="btn btn-secondary" type="button" id="optimizer-next">Next pass</button>' +
        '<button class="btn btn-secondary" type="button" id="optimizer-reset">Reset</button>' +
      '</div>' +
      '<p id="optimizer-status" class="lab-status" role="status"></p>' +
      '<div class="optimizer-graph-wrap"><svg id="optimizer-graph" aria-hidden="true"></svg></div>' +
      '<p id="optimizer-result" class="lab-status"></p>' +
    '</div>' +
    '<div class="lab-split"><section class="lab-subcard"><h3 class="lab-subcard-title">Source function</h3><ol class="optimizer-source" id="optimizer-source"></ol></section>' +
      '<section class="lab-subcard"><h3 class="lab-subcard-title">Changes in this pass</h3><p id="optimizer-description"></p><ul id="optimizer-changes"></ul></section></div>' +
    '<div class="lab-subcard">' +
      '<h3 class="lab-subcard-title">Executed IR for current inputs</h3><p class="card-meta">Select an IR instruction below to highlight its inputs and source line in the dependency graph above.</p>' +
      '<div class="allocator-table-wrap"><table class="optimizer-table"><caption>Executed IR for the current inputs</caption><thead><tr><th scope="col">Instruction</th><th scope="col">Value</th><th scope="col">Source line</th></tr></thead><tbody id="optimizer-ir"></tbody></table></div>' +
    '</div>' +
    '<div class="lab-subcard">' +
      '<h3 class="lab-subcard-title">Try a challenge</h3><ol class="lab-lesson-list"><li>Use Combined passes and advance to Fold and propagate. Find the constant that replaces the multiplication.</li>' +
        '<li>Advance to Reuse expressions and identify the reused temporary.</li>' +
        '<li>Advance to Remove dead code. Change y and check that the return value still matches the original.</li></ol>' +
      '<details class="tutorial-deep"><summary>Worked guidance</summary><div class="tutorial-deep-body"><p>The scale becomes 12. The two instances of x + 12 share one temporary. The unused multiplication is removed because it has no effect on the return value.</p></div></details>' +
      '<p class="card-meta"><a href="labs.html#panel-comp3d">Build and linker lab</a> &middot; <a href="cpp-questions.html#module-templates">C++ templates &amp; deduction module</a> &middot; Reference: <a href="https://opencs.aalto.fi/en/courses/programming-languages/part-7/3-compiler-optimization-techniques" target="_blank" rel="noopener noreferrer">Aalto compiler optimization techniques</a></p>' +
    '</div>' +
    '<div id="optimizer-check"></div>';
  const el = name => panel.querySelector('#optimizer-' + name);
  for (const [id, example] of Object.entries(OPTIMIZER_EXAMPLES)) {
    const option = document.createElement('option');
    option.value = id; option.textContent = example.label; el('example').append(option);
  }
  let stage = 0, selected = null, timer = null, visible = !panel.hidden;
  const example = () => OPTIMIZER_EXAMPLES[el('example').value];
  const inputs = () => ({ x: Number(el('x').value), y: Number(el('y').value) });
  function validInputs() {
    return ['x', 'y'].every(name => el(name).value.trim() !== '' &&
      Number.isInteger(Number(el(name).value)) && Math.abs(Number(el(name).value)) <= 20);
  }
  function stop() {
    if (timer !== null) window.clearInterval(timer);
    timer = null; el('play').textContent = 'Play passes';
  }
  function drawGraph(ir) {
    const svg = el('graph'), nodes = [], depths = new Map([['x', 0], ['y', 0]]);
    const make = (tag, attrs, content) => {
      const item = document.createElementNS(svgNS, tag);
      for (const [key, value] of Object.entries(attrs)) item.setAttribute(key, value);
      if (content !== undefined) item.textContent = content;
      return item;
    };
    nodes.push({ id: 'x', label: 'Input x', depth: 0, args: [] }, { id: 'y', label: 'Input y', depth: 0, args: [] });
    for (const ins of ir.instructions) {
      const depth = 1 + Math.max(0, ...ins.args.map(a => depths.get(a) ?? 0));
      depths.set(ins.dest, depth);
      nodes.push({ id: ins.dest, label: formatInstruction(ins), depth, args: ins.args });
    }
    const depth = 1 + (depths.get(ir.result) ?? 0);
    nodes.push({ id: 'return', label: 'Return ' + ir.result, depth, args: [ir.result] });
    const levels = new Map();
    nodes.forEach(node => { if (!levels.has(node.depth)) levels.set(node.depth, []); levels.get(node.depth).push(node); });
    const naturalWidth = Math.max(340, ...[...levels.values()].map(group => (group.length + 1) * 164));
    const available = svg.parentElement.clientWidth;
    const longest = Math.max(...nodes.map(node => String(node.label).length));
    const nodeWidth = Math.max(150, Math.ceil(longest * 8 + 26));
    const required = Math.max(naturalWidth, ...[...levels.values()].map(group => (group.length + 1) * (nodeWidth + 14)));
    const compact = available > 0 && available < required;
    const width = compact ? available : naturalWidth;
    const height = compact ? nodes.length * 58 + 12 : (Math.max(...nodes.map(node => node.depth)) + 1) * 78 + 12;
    svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
    svg.replaceChildren();
    const positions = new Map();
    if (compact) {
      nodes.forEach((node, i) => positions.set(node.id, { x: (width + 32) / 2, y: 12 + i * 58 }));
    } else {
      for (const [d, group] of levels) group.forEach((node, i) => {
        positions.set(node.id, { x: width * (i + 1) / (group.length + 1), y: 12 + d * 78 });
      });
    }
    const defs = make('defs', {});
    const marker = make('marker', { id: 'optimizer-arrow', markerWidth: 7, markerHeight: 7, refX: 6, refY: 3, orient: 'auto' });
    marker.append(make('path', { d: 'M0 0 L6 3 L0 6 Z', fill: 'currentColor' }));
    defs.append(marker); svg.append(defs);
    const highlighted = new Set([selected]);
    const chosen = ir.instructions.find(ins => ins.dest === selected);
    chosen?.args.forEach(a => highlighted.add(a));
    for (const node of nodes) {
      const to = positions.get(node.id);
      for (const arg of new Set(node.args)) {
        const from = positions.get(arg);
        if (!from) continue;
        const active = node.id === selected;
        svg.append(make('path', {
          d: compact
            ? 'M36 ' + (from.y + 28) + ' C6 ' + (from.y + 28) + ' 6 ' + (to.y + 10) + ' 34 ' + (to.y + 10)
            : 'M' + from.x + ' ' + (from.y + 38) + ' C' + from.x + ' ' + (from.y + 58) + ' ' + to.x + ' ' + (to.y - 20) + ' ' + to.x + ' ' + to.y,
          class: 'optimizer-edge' + (active ? ' is-active' : ''), 'marker-end': 'url(#optimizer-arrow)'
        }));
      }
    }
    for (const node of nodes) {
      const p = positions.get(node.id);
      const group = make('g', { class: 'optimizer-node' + (highlighted.has(node.id) ? ' is-active' : '') });
      if (compact) {
        const rectWidth = width - 44;
        const capacity = Math.max(8, Math.floor((rectWidth - 24) / 8));
        const lines = [''];
        String(node.label).split(' ').forEach(word => {
          const last = lines.length - 1;
          if (lines[last] && (lines[last] + ' ' + word).length > capacity) lines.push(word);
          else lines[last] += (lines[last] ? ' ' : '') + word;
        });
        group.append(make('rect', { x: 36, y: p.y, width: rectWidth, height: 40, rx: 7 }));
        if (lines.length === 1) {
          group.append(make('text', { x: p.x, y: p.y + 25, 'text-anchor': 'middle' }, node.label));
        } else {
          const text = make('text', { x: p.x, y: p.y + 16, 'text-anchor': 'middle' });
          lines.forEach((line, i) => text.append(make('tspan', { x: p.x, dy: i ? 15 : 0 }, line)));
          group.append(text);
        }
      } else {
        group.append(make('rect', { x: p.x - 75, y: p.y, width: 150, height: 38, rx: 7 }),
          make('text', { x: p.x, y: p.y + 24, 'text-anchor': 'middle' }, node.label));
      }
      svg.append(group);
    }
  }
  function render() {
    const stages = optimizerStages(example()), current = stages[stage];
    el('stages').replaceChildren();
    stages.forEach((item, index) => {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'optimizer-stage';
      button.textContent = (index + 1) + '. ' + item.title;
      button.setAttribute('aria-pressed', String(index === stage));
      button.addEventListener('click', () => { stop(); stage = index; selected = null; render(); el('stages').children[index].focus(); });
      el('stages').append(button);
    });
    el('prev').disabled = stage === 0;
    el('next').disabled = stage === stages.length - 1;
    el('status').textContent = 'Pass ' + (stage + 1) + ' of ' + stages.length + ' · ' + current.title;
    el('description').textContent = current.description;
    el('changes').replaceChildren();
    for (const change of current.changes.length ? current.changes : ['No changes to report in this pass.']) {
      const li = document.createElement('li'); li.textContent = change; el('changes').append(li);
    }
    const source = sourceLines(example());
    const selectedLine = current.ir.instructions.find(ins => ins.dest === selected)?.line;
    el('source').replaceChildren();
    source.forEach((line, index) => {
      const li = document.createElement('li'), code = document.createElement('code');
      code.textContent = line; li.append(code);
      if (selectedLine === index + 1) li.className = 'is-active';
      el('source').append(li);
    });
    drawGraph(current.ir);
    const valid = validInputs();
    el('input-status').textContent = valid ? '' : 'Enter whole numbers from -20 to 20 for both inputs.';
    el('ir').replaceChildren();
    const run = valid ? execute(current.ir, inputs()) : null;
    for (const [index, ins] of current.ir.instructions.entries()) {
      const row = document.createElement('tr');
      const cell = document.createElement('td'), button = document.createElement('button');
      button.type = 'button'; button.className = 'optimizer-instruction';
      button.textContent = formatInstruction(ins);
      button.setAttribute('aria-pressed', String(selected === ins.dest));
      button.addEventListener('click', () => {
        selected = selected === ins.dest ? null : ins.dest; render();
        el('ir').children[index].querySelector('button').focus();
      });
      cell.append(button); row.append(cell);
      for (const value of [run ? run.rows[index].value : 'No value', ins.line]) {
        const td = document.createElement('td'); td.textContent = value; row.append(td);
      }
      el('ir').append(row);
    }
    const baseline = valid ? execute(stages[0].ir, inputs()).result : null;
    el('result').textContent = 'Return ' + current.ir.result + ' · ' + (run
      ? 'Value ' + run.result + ' · Original value ' + baseline + (run.result === baseline ? ' · Matches' : ' · Mismatch')
      : 'Enter valid inputs to evaluate.') + ' · ' + current.ir.instructions.length + ' of ' +
      stages[0].ir.instructions.length + ' instructions remaining.';
  }
  function move(index) { stage = Math.max(0, Math.min(3, index)); selected = null; render(); }
  el('prev').addEventListener('click', () => { stop(); move(stage - 1); });
  el('next').addEventListener('click', () => { stop(); move(stage + 1); });
  el('reset').addEventListener('click', () => {
    stop(); el('example').value = 'mixed'; el('x').value = '4'; el('y').value = '3'; move(0);
  });
  el('example').addEventListener('change', () => { stop(); move(0); });
  for (const name of ['x', 'y']) el(name).addEventListener('input', render);
  el('play').addEventListener('click', () => {
    if (timer !== null) { stop(); return; }
    if (!visible) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { move(3); return; }
    if (stage === 3) move(0);
    el('play').textContent = 'Pause passes';
    timer = window.setInterval(() => { move(stage + 1); if (stage === 3) stop(); }, 900);
  });
  renderConceptCheck(el('check'), 'optimizer-check', {
    prompt: 'When can an unused calculation be removed in this model?',
    options: ['Whenever its value is small', 'When it has no side effects and cannot affect the return value',
      'Only when both inputs are zero', 'Whenever it uses multiplication'],
    correct: 1,
    explanation: 'The model contains pure operations. A calculation that cannot contribute to the return value can be removed.'
  });
  render();
  if (typeof ResizeObserver === 'function') {
    let previousWidth = el('graph').parentElement.clientWidth;
    new ResizeObserver(() => {
      const width = el('graph').parentElement.clientWidth;
      if (width && width !== previousWidth) {
        previousWidth = width;
        drawGraph(optimizerStages(example())[stage].ir);
      }
    }).observe(el('graph').parentElement);
  }
  return { setVisible(value) { visible = value; if (!value) stop(); } };
}
