# Find unexpected roots

Count extra roots after excluding named test roots. Called is the number of distinct defined masters referenced by another cell.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (roots) = 2

Unreferenced wrappers can make automatic root selection ambiguous.

## Correction

Bind the intended top explicitly and investigate the orphan wrappers.

After the change you should see Result (roots) = 0. Compare the two JSON files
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

Why might automatic top inference choose the wrong circuit?

Unreferenced wrappers can make automatic root selection ambiguous. Bind the intended top explicitly and investigate the orphan wrappers.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    defined called test_roots intended

    tclsh check.tcl 34 28 3 1
    bash check.sh 34 28 3 1
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    (((34 - 28) - 3) - 1) = 2 roots
    (((34 - 30) - 3) - 1) = 0 roots
    (((50 - 44) - 4) - 1) = 1 roots
