# C and C++ curriculum expansion

## Coverage and priorities

The C/C++ bank contains 1,095 questions. Its category labels include 84 OOP, 20 Memory Management, 25 Pointers & References, 81 Templates, 137 STL & Standard Library, 38 Exception Handling, 33 Multithreading and 187 Modern C++ questions. These are category counts, not counts of independently verified claims.

A search for RAII, unique_ptr, shared_ptr, weak_ptr or lifetime in question prompts finds 13 items. This narrow search misses questions that teach the same concepts using other wording. The existing memory, OOP and template labs provide useful visual examples. The first module adds a connected explanation and worked programs alongside them.

| Priority | Topic | Existing material | Proposed next work |
| --- | --- | --- | --- |
| 1 | Object lifetime and ownership | Memory and OOP labs, memory and pointer questions | Pilot module delivered in [the C/C++ quiz](../cpp-questions.html#module-ownership) |
| 2 | Const correctness | Pointer, OOP and template questions | Module delivered in [the C/C++ quiz](../cpp-questions.html#module-const) |
| 3 | Templates and deduction | Template questions and template lab | Module delivered in [the C/C++ quiz](../cpp-questions.html#module-templates) |
| 4 | Standard algorithms | STL questions and DSA sorting chapters | Module delivered in [the C/C++ quiz](../cpp-questions.html#module-algorithms) |
| 5 | Error handling | Exception questions and the ownership module | Module delivered in [the C/C++ quiz](../cpp-questions.html#module-errors) |
| 6 | Concurrency | Multithreading questions and concurrency lab | Module delivered in [the C/C++ quiz](../cpp-questions.html#module-concurrency) |
| 7 | Language versions | Modern C++ questions and C++20/23 lab | Module delivered in [the C/C++ quiz](../cpp-questions.html#module-versions) |

Review the bank and existing labs again before each module. Priorities reflect the value of connecting concepts across modules and the availability of examples for practice.

## Ownership pilot

The C++17 module covers object lifetime, RAII during exception unwinding, exclusive and shared ownership, and non-owning views. Four exercises give feedback for each choice. The three complete programs demonstrate return by value, cleanup during unwinding and transfer of a unique pointer. The module links to the memory and object model labs and to memory practice.

The explanations reference the N4659 C++17 working draft sections on [object lifetime](https://timsong-cpp.github.io/cppwp/n4659/basic.life), [destructors](https://timsong-cpp.github.io/cppwp/n4659/class.dtor), [exception unwinding](https://timsong-cpp.github.io/cppwp/n4659/except.ctor), [unique pointers](https://timsong-cpp.github.io/cppwp/n4659/unique.ptr), [shared pointers](https://timsong-cpp.github.io/cppwp/n4659/util.smartptr.shared) and [weak pointers](https://timsong-cpp.github.io/cppwp/n4659/util.smartptr.weak). The C allocation note uses the [C free reference](https://en.cppreference.com/c/memory/free).

Run `npm run audit:cpp-module` with GCC or Clang available as `g++` or the executable specified by `CXX`. The audit compiles and runs the displayed programs in C++17 mode, checks their output and checks that copying a unique pointer fails to compile. It records source fingerprints and results in [cpp-ownership-audit.json](../reports/cpp-ownership-audit.json). The Node test suite checks those fingerprints without requiring a compiler.

Module exercises are separate from the 1,095-question bank and do not affect quiz scores. Their answers are kept only while the page is open. The existing question provenance inventory remains unchanged.

## Const correctness module

The C++17 lesson covers const access paths, pointer qualification, const member overloads, `mutable` bookkeeping, `constexpr`, and the risks of modifying an originally const object. It includes a C17 comparison, three complete programs and five exercises with feedback for each choice.

The lesson links to the N4659 working draft sections on [CV qualifiers](https://timsong-cpp.github.io/cppwp/n4659/dcl.type.cv), [pointers](https://timsong-cpp.github.io/cppwp/n4659/dcl.ptr), [references](https://timsong-cpp.github.io/cppwp/n4659/dcl.ref), [the this pointer](https://timsong-cpp.github.io/cppwp/n4659/class.this) and [constexpr](https://timsong-cpp.github.io/cppwp/n4659/dcl.constexpr). The [C const reference](https://en.cppreference.com/c/language/const) documents the language comparison.

Run `npm run audit:cpp-const` to compile and run the displayed examples and check four expected compilation failures. The [const audit report](../reports/cpp-const-audit.json) records the compiler and source fingerprints. The Node test suite checks the report without requiring a compiler.

## Templates and deduction module

The C++17 lesson covers function and class templates, explicit arguments, value and reference deduction, `auto`, `decltype`, deduction guides, overload selection and forwarding. Four programs, five feedback-based exercises and a step-by-step deduction visualization connect to the existing template lab and question bank.

The explanations reference the N4659 working draft sections on [call deduction](https://timsong-cpp.github.io/cppwp/n4659/temp.deduct.call), [explicit arguments](https://timsong-cpp.github.io/cppwp/n4659/temp.arg.explicit), [placeholder types](https://timsong-cpp.github.io/cppwp/n4659/dcl.spec.auto), [decltype](https://timsong-cpp.github.io/cppwp/n4659/dcl.type.simple), [deduction guides](https://timsong-cpp.github.io/cppwp/n4659/temp.deduct.guide), [overload selection](https://timsong-cpp.github.io/cppwp/n4659/over.match.best) and [forwarding](https://timsong-cpp.github.io/cppwp/n4659/forward).

Run `npm run audit:cpp-templates` to compile and run the displayed programs and check three expected compilation failures. The [template audit report](../reports/cpp-templates-audit.json) records the results and source fingerprints. The visualization presents four curated deduction cases and does not compile arbitrary input.

## Standard algorithms module

The C++17 lesson covers half-open ranges, iterator requirements, strict weak ordering, stable sorting, binary search, erase-remove and vector iterator invalidation. Four programs and five exercises accompany three visual traces. The sorting trace demonstrates adjacent swaps and makes no claim about the implementation of `std::sort`. The removal trace marks the unspecified tail before erasure.

The lesson references the N4659 working draft sections on [iterators](https://timsong-cpp.github.io/cppwp/n4659/iterator.requirements), [ordering](https://timsong-cpp.github.io/cppwp/n4659/alg.sorting), [sort](https://timsong-cpp.github.io/cppwp/n4659/alg.sort), [lower bound](https://timsong-cpp.github.io/cppwp/n4659/lower.bound), [remove](https://timsong-cpp.github.io/cppwp/n4659/alg.remove) and [vector modifiers](https://timsong-cpp.github.io/cppwp/n4659/vector.modifiers).

Run `npm run audit:cpp-algorithms` to compile and run the examples and check two expected compilation failures. The [algorithm audit report](../reports/cpp-algorithms-audit.json) records compiler results and source fingerprints. Node tests check the report and trace results.

## Error handling and exception safety module

The C++17 lesson covers propagation, stack unwinding, RAII cleanup, rethrowing, the basic and strong guarantees, `noexcept`, termination and C-style error results. Five programs and five exercises accompany three call-stack traces. The traces show a simplified program with guards in the outer and inner calls.

The lesson references the N4659 working draft sections on [throwing](https://timsong-cpp.github.io/cppwp/n4659/except.throw), [unwinding](https://timsong-cpp.github.io/cppwp/n4659/except.ctor), [handlers](https://timsong-cpp.github.io/cppwp/n4659/except.handle), [exception specifications](https://timsong-cpp.github.io/cppwp/n4659/except.spec) and [termination](https://timsong-cpp.github.io/cppwp/n4659/except.terminate). The C references cover [errno](https://en.cppreference.com/c/error/errno) and [strtol](https://en.cppreference.com/c/string/byte/strtol).

Run `npm run audit:cpp-errors` to compile and run the programs and check an expected compilation failure. The [error-handling audit report](../reports/cpp-errors-audit.json) records source fingerprints and results. The `noexcept` example runs in a child process with a custom termination handler and is expected to exit with status 77.

## Concurrency and thread safety module

The C++17 lesson covers thread lifetime, joining guards, data races, mutexes, relaxed atomic counters, condition-variable predicates and acquiring multiple locks. Five programs and five exercises accompany three shared-state traces. The unsynchronized trace illustrates a lost update and explicitly notes that a C++ data race has undefined behavior.

The lesson references the N4659 working draft sections on [data races](https://timsong-cpp.github.io/cppwp/n4659/intro.races), [threads](https://timsong-cpp.github.io/cppwp/n4659/thread.thread.class), [mutexes](https://timsong-cpp.github.io/cppwp/n4659/thread.mutex.requirements), [condition variables](https://timsong-cpp.github.io/cppwp/n4659/thread.condition.condvar) and [atomic ordering](https://timsong-cpp.github.io/cppwp/n4659/atomics.order).

Run `npm run audit:cpp-concurrency` with GCC or Clang and thread support. The audit uses `-pthread`, checks deterministic results after joining and verifies that copying a thread is rejected. The [concurrency audit report](../reports/cpp-concurrency-audit.json) records source fingerprints and results. The visual traces are illustrative schedules.

## Language versions module

The lesson separates C++17 structured bindings and optional values, C++20 concepts, ranges, spans, joining threads and coroutines, and C++23 expected values. Its feature explorer shows the standard in which each listed feature was introduced. The explorer describes the standard, while actual availability depends on the compiler and library.

The lesson links to the N4659 working draft sections on [structured bindings](https://timsong-cpp.github.io/cppwp/n4659/dcl.struct.bind) and [optional](https://timsong-cpp.github.io/cppwp/n4659/optional), N4861 sections on [concepts](https://timsong-cpp.github.io/cppwp/n4861/temp.concept), [ranges](https://timsong-cpp.github.io/cppwp/n4861/ranges), [span](https://timsong-cpp.github.io/cppwp/n4861/views.span), [joining threads](https://timsong-cpp.github.io/cppwp/n4861/thread.jthread.class) and [coroutines](https://timsong-cpp.github.io/cppwp/n4861/dcl.fct.def.coroutine), and N4950 sections on [expected](https://timsong-cpp.github.io/cppwp/n4950/expected) and [feature-test macros](https://timsong-cpp.github.io/cppwp/n4950/version.syn).

Run `npm run audit:cpp-versions` with GCC or Clang, thread support and a C++23 library providing `std::expected`. The audit checks `__cplusplus` in each language mode, compiles and runs five programs in their assigned modes, and checks two expected compilation failures in older modes. The [version audit report](../reports/cpp-versions-audit.json) records the compiler and source fingerprints.
