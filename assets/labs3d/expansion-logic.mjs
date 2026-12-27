/* ==========================================================================
   Pure Deterministic Simulation & Algorithm Engines for Expansion Tracks
   Covers:
     1. Modern C++20/23 (Concepts, Lazy Ranges, Coroutines, std::span/expected)
     2. Linux Kernel & I/O (fork/COW, FD/Pipe, epoll vs select, Namespaces)
     3. Network Routing, Subnetting & DNS (CIDR LPM, ARP/L2-L3, DNS, NAT/PAT)
     4. Advanced DSA (DSU Path Compression, Bellman-Ford, Floyd-Warshall,
        Edmonds-Karp Max-Flow, and Fenwick Tree / BIT Lowbit Operations)
   Zero DOM / WebGL dependencies; 100% unit-testable via node:test.
   ========================================================================== */

// --------------------------------------------------------------------------
// 1. Modern C++20/23 Simulator
// --------------------------------------------------------------------------
export const CPP20_SCENARIOS = {
  concepts: {
    id: 'concepts',
    label: 'C++20 Concepts & requires',
    code: [
      'template<typename T>',
      'concept Numeric = std::integral<T> || std::floating_point<T>;',
      'template<Numeric T> T square(T x) { return x * x; }',
      'auto ok  = square(7);        // int satisfies Numeric',
      'auto bad = square("hello");  // Rejected cleanly at call site'
    ],
    lesson: {
      title: 'C++20 Concepts Replace Cryptic SFINAE Errors',
      summary: 'Concepts check template constraints at the call boundary before instantiating the function body, turning multi-page template tracebacks into single-line diagnostics.',
      takeaways: [
        'Constraints are evaluated at compile time with zero runtime overhead.',
        'Overload resolution prefers the more constrained concept automatically (subsumption).',
        'Abbreviated syntax `auto square(Numeric auto x)` is equivalent to a constrained template.'
      ]
    },
    check: {
      prompt: 'When does a C++20 concept constraint check execute?',
      options: [
        'At runtime using dynamic_cast and RTTI tables',
        'At compile time before template body instantiation, with zero runtime overhead',
        'At link time inside the ELF symbol resolver',
        'Only when compiled with -O3 optimizations'
      ],
      correct: 1,
      explanation: 'Concepts are purely compile-time predicates checked during overload resolution before instantiating template bodies.'
    },
    steps: [
      {
        label: 'Define Numeric Concept',
        line: 2,
        desc: 'The compiler registers the compile-time predicate Numeric<T> = std::integral<T> || std::floating_point<T>.',
        metric: 'Stage: Parse · Runtime cost: 0 B',
        hazard: false,
        stages: [
          { id: 'call', title: 'Call Site', sub: 'Waiting for args', tone: 'muted' },
          { id: 'check', title: 'Concept Gate', sub: 'Numeric<T> defined', tone: 'active' },
          { id: 'inst', title: 'Instantiation', sub: 'Pending', tone: 'muted' }
        ],
        flowDir: 'fwd',
        flowLabel: 'Predicate Registered'
      },
      {
        label: 'square(7) Satisfies Numeric',
        line: 4,
        desc: 'T = int satisfies std::integral<int> == true. Concept gate opens and instantiates square<int>(7) -> 49.',
        metric: 'T=int · Numeric<int>: TRUE',
        hazard: false,
        stages: [
          { id: 'call', title: 'square(7)', sub: 'T = int', tone: 'active' },
          { id: 'check', title: 'Numeric<int>', sub: 'SATISFIED (true)', tone: 'ok' },
          { id: 'inst', title: 'square<int>', sub: 'Emits imul eax, eax', tone: 'ok' }
        ],
        flowDir: 'fwd',
        flowLabel: 'Constraint Passed -> Emit Code'
      },
      {
        label: 'square("hello") Rejected Cleanly',
        line: 5,
        desc: 'T = const char* fails both std::integral and std::floating_point. Compiler halts immediately at the call site without entering the function body.',
        metric: 'T=const char* · Numeric: FALSE',
        hazard: true,
        stages: [
          { id: 'call', title: 'square("hello")', sub: 'T = const char*', tone: 'warn' },
          { id: 'check', title: 'Numeric<const char*>', sub: 'REJECTED (false)', tone: 'danger' },
          { id: 'inst', title: 'Instantiation', sub: 'Skipped (1-line error)', tone: 'muted' }
        ],
        flowDir: 'stop',
        flowLabel: 'Compile-Time Constraint Failure'
      }
    ]
  },
  ranges: {
    id: 'ranges',
    label: 'Lazy std::views Pipeline',
    code: [
      'std::vector<int> v = {1, 2, 3, 4, 5, 6, 7, 8};',
      'auto pipe = v | std::views::filter([](int x){ return x % 2 == 0; })',
      '              | std::views::transform([](int x){ return x * 10; })',
      '              | std::views::take(2); // Zero work done yet!',
      'for (int y : pipe) use(y); // Pulls 2->20, 4->40, stops at 4!'
    ],
    lesson: {
      title: 'Zero-Allocation Lazy Composition with C++20 Ranges',
      summary: 'Chaining range adaptors creates a lightweight view object without allocating intermediate vectors. Elements are pulled one by one on demand and stop as soon as take(2) is satisfied.',
      takeaways: [
        'Eager loops allocate temporary vectors for every stage; std::views allocates 0 heap bytes.',
        'take(2) short-circuits after element 4, never inspecting elements 5, 6, 7, or 8.',
        'Views are non-owning; never let a view outlive the underlying container.'
      ]
    },
    check: {
      prompt: 'How many temporary heap vectors are allocated by `v | views::filter(...) | views::transform(...) | views::take(2)`?',
      options: [
        'Three temporary std::vector allocations (one per pipe stage)',
        'Zero temporary heap allocations because views evaluate lazily per element',
        'One vector of size v.size()',
        'Two vectors allocated on first iteration'
      ],
      correct: 1,
      explanation: 'Range views compose lightweight iterator adaptors on the stack and pull elements lazily without allocating intermediate buffers.'
    },
    steps: [
      {
        label: 'Construct Pipeline Object',
        line: 4,
        desc: 'Composing filter | transform | take(2) stores only iterators and lambdas on the stack. Heap allocations: 0 bytes; elements inspected: 0.',
        metric: 'Heap Allocs: 0 · Scanned: 0 / 8',
        hazard: false,
        stages: [
          { id: 'src', title: 'Source Vector', sub: '{1,2,3,4,5,6,7,8}', tone: 'muted' },
          { id: 'filt', title: 'views::filter', sub: 'x % 2 == 0 (idle)', tone: 'active' },
          { id: 'xform', title: 'transform | take(2)', sub: '0 / 2 emitted', tone: 'purple' }
        ],
        flowDir: 'fwd',
        flowLabel: 'Lazy Pipeline Ready (0 B heap)'
      },
      {
        label: 'Pull #1: Skip 1, Emit 2 -> 20',
        line: 5,
        desc: 'Consumer requests 1st value: 1 fails filter, 2 passes filter, transform computes 2 * 10 = 20, take yields 20 (count = 1/2).',
        metric: 'Heap Allocs: 0 · Emitted: [20]',
        hazard: false,
        stages: [
          { id: 'src', title: 'Cursor @ 2', sub: 'Skipped 1', tone: 'active' },
          { id: 'filt', title: 'filter(2)', sub: 'EVEN -> pass', tone: 'ok' },
          { id: 'xform', title: 'transform(2)', sub: 'Yields 20 (1/2)', tone: 'ok' }
        ],
        flowDir: 'fwd',
        flowLabel: 'On-Demand Pull #1 -> 20'
      },
      {
        label: 'Pull #2: Skip 3, Emit 4 -> 40 & Stop',
        line: 5,
        desc: '3 fails filter, 4 passes and maps to 40. take(2) reaches limit and halts immediately! Elements {5, 6, 7, 8} are never touched.',
        metric: 'Heap Allocs: 0 · Short-circuited @ 4',
        hazard: false,
        stages: [
          { id: 'src', title: 'Stopped @ 4', sub: '5..8 untouched', tone: 'ok' },
          { id: 'filt', title: 'filter(4)', sub: 'EVEN -> pass', tone: 'ok' },
          { id: 'xform', title: 'take(2) DONE', sub: 'Output: [20, 40]', tone: 'ok' }
        ],
        flowDir: 'fwd',
        flowLabel: 'Short-Circuit Complete'
      }
    ]
  },
  coroutines: {
    id: 'coroutines',
    label: 'co_yield Coroutine Frame',
    code: [
      'Generator<int> fib() {',
      '  int a = 0, b = 1;',
      '  while (true) {',
      '    co_yield a;          // Suspend & save {a, b, resume_pc} on heap',
      '    a = std::exchange(b, a + b);',
      '  }',
      '}'
    ],
    lesson: {
      title: 'Stackless Coroutines Suspend Local State to a Heap Frame',
      summary: 'Unlike OS threads with multi-megabyte stacks, C++20 stackless coroutines store only active local variables and a tiny resume index inside a heap coroutine frame controlled by promise_type.',
      takeaways: [
        'co_yield saves locals (a, b) and resume point in the coroutine frame, then returns control to caller.',
        'Resuming jumps directly to the saved resume index with O(1) cost and no OS context switch.',
        'Destroying the coroutine handle cleanly destroys the heap frame (HALO can elide the heap allocation when lifetime is local).'
      ]
    },
    check: {
      prompt: 'Where do local variables of a suspended C++20 coroutine live between co_yield calls?',
      options: [
        'They remain pinned on the caller CPU stack frame',
        'Inside the compiler-generated coroutine state frame (typically heap-allocated unless HALO elides it)',
        'Inside thread-local storage (TLS) registers only',
        'They are recomputed from scratch on every resume'
      ],
      correct: 1,
      explanation: 'Because the caller stack unwinds on suspension, the compiler moves coroutine locals and the resume index into a dedicated coroutine frame.'
    },
    steps: [
      {
        label: 'Allocate Coroutine Frame',
        line: 2,
        desc: 'Calling fib() allocates a compact coroutine frame containing promise_type, locals {a=0, b=1}, and initial_suspend point.',
        metric: 'State: SUSPENDED · Frame: 48 B',
        hazard: false,
        stages: [
          { id: 'caller', title: 'Caller Stack', sub: 'handle = fib()', tone: 'active' },
          { id: 'frame', title: 'Coroutine Frame', sub: 'a=0, b=1, pc=0', tone: 'purple' },
          { id: 'prom', title: 'promise_type', sub: 'current_value: -', tone: 'muted' }
        ],
        flowDir: 'fwd',
        flowLabel: 'Frame Allocated (48 B)'
      },
      {
        label: 'Resume #1 -> co_yield 0',
        line: 4,
        desc: 'handle.resume() runs until co_yield a. promise stores 0, saves resume_pc=1 in the heap frame, and returns control to caller stack.',
        metric: 'Yielded: 0 · Frame: {a=0, b=1}',
        hazard: false,
        stages: [
          { id: 'caller', title: 'Caller Stack', sub: 'Receives val = 0', tone: 'ok' },
          { id: 'frame', title: 'Coroutine Frame', sub: 'a=0, b=1, pc=1', tone: 'purple' },
          { id: 'prom', title: 'promise_type', sub: 'yield_value(0)', tone: 'ok' }
        ],
        flowDir: 'rev',
        flowLabel: 'co_yield 0 -> Return to Caller'
      },
      {
        label: 'Resume #2 -> Update & co_yield 1',
        line: 5,
        desc: 'Resuming jumps directly to pc=1, computes std::exchange(b, a+b) -> {a=1, b=1}, then suspends at co_yield 1 with zero OS thread switch.',
        metric: 'Yielded: 1 · Frame: {a=1, b=1}',
        hazard: false,
        stages: [
          { id: 'caller', title: 'Caller Stack', sub: 'Receives val = 1', tone: 'ok' },
          { id: 'frame', title: 'Coroutine Frame', sub: 'a=1, b=1, pc=1', tone: 'purple' },
          { id: 'prom', title: 'promise_type', sub: 'yield_value(1)', tone: 'ok' }
        ],
        flowDir: 'rev',
        flowLabel: 'O(1) Resume -> co_yield 1'
      }
    ]
  },
  span_expected: {
    id: 'span_expected',
    label: 'std::span & std::expected',
    code: [
      'std::expected<int, ParseErr> parse_head(std::span<const int> view) {',
      '  if (view.empty()) return std::unexpected(ParseErr::Empty);',
      '  auto tail = view.subspan(1); // Zero-copy {ptr+1, len-1}',
      '  return view[0] + static_cast<int>(tail.size());',
      '}'
    ],
    lesson: {
      title: 'Zero-Copy Bounds-Aware Views & Value-Based Errors',
      summary: 'std::span<T> passes contiguous memory as a 16-byte {pointer, size} pair without copying or decaying size, while C++23 std::expected<T, E> returns either a value or typed error without exception stack unwinding.',
      takeaways: [
        'std::span works uniformly over std::vector, std::array, and raw C arrays without allocating.',
        'subspan(1) shifts the pointer and decrements length in O(1) with 0 copies.',
        'std::expected makes failure modes explicit in the function signature and supports monadic .and_then() chaining.'
      ]
    },
    check: {
      prompt: 'What is the typical size and ownership semantics of std::span<const int> on 64-bit platforms?',
      options: [
        'Owns a heap copy of the elements like std::vector',
        '16 bytes (one pointer + one length), non-owning zero-copy view',
        '8 bytes (raw pointer only, forgets length)',
        '64 bytes including an atomic reference count'
      ],
      correct: 1,
      explanation: 'A dynamic-extent std::span stores only a pointer and an element count (16 bytes on 64-bit) and does not own the underlying memory.'
    },
    steps: [
      {
        label: 'Bind std::span to Contiguous Buffer',
        line: 1,
        desc: 'std::span<const int> wraps {ptr=0x4000, size=4} in two registers (16 bytes). No elements are copied from caller buffer.',
        metric: 'span: 16 B · Copies: 0',
        hazard: false,
        stages: [
          { id: 'buf', title: 'Caller Array', sub: '[10, 20, 30, 40]', tone: 'muted' },
          { id: 'span', title: 'std::span View', sub: 'ptr=0x4000, len=4', tone: 'active' },
          { id: 'exp', title: 'std::expected', sub: 'Evaluating...', tone: 'muted' }
        ],
        flowDir: 'fwd',
        flowLabel: 'Zero-Copy View Bound'
      },
      {
        label: 'subspan(1) & Valid Value Return',
        line: 3,
        desc: 'view.subspan(1) creates {ptr=0x4004, len=3} in O(1). Function returns std::expected holding value 13 (has_value() == true).',
        metric: 'has_value(): true · Result: 13',
        hazard: false,
        stages: [
          { id: 'buf', title: 'Caller Array', sub: 'Untouched (0 copies)', tone: 'ok' },
          { id: 'span', title: 'tail = subspan(1)', sub: 'ptr=0x4004, len=3', tone: 'ok' },
          { id: 'exp', title: 'expected<int,Err>', sub: 'VALUE = 13', tone: 'ok' }
        ],
        flowDir: 'fwd',
        flowLabel: 'Return Value (No Unwind)'
      },
      {
        label: 'Empty Input -> std::unexpected',
        line: 2,
        desc: 'When view.empty() is true, parse_head returns std::unexpected(ParseErr::Empty) by value, avoiding exception throw overhead.',
        metric: 'has_value(): false · Err: Empty',
        hazard: true,
        stages: [
          { id: 'buf', title: 'Empty Buffer', sub: 'size = 0', tone: 'warn' },
          { id: 'span', title: 'std::span View', sub: 'ptr=null, len=0', tone: 'warn' },
          { id: 'exp', title: 'std::unexpected', sub: 'ParseErr::Empty', tone: 'danger' }
        ],
        flowDir: 'stop',
        flowLabel: 'Typed Error Value Returned'
      }
    ]
  }
};

