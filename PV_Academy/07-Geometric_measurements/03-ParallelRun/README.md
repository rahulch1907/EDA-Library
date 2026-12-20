# Select a spacing tier by overlap

Choose wide spacing when the shared projection reaches the threshold, otherwise tight spacing. Return the deficit.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (nm) = 20

The shared projection, not the length of the longer edge, selects the tier.

## Correction

Measure the projection intersection and test the exact threshold as well as both neighboring values.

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

Which length selects a parallel-run spacing tier?

The shared projection, not the length of the longer edge, selects the tier. Measure the projection intersection and test the exact threshold as well as both neighboring values.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    start_a end_a start_b end_b threshold gap tight wide

    tclsh check.tcl 10 250 60 300 180 90 80 110
    bash check.sh 10 250 60 300 180 90 80 110
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    max(0, (when(((min(250, 300) - max(10, 60)) >= 180), 110, 80) - 90)) = 20 nm
    max(0, (when(((min(250, 300) - max(10, 60)) >= 180), 110, 80) - 110)) = 0 nm
    max(0, (when(((min(300, 330) - max(0, 130)) >= 180), 110, 80) - 85)) = 0 nm
