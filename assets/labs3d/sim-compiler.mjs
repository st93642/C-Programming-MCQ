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
