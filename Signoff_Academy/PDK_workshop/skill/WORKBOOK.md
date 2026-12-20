# Programming a Rill layout PCell in SKILL

Produce a parameter table, a geometric reference, a code review and a cross-view test report. The two original SKILL files illustrate an optional Cadence implementation. They have not been run in Cadence. All calculations and comparison exercises can be completed with the Python workshop.

## 1. Establish the interface

Work in the workshop root. Run `python3 -B rill.py examples/n4.json --out first_row` and open first_row/layout.csv. The Python row is complete. The SKILL starter draws just OD and PO so you can verify one geometric dependency at a time.

| Formal | Source field | Accepted input in this exercise | Default |
|---|---|---|---|
| nf | fingers | Integer 1 through 12 | 4 |
| wNm | width | Per-finger width in integer nm | 1200 |
| lNm | length | Drawn gate length in integer nm | 180 |
| gapNm | gap | Space between gate edges in integer nm | 740 |

Use the input limits in rill.py for fault experiments. For clean designs also enforce the selected revision’s geometry rules. A value can be representable and still violate a rule. For example, lNm of 179 is representable and fails the standard gate minimum.

**Task.** A symbol from another kit reports total width 4.8 µm and four fingers. Convert it to the Rill interface. Explain what a direct 4800 nm transfer would imply.

**Check.** The required per-finger value is 4800/4 = 1200 nm. Passing 4800 for each finger would imply 19200 nm of total width and exceed the input limit. Keep multiplicity separate.

## 2. Trace the drawing helper

Read [rill180_gate.il](rill180_gate.il). A procedure receives the destination cell view explicitly. Its let block holds temporary coordinates. Arithmetic stays in nm until the conversion to layout user units. Division by 1000.0 preserves fractional micrometers. Each dbCreateRect call needs a layer and purpose pair and two corner points.

For the default case derive pitch = gap + L and end = gap + nf × pitch. The first gate starts at gap. Gate i starts at gap + i × pitch. Number gates from zero through nf − 1. The horizontal strap is separate from those vertical strips.

| Figure | Lower left in nm | Upper right in nm |
|---|---|---|
| OD | (0, 0) | (4420, 1200) |
| First gate | (740, −200) | (920, 2060) |
| Last gate | (3500, −200) | (3680, 2060) |
| Strap | (620, 1820) | (3800, 2060) |

**Task.** Filter the CSV to OD and PO. Convert these four rows to µm. Explain why using the inclusive loop bound nf creates an extra stripe.

**Check.** There is one OD and five PO figures. The last legal index is 3. At index 4 the left edge would be 4420 nm, exactly the right OD boundary, so the extra strip has no positive channel area. The strap joins the gate tops above OD and adds no channel.

## 3. Bind a scratch PCell

Read [rill180_define.il](rill180_define.il). pcDefinePCell identifies a library, cell and view and supplies typed defaults. The body passes pcCellView to the drawing helper. This keeps drawing independent of the active editor selection.

For an optional native experiment, use a disposable library named Rill180Scratch with an unused gate_study/layout target. Confirm that OD/drawing and PO/drawing exist, user units are µm and the database has 1000 units per µm. Review the source before loading it. Loading the helper defines a procedure. Loading the definition writes the PCell in that library. Never target a production library. The example has no save, deletion or cleanup routine for manually added shapes.

In a configured SKILL session with the working directory set to the workshop root, the intended load sequence is shown below. Confirm the calls with your installed release.

```lisp
load("skill/rill180_gate.il")
load("skill/rill180_define.il")
```

Place a default instance, a rotated copy and a third instance with nf set to 2. Compare local geometry before placement transforms. The two default instances have the same formal values and can share a variant. The two-finger instance needs a different generated view. Its OD end is 740 + 2 × 920 = 2580 nm.

**Task.** Draft a clean-start test. A fresh stream process must have access to the helper before evaluating a new variant. Check the library’s load configuration, including any libInit.il responsibility, and record which process loaded which helper. A personal startup file can mask a missing package dependency.

## 4. Design CDF callbacks and a batch path

Component Description Format fields can give feedback on form edits. A scripted write may bypass the form callback. Put the calculation in one shared validator and invoke it explicitly from each path. Keep the direction of derived values clear. The following is teaching pseudocode.

```text
validateAndDerive(proposed, revision)
    require integer nf in [1,12]
    require perFingerWidth >= 600
    require length >= (320 for HV, otherwise 180)
    require land >= (90 for B, otherwise 60)
    pitch = gap + length
    totalWidth = nf * perFingerWidth
    return normalized inputs, pitch, totalWidth
form edit or batch import
    compute all candidate values first
    on failure preserve committed values and report the field
    on success write only changed fields
```

**Task.** Start with 4 × 1200 nm, then set nf to 3 through the form and width to 1250 through a raw property update. Determine the discrepancy before and after revalidation.

**Check.** The form produces 3600 nm. The raw edit implies 3750 nm, so a cached total is 150 nm low. Revalidating produces 3750 nm and a second pass should write nothing. A reverse callback from totalWidth to perFingerWidth could create a dependency cycle.

## 5. Extend the geometry by one contact island

Copy the helper into a separate study file. Plan one CA and one M1 landing using the pseudocode below. Use a dedicated helper for the implant and well options. Refer to geometry() in rill.py for the complete routing convention.

```text
For each index i from 0 through nf
    x = floor(gap / 2) + i * pitch
    y = floor(width / 2)
    CA spans (x−80,y−80) through (x+80,y+80)
    half = 80 + land
    even i connects down to the source strap
    odd i connects up to the drain strap
```

**Task.** Predict the last CA, then compare with layout.csv. Repeat using a gap of 741 and an odd width of 1201. Perform integer flooring before converting to user units.

**Check.** The default last center is (4050,600) nm. Its box is (3970,520) through (4130,680). With the odd dimensions the center becomes (4054,600). Four gates create five islands. Raising land from 80 to 90 expands each M1 landing by 10 nm on both horizontal sides and leaves CA unchanged.

## 6. Review pins, bulk and release evidence

A drawing figure and a terminal are different database objects. In a full library, create or resolve each net and its terminal, bind the intended figure to a pin, and verify names against the symbol. Public Cadence examples use dbCreateNet, dbCreateTerm and dbCreatePin for those relationships. The Rill browser stream has no text or pin purpose. Its extractor uses fixed probes and an implicit common bulk.

**Task.** Build a review table for D, G, S and B. Trace the first and second MOS lines of examples/n4_extracted.sp. Compare each with the reference and repeat with dirty_open.sp.

**Check.** The second finger reverses source and drain relative to the first. Both still connect to the unordered pair D and S. The dirty first device reaches N1 and fails the diffusion check. Changing the bulk or gate should fail even if the channel dimensions remain identical.

Finish with the [negative controls](../TEST.md). Record every unsupported check, including missing native tool execution, in your qualification note. See [public references](../REFERENCES.md) for the underlying interfaces.
