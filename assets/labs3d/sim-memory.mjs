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
