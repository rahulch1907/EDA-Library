# Estimate truncated leaf coverage

Each frontier call has a fixed number of children and leaves per child. Count leaves that were not visited.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (leaves) = 12

A shallow walk can drop complete families of descendant devices.

## Correction

Compare the configured traversal depth with the deepest reachable branch.

After the change you should see Result (leaves) = 0. Compare the two JSON files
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

Which coverage number exposes an early hierarchy cutoff?

A shallow walk can drop complete families of descendant devices. Compare the configured traversal depth with the deepest reachable branch.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    frontier children leaves_per_child visited

    tclsh check.tcl 5 3 4 48
    bash check.sh 5 3 4 48
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    (((5 * 3) * 4) - 48) = 12 leaves
    (((5 * 3) * 4) - 60) = 0 leaves
    (((4 * 4) * 3) - 40) = 8 leaves
