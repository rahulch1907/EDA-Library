# Reconstruct a mixed-width bank

Calculate actual minus target width for wide center fingers and narrower edge fingers.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (nm) = -20

A uniform-width assumption loses the distinct geometry at both outer channels.

## Correction

Inspect the edge dimensions on the source drawing and normalize per-finger widths.

After the change you should see Result (nm) = 0. Compare the two JSON files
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

Why can the count of fingers agree while W still differs?

A uniform-width assumption loses the distinct geometry at both outer channels. Inspect the edge dimensions on the source drawing and normalize per-finger widths.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    full_fingers full_nm edge_fingers edge_nm target

    tclsh check.tcl 4 200 2 90 1000
    bash check.sh 4 200 2 90 1000
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    (((4 * 200) + (2 * 90)) - 1000) = -20 nm
    (((4 * 200) + (2 * 100)) - 1000) = 0 nm
    (((6 * 120) + (2 * 80)) - 850) = 30 nm
