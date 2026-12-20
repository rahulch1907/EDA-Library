# Reconcile changed and resolved markers

The baseline and current counts use unique marker keys. Return observed minus predicted current count.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (markers) = 3

A key change or duplicate can make the current total disagree with the set difference.

## Correction

Normalize rule, cell and geometry identity before computing the delta.

After the change you should see Result (markers) = 0. Compare the two JSON files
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

Why can an identical overall count hide a newly failing rule?

A key change or duplicate can make the current total disagree with the set difference. Normalize rule, cell and geometry identity before computing the delta.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    baseline removed introduced observed

    tclsh check.tcl 84 16 9 80
    bash check.sh 84 16 9 80
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    (((80 - 84) + 16) - 9) = 3 markers
    (((77 - 84) + 16) - 9) = 0 markers
    (((87 - 100) + 25) - 12) = 0 markers
