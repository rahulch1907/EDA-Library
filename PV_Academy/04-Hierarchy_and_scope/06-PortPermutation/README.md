# Localize a repeated pin swap

Each known pairwise swap moves two positions. Return the number of mismatches beyond the known swaps and other explained positions.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (bindings) = 4

A count larger than twice the number of swapped calls points to additional binding errors.

## Correction

Reconstruct the permutation at the header and compare remaining positions by name.

After the change you should see Result (bindings) = 0. Compare the two JSON files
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

Why is a pair swap different from two missing pins?

A count larger than twice the number of swapped calls points to additional binding errors. Reconstruct the permutation at the header and compare remaining positions by name.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    swapped_calls other_positions mismatched

    tclsh check.tcl 9 1 23
    bash check.sh 9 1 23
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    ((23 - (2 * 9)) - 1) = 4 bindings
    ((19 - (2 * 9)) - 1) = 0 bindings
    ((19 - (2 * 8)) - 3) = 0 bindings
