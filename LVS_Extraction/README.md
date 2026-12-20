# Rahul’s EDA Library V15 · LVS extraction

## Run your first comparison

You can open the standalone index.html in a browser. No server, WSL or tool installation is needed for this exercise. To work with the loose files, extract the full ZIP into a fresh folder on the HDD. Leave the USB Ubuntu installation and existing designs in place.

1. Select LVS extraction → 1 · Reconnect the inverter output. In Trace, choose MN1 and Drain. Follow the highlighted island from DIFF through CONT to M1. Compare this with MP1.D, which reaches Y.
2. Look at the gap between the lower M1 landing and the M2 output stripe. The two metals overlap. A via is required to join them. Toggle Via under the layout to see what changes visually. Hiding a layer never changes the circuit.
3. Select Choose repair and add VIA1 at (950, 850) nm. The device count stays at two while the terminal net count drops from five to four. Undo and repeat to see why.
4. Select Verify repair → Inspect SPICE. MN1 should read “MN1 Y A VSS VSS NMOS W=320n L=100n”. Read the nets as drain, gate, source and bulk. Use Compare in PV for the separate schematic comparison.
5. Open Files to save the layout, extracted and reference netlists, or the findings graph. In findings.json, terminal indices point to nodes. Each node lists its neighbors and net. Select GDS viewer for the geometry alone.

A verified pass stays in My progress when you reset an exercise. In-progress edits are local to this browser when storage is available. Use My progress → Export backup before changing browsers. Merge backup restores completion, notes, stars and workflows. Save layout files separately to preserve the actual edits. Local imports stay in the tab.

## Practice order

- 1–3 · drain, gate, bridge. Distinguish an isolated diffusion from an undriven gate or a metal short.
- 4–5 · well, size. Trace a well tie and compare physical width with the schematic.
- 6–9 · stack, pair, length, substrate. Inspect shared diffusion, crossed input labels, shared gate length and a missing bulk connection.
- 10–12 · double, nor3, final. Repair several faults. A single cause can generate multiple findings. Recheck all terminals after each change.

Each exercise folder contains start.gds, start.json, reference.sp, repaired.gds, repaired.json and brief.txt. Try the broken layout first. The brief includes a hint and an explanation. The 12 guided assignments accept predefined geometry edits. To experiment freely, edit a copy of a JSON example and choose Open layout. Local layouts support tracing, comparison and export.

## Optional command line

From Rahul_Automation/LVS_Extraction with Node.js 18 or newer, run each command separately. No npm packages are needed.

    node extract.cjs drain/start.gds drain/reference.sp
    node extract.cjs drain/repaired.gds drain/reference.sp
    node extract.cjs drain/repaired.json drain/reference.sp --spice
    node extract.cjs final/repaired.json

The first command should exit 1 with Review. The second should exit 0 with Match. The third prints SPICE. The fourth extracts devices without a schematic. JSON output is the default. Exit 0 means Match or Extracted without local findings. Exit 1 means review or inconclusive comparison. Exit 2 indicates invalid inputs or arguments. A layout without a schematic cannot establish equivalence.

## What the extractor supports

Use a single flat cell on a 1 nm database grid. The GDS reader accepts the minimal record sequence in the examples, closed axis-aligned rectangular BOUNDARY records and M2 pin TEXT records. Hierarchy, paths, rotated gates, optional text records and arbitrary foundry layer maps are outside this exercise. Re-saving through a layout editor may introduce unsupported records. Use the companion JSON for manual edits.

| Layer / purpose | Function |
| --- | --- |
| 1/0 ACTIVE | One rectangle per separate diffusion stripe or tap |
| 2/0 POLY | Vertical gates crossing the full stripe height |
| 3/0 NWELL | Contains a PMOS stripe or N-type well tap |
| 4/0 NIMP, 5/0 PIMP | Exactly one implant covers each active stripe |
| 6/0 CONT | Diffusion, tap or POLY to M1 |
| 10/0 M1, 11/0 VIA1, 12/0 M2 | Two routing levels connected by vias |
| 12/1 TEXT | Unique pin names on M2, supplied in schematic port order |

The JSON object has a name, shapes and labels. A shape has id, integer layer and box [left, bottom, right, top]. A label has name and at [x, y]. Keep names to 31 ASCII letters, digits or underscores with a letter first. Use integer coordinates within ±1,000,000 nm. Keep inputs under 1 MB, with 1–350 rectangles, 1–32 labels and 1–32 MOS devices.

Same-layer metal, POLY and well regions connect by overlapping area or a shared edge. A corner alone is insufficient. Cuts require positive overlap on both levels. Each full crossing splits a stripe into diffusion islands. Width is ACTIVE height and length is POLY thickness along x. N+ outside NWELL forms NMOS diffusion. P+ in NWELL forms PMOS diffusion. The other combinations are taps. All substrate taps share one substrate. A source is assigned to the left island unless only the right side reaches the expected supply. The PV comparison permits source and drain interchange.

Use one flat .SUBCKT reference with matching pin order and NMOS/PMOS cards like the examples. Match covers the modeled connectivity and supported properties. No process deck, parasitic extraction, timing simulation or manufacturing signoff is performed. Only use layouts that you are authorized to process here.
