# Account for changed signatures

Subtract reviewed deltas from distinct added, removed and modified cell signatures.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (cells) = 3

A changed cell with the same filename may carry a different pin order or device map.

## Correction

Compare normalized interface and device signatures for the unreviewed cells.

After the change you should see Result (cells) = 0. Compare the two JSON files
to identify which fields changed. Try a third input and record the expected result
before running the command. An exit code of zero means a calculation completed.

## Where to use it

Triage mismatches before a second layout-versus-schematic comparison. Use this check on normalized exports with reviewed
units, names and assumptions. This is a small teaching model, with synthetic
values. It cannot establish signoff or replace a tool-specific reader.

## Common errors

Match field spelling and types in the sample. Each row has fixed columns.
Use small integers in the displayed units, nonzero denominators and ordered
vectors of the illustrated length. Empty vectors may have no defined measure.
Check aggregation and corner selection before interpreting the metric.

## Interview

Which details must survive netlist normalization to make change detection useful?

A changed cell with the same filename may carry a different pin order or device map. Compare normalized interface and device signatures for the unreviewed cells.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    added removed changed explained

    tclsh check.tcl 4 2 9 12
    bash check.sh 4 2 9 12
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    (((4 + 2) + 9) - 12) = 3 cells
    (((4 + 2) + 9) - 15) = 0 cells
    (((1 + 3) + 7) - 11) = 0 cells
