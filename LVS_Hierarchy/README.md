# Rahul’s EDA Library V15 · Hierarchical LVS

Open index.html and choose Hierarchical LVS. No installation is required for the browser exercises. The circuit is a two-lane buffer with four inverters. Each case starts with its own pair of synthetic netlists.

## First repair

1. Select XR below XU. It calls BUF with the ordered pins I, O, VP and VN. The first connection belongs to I.
2. Read the first row. The schematic says B and the extracted copy says A. The smaller text shows their resolved top nets, D1 and D0. Inspect parent to see how XU associates B with D1.
3. Return to XR. Choose Edit line. Replace XR A Y1 VP VN BUF with XR B Y1 VP VN BUF. Leave the left branch and the BUF definition alone.
4. Choose Check repair. A complete match checks eight transistors and eight instances including TOP. Open Files to keep a copy of the inputs and the audit JSON. Use Compare in PV for a separate flat comparison.
5. Select Next exercise. Reset exercise restores the original example without erasing a previous pass. Undo edit reverses the last applied netlist change. It runs a full comparison.

The edit simulates a fresh extraction after a fix. For real designs investigate the layout, source and setup, correct the cause, then extract and verify again. Editing a report does not correct a chip.

## Practice sequence

| Exercise | Check | What to watch |
| --- | --- | --- |
| 01 · Input | Trace D1 through XU into XR | A valid pin count can still connect the wrong signal. |
| 02 · Outputs | Separate Q0 from Q1 | Two bindings can point at a single parent net. |
| 03 · Supply | Walk from X1 to XL | Several errors can share the same parent call. |
| 04 · Order | Compare BUF declarations | An edit to one definition changes every caller. |
| 05 · Internal | Trace mid in both lanes | A private node inherits its full path. |
| 06 · Drive | Compare INV and INV2 | Identical pin lists can hide distinct device widths. |
| 07 · Bulk | Toggle the INV box | A clean boundary leaves eight devices unchecked. |
| 08 · Hidden | Verify boundary and internals separately | Inspect the device length after the output repair. |
| 09 · Missing | Restore the X2 instance inside BUF | A missing declaration affects both branches. |
| 10 · Load | Check resistance and capacitance | The table shows values in base units. |
| 11 · Rename | Contrast exact path checks with flat match | Two consistent names can represent the same connectivity. |
| 12 · Final | Follow faults from TOP to PAIR to INV | Repeat the comparison until both checks agree. |

## How to interpret the audit

The tree displays instance names followed by their cell masters. Counts refer to direct differences at that path. A change inside a reusable cell can appear at many paths. A purple inherited row means the local pin and actual name agree but the final net differs. Check the parent call first. The same private net name under two callers produces separate qualified nets.

In the Pins view, each row spans a schematic connection, a formal pin and an extracted connection. A slash in the center separates differing formal names. A slash in a resolved path separates hierarchy levels. In Devices, MOS terminals are drain, gate, source and bulk. Width and length use meters. M and NF default to one. Resistance is in ohms and capacitance in farads. Select a device name to inspect its original line.

The strict audit requires identical top and child cell names, instance paths, ordered pins, local bindings, primitive names, ordered terminals, models and parsed values. Reordering complete statements is fine. Internal renames, reversed resistor ends and harmless hierarchy changes can still produce findings. The independent PV comparison allows internal net and device renaming, with no optional reductions, MOS terminal swapping or user tolerance. A full pass requires both to match. An inconclusive comparison cannot clear an exercise.

Boxing a selected child master hides the internals at matching paths on either side. It applies to all copies. The audit keeps the boundary names, calls and ordered pins. It skips the flat comparison, counts the omitted devices and marks the result partial. Both complete definitions must be supplied because the parser still validates and expands the examples. This demonstrates coverage loss, with no support for unresolved IP or vendor black-box directives.

## Open a pair

Use small UTF-8 SPICE fragments with one unambiguous .SUBCKT root. Close each definition with .ENDS. X calls bind by position. Use explicit M, R, C and X cards, literal positive values and matching case for names. Example input follows.

    .SUBCKT INV A Y VP VN
    MP Y A VP VP PMOS W=640n L=100n
    MN Y A VN VN NMOS W=320n L=100n
    .ENDS INV
    .SUBCKT TOP IN OUT VDD VSS
    X1 IN OUT VDD VSS INV
    .ENDS TOP

The PV parser accepts numeric exponents and T, G, MEG, k, m, u, n, p or f suffixes. It rejects include files, expressions, X parameter overrides, model definitions and unsupported device cards. Up to 96 expanded instances including the root, 180 expanded devices, depth 24 and 800,000 characters per side. Only reachable devices are checked. See PV_Practice/README.md for detailed parser rules.

The local pair stays in the current tab. Save the two netlists before closing. Exercise drafts use local browser storage when available. My progress > Export backup transfers completed exercises, notes, stars and workflow selections. Individual drafts and local file contents stay separate. Use My progress > Merge backup on another drive or browser. Use only examples you are authorized to process.

## Optional command line

From Rahul_Automation/LVS_Hierarchy, use Node.js 18 or later. No packages are needed. The browser and CLI share the comparison code.

    node hierarchy.cjs 01-input/reference.sp 01-input/extracted.sp
    node hierarchy.cjs 07-bulk/reference.sp 07-bulk/extracted.sp --box INV
    node hierarchy.cjs 07-bulk/reference.sp 07-bulk/extracted.sp
    node hierarchy.cjs --regression

A normal invocation prints a JSON report. Exit 0 means a full match, 1 means differences, incomplete coverage or inconclusive results, and 2 means invalid input. The regression expects every starting pair to differ in its strict audit, checks the expected flat result and compares each reference with itself. Keep the original case folders intact and work on copies.

For Python, choose Queue 8 Python labs at the bottom of the workbench. Run center can export a portable job, or use the existing WSL launcher from the full archive. The eight checks work on compact JSON inputs. Run both versions of a lab and inspect what changed before trying your own inputs.

The examples teach diagnosis and automation. They have no foundry or commercial signoff qualification.
