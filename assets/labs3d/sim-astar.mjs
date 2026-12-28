export const ROUGH_TERRAIN_COST = 5;

export function gridHeuristic(index, goal, width, mode) {
  if (mode === 'zero' || mode === 'bfs') return 0;
  return Math.abs(index % width - goal % width) +
    Math.abs(Math.floor(index / width) - Math.floor(goal / width));
}

export function normalizeWeights(weights, size) {
  const out = Array(size).fill(1);
  if (weights == null) return out;
  if (Array.isArray(weights)) {
    if (weights.length !== size) throw new RangeError('Weights array length must match grid size.');
    for (let i = 0; i < size; i++) {
      const value = weights[i];
      if (!Number.isInteger(value) || value < 1 || value > 99) {
        throw new RangeError('Cell weights must be integers between 1 and 99.');
      }
      out[i] = value;
    }
    return out;
  }
  if (typeof weights === 'object') {
    for (const [rawKey, value] of Object.entries(weights)) {
      const idx = Number(rawKey);
      if (!Number.isInteger(idx) || idx < 0 || idx >= size) {
        throw new RangeError('Weight cell index out of range.');
      }
      if (!Number.isInteger(value) || value < 1 || value > 99) {
        throw new RangeError('Cell weights must be integers between 1 and 99.');
      }
      out[idx] = value;
    }
    return out;
  }
  throw new RangeError('Invalid weights map.');
}

export function cellWeight(index, weights) {
  if (!weights) return 1;
  if (Array.isArray(weights)) return Number.isInteger(weights[index]) ? weights[index] : 1;
  const val = weights[index];
  return Number.isInteger(val) ? val : 1;
}

export function hasNonUnitWeights(weights) {
  if (!weights) return false;
  if (Array.isArray(weights)) return weights.some(v => v > 1);
  return Object.values(weights).some(v => v > 1);
}

export function predecessorArrow(cell, parentIndex, width) {
  if (!Number.isInteger(parentIndex) || parentIndex < 0) return '';
  if (parentIndex === cell - 1) return '\u2190';
  if (parentIndex === cell + 1) return '\u2192';
  if (parentIndex === cell - width) return '\u2191';
  if (parentIndex === cell + width) return '\u2193';
  return '';
}

function formatCoord(index, width) {
  return '(' + (index % width) + ', ' + Math.floor(index / width) + ')';
}

function pathWeightedCost(path, weightArr) {
  let total = 0;
  for (let i = 1; i < path.length; i++) {
    total += weightArr[path[i]];
  }
  return total;
}

function neighborsOf(index, width, height) {
  const x = index % width;
  const y = Math.floor(index / width);
  const out = [];
  if (x + 1 < width) out.push(index + 1);
  if (y + 1 < height) out.push(index + width);
  if (x > 0) out.push(index - 1);
  if (y > 0) out.push(index - width);
  return out;
}

