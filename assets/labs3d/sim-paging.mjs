/* --------------------------------------------------------------------------
   5. 3D Virtual Memory, Paging, TLB & Page Fault Simulator (Lab I)
   -------------------------------------------------------------------------- */
export const PAGING_WORKLOADS = {
  locality: {
    id: 'locality',
    label: 'Hot-Loop Locality',
    subtitle: 'Repeated accesses to VPN 1 & 2 hit the fast 1-cycle TLB, then VPN 3 & 4 trigger replacement.',
    sequence: [
      { vpn: 1, offset: '0x040' },
      { vpn: 2, offset: '0x120' },
      { vpn: 1, offset: '0x044' },
      { vpn: 3, offset: '0x308' },
      { vpn: 2, offset: '0x124' },
      { vpn: 4, offset: '0x010' },
      { vpn: 1, offset: '0x048' },
      { vpn: 2, offset: '0x128' }
    ],
    lesson: {
      title: 'Virtual-to-Physical Translation: TLB, Page Table & Swap',
      summary: 'Every C/C++ pointer holds a Virtual Address split into a Virtual Page Number (VPN) and Page Offset. The MMU checks the hardware TLB first (1 cycle). On a TLB miss, it walks the Page Table in RAM (25 cycles). If the page is not resident in Physical RAM, the OS traps a Page Fault (~10,000+ cycles) and swaps the page in from NVMe disk.',
      takeaways: [
        'Temporal locality keeps active VPNs pinned in the TLB, avoiding 25x slower page table walks.',
        'LRU (Least Recently Used) preserves hot working-set pages better than FIFO when RAM frames fill up.',
        'Page offsets (lower 12 bits for 4 KB pages) pass through unchanged from virtual to physical addresses.'
      ]
    },
    check: {
      prompt: 'When a virtual address misses in the TLB and its Page Table Entry has Valid=0 (not in RAM), what happens next?',
      options: [
        'The CPU silently returns zero without notifying the OS',
        'A Page Fault exception traps into the OS kernel, which loads the page from swap/disk into a RAM frame and updates the Page Table',
        'The L1 cache directly formats the hard drive',
        'The compiler recompiles the program at runtime'
      ],
      correct: 1,
      explanation: 'A Valid=0 PTE triggers a hardware Page Fault trap; the OS allocates (or evicts) a physical RAM frame, loads the page from disk, updates the PTE and TLB, and restarts the instruction.'
    }
  },
  thrashing: {
    id: 'thrashing',
    label: 'Working-Set Thrashing',
    subtitle: 'A 5-page working set cycling through 3 physical frames causes continuous page faults under FIFO & LRU.',
    sequence: [
      { vpn: 0, offset: '0x000' },
      { vpn: 1, offset: '0x010' },
      { vpn: 2, offset: '0x020' },
      { vpn: 3, offset: '0x030' },
      { vpn: 4, offset: '0x040' },
      { vpn: 0, offset: '0x004' },
      { vpn: 1, offset: '0x014' },
      { vpn: 2, offset: '0x024' }
    ],
    lesson: {
      title: 'Belady Anomaly and Working-Set Thrashing',
      summary: 'When a process actively touches more virtual pages than fit in its allocated physical RAM frames, every new access evicts a page needed moments later. The system spends nearly 100% of its time servicing NVMe swap I/O instead of executing instructions.',
      takeaways: [
        'Thrashing occurs when Working Set Size (WSS) exceeds available physical RAM frames.',
        'One Page Fault (~10,000 cycles) costs as much as 10,000 TLB hits.',
        'Reducing memory footprint (compact structs, cache-aware tiling) keeps working sets resident in RAM.'
      ]
    },
    check: {
      prompt: 'What causes virtual memory thrashing in an operating system?',
      options: [
        'Having more physical RAM frames than virtual pages',
        'The active working set of pages exceeding available physical RAM frames, causing nonstop page faults and disk swap I/O',
        'Using 64-bit pointers instead of 32-bit integers',
        'Disabling compiler optimization flags'
      ],
      correct: 1,
      explanation: 'Thrashing happens when physical frames are constantly evicted and immediately faulted back in because the active working set does not fit in RAM.'
    }
  },
  sequential: {
    id: 'sequential',
    label: 'Sequential Array Scan',
    subtitle: 'Streaming linearly across contiguous 4 KB pages hits the TLB repeatedly within each page.',
    sequence: [
      { vpn: 1, offset: '0x000' },
      { vpn: 1, offset: '0x004' },
      { vpn: 1, offset: '0x008' },
      { vpn: 2, offset: '0x000' },
      { vpn: 2, offset: '0x004' },
      { vpn: 3, offset: '0x000' },
      { vpn: 3, offset: '0x004' },
      { vpn: 3, offset: '0x008' }
    ],
    lesson: {
      title: 'Why Contiguous std::vector Loves the TLB',
      summary: 'A single 4 KB memory page holds 1,024 contiguous 32-bit integers. Iterating sequentially through a C++ std::vector incurs just one TLB/Page miss at the start of the page, followed by 1,023 consecutive 1-cycle TLB hits.',
      takeaways: [
        'Pointer-chasing containers (std::list, scattered heap nodes) jump across pages and amplify TLB misses.',
        'Huge Pages (2 MB) cover 512x more memory per TLB entry for large scientific/database workloads.',
        'Contiguous memory unlocks both L1 cache prefetching and high TLB hit rates simultaneously.'
      ]
    },
    check: {
      prompt: 'Why does iterating a std::vector<int> achieve a much higher TLB hit rate than iterating a std::list<int> of the same size?',
      options: [
        'std::list does not use virtual memory',
        'std::vector packs elements contiguously so ~1,024 ints share each 4 KB page and reuse the same TLB entry',
        'std::vector stores integers directly inside the CPU registers',
        'std::list allocates memory on disk'
      ],
      correct: 1,
      explanation: 'Contiguous layout means hundreds of consecutive array accesses map to the same Virtual Page Number, hitting the cached TLB entry every time.'
    }
  }
};

