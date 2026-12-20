# Fit a row of cuts inside a landing

Each cut contributes its width. Adjacent pairs contribute one gap. Include both enclosure margins and return overflow.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (nm) = 20

The number of gaps is one less than the number of cuts.

## Correction

Compare required span with available metal before selecting a cut count.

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

Why does multiplying a pitch by the cut count misestimate the footprint?

The number of gaps is one less than the number of cuts. Compare required span with available metal before selecting a cut count.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    count cut gap enclosure landing

    tclsh check.tcl 4 40 50 20 330
    bash check.sh 4 40 50 20 330
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    max(0, ((((4 * 40) + ((4 - 1) * 50)) + (2 * 20)) - 330)) = 20 nm
    max(0, ((((4 * 40) + ((4 - 1) * 50)) + (2 * 20)) - 350)) = 0 nm
    max(0, ((((3 * 50) + ((3 - 1) * 40)) + (2 * 20)) - 270)) = 0 nm