export function summarizeCpp20Step(scenarioId, stepIdx) {
  const sc = CPP20_SCENARIOS[scenarioId] || CPP20_SCENARIOS.concepts;
  const clamped = Math.max(0, Math.min(sc.steps.length - 1, Number(stepIdx) || 0));
  const step = sc.steps[clamped];
  return {
    scenario: sc,
    stepIdx: clamped,
    totalSteps: sc.steps.length,
    step,
    hasHazard: Boolean(step.hazard)
  };
}

// --------------------------------------------------------------------------
// 2. Linux Kernel & I/O Internals Simulator
// --------------------------------------------------------------------------
export const LINUX_SCENARIOS = {
  fork_cow: {
    id: 'fork_cow',
    label: 'fork() & Copy-on-Write',
    code: [
      'int x = 42;                 // Mapped to Physical Frame 0x1A',
      'pid_t pid = fork();         // Clone page table only; mark RO+COW',
      'if (pid == 0) {',
      '  x = 99;                   // Write fault -> copy frame 0x1A -> 0x2B',
      '}'
    ],
    lesson: {
      title: 'Linux fork() Defers Physical Memory Copies via COW',
      summary: 'Instead of copying gigabytes of RAM during fork(), Linux copies only page table entries and marks shared pages read-only (COW). A physical copy happens lazily only when either process writes.',
      takeaways: [
        'Immediately after fork(), Parent and Child map virtual address &x to the same physical frame.',
        'Writing x = 99 triggers a hardware write-protection page fault handled silently by the kernel.',
        'fork() + exec() stays ultra-fast because unmodified pages are never copied before exec replaces the address space.'
      ]
    },
    check: {
      prompt: 'Immediately after fork() returns (before either process writes to memory), how are physical RAM pages shared?',
      options: [
        'Every page is eagerly duplicated into new physical frames during fork()',
        'Parent and Child page tables point to the same physical frames marked Read-Only (Copy-on-Write)',
        'Only stack pages are shared while heap pages are zeroed',
        'Child runs directly inside the Parent virtual address space without a page table'
      ],
      correct: 1,
      explanation: 'Copy-on-Write shares physical frames read-only until a write triggers a page fault, copying only the modified 4 KB page.'
    },
    steps: [
      {
        label: 'Parent Maps Frame 0x1A',
        line: 1,
        desc: 'Parent process (PID 100) holds writable mapping vaddr 0x7000 -> Physical Frame 0x1A containing x = 42.',
        metric: 'Physical Frames Used: 1 · COW Faults: 0',
        hazard: false,
        leftTitle: 'Parent (PID 100)',
        leftSub: 'v0x7000 -> 0x1A (RW)',
        leftTone: 'active',
        midTitle: 'Physical RAM',
        midSub: 'Frame 0x1A [x=42]',
        midTone: 'ok',
        rightTitle: 'Child Process',
        rightSub: 'Not forked yet',
        rightTone: 'muted',
        links: [{ from: 'left', to: 'mid', tone: 'active' }]
      },
      {
        label: 'fork(): Share Frame 0x1A as RO+COW',
        line: 2,
        desc: 'Kernel clones page table for Child (PID 101) and flips both PTEs to Read-Only + COW. Zero physical pages copied!',
        metric: 'Physical Frames Used: 1 · Shared (COW)',
        hazard: false,
        leftTitle: 'Parent (PID 100)',
        leftSub: 'v0x7000 -> 0x1A (RO/COW)',
        leftTone: 'purple',
        midTitle: 'Shared Frame 0x1A',
        midSub: 'refcount=2 [x=42]',
        midTone: 'purple',
        rightTitle: 'Child (PID 101)',
        rightSub: 'v0x7000 -> 0x1A (RO/COW)',
        rightTone: 'purple',
        links: [
          { from: 'left', to: 'mid', tone: 'purple' },
          { from: 'right', to: 'mid', tone: 'purple' }
        ]
      },
      {
        label: 'Child Writes x=99 -> COW Page Fault Split',
        line: 4,
        desc: 'MMU traps write to RO page. Kernel allocates Physical Frame 0x2B, copies 4 KB, sets Child PTE -> 0x2B (RW), and writes x = 99. Parent still sees 42.',
        metric: 'Physical Frames Used: 2 · COW Faults: 1',
        hazard: true,
        leftTitle: 'Parent (PID 100)',
        leftSub: 'v0x7000 -> 0x1A (x=42)',
        leftTone: 'ok',
        midTitle: 'Split RAM: 0x1A | 0x2B',
        midSub: '0x1A[42]  &  0x2B[99]',
        midTone: 'warn',
        rightTitle: 'Child (PID 101)',
        rightSub: 'v0x7000 -> 0x2B (x=99)',
        rightTone: 'ok',
        links: [
          { from: 'left', to: 'mid', tone: 'ok' },
          { from: 'right', to: 'mid', tone: 'warn' }
        ]
      }
    ]
  },
  fd_pipe: {
    id: 'fd_pipe',
    label: 'File Descriptors & pipe()',
    code: [
      'int pfd[2]; pipe(pfd);       // pfd[0]=read end, pfd[1]=write end',
      'write(pfd[1], "LOG", 3);     // Copies 3 bytes into kernel ring buffer',
      'dup2(pfd[0], STDIN_FILENO);  // Redirect fd 0 -> pipe read end',
      'read(0, buf, 3);             // Reads "LOG" from kernel pipe buffer'
    ],
    lesson: {
      title: 'Everything Is a File Descriptor Pointing to Kernel Objects',
      summary: 'A process FD table maps small integers (0, 1, 2, 3...) to kernel Open File Descriptions. pipe() wires two descriptors to a single 64 KB kernel FIFO buffer, and dup2() powers shell redirection.',
      takeaways: [
        'FDs 0, 1, and 2 default to stdin, stdout, and stderr.',
        'Shell pipelines like `cmd1 | cmd2` call pipe(), fork(), and dup2() so stdout of cmd1 feeds stdin of cmd2.',
        'Closing all write ends causes readers to receive EOF (read returns 0).'
      ]
    },
    check: {
      prompt: 'What does dup2(pfd[0], 0) accomplish in a Unix shell pipeline?',
      options: [
        'Copies all bytes from disk into stdin',
        'Makes file descriptor 0 (stdin) point to the same kernel pipe read-end description as pfd[0]',
        'Creates a brand-new pipe buffer in user space',
        'Closes the process and spawns a subshell'
      ],
      correct: 1,
      explanation: 'dup2 atomically closes target fd 0 (if open) and aliases it to the same kernel open file description referenced by pfd[0].'
    },
    steps: [
      {
        label: 'pipe(pfd) Creates Kernel FIFO Buffer',
        line: 1,
        desc: 'Kernel allocates an in-memory 64 KB ring buffer and binds fd 3 (read end) and fd 4 (write end) in the process FD table.',
        metric: 'FDs: 3(R), 4(W) · Pipe Buffered: 0 B',
        hazard: false,
        leftTitle: 'Process FD Table',
        leftSub: 'fd3->Read, fd4->Write',
        leftTone: 'active',
        midTitle: 'Kernel Pipe FIFO',
        midSub: '0 / 65536 B used',
        midTone: 'muted',
        rightTitle: 'Consumer FD 0',
        rightSub: 'TTY stdin',
        rightTone: 'muted',
        links: [{ from: 'left', to: 'mid', tone: 'active' }]
      },
      {
        label: 'write(pfd[1], "LOG", 3)',
        line: 2,
        desc: 'Syscall copies 3 bytes ("LOG") from user buffer into the kernel pipe ring buffer and advances the kernel write offset.',
        metric: 'Pipe Buffered: 3 B · Ready to Read',
        hazard: false,
        leftTitle: 'Writer (fd 4)',
        leftSub: 'write("LOG", 3) -> OK',
        leftTone: 'ok',
        midTitle: 'Kernel Pipe FIFO',
        midSub: '["L","O","G"] (3 B)',
        midTone: 'ok',
        rightTitle: 'Reader (fd 3)',
        rightSub: 'Data available',
        rightTone: 'active',
        links: [{ from: 'left', to: 'mid', tone: 'ok' }]
      },
      {
        label: 'dup2(pfd[0], 0) & read(0, buf, 3)',
        line: 4,
        desc: 'dup2 redirects fd 0 (stdin) to the pipe read description. Calling read(0, ...) drains "LOG" directly from the kernel ring buffer.',
        metric: 'FD 0 Redirected · Pipe Drained: 0 B',
        hazard: false,
        leftTitle: 'FD 0 == pfd[0]',
        leftSub: 'Aliased Open File Desc',
        leftTone: 'purple',
        midTitle: 'Kernel Pipe FIFO',
        midSub: 'Drained -> 0 B',
        midTone: 'ok',
        rightTitle: 'User buf[3]',
        rightSub: 'Received "LOG"',
        rightTone: 'ok',
        links: [
          { from: 'left', to: 'mid', tone: 'purple' },
          { from: 'mid', to: 'right', tone: 'ok' }
        ]
      }
    ]
  },
  epoll_io: {
    id: 'epoll_io',
    label: 'epoll O(1) vs select O(n)',
    code: [
      'int ep = epoll_create1(0);            // Kernel RB-tree + ready list',
      'epoll_ctl(ep, EPOLL_CTL_ADD, sock, &ev); // Register 10,000 sockets once',
      'int n = epoll_wait(ep, events, 64, -1);  // Returns ONLY 3 active sockets',
      '// Compare select(): copies & scans all 10,000 FDs on EVERY call!'
    ],
    lesson: {
      title: 'Solving the C10K Problem with Event-Driven epoll',
      summary: 'select() and poll() copy the entire watched FD set into the kernel and linearly scan O(N) sockets every loop. epoll stores watches once in a kernel red-black tree and wakes in O(k) where k is active sockets.',
      takeaways: [
        'NIC interrupts trigger socket callbacks that append only ready FDs onto epoll rdllist in O(1).',
        'epoll_wait() returns only the k ready events instead of scanning all N idle connections.',
        'Level-triggered (default) notifies while data remains; Edge-triggered (EPOLLET) notifies only on state transitions and requires draining non-blocking sockets.'
      ]
    },
    check: {
      prompt: 'Why does epoll_wait() scale far better than select() when monitoring 10,000 mostly idle TCP sockets?',
      options: [
        'epoll uses UDP packets instead of TCP',
        'epoll maintains registrations in the kernel and returns only ready FDs from its ready list in O(k), avoiding O(N) scans',
        'select() is limited to reading 1 byte per call',
        'epoll bypasses the Linux kernel entirely'
      ],
      correct: 1,
      explanation: 'select() re-copies and linearly scans all N FDs each syscall (and caps at FD_SETSIZE=1024), whereas epoll delivers only the k ready events via kernel callbacks.'
    },
    steps: [
      {
        label: 'Legacy select() Bottleneck (O(N))',
        line: 4,
        desc: 'With 10,000 sockets (only 3 active), select() copies the full FD bitmap into the kernel and scans all 10,000 entries every tick.',
        metric: 'Complexity: O(N=10,000) · High CPU',
        hazard: true,
        leftTitle: '10,000 Sockets',
        leftSub: '9,997 idle · 3 active',
        leftTone: 'warn',
        midTitle: 'select() Linear Scan',
        midSub: '10,000 checks / syscall',
        midTone: 'danger',
        rightTitle: 'App Event Loop',
        rightSub: 'Wasted O(N) scan',
        rightTone: 'warn',
        links: [
          { from: 'left', to: 'mid', tone: 'danger' },
          { from: 'mid', to: 'right', tone: 'warn' }
        ]
      },
      {
        label: 'epoll_ctl Registers Kernel RB-Tree',
        line: 2,
        desc: 'epoll_ctl inserts watched FDs once into a kernel red-black tree and attaches wait-queue callbacks to each socket.',
        metric: 'Watched: 10,000 · Ready: 0',
        hazard: false,
        leftTitle: 'epoll RB-Tree',
        leftSub: '10,000 FDs registered',
        leftTone: 'active',
        midTitle: 'Kernel rdllist',
        midSub: 'Empty (app sleeping)',
        midTone: 'muted',
        rightTitle: 'epoll_wait()',
        rightSub: 'Blocked (0% CPU)',
        rightTone: 'active',
        links: [{ from: 'left', to: 'mid', tone: 'active' }]
      },
      {
        label: 'NIC Packet -> O(1) Ready List Wakeup',
        line: 3,
        desc: 'Packets arrive on 3 sockets. Kernel callbacks push those 3 FDs onto rdllist; epoll_wait() returns n=3 immediately in O(k).',
        metric: 'Returned: 3 / 10,000 · O(k) Wakeup',
        hazard: false,
        leftTitle: 'NIC IRQ Callback',
        leftSub: '3 active sockets',
        leftTone: 'ok',
        midTitle: 'Kernel rdllist',
        midSub: '[fd17, fd842, fd5104]',
        midTone: 'ok',
        rightTitle: 'epoll_wait() -> 3',
        rightSub: 'Zero idle FDs scanned',
        rightTone: 'ok',
        links: [
          { from: 'left', to: 'mid', tone: 'ok' },
          { from: 'mid', to: 'right', tone: 'ok' }
        ]
      }
    ]
  },
  namespaces: {
    id: 'namespaces',
    label: 'Containers: NS & cgroups',
    code: [
      'unshare(CLONE_NEWPID | CLONE_NEWNET | CLONE_NEWNS);',
      '// Caller keeps its PID; the first fork() child becomes PID 1 in the new PID namespace',
      '// cgroups v2: memory.max = 256M, cpu.max = "50000 100000"',
      '// Host kernel still sees real host PID 4821 sharing 1 kernel'
    ],
    lesson: {
      title: 'Linux Containers Are Isolated Processes, Not Virtual Machines',
      summary: 'Containers share the single host Linux kernel. Namespaces restrict what a process can see (PIDs, network stack, mounts), while cgroups v2 limit what resources it can consume (CPU, RAM, I/O).',
      takeaways: [
        'The caller keeps host PID 4821 after unshare(); its first child created with fork() becomes PID 1 without booting a guest kernel.',
        'NET namespace gives the container its own loopback, routing table, and veth pair.',
        'cgroups v2 enforces hard memory.max limits, triggering container OOM-kill rather than crashing the host.'
      ]
    },
    check: {
      prompt: 'Which Linux kernel primitives work together to provide visibility isolation and resource limits for containers?',
      options: [
        'Hypervisor VMs and BIOS ACPI tables',
        'Namespaces (visibility isolation) and cgroups (CPU/memory/I/O resource limits)',
        'Cron jobs and systemd timers only',
        'Swap partitions and POSIX signals'
      ],
      correct: 1,
      explanation: 'Namespaces isolate views of PIDs, networking, mounts, and users; cgroups meter and cap CPU, memory, and I/O consumption.'
    },
    steps: [
      {
        label: 'Host Process Before Isolation',
        line: 1,
        desc: 'Host Linux kernel runs process PID 4821 seeing all host processes, host NICs, and unrestricted host RAM.',
        metric: 'Namespaces: Host · cgroup: Root',
        hazard: false,
        leftTitle: 'Host Kernel',
        leftSub: 'Shared Single Kernel',
        leftTone: 'active',
        midTitle: 'Process PID 4821',
        midSub: 'Sees full host view',
        midTone: 'muted',
        rightTitle: 'Resource Limits',
        rightSub: 'Unbounded RAM/CPU',
        rightTone: 'warn',
        links: [{ from: 'left', to: 'mid', tone: 'active' }]
      },
      {
        label: 'Apply PID, NET & MNT Namespaces',
        line: 2,
        desc: 'unshare(CLONE_NEWPID | CLONE_NEWNET | CLONE_NEWNS) moves the caller into the new NET and MNT namespaces right away, but only processes created after the call enter the new PID namespace, so the caller keeps its PID and its first fork() child becomes PID 1 inside the container.',
        metric: 'Caller PID: 4821 · First child in container: PID 1',
        hazard: false,
        leftTitle: 'Host Kernel',
        leftSub: 'Host caller 4821; first child -> ns 1',
        leftTone: 'purple',
        midTitle: 'NS Sandbox',
        midSub: 'Child PID=1 · veth0 · rootfs',
        midTone: 'ok',
        rightTitle: 'Isolation Boundary',
        rightSub: 'Cannot see host PIDs',
        rightTone: 'ok',
        links: [{ from: 'left', to: 'mid', tone: 'purple' }]
      },
      {
        label: 'Enforce cgroups v2 Quotas',
        line: 3,
        desc: 'cgroups v2 caps CPU at 50% (50ms/100ms) and memory.max at 256 MB. Exceeding 256 MB triggers container-scoped OOM kill.',
        metric: 'CPU <= 50% · RAM <= 256 MB',
        hazard: false,
        leftTitle: 'Host Kernel',
        leftSub: 'Enforces cgroup v2',
        leftTone: 'ok',
        midTitle: 'Container PID 1',
        midSub: 'Running safely isolated',
        midTone: 'ok',
        rightTitle: 'cgroup v2 Quota',
        rightSub: '256M RAM · 0.5 vCPU',
        rightTone: 'active',
        links: [
          { from: 'left', to: 'mid', tone: 'ok' },
          { from: 'mid', to: 'right', tone: 'active' }
        ]
      }
    ]
  }
};

