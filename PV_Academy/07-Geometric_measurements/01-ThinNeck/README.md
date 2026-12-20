# Measure a narrowed route

Opposing notches overlap in projection. Find the width deficit at the narrowest remaining neck.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (nm) = 7

The nominal track width passes while the facing notches leave too little metal.

## Correction

Inspect the overlapping notch interval and restore the required neck width.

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

Why can a nominal wire-width report miss a neck-down?

The nominal track width passes while the facing notches leave too little metal. Inspect the overlapping notch interval and restore the required neck width.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    track notch_top notch_bottom minimum

    tclsh check.tcl 180 32 35 120
    bash check.sh 180 32 35 120
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    max(0, (((120 - 180) + 32) + 35)) = 7 nm
    max(0, (((120 - 180) + 25) + 35)) = 0 nm
    max(0, (((120 - 200) + 55) + 40)) = 15 nm
