/* ==========================================================================
   Pure Simulation Logic & Tutorial Models for 3D Interactive Labs
   Zero DOM / Three.js dependencies for fast deterministic unit testing.
   ========================================================================== */

/* --------------------------------------------------------------------------
   1. 3D Memory Architecture & Call Stack Tower
   -------------------------------------------------------------------------- */
export const MEMORY_SCENARIOS = {
  recursion: {
    id: 'recursion',
    label: 'Recursive Call Stack',
    subtitle: 'Watch stack frames push downward in memory as factorial(4) recurses and unwinds.',
    code: [
      'int factorial(int n) {',
      '  if (n <= 1) return 1;',
      '  return n * factorial(n - 1);',
      '}',
      'int main() { int r = factorial(4); }'
    ],
    lesson: {
      title: 'How the Call Stack Grows and Unwinds',
      summary: 'Each function call pushes a new stack frame holding its return address, saved frame pointer, and local variables. On x86-64 the stack grows toward lower hex addresses. Returning pops the top frame in O(1) time by moving the stack pointer RSP.',
      takeaways: [
        'Stack allocation is a single pointer decrement (RSP -= frameSize), making it orders of magnitude faster than heap allocation.',
        'Deep unbounded recursion exhausts the fixed stack limit (typically 1-8 MB) and triggers a Stack Overflow.',
        'Tail-call optimization can reuse a single frame when the recursive call is the final operation.'
      ]
    },
    check: {
      prompt: 'When factorial(4) reaches its base case factorial(1), how many active factorial frames sit on the stack above main()?',
      options: [
        '1 frame (previous calls are overwritten)',
        '4 frames (n=4, n=3, n=2, n=1)',
        '5 frames including an automatic heap frame',
        '0 frames because integers stay only in registers'
      ],
      correct: 1,
      explanation: 'Each recursive call waits for the inner call to return so it can multiply by n, so 4 factorial frames (n=4, 3, 2, 1) are simultaneously active above main().'
    },
    steps: [
      {
        line: 5,
        label: 'Enter main()',
        desc: 'main() frame is allocated at 0x7fff1000. It prepares to call factorial(4).',
        stack: [
          { id: 'main', fn: 'main()', addr: '0x7fff1000', vars: 'r = ?', ret: 'OS_exit', bytes: 32, state: 'active' }
        ],
        heap: [],
        beams: []
      },
      {
        line: 1,
        label: 'Push factorial(4)',
        desc: 'factorial(4) frame pushes below main() at 0x7fff0fe0 with n = 4.',
        stack: [
          { id: 'main', fn: 'main()', addr: '0x7fff1000', vars: 'r = ?', ret: 'OS_exit', bytes: 32, state: 'waiting' },
          { id: 'f4', fn: 'factorial(4)', addr: '0x7fff0fe0', vars: 'n = 4', ret: '0x4011a4', bytes: 32, state: 'active' }
        ],
        heap: [],
        beams: []
      },
      {
        line: 3,
        label: 'Push factorial(3)',
        desc: 'n > 1, so factorial(4) suspends and pushes factorial(3) at 0x7fff0fc0.',
        stack: [
          { id: 'main', fn: 'main()', addr: '0x7fff1000', vars: 'r = ?', ret: 'OS_exit', bytes: 32, state: 'waiting' },
          { id: 'f4', fn: 'factorial(4)', addr: '0x7fff0fe0', vars: 'n = 4', ret: '0x4011a4', bytes: 32, state: 'waiting' },
          { id: 'f3', fn: 'factorial(3)', addr: '0x7fff0fc0', vars: 'n = 3', ret: '0x401162', bytes: 32, state: 'active' }
        ],
        heap: [],
        beams: []
      },
      {
        line: 3,
        label: 'Push factorial(2)',
        desc: 'Stack grows deeper to 0x7fff0fa0 with factorial(2).',
        stack: [
          { id: 'main', fn: 'main()', addr: '0x7fff1000', vars: 'r = ?', ret: 'OS_exit', bytes: 32, state: 'waiting' },
          { id: 'f4', fn: 'factorial(4)', addr: '0x7fff0fe0', vars: 'n = 4', ret: '0x4011a4', bytes: 32, state: 'waiting' },
          { id: 'f3', fn: 'factorial(3)', addr: '0x7fff0fc0', vars: 'n = 3', ret: '0x401162', bytes: 32, state: 'waiting' },
          { id: 'f2', fn: 'factorial(2)', addr: '0x7fff0fa0', vars: 'n = 2', ret: '0x401162', bytes: 32, state: 'active' }
        ],
        heap: [],
        beams: []
      },
      {
        line: 2,
        label: 'Base case factorial(1)',
        desc: 'Peak depth (160 bytes): n == 1 hits the base case and prepares to return 1.',
        stack: [
          { id: 'main', fn: 'main()', addr: '0x7fff1000', vars: 'r = ?', ret: 'OS_exit', bytes: 32, state: 'waiting' },
          { id: 'f4', fn: 'factorial(4)', addr: '0x7fff0fe0', vars: 'n = 4', ret: '0x4011a4', bytes: 32, state: 'waiting' },
          { id: 'f3', fn: 'factorial(3)', addr: '0x7fff0fc0', vars: 'n = 3', ret: '0x401162', bytes: 32, state: 'waiting' },
          { id: 'f2', fn: 'factorial(2)', addr: '0x7fff0fa0', vars: 'n = 2', ret: '0x401162', bytes: 32, state: 'waiting' },
          { id: 'f1', fn: 'factorial(1)', addr: '0x7fff0f80', vars: 'n = 1 -> ret 1', ret: '0x401162', bytes: 32, state: 'returning' }
        ],
        heap: [],
        beams: []
      },
      {
        line: 3,
        label: 'Unwind to factorial(3)',
        desc: 'factorial(1) and factorial(2) popped (2 * 1 = 2). factorial(3) computes 3 * 2 = 6.',
        stack: [
          { id: 'main', fn: 'main()', addr: '0x7fff1000', vars: 'r = ?', ret: 'OS_exit', bytes: 32, state: 'waiting' },
          { id: 'f4', fn: 'factorial(4)', addr: '0x7fff0fe0', vars: 'n = 4', ret: '0x4011a4', bytes: 32, state: 'waiting' },
          { id: 'f3', fn: 'factorial(3)', addr: '0x7fff0fc0', vars: '3 * 2 -> ret 6', ret: '0x401162', bytes: 32, state: 'returning' }
        ],
        heap: [],
        beams: []
      },
      {
        line: 5,
        label: 'Return 24 to main()',
        desc: 'All recursive frames unwound. main() stores r = 24 with zero stack bloat remaining.',
        stack: [
          { id: 'main', fn: 'main()', addr: '0x7fff1000', vars: 'r = 24', ret: 'OS_exit', bytes: 32, state: 'ok' }
        ],
        heap: [],
        beams: []
      }
    ]
  },

  heapfrag: {
    id: 'heapfrag',
    label: 'Heap Fragmentation',
    subtitle: 'Allocate blocks with malloc, free alternating blocks, and observe external fragmentation.',
    code: [
      'void* a = malloc(64);',
      'void* b = malloc(64);',
      'void* c = malloc(64);',
      'free(b); // hole between a and c',
      'void* big = malloc(96); // cannot fit hole!',
      'free(a); free(c); // coalesced free block'
    ],
    lesson: {
      title: 'Dynamic Heap Allocation and External Fragmentation',
      summary: 'The heap allocator hands out contiguous chunks backed by metadata headers. When non-adjacent blocks are freed, small uncoalesced holes accumulate. Even if total free bytes exceed a request, malloc must expand the heap or fail if no single contiguous hole is large enough.',
      takeaways: [
        'Each heap block carries allocator header metadata (size + in-use flag) for boundary-tag coalescing.',
        'Freeing adjacent blocks allows the allocator to merge (coalesce) them into a larger contiguous chunk.',
        'Custom arena or pool allocators eliminate fragmentation for uniform object sizes in C++.'
      ]
    },
    check: {
      prompt: 'After freeing only block b (64 B) between live blocks a and c, why can a 96 B allocation not reuse b?',
      options: [
        'Heap memory can never be reused after free()',
        'malloc() requires a single contiguous region of at least 96 bytes',
        'Stack frames occupy the middle of the heap',
        'free(b) only marks memory readable, not writable'
      ],
      correct: 1,
      explanation: 'C/C++ objects require contiguous virtual addresses. Because a and c pin both sides of the 64 B hole, a 96 B request must be placed in a new contiguous chunk.'
    },
    steps: [
      {
        line: 1,
        label: 'malloc(64) -> a',
        desc: 'Stack pointer a holds 0x200010 pointing to a 64-byte heap block.',
        stack: [
          { id: 'sp-a', fn: 'main: a', addr: '0x7fff1000', vars: 'a = 0x200010', ret: 'void*', bytes: 8, state: 'active' }
        ],
        heap: [
          { id: 'ha', label: 'Block A (64B)', addr: '0x200010', size: 64, state: 'allocated' }
        ],
        beams: [{ from: 'sp-a', to: 'ha', kind: 'main' }]
      },
      {
        line: 2,
        label: 'malloc(64) -> b',
        desc: 'Allocator places Block B immediately after A at 0x200060.',
        stack: [
          { id: 'sp-a', fn: 'main: a', addr: '0x7fff1000', vars: 'a = 0x200010', ret: 'void*', bytes: 8, state: 'waiting' },
          { id: 'sp-b', fn: 'main: b', addr: '0x7fff0ff8', vars: 'b = 0x200060', ret: 'void*', bytes: 8, state: 'active' }
        ],
        heap: [
          { id: 'ha', label: 'Block A (64B)', addr: '0x200010', size: 64, state: 'allocated' },
          { id: 'hb', label: 'Block B (64B)', addr: '0x200060', size: 64, state: 'allocated' }
        ],
        beams: [
          { from: 'sp-a', to: 'ha', kind: 'main' },
          { from: 'sp-b', to: 'hb', kind: 'main' }
        ]
      },
      {
        line: 3,
        label: 'malloc(64) -> c',
        desc: 'Block C is allocated at 0x2000b0. Three contiguous blocks are live.',
        stack: [
          { id: 'sp-a', fn: 'main: a', addr: '0x7fff1000', vars: 'a = 0x200010', ret: 'void*', bytes: 8, state: 'waiting' },
          { id: 'sp-b', fn: 'main: b', addr: '0x7fff0ff8', vars: 'b = 0x200060', ret: 'void*', bytes: 8, state: 'waiting' },
          { id: 'sp-c', fn: 'main: c', addr: '0x7fff0ff0', vars: 'c = 0x2000b0', ret: 'void*', bytes: 8, state: 'active' }
        ],
        heap: [
          { id: 'ha', label: 'Block A (64B)', addr: '0x200010', size: 64, state: 'allocated' },
          { id: 'hb', label: 'Block B (64B)', addr: '0x200060', size: 64, state: 'allocated' },
          { id: 'hc', label: 'Block C (64B)', addr: '0x2000b0', size: 64, state: 'allocated' }
        ],
        beams: [
          { from: 'sp-a', to: 'ha', kind: 'main' },
          { from: 'sp-b', to: 'hb', kind: 'main' },
          { from: 'sp-c', to: 'hc', kind: 'main' }
        ]
      },
      {
        line: 4,
        label: 'free(b) creates hole',
        desc: 'Block B is returned to the free list, leaving a 64B hole trapped between A and C. Pointer b is now dangling!',
        stack: [
          { id: 'sp-a', fn: 'main: a', addr: '0x7fff1000', vars: 'a = 0x200010', ret: 'void*', bytes: 8, state: 'waiting' },
          { id: 'sp-b', fn: 'main: b (dangling)', addr: '0x7fff0ff8', vars: 'b = 0x200060!', ret: 'DANGLING', bytes: 8, state: 'danger' },
          { id: 'sp-c', fn: 'main: c', addr: '0x7fff0ff0', vars: 'c = 0x2000b0', ret: 'void*', bytes: 8, state: 'waiting' }
        ],
        heap: [
          { id: 'ha', label: 'Block A (64B)', addr: '0x200010', size: 64, state: 'allocated' },
          { id: 'hb', label: 'FREE HOLE (64B)', addr: '0x200060', size: 64, state: 'freed' },
          { id: 'hc', label: 'Block C (64B)', addr: '0x2000b0', size: 64, state: 'allocated' }
        ],
        beams: [
          { from: 'sp-a', to: 'ha', kind: 'main' },
          { from: 'sp-b', to: 'hb', kind: 'danger' },
          { from: 'sp-c', to: 'hc', kind: 'main' }
        ]
      },
      {
        line: 5,
        label: 'malloc(96) skips hole',
        desc: 'External fragmentation: the 96B request cannot fit in the 64B hole, so the allocator appends Block BIG at 0x200100.',
        stack: [
          { id: 'sp-a', fn: 'main: a', addr: '0x7fff1000', vars: 'a = 0x200010', ret: 'void*', bytes: 8, state: 'waiting' },
          { id: 'sp-c', fn: 'main: c', addr: '0x7fff0ff0', vars: 'c = 0x2000b0', ret: 'void*', bytes: 8, state: 'waiting' },
          { id: 'sp-big', fn: 'main: big', addr: '0x7fff0fe8', vars: 'big = 0x200100', ret: 'void*', bytes: 8, state: 'active' }
        ],
        heap: [
          { id: 'ha', label: 'Block A (64B)', addr: '0x200010', size: 64, state: 'allocated' },
          { id: 'hb', label: 'FREE HOLE (64B)', addr: '0x200060', size: 64, state: 'freed' },
          { id: 'hc', label: 'Block C (64B)', addr: '0x2000b0', size: 64, state: 'allocated' },
          { id: 'hbig', label: 'Block BIG (96B)', addr: '0x200100', size: 96, state: 'allocated' }
        ],
        beams: [
          { from: 'sp-a', to: 'ha', kind: 'main' },
          { from: 'sp-c', to: 'hc', kind: 'main' },
          { from: 'sp-big', to: 'hbig', kind: 'ok' }
        ]
      },
      {
        line: 6,
        label: 'Coalesce A + B + C',
        desc: 'Freeing A and C merges all three neighboring regions into one 192B coalesced free span.',
        stack: [
          { id: 'sp-big', fn: 'main: big', addr: '0x7fff0fe8', vars: 'big = 0x200100', ret: 'void*', bytes: 8, state: 'ok' }
        ],
        heap: [
          { id: 'hcoal', label: 'COALESCED FREE (192B)', addr: '0x200010', size: 192, state: 'coalesced' },
          { id: 'hbig', label: 'Block BIG (96B)', addr: '0x200100', size: 96, state: 'allocated' }
        ],
        beams: [{ from: 'sp-big', to: 'hbig', kind: 'ok' }]
      }
    ]
  },

  raii: {
    id: 'raii',
    label: 'RAII & unique_ptr Move',
    subtitle: 'Transfer sole ownership with std::move and watch deterministic destructor cleanup.',
    code: [
      '{',
      '  auto p1 = std::make_unique<Mesh>(42);',
      '  auto p2 = std::move(p1); // p1 becomes nullptr',
      '  p2->render();',
      '} // ~unique_ptr() frees heap automatically'
    ],
    lesson: {
      title: 'RAII and Single-Owner Smart Pointers',
      summary: 'Resource Acquisition Is Initialization (RAII) ties heap lifetime to a stack object. std::unique_ptr forbids accidental copies; std::move transfers the raw pointer to the new owner and nulls the source so double-free is impossible.',
      takeaways: [
        'std::unique_ptr has zero size overhead over a raw pointer (typically 8 bytes on 64-bit).',
        'Moving transfers ownership in O(1) without copying the heap payload.',
        'When the owning stack frame exits (even via exception), ~unique_ptr() runs automatically.'
      ]
    },
    check: {
      prompt: 'Immediately after executing auto p2 = std::move(p1); what does p1 hold?',
      options: [
        'A duplicate copy of the Mesh on the heap',
        'The same address as p2 with a reference count of 2',
        'nullptr (ownership transferred cleanly to p2)',
        'A dangling pointer that causes undefined behavior on scope exit'
      ],
      correct: 2,
      explanation: 'std::unique_ptr enforces exclusive ownership: moving sets the source pointer p1 to nullptr so only p2 destroys the heap object.'
    },
    steps: [
      {
        line: 2,
        label: 'make_unique<Mesh>',
        desc: 'Stack handle p1 owns Mesh(42) on the heap at 0x300400.',
        stack: [
          { id: 'p1', fn: 'unique_ptr p1', addr: '0x7fff1000', vars: 'ptr = 0x300400', ret: 'OWNER', bytes: 8, state: 'active' }
        ],
        heap: [
          { id: 'mesh', label: 'Mesh { id: 42 }', addr: '0x300400', size: 64, state: 'allocated' }
        ],
        beams: [{ from: 'p1', to: 'mesh', kind: 'ok' }]
      },
      {
        line: 3,
        label: 'std::move(p1) -> p2',
        desc: 'Ownership transfers to p2; p1 is atomically set to nullptr. No heap bytes were copied.',
        stack: [
          { id: 'p1', fn: 'unique_ptr p1', addr: '0x7fff1000', vars: 'ptr = nullptr', ret: 'EMPTY', bytes: 8, state: 'waiting' },
          { id: 'p2', fn: 'unique_ptr p2', addr: '0x7fff0ff8', vars: 'ptr = 0x300400', ret: 'OWNER', bytes: 8, state: 'active' }
        ],
        heap: [
          { id: 'mesh', label: 'Mesh { id: 42 }', addr: '0x300400', size: 64, state: 'allocated' }
        ],
        beams: [{ from: 'p2', to: 'mesh', kind: 'ok' }]
      },
      {
        line: 4,
        label: 'p2->render()',
        desc: 'Dereferencing p2 safely accesses the live heap object while p1 stays safely null.',
        stack: [
          { id: 'p1', fn: 'unique_ptr p1', addr: '0x7fff1000', vars: 'ptr = nullptr', ret: 'EMPTY', bytes: 8, state: 'waiting' },
          { id: 'p2', fn: 'unique_ptr p2', addr: '0x7fff0ff8', vars: 'ptr = 0x300400', ret: 'ACTIVE', bytes: 8, state: 'ok' }
        ],
        heap: [
          { id: 'mesh', label: 'Mesh { id: 42 } [active]', addr: '0x300400', size: 64, state: 'allocated' }
        ],
        beams: [{ from: 'p2', to: 'mesh', kind: 'main' }]
      },
      {
        line: 5,
        label: 'Scope exit (~unique_ptr)',
        desc: 'Leaving scope pops p2 and invokes delete on 0x300400 automatically. Zero leaks, zero dangling pointers.',
        stack: [
          { id: 'scope', fn: 'main() outer', addr: '0x7fff1010', vars: 'clean exit', ret: '0 leaks', bytes: 16, state: 'ok' }
        ],
        heap: [
          { id: 'mesh', label: 'Reclaimed cleanly', addr: '0x300400', size: 64, state: 'coalesced' }
        ],
        beams: []
      }
    ]
  },

  overflow: {
    id: 'overflow',
    label: 'Stack Buffer Overflow',
    subtitle: 'See how an unbounded strcpy overwrites adjacent saved RBP and Return Address slots.',
    code: [
      'void parse(const char* input) {',
      '  char buf[8];',
      '  strcpy(buf, input); // UNBOUNDED WRITE!',
      '  // Saved RBP + Return RIP corrupted!',
      '} // ret jumps to attacker address!'
    ],
    lesson: {
      title: 'Anatomy of a Stack Buffer Overflow',
      summary: 'Local arrays live directly beneath the saved frame pointer (RBP) and return address (RIP) on the call stack. Writing past buf[7] with strcpy climbs upward into control metadata, letting an attacker hijack execution on function return unless stack canaries and bounds checks prevent it.',
      takeaways: [
        'Use std::string, std::array, or bounded strncpy/snprintf instead of raw strcpy/gets.',
        'Modern compilers insert a secret Stack Canary between buffers and saved RBP to abort before ret.',
        'ASLR and NX/DEP harden memory further by randomizing addresses and marking the stack non-executable.'
      ]
    },
    check: {
      prompt: 'Which compiler defense detects a linear stack buffer overflow right before a function executes ret?',
      options: [
        'Inline function expansion',
        'A Stack Canary value checked before returning',
        'Loop unrolling',
        'Heap coalescing'
      ],
      correct: 1,
      explanation: 'A Stack Canary is placed between local buffers and saved RBP/RIP; if an overflow overwrites the canary, the epilogue detects the mismatch and aborts.'
    },
    steps: [
      {
        line: 2,
        label: 'Stack layout in parse()',
        desc: 'buf[8] sits below Saved RBP and Return RIP (0x401290) in the stack frame.',
        stack: [
          { id: 'rip', fn: 'Return Address (RIP)', addr: '0x7fff1010', vars: '0x00401290', ret: 'caller', bytes: 8, state: 'ok' },
          { id: 'rbp', fn: 'Saved Frame Ptr (RBP)', addr: '0x7fff1008', vars: '0x7fff1040', ret: 'frame', bytes: 8, state: 'waiting' },
          { id: 'buf', fn: 'char buf[8]', addr: '0x7fff1000', vars: '[ 8 bytes free ]', ret: 'local', bytes: 8, state: 'active' }
        ],
        heap: [],
        beams: []
      },
      {
        line: 3,
        label: 'strcpy writes 20 bytes',
        desc: 'Input exceeds 8 bytes! First 8 bytes fill buf[0..7], then overflow spills upward into Saved RBP.',
        stack: [
          { id: 'rip', fn: 'Return Address (RIP)', addr: '0x7fff1010', vars: '0x00401290', ret: 'at risk', bytes: 8, state: 'waiting' },
          { id: 'rbp', fn: 'Saved RBP (SMASHED)', addr: '0x7fff1008', vars: '0x414141414141', ret: 'CORRUPT', bytes: 8, state: 'danger' },
          { id: 'buf', fn: 'char buf[8] (FULL)', addr: '0x7fff1000', vars: '"AAAAAAAA"', ret: 'overflow', bytes: 8, state: 'danger' }
        ],
        heap: [],
        beams: []
      },
      {
        line: 4,
        label: 'Return RIP hijacked!',
        desc: 'CRITICAL UB: The final bytes overwrite Return RIP with 0xdeadbeef. Function epilogue will jump to arbitrary memory!',
        ub: true,
        stack: [
          { id: 'rip', fn: 'Return RIP (HIJACKED!)', addr: '0x7fff1010', vars: '0x00deadbeef', ret: 'HIJACKED', bytes: 8, state: 'danger' },
          { id: 'rbp', fn: 'Saved RBP (SMASHED)', addr: '0x7fff1008', vars: '0x414141414141', ret: 'CORRUPT', bytes: 8, state: 'danger' },
          { id: 'buf', fn: 'char buf[8]', addr: '0x7fff1000', vars: '"AAAAAAAA"', ret: 'overflow', bytes: 8, state: 'danger' }
        ],
        heap: [],
        beams: []
      }
    ]
  },

  shared_ptr: {
    id: 'shared_ptr',
    label: 'shared_ptr Ref-Counting',
    subtitle: 'Observe how std::shared_ptr shares a heap Control Block and destroys the object only when strong_count hits 0.',
    code: [
      'auto a = std::make_shared<Texture>(9);',
      'auto b = a; // strong_count: 1 -> 2',
      'a.reset();  // strong_count: 2 -> 1 (still alive!)',
      'b.reset();  // strong_count: 1 -> 0 (~Texture + free)'
    ],
    lesson: {
      title: 'Shared Ownership and Atomic Control Blocks',
      summary: 'std::shared_ptr stores two pointers on the stack: one to the managed object and one to a heap-allocated Control Block containing an atomic strong reference count. Copying increments strong_count; destruction decrements it and frees the object only when the last owner exits.',
      takeaways: [
        'std::make_shared allocates the object and Control Block together in a single contiguous heap allocation for better cache locality.',
        'Reference count updates use atomic operations, making shared_ptr copies slightly heavier than unique_ptr moves.',
        'Use std::weak_ptr to break cyclic references between two shared_ptr objects and prevent memory leaks.'
      ]
    },
    check: {
      prompt: 'When two std::shared_ptr instances a and b point to the same Texture and a.reset() runs, what happens to the Texture on the heap?',
      options: [
        'It is destroyed immediately and b becomes a dangling pointer',
        'Its strong_count drops from 2 to 1 and the Texture stays alive until b also releases it',
        'A deep copy of the Texture is created for b',
        'Both a and b become nullptr simultaneously'
      ],
      correct: 1,
      explanation: 'a.reset() detaches a and decrements strong_count from 2 to 1. Because strong_count is still nonzero, the heap Texture remains valid for b.'
    },
    steps: [
      {
        line: 1,
        label: 'make_shared<Texture>(9)',
        desc: 'Stack handle a points to a single heap allocation holding Control Block (strong=1) + Texture(9).',
        stack: [
          { id: 'sa', fn: 'shared_ptr a', addr: '0x7fff1000', vars: 'ptr=0x400200', ret: 'OWNER', bytes: 16, state: 'active' }
        ],
        heap: [
          { id: 'ctrl', label: 'Control Block: strong=1', addr: '0x4001e0', size: 32, state: 'ok' },
          { id: 'tex', label: 'Texture { id: 9 }', addr: '0x400200', size: 96, state: 'allocated' }
        ],
        beams: [{ from: 'sa', to: 'tex', kind: 'ok' }]
      },
      {
        line: 2,
        label: 'Copy b = a (strong=2)',
        desc: 'Copying a increments the atomic strong_count from 1 to 2. Both stack handles share the exact same heap Texture.',
        stack: [
          { id: 'sa', fn: 'shared_ptr a', addr: '0x7fff1000', vars: 'ptr=0x400200', ret: 'OWNER 1', bytes: 16, state: 'waiting' },
          { id: 'sb', fn: 'shared_ptr b', addr: '0x7fff0ff0', vars: 'ptr=0x400200', ret: 'OWNER 2', bytes: 16, state: 'active' }
        ],
        heap: [
          { id: 'ctrl', label: 'Control Block: strong=2', addr: '0x4001e0', size: 32, state: 'active' },
          { id: 'tex', label: 'Texture { id: 9 }', addr: '0x400200', size: 96, state: 'allocated' }
        ],
        beams: [
          { from: 'sa', to: 'tex', kind: 'main' },
          { from: 'sb', to: 'tex', kind: 'ok' }
        ]
      },
      {
        line: 3,
        label: 'a.reset() (strong=1)',
        desc: 'Handle a becomes nullptr and strong_count drops to 1. Texture stays safely alive for b!',
        stack: [
          { id: 'sa', fn: 'shared_ptr a', addr: '0x7fff1000', vars: 'ptr=nullptr', ret: 'EMPTY', bytes: 16, state: 'waiting' },
          { id: 'sb', fn: 'shared_ptr b', addr: '0x7fff0ff0', vars: 'ptr=0x400200', ret: 'SOLE OWNER', bytes: 16, state: 'ok' }
        ],
        heap: [
          { id: 'ctrl', label: 'Control Block: strong=1', addr: '0x4001e0', size: 32, state: 'returning' },
          { id: 'tex', label: 'Texture { id: 9 }', addr: '0x400200', size: 96, state: 'allocated' }
        ],
        beams: [{ from: 'sb', to: 'tex', kind: 'ok' }]
      },
      {
        line: 4,
        label: 'b.reset() (strong=0 -> free)',
        desc: 'Last owner releases! strong_count hits 0, ~Texture() executes, and the heap block is reclaimed with zero leaks.',
        stack: [
          { id: 'sa', fn: 'main() scope', addr: '0x7fff1010', vars: 'a=null, b=null', ret: '0 leaks', bytes: 16, state: 'ok' }
        ],
        heap: [
          { id: 'ctrl', label: 'Reclaimed (strong=0)', addr: '0x4001e0', size: 128, state: 'coalesced' }
        ],
        beams: []
      }
    ]
  }
};

