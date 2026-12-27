# Systems, DSA and SOC expansion

## Systems pilot

The [pipeline hazard lesson](../computer-systems-structure-quiz.html#module-pipeline) introduces a five-stage, in-order RISC-V teaching model. It connects to the existing [CPU lab](../labs.html#cpu3d). A search of systems quiz prompts for pipeline, forwarding and hazard found no matches. This lesson supplies supplemental practice without changing the scored bank or claiming to reproduce course slides.

The model has one-cycle IF, ID, EX, MEM and WB stages. It permits a WB write before an ID read in the same cycle. Forwarding supplies an ALU result to the next EX stage and a load result after MEM. It excludes branch penalties, structural conflicts and cache misses. The displayed CPI includes pipeline fill and drain.

The sources are [UC Berkeley CS 61C five-stage pipeline notes](https://notes.cs61c.org/content/pipeline/five-stage-pipeline/), [data hazard notes](https://notes.cs61c.org/content/pipeline-hazards/data-hazards/) and the [RISC-V RV32I specification](https://docs.riscv.org/reference/isa/unpriv/rv32.html). The ISA specifies instruction behavior; the teaching pipeline is one possible implementation.

Run `node --test scripts/systems-pipeline.test.mjs` to check the schedules, stage occupancy, zero-register handling and dependencies. Browser checks cover forwarding, playback controls, answers and the quiz timer. Course-dependent questions in the [provenance inventory](../reports/question-provenance.json) retain their existing status.

## Follow-up sequence

1. Select a memory or address-translation topic supported by public architecture documentation. State the assumed address size, page size and translation rules before adding a worked trace.
2. Connect a DSA exercise to an existing animation. Specify input constraints, expected outputs, edge cases and an independently tested reference implementation.
3. Add a defensive SOC scenario with fictional logs, a dated source for any vendor-specific behavior, and an explanation of what the evidence can establish.
4. Review each new module for source accuracy, accessibility, mobile layout and navigation before expanding the next topic.
