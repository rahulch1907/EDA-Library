# Count full sliding windows

Only fully contained square windows count. Start at zero on each axis. Return total positions minus positions scanned.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (windows) = 3

A loop using a strict upper bound can drop the final legal row or column.

## Correction

Compare first and last legal origins and enumerate all positions.

After the change you should see Result (windows) = 0. Compare the two JSON files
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

Why add one after computing the number of window steps?

A loop using a strict upper bound can drop the final legal row or column. Compare first and last legal origins and enumerate all positions.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    width height span step scanned

    tclsh check.tcl 1200 900 300 150 32
    bash check.sh 1200 900 300 150 32
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    (((((1200 - 300)//150) + 1) * (((900 - 300)//150) + 1)) - 32) = 3 windows
    (((((1200 - 300)//150) + 1) * (((900 - 300)//150) + 1)) - 35) = 0 windows
    (((((900 - 300)//200) + 1) * (((900 - 300)//200) + 1)) - 16) = 0 windows