export function summarizeMemoryStep(scenarioId, stepIndex) {
  const sc = MEMORY_SCENARIOS[scenarioId] || MEMORY_SCENARIOS.recursion;
  const idx = Math.max(0, Math.min(stepIndex, sc.steps.length - 1));
  const step = sc.steps[idx];
  const stackBytes = step.stack.reduce((sum, s) => sum + (s.bytes || 0), 0);
  const heapLiveBytes = step.heap
    .filter((h) => h.state === 'allocated')
    .reduce((sum, h) => sum + (h.size || 0), 0);
  const heapFreeHoles = step.heap.filter((h) => h.state === 'freed').length;
  const hasHazard = Boolean(step.ub) || step.stack.some((s) => s.state === 'danger') || step.beams.some((b) => b.kind === 'danger');
  return {
    scenarioId: sc.id,
    stepIndex: idx,
    totalSteps: sc.steps.length,
    stackFrames: step.stack.length,
    stackBytes,
    heapBlocks: step.heap.length,
    heapLiveBytes,
    heapFreeHoles,
    hasHazard
  };
}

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

/* --------------------------------------------------------------------------
   3. 3D Data Structures & Algorithms Pure Engines
   -------------------------------------------------------------------------- */

// 3A. AVL / BST with height & rotation tracking
function avlHeight(node) {
  return node ? node.h : 0;
}

function updateHeight(node) {
  node.h = 1 + Math.max(avlHeight(node.left), avlHeight(node.right));
  return node;
}

function balanceFactor(node) {
  return node ? avlHeight(node.left) - avlHeight(node.right) : 0;
}

function rotateRight(y) {
  const x = y.left;
  const t2 = x.right;
  x.right = y;
  y.left = t2;
  updateHeight(y);
  updateHeight(x);
  return x;
}

function rotateLeft(x) {
  const y = x.right;
  const t2 = y.left;
  y.left = x;
  x.right = t2;
  updateHeight(x);
  updateHeight(y);
  return y;
}

export function insertAvl(root, val, log = []) {
  if (!root) {
    return { val, h: 1, left: null, right: null };
  }
  if (val < root.val) {
    root.left = insertAvl(root.left, val, log);
  } else if (val > root.val) {
    root.right = insertAvl(root.right, val, log);
  } else {
    return root;
  }
  updateHeight(root);
  const bf = balanceFactor(root);

  if (bf > 1 && val < root.left.val) {
    log.push(`Right Rotation (LL) at ${root.val}`);
    return rotateRight(root);
  }
  if (bf < -1 && val > root.right.val) {
    log.push(`Left Rotation (RR) at ${root.val}`);
    return rotateLeft(root);
  }
  if (bf > 1 && val > root.left.val) {
    log.push(`Left-Right Rotation (LR) at ${root.val}`);
    root.left = rotateLeft(root.left);
    return rotateRight(root);
  }
  if (bf < -1 && val < root.right.val) {
    log.push(`Right-Left Rotation (RL) at ${root.val}`);
    root.right = rotateRight(root.right);
    return rotateLeft(root);
  }
  return root;
}

export function layoutTreeNodes(root) {
  const nodes = [];
  const edges = [];
  function walk(node, depth, x, spread) {
    if (!node) return;
    nodes.push({
      val: node.val,
      depth,
      x,
      y: 3.6 - depth * 1.35,
      bf: balanceFactor(node),
      h: node.h
    });
    if (node.left) {
      const lx = x - spread;
      edges.push({ from: node.val, to: node.left.val, x1: x, y1: 3.6 - depth * 1.35, x2: lx, y2: 3.6 - (depth + 1) * 1.35 });
      walk(node.left, depth + 1, lx, spread * 0.54);
    }
    if (node.right) {
      const rx = x + spread;
      edges.push({ from: node.val, to: node.right.val, x1: x, y1: 3.6 - depth * 1.35, x2: rx, y2: 3.6 - (depth + 1) * 1.35 });
      walk(node.right, depth + 1, rx, spread * 0.54);
    }
  }
  walk(root, 0, 0, 2.75);
  return { nodes, edges };
}

export function searchTreePath(root, target) {
  const path = [];
  let cur = root;
  let found = false;
  while (cur) {
    path.push(cur.val);
    if (cur.val === target) {
      found = true;
      break;
    }
    cur = target < cur.val ? cur.left : cur.right;
  }
  return { path, found };
}

// 3B. Min-Heap (std::priority_queue)
export function heapPush(arr, value) {
  const next = arr.slice();
  const swaps = [];
  next.push(value);
  let i = next.length - 1;
  while (i > 0) {
    const parent = (i - 1) >> 1;
    if (next[parent] <= next[i]) break;
    swaps.push([parent, i]);
    const tmp = next[parent];
    next[parent] = next[i];
    next[i] = tmp;
    i = parent;
  }
  return { heap: next, swaps };
}

export function heapPopMin(arr) {
  if (arr.length === 0) return { heap: [], removed: null, swaps: [] };
  const next = arr.slice();
  const removed = next[0];
  const last = next.pop();
  const swaps = [];
  if (next.length > 0) {
    next[0] = last;
    let i = 0;
    while (true) {
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      let smallest = i;
      if (l < next.length && next[l] < next[smallest]) smallest = l;
      if (r < next.length && next[r] < next[smallest]) smallest = r;
      if (smallest === i) break;
      swaps.push([i, smallest]);
      const tmp = next[i];
      next[i] = next[smallest];
      next[smallest] = tmp;
      i = smallest;
    }
  }
  return { heap: next, removed, swaps };
}

// 3C. Weighted Graph Dijkstra
export const GRAPH_DATA = {
  nodes: [
    { id: 'S', label: 'S (0)', x: -3.6, y: 1.8, z: 0.4 },
    { id: 'A', label: 'A', x: -1.4, y: 2.9, z: -1.2 },
    { id: 'B', label: 'B', x: -1.2, y: 0.8, z: 1.6 },
    { id: 'C', label: 'C', x: 1.2, y: 2.6, z: 1.0 },
    { id: 'D', label: 'D', x: 1.4, y: 0.9, z: -1.4 },
    { id: 'T', label: 'T (Goal)', x: 3.7, y: 1.9, z: 0.1 }
  ],
  edges: [
    { from: 'S', to: 'A', w: 4 },
    { from: 'S', to: 'B', w: 2 },
    { from: 'B', to: 'A', w: 1 },
    { from: 'A', to: 'C', w: 3 },
    { from: 'B', to: 'D', w: 5 },
    { from: 'A', to: 'D', w: 6 },
    { from: 'C', to: 'T', w: 2 },
    { from: 'D', to: 'T', w: 1 },
    { from: 'C', to: 'D', w: 2 }
  ]
};

export function runDijkstraSteps(startId = 'S', targetId = 'T') {
  const dist = {};
  const prev = {};
  const visited = new Set();
  for (const n of GRAPH_DATA.nodes) {
    dist[n.id] = n.id === startId ? 0 : Infinity;
    prev[n.id] = null;
  }

  const adj = {};
  for (const n of GRAPH_DATA.nodes) adj[n.id] = [];
  for (const e of GRAPH_DATA.edges) {
    adj[e.from].push({ to: e.to, w: e.w });
    adj[e.to].push({ to: e.from, w: e.w });
  }

  const steps = [{
    active: startId,
    visited: [],
    dist: { ...dist },
    path: [],
    desc: `Initialize dist[${startId}] = 0 and all other vertices to infinity.`
  }];

  while (visited.size < GRAPH_DATA.nodes.length) {
    let u = null;
    let best = Infinity;
    for (const n of GRAPH_DATA.nodes) {
      if (!visited.has(n.id) && dist[n.id] < best) {
        best = dist[n.id];
        u = n.id;
      }
    }
    if (!u) break;
    visited.add(u);
    const relaxed = [];
    for (const edge of adj[u]) {
      if (visited.has(edge.to)) continue;
      const alt = dist[u] + edge.w;
      if (alt < dist[edge.to]) {
        dist[edge.to] = alt;
        prev[edge.to] = u;
        relaxed.push(`${edge.to}=${alt}`);
      }
    }
    steps.push({
      active: u,
      visited: Array.from(visited),
      dist: { ...dist },
      path: [],
      desc: relaxed.length
        ? `Visit ${u} (dist ${dist[u]}). Relaxed neighbors: ${relaxed.join(', ')}.`
        : `Visit ${u} (dist ${dist[u]}). No shorter paths found.`
    });
  }

  const path = [];
  let cur = targetId;
  while (cur) {
    path.unshift(cur);
    cur = prev[cur];
  }
  steps.push({
    active: targetId,
    visited: Array.from(visited),
    dist: { ...dist },
    path,
    desc: `Shortest path ${path.join(' -> ')} with total weight ${dist[targetId]}.`
  });
  return { steps, shortestDistance: dist[targetId], path };
}