// Each frame records the state after one node is selected and its neighbors are relaxed.
// Supports:
//   - 'manhattan': A* with admissible Manhattan heuristic (min step cost >= 1)
//   - 'zero': Dijkstra's algorithm (h = 0, weighted shortest path)
//   - 'bfs': Unweighted Breadth-First Search (FIFO queue, minimizes hops, ignores terrain weights)
export function runAstar({ width, height, start, goal, walls, weights = null, mode = 'manhattan' }) {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 ||
      width > 20 || height > 20 || !['manhattan', 'zero', 'bfs'].includes(mode) || !Array.isArray(walls)) {
    throw new RangeError('Invalid grid or heuristic.');
  }
  const size = width * height;
  const valid = i => Number.isInteger(i) && i >= 0 && i < size;
  if (!valid(start) || !valid(goal) || walls.some(i => !valid(i)) || walls.includes(start) || walls.includes(goal)) {
    throw new RangeError('Start, goal and walls must be valid grid cells.');
  }
  const weightArr = normalizeWeights(weights, size);
  const weighted = weightArr.some(w => w > 1);
  const blocked = new Set(walls);
  const g = Array(size).fill(Infinity);
  const hopsArr = Array(size).fill(Infinity);
  const costArr = Array(size).fill(Infinity);
  const parent = Array(size).fill(-1);
  const closed = new Set();
  const frames = [];

  g[start] = 0;
  hopsArr[start] = 0;
  costArr[start] = 0;

  if (mode === 'bfs') {
    const queue = [start];
    const discovered = new Set([start]);
    function snapshotBfs(phase, current, relaxed, message, path = []) {
      frames.push({
        phase,
        current,
        relaxed: relaxed.slice(),
        path: path.slice(),
        open: queue.slice(),
        closed: [...closed],
        g: hopsArr.map(value => Number.isFinite(value) ? value : null),
        cost: costArr.map(value => Number.isFinite(value) ? value : null),
        parent: parent.slice(),
        message
      });
    }
    snapshotBfs('ready', null, [], 'BFS ready at ' + formatCoord(start, width) + ' (FIFO queue, ignores terrain weights).');
    while (queue.length) {
      const current = queue.shift();
      closed.add(current);
      if (current === goal) {
        const path = [];
        for (let at = goal; at !== -1; at = parent[at]) path.push(at);
        path.reverse();
        const hops = path.length - 1;
        const totalCost = pathWeightedCost(path, weightArr);
        const msg = weighted
          ? 'Goal selected by BFS. Fewest-hop path length ' + hops + ' (weighted cost ' + totalCost + ').'
          : 'Goal selected. Shortest path length ' + hops + '.';
        snapshotBfs('found', current, [], msg, path);
        return {
          found: true,
          mode,
          distance: hops,
          hops,
          cost: totalCost,
          expanded: closed.size,
          path,
          frames
        };
      }
      const relaxed = [];
      for (const neighbor of neighborsOf(current, width, height)) {
        if (blocked.has(neighbor) || discovered.has(neighbor)) continue;
        discovered.add(neighbor);
        hopsArr[neighbor] = hopsArr[current] + 1;
        costArr[neighbor] = costArr[current] + weightArr[neighbor];
        parent[neighbor] = current;
        queue.push(neighbor);
        relaxed.push(neighbor);
      }
      snapshotBfs(
        'expand',
        current,
        relaxed,
        'BFS popped ' + formatCoord(current, width) + ' (hops ' + hopsArr[current] + '). Enqueued ' + relaxed.length + ' neighbor' + (relaxed.length === 1 ? '' : 's') + '.'
      );
    }
    snapshotBfs('failed', null, [], 'Open queue empty. No path exists.');
    return { found: false, mode, distance: null, hops: null, cost: null, expanded: closed.size, path: [], frames };
  }

  const open = new Set([start]);
  const h = i => gridHeuristic(i, goal, width, mode);
  const priority = (a, b) => (g[a] + h(a)) - (g[b] + h(b)) || h(a) - h(b) || a - b;
  const algoLabel = mode === 'zero' ? 'Dijkstra' : 'A*';

  function snapshotWeighted(phase, current, relaxed, message, path = []) {
    frames.push({
      phase,
      current,
      relaxed: relaxed.slice(),
      path: path.slice(),
      open: [...open].sort(priority),
      closed: [...closed],
      g: g.map(value => Number.isFinite(value) ? value : null),
      cost: g.map(value => Number.isFinite(value) ? value : null),
      parent: parent.slice(),
      message
    });
  }

  snapshotWeighted('ready', null, [], 'Ready to select the start.');
  while (open.size) {
    const current = [...open].sort(priority)[0];
    open.delete(current);
    closed.add(current);
    if (current === goal) {
      const path = [];
      for (let at = goal; at !== -1; at = parent[at]) path.push(at);
      path.reverse();
      const hops = path.length - 1;
      const totalCost = g[goal];
      const msg = weighted
        ? 'Goal selected by ' + algoLabel + '. Lowest path cost ' + totalCost + ' (length ' + hops + ' hops).'
        : 'Goal selected. Shortest path length ' + totalCost + '.';
      snapshotWeighted('found', current, [], msg, path);
      return {
        found: true,
        mode,
        distance: totalCost,
        hops,
        cost: totalCost,
        expanded: closed.size,
        path,
        frames
      };
    }
    const relaxed = [];
    for (const neighbor of neighborsOf(current, width, height)) {
      if (blocked.has(neighbor) || closed.has(neighbor)) continue;
      const candidate = g[current] + weightArr[neighbor];
      if (candidate < g[neighbor]) {
        g[neighbor] = candidate;
        hopsArr[neighbor] = hopsArr[current] + 1;
        parent[neighbor] = current;
        open.add(neighbor);
        relaxed.push(neighbor);
      }
    }
    snapshotWeighted(
      'expand',
      current,
      relaxed,
      'Expanded ' + formatCoord(current, width) + ' (g ' + g[current] + (mode === 'manhattan' ? ', h ' + h(current) + ', f ' + (g[current] + h(current)) : '') + '). Updated ' + relaxed.length + ' neighbor costs.'
    );
  }
  snapshotWeighted('failed', null, [], 'Open set empty. No path exists.');
  return { found: false, mode, distance: null, hops: null, cost: null, expanded: closed.size, path: [], frames };
}

export function compareGraphSearches(map) {
  return {
    bfs: runAstar({ ...map, mode: 'bfs' }),
    zero: runAstar({ ...map, mode: 'zero' }),
    manhattan: runAstar({ ...map, mode: 'manhattan' })
  };
}

export function astarPreset(name) {
  const width = 10;
  const height = 7;
  if (name === 'weighted') {
    // Direct row-2 bridge crosses two rough-terrain cells (cost 5 each): 7 hops, cost 15.
    // Bottom detour around the walls on row 3 takes row 4: 11 hops, cost 11.
    return {
      width,
      height,
      start: 21,
      goal: 28,
      walls: [4, 5, 14, 15, 34, 35],
      weights: { 24: ROUGH_TERRAIN_COST, 25: ROUGH_TERRAIN_COST }
    };
  }
  const start = 11;
  const goal = 18;
  const walls = name === 'barrier' ? [4, 14, 24, 34, 44, 54] :
    name === 'sealed' ? [8, 17, 19, 28] : [];
  return { width, height, start, goal, walls, weights: {} };
}
