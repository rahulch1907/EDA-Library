# Recover overlap-adjusted diffusion area

Find union area of two drain rectangles minus reported target. Overlap is already in square nm.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (nm²) = 200

Adding both rectangle areas without the exact overlap overstates the junction area.

## Correction

Measure the intersecting region once and check that both shapes belong to the drain.

After the change you should see Result (nm²) = 0. Compare the two JSON files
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

When does adding drawn areas double-count junction geometry?

Adding both rectangle areas without the exact overlap overstates the junction area. Measure the intersecting region once and check that both shapes belong to the drain.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    rect_w rect_h extra_w extra_h overlap target

    tclsh check.tcl 120 80 40 50 400 11000
    bash check.sh 120 80 40 50 400 11000
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    ((((120 * 80) + (40 * 50)) - 400) - 11000) = 200 nm²
    ((((120 * 80) + (40 * 50)) - 600) - 11000) = 0 nm²
    ((((90 * 60) + (50 * 40)) - 300) - 6800) = 300 nm²