export function summarizeLinuxStep(scenarioId, stepIdx) {
  const sc = LINUX_SCENARIOS[scenarioId] || LINUX_SCENARIOS.fork_cow;
  const clamped = Math.max(0, Math.min(sc.steps.length - 1, Number(stepIdx) || 0));
  const step = sc.steps[clamped];
  return {
    scenario: sc,
    stepIdx: clamped,
    totalSteps: sc.steps.length,
    step,
    hasHazard: Boolean(step.hazard)
  };
}

// --------------------------------------------------------------------------
// 3. Network Routing, Subnetting & DNS Engine
// --------------------------------------------------------------------------
export function ipToUint32(ipStr) {
  const parts = String(ipStr || '').trim().split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return null;
  return (((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0);
}

export function matchCidrRoute(destIp, routes) {
  const ipNum = ipToUint32(destIp);
  if (ipNum === null) return null;
  let best = null;
  const matches = [];
  for (const r of routes) {
    const [netStr, prefixStr] = String(r.cidr).split('/');
    const netNum = ipToUint32(netStr);
    const prefix = Number(prefixStr);
    if (netNum === null || !Number.isInteger(prefix) || prefix < 0 || prefix > 32) continue;
    const mask = prefix === 0 ? 0 : ((0xffffffff << (32 - prefix)) >>> 0);
    const isMatch = ((ipNum & mask) >>> 0) === ((netNum & mask) >>> 0);
    if (isMatch) {
      matches.push({ ...r, prefix });
      if (!best || prefix > best.prefix) {
        best = { ...r, prefix };
      }
    }
  }
  return { destIp, matches, winner: best };
}

export const SAMPLE_ROUTING_TABLE = [
  { cidr: '0.0.0.0/0', nextHop: 'ISP Gateway (eth0)', metric: 100 },
  { cidr: '10.0.0.0/8', nextHop: 'Corp Core (eth1)', metric: 20 },
  { cidr: '10.20.0.0/16', nextHop: 'Campus Dist (eth2)', metric: 10 },
  { cidr: '10.20.4.0/24', nextHop: 'Lab Subnet (eth3)', metric: 1 }
];

export const ROUTING_SCENARIOS = {
  cidr_lpm: {
    id: 'cidr_lpm',
    label: 'CIDR Longest-Prefix Match',
    code: [
      '// Dest IP: 10.20.4.88  (00001010.00010100.00000100.01011000)',
      'Route 0: 0.0.0.0/0     -> eth0 (matches 0 bits)',
      'Route 1: 10.0.0.0/8    -> eth1 (matches 8 bits)',
      'Route 2: 10.20.0.0/16  -> eth2 (matches 16 bits)',
      'Route 3: 10.20.4.0/24  -> eth3 (WINNER: longest 24-bit prefix!)'
    ],
    lesson: {
      title: 'Routers Always Pick the Most Specific Matching Prefix (LPM)',
      summary: 'When multiple CIDR routes match a destination IP, the forwarding engine ignores route order and chooses the entry with the largest prefix length (/24 beats /16, /8, and /0).',
      takeaways: [
        'A /24 subnet mask (255.255.255.0) fixes 24 network bits and leaves 8 host bits (254 usable hosts).',
        '0.0.0.0/0 is the default route that matches every IPv4 packet only when no more specific prefix matches.',
        'Hardware routers accelerate LPM using binary/multi-bit prefix tries or TCAM memory.'
      ]
    },
    check: {
      prompt: 'A packet to 10.20.4.88 matches 10.0.0.0/8, 10.20.0.0/16, and 10.20.4.0/24. Which route does the router select?',
      options: [
        '10.0.0.0/8 because it appears first in the table',
        '10.20.4.0/24 because Longest-Prefix Match always selects the longest matching mask (/24)',
        '0.0.0.0/0 because default routes override subnets',
        'It load-balances equally across all three interfaces'
      ],
      correct: 1,
      explanation: 'IP forwarding uses Longest-Prefix Match (LPM): the most specific matching mask (/24 = 24 bits) always wins.'
    },
    steps: [
      {
        label: 'Packet Arrives: Dst 10.20.4.88',
        line: 1,
        desc: 'Router extracts destination IPv4 10.20.4.88 and prepares bitwise AND comparison against all FIB prefix entries.',
        metric: 'Dst: 10.20.4.88 · Candidates: 4',
        hazard: false,
        nodes: [
          { title: 'Ingress Packet', sub: 'Dst 10.20.4.88', tone: 'active' },
          { title: '10.0.0.0/8', sub: 'Checking...', tone: 'muted' },
          { title: '10.20.0.0/16', sub: 'Checking...', tone: 'muted' },
          { title: '10.20.4.0/24', sub: 'Checking...', tone: 'muted' }
        ],
        activePath: [0, 1]
      },
      {
        label: 'Coarse Prefixes Match (/0, /8, /16)',
        line: 4,
        desc: '0.0.0.0/0 (0 bits), 10.0.0.0/8 (8 bits), and 10.20.0.0/16 (16 bits) all match, so best prefix advances to /16 so far.',
        metric: 'Matches: /0, /8, /16 · Best: /16',
        hazard: false,
        nodes: [
          { title: 'Ingress Packet', sub: 'Dst 10.20.4.88', tone: 'active' },
          { title: '10.0.0.0/8', sub: 'Match (8 bits)', tone: 'purple' },
          { title: '10.20.0.0/16', sub: 'Match (16 bits)', tone: 'purple' },
          { title: '10.20.4.0/24', sub: 'Evaluating...', tone: 'warn' }
        ],
        activePath: [0, 2]
      },
      {
        label: 'Winner: 10.20.4.0/24 -> eth3',
        line: 5,
        desc: '10.20.4.0/24 matches 24 bits (longest prefix!). Router forwards packet directly out interface eth3 to Lab Subnet.',
        metric: 'LPM Winner: /24 · Out: eth3',
        hazard: false,
        nodes: [
          { title: 'Ingress Packet', sub: 'Dst 10.20.4.88', tone: 'ok' },
          { title: '10.0.0.0/8', sub: 'Superseded', tone: 'muted' },
          { title: '10.20.0.0/16', sub: 'Superseded', tone: 'muted' },
          { title: '10.20.4.0/24', sub: 'WINNER -> eth3', tone: 'ok' }
        ],
        activePath: [0, 3]
      }
    ]
  },
  arp_hop: {
    id: 'arp_hop',
    label: 'ARP & L2/L3 Router Hop',
    code: [
      'Host A (10.0.1.5) -> FF:FF:FF:FF:FF:FF: ARP Who has 10.0.1.1?',
      'Router R1 (10.0.1.1) -> Host A: ARP Reply is-at AA:BB:CC:00:01',
      'Frame 1: L2 [A -> R1] | L3 [10.0.1.5 -> 198.51.100.9, TTL=64]',
      'Router R1 rewrites L2 MACs [R1 -> NextHop], decrements TTL=63!'
    ],
    lesson: {
      title: 'L2 MACs Change Every Hop; L3 IPs Stay End-to-End',
      summary: 'ARP resolves the next-hop IP to a local Ethernet MAC address. At each Layer-3 router hop, the router strips the old Ethernet frame, decrements IPv4 TTL, and wraps the packet in a new L2 frame.',
      takeaways: [
        'ARP requests are Layer-2 broadcasts (FF:FF:FF:FF:FF:FF) confined to the local broadcast domain.',
        'Routers never forward ARP broadcasts across subnets; hosts ARP for their default gateway when targeting remote IPs.',
        'If TTL reaches 0, the router drops the packet and sends ICMP Time Exceeded (how traceroute works).'
      ]
    },
    check: {
      prompt: 'When an IPv4 packet crosses a Layer-3 router between two Ethernet subnets, which fields are modified by the router?',
      options: [
        'Source and Destination IP addresses are always replaced with the router IP',
        'Layer-2 Ethernet Source/Destination MAC addresses are rewritten and IPv4 TTL is decremented by 1',
        'TCP port numbers are randomized on every router hop',
        'Nothing changes in either L2 or L3 headers'
      ],
      correct: 1,
      explanation: 'A standard L3 router preserves end-to-end L3 IP addresses while decrementing TTL (recomputing L3 checksum) and writing new L2 MAC addresses for the next link.'
    },
    steps: [
      {
        label: 'ARP Broadcast for Default Gateway',
        line: 1,
        desc: 'Host A sees 198.51.100.9 is outside 10.0.1.0/24 and broadcasts an ARP Request for gateway 10.0.1.1 to FF:FF:FF:FF:FF:FF.',
        metric: 'ARP Cache: MISS · L2 Broadcast',
        hazard: false,
        nodes: [
          { title: 'Host A', sub: '10.0.1.5 / MAC:A1', tone: 'active' },
          { title: 'L2 Switch', sub: 'Floods FF:FF..', tone: 'warn' },
          { title: 'Router R1', sub: '10.0.1.1 / MAC:R1', tone: 'purple' },
          { title: 'Remote Server', sub: '198.51.100.9', tone: 'muted' }
        ],
        activePath: [0, 2]
      },
      {
        label: 'ARP Reply Cached -> Frame Sent (TTL=64)',
        line: 3,
        desc: 'R1 replies with MAC:R1. Host A transmits L2[A1->R1] wrapping L3[10.0.1.5->198.51.100.9, TTL=64].',
        metric: 'ARP: HIT · L2[A1->R1] · TTL=64',
        hazard: false,
        nodes: [
          { title: 'Host A', sub: 'Cached R1 MAC', tone: 'ok' },
          { title: 'Frame Hop 1', sub: 'L2: A1 -> R1', tone: 'active' },
          { title: 'Router R1', sub: 'Decapsulates L2', tone: 'purple' },
          { title: 'Remote Server', sub: '198.51.100.9', tone: 'muted' }
        ],
        activePath: [0, 2]
      },
      {
        label: 'R1 Rewrites L2 MACs & TTL=63',
        line: 4,
        desc: 'R1 decrements TTL to 63, keeps L3 Src/Dst IPs identical, and wraps packet in new Ethernet frame L2[R1_out -> Server].',
        metric: 'L3 IPs Preserved · TTL=63 · L2 Rewritten',
        hazard: false,
        nodes: [
          { title: 'Host A', sub: '10.0.1.5', tone: 'muted' },
          { title: 'Router R1', sub: 'TTL 64->63 · New L2', tone: 'ok' },
          { title: 'Frame Hop 2', sub: 'L2: R1_out -> Srv', tone: 'ok' },
          { title: 'Remote Server', sub: 'Delivered (TTL=63)', tone: 'ok' }
        ],
        activePath: [1, 3]
      }
    ]
  },
  dns_recursive: {
    id: 'dns_recursive',
    label: 'Recursive DNS & TTL Cache',
    code: [
      '1. Stub -> Recursive Resolver: A? docs.example.org',
      '2. Resolver -> Root (.): Referral to .org TLD NS',
      '3. Resolver -> TLD (.org): Referral to example.org Auth NS',
      '4. Resolver -> Auth NS: A 93.184.216.34 (TTL=300s) -> Cached!'
    ],
    lesson: {
      title: 'Hierarchical DNS Resolution & Local TTL Caching',
      summary: 'A cold DNS lookup traverses the global inverted tree (Root -> TLD -> Authoritative NS) via the recursive resolver. Once cached for TTL seconds, repeat lookups answer in 1 local RTT.',
      takeaways: [
        'Stub resolvers delegate iterative tree walking to the configured recursive resolver.',
        'Root servers do not store individual domain IPs; they return referrals to TLD nameservers (.com, .org, .net).',
        'Caching with TTL drastically reduces global DNS latency and root server load.'
      ]
    },
    check: {
      prompt: 'On a cold cache miss for docs.example.org, what does the DNS Root server (.) return to the recursive resolver?',
      options: [
        'The final IPv4 address of docs.example.org directly',
        'A referral pointing to the authoritative nameservers for the .org TLD',
        'An NXDOMAIN error until HTTPS finishes',
        'The client MAC address'
      ],
      correct: 1,
      explanation: 'DNS is hierarchical: Root servers delegate authority by returning NS referrals for the requested Top-Level Domain (.org).'
    },
    steps: [
      {
        label: 'Stub Queries Recursive Resolver (Miss)',
        line: 1,
        desc: 'Client stub asks Resolver for docs.example.org. Cache miss triggers iterative queries starting at Root (.).',
        metric: 'Cache: MISS · Hop 1: Root (.)',
        hazard: false,
        nodes: [
          { title: 'Client Stub', sub: 'A? docs.example.org', tone: 'active' },
          { title: 'Resolver', sub: 'Cache MISS', tone: 'warn' },
          { title: 'Root NS (.)', sub: 'Returns .org NS', tone: 'purple' },
          { title: 'TLD / Auth', sub: 'Pending', tone: 'muted' }
        ],
        activePath: [1, 2]
      },
      {
        label: 'TLD (.org) Refers to Authoritative NS',
        line: 3,
        desc: 'Resolver follows referral to .org TLD server, which responds with NS glue records for example.org authoritative nameserver.',
        metric: 'Hop 2: .org TLD -> Auth Referral',
        hazard: false,
        nodes: [
          { title: 'Client Stub', sub: 'Waiting...', tone: 'muted' },
          { title: 'Resolver', sub: 'Iterative walk', tone: 'active' },
          { title: 'TLD (.org)', sub: 'Refers example.org', tone: 'purple' },
          { title: 'Auth NS', sub: 'Next query target', tone: 'active' }
        ],
        activePath: [1, 3]
      },
      {
        label: 'Authoritative Answer Cached (TTL=300s)',
        line: 4,
        desc: 'Authoritative NS returns A 93.184.216.34 (TTL=300s). Resolver caches the RRset and replies to client; future queries hit cache in <2ms.',
        metric: 'Answer: 93.184.216.34 · TTL=300s',
        hazard: false,
        nodes: [
          { title: 'Client Stub', sub: 'Got 93.184.216.34', tone: 'ok' },
          { title: 'Resolver Cache', sub: 'Stored TTL=300s', tone: 'ok' },
          { title: 'TLD (.org)', sub: 'Not needed next time', tone: 'muted' },
          { title: 'Auth NS', sub: 'Authoritative A rec', tone: 'ok' }
        ],
        activePath: [3, 0]
      }
    ]
  },
  nat_pat: {
    id: 'nat_pat',
    label: 'NAT / PAT Port Translation',
    code: [
      'LAN Host 192.168.1.42:51004 -> 93.184.216.34:443',
      'NAT Table: {192.168.1.42:51004 <-> 203.0.113.9:40001}',
      'WAN Packet: Src=203.0.113.9:40001 -> Dst=93.184.216.34:443',
      'Return Packet Dst=203.0.113.9:40001 -> Rewritten to 192.168.1.42:51004'
    ],
    lesson: {
      title: 'Many Private Hosts Share One Public IPv4 via PAT',
      summary: 'Port Address Translation (PAT / NAPT) rewrites both the private source IP and ephemeral TCP/UDP port, recording the mapping in a stateful conntrack table to route return traffic back to the right LAN host.',
      takeaways: [
        'RFC 1918 private addresses (10/8, 172.16/12, 192.168/16) are not routable on the public internet.',
        'Assigning unique translated source ports lets thousands of LAN hosts multiplex onto one public IP.',
        'Because NAT rewrites L3 IP and L4 port, it must also recompute IPv4 and TCP/UDP checksums.'
      ]
    },
    check: {
      prompt: 'How does a PAT (Port Address Translation) gateway distinguish return packets destined for two different LAN hosts sharing one public IP?',
      options: [
        'By inspecting the HTTP User-Agent string',
        'By looking up the unique translated destination port number in its stateful NAT translation table',
        'By broadcasting every return packet to all LAN hosts',
        'By encoding the LAN MAC address into the IPv4 TTL field'
      ],
      correct: 1,
      explanation: 'PAT allocates a distinct external port per internal session and uses the stateful translation table to map each return port back to the exact internal IP:port.'
    },
    steps: [
      {
        label: 'Outbound Packet From RFC 1918 LAN',
        line: 1,
        desc: 'Internal workstation sends packet from private source 192.168.1.42:51004 to public HTTPS server 93.184.216.34:443.',
        metric: 'Private Src: 192.168.1.42:51004',
        hazard: false,
        nodes: [
          { title: 'LAN Host', sub: '192.168.1.42:51004', tone: 'active' },
          { title: 'NAT Gateway', sub: 'Allocating port...', tone: 'purple' },
          { title: 'Public WAN', sub: 'Waiting', tone: 'muted' },
          { title: 'HTTPS Server', sub: '93.184.216.34:443', tone: 'muted' }
        ],
        activePath: [0, 1]
      },
      {
        label: 'SNAT Rewrite & Conntrack Insert',
        line: 3,
        desc: 'NAT gateway records {192.168.1.42:51004 <-> 203.0.113.9:40001} and forwards packet with public source 203.0.113.9:40001.',
        metric: 'WAN Src: 203.0.113.9:40001',
        hazard: false,
        nodes: [
          { title: 'LAN Host', sub: '192.168.1.42:51004', tone: 'muted' },
          { title: 'NAT Conntrack', sub: ':51004 <-> :40001', tone: 'purple' },
          { title: 'WAN Packet', sub: '203.0.113.9:40001', tone: 'active' },
          { title: 'HTTPS Server', sub: 'Receives :40001', tone: 'ok' }
        ],
        activePath: [1, 3]
      },
      {
        label: 'Return Packet Demultiplexed to LAN Host',
        line: 4,
        desc: 'Server replies to 203.0.113.9:40001. Gateway matches port 40001 in conntrack, rewrites destination to 192.168.1.42:51004, and delivers.',
        metric: 'Return Match: :40001 -> LAN .42',
        hazard: false,
        nodes: [
          { title: 'LAN Host', sub: 'Delivered :51004', tone: 'ok' },
          { title: 'NAT Conntrack', sub: 'Reverse HIT :40001', tone: 'ok' },
          { title: 'WAN Reply', sub: 'Dst 203.0.113.9:40001', tone: 'ok' },
          { title: 'HTTPS Server', sub: 'Sent Reply', tone: 'muted' }
        ],
        activePath: [3, 0]
      }
    ]
  }
};

export function summarizeRoutingStep(scenarioId, stepIdx) {
  const sc = ROUTING_SCENARIOS[scenarioId] || ROUTING_SCENARIOS.cidr_lpm;
  const clamped = Math.max(0, Math.min(sc.steps.length - 1, Number(stepIdx) || 0));
  const step = sc.steps[clamped];
  return {
    scenario: sc,
    stepIdx: clamped,
    totalSteps: sc.steps.length,
    step,
    hasHazard: Boolean(step.hazard)
  };
}

// --------------------------------------------------------------------------
// 4. Advanced DSA Engines (DSU, Bellman-Ford, Floyd-Warshall, Edmonds-Karp, BIT)
// --------------------------------------------------------------------------
export function runDsuSteps(n, ops) {
  const parent = Array.from({ length: n }, (_, i) => i);
  const rank = Array(n).fill(0);
  let components = n;
  const steps = [
    {
      label: 'Initialize Forest',
      parent: parent.slice(),
      rank: rank.slice(),
      components,
      activeNodes: [],
      compressed: [],
      desc: `Initialized ${n} singleton sets: parent[i] = i, rank[i] = 0, components = ${n}.`
    }
  ];

  function findRoot(x) {
    const path = [];
    let cur = x;
    while (parent[cur] !== cur) {
      path.push(cur);
      cur = parent[cur];
    }
    return { root: cur, path };
  }

  for (const op of ops) {
    if (op.type === 'union') {
      const aInfo = findRoot(op.a);
      const bInfo = findRoot(op.b);
      const compressed = [];
      for (const node of [...aInfo.path, ...bInfo.path]) {
        const targetRoot = aInfo.path.includes(node) ? aInfo.root : bInfo.root;
        if (parent[node] !== targetRoot) {
          parent[node] = targetRoot;
          compressed.push(node);
        }
      }
      if (aInfo.root === bInfo.root) {
        steps.push({
          label: `unite(${op.a}, ${op.b}) -> Same Set`,
          parent: parent.slice(),
          rank: rank.slice(),
          components,
          activeNodes: [op.a, op.b, aInfo.root],
          compressed,
          desc: `Nodes ${op.a} and ${op.b} already share root ${aInfo.root} (adding edge would create a cycle).`
        });
      } else {
        let rA = aInfo.root;
        let rB = bInfo.root;
        if (rank[rA] < rank[rB]) [rA, rB] = [rB, rA];
        parent[rB] = rA;
        if (rank[rA] === rank[rB]) rank[rA] += 1;
        components -= 1;
        steps.push({
          label: `unite(${op.a}, ${op.b})`,
          parent: parent.slice(),
          rank: rank.slice(),
          components,
          activeNodes: [op.a, op.b, rA, rB],
          compressed,
          desc: `Attached root ${rB} beneath root ${rA} by rank. Remaining disjoint components: ${components}.`
        });
      }
    } else if (op.type === 'find') {
      const info = findRoot(op.x);
      const compressed = [];
      for (const node of info.path) {
        if (parent[node] !== info.root) {
          parent[node] = info.root;
          compressed.push(node);
        }
      }
      steps.push({
        label: `find(${op.x}) -> root ${info.root}`,
        parent: parent.slice(),
        rank: rank.slice(),
        components,
        activeNodes: [op.x, info.root],
        compressed,
        desc: compressed.length
          ? `find(${op.x}) returned root ${info.root} and path-compressed [${compressed.join(', ')}] directly to root ${info.root}!`
          : `find(${op.x}) returned root ${info.root} in 1 hop (already flat).`
      });
    }
  }

  return { n, finalParent: parent, finalRank: rank, components, steps };
}

export function runBellmanFordSteps(nodes, edges, src = 0) {
  const n = nodes.length;
  const INF = 1e9;
  const dist = Array(n).fill(INF);
  const pred = Array(n).fill(-1);
  dist[src] = 0;

  const steps = [
    {
      pass: 0,
      dist: dist.slice(),
      pred: pred.slice(),
      activeEdge: null,
      negativeCycle: false,
      desc: `Init: dist[${nodes[src]}] = 0, all other vertices = INF. Will run ${n - 1} relaxation passes + 1 cycle check.`
    }
  ];

  for (let pass = 1; pass <= n - 1; pass++) {
    let changed = false;
    for (let ei = 0; ei < edges.length; ei++) {
      const e = edges[ei];
      if (dist[e.u] < INF && dist[e.u] + e.w < dist[e.v]) {
        const oldVal = dist[e.v];
        dist[e.v] = dist[e.u] + e.w;
        pred[e.v] = e.u;
        changed = true;
        steps.push({
          pass,
          dist: dist.slice(),
          pred: pred.slice(),
          activeEdge: ei,
          negativeCycle: false,
          desc: `Pass ${pass}: Relax ${nodes[e.u]}->${nodes[e.v]} (w=${e.w}): dist[${nodes[e.v]}] ${oldVal >= INF ? 'INF' : oldVal} -> ${dist[e.v]}.`
        });
      }
    }
    if (!changed) break;
  }

  let hasNegativeCycle = false;
  let cycleEdge = null;
  for (let ei = 0; ei < edges.length; ei++) {
    const e = edges[ei];
    if (dist[e.u] < INF && dist[e.u] + e.w < dist[e.v]) {
      hasNegativeCycle = true;
      cycleEdge = ei;
      break;
    }
  }

  steps.push({
    pass: n,
    dist: dist.slice(),
    pred: pred.slice(),
    activeEdge: cycleEdge,
    negativeCycle: hasNegativeCycle,
    desc: hasNegativeCycle
      ? `Pass ${n} Cycle Check: Edge ${nodes[edges[cycleEdge].u]}->${nodes[edges[cycleEdge].v]} still relaxes! Negative-weight cycle detected.`
      : `Pass ${n} Cycle Check: Zero edges relaxed. Shortest paths converged cleanly with no negative cycles.`
  });

  return { nodes, edges, dist, pred, hasNegativeCycle, steps };
}

export function runFloydWarshallSteps(labels, initialMatrix) {
  const n = labels.length;
  const dist = initialMatrix.map((row) => row.slice());
  const steps = [
    {
      k: -1,
      updated: [],
      matrix: dist.map((r) => r.slice()),
      desc: 'Initial adjacency distance matrix (direct edges only; INF means no direct edge).'
    }
  ];

  for (let k = 0; k < n; k++) {
    const updated = [];
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (dist[i][k] < 1e8 && dist[k][j] < 1e8 && dist[i][k] + dist[k][j] < dist[i][j]) {
          dist[i][j] = dist[i][k] + dist[k][j];
          updated.push([i, j]);
        }
      }
    }
    steps.push({
      k,
      updated,
      matrix: dist.map((r) => r.slice()),
      desc: updated.length
        ? `Pivot k=${labels[k]}: Improved ${updated.length} pair(s) via ${labels[k]} (${updated.map(([a, b]) => `${labels[a]}->${labels[b]}=${dist[a][b]}`).join(', ')}).`
        : `Pivot k=${labels[k]}: No shorter paths found through ${labels[k]}.`
    });
  }

  return { labels, finalMatrix: dist, steps };
}