// 3D. Sorting steps generator (Quicksort & Bubble Sort)
export function generateSortSteps(initialArr, algo = 'quicksort') {
  const arr = initialArr.slice();
  const steps = [{ array: arr.slice(), compare: [], pivot: -1, sorted: [], comps: 0, swaps: 0, desc: `Initial unsorted array [${arr.join(', ')}].` }];
  let comps = 0;
  let swaps = 0;

  if (algo === 'merge') {
    const aux = arr.slice();
    function ms(lo, hi) {
      if (lo >= hi) return;
      const mid = (lo + hi) >> 1;
      ms(lo, mid);
      ms(mid + 1, hi);
      let i = lo;
      let j = mid + 1;
      let k = lo;
      while (i <= mid && j <= hi) {
        comps++;
        if (arr[i] <= arr[j]) {
          aux[k++] = arr[i++];
        } else {
          aux[k++] = arr[j++];
        }
      }
      while (i <= mid) aux[k++] = arr[i++];
      while (j <= hi) aux[k++] = arr[j++];
      for (let p = lo; p <= hi; p++) {
        arr[p] = aux[p];
        swaps++;
      }
      const range = [];
      for (let p = lo; p <= hi; p++) range.push(p);
      steps.push({
        array: arr.slice(),
        compare: range,
        pivot: mid,
        sorted: lo === 0 && hi === arr.length - 1 ? range : [],
        comps,
        swaps,
        desc: `Merged sorted halves [${lo}..${mid}] and [${mid + 1}..${hi}] -> [${arr.slice(lo, hi + 1).join(', ')}].`
      });
    }
    ms(0, arr.length - 1);
  } else if (algo === 'bubble') {
    const sorted = [];
    for (let i = 0; i < arr.length; i++) {
      let swapped = false;
      for (let j = 0; j < arr.length - i - 1; j++) {
        comps++;
        if (arr[j] > arr[j + 1]) {
          const t = arr[j];
          arr[j] = arr[j + 1];
          arr[j + 1] = t;
          swaps++;
          swapped = true;
          steps.push({
            array: arr.slice(),
            compare: [j, j + 1],
            pivot: -1,
            sorted: sorted.slice(),
            comps,
            swaps,
            desc: `Swapped ${arr[j + 1]} and ${arr[j]} at indices [${j}, ${j + 1}].`
          });
        }
      }
      sorted.push(arr.length - 1 - i);
      if (!swapped) break;
    }
  } else {
    const sortedSet = new Set();
    function qs(lo, hi) {
      if (lo >= hi) {
        if (lo === hi) sortedSet.add(lo);
        return;
      }
      const pivotVal = arr[hi];
      let i = lo;
      for (let j = lo; j < hi; j++) {
        comps++;
        if (arr[j] <= pivotVal) {
          if (i !== j) {
            const t = arr[i];
            arr[i] = arr[j];
            arr[j] = t;
            swaps++;
            steps.push({
              array: arr.slice(),
              compare: [i, j],
              pivot: hi,
              sorted: Array.from(sortedSet),
              comps,
              swaps,
              desc: `Partition pivot ${pivotVal}: swapped index ${i} and ${j}.`
            });
          }
          i++;
        }
      }
      if (i !== hi) {
        const t = arr[i];
        arr[i] = arr[hi];
        arr[hi] = t;
        swaps++;
      }
      sortedSet.add(i);
      steps.push({
        array: arr.slice(),
        compare: [i],
        pivot: i,
        sorted: Array.from(sortedSet),
        comps,
        swaps,
        desc: `Placed pivot ${arr[i]} into final sorted slot [${i}].`
      });
      qs(lo, i - 1);
      qs(i + 1, hi);
    }
    qs(0, arr.length - 1);
  }

  steps.push({
    array: arr.slice(),
    compare: [],
    pivot: -1,
    sorted: arr.map((_, idx) => idx),
    comps,
    swaps,
    desc: `Sorted complete in ${comps} comparisons and ${swaps} swaps: [${arr.join(', ')}].`
  });
  return steps;
}

/* --------------------------------------------------------------------------
   4. 3D SOC Network Topology & SIEM Packet Attack Simulator
   -------------------------------------------------------------------------- */
export const SOC_NODES = [
  { id: 'ext', label: 'External Host', ip: '198.51.100.44', role: 'Untrusted WAN', x: -4.4, z: 0.4, kind: 'external' },
  { id: 'fw', label: 'Perimeter Firewall', ip: '10.0.0.1', role: 'WAF / IPS Gateway', x: -1.8, z: 0.4, kind: 'firewall' },
  { id: 'dmz', label: 'DMZ Web Server', ip: '10.0.10.22', role: 'NGINX / SSH', x: 0.8, z: -1.6, kind: 'server' },
  { id: 'ad', label: 'Internal AD / File', ip: '10.0.20.10', role: 'SMB / Kerberos', x: 3.4, z: -0.6, kind: 'server' },
  { id: 'ws', label: 'Workstation 07', ip: '10.0.20.87', role: 'Endpoint EDR', x: 0.9, z: 2.1, kind: 'workstation' },
  { id: 'siem', label: 'SIEM Collector', ip: '10.0.99.5', role: 'Splunk / Sentinel', x: 3.4, z: 2.0, kind: 'siem' }
];

export const SOC_SCENARIOS = {
  ssh_brute: {
    id: 'ssh_brute',
    label: 'SSH Brute Force',
    mitre: 'T1110.001 Brute Force',
    path: ['ext', 'fw', 'dmz'],
    telemetryPath: ['dmz', 'siem'],
    queryLang: 'Splunk SPL',
    query: 'index=linux sourcetype=linux_secure "Failed password" | stats count by src_ip, user | where count >= 5 | sort -count',
    summary: 'External host 198.51.100.44 floods TCP/22 on the DMZ web server with rapid invalid SSH logins. Enabling the IPS rate-limit rule drops the attack at the Perimeter Firewall while alerting the SIEM.',
    check: {
      prompt: 'Which Linux log file records SSH authentication failures inspected by the Splunk query above?',
      options: [
        '/var/log/auth.log (or /var/log/secure)',
        '/etc/fstab',
        '/proc/cpuinfo',
        '/var/log/cron.pid'
      ],
      correct: 0,
      explanation: 'Debian/Ubuntu writes sshd auth events to /var/log/auth.log, while RHEL/CentOS writes them to /var/log/secure.'
    },
    buildEvent(defenseEnabled, seq) {
      if (defenseEnabled) {
        return {
          status: 'blocked',
          severity: 'MEDIUM',
          hopLimit: 1,
          log: `[IPS-BLOCK #${seq}] action=DROP src=198.51.100.44 dst=10.0.10.22 dport=22 rule=SSH_RATE_LIMIT_5_PER_60S`
        };
      }
      return {
        status: 'compromised',
        severity: 'HIGH',
        hopLimit: 2,
        log: `[sshd #${seq}] Failed password for invalid user admin from 198.51.100.44 port ${44100 + seq} ssh2 (attempt ${seq})`
      };
    }
  },

  lateral_smb: {
    id: 'lateral_smb',
    label: 'Lateral Movement (SMB)',
    mitre: 'T1021.002 SMB/Admin Shares',
    path: ['ws', 'ad'],
    telemetryPath: ['ad', 'siem'],
    queryLang: 'Sentinel KQL',
    query: 'SecurityEvent | where EventID in (4624, 4625) and LogonType == 3 | summarize Failures=countif(EventID==4625), Hosts=dcount(Computer) by IpAddress | where Failures > 4',
    summary: 'A compromised workstation attempts Type-3 network logons across SMB/445 toward the Internal AD controller. Enabling Endpoint EDR containment isolates lateral SMB traffic before credentials are abused.',
    check: {
      prompt: 'In Windows Security Event 4624/4625, what does LogonType 3 indicate?',
      options: [
        'Interactive local keyboard login',
        'Network logon (such as SMB share or remote service authentication)',
        'Screen unlock from sleep',
        'BIOS firmware boot'
      ],
      correct: 1,
      explanation: 'LogonType 3 represents a Network logon (e.g., accessing SMB/IPC$ shares), which is a primary indicator of lateral movement when paired with rapid 4625 failures.'
    },
    buildEvent(defenseEnabled, seq) {
      if (defenseEnabled) {
        return {
          status: 'blocked',
          severity: 'MEDIUM',
          hopLimit: 0,
          log: `[EDR-CONTAIN #${seq}] Host=WS-07 action=QUARANTINE_SMB dst=10.0.20.10:445 rule=LATERAL_PTH_GUARD`
        };
      }
      return {
        status: 'compromised',
        severity: 'CRITICAL',
        hopLimit: 1,
        log: `[WinEvent 4625 #${seq}] LogonType=3 Account=svc_backup SrcIP=10.0.20.87 Dst=10.0.20.10 Share=\\\\ADMIN$`
      };
    }
  },

  dns_exfil: {
    id: 'dns_exfil',
    label: 'DNS Tunneling Exfil',
    mitre: 'T1048.003 Exfiltration Over DNS',
    path: ['ws', 'fw', 'ext'],
    telemetryPath: ['fw', 'siem'],
    queryLang: 'Elastic KQL',
    query: 'event.category: "network" and dns.question.type: "TXT" and dns.question.name: *.*.*.* and network.bytes > 256',
    summary: 'Malware on Workstation 07 encodes stolen data inside high-entropy subdomains sent via UDP/53 to an external C2 resolver. Enabling DNS Sinkhole inspection blocks anomalous subdomain labels at the firewall.',
    check: {
      prompt: 'What is the strongest log indicator of DNS tunneling exfiltration?',
      options: [
        'Short standard A-record lookups for corporate domains',
        'High-entropy, unusually long subdomain labels with high query volume to a single base domain',
        'A single NTP clock sync packet once per hour',
        'HTTP 304 Not Modified responses'
      ],
      correct: 1,
      explanation: 'DNS tunneling packs hex or base32 encoded chunks into long, random-looking subdomain labels sent repeatedly to an attacker-controlled authoritative domain.'
    },
    buildEvent(defenseEnabled, seq) {
      if (defenseEnabled) {
        return {
          status: 'blocked',
          severity: 'HIGH',
          hopLimit: 1,
          log: `[DNS-SINKHOLE #${seq}] action=NXDOMAIN src=10.0.20.87 qname=7f9a2c8e1b04.exfil.bad.test entropy=4.42`
        };
      }
      return {
        status: 'compromised',
        severity: 'CRITICAL',
        hopLimit: 2,
        log: `[DNS-QUERY #${seq}] src=10.0.20.87 dst=198.51.100.44:53 type=TXT qname=9c4e71a8f02d${seq}.c2.bad.test bytes=412`
      };
    }
  },

  sqli_waf: {
    id: 'sqli_waf',
    label: 'SQL Injection & WAF',
    mitre: 'T1190 Exploit Public-Facing App',
    path: ['ext', 'fw', 'dmz'],
    telemetryPath: ['dmz', 'siem'],
    queryLang: 'Splunk SPL',
    query: 'index=web sourcetype=access_combined (uri_query="*UNION*SELECT*" OR uri_query="*OR*1=1*") | stats count, values(status) by clientip, uri_path',
    summary: 'An attacker sends UNION SELECT payloads against /api/search on the DMZ web server. Toggling the WAF rule intercepts SQLi signatures at the perimeter before queries hit the backend database.',
    check: {
      prompt: 'Aside from a perimeter WAF, what is the primary code-level fix that eliminates SQL injection in C++/backend services?',
      options: [
        'Hiding the form input with CSS',
        'Parameterized queries / prepared statements separating SQL code from user data',
        'Base64-encoding the database password',
        'Increasing TCP keepalive timeouts'
      ],
      correct: 1,
      explanation: 'Prepared statements bind user input strictly as typed parameters so the SQL parser never interprets input characters as SQL syntax.'
    },
    buildEvent(defenseEnabled, seq) {
      if (defenseEnabled) {
        return {
          status: 'blocked',
          severity: 'MEDIUM',
          hopLimit: 1,
          log: `[WAF-403 #${seq}] Blocked SQLi signature src=198.51.100.44 uri="/items?id=1%20UNION%20SELECT" rule=OWASP_942100`
        };
      }
      return {
        status: 'compromised',
        severity: 'CRITICAL',
        hopLimit: 2,
        log: `[NGINX-200 #${seq}] 198.51.100.44 GET /items?id=1%20OR%201=1-- 200 18420 bytes (DATA LEAK!)`
      };
    }
  }
};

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

/* --------------------------------------------------------------------------
   7. C++ OOP: Object Memory Layout, Vtables & Dynamic Dispatch (Lab K)
   -------------------------------------------------------------------------- */
