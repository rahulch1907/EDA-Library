# Check a via-rich RC path

For a strictly series route with equal segment and via values, return resistance above the budget.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (mΩ) = 30

Via resistance is significant in this synthetic path. A wire-only estimate misses it.

## Correction

Verify the series assumption before comparing extracted via and segment contributions.

After the change you should see Result (mΩ) = 0. Compare the two JSON files
to identify which fields changed. Try a third input and record the expected result
before running the command. An exit code of zero means a calculation completed.

## Where to use it

Compare parasitic extraction revisions before timing analysis. Use this check on normalized exports with reviewed
units, names and assumptions. This is a small teaching model, with synthetic
values. It cannot establish signoff or replace a tool-specific reader.

## Common errors

Match field spelling and types in the sample. Each row has fixed columns.
Use small integers in the displayed units, nonzero denominators and ordered
vectors of the illustrated length. Empty vectors may have no defined measure.
Check aggregation and corner selection before interpreting the metric.

## Interview

What connectivity change invalidates a simple resistance sum?

Via resistance is significant in this synthetic path. A wire-only estimate misses it. Verify the series assumption before comparing extracted via and segment contributions.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    segments segment_mohm vias via_mohm budget

    tclsh check.tcl 6 40 5 18 300
    bash check.sh 6 40 5 18 300
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    max(0, (((6 * 40) + (5 * 18)) - 300)) = 30 mΩ
    max(0, (((6 * 40) + (3 * 18)) - 300)) = 0 mΩ
    max(0, (((10 * 22) + (4 * 25)) - 310)) = 10 mΩ
