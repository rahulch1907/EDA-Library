# Find the weakest lower landing

Given four measured enclosure distances, calculate the largest shortfall from a common minimum.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (nm) = 4

A fine average margin can hide one under-enclosed edge.

## Correction

Inspect all sides below the limit and grow the legal landing region.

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

Why should a marker preserve the worst edge rather than an average?

A fine average margin can hide one under-enclosed edge. Inspect all sides below the limit and grow the legal landing region.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    west east south north limit

    tclsh check.tcl 17 28 14 24 18
    bash check.sh 17 28 14 24 18
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    max(0, (18 - min(17, 28, 14, 24))) = 4 nm
    max(0, (18 - min(18, 28, 18, 24))) = 0 nm
    max(0, (18 - min(28, 26, 21, 20))) = 0 nm
