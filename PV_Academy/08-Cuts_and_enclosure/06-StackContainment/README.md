# Check shared landing overlap

Project both landing intervals onto one axis. Find how much span is missing for a cut and two margins inside their intersection.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (nm) = 10

Two individually wide landings can overlap too little for the stack.

## Correction

Compute the common interval on both axes and place the via only if both fit.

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

Why is the smaller landing width alone insufficient for stacked cuts?

Two individually wide landings can overlap too little for the stack. Compute the common interval on both axes and place the via only if both fit.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    lo_a hi_a lo_b hi_b cut margin

    tclsh check.tcl 120 240 180 310 50 10
    bash check.sh 120 240 180 310 50 10
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    max(0, ((50 + (2 * 10)) - max(0, (min(240, 310) - max(120, 180))))) = 10 nm
    max(0, ((50 + (2 * 10)) - max(0, (min(250, 310) - max(120, 180))))) = 0 nm
    max(0, ((40 + (2 * 8)) - max(0, (min(170, 240) - max(80, 125))))) = 11 nm
