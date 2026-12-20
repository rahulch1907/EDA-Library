# Predict a shared edit's effect

Return predicted remaining bad bindings minus observed residual bindings. Repaired counts individual bindings.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (terminals) = 4

The same faulty pin declaration appears on each instance. Partial repairs must be counted by binding.

## Correction

Compare the predicted reach with the individual witnesses and find missing paths.

After the change you should see Result (terminals) = 0. Compare the two JSON files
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

How should a master-wide pin correction change the error distribution?

The same faulty pin declaration appears on each instance. Partial repairs must be counted by binding. Compare the predicted reach with the individual witnesses and find missing paths.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    instances bad_pins repaired residual

    tclsh check.tcl 12 2 8 12
    bash check.sh 12 2 8 12
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    (((12 * 2) - 8) - 12) = 4 terminals
    (((12 * 2) - 8) - 16) = 0 terminals
    (((6 * 3) - 4) - 14) = 0 terminals