export const OOP_SCENARIOS = {
  vtable: {
    id: 'vtable',
    label: 'Virtual Dispatch (vtable)',
    subtitle: 'Trace how a Base pointer resolves a virtual call at runtime through the object vptr and .rodata vtable.',
    code: [
      'struct Shape { virtual double area() const = 0; };',
      'struct Circle : Shape {',
      '  double r = 5.0;',
      '  double area() const override { return 3.14 * r * r; }',
      '};',
      'Shape* s = new Circle();',
      'double a = s->area(); // vptr -> vtable[0] -> 78.5'
    ],
    lesson: {
      title: 'How C++ Implements Runtime Polymorphism via vptr and vtable',
      summary: 'Any class declaring or inheriting a virtual function receives a hidden pointer (vptr, 8 bytes on x86-64) at offset 0 of every object instance. That vptr points to a static read-only Virtual Method Table (vtable) in .rodata containing function pointers for the object\'s dynamic type.',
      takeaways: [
        'Each polymorphic object stores one hidden vptr (8 bytes), while the vtable itself is shared once per class in .rodata.',
        'Calling s->area() performs two pointer dereferences: load vptr from *s, then jump to vtable[slot_area].',
        'Static (non-virtual) calls resolve directly at compile time with zero indirection and can be freely inlined.'
      ]
    },
    check: {
      prompt: 'When Shape* s points to a heap Circle object and s->area() executes, how does the CPU find Circle::area() at runtime?',
      options: [
        'It scans the C++ source file for the word Circle',
        'It reads the hidden vptr inside the Circle object, looks up the function slot in Circle::vtable, and jumps to Circle::area()',
        'It always calls Shape::area() because the pointer type is Shape*',
        'It allocates a brand new vtable on the stack for every call'
      ],
      correct: 1,
      explanation: 'Dynamic dispatch loads the object\'s vptr at offset 0, indexes Circle::vtable for area(), and invokes Circle::area() even through a Shape* base pointer.'
    },
    steps: [
      {
        line: 6,
        label: 'Allocate Circle on Heap',
        desc: 'new Circle() reserves 16 bytes on the heap: 8 bytes for hidden vptr (initialized to &Circle::vtable) plus 8 bytes for double radius = 5.0.',
        stack: [
          { id: 'ptr_s', title: 'Shape* s', sub: '0x7ff0 -> 0x4020', state: 'active', bytes: 8, segment: 'Stack' }
        ],
        objects: [
          { id: 'c_vptr', title: 'vptr (+0)', sub: '-> Circle::vtable', state: 'vptr', bytes: 8, addr: '0x4020', owner: 'Circle' },
          { id: 'c_rad', title: 'radius (+8)', sub: 'double = 5.0', state: 'derived', bytes: 8, addr: '0x4028', owner: 'Circle' }
        ],
        vtables: [
          { id: 'vt_circle', title: 'Circle::vtable', sub: '[0]: &Circle::area', state: 'vtable', addr: '0x0040a100' },
          { id: 'vt_shape', title: 'Shape::vtable', sub: '[0]: pure virtual', state: 'muted', addr: '0x0040a080' }
        ],
        beams: [
          { from: 'ptr_s', to: 'c_vptr', kind: 'main' },
          { from: 'c_vptr', to: 'vt_circle', kind: 'ok' }
        ],
        hazard: false,
        dispatchTarget: 'Pending call'
      },
      {
        line: 7,
        label: 'Dereference s -> Read vptr',
        desc: 'Evaluating s->area() follows stack pointer s to heap address 0x4020 and reads the hidden vptr stored at byte offset 0.',
        stack: [
          { id: 'ptr_s', title: 'Shape* s', sub: '0x7ff0 -> 0x4020', state: 'active', bytes: 8, segment: 'Stack' }
        ],
        objects: [
          { id: 'c_vptr', title: 'vptr (+0) [READ]', sub: '0x0040a100', state: 'active', bytes: 8, addr: '0x4020', owner: 'Circle' },
          { id: 'c_rad', title: 'radius (+8)', sub: 'double = 5.0', state: 'derived', bytes: 8, addr: '0x4028', owner: 'Circle' }
        ],
        vtables: [
          { id: 'vt_circle', title: 'Circle::vtable', sub: '[0]: &Circle::area', state: 'vtable', addr: '0x0040a100' },
          { id: 'vt_shape', title: 'Shape::vtable', sub: '[0]: pure virtual', state: 'muted', addr: '0x0040a080' }
        ],
        beams: [
          { from: 'ptr_s', to: 'c_vptr', kind: 'ok' },
          { from: 'c_vptr', to: 'vt_circle', kind: 'main' }
        ],
        hazard: false,
        dispatchTarget: 'Loading vptr'
      },
      {
        line: 4,
        label: 'Dispatch Circle::area() -> 78.5',
        desc: 'CPU jumps through Circle::vtable[0] to Circle::area() with this = 0x4020, reads radius = 5.0, and returns 78.5.',
        stack: [
          { id: 'ptr_s', title: 'Shape* s', sub: '0x7ff0 -> 0x4020', state: 'ok', bytes: 8, segment: 'Stack' },
          { id: 'ret_a', title: 'double a = 78.5', sub: '0x7fe8 (Result)', state: 'ok', bytes: 8, segment: 'Stack' }
        ],
        objects: [
          { id: 'c_vptr', title: 'vptr (+0)', sub: '-> Circle::vtable', state: 'vptr', bytes: 8, addr: '0x4020', owner: 'Circle' },
          { id: 'c_rad', title: 'radius (+8) [5.0]', sub: '3.14 * 5 * 5 = 78.5', state: 'ok', bytes: 8, addr: '0x4028', owner: 'Circle' }
        ],
        vtables: [
          { id: 'vt_circle', title: 'Circle::vtable [HIT]', sub: '[0]: &Circle::area', state: 'ok', addr: '0x0040a100' },
          { id: 'vt_shape', title: 'Shape::vtable', sub: '[0]: pure virtual', state: 'muted', addr: '0x0040a080' }
        ],
        beams: [
          { from: 'c_vptr', to: 'vt_circle', kind: 'ok' },
          { from: 'ptr_s', to: 'c_vptr', kind: 'ok' }
        ],
        hazard: false,
        dispatchTarget: 'Circle::area() -> 78.5'
      }
    ]
  },

  slicing: {
    id: 'slicing',
    label: 'Object Slicing (Value vs Ref)',
    subtitle: 'See why copying a Derived object into a Base by value truncates derived fields and resets its vptr.',
    code: [
      'struct Animal { int age = 4; virtual const char* speak(); };',
      'struct Dog : Animal { const char* breed = "Husky"; const char* speak() override; };',
      'Dog d;               // Complete Dog object (24 B)',
      'Animal sliced = d;   // SLICED! Only Animal copied; vptr -> Animal',
      'sliced.speak();      // Calls Animal::speak() (derived lost!)',
      'const Animal& ref = d; // SAFE! No copy; ref preserves Dog vptr',
      'ref.speak();         // Calls Dog::speak() polymorphically'
    ],
    lesson: {
      title: 'Object Slicing: Why Polymorphic Parameters Must Use References or Pointers',
      summary: 'When a derived object (Dog) is assigned or passed by value to a base variable (Animal sliced = d), the base copy constructor copies only the Animal subobject and rebinds sliced\'s vptr to Animal::vtable. Every derived member (breed) is silently discarded.',
      takeaways: [
        'Pass polymorphic base types as const Base& or Base* (never by value) to prevent slicing.',
        'Containers of polymorphic objects must store std::unique_ptr<Base>, not std::vector<Base>.',
        'Declaring Base copy constructor protected or deleted (= delete) makes accidental slicing a compile-time error.'
      ]
    },
    check: {
      prompt: 'What happens when you execute Animal a = dog; where Dog inherits from Animal and overrides virtual speak()?',
      options: [
        'a dynamically grows on the stack to store Dog\'s extra fields',
        'Object slicing occurs: only the Animal base part is copied, Dog fields are lost, and a.speak() invokes Animal::speak()',
        'a becomes a reference alias to dog',
        'The program automatically throws std::bad_alloc'
      ],
      correct: 1,
      explanation: 'Value copy into Animal invokes Animal\'s copy constructor, discarding Dog\'s derived members and setting a\'s vptr to Animal::vtable.'
    },
    steps: [
      {
        line: 3,
        label: 'Construct Complete Dog d',
        desc: 'Dog d lives on the stack with 3 fields: vptr (-> Dog::vtable), base Animal::age = 4, and derived Dog::breed = "Husky".',
        stack: [
          { id: 'dog_tag', title: 'Dog d (24 B)', sub: 'Complete Derived', state: 'ok', bytes: 24, segment: 'Stack' }
        ],
        objects: [
          { id: 'd_vptr', title: 'd.vptr (+0)', sub: '-> Dog::vtable', state: 'vptr', bytes: 8, addr: '0x7fa0', owner: 'Dog' },
          { id: 'd_age', title: 'Animal::age (+8)', sub: 'int = 4', state: 'base', bytes: 8, addr: '0x7fa8', owner: 'Animal base' },
          { id: 'd_breed', title: 'Dog::breed (+16)', sub: '"Husky"', state: 'derived', bytes: 8, addr: '0x7fb0', owner: 'Dog derived' }
        ],
        vtables: [
          { id: 'vt_dog', title: 'Dog::vtable', sub: '[0]: &Dog::speak', state: 'ok', addr: '0x0040b200' },
          { id: 'vt_animal', title: 'Animal::vtable', sub: '[0]: &Animal::speak', state: 'vtable', addr: '0x0040b180' }
        ],
        beams: [
          { from: 'd_vptr', to: 'vt_dog', kind: 'ok' }
        ],
        hazard: false,
        dispatchTarget: 'Dog::speak()'
      },
      {
        line: 4,
        label: 'Animal sliced = d (SLICED!)',
        desc: 'OBJECT SLICING! Animal sliced has room for only 16 bytes. Dog::breed is truncated and sliced.vptr is reset to Animal::vtable.',
        stack: [
          { id: 'sliced_tag', title: 'Animal sliced (16 B)', sub: 'vptr RESET to Animal!', state: 'danger', bytes: 16, segment: 'Stack' }
        ],
        objects: [
          { id: 's_vptr', title: 'sliced.vptr (+0)', sub: '-> Animal::vtable', state: 'danger', bytes: 8, addr: '0x7f80', owner: 'Animal' },
          { id: 's_age', title: 'Animal::age (+8)', sub: 'int = 4 (copied)', state: 'base', bytes: 8, addr: '0x7f88', owner: 'Animal' },
          { id: 's_lost', title: 'Dog::breed [LOST!]', sub: 'Truncated by value copy', state: 'danger', bytes: 0, addr: 'DROPPED', owner: 'Sliced off' }
        ],
        vtables: [
          { id: 'vt_dog', title: 'Dog::vtable', sub: 'Unreachable from sliced', state: 'muted', addr: '0x0040b200' },
          { id: 'vt_animal', title: 'Animal::vtable [BOUND]', sub: '[0]: &Animal::speak', state: 'danger', addr: '0x0040b180' }
        ],
        beams: [
          { from: 's_vptr', to: 'vt_animal', kind: 'danger' }
        ],
        hazard: true,
        dispatchTarget: 'Animal::speak() (Sliced!)'
      },
      {
        line: 7,
        label: 'const Animal& ref = d (Polymorphic)',
        desc: 'FIXED: Binding a reference creates an 8-byte alias to d without copying. d\'s Dog::vptr and Dog::breed stay intact -> ref.speak() runs Dog::speak()!',
        stack: [
          { id: 'ref_tag', title: 'const Animal& ref', sub: 'Alias -> 0x7fa0 (Dog d)', state: 'ok', bytes: 8, segment: 'Stack' }
        ],
        objects: [
          { id: 'd_vptr', title: 'd.vptr (+0)', sub: '-> Dog::vtable', state: 'vptr', bytes: 8, addr: '0x7fa0', owner: 'Dog' },
          { id: 'd_age', title: 'Animal::age (+8)', sub: 'int = 4', state: 'base', bytes: 8, addr: '0x7fa8', owner: 'Animal base' },
          { id: 'd_breed', title: 'Dog::breed (+16)', sub: '"Husky" (Intact!)', state: 'ok', bytes: 8, addr: '0x7fb0', owner: 'Dog derived' }
        ],
        vtables: [
          { id: 'vt_dog', title: 'Dog::vtable [HIT]', sub: '[0]: &Dog::speak', state: 'ok', addr: '0x0040b200' },
          { id: 'vt_animal', title: 'Animal::vtable', sub: '[0]: &Animal::speak', state: 'muted', addr: '0x0040b180' }
        ],
        beams: [
          { from: 'ref_tag', to: 'd_vptr', kind: 'ok' },
          { from: 'd_vptr', to: 'vt_dog', kind: 'ok' }
        ],
        hazard: false,
        dispatchTarget: 'Dog::speak() (Preserved!)'
      }
    ]
  },

  diamond: {
    id: 'diamond',
    label: 'Diamond Inheritance & virtual',
    subtitle: 'Compare duplicate base subobjects in non-virtual multiple inheritance against a single shared virtual base.',
    code: [
      'struct Device { int id = 7; };',
      '// Without virtual: Copier has TWO Device subobjects!',
      'struct Scanner : virtual public Device { int dpi = 600; };',
      'struct Printer : virtual public Device { int ppm = 30; };',
      'struct Copier : Scanner, Printer {};',
      'Copier c;',
      'int x = c.id; // Unambiguous: resolves single shared Device!'
    ],
    lesson: {
      title: 'Resolving the Diamond Problem with Virtual Inheritance',
      summary: 'In standard multiple inheritance, if Scanner and Printer both inherit from Device, Copier embeds two independent Device copies causing compile-time ambiguity on c.id. Marking both bases virtual merges them into one shared Device subobject located via hidden virtual-base offsets.',
      takeaways: [
        'Without virtual inheritance, Copier contains Scanner::Device::id AND Printer::Device::id (ambiguous access).',
        'With virtual public Device, the most-derived class (Copier) constructs the single shared Device subobject once.',
        'Virtual inheritance adds a small indirection cost via vbase offsets inside the vtable/vbptr.'
      ]
    },
    check: {
      prompt: 'In diamond inheritance (Copier inherits from Scanner and Printer, both inheriting from Device), what does virtual public Device guarantee?',
      options: [
        'Copier cannot have any member variables of its own',
        'Copier contains only ONE shared Device base subobject, eliminating ambiguity on c.id',
        'Scanner and Printer are deleted at compile time',
        'Device::id becomes a global variable shared by every Copier instance'
      ],
      correct: 1,
      explanation: 'Virtual inheritance ensures only one shared Device subobject exists per Copier instance, so c.id resolves unambiguously.'
    },
    steps: [
      {
        line: 2,
        label: 'Non-Virtual Diamond (Duplicate Base!)',
        desc: 'AMBIGUOUS LAYOUT: Without virtual, Copier embeds Device #1 inside Scanner and Device #2 inside Printer. Writing c.id fails to compile!',
        stack: [
          { id: 'c_err', title: 'c.id -> ERROR', sub: 'Ambiguous base lookup!', state: 'danger', bytes: 0, segment: 'Compiler' }
        ],
        objects: [
          { id: 'dev1', title: 'Scanner::Device', sub: 'id = 7 (Copy #1)', state: 'danger', bytes: 8, addr: '+0x00', owner: 'Scanner' },
          { id: 'scan', title: 'Scanner::dpi', sub: 'int = 600', state: 'base', bytes: 8, addr: '+0x08', owner: 'Scanner' },
          { id: 'dev2', title: 'Printer::Device', sub: 'id = 7 (Copy #2!)', state: 'danger', bytes: 8, addr: '+0x10', owner: 'Printer' },
          { id: 'prt', title: 'Printer::ppm', sub: 'int = 30', state: 'derived', bytes: 8, addr: '+0x18', owner: 'Printer' }
        ],
        vtables: [
          { id: 'vt_none', title: 'No Virtual Base', sub: '2 separate Device copies', state: 'danger', addr: 'AMBIGUOUS' }
        ],
        beams: [
          { from: 'c_err', to: 'dev1', kind: 'danger' },
          { from: 'c_err', to: 'dev2', kind: 'danger' }
        ],
        hazard: true,
        dispatchTarget: 'Compile Error: ambiguous c.id'
      },
      {
        line: 7,
        label: 'virtual public Device (Single Shared Base)',
        desc: 'CLEAN LAYOUT: Both Scanner and Printer carry vbase pointers redirecting to ONE shared Device { id: 7 } subobject at the end of Copier.',
        stack: [
          { id: 'c_ok', title: 'int x = c.id (7)', sub: 'Single unambiguous base', state: 'ok', bytes: 4, segment: 'Stack' }
        ],
        objects: [
          { id: 'scan_v', title: 'Scanner (vbase + dpi)', sub: 'vbptr -> +0x20 | 600', state: 'base', bytes: 16, addr: '+0x00', owner: 'Scanner' },
          { id: 'prt_v', title: 'Printer (vbase + ppm)', sub: 'vbptr -> +0x20 | 30', state: 'derived', bytes: 16, addr: '+0x10', owner: 'Printer' },
          { id: 'dev_shared', title: 'Shared Device { id: 7 }', sub: 'Single virtual base', state: 'ok', bytes: 8, addr: '+0x20', owner: 'Shared' }
        ],
        vtables: [
          { id: 'vt_vb', title: 'Copier VTT / vbase', sub: 'Scanner +32B, Printer +16B', state: 'vtable', addr: '0x0040c040' }
        ],
        beams: [
          { from: 'scan_v', to: 'dev_shared', kind: 'ok' },
          { from: 'prt_v', to: 'dev_shared', kind: 'ok' },
          { from: 'c_ok', to: 'dev_shared', kind: 'main' }
        ],
        hazard: false,
        dispatchTarget: 'Shared Device::id = 7'
      }
    ]
  },

  vdtor: {
    id: 'vdtor',
    label: 'Virtual Destructor & Leaks',
    subtitle: 'See how deleting a Derived object through a Base* leaks resources unless ~Base() is declared virtual.',
    code: [
      'struct Base { virtual ~Base() = default; };',
      'struct Buffer : Base {',
      '  int* data = new int[256]; // 1024 B heap resource',
      '  ~Buffer() override { delete[] data; }',
      '};',
      'Base* b = new Buffer();',
      'delete b; // Calls ~Buffer() first, then ~Base()!'
    ],
    lesson: {
      title: 'Why Polymorphic Base Classes Require a Virtual Destructor',
      summary: 'Deleting a Derived object through a Base* pointer is Undefined Behavior if ~Base() is non-virtual: the compiler emits a static call to ~Base() only, skipping ~Derived() and leaking every heap buffer, file descriptor, or lock owned by Derived.',
      takeaways: [
        'Rule of thumb: any base class with at least one virtual method should have a public virtual destructor (or protected non-virtual).',
        'With virtual ~Base(), delete b dispatches via vtable to ~Derived() first, then automatically chains to ~Base().',
        'In modern C++, pairing virtual destructors with std::unique_ptr<Base> guarantees exception-safe polymorphic cleanup.'
      ]
    },
    check: {
      prompt: 'What happens if Base does NOT declare ~Base() as virtual and you run delete b; on Base* b = new Buffer();?',
      options: [
        'The compiler automatically runs ~Buffer() anyway',
        'Undefined Behavior: ~Buffer() is skipped and Buffer\'s 1024-byte heap array leaks',
        'b is converted to a std::shared_ptr',
        'Only the stack pointer is freed while Base stays alive forever'
      ],
      correct: 1,
      explanation: 'Without a virtual destructor, delete b performs static dispatch to ~Base(), never invoking ~Buffer() and leaking Buffer::data.'
    },
    steps: [
      {
        line: 6,
        label: 'Base* b = new Buffer()',
        desc: 'Heap Buffer object owns a separate 1024-byte int[256] array at 0x5000. Stack pointer b has static type Base*.',
        stack: [
          { id: 'b_ptr', title: 'Base* b', sub: '0x7ff0 -> 0x4100', state: 'active', bytes: 8, segment: 'Stack' }
        ],
        objects: [
          { id: 'buf_base', title: 'Buffer::Base + vptr', sub: '0x4100', state: 'vptr', bytes: 8, addr: '0x4100', owner: 'Base' },
          { id: 'buf_ptr', title: 'Buffer::data ptr', sub: '-> 0x5000 (1024 B)', state: 'derived', bytes: 8, addr: '0x4108', owner: 'Buffer' },
          { id: 'raw_arr', title: 'Heap int[256]', sub: '1024 B allocated', state: 'active', bytes: 1024, addr: '0x5000', owner: 'Owned by Buffer' }
        ],
        vtables: [
          { id: 'vt_buf', title: 'Buffer::vtable', sub: '[dtor]: &~Buffer()', state: 'vtable', addr: '0x0040d100' }
        ],
        beams: [
          { from: 'b_ptr', to: 'buf_base', kind: 'main' },
          { from: 'buf_ptr', to: 'raw_arr', kind: 'ok' }
        ],
        hazard: false,
        dispatchTarget: '1024 B live heap'
      },
      {
        line: 7,
        label: 'Non-Virtual ~Base() -> LEAK!',
        desc: 'BUG (if ~Base() is NOT virtual): delete b statically calls ~Base() only. ~Buffer() never runs, stranding the 1024 B array as an unreachable leak!',
        stack: [
          { id: 'b_ptr', title: 'Base* b (deleted)', sub: '~Buffer() SKIPPED!', state: 'danger', bytes: 8, segment: 'Stack' }
        ],
        objects: [
          { id: 'raw_arr', title: 'ORPHANED int[256]', sub: '1024 B MEMORY LEAK!', state: 'danger', bytes: 1024, addr: '0x5000', owner: 'Leaked!' }
        ],
        vtables: [
          { id: 'vt_buf', title: 'No Virtual Dtor', sub: 'Static ~Base() called', state: 'danger', addr: 'UB / LEAK' }
        ],
        beams: [],
        hazard: true,
        dispatchTarget: 'LEAK: 1024 B orphaned'
      },
      {
        line: 4,
        label: 'virtual ~Base() -> Clean Free!',
        desc: 'SAFE: With virtual ~Base(), delete b looks up Buffer::vtable[~dtor], runs ~Buffer() (delete[] data), then ~Base(). Zero bytes leaked!',
        stack: [
          { id: 'b_ptr', title: 'Base* b = nullptr', sub: 'All resources freed', state: 'ok', bytes: 8, segment: 'Stack' }
        ],
        objects: [
          { id: 'reclaimed', title: 'Heap Reclaimed', sub: '~Buffer() -> ~Base() -> 0 B', state: 'ok', bytes: 0, addr: '0x4100/0x5000', owner: 'Freed' }
        ],
        vtables: [
          { id: 'vt_buf', title: 'Buffer::vtable [HIT]', sub: 'Dispatched ~Buffer()', state: 'ok', addr: '0x0040d100' }
        ],
        beams: [
          { from: 'b_ptr', to: 'vt_buf', kind: 'ok' }
        ],
        hazard: false,
        dispatchTarget: '~Buffer() -> ~Base() (0 leaks)'
      }
    ]
  }
};

export function summarizeOopStep(scenarioId, stepIndex) {
  const sc = OOP_SCENARIOS[scenarioId] || OOP_SCENARIOS.vtable;
  const idx = Math.max(0, Math.min(stepIndex, sc.steps.length - 1));
  const step = sc.steps[idx];
  const objectBytes = step.objects.reduce((sum, o) => sum + (o.bytes || 0), 0);
  return {
    scenarioId: sc.id,
    stepIndex: idx,
    totalSteps: sc.steps.length,
    objectFields: step.objects.length,
    objectBytes,
    hasHazard: Boolean(step.hazard),
    dispatchTarget: step.dispatchTarget
  };
}

