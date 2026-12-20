# Remove overlapping exclusions

Compute eligible crossings minus recognized channels. Some dummy crossings are also blocked.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (channels) = 4

Exclusion masks can overlap. Deducting the intersection twice understates the expected count.

## Correction

Inspect the intersection of the two masks and the remaining candidate regions.

After the change you should see Result (channels) = 0. Compare the two JSON files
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

How do you audit an exclusion derived from two masks?

Exclusion masks can overlap. Deducting the intersection twice understates the expected count. Inspect the intersection of the two masks and the remaining candidate regions.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    crossings dummy blocked both found

    tclsh check.tcl 96 8 5 3 82
    bash check.sh 96 8 5 3 82
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    ((((96 - 8) - 5) + 3) - 82) = 4 channels
    ((((96 - 8) - 5) + 3) - 86) = 0 channels
    ((((144 - 10) - 8) + 4) - 130) = 0 channels
