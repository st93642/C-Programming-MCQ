/* --------------------------------------------------------------------------
   2. 3D CPU 5-Stage Pipeline & Cache Hierarchy Simulator
   -------------------------------------------------------------------------- */
export const PIPELINE_STAGES = ['IF', 'ID', 'EX', 'MEM', 'WB'];

export function computePipelineSchedule(scenarioId, options = {}) {
  const forwarding = options.forwarding !== false;
  const predictTaken = options.predictTaken !== false;

  if (scenarioId === 'data-hazard') {
    const instructions = [
      { id: 'I1', text: 'ADD R1, R2, R3', color: '#3b82f6' },
      { id: 'I2', text: 'SUB R4, R1, R5', color: '#10b981' },
      { id: 'I3', text: 'AND R6, R1, R7', color: '#8b5cf6' },
      { id: 'I4', text: 'OR  R8, R4, R9', color: '#f59e0b' }
    ];
    // Without forwarding, I2 must stall 2 cycles waiting for I1 WB; with EX->EX forwarding, 0 stalls!
    const stalls = forwarding ? 0 : 2;
    const startCycles = forwarding ? [1, 2, 3, 4] : [1, 4, 5, 6];
    const totalCycles = startCycles[startCycles.length - 1] + 4;
    const grid = [];
    for (let c = 1; c <= totalCycles; c++) {
      const active = {};
      let bypassActive = false;
      let stallActive = false;
      for (let i = 0; i < instructions.length; i++) {
        const s = c - startCycles[i];
        if (s >= 0 && s < 5) {
          active[PIPELINE_STAGES[s]] = instructions[i];
        }
      }
      if (!forwarding && (c === 3 || c === 4)) {
        stallActive = true;
      }
      if (forwarding && (c === 4 || c === 5)) {
        bypassActive = true;
      }
      grid.push({ cycle: c, active, bypassActive, stallActive });
    }
    return {
      scenarioId,
      title: 'RAW Data Hazard (EX-to-EX Forwarding)',
      instructions,
      forwarding,
      stalls,
      flushes: 0,
      totalCycles,
      cpi: Number((totalCycles / instructions.length).toFixed(2)),
      cycles: grid
    };
  }

  if (scenarioId === 'control-hazard') {
    const instructions = [
      { id: 'I1', text: 'BEQ R1, R2, TARGET', color: '#f59e0b' },
      { id: 'I2', text: 'ADD R3, R4, R5 (fallthrough)', color: '#ef4444' },
      { id: 'I3', text: 'TARGET: LW R6, 0(R7)', color: '#10b981' },
      { id: 'I4', text: 'SUB R8, R6, R9', color: '#3b82f6' }
    ];
    // Assume branch IS actually taken.
    // If predictTaken: I3 fetches immediately (0 flushes). If not taken: I2 enters IF/ID then flushes (+2 penalty cycles).
    const flushes = predictTaken ? 0 : 2;
    const totalCycles = predictTaken ? 7 : 9;
    const grid = [];
    for (let c = 1; c <= totalCycles; c++) {
      const active = {};
      let stallActive = false;
      if (c >= 1 && c <= 5) active[PIPELINE_STAGES[c - 1]] = instructions[0];
      if (predictTaken) {
        if (c >= 2 && c <= 6) active[PIPELINE_STAGES[c - 2]] = instructions[2];
        if (c >= 3 && c <= 7) active[PIPELINE_STAGES[c - 3]] = instructions[3];
      } else {
        if (c === 2) active.IF = instructions[1];
        if (c === 3) {
          active.ID = instructions[1];
          stallActive = true;
        }
        if (c >= 4 && c <= 8) active[PIPELINE_STAGES[c - 4]] = instructions[2];
        if (c >= 5 && c <= 9) active[PIPELINE_STAGES[c - 5]] = instructions[3];
      }
      grid.push({ cycle: c, active, bypassActive: false, stallActive });
    }
    return {
      scenarioId,
      title: 'Control Hazard (Branch Prediction vs Flush)',
      instructions,
      predictTaken,
      stalls: flushes,
      flushes,
      totalCycles,
      cpi: Number((totalCycles / 3).toFixed(2)),
      cycles: grid
    };
  }

  // Cache locality scenario: Row-major vs Column-major 4x4 matrix traversal (4 ints per 16B cache line)
  const rowMajor = options.rowMajor !== false;
  const accesses = [];
  let l1Hits = 0;
  let l2Hits = 0;
  let dramMisses = 0;
  let totalLatency = 0;
  const l1Lines = new Set();
  const l2Lines = new Set();

  for (let outer = 0; outer < 4; outer++) {
    for (let inner = 0; inner < 4; inner++) {
      const r = rowMajor ? outer : inner;
      const col = rowMajor ? inner : outer;
      const lineId = r; // Each row of 4 ints fits in one cache line
      let tier = 'DRAM';
      let latency = 100;
      if (l1Lines.has(lineId)) {
        tier = 'L1';
        latency = 4;
        l1Hits++;
      } else if (l2Lines.has(lineId)) {
        tier = 'L2';
        latency = 14;
        l2Hits++;
        if (l1Lines.size >= 2) {
          const oldest = l1Lines.values().next().value;
          l1Lines.delete(oldest);
        }
        l1Lines.add(lineId);
      } else {
        tier = 'DRAM';
        latency = 100;
        dramMisses++;
        if (l1Lines.size >= 2) {
          const oldest = l1Lines.values().next().value;
          l1Lines.delete(oldest);
        }
        l1Lines.add(lineId);
        l2Lines.add(lineId);
      }
      totalLatency += latency;
      accesses.push({
        step: accesses.length + 1,
        coord: `mat[${r}][${col}]`,
        row: r,
        col,
        lineId,
        tier,
        latency
      });
    }
  }

  return {
    scenarioId: 'cache-locality',
    title: rowMajor ? 'Cache Locality: Row-Major mat[r][c]' : 'Cache Thrashing: Column-Major mat[c][r]',
    rowMajor,
    accesses,
    l1Hits,
    l2Hits,
    dramMisses,
    hitRatePct: Math.round(((l1Hits + l2Hits) / accesses.length) * 100),
    l1HitRatePct: Math.round((l1Hits / accesses.length) * 100),
    totalLatency
  };
}
