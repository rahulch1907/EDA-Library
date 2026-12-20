# Count independent joins

Compute remaining islands minus target. Redundant contacts connect endpoints already joined.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (islands) = 2

Only a join between different components reduces the component count.

## Correction

Classify contacts with a connectivity walk before adding or removing vias.

After the change you should see Result (islands) = 0. Compare the two JSON files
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

Why can one new via leave the number of nets unchanged?

Only a join between different components reduces the component count. Classify contacts with a connectivity walk before adding or removing vias.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    pieces contacts redundant target

    tclsh check.tcl 28 23 4 7
    bash check.sh 28 23 4 7
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    (((28 - 23) + 4) - 7) = 2 islands
    (((28 - 25) + 4) - 7) = 0 islands
    (((40 - 36) + 4) - 8) = 0 islands
