# Apply a depth-qualified notch rule

A notch deeper than or equal to the trigger uses the larger mouth limit. Return the positive shortfall.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (nm) = 18

A small change in depth changes the applicable width requirement.

## Correction

Measure depth from the mouth toward the closed end and select the correct branch.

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

What paired examples distinguish a strict threshold from an inclusive one?

A small change in depth changes the applicable width requirement. Measure depth from the mouth toward the closed end and select the correct branch.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    mouth depth trigger shallow deep

    tclsh check.tcl 72 140 120 60 90
    bash check.sh 72 140 120 60 90
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    max(0, (when((140 >= 120), 90, 60) - 72)) = 18 nm
    max(0, (when((140 >= 120), 90, 60) - 90)) = 0 nm
    max(0, (when((119 >= 120), 90, 60) - 62)) = 0 nm
