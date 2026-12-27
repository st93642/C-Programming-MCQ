/* --------------------------------------------------------------------------
   6. 3D C++ Multithreading, Mutex Locks & Deadlock Simulator (Lab J)
   -------------------------------------------------------------------------- */
export const CONCURRENCY_SCENARIOS = {
  race: {
    id: 'race',
    label: 'Data Race vs Mutex',
    modes: [
      { id: 'unsafe', label: 'No Lock (Data Race!)' },
      { id: 'mutex', label: 'std::mutex (Safe)' },
      { id: 'atomic', label: 'std::atomic<int> (Lock-Free)' }
    ],
    codeByMode: {
      unsafe: [
        'int shared_count = 0; // UNPROTECTED!',
        'void worker() {',
        '  int reg = shared_count; // T1 & T2 both load 0',
        '  reg = reg + 1;',
        '  shared_count = reg;     // LOST UPDATE -> 1!',
        '}'
      ],
      mutex: [
        'std::mutex mtx; int shared_count = 0;',
        'void worker() {',
        '  std::lock_guard<std::mutex> lk(mtx);',
        '  shared_count = shared_count + 1; // Serialized!',
        '} // ~lock_guard unlocks mtx automatically'
      ],
      atomic: [
        'std::atomic<int> shared_count{0};',
        'void worker() {',
        '  // Single hardware LOCK XADD instruction',
        '  shared_count.fetch_add(1, std::memory_order_relaxed);',
        '} // Guaranteed final value: 2 without sleeping'
      ]
    },
    lesson: {
      title: 'Why count++ Is Not Atomic in C++',
      summary: 'Incrementing a plain int compiles to three separate CPU steps: LOAD from memory into a register, ADD 1 in the ALU, and STORE back to memory. Without synchronization, two threads can both load 0 and both write back 1, silently losing an update (Undefined Behavior in C++).',
      takeaways: [
        'In the C++ memory model, any unsynchronized concurrent read/write where at least one is a write is a Data Race (Undefined Behavior).',
        'std::lock_guard<std::mutex> enforces mutual exclusion via RAII so exceptions never leave a mutex locked.',
        'std::atomic<int>::fetch_add uses hardware atomic RMW instructions (LOCK XADD on x86) for lock-free counters.'
      ]
    },
    check: {
      prompt: 'Two C++ threads each execute plain shared_count++ once starting from 0 with no mutex or atomic. Why can the final value be 1 instead of 2?',
      options: [
        'C++ integers overflow at 1',
        'Both threads can interleave Load(0), Add(1), Store(1), overwriting each other in a Lost Update data race',
        'The second thread automatically skips odd numbers',
        'Only main() is allowed to write to integers'
      ],
      correct: 1,
      explanation: 'Because count++ is a non-atomic Read-Modify-Write sequence, both threads can read 0 before either writes 1 back.'
    },
    traces: {
      unsafe: [
        { line: 1, label: 'Start (count = 0)', t1: 'Ready', t2: 'Ready', lock: 'NONE', counter: 0, hazard: false, beams: [], desc: 'Shared memory holds count = 0. Both Thread T1 and Thread T2 prepare to increment it.' },
        { line: 3, label: 'Simultaneous LOAD', t1: 'Loaded 0', t2: 'Loaded 0', lock: 'NONE', counter: 0, hazard: true, beams: [{ from: 't1', to: 'mem', kind: 'danger' }, { from: 't2', to: 'mem', kind: 'danger' }], desc: 'RACE WINDOW! Both T1 and T2 read count = 0 into their private CPU registers before either writes.' },
        { line: 4, label: 'Local ALU +1', t1: 'reg = 1', t2: 'reg = 1', lock: 'NONE', counter: 0, hazard: true, beams: [], desc: 'Both cores independently compute 0 + 1 = 1 inside their own registers.' },
        { line: 5, label: 'Lost Update! (count = 1)', t1: 'Stored 1', t2: 'Overwrote 1!', lock: 'NONE', counter: 1, hazard: true, beams: [{ from: 't1', to: 'mem', kind: 'danger' }, { from: 't2', to: 'mem', kind: 'danger' }], desc: 'DATA RACE BUG: T1 stores 1, then T2 overwrites with 1. Expected 2, got 1!' }
      ],
      mutex: [
        { line: 1, label: 'Start (count = 0)', t1: 'Ready', t2: 'Ready', lock: 'UNLOCKED', counter: 0, hazard: false, beams: [], desc: 'Shared memory is guarded by std::mutex mtx.' },
        { line: 3, label: 'T1 acquires mtx', t1: 'HOLDS MTX', t2: 'BLOCKED (wait)', lock: 'OWNED BY T1', counter: 0, hazard: false, beams: [{ from: 't1', to: 'lockA', kind: 'ok' }, { from: 't2', to: 'lockA', kind: 'warn' }], desc: 'T1 locks mtx via lock_guard. T2 blocks at the mutex gate and cannot enter the critical section.' },
        { line: 4, label: 'T1 increments -> 1', t1: 'count = 1', t2: 'BLOCKED (wait)', lock: 'OWNED BY T1', counter: 1, hazard: false, beams: [{ from: 't1', to: 'mem', kind: 'ok' }], desc: 'T1 safely executes Load(0) -> Add(1) -> Store(1) with exclusive access.' },
        { line: 5, label: 'T1 unlocks -> T2 runs', t1: 'Done', t2: 'HOLDS MTX -> 2', lock: 'OWNED BY T2', counter: 2, hazard: false, beams: [{ from: 't2', to: 'lockA', kind: 'ok' }, { from: 't2', to: 'mem', kind: 'ok' }], desc: 'SAFE RESULT: ~lock_guard wakes T2, which loads 1 and stores 2. Zero lost updates!' }
      ],
      atomic: [
        { line: 1, label: 'Atomic init {0}', t1: 'Ready', t2: 'Ready', lock: 'LOCK-FREE', counter: 0, hazard: false, beams: [], desc: 'std::atomic<int> uses cache-coherency hardware locking instead of an OS mutex.' },
        { line: 4, label: 'T1 LOCK XADD -> 1', t1: 'fetch_add(1)', t2: 'Queued bus', lock: 'CACHE LINE', counter: 1, hazard: false, beams: [{ from: 't1', to: 'mem', kind: 'ok' }], desc: 'CPU executes an indivisible Read-Modify-Write on T1, atomically advancing count to 1.' },
        { line: 4, label: 'T2 LOCK XADD -> 2', t1: 'Done', t2: 'fetch_add(1)', lock: 'CACHE LINE', counter: 2, hazard: false, beams: [{ from: 't2', to: 'mem', kind: 'ok' }], desc: 'T2 immediately executes hardware atomic fetch_add(1) -> 2 with zero thread blocking!' }
      ]
    }
  },

  deadlock: {
    id: 'deadlock',
    label: 'AB-BA Deadlock',
    modes: [
      { id: 'unsafe', label: 'Inverted Order (Deadlock!)' },
      { id: 'scoped_lock', label: 'std::scoped_lock (Safe)' }
    ],
    codeByMode: {
      unsafe: [
        '// Thread 1:              // Thread 2:',
        'mtxA.lock();              mtxB.lock();',
        'mtxB.lock(); // WAITS!    mtxA.lock(); // WAITS!',
        '// CIRCULAR WAIT: Neither thread can ever proceed!'
      ],
      scoped_lock: [
        '// Both threads acquire locks deadlock-free:',
        'void transfer(Account& from, Account& to) {',
        '  std::scoped_lock lk(mtxA, mtxB); // Deadlock-avoidance!',
        '  // Safe critical section with both locks held',
        '} // Both mutexes released cleanly via RAII'
      ]
    },
    lesson: {
      title: 'The Four Coffman Conditions and Deadlock Prevention',
      summary: 'An AB-BA deadlock arises when Thread 1 holds Mutex A while waiting for Mutex B, and Thread 2 holds Mutex B while waiting for Mutex A. Breaking Circular Wait by locking in a consistent global order or using C++17 std::scoped_lock eliminates the deadlock permanently.',
      takeaways: [
        'Deadlock requires all 4 Coffman conditions: Mutual Exclusion, Hold & Wait, No Preemption, and Circular Wait.',
        'C++17 std::scoped_lock(m1, m2) uses a deadlock-avoidance algorithm to lock multiple mutexes atomically.',
        'Lock hierarchies (always locking lower-address or lower-ID mutex first) also guarantee deadlock freedom.'
      ]
    },
    check: {
      prompt: 'How does C++17 std::scoped_lock lk(mtxA, mtxB) prevent AB-BA deadlocks when two threads lock both mutexes?',
      options: [
        'It disables multithreading and runs on a single CPU core',
        'It acquires multiple mutexes using a deadlock-avoidance algorithm (try-lock/back-off) and releases both via RAII',
        'It converts mutexes into raw pointers',
        'It kills Thread 2 immediately on contention'
      ],
      correct: 1,
      explanation: 'std::scoped_lock uses the standard deadlock-avoidance algorithm (like std::lock) to acquire all passed mutexes safely without circular wait.'
    },
    traces: {
      unsafe: [
        { line: 2, label: 'T1 locks A, T2 locks B', t1: 'HOLDS A', t2: 'HOLDS B', lock: 'A->T1 | B->T2', counter: 0, hazard: false, deadlocked: false, beams: [{ from: 't1', to: 'lockA', kind: 'ok' }, { from: 't2', to: 'lockB', kind: 'ok' }], desc: 'T1 acquires Mutex A while T2 concurrently acquires Mutex B.' },
        { line: 3, label: 'Cross-requests issued', t1: 'Wants B', t2: 'Wants A', lock: 'CONTENTION', counter: 0, hazard: true, deadlocked: false, beams: [{ from: 't1', to: 'lockA', kind: 'ok' }, { from: 't2', to: 'lockB', kind: 'ok' }, { from: 't1', to: 'lockB', kind: 'danger' }, { from: 't2', to: 'lockA', kind: 'danger' }], desc: 'T1 tries to lock Mutex B (held by T2) while T2 tries to lock Mutex A (held by T1).' },
        { line: 4, label: 'DEADLOCK (Circular Wait!)', t1: 'FROZEN', t2: 'FROZEN', lock: 'DEADLOCKED', counter: 0, hazard: true, deadlocked: true, beams: [{ from: 't1', to: 'lockB', kind: 'danger' }, { from: 't2', to: 'lockA', kind: 'danger' }, { from: 'lockA', to: 't1', kind: 'danger' }, { from: 'lockB', to: 't2', kind: 'danger' }], desc: 'CIRCULAR WAIT! Both threads are permanently frozen. Switch to std::scoped_lock to resolve.' }
      ],
      scoped_lock: [
        { line: 3, label: 'T1 locks (A, B) via scoped_lock', t1: 'HOLDS A & B', t2: 'Waiting cleanly', lock: 'A+B -> T1', counter: 0, hazard: false, deadlocked: false, beams: [{ from: 't1', to: 'lockA', kind: 'ok' }, { from: 't1', to: 'lockB', kind: 'ok' }], desc: 'std::scoped_lock grants both Mutex A and Mutex B to T1 together; T2 backs off without holding partial locks.' },
        { line: 4, label: 'T1 commits & releases both', t1: 'Done (1)', t2: 'Acquiring A & B', lock: 'UNLOCKED', counter: 1, hazard: false, deadlocked: false, beams: [{ from: 't1', to: 'mem', kind: 'ok' }], desc: 'T1 finishes its transaction and ~scoped_lock releases both mutexes simultaneously.' },
        { line: 5, label: 'T2 acquires (A, B) & finishes', t1: 'Done', t2: 'Done (2)', lock: 'ALL FREE', counter: 2, hazard: false, deadlocked: false, beams: [{ from: 't2', to: 'lockA', kind: 'ok' }, { from: 't2', to: 'lockB', kind: 'ok' }, { from: 't2', to: 'mem', kind: 'ok' }], desc: 'ZERO DEADLOCK: T2 acquires both locks cleanly and completes both transactions!' }
      ]
    }
  },

  ringbuf: {
    id: 'ringbuf',
    label: 'Producer-Consumer Queue',
    modes: [
      { id: 'sync', label: 'Condition Variable (Balanced)' }
    ],
    codeByMode: {
      sync: [
        'std::queue<Job> q; std::mutex m; std::condition_variable cv;',
        'void producer(Job j) {',
        '  { std::lock_guard lk(m); q.push(j); }',
        '  cv.notify_one(); // Wake sleeping consumer',
        '}',
        'void consumer() {',
        '  std::unique_lock lk(m);',
        '  cv.wait(lk, [&]{ return !q.empty(); }); // Guard spurious wakeups',
        '  auto j = q.front(); q.pop();',
        '}'
      ]
    },
    lesson: {
      title: 'Condition Variables and Spurious Wakeup Predicates',
      summary: 'Instead of burning 100% CPU in a spin-loop checking if a queue has items, a consumer calls cv.wait(lock, predicate) to sleep efficiently until the producer pushes work and fires cv.notify_one().',
      takeaways: [
        'Always pass a predicate lambda to cv.wait(lk, [&]{ return !q.empty(); }) to guard against spurious OS wakeups.',
        'Unlocking the mutex before calling notify_one() avoids waking the consumer only for it to block immediately.',
        'Bounded ring buffers prevent fast producers from exhausting RAM under bursty load.'
      ]
    },
    check: {
      prompt: 'Why must std::condition_variable::wait always be paired with a predicate (or while loop) checking the shared condition?',
      options: [
        'C++ forbids calling wait() without at least 3 threads',
        'To protect against spurious wakeups and ensure the queue is genuinely non-empty before popping',
        'Because condition variables cannot unlock mutexes',
        'To double the queue capacity automatically'
      ],
      correct: 1,
      explanation: 'Operating systems can wake a waiting thread spuriously or another consumer may drain the item first, so re-checking the predicate guarantees safety.'
    },
    traces: {
      sync: [
        { line: 8, label: 'Consumer sleeps on cv.wait', t1: 'Producing J1', t2: 'Sleeping (cv)', lock: 'QUEUE: 0/4', counter: 0, queue: [0, 0, 0, 0], hazard: false, beams: [], desc: 'Queue is empty (0/4). Consumer releases mutex and sleeps efficiently on cv.wait().' },
        { line: 3, label: 'Producer pushes J1 & J2', t1: 'Push J1, J2', t2: 'Waking up!', lock: 'QUEUE: 2/4', counter: 2, queue: [1, 1, 0, 0], hazard: false, beams: [{ from: 't1', to: 'mem', kind: 'ok' }], desc: 'Producer enqueues Jobs J1 & J2 and signals cv.notify_one().' },
        { line: 9, label: 'Consumer pops J1', t1: 'Push J3', t2: 'Pop J1', lock: 'QUEUE: 2/4', counter: 2, queue: [0, 1, 1, 0], hazard: false, beams: [{ from: 't1', to: 'mem', kind: 'ok' }, { from: 'mem', to: 't2', kind: 'ok' }], desc: 'Consumer wakes, verifies !q.empty(), pops J1 while Producer adds J3 into slot 2.' },
        { line: 9, label: 'Queue drained cleanly', t1: 'Idle', t2: 'Processed all', lock: 'QUEUE: 0/4', counter: 3, queue: [0, 0, 0, 0], hazard: false, beams: [{ from: 'mem', to: 't2', kind: 'ok' }], desc: 'All 3 jobs processed with zero busy-waiting and zero race conditions!' }
      ]
    }
  }
};

export function getConcurrencyTrace(scenarioId = 'race', mode = 'unsafe') {
  const sc = CONCURRENCY_SCENARIOS[scenarioId] || CONCURRENCY_SCENARIOS.race;
  const validMode = sc.traces[mode] ? mode : sc.modes[0].id;
  const steps = sc.traces[validMode];
  const last = steps[steps.length - 1];
  return {
    scenarioId: sc.id,
    label: sc.label,
    mode: validMode,
    modes: sc.modes,
    code: sc.codeByMode[validMode],
    steps,
    finalCounter: last.counter,
    endsInDeadlock: Boolean(last.deadlocked),
    hasHazard: steps.some((s) => s.hazard),
    lesson: sc.lesson,
    check: sc.check
  };
}
