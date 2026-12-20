# Count reachable leaf calls

Count missing leaves in a regular bank with additional direct leaf calls outside the array.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (calls) = 4

A repeated block omission multiplies across the hierarchy.

## Correction

Compare expanded paths under each bank and identify the earliest absent child.

After the change you should see Result (calls) = 0. Compare the two JSON files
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

Why compare leaf paths as well as leaf totals?

A repeated block omission multiplies across the hierarchy. Compare expanded paths under each bank and identify the earliest absent child.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    banks lanes stages direct expanded

    tclsh check.tcl 3 4 2 1 21
    bash check.sh 3 4 2 1 21
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    ((((3 * 4) * 2) + 1) - 21) = 4 calls
    ((((3 * 4) * 2) + 1) - 25) = 0 calls
    ((((4 * 3) * 3) + 2) - 36) = 2 calls
