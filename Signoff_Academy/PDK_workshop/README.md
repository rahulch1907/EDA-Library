# Rill 180 PDK workshop

Build a four-finger transistor, check its physical and electrical views independently, then migrate it to a tighter rule revision. Rill 180 is fictional. The dimensions, model coefficients and acceptance limits are teaching data. This package has no foundry qualification.

## Start offline

Use Python 3.9 or newer with its standard library. Open a terminal in this folder. Substitute `python` or `py -3` for `python3` as appropriate.

```sh
python3 -B test_rill.py
python3 -B rill.py examples/n4.json --gds examples/n4.gds --spice examples/n4_extracted.sp --out run_n4
python3 -B rill.py examples/p3.json --out run_p3
```

The tests use temporary directories. Each build needs a fresh output path. The first example should report 21 rectangles, a 920 nm pitch and zero differences. The second builds a three-finger PHV device with revision B geometry, 1060 nm pitch and the slow model section.

Read [the SKILL workbook](skill/WORKBOOK.md) next. The core exercises work without a Cadence installation. [The test guide](TEST.md) includes faults and expected diagnoses.

## Build the kit from its source views

| Step | Input | Decision to verify |
|---|---|---|
| 1. Define the process | `kit/rill.tech.json` | One database unit is 1 nm. One user unit is 1000 nm. Each geometry revision overlays only its changed rules. |
| 2. Bind stream records | `kit/stream.csv` | Each drawing layer has a unique GDS boundary key on datatype zero. The palette is independent of the stream key. |
| 3. Define device interfaces | `kit/symbols.json` | Match implant, well and oxide options to a model family. Preserve D G S B terminal order and per-finger width. |
| 4. Supply model sections | `kit/models.lib` | Both tt and slow supply NMOS, PMOS, NHV and PHV. These illustrative Level 1 cards have no silicon fit. |
| 5. Instantiate a row | `examples/n4.json` or `examples/p3.json` | Choose the rule revision and model section independently. Enter integer dimensions in nm. |
| 6. Check agreement | `rill.py` and `views.py` | Check map and symbol bindings, model coverage, row dimensions and any external files passed on the command line. |

The JSON and CSV files define the workshop’s own formats. For an editor implementation, create the corresponding drawing layer and purpose pairs in a dedicated training technology library. The scripts generate a KLayout layer-properties file for display. They do not compile a Cadence technology database.

### Layer and rule contract

| Layer | GDS layer/type | Role |
|---|---|---|
| NW | 1/0 | N-well for P devices |
| OD | 2/0 | Active rectangle |
| NP, PP | 3/0, 4/0 | Select N or P implant |
| PO | 5/0 | Vertical gate stripes and common strap |
| HV | 6/0 | Long-channel option |
| CA | 8/0 | Diffusion to M1 contact |
| M1 | 10/0 | Source and drain routing |
| V1 | 11/0 | M1 to M2 cut |
| M2 | 12/0 | Drain access |

Standard and HV minimum lengths are 180 and 320 nm. The OD height minimum is 600 nm. Each 160 nm square contact needs 80 nm of diffusion enclosure. An M1 landing extends beyond each side of CA by at least 60 nm under A or 90 nm under B. Disconnected M1 components require a Euclidean gap of 220 nm under A or 250 nm under B. All minima accept equality. The JSON records the other enclosures and exact cut sizes.

The row has a single OD and vertical gates. NP outside NW selects an N device. PP inside NW selects a P device. A complete HV marker selects NHV or PHV. Alternating diffusion islands connect to source and drain straps. The browser probes S on M1, G on PO and D on M2. B is implicit. The subcircuit exposes all four terminals.

## Read the generated views

| Output | What to inspect |
|---|---|
| `manifest.json` | Inputs, kit release, effective rules, pitch and aggregate width |
| `layout.csv` | Every expected rectangle with stream key and bounding box in integer nm |
| `rill.lyp` | Display colors and layer sources for KLayout |
| `rill.sp` | One reference MOS primitive per finger |
| `models.lib` | Local copy of the teaching model library |
| `op.cir` | Optional operating-point deck with an explicit section and bulk tied to source |

For an optional simulator check, enter the output folder and run `ngspice -b op.cir` with a separately installed ngspice. Inspect the selected section and device bias. The offline Python tests inspect file structure and bindings only. The simulator deck, KLayout display and Cadence samples have not been executed in their native applications.

## Compare a browser export

Choose the same configuration in the browser. Export the RILL stream, reference and extracted SPICE files. Replace these example filenames with the paths to your own exports.

```sh
python3 -B rill.py examples/n4.json --gds row.gds --spice reference.sp --spice extracted.sp
```

The included n4.gds and n4_extracted.sp are baseline outputs from the Rill browser generator. The Python code independently derives the expected rectangle list. A matching stream requires the same multiset of rectangles, including duplicates. Equivalent polygon decompositions can therefore differ. The reader accepts the browser’s single flat RILL cell, closed rectangular boundaries, known layers, datatype zero and 1 nm units. It rejects unsupported records, more than 200 boundaries, files over 64 KiB and coordinates with magnitude at least 1 mm.

The SPICE reader accepts the browser’s simple RILL subcircuit with integer W and L in nanometers. It permits swapping source and drain on each finger. The subcircuit port order, gate, bulk, model, finger count and widths and lengths must agree. The checker neither extracts a circuit from arbitrary GDS nor evaluates general SPICE expressions. Without external files a pass covers generated views alone. A matching stream and netlist still require separate circuit and fabrication review.
