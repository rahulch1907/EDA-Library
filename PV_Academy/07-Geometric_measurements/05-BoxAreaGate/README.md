# Check metal area after a cutout

A fully internal rectangular cutout removes conductor area. Return the missing net metal area.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (nm²) = 700

The bounding rectangle includes an empty region and overstates usable metal.

## Correction

Subtract the cutout, then recheck minimum width around it separately.

After the change you should see Result (nm²) = 0. Compare the two JSON files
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

When is bounding-box area an incorrect substitute for polygon area?

The bounding rectangle includes an empty region and overstates usable metal. Subtract the cutout, then recheck minimum width around it separately.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    box_w box_h hole_w hole_h min_area

    tclsh check.tcl 200 100 40 30 19500
    bash check.sh 200 100 40 30 19500
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    max(0, ((19500 - (200 * 100)) + (40 * 30))) = 700 nm²
    max(0, ((19500 - (200 * 100)) + (20 * 20))) = 0 nm²
    max(0, ((20000 - (180 * 120)) + (50 * 40))) = 400 nm²
