/* --------------------------------------------------------------------------
   11. OS Process Lifecycle & CPU Scheduler Simulator (Lab O)
   -------------------------------------------------------------------------- */
export const SCHEDULER_SCENARIOS = {
  fcfs: {
    id: 'fcfs',
    label: 'FCFS (Convoy Effect)',
    code: [
      '// First-Come, First-Served (Non-preemptive FIFO queue)',
      '// P1 (burst=7) arrives at t=0; short jobs P2, P3, P4 arrive right after',
      'while (!readyQueue.empty()) {',
      '  Proc p = readyQueue.pop_front(); // P2..P4 wait behind P1!',
      '  runToCompletion(p);              // Convoy Effect!',
      '}'
    ],
    lesson: {
      title: 'First-Come First-Served (FCFS) and the Convoy Effect',
      summary: 'FCFS is simple and starvation-free, but non-preemptive: when a long CPU-bound process (P1, burst 7) enters first, all short interactive tasks (P2, P3, P4) pile up behind it, inflating average waiting time dramatically.',
      takeaways: [
        'Average Waiting Time = mean(FinishTime - ArrivalTime - BurstTime) across all processes.',
        'FCFS never preempts a running job, resulting in minimal context switches but poor interactive responsiveness.',
        'Compare FCFS against SJF and Round-Robin on the exact same workload to see the waiting-time drop.'
      ]
    },
    check: {
      prompt: 'What is the "Convoy Effect" in First-Come First-Served (FCFS) CPU scheduling?',
      options: [
        'Processes run faster when grouped together',
        'Short interactive processes get stuck waiting behind one long CPU-bound process, inflating average wait time',
        'The CPU core overheats from context switches',
        'High-priority processes are never created'
      ],
      correct: 1,
      explanation: 'In non-preemptive FCFS, one long CPU-bound job holds the core until completion while short I/O or interactive jobs wait behind it in a convoy.'
    }
  },
  sjf: {
    id: 'sjf',
    label: 'SJF (Shortest Job First)',
    code: [
      '// Shortest Job First (Non-preemptive optimal avg wait)',
      'Proc pickNext(ReadyQueue& q) {',
      '  return q.popMinBy([](auto& p){ return p.burst; });',
      '} // Short jobs P3(1), P2(2), P4(2) finish before P1(7)!'
    ],
    lesson: {
      title: 'Shortest Job First (SJF): Optimal Average Waiting Time',
      summary: 'SJF always dispatches the ready process with the smallest CPU burst next. By clearing quick tasks first, SJF mathematically minimizes average waiting time for a fixed set of ready jobs, though long jobs risk starvation if short jobs keep arriving.',
      takeaways: [
        'SJF cuts average waiting time significantly compared to FCFS on mixed workloads.',
        'Real OS kernels cannot know exact future burst lengths, so they estimate bursts using exponential averaging.',
        'Preemptive SJF is called Shortest Remaining Time First (SRTF).'
      ]
    },
    check: {
      prompt: 'What is the main drawback of pure Shortest Job First (SJF) scheduling in a real operating system?',
      options: [
        'It maximizes average waiting time',
        'Exact future CPU burst length is unknown in advance, and long processes can suffer starvation',
        'It requires 64 CPU cores to run',
        'It does not use a Ready Queue'
      ],
      correct: 1,
      explanation: 'OS schedulers must predict future burst times, and a continuous stream of short tasks can starve a long CPU-bound process indefinitely.'
    }
  },
  rr: {
    id: 'rr',
    label: 'Round-Robin (Time Quantum)',
    code: [
      '// Round-Robin Preemptive Time-Slicing (Quantum q)',
      'Proc p = readyQueue.pop_front();',
      'int slice = std::min(quantum, p.remaining);',
      'execute(p, slice); // Timer interrupt preempts after q ticks!',
      'if (p.remaining > 0) readyQueue.push_back(p);'
    ],
    lesson: {
      title: 'Round-Robin Time Slicing: Responsiveness vs Context-Switch Overhead',
      summary: 'Round-Robin gives every ready process a bounded time quantum (q). If a process does not finish within q ticks, a hardware timer interrupt preempts it, saves its registers into its PCB, and rotates it to the back of the Ready Queue.',
      takeaways: [
        'Smaller q gives snappy first response for interactive tasks, but triggers more context switches.',
        'Very large q degrades Round-Robin back into FCFS.',
        'Adjust the Quantum slider (q = 1..4) in the dock to compare Context Switches vs Average Waiting Time live.'
      ]
    },
    check: {
      prompt: 'What happens to a Round-Robin scheduler if the time quantum q is set larger than the longest process burst?',
      options: [
        'Context switches approach infinity',
        'It degenerates into First-Come First-Served (FCFS) because every process finishes before preemption',
        'All processes deadlock',
        'Priority inversion occurs immediately'
      ],
      correct: 1,
      explanation: 'If no process ever exhausts its quantum before finishing, timer preemption never triggers and Round-Robin behaves identically to FCFS.'
    }
  },
  priority: {
    id: 'priority',
    label: 'Priority & Inheritance',
    code: [
      '// Priority Scheduling (lower number = higher priority)',
      '// P4 (Pri 1, High) arrives at t=2; P2 (Pri 2, Med) at t=1',
      'if (candidate.priority < running.priority) preempt(running, candidate);',
      '// Aging / Priority Inheritance prevents starvation & inversion!'
    ],
    lesson: {
      title: 'Preemptive Priority Scheduling & Priority Inversion',
      summary: 'Priority schedulers preempt lower-priority work as soon as a higher-priority real-time task becomes ready. To prevent starvation of low-priority jobs, OS kernels use Aging; to prevent Priority Inversion on shared locks, kernels apply Priority Inheritance.',
      takeaways: [
        'Real-time / interactive audio and input threads receive higher priority than background batch jobs.',
        'Without Aging, low-priority tasks can starve forever under heavy load.',
        'Priority Inheritance temporarily elevates a lock-holding low-priority task to the priority of the blocked high-priority waiter.'
      ]
    },
    check: {
      prompt: 'How does Priority Inheritance resolve Priority Inversion when a High-priority task waits on a mutex held by a Low-priority task?',
      options: [
        'It deletes the mutex',
        'It temporarily boosts the Low-priority lock holder to High priority so Medium-priority tasks cannot preempt it',
        'It lowers the High-priority task permanently',
        'It restarts the operating system'
      ],
      correct: 1,
      explanation: 'Boosting the lock holder lets it finish its critical section quickly and release the mutex for the waiting High-priority task.'
    }
  }
};

