# Compare the first moment of an RC tree

Two resistors form a ladder. Return the far-node Elmore first moment minus target. Ohms times fF give fs.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (fs) = 40

The trunk charges both loads while the second segment charges only the far load.

## Correction

Trace downstream capacitance at each resistor before applying the first-moment model.

After the change you should see Result (fs) = 0. Compare the two JSON files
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

Why does moving a load farther from the driver increase this estimate?

The trunk charges both loads while the second segment charges only the far load. Trace downstream capacitance at each resistor before applying the first-moment model.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    trunk_ohm leaf_ohm near_ff far_ff target_fs

    tclsh check.tcl 50 30 4 8 800
    bash check.sh 50 30 4 8 800
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    (((50 * (4 + 8)) + (30 * 8)) - 800) = 40 fs
    (((50 * (4 + 8)) + (30 * 8)) - 840) = 0 fs
    (((60 * (5 + 10)) + (20 * 10)) - 1100) = 0 fs
