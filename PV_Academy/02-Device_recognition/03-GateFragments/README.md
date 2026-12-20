# Join gate fragments by evidence

Each accepted join connects two previously separate components. Calculate final components minus the intended gate count.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (pieces) = 2

A split boundary leaves extra gate components even with the right total area.

## Correction

Review each missing join against connectivity and cell boundaries.

After the change you should see Result (pieces) = 0. Compare the two JSON files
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

Why count successful component joins instead of every touching pair?

A split boundary leaves extra gate components even with the right total area. Review each missing join against connectivity and cell boundaries.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    pieces accepted_joins expected

    tclsh check.tcl 43 9 32
    bash check.sh 43 9 32
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    ((43 - 9) - 32) = 2 pieces
    ((43 - 11) - 32) = 0 pieces
    ((71 - 7) - 64) = 0 pieces