/* --------------------------------------------------------------------------
   8. C++ STL Containers: Memory Internals & Reallocation Engine (Lab L)
   -------------------------------------------------------------------------- */
export const STL_CONTAINER_META = {
  vector: {
    id: 'vector',
    label: 'std::vector<int>',
    layout: 'Single contiguous heap array',
    access: 'O(1) random access',
    insertEnd: 'Amortized O(1) push_back',
    invalidation: 'Reallocation invalidates ALL pointers, references & iterators',
    lesson: {
      title: 'Geometric Capacity Doubling and Contiguous Cache Locality',
      summary: 'std::vector stores all elements back-to-back in a single heap array with a capacity >= size. Pushing past capacity allocates a fresh 2x buffer, moves/copies every existing element, frees the old buffer, and invalidates every previously held pointer or iterator.',
      takeaways: [
        'Call vec.reserve(N) up front when the element count is known to eliminate intermediate reallocations and copies.',
        'Geometric growth (2x) makes N push_back calls do O(N) total copies, achieving amortized O(1) per push.',
        'Contiguous memory makes std::vector the default fastest container in C++ due to CPU L1 cache prefetching.'
      ]
    },
    check: {
      prompt: 'When std::vector<int> has size == capacity == 4 and you call push_back(99), what happens to existing iterators into the vector?',
      options: [
        'They automatically update to point to the new memory address',
        'All existing iterators, pointers, and references are invalidated because the buffer reallocates to a new address',
        'Only begin() is invalidated while end() remains valid',
        'push_back throws an exception instead of growing'
      ],
      correct: 1,
      explanation: 'Growing past capacity allocates a new contiguous block, copies/moves elements there, and frees the old block, invalidating every prior iterator and pointer.'
    }
  },
  deque: {
    id: 'deque',
    label: 'std::deque<int>',
    layout: 'Map array of fixed-size 4-element chunks',
    access: 'O(1) random access (2 dereferences)',
    insertEnd: 'O(1) push_front AND push_back',
    invalidation: 'push_front / push_back never move existing elements (references stay valid!)',
    lesson: {
      title: 'Segmented Chunks: Fast Front/Back Growth Without Full Reallocation',
      summary: 'Unlike std::vector, std::deque allocates fixed-size contiguous blocks (chunks) tracked by a central pointer map. Appending or prepending allocates a new chunk without copying existing elements, keeping element references valid across push_front and push_back.',
      takeaways: [
        'std::deque is the default backing container for std::queue and std::stack in the C++ standard library.',
        'Indexing d[i] computes chunk = map[i / chunkSize] and offset = i % chunkSize in O(1) time.',
        'References to elements remain valid on push_front/push_back, though iterators may invalidate if the map array grows.'
      ]
    },
    check: {
      prompt: 'Why is push_front() O(1) in std::deque<int> whereas inserting at index 0 is O(N) in std::vector<int>?',
      options: [
        'std::deque stores elements in a binary search tree',
        'std::deque allocates a new front chunk linked from its pointer map without shifting any existing elements',
        'std::deque forbids more than 4 elements',
        'std::vector cannot store elements at index 0'
      ],
      correct: 1,
      explanation: 'std::deque prepends a new fixed-size chunk via its central map array without moving existing elements, whereas std::vector must shift all N elements right.'
    }
  },
  unordered_map: {
    id: 'unordered_map',
    label: 'std::unordered_map',
    layout: 'Hash bucket array + separate-chaining linked lists',
    access: 'Average O(1) lookup, Worst O(N) collisions',
    insertEnd: 'Average O(1) insert; Rehash doubles buckets when load > 1.0',
    invalidation: 'Rehash invalidates iterators, but node pointers/references remain valid',
    lesson: {
      title: 'Hash Buckets, Collisions, Load Factor and Automatic Rehashing',
      summary: 'std::unordered_map hashes each key to select a bucket index (hash(key) % bucket_count) and chains colliding entries in a linked list. When load_factor = size / bucket_count exceeds max_load_factor (1.0), the map doubles its bucket array and re-distributes every node.',
      takeaways: [
        'Node-based chaining keeps pointers/references to elements stable even during a full rehash, unlike open-addressing hash maps.',
        'Calling map.reserve(N) pre-allocates buckets so bulk inserts skip expensive O(N) rehash passes.',
        'Poor hash functions cause long collision chains, degrading lookup from O(1) toward O(N).'
      ]
    },
    check: {
      prompt: 'What triggers an automatic rehash inside std::unordered_map during insertion?',
      options: [
        'Whenever any key is looked up with find()',
        'When size / bucket_count would exceed max_load_factor (default 1.0)',
        'Every time a key is erased',
        'Only when the keys are not in alphabetical order'
      ],
      correct: 1,
      explanation: 'When inserting a new element pushes load_factor above max_load_factor, std::unordered_map grows its bucket array and reassigns nodes to keep average lookup O(1).'
    }
  },
  list: {
    id: 'list',
    label: 'std::list<int>',
    layout: 'Non-contiguous doubly-linked heap nodes (prev / val / next)',
    access: 'O(N) traversal (no operator[])',
    insertEnd: 'O(1) insert/erase anywhere given an iterator',
    invalidation: 'Insert/erase NEVER invalidates iterators to other nodes',
    lesson: {
      title: 'Doubly-Linked Pointer Splicing vs Cache Locality',
      summary: 'std::list allocates each element in its own heap node containing prev and next pointers (16 bytes overhead per node on 64-bit). Splicing a node into the middle rewires 4 pointers in O(1) with zero iterator invalidation, at the cost of scattered heap addresses and cache misses.',
      takeaways: [
        'Erasing or inserting a node never invalidates pointers or iterators to any other element in the std::list.',
        'Despite O(1) middle splice, std::vector often outperforms std::list for small-to-medium N because contiguous scans avoid pointer-chasing cache misses.',
        'std::list::splice() can transfer nodes between two lists in O(1) without copying or allocating anything.'
      ]
    },
    check: {
      prompt: 'When you insert a new node in the middle of a std::list<int>, what happens to iterators pointing to other nodes?',
      options: [
        'All iterators are invalidated like a std::vector reallocation',
        'Every existing iterator and reference remains completely valid because no other nodes move in memory',
        'Only the head iterator stays valid',
        'All nodes are copied to a contiguous array'
      ],
      correct: 1,
      explanation: 'Each std::list node lives at its own stable heap address; inserting a new node only rewires adjacent prev/next pointers.'
    }
  }
};

export function createVectorState() {
  return {
    items: [10, 20],
    capacity: 2,
    dataAddr: 0x401000,
    reallocCount: 0,
    totalCopies: 0,
    iteratorsInvalidated: false,
    lastOp: 'init',
    lastEvent: 'Initialized std::vector<int> with size 2, capacity 2 at 0x401000.'
  };
}

export function vectorPushBack(state, value) {
  const nextItems = state.items.slice();
  let capacity = state.capacity;
  let dataAddr = state.dataAddr;
  let reallocCount = state.reallocCount;
  let totalCopies = state.totalCopies;
  let iteratorsInvalidated = false;
  let lastEvent = '';

  if (nextItems.length >= capacity) {
    const oldCap = capacity;
    const oldAddr = `0x${dataAddr.toString(16)}`;
    const copied = nextItems.length;
    capacity = Math.max(2, capacity * 2);
    dataAddr += 0x100;
    reallocCount += 1;
    totalCopies += copied;
    iteratorsInvalidated = true;
    nextItems.push(value);
    lastEvent = `REALLOCATION! Capacity doubled ${oldCap} -> ${capacity} (${oldAddr} -> 0x${dataAddr.toString(16)}), moved ${copied} elements, pushed ${value}. All prior iterators INVALIDATED!`;
  } else {
    nextItems.push(value);
    lastEvent = `push_back(${value}) in O(1) directly into free slot [${nextItems.length - 1}] (no reallocation).`;
  }

  return {
    items: nextItems,
    capacity,
    dataAddr,
    reallocCount,
    totalCopies,
    iteratorsInvalidated,
    lastOp: 'push_back',
    lastEvent
  };
}

export function vectorPopBack(state) {
  if (state.items.length === 0) {
    return { ...state, iteratorsInvalidated: false, lastOp: 'pop_back', lastEvent: 'Vector is already empty.' };
  }
  const nextItems = state.items.slice(0, -1);
  const removed = state.items[state.items.length - 1];
  return {
    ...state,
    items: nextItems,
    iteratorsInvalidated: false,
    lastOp: 'pop_back',
    lastEvent: `pop_back() destroyed ${removed}. Size is now ${nextItems.length}; capacity stays ${state.capacity} (never shrinks automatically).`
  };
}

export function vectorReserve(state, newCap) {
  if (newCap <= state.capacity) {
    return {
      ...state,
      iteratorsInvalidated: false,
      lastOp: 'reserve',
      lastEvent: `reserve(${newCap}) is a no-op because capacity is already ${state.capacity}.`
    };
  }
  const oldAddr = `0x${state.dataAddr.toString(16)}`;
  const nextAddr = state.dataAddr + 0x100;
  const copied = state.items.length;
  return {
    items: state.items.slice(),
    capacity: newCap,
    dataAddr: nextAddr,
    reallocCount: state.reallocCount + 1,
    totalCopies: state.totalCopies + copied,
    iteratorsInvalidated: true,
    lastOp: 'reserve',
    lastEvent: `reserve(${newCap}) allocated new block at 0x${nextAddr.toString(16)} (was ${oldAddr}), copied ${copied} elements once so upcoming pushes stay O(1).`
  };
}

const DEQUE_CHUNK_SIZE = 4;

export function createDequeState() {
  return {
    chunks: [
      { id: 0, addr: '0x601000', slots: [null, 20, 30, null] }
    ],
    nextChunkId: 1,
    allocCount: 1,
    lastOp: 'init',
    lastEvent: 'Initialized std::deque<int> with 1 chunk (4 slots) holding [20, 30] in the middle.'
  };
}

function dequeElements(chunks) {
  const out = [];
  for (const ch of chunks) {
    for (const v of ch.slots) {
      if (v !== null) out.push(v);
    }
  }
  return out;
}

export function dequePushFront(state, value) {
  const chunks = state.chunks.map((c) => ({ ...c, slots: c.slots.slice() }));
  let nextChunkId = state.nextChunkId;
  let allocCount = state.allocCount;
  let first = chunks[0];
  // Find first non-null index in first chunk
  let firstFilled = first.slots.findIndex((v) => v !== null);
  let createdChunk = false;
  if (firstFilled === -1) {
    first.slots[2] = value;
  } else if (firstFilled > 0) {
    first.slots[firstFilled - 1] = value;
  } else {
    const addr = `0x${(0x601000 + nextChunkId * 0x40).toString(16)}`;
    const newChunk = { id: nextChunkId, addr, slots: [null, null, null, value] };
    chunks.unshift(newChunk);
    nextChunkId++;
    allocCount++;
    createdChunk = true;
  }
  return {
    chunks,
    nextChunkId,
    allocCount,
    size: dequeElements(chunks).length,
    lastOp: 'push_front',
    lastEvent: createdChunk
      ? `push_front(${value}) allocated a new front chunk at ${chunks[0].addr} in O(1) without moving any existing elements!`
      : `push_front(${value}) filled free slot in front chunk ${chunks[0].addr} in O(1).`
  };
}

export function dequePushBack(state, value) {
  const chunks = state.chunks.map((c) => ({ ...c, slots: c.slots.slice() }));
  let nextChunkId = state.nextChunkId;
  let allocCount = state.allocCount;
  const last = chunks[chunks.length - 1];
  let lastFilled = -1;
  for (let i = DEQUE_CHUNK_SIZE - 1; i >= 0; i--) {
    if (last.slots[i] !== null) {
      lastFilled = i;
      break;
    }
  }
  let createdChunk = false;
  if (lastFilled === -1) {
    last.slots[1] = value;
  } else if (lastFilled < DEQUE_CHUNK_SIZE - 1) {
    last.slots[lastFilled + 1] = value;
  } else {
    const addr = `0x${(0x601000 + nextChunkId * 0x40).toString(16)}`;
    const newChunk = { id: nextChunkId, addr, slots: [value, null, null, null] };
    chunks.push(newChunk);
    nextChunkId++;
    allocCount++;
    createdChunk = true;
  }
  return {
    chunks,
    nextChunkId,
    allocCount,
    size: dequeElements(chunks).length,
    lastOp: 'push_back',
    lastEvent: createdChunk
      ? `push_back(${value}) appended a new chunk at ${chunks[chunks.length - 1].addr} in O(1) with zero element copies.`
      : `push_back(${value}) filled free slot in tail chunk ${chunks[chunks.length - 1].addr} in O(1).`
  };
}

export function dequePopFront(state) {
  const chunks = state.chunks.map((c) => ({ ...c, slots: c.slots.slice() }));
  const first = chunks[0];
  const idx = first.slots.findIndex((v) => v !== null);
  if (idx === -1) {
    return { ...state, size: 0, lastOp: 'pop_front', lastEvent: 'Deque is empty.' };
  }
  const removed = first.slots[idx];
  first.slots[idx] = null;
  const isEmpty = first.slots.every((v) => v === null);
  if (isEmpty && chunks.length > 1) {
    chunks.shift();
  }
  return {
    ...state,
    chunks,
    size: dequeElements(chunks).length,
    lastOp: 'pop_front',
    lastEvent: `pop_front() removed ${removed} in O(1).`
  };
}

export function hashKeyToBucket(key, bucketCount) {
  let h = 2166136261;
  const s = String(key);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h % bucketCount;
}

export function createHashMapState() {
  let st = {
    bucketCount: 4,
    buckets: [[], [], [], []],
    size: 0,
    rehashCount: 0,
    maxLoadFactor: 1.0,
    iteratorsInvalidated: false,
    lastLookup: null,
    lastEvent: 'Initialized std::unordered_map with 4 buckets.'
  };
  st = hashMapInsert(st, 'cpu', 4);
  st = hashMapInsert(st, 'ram', 16);
  return {
    ...st,
    lastEvent: 'Initialized std::unordered_map (2 entries across 4 buckets, load factor 0.50).'
  };
}

export function hashMapInsert(state, key, val) {
  const k = String(key).trim();
  if (!k) return state;
  let bucketCount = state.bucketCount;
  let buckets = state.buckets.map((b) => b.map((e) => ({ ...e })));
  let size = state.size;
  let rehashCount = state.rehashCount;
  let iteratorsInvalidated = false;

  // Check if key already exists
  const curBucketIdx = hashKeyToBucket(k, bucketCount);
  const existing = buckets[curBucketIdx].find((e) => e.key === k);
  if (existing) {
    existing.val = val;
    return {
      ...state,
      buckets,
      iteratorsInvalidated: false,
      lastLookup: { key: k, bucket: curBucketIdx, found: true },
      lastEvent: `Updated existing key "${k}" = ${val} in Bucket #${curBucketIdx}.`
    };
  }

  let didRehash = false;
  if ((size + 1) / bucketCount > state.maxLoadFactor) {
    const oldCount = bucketCount;
    bucketCount = bucketCount * 2;
    const nextBuckets = Array.from({ length: bucketCount }, () => []);
    for (const chain of buckets) {
      for (const entry of chain) {
        const nb = hashKeyToBucket(entry.key, bucketCount);
        nextBuckets[nb].push(entry);
      }
    }
    buckets = nextBuckets;
    rehashCount += 1;
    iteratorsInvalidated = true;
    didRehash = true;
    void oldCount;
  }

  const targetBucket = hashKeyToBucket(k, bucketCount);
  buckets[targetBucket].push({ key: k, val });
  size += 1;
  const load = (size / bucketCount).toFixed(2);
  const chainLen = buckets[targetBucket].length;

  return {
    bucketCount,
    buckets,
    size,
    rehashCount,
    maxLoadFactor: state.maxLoadFactor,
    iteratorsInvalidated,
    lastLookup: { key: k, bucket: targetBucket, found: true },
    lastEvent: didRehash
      ? `AUTO-REHASH! Load exceeded 1.0 -> doubled buckets to ${bucketCount}, re-distributed all nodes, inserted "${k}":${val} into Bucket #${targetBucket} (load ${load}).`
      : chainLen > 1
        ? `COLLISION in Bucket #${targetBucket}! Chained "${k}":${val} (chain length ${chainLen}, load ${load}).`
        : `Inserted "${k}":${val} into Bucket #${targetBucket} in O(1) (load ${load}).`
  };
}

export function hashMapFind(state, key) {
  const k = String(key).trim();
  const bucketIdx = hashKeyToBucket(k, state.bucketCount);
  const chain = state.buckets[bucketIdx];
  let probes = 0;
  let foundEntry = null;
  for (const entry of chain) {
    probes++;
    if (entry.key === k) {
      foundEntry = entry;
      break;
    }
  }
  return {
    ...state,
    iteratorsInvalidated: false,
    lastLookup: { key: k, bucket: bucketIdx, found: Boolean(foundEntry), probes, val: foundEntry ? foundEntry.val : null },
    lastEvent: foundEntry
      ? `find("${k}") -> HIT in Bucket #${bucketIdx} after ${probes} probe${probes === 1 ? '' : 's'} (value = ${foundEntry.val}).`
      : `find("${k}") -> MISS in Bucket #${bucketIdx} (${chain.length} node${chain.length === 1 ? '' : 's'} checked).`
  };
}

export function createListState() {
  return {
    nodes: [
      { id: 1, val: 12, addr: '0x5010' },
      { id: 2, val: 34, addr: '0x5090' },
      { id: 3, val: 56, addr: '0x5040' }
    ],
    nextId: 4,
    nextAddr: 0x50d0,
    highlightId: null,
    lastEvent: 'Initialized std::list<int> with 3 non-contiguous doubly-linked heap nodes.'
  };
}

export function listPushFront(state, val) {
  const node = { id: state.nextId, val, addr: `0x${state.nextAddr.toString(16)}` };
  return {
    nodes: [node, ...state.nodes],
    nextId: state.nextId + 1,
    nextAddr: state.nextAddr + 0x50,
    highlightId: node.id,
    lastEvent: `push_front(${val}) allocated node at ${node.addr} and spliced head pointers in O(1). Other iterators stay valid.`
  };
}

