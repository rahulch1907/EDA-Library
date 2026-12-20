# Qualification notebook

Run from the workshop root with Python 3.9 or newer. The return codes distinguish a clean comparison (0), a rule violation or cross-view difference (1) and an invalid or unsupported input (2).

```sh
python3 -B test_rill.py
```

Eight test methods exercise clean exports, model and revision boundaries, metal connectivity, parameter validation, SPICE faults, rejected streams, corrupted library entries and CLI output. The length sweep covers 4 device types × 2 revisions × 3 finger counts × 3 lengths. The tests create temporary output folders and require no optional tools.

## Reproduce the faults

Each of these commands should exit with code 1. Run them individually.

```sh
python3 -B rill.py examples/dirty_land.json
python3 -B rill.py --spice examples/dirty_open.sp
python3 -B rill.py --spice examples/dirty_order.sp
```

| Stimulus | Expected first evidence | What to inspect |
|---|---|---|
| Revision B, 80 nm landing | Five CA_M1 markers indexed 0 through 4 | Four gates create five contacted islands. Every landing is 10 nm short. |
| First contact open | DIFFUSION M1 | In this SPICE diagnostic M1 is a transistor instance. Its source reaches local N1. |
| Subcircuit order changed | PORT_ORDER | The primitive rows still match. Positional calls at the boundary would exchange D and G. |

For a parser control, run `python3 -B rill.py --gds examples/n4.json`. Expect REJECT and code 2. A parser rejection gives no layout verdict.

## Repair and retest

1. Copy dirty_land.json to a new input and change land to 90. Run the repaired configuration without the old GDS. Expect zero geometry markers.
2. Compare the repaired input with examples/n4.gds. The old stream should disagree on five old and five new M1 rectangles. The four transistor dimensions have stayed constant. Verify that the original extracted SPICE still agrees.
3. Generate a matching new stream in the browser. Check it against the repaired configuration. Record the revision and the exact filenames.
4. Change the standard length to 179, 180 and 181 on separate inputs. Expect four GATE_L markers only at 179. Repeat for PHV around 320 using p3.json. The three-finger row should flag three gates at 319.
5. Create a separate browser fault with the first CA missing. Keep the original reference input and compare its stream and extracted netlist together. For n4 the absent CA spans (290,520) through (450,680) nm. An open device terminal should accompany the missing shape.

Save the input, manifest, received views, command, exit code, first diagnostic, hypothesis and evidence after repair. A configuration controls the gate count, model and expected geometry. Editing it to match an unintended failure can mask the defect.
