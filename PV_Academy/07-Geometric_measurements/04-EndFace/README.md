# Measure tip clearance after extension

A route tip grows toward a perpendicular obstruction inside the check window. Compute the final clearance deficit.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (nm) = 15

The original tip passes but its extension moves the endpoint closer to a blocker.

## Correction

Measure from the extended end and verify the obstruction is in the end window.

After the change you should see Result (nm) = 0. Compare the two JSON files
to identify which fields changed. Try a third input and record the expected result
before running the command. An exit code of zero means a calculation completed.

## Where to use it

Qualify a geometry regression before reviewing individual markers. Use this check on normalized exports with reviewed
units, names and assumptions. This is a small teaching model, with synthetic
values. It cannot establish signoff or replace a tool-specific reader.

## Common errors

Match field spelling and types in the sample. Each row has fixed columns.
Use small integers in the displayed units, nonzero denominators and ordered
vectors of the illustrated length. Empty vectors may have no defined measure.
Check aggregation and corner selection before interpreting the metric.

## Interview

Why might a tip extension fix one rule and break another?

The original tip passes but its extension moves the endpoint closer to a blocker. Measure from the extended end and verify the obstruction is in the end window.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    tip obstacle extension minimum

    tclsh check.tcl 500 585 20 80
    bash check.sh 500 585 20 80
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    max(0, (((80 - 585) + 500) + 20)) = 15 nm
    max(0, (((80 - 600) + 500) + 20)) = 0 nm
    max(0, (((80 - 404) + 310) + 20)) = 6 nm
