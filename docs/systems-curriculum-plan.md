# Systems, DSA and SOC expansion

## Systems pilot

The [pipeline hazard lesson](../computer-systems-structure-quiz.html#module-pipeline) introduces a five-stage, in-order RISC-V teaching model. It connects to the existing [CPU lab](../labs.html#cpu3d). A search of systems quiz prompts for pipeline, forwarding and hazard found no matches. This lesson supplies supplemental practice without changing the scored bank or claiming to reproduce course slides.

The model has one-cycle IF, ID, EX, MEM and WB stages. It permits a WB write before an ID read in the same cycle. Forwarding supplies an ALU result to the next EX stage and a load result after MEM. It excludes branch penalties, structural conflicts and cache misses. The displayed CPI includes pipeline fill and drain.

The sources are [UC Berkeley CS 61C five-stage pipeline notes](https://notes.cs61c.org/content/pipeline/five-stage-pipeline/), [data hazard notes](https://notes.cs61c.org/content/pipeline-hazards/data-hazards/) and the [RISC-V RV32I specification](https://docs.riscv.org/reference/isa/unpriv/rv32.html). The ISA specifies instruction behavior; the teaching pipeline is one possible implementation.

Run `node --test scripts/systems-pipeline.test.mjs` to check the schedules, stage occupancy, zero-register handling and dependencies. Browser checks cover forwarding, playback controls, answers and the quiz timer. Course-dependent questions in the [provenance inventory](../reports/question-provenance.json) retain their existing status.

## Virtual memory lesson

The [address translation lab](../computer-systems-structure-quiz.html#module-vm) traces a 16-bit virtual address through an 8-bit VPN and 8-bit offset. A fixed page table supplies a 6-bit PPN and write permission. The physical address combines the PPN with the unchanged offset.

The two-entry, fully associative TLB uses least-recently-used replacement. Successful translations fill or refresh it. Unmapped pages and denied writes leave it unchanged. The model omits multi-level walks, process identifiers, instruction permissions, operating system fault handling and architecture-specific behavior. It illustrates the distinction between a TLB miss and a fault.

The [CS 61C address translation](https://notes.cs61c.org/content/vm/address-translation/) and [TLB notes](https://notes.cs61c.org/content/vm/tlb/) explain the core mechanisms. The [MIT xv6 book](https://pdos.csail.mit.edu/6.1810/2025/xv6/book-riscv-rev5.pdf), chapters 3 and 4, provides a real RISC-V example.

Run `node --test scripts/systems-vm.test.mjs` to verify address formation, cache ordering, faults and input boundaries. Browser checks cover trace controls, reduced motion, exercises and the shared study timer.

## DSA pattern matching exercise

The [guided KMP exercise](../dsa.html#kmp-practice) connects the existing pattern-matching animation to input constraints, algorithm selection and complexity. Learners predict every starting index, including overlaps, before inspecting a fallback. Text accepts up to 32 ASCII letters or digits and the pattern accepts 1 to 12. Matching is case-sensitive.

The exercise checks predictions with an independent direct search. The animation uses the existing KMP implementation. Tests compare both on all binary-alphabet texts up to length 6 and nonempty patterns up to length 4, and check LPS values against the prefix and suffix definition. The direct search can take O(nm) time. KMP takes O(n + m) time and O(m) auxiliary space for the LPS table, excluding output and visualization frames.

The [University of Texas KMP notes](https://www.cs.utexas.edu/~misra/Notes.dir/KMP.pdf) support the algorithm explanation. Run `node --test scripts/dsa-kmp-exercise.test.mjs` for the reference and trace checks.

## Defensive SOC investigation

The [guided investigation](../soc_analyst_guide.html#soc-investigation) presents eight fictional, normalized records in three stages. Learners distinguish failed authentication, a correlated successful session and evidence of possible unauthorized use. Each stage checks an evidence conclusion and a response decision.

The scenario assumes synchronized UTC timestamps and reliable session identifiers. A user denial and document reads support escalation under the exercise policy. The records cannot identify the operator or establish that data left the environment. The final summary calls for preserving evidence, scoping activity and requesting authorized session containment. Progress lasts until the page is reloaded or the case is restarted.

The guidance draws on [NIST SP 800-61 Rev. 3, April 2025](https://csrc.nist.gov/pubs/sp/800/61/r3/final) and [ASD ACSC and partners’ event logging guidance, August 2024](https://www.cyber.gov.au/publication/best-practices-for-event-logging-and-threat-detection). The exercise uses no vendor-specific event schema. Run `node --test scripts/soc-investigation.test.mjs` to check the timeline and decision logic.

## Follow-up sequence

1. Review each new module for source accuracy, accessibility, mobile layout and navigation before expanding the next topic.
2. Begin roadmap step 9 by inventorying existing labs and selecting a prototype with a distinct learning objective.
