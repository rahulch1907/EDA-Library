# Estimate static supply loss

Multiply current in mA by total series resistance in mΩ. Return voltage loss above the permitted µV limit.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (µV) = 300

The return path contributes to the loop loss as well as the supply path.

## Correction

Measure both rails at the load and compare with the simple static estimate.

After the change you should see Result (µV) = 0. Compare the two JSON files
to identify which fields changed. Try a third input and record the expected result
before running the command. An exit code of zero means a calculation completed.

## Where to use it

Prioritize reliability review on suspicious structures. Use this check on normalized exports with reviewed
units, names and assumptions. This is a small teaching model, with synthetic
values. It cannot establish signoff or replace a tool-specific reader.

## Common errors

Match field spelling and types in the sample. Each row has fixed columns.
Use small integers in the displayed units, nonzero denominators and ordered
vectors of the illustrated length. Empty vectors may have no defined measure.
Check aggregation and corner selection before interpreting the metric.

## Interview

Which missing effects prevent this single-path estimate from qualifying dynamic IR drop?

The return path contributes to the loop loss as well as the supply path. Measure both rails at the load and compare with the simple static estimate.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    current_ma route_mohm return_mohm allowed_uv

    tclsh check.tcl 20 120 55 3200
    bash check.sh 20 120 55 3200
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    max(0, ((20 * (120 + 55)) - 3200)) = 300 µV
    max(0, ((20 * (105 + 55)) - 3200)) = 0 µV
    max(0, ((15 * (140 + 60)) - 3000)) = 0 µV
