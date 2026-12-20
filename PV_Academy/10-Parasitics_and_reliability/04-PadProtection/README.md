# Audit complete protection evidence

Every signal pad in the exercise needs both reviewed paths. Find pads without a complete pair. The three counters are disjoint.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (pads) = 4

Two high path counts do not identify which pads have both required paths.

## Correction

Compare paths by exact pad identity and verify the supply domains and discharge path separately.

After the change you should see Result (pads) = 0. Compare the two JSON files
to identify which fields changed. Try a third input and record the expected result
before running the command. An exit code of zero means a calculation completed.

## Where to use it

Prioritize reliability review on suspicious structures. Use this check on normalized exports with reviewed
units, names and assumptions. This is a small teaching model, with synthetic
values. It cannot establish signoff or replace a tool-specific reader.

## Common errors

Match field spelling and types in the sample. Each row has fixed columns.
Use small integers in the displayed units, nonzero denominators and ordered
vectors of the illustrated length. Empty vectors may have no defined measure.
Check aggregation and corner selection before interpreting the metric.

## Interview

Why does the existence of a clamp cell alone fail to prove pad coverage?

Two high path counts do not identify which pads have both required paths. Compare paths by exact pad identity and verify the supply domains and discharge path separately.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    upper_only lower_only neither

    tclsh check.tcl 3 1 0
    bash check.sh 3 1 0
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    ((3 + 1) + 0) = 4 pads
    ((0 + 0) + 0) = 0 pads
    ((2 + 1) + 0) = 3 pads
