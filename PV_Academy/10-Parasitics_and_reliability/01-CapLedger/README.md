# Reconcile capacitance allocation

Add the declared percentage of mutual capacitance to ground capacitance, rounding down in aF. Return computed minus reported load.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (aF) = 40

Different coupling allocations can produce different reported loads from identical extracted components.

## Correction

Record the allocation convention and verify the raw mutual components.

After the change you should see Result (aF) = 0. Compare the two JSON files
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

Why can two load summaries differ when the coupling network agrees?

Different coupling allocations can produce different reported loads from identical extracted components. Record the allocation convention and verify the raw mutual components.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    ground mutual allocated total

    tclsh check.tcl 920 240 50 1000
    bash check.sh 920 240 50 1000
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    ((920 + ((240 * 50)//100)) - 1000) = 40 aF
    ((920 + ((240 * 50)//100)) - 1040) = 0 aF
    ((850 + ((200 * 25)//100)) - 900) = 0 aF