export function runEdmondsKarpSteps(nodes, edges, src, sink) {
  const n = nodes.length;
  const cap = Array.from({ length: n }, () => Array(n).fill(0));
  const flow = Array.from({ length: n }, () => Array(n).fill(0));
  for (const e of edges) {
    cap[e.u][e.v] += e.cap;
  }

  let maxFlow = 0;
  const snapshotEdgeFlows = () => edges.map((e) => ({ ...e, flow: flow[e.u][e.v] }));

  const steps = [
    {
      maxFlow: 0,
      path: [],
      bottleneck: 0,
      edgeFlows: snapshotEdgeFlows(),
      desc: `Init residual graph from ${nodes[src]} to ${nodes[sink]}. Max flow = 0.`
    }
  ];

  while (true) {
    const parent = Array(n).fill(-1);
    parent[src] = src;
    const q = [src];
    let head = 0;
    while (head < q.length && parent[sink] === -1) {
      const u = q[head++];
      for (let v = 0; v < n; v++) {
        if (parent[v] === -1 && cap[u][v] - flow[u][v] > 0) {
          parent[v] = u;
          q.push(v);
        }
      }
    }
    if (parent[sink] === -1) break;

    let bottleneck = Infinity;
    const path = [];
    for (let v = sink; v !== src; v = parent[v]) {
      const u = parent[v];
      bottleneck = Math.min(bottleneck, cap[u][v] - flow[u][v]);
      path.push(v);
    }
    path.push(src);
    path.reverse();

    for (let i = 0; i < path.length - 1; i++) {
      const u = path[i];
      const v = path[i + 1];
      flow[u][v] += bottleneck;
      flow[v][u] -= bottleneck;
    }
    maxFlow += bottleneck;

    steps.push({
      maxFlow,
      path,
      bottleneck,
      edgeFlows: snapshotEdgeFlows(),
      desc: `BFS augmenting path ${path.map((i) => nodes[i]).join(' -> ')} with bottleneck +${bottleneck}. Total flow = ${maxFlow}.`
    });
  }

  steps.push({
    maxFlow,
    path: [],
    bottleneck: 0,
    edgeFlows: snapshotEdgeFlows(),
    desc: `No augmenting path left in residual graph. Optimal Max-Flow = ${maxFlow} (equals Min-Cut capacity).`
  });

  return { nodes, maxFlow, steps };
}

