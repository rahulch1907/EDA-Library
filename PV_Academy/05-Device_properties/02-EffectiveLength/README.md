# Compare two length conventions

In this teaching convention effective L equals drawn L minus two end corrections. Return effective minus reference.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (nm) = 5

A drawn value and a corrected value can describe one channel under different conventions.

## Correction

Confirm which end corrections were already applied before comparing lengths.

After the change you should see Result (nm) = 0. Compare the two JSON files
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

How could applying an end correction twice shift the entire histogram?

A drawn value and a corrected value can describe one channel under different conventions. Confirm which end corrections were already applied before comparing lengths.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    drawn left_trim right_trim reference

    tclsh check.tcl 130 8 7 110
    bash check.sh 130 8 7 110
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    (((130 - 8) - 7) - 110) = 5 nm
    (((130 - 8) - 12) - 110) = 0 nm
    (((150 - 10) - 10) - 130) = 0 nm
