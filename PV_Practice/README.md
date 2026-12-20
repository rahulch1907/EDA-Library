# PV studio · Rahul’s EDA Library V15

Double-click index.html and choose PV studio. No installation is needed for the browser exercises. Keep the extracted Rahul_Automation folder on the HDD. Leave the USB Ubuntu installation and PDKs in place. Use a fresh folder so V6 stays available.

## First exercise · find an open

1. Open LVS comparison and choose Open drain. The schematic connects both drains to Y. The extracted PMOS drain lands on stub.
2. In Findings, compare MP.D with MN.D and click Inspect source. The first MOS terminal is the drain. On the extracted MP line change only stub to Y. Click Compare netlists. You should see Match.
3. Reset exercise under Diagnosis and repair. Open GDS to examine the missing via reference. In real work check the physical connection and rerun extraction after repairing the design. Editing a report cannot repair layout.
4. Try Shorted gate and Wrong bulk tie. A misplaced terminal can split one net and join another at the same time. Inspect the connected terminals before deciding on the physical cause.
5. In MOS width drift, compare X1/MP and M31. Open Hierarchy to check formal-to-actual pin bindings. Inspect Reductions in Parallel MOS bank. Disable the parallel option and compare again.
6. Run Regression. Seven original pairs have planted faults and three should match. All ten corrected pairs should match. Regression uses the shipped examples. Your own drafts remain separate.

## What LVS comparison checks

Use small UTF-8 SPICE or CDL-style circuit fragments. The comparison checks two netlists. It does not extract connectivity from GDS. The two inverter overlays are supplied teaching illustrations. No local netlist is matched to geometry automatically.

- Supported cards include .SUBCKT, .ENDS, .END, .GLOBAL, M, R, C and X. Use an asterisk for title/comment lines. A leading + continues the previous card. Semicolon or a whitespace-delimited dollar sign starts an inline comment. Use simple identifiers. Names are case-sensitive. Statement and property keywords ignore case.
- Example MOS card is MP Y A VP VP PMOS W=2u L=150n M=1 NF=1. Terminals are drain, gate, source and bulk. R and C take two nodes and a positive resistance in ohms or capacitance in farads. Values accept decimal and scientific notation, T, G, MEG, k, m, u, n, p and f. M as a value suffix means milli. Use SI units with suffixes or bare values in base units.
- Declare an interface such as .SUBCKT INV A Y VP VN and close with .ENDS INV. Call it with X1 in mid vdd vss INV or X1 in mid vdd vss / INV. Bindings follow pin order. Specify top names when there are multiple roots. Only reachable devices are expanded. Ordered external pin names must agree. Node 0 and used global names are anchors. Without explicit pins, all other flat nets can be renamed. A flat match alone does not establish external connectivity.
- Unsupported constructs include includes, model definitions, library resolution, expressions, X overrides, black boxes, devices beyond M/R/C and foundry-specific parameters. Extract a complete, self-contained example using an approved workflow. Do not remove parameters just to obtain a match.
- The matcher seeks a one-to-one device and net correspondence. Internal net names and device order may change. R and C ends are reversible. Opt in to MOS drain/source swapping only for symmetric models. Gates and bulk are ordered. W, L, R and C use schematic-relative percentage tolerance from 0 to 10. Comparisons account for numerical rounding. Model, M and NF remain exact after any selected reduction.
- Parallel reduction adds capacitor values and reciprocal resistor values. For MOS devices it treats W as total width per copy, multiplies W by M, sets M to one, then adds widths for equal oriented terminals, model, exact L and NF. NF is a separate property. Series reduction combines only resistors through a private node with exactly two ends and distinct outer nodes. No series MOS equivalence is assumed.
- If properties prevent a strict match, a topology-only mapping can expose value changes. Symmetric circuits may admit multiple mappings. When topology differs, open and short suggestions use shared instance paths and pin names. They are debugging leads. Inspect the hierarchy and extraction before acting.
- Limits per side are 800,000 characters, 180 expanded devices, 1,200 expanded cells including top, and depth 24. A search budget of 180,000 candidate attempts can produce Inconclusive. Retry a smaller cell. The browser and optional CLI share the same engine.

## DRC markers

Load a baseline and a current file. For one current file use Empty baseline. The CSV example gives 12 current boxes, 9 new, 3 existing and 2 removed. Select M1 and focus the cluster. Change the gap from 50 to 0 nm to separate nearby markers. Click the table IDs to inspect overlapping boxes. The example overlay and rule names are synthetic.

Use this unquoted CSV with simple cell, rule and layer names and coordinates in nm.

    cell,rule,layer,x1_nm,y1_nm,x2_nm,y2_nm
    INV_VIA,VIA1.E.2,VIA1,674,679,736,731

Basic ASCII RDB supports a top name and database units per micrometre, a rule name, stored count, original count and header line count, followed by header lines and simple p or e records. See markers/polygons.rdb. A polygon record has vertex pairs. An edge record has endpoint quadruples. Coordinates are converted to nm and reduced to bounding boxes. The layer is unspecified. Hierarchy transforms, properties, binary formats and native result databases require separate export.

Use the same cell, layer, rule names, scope and coordinate frame for both runs. Exact bounds and duplicate multiplicity determine the diff. Moving a box produces a removed and a new record. Removed does not establish that the design was fixed. Clusters use the minimum Euclidean gap between bounding boxes and transitive grouping within a cell, layer and rule. The gap applies to grouping only. Each input is limited to 2,500 markers and 2 million characters. Current CSV exports live boxes only. JSON includes the changes and warnings.

## Report review

Load a plain-text summary or try the original synthetic Calibre, IC Validator and Pegasus examples. The tool label comes from keywords or a manual choice. All labels share a keyword scanner. Click a line to inspect its context. Counts mark matching lines, and trailing numeric hints may overlap. Warnings, skipped comparisons, partial output, zero counts and unrecognized formats require manual review. The tool never certifies a pass. The first 1,000 hits with up to 600 characters each appear in the result. Input is limited to 2 million characters.

Use public or permitted examples. The studio analyzes input in browser memory. Export any findings or edited files before closing or reloading. JSON output can include net names, properties or excerpts. Handle exports accordingly. Use the qualified tool and full rule deck for production signoff.

## Optional local command line

From PV_Practice, with Node.js 18 or later, run any command below. No external modules are required. The runner accepts files up to 2 MB each, subject to the engine limits above.

    node pv_check.cjs --self-test
    node pv_check.cjs compare cases/open/left.sp cases/open/right.sp
    node pv_check.cjs compare cases/open/left.sp cases/open/fixed.sp
    node pv_check.cjs compare cases/series/left.sp cases/series/right.sp --parallel --series
    node pv_check.cjs compare cases/width/left.sp cases/width/right.sp --left-top=BUF --right-top=BUF --tol=1
    node pv_check.cjs compare cases/swap/left.sp cases/swap/right.sp --swap
    node pv_check.cjs drc markers/baseline.csv markers/current.csv 50
    node pv_check.cjs report reports/ICV.txt ICV

JSON goes to standard output. Code 2 signals invalid input. Code 1 signals a mismatch, inconclusive comparison, failed self-test, live DRC boxes or a DRC warning. A report exit code of 0 only means the text was processed. For the separate Python exercises use Queue 12 exercises and follow Run center.