const BASE_PROCESSES = [
  { pid: 'P1', name: 'VideoEncode', arrival: 0, burst: 6, priority: 3, color: 'active' },
  { pid: 'P2', name: 'UI_Render', arrival: 1, burst: 2, priority: 2, color: 'ok' },
  { pid: 'P3', name: 'KeyInput', arrival: 2, burst: 1, priority: 1, color: 'purple' },
  { pid: 'P4', name: 'NetPacket', arrival: 3, burst: 3, priority: 2, color: 'warn' }
];

export function runSchedulerSimulation(algo = 'fcfs', quantum = 2) {
  const q = Math.max(1, Math.min(4, Math.round(Number(quantum) || 2)));
  const procs = BASE_PROCESSES.map((p) => ({
    ...p,
    remaining: p.burst,
    startTime: null,
    finishTime: null
  }));
  const totalBurst = procs.reduce((acc, p) => acc + p.burst, 0);
  const ready = [];
  const completed = [];
  const ticks = [];
  let running = null;
  let sliceLeft = q;
  let contextSwitches = 0;
  let lastPid = null;

  for (let t = 0; t < totalBurst; t++) {
    // Admit newly arriving processes
    for (const p of procs) {
      if (p.arrival === t) {
        ready.push(p);
      }
    }

    // Preemptive priority check
    if (algo === 'priority' && running && ready.length > 0) {
      ready.sort((a, b) => a.priority - b.priority || a.arrival - b.arrival);
      if (ready[0].priority < running.priority) {
        ready.push(running);
        running = null;
      }
    }

    // Select next process if CPU is free
    if (!running && ready.length > 0) {
      if (algo === 'sjf') {
        ready.sort((a, b) => a.remaining - b.remaining || a.arrival - b.arrival);
      } else if (algo === 'priority') {
        ready.sort((a, b) => a.priority - b.priority || a.arrival - b.arrival);
      }
      running = ready.shift();
      sliceLeft = q;
      if (running.startTime === null) running.startTime = t;
    }

    const switched = Boolean(lastPid && running && lastPid !== running.pid);
    if (switched) contextSwitches++;
    lastPid = running ? running.pid : null;

    // Execute 1 tick
    running.remaining -= 1;
    sliceLeft -= 1;

    let event = `t=${t}: ${running.pid} (${running.name}) executing on CPU Core (${running.remaining} ticks left).`;
    if (switched) {
      event = `t=${t}: Context Switch -> ${running.pid} (${running.name}) dispatched (${running.remaining} left).`;
    }

    const finishedNow = running.remaining === 0;
    const preemptNow = !finishedNow && algo === 'rr' && sliceLeft === 0;

    if (finishedNow) {
      running.finishTime = t + 1;
      completed.push(running.pid);
      event = `t=${t}: ${running.pid} (${running.name}) finished execution at t=${t + 1}!`;
    } else if (preemptNow) {
      event = `t=${t}: Quantum q=${q} expired -> ${running.pid} preempted back to Ready Queue.`;
    }

    ticks.push({
      time: t,
      running: { pid: running.pid, name: running.name, priority: running.priority, remaining: running.remaining, burst: running.burst, color: running.color },
      readyQueue: ready.map((r) => ({ pid: r.pid, name: r.name, priority: r.priority, remaining: r.remaining, burst: r.burst, color: r.color })),
      completed: completed.slice(),
      contextSwitch: switched,
      preempted: preemptNow,
      finished: finishedNow,
      event
    });

    if (finishedNow) {
      running = null;
    } else if (preemptNow) {
      ready.push(running);
      running = null;
    }
  }

  let totalWait = 0;
  let totalTurnaround = 0;
  const stats = procs.map((p) => {
    const turnaround = p.finishTime - p.arrival;
    const waiting = turnaround - p.burst;
    totalWait += waiting;
    totalTurnaround += turnaround;
    return { pid: p.pid, name: p.name, arrival: p.arrival, burst: p.burst, priority: p.priority, start: p.startTime, finish: p.finishTime, waiting, turnaround };
  });

  const sc = SCHEDULER_SCENARIOS[algo] || SCHEDULER_SCENARIOS.fcfs;
  return {
    algo: sc.id,
    label: sc.label,
    quantum: q,
    ticks,
    stats,
    totalTicks: ticks.length,
    contextSwitches,
    avgWaiting: Number((totalWait / procs.length).toFixed(2)),
    avgTurnaround: Number((totalTurnaround / procs.length).toFixed(2)),
    scenario: sc
  };
}