export function simulatePagingWorkload(workloadId = 'locality', policy = 'lru') {
  const wl = PAGING_WORKLOADS[workloadId] || PAGING_WORKLOADS.locality;
  const maxFrames = 3;
  const maxTlb = 2;

  // frames[i] = { vpn, loadedAt, lastUsed } or null
  const frames = [null, null, null];
  // tlb = [{ vpn, frameIdx, lastUsed }]
  const tlb = [];
  const steps = [];
  let tlbHits = 0;
  let ptHits = 0;
  let pageFaults = 0;
  let totalLatency = 0;

  for (let i = 0; i < wl.sequence.length; i++) {
    const req = wl.sequence[i];
    const vpn = req.vpn;
    const vAddr = `0x${vpn.toString(16).toUpperCase()}${req.offset.slice(2)}`;
    let outcome = 'PAGE_FAULT';
    let latency = 10000;
    let frameIdx = -1;
    let evictedVpn = null;

    // 1. Check TLB
    const tlbEntry = tlb.find((e) => e.vpn === vpn);
    if (tlbEntry) {
      outcome = 'TLB_HIT';
      latency = 1;
      frameIdx = tlbEntry.frameIdx;
      tlbEntry.lastUsed = i;
      if (frames[frameIdx]) frames[frameIdx].lastUsed = i;
      tlbHits++;
    } else {
      // 2. Check Page Table / Physical RAM frames
      const ramIdx = frames.findIndex((f) => f && f.vpn === vpn);
      if (ramIdx !== -1) {
        outcome = 'PT_HIT';
        latency = 25;
        frameIdx = ramIdx;
        frames[ramIdx].lastUsed = i;
        ptHits++;
      } else {
        // 3. Page Fault! Allocate free frame or evict by LRU / FIFO
        outcome = 'PAGE_FAULT';
        latency = 10000;
        pageFaults++;
        const emptyIdx = frames.findIndex((f) => f === null);
        if (emptyIdx !== -1) {
          frameIdx = emptyIdx;
        } else {
          let victim = 0;
          for (let f = 1; f < maxFrames; f++) {
            const curMetric = policy === 'fifo' ? frames[f].loadedAt : frames[f].lastUsed;
            const bestMetric = policy === 'fifo' ? frames[victim].loadedAt : frames[victim].lastUsed;
            if (curMetric < bestMetric) victim = f;
          }
          evictedVpn = frames[victim].vpn;
          // Invalidate evicted VPN from TLB
          const invIdx = tlb.findIndex((e) => e.vpn === evictedVpn);
          if (invIdx !== -1) tlb.splice(invIdx, 1);
          frameIdx = victim;
        }
        frames[frameIdx] = { vpn, loadedAt: i, lastUsed: i };
      }

      // Update TLB (LRU replacement inside 2-entry TLB)
      if (tlb.length >= maxTlb) {
        let tVictim = 0;
        for (let t = 1; t < tlb.length; t++) {
          if (tlb[t].lastUsed < tlb[tVictim].lastUsed) tVictim = t;
        }
        tlb.splice(tVictim, 1);
      }
      tlb.push({ vpn, frameIdx, lastUsed: i });
    }

    totalLatency += latency;
    const pAddr = `0x${frameIdx.toString(16).toUpperCase()}${req.offset.slice(2)}`;
    const desc =
      outcome === 'TLB_HIT'
        ? `TLB HIT (1 cyc): VPN ${vpn} translated instantly to Physical Frame ${frameIdx} (${pAddr}).`
        : outcome === 'PT_HIT'
          ? `TLB MISS -> Page Table HIT (25 cyc): VPN ${vpn} found in Frame ${frameIdx}; cached into TLB.`
          : evictedVpn !== null
            ? `PAGE FAULT (10,000 cyc): RAM full! ${policy.toUpperCase()} evicted VPN ${evictedVpn} from Frame ${frameIdx} to Swap and loaded VPN ${vpn}.`
            : `PAGE FAULT (10,000 cyc): Cold miss! Loaded VPN ${vpn} from NVMe Swap into free Frame ${frameIdx}.`;

    steps.push({
      step: i + 1,
      vpn,
      offset: req.offset,
      virtualAddr: vAddr,
      physicalAddr: pAddr,
      outcome,
      latency,
      frameIdx,
      evictedVpn,
      frames: frames.map((f, idx) => (f ? { frameIdx: idx, vpn: f.vpn, loadedAt: f.loadedAt, lastUsed: f.lastUsed } : null)),
      tlb: tlb.map((e) => ({ ...e })),
      desc
    });
  }

  return {
    workloadId: wl.id,
    label: wl.label,
    policy,
    steps,
    tlbHits,
    ptHits,
    pageFaults,
    totalLatency,
    tlbHitRatePct: Math.round((tlbHits / steps.length) * 100),
    faultRatePct: Math.round((pageFaults / steps.length) * 100),
    lesson: wl.lesson,
    check: wl.check
  };
}