export function listPushBack(state, val) {
  const node = { id: state.nextId, val, addr: `0x${state.nextAddr.toString(16)}` };
  return {
    nodes: [...state.nodes, node],
    nextId: state.nextId + 1,
    nextAddr: state.nextAddr + 0x50,
    highlightId: node.id,
    lastEvent: `push_back(${val}) allocated node at ${node.addr} and linked tail->next in O(1).`
  };
}

export function listInsertMid(state, val) {
  const node = { id: state.nextId, val, addr: `0x${state.nextAddr.toString(16)}` };
  const mid = Math.floor(state.nodes.length / 2);
  const nextNodes = state.nodes.slice();
  nextNodes.splice(mid, 0, node);
  return {
    nodes: nextNodes,
    nextId: state.nextId + 1,
    nextAddr: state.nextAddr + 0x50,
    highlightId: node.id,
    lastEvent: `insert(mid, ${val}) spliced node ${node.addr} at position ${mid} by rewiring 4 prev/next pointers in O(1). Zero elements moved!`
  };
}

export function listEraseMid(state) {
  if (state.nodes.length === 0) {
    return { ...state, highlightId: null, lastEvent: 'List is already empty.' };
  }
  const mid = Math.floor(state.nodes.length / 2);
  const removed = state.nodes[mid];
  const nextNodes = state.nodes.slice();
  nextNodes.splice(mid, 1);
  return {
    ...state,
    nodes: nextNodes,
    highlightId: null,
    lastEvent: `erase(mid) unlinked and freed node ${removed.val} (${removed.addr}) in O(1). All remaining iterators stay valid!`
  };
}

/* --------------------------------------------------------------------------
   9. C++ Compilation, Object Files & Linker Pipeline (Lab M)
   -------------------------------------------------------------------------- */
export const COMPILER_SCENARIOS = {
  preprocess: {
    id: 'preprocess',
    label: '4-Stage Build Pipeline',
    code: [
      '// math.hpp:  #pragma once  |  #define SCALE 2',
      '#include "math.hpp"',
      'int doubleVal(int x) { return x * SCALE; }',
      'int main() { return doubleVal(21); }',
      '// g++ -E -> -S -> -c -> ld -> ./app (ELF64)'
    ],
    lesson: {
      title: 'From C++ Source to ELF Executable in Four Phases',
      summary: 'Running g++ invokes four distinct tools in sequence: the Preprocessor expands #include and #define into a pure translation unit (.i), the Compiler parses AST/IR and emits Assembly (.s), the Assembler encodes machine bytes into an Object File (.o), and the Linker resolves cross-file symbols into an executable.',
      takeaways: [
        'The Preprocessor performs pure text substitution before the compiler ever checks C++ syntax or types.',
        'Each .cpp file compiles independently into its own .o object file (a Translation Unit).',
        'Object files contain compiled machine code plus Symbol and Relocation tables waiting for the Linker.'
      ]
    },
    check: {
      prompt: 'Which stage of the C++ build pipeline replaces #include headers and expands #define macros?',
      options: [
        'The Linker (ld)',
        'The Preprocessor (cpp / g++ -E)',
        'The Assembler (as)',
        'The Dynamic Loader (ld.so)'
      ],
      correct: 1,
      explanation: 'The Preprocessor runs first (g++ -E), copying included headers inline, guarding against duplicate includes, and expanding macros before compilation.'
    },
    steps: [
      {
        line: 2,
        label: '1. Preprocessor (-E)',
        activeStage: 'prep',
        hazard: false,
        artifacts: [
          { id: 'src', stage: 0, title: 'main.cpp + math.hpp', sub: '#include + #define SCALE 2', state: 'active', bytes: 240 },
          { id: 'prep', stage: 1, title: 'main.i (Expanded)', sub: 'return x * 2; (no macros)', state: 'ok', bytes: 1840 },
          { id: 'obj', stage: 2, title: 'Pending .o', sub: 'Not assembled yet', state: 'muted', bytes: 0 },
          { id: 'elf', stage: 3, title: 'Pending ELF', sub: 'Not linked yet', state: 'muted', bytes: 0 }
        ],
        links: [{ from: 'src', to: 'prep', kind: 'active', label: 'Expand #include & SCALE' }],
        desc: 'Preprocessor pastes math.hpp into main.cpp, honors #pragma once, and replaces SCALE with literal 2 to emit main.i.'
      },
      {
        line: 3,
        label: '2. Compiler (-S)',
        activeStage: 'comp',
        hazard: false,
        artifacts: [
          { id: 'src', stage: 0, title: 'main.i (TU)', sub: 'Pure C++ token stream', state: 'ok', bytes: 1840 },
          { id: 'prep', stage: 1, title: 'AST -> LLVM/GIMPLE IR', sub: 'Type-check + -O2 inline', state: 'active', bytes: 620 },
          { id: 'obj', stage: 2, title: 'main.s (x86-64 ASM)', sub: 'mov eax, 42; ret', state: 'active', bytes: 480 },
          { id: 'elf', stage: 3, title: 'Pending ELF', sub: 'Not linked yet', state: 'muted', bytes: 0 }
        ],
        links: [{ from: 'src', to: 'prep', kind: 'ok' }, { from: 'prep', to: 'obj', kind: 'active', label: 'Emit Assembly' }],
        desc: 'Compiler builds the AST, enforces C++ type rules, optimizes doubleVal(21) into constant 42, and emits x86-64 assembly (.s).'
      },
      {
        line: 5,
        label: '3. Assembler (-c)',
        activeStage: 'asm',
        hazard: false,
        artifacts: [
          { id: 'src', stage: 0, title: 'main.s', sub: 'x86-64 instructions', state: 'ok', bytes: 480 },
          { id: 'prep', stage: 1, title: 'Assembler (as)', sub: 'Encode opcodes -> bytes', state: 'ok', bytes: 480 },
          { id: 'obj', stage: 2, title: 'main.o (Relocatable)', sub: '.text + symtab [T main]', state: 'active', bytes: 1420 },
          { id: 'elf', stage: 3, title: 'Pending ELF', sub: 'Awaiting crt0 + libc', state: 'muted', bytes: 0 }
        ],
        links: [{ from: 'prep', to: 'obj', kind: 'active', label: 'Machine opcodes' }],
        desc: 'Assembler encodes assembly instructions into binary opcodes inside main.o along with a symbol table marking T main.'
      },
      {
        line: 5,
        label: '4. Linker (ELF64)',
        activeStage: 'link',
        hazard: false,
        artifacts: [
          { id: 'src', stage: 0, title: 'main.o', sub: 'T main (0x401126)', state: 'ok', bytes: 1420 },
          { id: 'prep', stage: 1, title: 'crt1.o + libstdc++', sub: '_start entry stub', state: 'ok', bytes: 4096 },
          { id: 'obj', stage: 2, title: 'Relocation Patch', sub: 'Bind _start -> main', state: 'ok', bytes: 256 },
          { id: 'elf', stage: 3, title: './app (ELF64)', sub: 'Runnable binary ready', state: 'ok', bytes: 16384 }
        ],
        links: [{ from: 'src', to: 'obj', kind: 'ok' }, { from: 'prep', to: 'obj', kind: 'ok' }, { from: 'obj', to: 'elf', kind: 'ok', label: 'Emit Executable' }],
        desc: 'Linker merges .text/.rodata/.data sections from main.o and runtime startup objects, producing the runnable ./app ELF64 binary.'
      }
    ]
  },

  symbols: {
    id: 'symbols',
    label: 'Multi-TU Symbol Linking',
    code: [
      '// main.cpp:',
      'extern int compute(int x); // Promise to compiler',
      'int main() { return compute(7); }',
      '// math.cpp (missing in step 1, added in step 2):',
      'int compute(int x) { return x * x; } // Defines T compute'
    ],
    lesson: {
      title: 'Why "undefined reference" Is a Linker Error, Not a Compiler Error',
      summary: 'A declaration (extern int compute(int);) satisfies the compiler for main.cpp, emitting an unresolved symbol entry (U compute) in main.o. Only at link time does ld search all object files for a matching definition (T compute).',
      takeaways: [
        'Compiler errors catch syntax/type bugs inside one .cpp file; Linker errors catch missing or duplicate symbols across .o files.',
        'C++ encodes parameter types into symbol names (name mangling, e.g. _Z7computei) to support function overloading.',
        'Use extern "C" when linking C++ code against plain C object files to disable C++ name mangling.'
      ]
    },
    check: {
      prompt: 'main.cpp declares "int compute(int);" and compiles cleanly with g++ -c, but linking fails with "undefined reference to compute(int)". What is missing?',
      options: [
        'A semicolon at the end of main()',
        'The compiled object file or library containing the definition (body) of compute(int)',
        'An #include <iostream> header',
        'A larger stack size limit'
      ],
      correct: 1,
      explanation: 'The header/declaration only promises the compiler that compute(int) exists; the Linker needs math.o (which provides symbol T _Z7computei) to patch the call address.'
    },
    steps: [
      {
        line: 2,
        label: 'Compile main.cpp -> main.o',
        activeStage: 'asm',
        hazard: false,
        artifacts: [
          { id: 'src', stage: 0, title: 'main.cpp', sub: 'extern int compute(int);', state: 'active', bytes: 180 },
          { id: 'prep', stage: 1, title: 'g++ -c main.cpp', sub: 'Declaration satisfied!', state: 'ok', bytes: 320 },
          { id: 'obj', stage: 2, title: 'main.o', sub: 'T main | U _Z7computei', state: 'active', bytes: 1280 },
          { id: 'elf', stage: 3, title: 'Awaiting Link', sub: 'Unresolved CALL slot', state: 'muted', bytes: 0 }
        ],
        links: [{ from: 'src', to: 'obj', kind: 'active', label: 'Emit U _Z7computei' }],
        desc: 'main.cpp compiles cleanly! main.o records a relocation hole: U _Z7computei (Undefined symbol waiting for linker).'
      },
      {
        line: 3,
        label: 'Link without math.o (ERROR!)',
        activeStage: 'link',
        hazard: true,
        artifacts: [
          { id: 'src', stage: 0, title: 'main.o', sub: 'Needs U _Z7computei', state: 'danger', bytes: 1280 },
          { id: 'prep', stage: 1, title: 'math.o (MISSING!)', sub: 'Not passed to g++', state: 'danger', bytes: 0 },
          { id: 'obj', stage: 2, title: 'Linker Symbol Table', sub: '0 definitions found!', state: 'danger', bytes: 0 },
          { id: 'elf', stage: 3, title: 'LINK FAILED', sub: 'undefined reference!', state: 'danger', bytes: 0 }
        ],
        links: [{ from: 'src', to: 'elf', kind: 'danger', label: 'Unresolved Symbol!' }],
        desc: 'LINKER ERROR: ld cannot patch call _Z7computei because math.o was omitted. No executable is written.'
      },
      {
        line: 5,
        label: 'Link main.o + math.o (OK)',
        activeStage: 'link',
        hazard: false,
        artifacts: [
          { id: 'src', stage: 0, title: 'main.o', sub: 'T main | U _Z7computei', state: 'ok', bytes: 1280 },
          { id: 'prep', stage: 1, title: 'math.o', sub: 'T _Z7computei (0x401160)', state: 'ok', bytes: 1120 },
          { id: 'obj', stage: 2, title: 'Relocation Patched', sub: 'CALL -> 0x401160', state: 'ok', bytes: 64 },
          { id: 'elf', stage: 3, title: './app (ELF64)', sub: 'All symbols resolved!', state: 'ok', bytes: 16896 }
        ],
        links: [{ from: 'src', to: 'obj', kind: 'ok' }, { from: 'prep', to: 'obj', kind: 'ok', label: 'Match T _Z7computei' }, { from: 'obj', to: 'elf', kind: 'ok' }],
        desc: 'SUCCESS: Linker matches U _Z7computei in main.o to T _Z7computei in math.o and patches the exact relative CALL offset.'
      }
    ]
  },

  odr: {
    id: 'odr',
    label: 'ODR Violation vs inline',
    code: [
      '// util.hpp (included by BOTH a.cpp and b.cpp):',
      'int helper() { return 5; }        // BAD: Strong symbol in 2 TUs!',
      '// Fix with C++ inline (COMDAT weak symbol):',
      'inline int helper() { return 5; } // OK: Linker deduplicates!'
    ],
    lesson: {
      title: 'The One Definition Rule (ODR) and Why inline Solves Header Definitions',
      summary: 'Header guards (#pragma once) only prevent double-inclusion within ONE .cpp file. When two separate .cpp files both include a header containing a non-inline function body, each emits a strong global symbol and the Linker aborts with "multiple definition".',
      takeaways: [
        'Header guards do NOT prevent ODR violations across separate .cpp translation units.',
        'Marking a header function inline (or constexpr / template) tells the linker to merge identical definitions via COMDAT.',
        'Alternatively, put only the declaration in util.hpp and the single definition in util.cpp.'
      ]
    },
    check: {
      prompt: 'Why does adding #pragma once to util.hpp NOT fix a "multiple definition of helper()" linker error when both a.cpp and b.cpp include util.hpp?',
      options: [
        '#pragma once only works on Windows',
        'Each .cpp file is preprocessed separately, so both a.o and b.o still emit a strong symbol for helper()',
        '#pragma once deletes function bodies',
        'Headers cannot contain functions in C++'
      ],
      correct: 1,
      explanation: '#pragma once only stops duplicate includes within a single translation unit; both a.cpp and b.cpp still define helper() unless it is declared inline or moved to a .cpp file.'
    },
    steps: [
      {
        line: 2,
        label: 'Non-inline in Header -> Collision!',
        activeStage: 'link',
        hazard: true,
        artifacts: [
          { id: 'src', stage: 0, title: 'a.o (from a.cpp)', sub: 'T _Z6helperv (Strong)', state: 'danger', bytes: 1180 },
          { id: 'prep', stage: 1, title: 'b.o (from b.cpp)', sub: 'T _Z6helperv (Strong)', state: 'danger', bytes: 1180 },
          { id: 'obj', stage: 2, title: 'Symbol Collision!', sub: '2 strong definitions!', state: 'danger', bytes: 0 },
          { id: 'elf', stage: 3, title: 'ODR LINK ERROR', sub: 'multiple definition', state: 'danger', bytes: 0 }
        ],
        links: [{ from: 'src', to: 'obj', kind: 'danger' }, { from: 'prep', to: 'obj', kind: 'danger', label: 'Duplicate T symbol' }],
        desc: 'ODR VIOLATION: Even with #pragma once, both a.o and b.o define strong symbol T _Z6helperv. Linker rejects duplicate!'
      },
      {
        line: 4,
        label: 'inline Function -> COMDAT Merge',
        activeStage: 'link',
        hazard: false,
        artifacts: [
          { id: 'src', stage: 0, title: 'a.o (inline)', sub: 'W _Z6helperv (Weak)', state: 'ok', bytes: 1180 },
          { id: 'prep', stage: 1, title: 'b.o (inline)', sub: 'W _Z6helperv (Weak)', state: 'ok', bytes: 1180 },
          { id: 'obj', stage: 2, title: 'COMDAT Deduplicate', sub: 'Keep 1 canonical copy', state: 'ok', bytes: 64 },
          { id: 'elf', stage: 3, title: './app (ELF64)', sub: 'Clean ODR-safe binary', state: 'ok', bytes: 16384 }
        ],
        links: [{ from: 'src', to: 'obj', kind: 'ok' }, { from: 'prep', to: 'obj', kind: 'ok', label: 'Merge weak symbols' }, { from: 'obj', to: 'elf', kind: 'ok' }],
        desc: 'RESOLVED: Marking helper() inline emits weak/COMDAT symbols (W), allowing ld to collapse duplicates into one definition.'
      }
    ]
  },

  dynlink: {
    id: 'dynlink',
    label: 'Static (.a) vs Dynamic (.so)',
    code: [
      '// Static link:  g++ main.o libcrypto.a -o app_static',
      '//   -> Copies machine code into app_static (larger binary)',
      '// Dynamic link: g++ main.o -lcrypto -o app_shared',
      '//   -> Calls via PLT/GOT resolved by ld.so at runtime!'
    ],
    lesson: {
      title: 'Static Archives (.a) vs Shared Libraries (.so / .dll) & PLT/GOT',
      summary: 'Static linking copies needed object files directly from an archive (.a) into the executable for zero external runtime dependencies. Dynamic linking records only a DT_NEEDED dependency and routes calls through the PLT/GOT so security patches to libcrypto.so benefit every app immediately.',
      takeaways: [
        'Static linking yields self-contained executables and enables LTO cross-library inlining, at the cost of larger binary size.',
        'Dynamic linking shares a single read-only .text page of libcrypto.so in physical RAM across all running processes.',
        'First call to a shared function resolves its address via PLT -> dynamic linker -> writes GOT entry for direct subsequent jumps.'
      ]
    },
    check: {
      prompt: 'What is a key operational advantage of dynamically linking against a system library like libssl.so?',
      options: [
        'The binary runs without an operating system',
        'Security patches to the shared library update all linked programs without recompiling them, and RAM code pages are shared',
        'Dynamic libraries cannot contain functions',
        'Static libraries are forbidden in C++'
      ],
      correct: 1,
      explanation: 'Dynamic linking lets the OS share one physical copy of the library code across processes and apply CVE patches centrally.'
    },
    steps: [
      {
        line: 1,
        label: 'Static Archive (.a) Embedded',
        activeStage: 'link',
        hazard: false,
        artifacts: [
          { id: 'src', stage: 0, title: 'main.o', sub: 'U sha256()', state: 'ok', bytes: 1400 },
          { id: 'prep', stage: 1, title: 'libcrypto.a', sub: 'Archive of .o members', state: 'active', bytes: 420000 },
          { id: 'obj', stage: 2, title: 'Code Copied In', sub: 'Direct CALL 0x402100', state: 'active', bytes: 185000 },
          { id: 'elf', stage: 3, title: 'app_static (190 KB)', sub: 'Zero .so runtime deps', state: 'ok', bytes: 190000 }
        ],
        links: [{ from: 'src', to: 'obj', kind: 'ok' }, { from: 'prep', to: 'obj', kind: 'active', label: 'Embed .o code' }, { from: 'obj', to: 'elf', kind: 'ok' }],
        desc: 'Static linking pulls sha256.o out of libcrypto.a and bakes it directly into app_static (190 KB, standalone).'
      },
      {
        line: 4,
        label: 'Dynamic Shared (.so) via PLT/GOT',
        activeStage: 'link',
        hazard: false,
        artifacts: [
          { id: 'src', stage: 0, title: 'main.o', sub: 'CALL sha256@PLT', state: 'ok', bytes: 1400 },
          { id: 'prep', stage: 1, title: 'DT_NEEDED Entry', sub: 'Ref: libcrypto.so.3', state: 'active', bytes: 256 },
          { id: 'obj', stage: 2, title: 'PLT / GOT Table', sub: 'ld.so patches runtime ptr', state: 'active', bytes: 512 },
          { id: 'elf', stage: 3, title: 'app_shared (18 KB)', sub: 'Shares RAM .so pages', state: 'ok', bytes: 18432 }
        ],
        links: [{ from: 'src', to: 'obj', kind: 'ok' }, { from: 'prep', to: 'obj', kind: 'active', label: 'Bind at load time' }, { from: 'obj', to: 'elf', kind: 'ok' }],
        desc: 'Dynamic linking emits an 18 KB binary with a PLT/GOT stub; the OS loader maps libcrypto.so.3 into RAM and resolves the GOT address.'
      }
    ]
  }
};

