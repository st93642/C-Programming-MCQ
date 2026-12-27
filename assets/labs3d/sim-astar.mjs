export function gridHeuristic(index, goal, width, mode) {
  if (mode === 'zero') return 0;
  return Math.abs(index % width - goal % width) +
    Math.abs(Math.floor(index / width) - Math.floor(goal / width));
}

// Each frame records the state after one node is selected and its neighbors are relaxed.
export function runAstar({ width, height, start, goal, walls, mode = 'manhattan' }) {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 ||
      width > 20 || height > 20 || !['manhattan', 'zero'].includes(mode) || !Array.isArray(walls)) {
    throw new RangeError('Invalid grid or heuristic.');
  }
  const size = width * height;
  const valid = i => Number.isInteger(i) && i >= 0 && i < size;
  if (!valid(start) || !valid(goal) || walls.some(i => !valid(i)) || walls.includes(start) || walls.includes(goal)) {
    throw new RangeError('Start, goal and walls must be valid grid cells.');
  }
  const blocked = new Set(walls);
  const g = Array(size).fill(Infinity), parent = Array(size).fill(-1);
  const open = new Set([start]), closed = new Set(), frames = [];
  const h = i => gridHeuristic(i, goal, width, mode);
  const priority = (a, b) => (g[a] + h(a)) - (g[b] + h(b)) || h(a) - h(b) || a - b;
  g[start] = 0;
  function snapshot(phase, current, relaxed, path = []) {
    frames.push({ phase, current, relaxed: relaxed.slice(), path: path.slice(),
      open: [...open].sort(priority), closed: [...closed],
      g: g.map(value => Number.isFinite(value) ? value : null), parent: parent.slice() });
  }
  snapshot('ready', null, []);
  while (open.size) {
    const current = [...open].sort(priority)[0];
    open.delete(current);
    closed.add(current);
    if (current === goal) {
      const path = [];
      for (let at = goal; at !== -1; at = parent[at]) path.push(at);
      path.reverse();
      snapshot('found', current, [], path);
      return { found: true, distance: g[goal], expanded: closed.size, path, frames };
    }
    const x = current % width, y = Math.floor(current / width);
    const neighbors = [];
    if (x + 1 < width) neighbors.push(current + 1);
    if (y + 1 < height) neighbors.push(current + width);
    if (x > 0) neighbors.push(current - 1);
    if (y > 0) neighbors.push(current - width);
    const relaxed = [];
    for (const neighbor of neighbors) {
      if (blocked.has(neighbor) || closed.has(neighbor)) continue;
      const candidate = g[current] + 1;
      if (candidate < g[neighbor]) {
        g[neighbor] = candidate;
        parent[neighbor] = current;
        open.add(neighbor);
        relaxed.push(neighbor);
      }
    }
    snapshot('expand', current, relaxed);
  }
  snapshot('failed', null, []);
  return { found: false, distance: null, expanded: closed.size, path: [], frames };
}

export function astarPreset(name) {
  const width = 10, height = 7, start = 11, goal = 18;
  const walls = name === 'barrier' ? [4, 14, 24, 34, 44, 54] :
    name === 'sealed' ? [8, 17, 19, 28] : [];
  return { width, height, start, goal, walls };
}
