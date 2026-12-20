# Runset studio · Rahul’s EDA Library V15

Open index.html and click Runset studio. The browser version works offline. No license, local server or installation is required for these training exercises.

## First assignment

Start with Calibre · SVRF and Extract transistor gates. The starter returns the union of ACTIVE and POLY. The channel model requires both layers at the same position.

1. Click Inputs to see each stream pair. Toggle one layer at a time using the legend. Hover a rectangle for its bounds in nanometres.
2. Compare Output with Target and Difference. Orange indicates excess area. Purple outlines indicate missing area. Green indicates shared area.
3. In the editor change OUT = OR ACTIVE POLY to OUT = AND ACTIVE POLY. Select Grade all or press Ctrl+Enter. All four cells should match, including an edge-only contact with zero overlap.
4. Select a test cell and inspect Layer trace. Click a layer to show that step or click a line number to edit it. Open GDS brings up the corresponding cell in the GDS viewer.
5. Change the tool profile to solve the same problem with a different notation. Each profile retains its own draft. The pass counter opens all assignments. The Solution dialog shows equivalent examples.

## Training sequence

- Start with layer mapping, gate extraction and source/drain separation. Check 10/0 against 10/1, then inspect clips and crossings.
- Qualify PMOS and NMOS gates, remove dummy geometry, inspect contact landings, recognize taps and identify unsupported vias.
- Compare widths, projected spaces and via margins across legal and illegal controls. At a strict threshold, equality passes.
- Trace a net from a seed through two metals. Finally qualify a PMOS gate before applying the channel-length check.
- Queue 12 Python labs to practice the related automation in Run center. Follow WSL_GUIDE.md for that separate workflow.

## Supported fragments

These exercises use a deliberately small teaching grammar inspired by Calibre SVRF, Pegasus PVL and IC Validator PXL. Each line is a statement. Identifiers are compared without case distinctions in this studio. Use a new output name on every definition. Numeric map IDs are local to a fragment. Bind mapped pairs before use. Ordinary // comments are ignored. A final studio probe produces OUT automatically.

SVRF example

    LAYER MAP 1 DATATYPE 0 101
    LAYER ACTIVE 101
    LAYER MAP 2 DATATYPE 0 102
    LAYER POLY 102
    OUT = AND ACTIVE POLY

PVL example

    layer_map 1 -datatype 0 101;
    layer_def ACTIVE 101;
    layer_map 2 -datatype 0 102;
    layer_def POLY 102;
    and ACTIVE POLY OUT;

PXL example

    ACTIVE = assign({{1, 0}});
    POLY = assign({{2, 0}});
    OUT = and(ACTIVE, POLY);

For union use OR, cat or or respectively. For subtraction use NOT or not with the layer to keep first. See Syntax for the full table. Standalone files are named .txt to keep training fragments distinct from production decks.

## Studio probes

The following directives are comments to external tools. Only the studio and the supplied grader interpret them. Put at most one on the final statement line. A probe defines OUT. Use integer nanometres with < or <=. Results are rectangular teaching regions.

    // @width M1 < 120
    // @space M1 < 100
    // @enclose VIA1 M1 < 40
    // @trace M1 VIA1 M2 SEED

Width selects the entire individual rectangle when its shorter side fails. Space selects gaps between facing edges with positive overlap along the other axis. Diagonal corners and notches are outside this model. Enclosure marks a cut when no one cover rectangle provides the required margin on all four sides. These three probes require separate rectangles. Trace starts on lower metal overlapping SEED, uses positive-area cut overlap with both metals, and returns reachable lower metal. Same-layer contacts need a shared edge or positive area. Corner-only contact is excluded.

## Interpreting a grade

Each assignment uses four fixed test cells. Grading checks the two directed area differences between the expected output and the submitted output, using rectangle edges on the 1 nm grid. A different expression or subdivision can pass. Equal box counts alone cannot pass a shifted output. The cells are finite examples, so a pass establishes agreement on those cases only. A missing stream pair produces an empty layer with a warning in the trace.

Inspect differences sends all nonempty differences to the PV marker map as Missing and Extra with an empty baseline. Each marker is a rectangular piece. A box count can differ from a connected-region count. Only the included flat rectangular cells are graded. You can view other GDS files in the separate GDS viewer. The assignments do not parse a full commercial rule deck or run a foundry signoff engine. Follow the installed vendor manual and authorized PDK setup for real work.

## Files and portability

Runset_Practice contains layout/training.gds with 132 cells, layout/layers.json, exercises/<id>/cells.json, each brief, starters and answers, and grade.cjs. The editor and grader use the same data as the GDS export. Names and dimensions are synthetic. Limit each fragment to 8,000 characters, 360 characters per statement and 50 layer definitions. Keep company decks out of this personal workspace.

Use Files > Export drafts before moving or updating the website. Merge drafts restores saved code and pass history. My progress also exports historical passes alongside the rest of the library but leaves fragment text out. Local browser storage depends on the browser profile, site and file path. The editor uses local storage when available. Reloading after a browser storage reset can lose drafts.

## Optional grading in Ubuntu

From Runset_Practice, with Node.js 18 or newer, run these commands independently.

    node grade.cjs --list
    node grade.cjs --self-test
    node grade.cjs gate SVRF exercises/gate/svrf/start.txt
    node grade.cjs gate SVRF exercises/gate/svrf/answer.txt
    node grade.cjs trace PVL exercises/trace/pvl/answer.txt
    node grade.cjs channel PXL exercises/channel/pxl/answer.txt

The grader prints JSON and reads the supplied fragment as text. Exit code 0 means all four cells matched, 1 means one or more failed, and 2 indicates usage or syntax errors. The starter intentionally returns 1. To grade your own file, export a fragment in Files and substitute its path in the matching command.


## Extended V15 sequence

Assignments 16–20 compare clipping, symmetric difference and three whole-rectangle selections. An AND can return a fragment. The studio selectors keep their entire first input rectangle or reject it. The union of the second layer supplies coverage. A shared edge alone has zero area.

    // @interact PIN M1
    // @inside PIN M1
    // @disjoint PIN M1

The first selects any positive overlap. The second requires full area coverage. The third selects zero overlap. Test both partial support and a split landing where two metal shapes jointly cover one pin.

Assignments 21–25 classify dual, missing and exclusive implants before applying well and dummy masks. Inspect the intermediate area for each mask. An electrical device count needs additional connectivity information.

Assignments 26–33 cover the upper via plate, single-plate fragments, complete cuts, area thresholds, clipped pins and reachability around blocked vias. Area probes compare individual input rectangles in square nanometres. The equality case in the 30000 nm² task must survive the strict comparison.

    // @area M1 < 30000

Use Compare drafts to compare actual regions in the three current profiles, including unchanged starters. The table shows missing and extra nm² against the reference and exact geometric agreement between drafts. All three can agree on the same wrong region. Grade each profile separately to record completion. Save comparison downloads the current code and comparison table. These are reduced teaching grammars. The probes are comments to vendor tools.

There are 33 exercises, 99 graded profile assignments and four cells per exercise. The bundled self-test checks 396 reference outputs and requires every starter to disagree on at least one test cell.