// --------------------------------------------------------------------------
// 5. Fenwick Tree (Binary Indexed Tree) Engine (1-indexed)
// --------------------------------------------------------------------------
export function createFenwickState(initialArr) {
  const arr = initialArr.slice();
  const n = arr.length;
  const bit = Array(n + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    let idx = i;
    while (idx <= n) {
      bit[idx] += arr[i - 1];
      idx += idx & -idx;
    }
  }
  return { n, arr, bit };
}

export function fenwickAddSteps(state, index1, delta) {
  const n = state.n;
  const idx0 = Math.max(1, Math.min(n, Number(index1) || 1));
  const arr = state.arr.slice();
  const bit = state.bit.slice();
  arr[idx0 - 1] += delta;

  const visited = [];
  let i = idx0;
  while (i <= n) {
    const lsb = i & -i;
    bit[i] += delta;
    visited.push({
      index: i,
      binary: i.toString(2).padStart(4, '0'),
      lsb,
      newVal: bit[i]
    });
    i += lsb;
  }
  return {
    nextState: { n, arr, bit },
    index: idx0,
    delta,
    visited
  };
}

export function fenwickPrefixSumSteps(state, index1) {
  const n = state.n;
  let i = Math.max(1, Math.min(n, Number(index1) || 1));
  const visited = [];
  let sum = 0;
  while (i > 0) {
    const lsb = i & -i;
    sum += state.bit[i];
    visited.push({
      index: i,
      binary: i.toString(2).padStart(4, '0'),
      lsb,
      rangeStart: i - lsb + 1,
      rangeEnd: i,
      added: state.bit[i],
      runningSum: sum
    });
    i -= lsb;
  }
  return { index: Math.max(1, Math.min(n, Number(index1) || 1)), sum, visited };
}
