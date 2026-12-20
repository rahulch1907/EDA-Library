# Reconcile call slots across arrays

Every cell needs its signal and supply pins explicitly connected. Count missing actual positions across the array.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (slots) = 12

One omitted rail on every call is a repeated interface error.

## Correction

Inspect positional calls for the missing rail and verify their order after regeneration.

After the change you should see Result (slots) = 0. Compare the two JSON files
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

Why group slot errors by master before editing instances?

One omitted rail on every call is a repeated interface error. Inspect positional calls for the missing rail and verify their order after regeneration.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    instances signals supplies actual

    tclsh check.tcl 12 4 2 60
    bash check.sh 12 4 2 60
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    ((12 * (4 + 2)) - 60) = 12 slots
    ((12 * (4 + 2)) - 72) = 0 slots
    ((15 * (5 + 2)) - 100) = 5 slots
