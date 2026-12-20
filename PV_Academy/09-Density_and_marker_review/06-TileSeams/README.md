# Remove duplicate tile markers

Double and triple counts are disjoint groups of unique markers seen exactly twice or three times. Find deduplicated count minus target.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (markers) = 4

Tile overlaps replicate markers along seams and at corners.

## Correction

Deduplicate normalized positions within each rule and hierarchy path.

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

Why does a triple-reported marker require removing two records?

Tile overlaps replicate markers along seams and at corners. Deduplicate normalized positions within each rule and hierarchy path.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    raw double_hits triple_hits expected

    tclsh check.tcl 170 18 4 140
    bash check.sh 170 18 4 140
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    (((170 - 18) - (2 * 4)) - 140) = 4 markers
    (((166 - 18) - (2 * 4)) - 140) = 0 markers
    (((120 - 12) - (2 * 3)) - 105) = -3 markers
