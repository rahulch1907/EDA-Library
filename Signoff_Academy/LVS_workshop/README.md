# SENSE | Hierarchical LVS release workshop

A sensor macro has two banks, each with positive and negative lanes. A candidate stream revision changes the extraction of several devices. Your job is to locate the first point of divergence, decide which reports deserve trust and justify the release decision. Start with [the worksheet](worksheet.md) and open [the worked review](review.md) after your investigation.

The circuits, mask observations, revisions and tool-style reports are synthetic. The supplied Python program compares the text fixtures locally. No layout extraction, vendor execution, process signoff or circuit simulation is claimed.

## Run the lab

Use Python 3.9 or later from this directory. Only the standard library is needed. The commands read local files and print to the console. The `-B` option keeps the exercise folder free of Python bytecode caches.

```sh
python3 -B -m unittest -v test_triage
python3 -B triage.py clean --check-evidence
python3 -B triage.py dirty --check-evidence
python3 -B triage.py dirty --trace SENSE/XE/XM/MREAD
python3 -B triage.py clean --trace SENSE/XW/XP/XVAR/CV
python3 -B triage.py fixed --check-evidence
```

Run each command separately. A deliberately failing comparison returns code 1. Input failures return 2. A comparison with no outstanding findings returns 0.

| Fixture | Expected code | Purpose |
|---|---:|---|
| clean | 0 | Baseline including a reviewed fill device |
| dirty | 1 | Release hold and repeated faults |
| fixed | 0 | Corrected connections with a small resistance change |
| clean --strict | 1 | Control that disables the fill exemption |
| clean --layout fixed.cdl --check-evidence | 2 | Stale evidence control using a different layout |

Use `--json` for structured output, including primitive locations, the ordered pin map and ancestor bindings on both sides of each finding. `--trace` accepts a canonical device path, including a matched device. Line labels use `layout.cdl` as a role name. The actual filename appears in `layout_input`. A case name selects the default layout. Use `--layout path.cdl` for your own copy while retaining the same reference. Omit `--check-evidence` when investigating modified bytes.

## What is in the folder

| File | Use |
|---|---|
| reference.cdl | Source side at schematic revision S11 |
| clean.cdl, dirty.cdl, fixed.cdl | Extracted-side teaching decks G41, G42 and G43 |
| waivers.json | Exact added-device exception W17 |
| evidence/markers.csv | Physical observations for dirty and fixed, including well ownership |
| evidence/clean.json, evidence/dirty.json, evidence/fixed.json | Simulated reviewer summaries under two comparison policies |
| triage.py | Parser, ancestor expansion, comparison and release status |
| test_triage.py | Positive, negative and malformed-input controls |

The evidence check validates the selected case, top and SHA-256 digests of the exact reference, layout and waiver bytes. Line-ending changes alter the digests. Keep the downloaded originals intact. The check does not authenticate the report, inspect the CSV or verify the truth of the simulated observations. The tests independently check the strict summary total. The second profile is a reasoning exercise. Its configuration describes the chosen adapter policy and makes no claim about tool defaults.

## Supported CDL subset

One record per line, case-insensitive. A line starting with an asterisk after trimming is a comment. Names use English letters, digits and underscores and begin with a letter or underscore. Every cell has at least one port and one element. Every cell must be reachable from SENSE. A call must have exactly as many actual nets as the target declares. The top-level formal list must agree in order.

| Record | Supported shape and interpretation |
|---|---|
| Subcircuit | `.subckt NAME port ...` through `.ends NAME` |
| X call | `Xid actual ... TARGET`, connected by position |
| MOS | `Mid D G S B MODEL W=value L=value`, both keys required in either order |
| Bipolar | `Qid C B E SUB MODEL`, one explicit substrate terminal |
| Diode | `Did A K MODEL`, anode then cathode |
| Resistor | `Rid A B value`, ordered endpoints for this teaching comparison |
| Capacitor | `Cid G W value`, ordered gate and well in the VC model |

Positive decimal values use SI units. An optional base-ten exponent may contain one or two digits with an optional sign. The numeric portion before any suffix is limited to 18 characters. A single suffix k, u, n, p or f scales by 10³, 10⁻⁶, 10⁻⁹, 10⁻¹² or 10⁻¹⁵. Examples include `2k`, `0.8u` and `3e-14`. Width and length are metres, resistance is ohms and capacitance is farads. Comparisons use decimal arithmetic. R allows an inclusive ±1% of reference. All other values, ordered roles and model names require exact agreement after normalization.

There are no includes, global nodes, node 0, continuations, inline comments, expressions, model definitions, implicit bodies, multipliers, device merging or terminal exchange. The program rejects unknown statements and recursive calls. Expansion is limited to 64 active levels, 10,000 cell visits and 50,000 primitives. Use the supplied structural fixtures as comparison inputs only.

## Matching contract

The analyzer joins instances using stable canonical paths. Each internal net has its enclosing instance path as a prefix. One reviewed adapter, `LANE/XAD` calling `ADAPT`, may wrap `XVAR` on the way to VC. The adapter must contain that single instance, passing its formals through exactly once. The analyzer applies the real ordered mapping and drops only the extra path component. Both ancestor traces retain the original hierarchy.

Changing names, splitting elements or permuting resistor endpoints can produce differences even when an electrical graph matcher could establish equivalence. A renamed part appears as one missing and one extra device. This audit requires stable labels and cannot establish general graph equivalence. A clean result covers only the declared comparison contract. Physical mask intent, measured substrate paths and analog performance require independent review.

A waiver is considered only for an extra layout MOS. Its raw and canonical paths, model, ordered terminal nets and normalized dimensions must match the approved record. Treat the waiver file as a controlled input. Do not change its scope to make a failing case pass.

## Public background

- [KLayout on hierarchical alignment and netlist reduction](https://www.klayout.de/doc/manual/lvs_tweaks.html)
- [KLayout on comparison rules and tolerances](https://www.klayout.de/doc/manual/lvs_compare.html)
- [Netgen project on LVS setup and reports](https://github.com/RTimothyEdwards/netgen)
- [ngspice on ordered subcircuit calls](https://nmg.gitlab.io/ngspice-manual/circuitdescription/subcktsubcircuits.html)
- [GF180MCU on asymmetric LDNMOS identification](https://gf180mcu-pdk.readthedocs.io/en/latest/physical_verification/design_manual/drm_10_12_1.html)
- [GF180MCU on the high-resistance poly length definition](https://gf180mcu-pdk.readthedocs.io/en/latest/physical_verification/design_manual/drm_10_03.html)
- [SKY130 device details including varactor junction ownership](https://skywater-pdk.readthedocs.io/en/main/rules/device-details.html)

The lab borrows independent teaching concepts from these sources. Its illustrative models and numerical values do not constitute a foundry process.
