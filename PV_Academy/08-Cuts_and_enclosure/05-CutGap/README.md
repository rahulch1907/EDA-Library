# Convert center pitch to edge spacing

Aligned neighboring cuts have different half widths. Calculate the gap deficit from center distance.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (nm) = 4

A pitch is measured center to center and includes both half widths.

## Correction

Subtract the two half widths before comparing the spacing limit.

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

Which geometry data are needed to turn pitch into a gap?

A pitch is measured center to center and includes both half widths. Subtract the two half widths before comparing the spacing limit.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    pitch half_a half_b minimum

    tclsh check.tcl 88 22 20 50
    bash check.sh 88 22 20 50
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    max(0, (((50 - 88) + 22) + 20)) = 4 nm
    max(0, (((50 - 92) + 22) + 20)) = 0 nm
    max(0, (((55 - 110) + 25) + 24)) = 0 nm
