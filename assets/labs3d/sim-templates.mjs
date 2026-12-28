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
      'template <typename T> struct Box { T value; };',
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
