# Expand bus pins before import

Each equal-width bus expands into individual pins. Calculate expected pins minus exported pins.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (pins) = 2

One vector may have been truncated even if the number of declarations agrees.

## Correction

Expand both interfaces into ordered scalar lists and locate absent indices.

After the change you should see Result (pins) = 0. Compare the two JSON files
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

What error can a bus count alone miss?

One vector may have been truncated even if the number of declarations agrees. Expand both interfaces into ordered scalar lists and locate absent indices.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    scalar buses bits exported

    tclsh check.tcl 5 3 8 27
    bash check.sh 5 3 8 27
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    ((5 + (3 * 8)) - 27) = 2 pins
    ((5 + (3 * 8)) - 29) = 0 pins
    ((7 + (2 * 12)) - 31) = 0 pins