export function summarizeCompilerStep(scenarioId, stepIdx) {
  const sc = COMPILER_SCENARIOS[scenarioId] || COMPILER_SCENARIOS.preprocess;
  const clamped = Math.max(0, Math.min(stepIdx, sc.steps.length - 1));
  const st = sc.steps[clamped];
  const totalBytes = st.artifacts.reduce((acc, a) => acc + (a.bytes || 0), 0);
  return {
    scenarioId: sc.id,
    stepIdx: clamped,
    totalSteps: sc.steps.length,
    activeStage: st.activeStage,
    hasHazard: Boolean(st.hazard),
    artifactCount: st.artifacts.length,
    totalBytes,
    step: st,
    scenario: sc
  };
}

/* --------------------------------------------------------------------------
   10. C++ Templates, Move Semantics & Value Categories (Lab N)
   -------------------------------------------------------------------------- */
export const TEMPLATE_SCENARIOS = {
  move: {
    id: 'move',
    label: 'std::move vs Deep Copy',
    code: [
      'Buffer a(1024);                 // Allocates 4 KB heap array',
      'Buffer b = a;                   // Deep Copy: O(N) new + memcpy!',
      'Buffer c = std::move(a);        // Move Ctor: O(1) pointer steal!',
      '// a.data_ is now nullptr; c owns 0x9000 with zero heap copy!'
    ],
    lesson: {
      title: 'Lvalues, Rvalues & O(1) Ownership Transfer with std::move',
      summary: 'Copying a resource-owning object duplicates its entire heap buffer (O(N)). std::move(a) does NOT move bytes itself; it casts lvalue a to an rvalue reference (Buffer&&), selecting the move constructor which steals the raw pointer in O(1) and leaves a in a valid empty state.',
      takeaways: [
        'std::move is purely a compile-time static_cast<T&&> enabling overload resolution to pick the move constructor.',
        'Always mark move constructors noexcept so std::vector can move instead of copying during reallocation.',
        'A moved-from object remains valid and destructible (e.g. data_ = nullptr), so ~Buffer() safely calls delete[] nullptr.'
      ]
    },
    check: {
      prompt: 'What does std::move(x) actually do at runtime in C++?',
      options: [
        'It immediately runs memcpy on all bytes of x',
        'Nothing by itself: it is a compile-time cast to an rvalue reference (T&&) so the move constructor/assignment can steal resources',
        'It frees x on the heap immediately',
        'It locks a mutex around x'
      ],
      correct: 1,
      explanation: 'std::move generates zero runtime instructions; it merely casts its argument to an rvalue reference so a move constructor or move assignment operator is selected.'
    },
    steps: [
      {
        line: 1,
        label: 'Construct Buffer a(1024)',
        hazard: false,
        copies: 0,
        moves: 0,
        left: [{ id: 'a', title: 'Buffer a (Lvalue)', sub: 'data_=0x9000 | n=1024', state: 'active', bytes: 16 }],
        mid: [{ id: 'h1', title: 'Heap 0x9000', sub: 'int[1024] (4,096 B)', state: 'ok', bytes: 4096 }],
        right: [{ id: 'slot', title: 'Unused Slot', sub: 'Awaiting copy or move', state: 'muted', bytes: 0 }],
        links: [{ from: 'a', to: 'h1', kind: 'ok', label: 'Owns 0x9000' }],
        desc: 'Buffer a allocates 1,024 ints (4,096 B) at heap address 0x9000.'
      },
      {
        line: 2,
        label: 'Deep Copy: Buffer b = a',
        hazard: true,
        copies: 1024,
        moves: 0,
        left: [{ id: 'a', title: 'Buffer a (Lvalue)', sub: 'data_=0x9000 | n=1024', state: 'active', bytes: 16 }],
        mid: [
          { id: 'h1', title: 'Heap 0x9000', sub: 'Original 4,096 B', state: 'ok', bytes: 4096 },
          { id: 'h2', title: 'Heap 0xA000 (NEW)', sub: 'Copied 1,024 ints!', state: 'warn', bytes: 4096 }
        ],
        right: [{ id: 'b', title: 'Buffer b (Copy)', sub: 'data_=0xA000 | n=1024', state: 'warn', bytes: 16 }],
        links: [{ from: 'a', to: 'h1', kind: 'ok' }, { from: 'h1', to: 'h2', kind: 'danger', label: 'O(N) memcpy 4 KB' }, { from: 'b', to: 'h2', kind: 'warn' }],
        desc: 'EXPENSIVE COPY: Because a is an lvalue, Buffer(const Buffer&) allocates a brand-new 4 KB block and copies 1,024 ints.'
      },
      {
        line: 3,
        label: 'Move: Buffer c = std::move(a)',
        hazard: false,
        copies: 0,
        moves: 1,
        left: [{ id: 'a', title: 'Buffer a (Moved-From)', sub: 'data_=nullptr | n=0', state: 'muted', bytes: 16 }],
        mid: [{ id: 'h1', title: 'Heap 0x9000 (Reused)', sub: '0 bytes copied!', state: 'ok', bytes: 4096 }],
        right: [{ id: 'c', title: 'Buffer c (Owner)', sub: 'data_=0x9000 | n=1024', state: 'ok', bytes: 16 }],
        links: [{ from: 'c', to: 'h1', kind: 'ok', label: 'O(1) Ptr Steal!' }],
        desc: 'ZERO-COPY MOVE: std::move(a) selects Buffer(Buffer&&) noexcept. c steals 0x9000 in 2 pointer assignments and nulls a.data_!'
      }
    ]
  },

  nrvo: {
    id: 'nrvo',
    label: 'Copy Elision & RVO',
    code: [
      'Buffer makeBuffer() {',
      '  return Buffer(1024); // C++17 Guaranteed Copy Elision!',
      '}',
      'Buffer dst = makeBuffer(); // Constructed IN-PLACE at dst!'
    ],
    lesson: {
      title: 'C++17 Guaranteed Copy Elision (PRValue RVO) & Why NOT to return std::move(local)',
      summary: 'In C++17+, returning a prvalue (return Buffer(1024);) constructs the object directly in the caller\'s destination address with zero copies and zero moves. Writing return std::move(local) actually PREVENTS Named RVO and forces an unnecessary move.',
      takeaways: [
        'The caller passes a hidden pointer to dst\'s stack slot into makeBuffer(), which builds the object right there.',
        'RVO works even if the class deletes both its copy constructor and move constructor (e.g. std::mutex / std::atomic).',
        'Never write return std::move(localVar); let the compiler apply NRVO or implicit move automatically.'
      ]
    },
    check: {
      prompt: 'Why is writing "return std::move(result);" on a local variable usually an anti-pattern in modern C++?',
      options: [
        'It causes a syntax error in C++17',
        'It defeats Named Return Value Optimization (NRVO), forcing a move instead of zero-cost in-place construction',
        'It leaks the returned object on the heap',
        'It makes the function recursive'
      ],
      correct: 1,
      explanation: 'A plain "return result;" allows the compiler to construct result directly in the caller slot (NRVO, 0 moves), and if NRVO cannot apply, C++ already moves local return values implicitly.'
    },
    steps: [
      {
        line: 4,
        label: 'Caller Reserves dst Slot',
        hazard: false,
        copies: 0,
        moves: 0,
        left: [{ id: 'call', title: 'main() Frame', sub: 'Passes &dst (0x7ff0)', state: 'active', bytes: 16 }],
        mid: [{ id: 'fn', title: 'makeBuffer() Call', sub: 'Hidden out-ptr = 0x7ff0', state: 'active', bytes: 16 }],
        right: [{ id: 'dst', title: 'dst Slot @ 0x7ff0', sub: 'Uninitialized storage', state: 'muted', bytes: 16 }],
        links: [{ from: 'call', to: 'fn', kind: 'active', label: 'Hidden &dst ptr' }],
        desc: 'Calling Buffer dst = makeBuffer() passes the stack address of dst silently to makeBuffer().'
      },
      {
        line: 2,
        label: 'In-Place Construction (0 Copies, 0 Moves)',
        hazard: false,
        copies: 0,
        moves: 0,
        left: [{ id: 'call', title: 'main() Frame', sub: 'dst ready immediately', state: 'ok', bytes: 16 }],
        mid: [{ id: 'h1', title: 'Heap 0xB100', sub: 'Allocated directly once', state: 'ok', bytes: 4096 }],
        right: [{ id: 'dst', title: 'dst @ 0x7ff0 (LIVE)', sub: 'Built directly in-place!', state: 'ok', bytes: 16 }],
        links: [{ from: 'dst', to: 'h1', kind: 'ok', label: '0 copies, 0 moves' }],
        desc: 'GUARANTEED RVO: Buffer(1024) constructs straight into dst\'s memory at 0x7ff0. Copy and move constructors are never invoked!'
      }
    ]
  },

  forward: {
    id: 'forward',
    label: 'Templates & Perfect Forwarding',
    code: [
      'template <typename T> class Box { T value; };',
      'Box<int> bi{42}; Box<double> bd{3.14}; // 2 concrete classes',
      'template <typename T>',
      'void relay(T&& arg) { sink(std::forward<T>(arg)); }'
    ],
    lesson: {
      title: 'Template Instantiation & Forwarding References (T&&)',
      summary: 'A C++ template is a compile-time blueprint, not runtime code. Each distinct type argument stamps out its own optimized machine code (monomorphization). Inside a deduced T&& forwarding reference, std::forward<T>(arg) restores the original lvalue or rvalue category.',
      takeaways: [
        'Box<int> and Box<double> are completely unrelated types with independent layouts and zero runtime overhead.',
        'Reference collapsing rules make T&& deduce to int& for lvalues and int&& for rvalues.',
        'Named parameters (even rvalue references like arg) are always lvalues inside the function body unless forwarded.'
      ]
    },
    check: {
      prompt: 'In template<typename T> void relay(T&& arg), what type does T deduce to when called with an lvalue "int x = 5; relay(x);"?',
      options: [
        'T = int&&, so arg has type int&&',
        'T = int&, and reference collapsing turns T&& (int& &&) into int&',
        'It fails to compile because x is not an rvalue',
        'T = void*'
      ],
      correct: 1,
      explanation: 'For a forwarding reference T&&, passing an lvalue of type int deduces T = int&, and C++ reference collapsing simplifies int& && to int&.'
    },
    steps: [
      {
        line: 2,
        label: 'Compile-Time Monomorphization',
        hazard: false,
        copies: 0,
        moves: 0,
        left: [{ id: 'tpl', title: 'template<typename T>', sub: 'Blueprint (0 bytes)', state: 'active', bytes: 0 }],
        mid: [
          { id: 'bi', title: 'Box<int> (4 B)', sub: 'value = 42', state: 'ok', bytes: 4 },
          { id: 'bd', title: 'Box<double> (8 B)', sub: 'value = 3.14', state: 'ok', bytes: 8 }
        ],
        right: [{ id: 'asm', title: 'Specialized Code', sub: 'Zero vtable / boxing!', state: 'ok', bytes: 12 }],
        links: [{ from: 'tpl', to: 'bi', kind: 'active', label: 'T = int' }, { from: 'tpl', to: 'bd', kind: 'active', label: 'T = double' }],
        desc: 'Compiler stamps out two concrete classes: Box<int> (4 B) and Box<double> (8 B) with zero runtime type erasure.'
      },
      {
        line: 4,
        label: 'Perfect Forwarding (Lvalue vs Rvalue)',
        hazard: false,
        copies: 0,
        moves: 1,
        left: [
          { id: 'lv', title: 'relay(x) [Lvalue]', sub: 'T = int& -> int&', state: 'active', bytes: 4 },
          { id: 'rv', title: 'relay(99) [Rvalue]', sub: 'T = int -> int&&', state: 'ok', bytes: 4 }
        ],
        mid: [{ id: 'fwd', title: 'std::forward<T>(arg)', sub: 'Preserves value category', state: 'ok', bytes: 0 }],
        right: [
          { id: 's1', title: 'sink(int&) Called', sub: 'Binds lvalue safely', state: 'active', bytes: 4 },
          { id: 's2', title: 'sink(int&&) Called', sub: 'Moves rvalue in O(1)', state: 'ok', bytes: 4 }
        ],
        links: [{ from: 'lv', to: 'fwd', kind: 'active' }, { from: 'rv', to: 'fwd', kind: 'ok' }, { from: 'fwd', to: 's1', kind: 'active' }, { from: 'fwd', to: 's2', kind: 'ok' }],
        desc: 'Reference collapsing + std::forward<T> preserves lvalues as int& and rvalues as int&& all the way into sink().'
      }
    ]
  },

  constexpr: {
    id: 'constexpr',
    label: 'constexpr Compile-Time Eval',
    code: [
      'constexpr int fact(int n) {',
      '  return (n <= 1) ? 1 : n * fact(n - 1);',
      '}',
      'constexpr int c = fact(5); // Folded to 120 at compile time!',
      'int r = fact(runtime_n);   // Same fn runs at runtime if needed'
    ],
    lesson: {
      title: 'Zero-Cost Compile-Time Computation with constexpr & consteval',
      summary: 'A constexpr function can execute inside the compiler whenever its inputs are constant expressions, folding entire loops or recursive tables directly into immediate machine constants with zero stack frames at runtime.',
      takeaways: [
        'constexpr int c = fact(5) embeds immediate 120 straight into the binary (mov eax, 120).',
        'Unlike C #define macros, constexpr functions are type-safe, debuggable, and follow C++ scope rules.',
        'C++20 consteval guarantees compile-time-only evaluation and refuses runtime calls.'
      ]
    },
    check: {
      prompt: 'When "constexpr int c = fact(5);" is compiled, how many recursive stack frames does fact(5) allocate when the program runs?',
      options: [
        '5 stack frames on the call stack',
        '0 stack frames: the compiler evaluates fact(5) at compile time and embeds the constant 120',
        '1 heap allocation',
        '120 stack frames'
      ],
      correct: 1,
      explanation: 'Because c is declared constexpr with a constant argument 5, the compiler computes 120 during compilation and emits zero runtime calls.'
    },
    steps: [
      {
        line: 4,
        label: 'Compile-Time Constant Folding',
        hazard: false,
        copies: 0,
        moves: 0,
        left: [{ id: 'src', title: 'constexpr int c = fact(5)', sub: 'Input 5 known at compile', state: 'active', bytes: 4 }],
        mid: [{ id: 'ct', title: 'Compiler Evaluator', sub: '5*4*3*2*1 = 120', state: 'ok', bytes: 4 }],
        right: [{ id: 'bin', title: '.text: mov eax, 120', sub: '0 runtime stack frames!', state: 'ok', bytes: 4 }],
        links: [{ from: 'src', to: 'ct', kind: 'active', label: 'Evaluate at compile' }, { from: 'ct', to: 'bin', kind: 'ok', label: 'Embed literal 120' }],
        desc: 'Compiler executes fact(5) during build time and replaces the entire call with the single immediate constant 120.'
      },
      {
        line: 5,
        label: 'Runtime Fallback (Non-Const Input)',
        hazard: false,
        copies: 0,
        moves: 0,
        left: [{ id: 'in', title: 'runtime_n (from cin)', sub: 'Unknown until runtime', state: 'warn', bytes: 4 }],
        mid: [{ id: 'stk', title: 'Runtime Call Stack', sub: 'Executes normal fact()', state: 'active', bytes: 160 }],
        right: [{ id: 'res', title: 'int r (Computed)', sub: 'Same constexpr function', state: 'ok', bytes: 4 }],
        links: [{ from: 'in', to: 'stk', kind: 'warn', label: 'Runtime call' }, { from: 'stk', to: 'res', kind: 'ok' }],
        desc: 'Because constexpr functions work in both contexts, passing a runtime variable seamlessly invokes compiled code on the CPU.'
      }
    ]
  }
};

export function summarizeTemplateStep(scenarioId, stepIdx) {
  const sc = TEMPLATE_SCENARIOS[scenarioId] || TEMPLATE_SCENARIOS.move;
  const clamped = Math.max(0, Math.min(stepIdx, sc.steps.length - 1));
  const st = sc.steps[clamped];
  return {
    scenarioId: sc.id,
    stepIdx: clamped,
    totalSteps: sc.steps.length,
    copies: st.copies,
    moves: st.moves,
    hasHazard: Boolean(st.hazard),
    step: st,
    scenario: sc
  };
}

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
      'if (next.priority < running.priority) preempt(running, next);',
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

/* --------------------------------------------------------------------------
   12. TCP/IP Encapsulation, Handshake & TLS 1.3 Network Stack (Lab P)
   -------------------------------------------------------------------------- */
