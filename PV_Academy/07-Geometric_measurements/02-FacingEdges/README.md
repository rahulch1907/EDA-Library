# Check the closest facing edges

Two metal edges face across a positive gap. Both biases grow into it. Calculate remaining spacing deficit.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (nm) = 10

Outward growth consumes clearance on both sides.

## Correction

Recompute spacing after applying each bias in its own edge direction.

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

How can two small edge biases cause a larger spacing loss?

Outward growth consumes clearance on both sides. Recompute spacing after applying each bias in its own edge direction.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    left_edge right_edge left_bias right_bias limit

    tclsh check.tcl 240 350 12 8 100
    bash check.sh 240 350 12 8 100
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    max(0, ((((100 - 350) + 240) + 12) + 8)) = 10 nm
    max(0, ((((100 - 360) + 240) + 12) + 8)) = 0 nm
    max(0, ((((100 - 310) + 180) + 20) + 10)) = 0 nm
