# Recover actionable waived findings

All invalid waivers are expired or out of scope. Return invalid covered findings minus already reopened findings.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (findings) = 5

An expired exception can also target the wrong hierarchy. Count each invalid-covered finding once.

## Correction

Reopen the union of invalid waiver matches and record the review owner.

After the change you should see Result (findings) = 0. Compare the two JSON files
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

Why audit waived markers when the visible result is clean?

An expired exception can also target the wrong hierarchy. Count each invalid-covered finding once. Reopen the union of invalid waiver matches and record the review owner.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    expired wrong_scope both outstanding

    tclsh check.tcl 12 6 3 10
    bash check.sh 12 6 3 10
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    (((12 + 6) - 3) - 10) = 5 findings
    (((12 + 6) - 3) - 15) = 0 findings
    (((8 + 9) - 2) - 11) = 4 findings