export const NETWORK_SCENARIOS = {
  tcp_handshake: {
    id: 'tcp_handshake',
    label: 'TCP 3-Way Handshake',
    code: [
      '// Client (10.0.1.5:51420)  <--->  Server (93.184.216.34:443)',
      '1. Client -> Server: SYN          seq=100',
      '2. Server -> Client: SYN + ACK    seq=500, ack=101',
      '3. Client -> Server: ACK          seq=101, ack=501  // ESTABLISHED!',
      '4. Client -> Server: PSH + ACK    "GET / HTTP/1.1" (len=64)'
    ],
    lesson: {
      title: 'TCP 3-Way Handshake & Sequence Number Synchronization',
      summary: 'Before exchanging application bytes, TCP establishes full-duplex reliability with a 3-way handshake. Both peers choose random Initial Sequence Numbers (ISN) and acknowledge each other\'s ISN + 1 so lost or reordered segments can be detected.',
      takeaways: [
        'SYN consumes 1 virtual sequence number, which is why SYN-ACK replies with ack = client_seq + 1.',
        'Half-open SYN floods exhaust server SYN_RCVD backlog queues unless SYN cookies are enabled.',
        'ESTABLISHED state opens full-duplex reliable byte streams with sliding-window flow control.'
      ]
    },
    check: {
      prompt: 'If a TCP client sends SYN with seq = 100 and the server chooses ISN = 500, what seq and ack values does the server send in its SYN-ACK?',
      options: [
        'seq = 100, ack = 500',
        'seq = 500, ack = 101',
        'seq = 501, ack = 100',
        'seq = 0, ack = 0'
      ],
      correct: 1,
      explanation: 'The server sends its own ISN (seq = 500) and acknowledges the client\'s SYN (which consumes 1 sequence number) with ack = 100 + 1 = 101.'
    },
    steps: [
      {
        line: 2,
        label: '1. SYN (seq=100)',
        direction: 'c2s',
        clientState: 'SYN_SENT',
        serverState: 'LISTEN',
        packetTitle: 'TCP [SYN]',
        packetSub: 'seq=100 | win=65535',
        packetKind: 'active',
        layers: [
          { title: 'L4 TCP Header', sub: 'Flags=SYN | seq=100', state: 'active' },
          { title: 'L3 IPv4 Header', sub: '10.0.1.5 -> 93.184.216.34', state: 'ok' },
          { title: 'L2 Ethernet Frame', sub: 'MAC aa:01 -> gw:ff', state: 'muted' }
        ],
        desc: 'Client initiates connection with SYN flag and random ISN seq=100, transitioning to SYN_SENT.'
      },
      {
        line: 3,
        label: '2. SYN-ACK (seq=500, ack=101)',
        direction: 's2c',
        clientState: 'SYN_SENT',
        serverState: 'SYN_RCVD',
        packetTitle: 'TCP [SYN, ACK]',
        packetSub: 'seq=500 | ack=101',
        packetKind: 'purple',
        layers: [
          { title: 'L4 TCP Header', sub: 'SYN+ACK | seq=500 ack=101', state: 'purple' },
          { title: 'L3 IPv4 Header', sub: '93.184.216.34 -> 10.0.1.5', state: 'ok' },
          { title: 'L2 Ethernet Frame', sub: 'MAC gw:ff -> aa:01', state: 'muted' }
        ],
        desc: 'Server allocates half-open TCB (SYN_RCVD), selects ISN seq=500, and acknowledges client SYN with ack=101.'
      },
      {
        line: 4,
        label: '3. ACK (seq=101, ack=501)',
        direction: 'c2s',
        clientState: 'ESTABLISHED',
        serverState: 'ESTABLISHED',
        packetTitle: 'TCP [ACK]',
        packetSub: 'seq=101 | ack=501',
        packetKind: 'ok',
        layers: [
          { title: 'L4 TCP Header', sub: 'Flags=ACK | seq=101 ack=501', state: 'ok' },
          { title: 'L3 IPv4 Header', sub: '10.0.1.5 -> 93.184.216.34', state: 'ok' },
          { title: 'L2 Ethernet Frame', sub: 'MAC aa:01 -> gw:ff', state: 'muted' }
        ],
        desc: 'Client acknowledges server ISN (ack=501). Both endpoints enter ESTABLISHED; 3-way handshake complete (1 RTT)!'
      },
      {
        line: 5,
        label: '4. Data Transfer (HTTP GET)',
        direction: 'c2s',
        clientState: 'ESTABLISHED',
        serverState: 'ESTABLISHED',
        packetTitle: 'HTTP + TCP [PSH,ACK]',
        packetSub: 'seq=101 | len=64 B',
        packetKind: 'ok',
        layers: [
          { title: 'L7 HTTP/1.1 Payload', sub: 'GET / HTTP/1.1 (64 B)', state: 'ok' },
          { title: 'L4 TCP Header', sub: 'PSH+ACK | seq=101 ack=501', state: 'active' },
          { title: 'L3 IPv4 Header', sub: '10.0.1.5 -> 93.184.216.34', state: 'ok' },
          { title: 'L2 Ethernet Frame', sub: 'CRC32 FCS Verified', state: 'muted' }
        ],
        desc: 'Application payload streams reliably over the established TCP socket; next sequence number advances to 101 + 64 = 165.'
      }
    ]
  },

  encap: {
    id: 'encap',
    label: 'OSI / TCP-IP Encapsulation',
    code: [
      '// Sender encapsulates down L7 -> L4 -> L3 -> L2:',
      'L7 App:   [ "GET /index.html" ]',
      'L4 TCP:   [ Src:51420 Dst:443 | App ]         (Segment)',
      'L3 IPv4:  [ SrcIP DstIP | TTL=64 | Segment ]  (Packet)',
      'L2 Eth:   [ SrcMAC DstMAC | Packet | FCS ]    (Frame)'
    ],
    lesson: {
      title: 'How Routers Rewrite L2 Frames While Preserving End-to-End L3 IP',
      summary: 'Each network layer wraps the upper PDU with its own header. As the packet traverses an L3 Router, the router strips the incoming Ethernet L2 header, decrements IP TTL by 1, looks up the next hop, and wraps a fresh L2 Ethernet frame with new MAC addresses while keeping Source/Dest IP intact.',
      takeaways: [
        'PDU names by layer: L7 Data -> L4 Segment -> L3 Packet -> L2 Frame -> L1 Bits.',
        'L2 MAC addresses are hop-by-hop (rewritten at every router); L3 IP addresses stay end-to-end (unless NAT applies).',
        'TTL prevents infinite routing loops by dropping the packet and returning ICMP Time Exceeded at TTL == 0.'
      ]
    },
    check: {
      prompt: 'When an IPv4 packet passes through a standard L3 router (without NAT), which header fields are updated?',
      options: [
        'Source and Destination IP addresses are replaced with the router\'s IP',
        'L2 Source/Destination MAC addresses are rewritten for the next hop and IPv4 TTL is decremented by 1',
        'TCP port numbers are randomized',
        'HTTP headers are decrypted'
      ],
      correct: 1,
      explanation: 'A standard router decapsulates L2, decrements TTL (recomputing the IP header checksum), and re-encapsulates with new next-hop L2 MAC addresses while keeping L3 IPs unchanged.'
    },
    steps: [
      {
        line: 2,
        label: '1. Sender Encapsulates L7 -> L2',
        direction: 'c2s',
        clientState: 'ENCAPSULATING',
        serverState: 'WAITING',
        packetTitle: 'Ethernet Frame (154 B)',
        packetSub: 'L2+L3+L4+L7 | TTL=64',
        packetKind: 'active',
        layers: [
          { title: 'L7 App Data', sub: 'GET /index.html (64 B)', state: 'ok' },
          { title: 'L4 TCP Segment', sub: '51420 -> 443 (20 B)', state: 'active' },
          { title: 'L3 IPv4 Packet', sub: '10.0.1.5 -> 93.184.216.34 | TTL=64', state: 'purple' },
          { title: 'L2 Eth Frame', sub: 'MAC aa:01 -> rtr:01 (18 B)', state: 'warn' }
        ],
        desc: 'Client wraps L7 payload in TCP, IPv4 (TTL=64), and Ethernet L2 addressed to its default gateway router (rtr:01).'
      },
      {
        line: 4,
        label: '2. Router Hop: Rewrite L2 MAC, TTL-- ',
        direction: 'c2s',
        clientState: 'SENT',
        serverState: 'INBOUND',
        packetTitle: 'Routed Frame (TTL=63)',
        packetSub: 'New L2 MAC | Same L3 IP',
        packetKind: 'purple',
        layers: [
          { title: 'L7 App Data', sub: 'Unchanged payload', state: 'ok' },
          { title: 'L4 TCP Segment', sub: 'Unchanged 51420 -> 443', state: 'active' },
          { title: 'L3 IPv4 Packet', sub: 'Same IPs | TTL=63 (dec 1)', state: 'purple' },
          { title: 'L2 Eth (Rewritten)', sub: 'MAC rtr:02 -> srv:99', state: 'warn' }
        ],
        desc: 'Router strips old L2 frame, decrements TTL from 64 to 63, and wraps a fresh L2 Ethernet header toward srv:99.'
      },
      {
        line: 5,
        label: '3. Server Decapsulates L2 -> L7',
        direction: 'c2s',
        clientState: 'SENT',
        serverState: 'DELIVERED',
        packetTitle: 'Delivered to App Socket',
        packetSub: 'L2/L3/L4 headers stripped',
        packetKind: 'ok',
        layers: [
          { title: 'L7 App Socket', sub: 'Delivered "GET /index.html"', state: 'ok' },
          { title: 'L4 TCP Demux', sub: 'Matched port 443 socket', state: 'ok' },
          { title: 'L3 IP Verified', sub: 'DstIP == local host', state: 'muted' }
        ],
        desc: 'Server NIC verifies L2 FCS, kernel validates IPv4 & TCP checksums, and delivers clean L7 bytes to the HTTPS daemon.'
      }
    ]
  },

  tls13: {
    id: 'tls13',
    label: 'TLS 1.3 (1-RTT Handshake)',
    code: [
      '// TLS 1.3 (RFC 8446) cuts handshake latency to 1 RTT:',
      '1. Client -> Server: ClientHello + X25519 KeyShare',
      '2. Server -> Client: ServerHello + KeyShare + {Cert, Verify, Fin}',
      '3. Client -> Server: {Finished} + {Encrypted HTTP/2 Request}',
      '// Ephemeral ECDHE guarantees Perfect Forward Secrecy (PFS)!'
    ],
    lesson: {
      title: 'TLS 1.3: 1-RTT Handshake & Perfect Forward Secrecy',
      summary: 'TLS 1.3 removes legacy RSA key transport and sends an ephemeral X25519 Diffie-Hellman KeyShare right inside ClientHello. The server computes shared session keys immediately and encrypts even its X.509 Certificate in flight.',
      takeaways: [
        'TLS 1.3 completes in 1 RTT (down from 2 RTT in TLS 1.2) by guessing X25519 key-exchange parameters up front.',
        'Because session keys come from ephemeral ECDHE keys discarded after the session, stealing the server private key later cannot decrypt recorded traffic (PFS).',
        'AEAD ciphers (AES-256-GCM / ChaCha20-Poly1305) provide confidentiality and tamper-proof integrity together.'
      ]
    },
    check: {
      prompt: 'How does TLS 1.3 achieve Perfect Forward Secrecy (PFS) even if a server\'s long-term private key is compromised later?',
      options: [
        'It disables encryption after the handshake',
        'It derives session keys from ephemeral Diffie-Hellman (ECDHE) key pairs discarded after the session, using the private key only for authentication signatures',
        'It stores the shared key in DNS TXT records',
        'It uses MD5 hashing instead of AES'
      ],
      correct: 1,
      explanation: 'Ephemeral ECDHE keys exist only in volatile RAM for the handshake; the server\'s long-term key only signs CertificateVerify and cannot derive past session keys.'
    },
    steps: [
      {
        line: 2,
        label: '1. ClientHello + X25519 KeyShare',
        direction: 'c2s',
        clientState: 'HELLO_SENT',
        serverState: 'LISTEN',
        packetTitle: 'TLS ClientHello',
        packetSub: 'SNI + AES-GCM + KeyShare',
        packetKind: 'active',
        layers: [
          { title: 'TLS 1.3 ClientHello', sub: 'CipherSuites + X25519 PubKey', state: 'active' },
          { title: 'L4 TCP Port 443', sub: 'Reliable stream', state: 'muted' }
        ],
        desc: 'Client proposes TLS 1.3 AEAD ciphers and sends its ephemeral X25519 public key in the very first flight.'
      },
      {
        line: 3,
        label: '2. ServerHello + Encrypted Cert',
        direction: 's2c',
        clientState: 'VERIFYING_CERT',
        serverState: 'KEYS_DERIVED',
        packetTitle: 'ServerHello + {Cert}',
        packetSub: 'ECDHE Shared Secret Ready!',
        packetKind: 'purple',
        layers: [
          { title: 'Encrypted {Cert + Verify}', sub: 'AES-256-GCM Handshake Key', state: 'ok' },
          { title: 'TLS 1.3 ServerHello', sub: 'Server X25519 KeyShare', state: 'purple' },
          { title: 'L4 TCP Port 443', sub: '1st RTT return flight', state: 'muted' }
        ],
        desc: 'Server derives the ECDHE shared secret immediately, then encrypts its Certificate, Signature, and Finished MAC.'
      },
      {
        line: 4,
        label: '3. Client Finished + Encrypted App Data',
        direction: 'c2s',
        clientState: 'TLS_ESTABLISHED',
        serverState: 'TLS_ESTABLISHED',
        packetTitle: '{HTTP/2 Encrypted}',
        packetSub: 'AES-256-GCM | PFS Active',
        packetKind: 'ok',
        layers: [
          { title: 'AEAD App Record', sub: 'Encrypted HTTP/2 + Auth Tag', state: 'ok' },
          { title: 'Client {Finished}', sub: 'Handshake transcript MAC', state: 'ok' },
          { title: 'L4 TCP Port 443', sub: 'Protected end-to-end', state: 'muted' }
        ],
        desc: 'Client verifies CA certificate chain, sends Finished, and immediately pipelines encrypted HTTP/2 application data!'
      }
    ]
  },

  congestion: {
    id: 'congestion',
    label: 'TCP Congestion Control (AIMD)',
    code: [
      '// Slow Start: cwnd doubles every RTT (1 -> 2 -> 4 -> 8 MSS)',
      '// 3 Duplicate ACKs (Packet Loss detected):',
      'ssthresh = cwnd / 2;  // Halve threshold (8 -> 4 MSS)',
      'cwnd     = ssthresh;  // Fast Recovery + linear AIMD (+1/RTT)'
    ],
    lesson: {
      title: 'TCP Slow Start, Packet Loss & Additive Increase / Multiplicative Decrease',
      summary: 'To avoid collapsing shared internet routers, TCP starts cautiously (Slow Start, doubling cwnd each RTT) until packet loss signals congestion. Upon 3 duplicate ACKs, TCP Fast Retransmit halves cwnd immediately (Multiplicative Decrease) and probes gently by +1 MSS per RTT.',
      takeaways: [
        'Slow Start actually grows exponentially (1, 2, 4, 8 MSS) until hitting ssthresh or packet loss.',
        '3 Duplicate ACKs indicate a single dropped packet while subsequent packets still arrive (milder than a full timeout).',
        'A hard Retransmission Timeout (RTO) drops cwnd all the way back to 1 MSS.'
      ]
    },
    check: {
      prompt: 'During TCP Reno congestion control, what triggers Fast Retransmit and cuts cwnd in half without waiting for a full timeout?',
      options: [
        'Receiving 3 duplicate ACKs for the same sequence number',
        'Receiving a DNS reply',
        'Closing the browser tab',
        'Increasing the Ethernet MTU'
      ],
      correct: 0,
      explanation: 'Three duplicate ACKs signal that later packets are arriving out-of-order around one missing segment, triggering immediate Fast Retransmit and halving cwnd.'
    },
    steps: [
      {
        line: 1,
        label: '1. Slow Start (cwnd = 2 -> 4 MSS)',
        direction: 'c2s',
        clientState: 'SLOW_START',
        serverState: 'ACKING',
        packetTitle: 'Burst: 4 Segments',
        packetSub: 'cwnd=4 MSS | ssthresh=16',
        packetKind: 'active',
        layers: [
          { title: 'Congestion Window', sub: 'cwnd = 4 MSS (2x per RTT)', state: 'active' },
          { title: 'Router Queue', sub: 'Queue depth: 35% (Healthy)', state: 'ok' }
        ],
        desc: 'Slow Start doubles cwnd every RTT as ACKs arrive cleanly: 1 -> 2 -> 4 MSS.'
      },
      {
        line: 2,
        label: '2. Queue Overflow -> Packet #6 Dropped!',
        direction: 'c2s',
        clientState: 'LOSS_DETECT',
        serverState: '3x DUP ACK',
        packetTitle: 'DROP! Seg #6 Lost',
        packetSub: 'cwnd=8 MSS | 3 Dup ACKs!',
        packetKind: 'danger',
        layers: [
          { title: 'Router Buffer Full', sub: 'Dropped Segment #6!', state: 'danger' },
          { title: '3x Duplicate ACK', sub: 'Server repeats ack=#6', state: 'warn' }
        ],
        desc: 'CONGESTION: At cwnd=8 MSS, the bottleneck router overflows and drops Seg #6. Server sends 3 duplicate ACKs!'
      },
      {
        line: 4,
        label: '3. Fast Retransmit & AIMD Recovery',
        direction: 'c2s',
        clientState: 'CONG_AVOID',
        serverState: 'RECOVERED',
        packetTitle: 'Retransmit Seg #6',
        packetSub: 'cwnd=4 -> 5 MSS (+1/RTT)',
        packetKind: 'ok',
        layers: [
          { title: 'Multiplicative Decrease', sub: 'ssthresh = 4 | cwnd = 4', state: 'ok' },
          { title: 'Additive Increase', sub: 'Linear +1 MSS per RTT', state: 'active' }
        ],
        desc: 'Client immediately retransmits Seg #6, cuts cwnd in half to 4 MSS, and grows linearly (+1 MSS/RTT) in Congestion Avoidance.'
      }
    ]
  }
};

export function summarizeNetworkStep(scenarioId, stepIdx) {
  const sc = NETWORK_SCENARIOS[scenarioId] || NETWORK_SCENARIOS.tcp_handshake;
  const clamped = Math.max(0, Math.min(stepIdx, sc.steps.length - 1));
  const st = sc.steps[clamped];
  return {
    scenarioId: sc.id,
    stepIdx: clamped,
    totalSteps: sc.steps.length,
    direction: st.direction,
    clientState: st.clientState,
    serverState: st.serverState,
    layerCount: st.layers.length,
    hasHazard: st.packetKind === 'danger',
    step: st,
    scenario: sc
  };
}



