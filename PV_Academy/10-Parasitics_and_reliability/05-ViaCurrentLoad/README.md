# Check a derated via array

Assume equal sharing. Derate the combined capacity of active cuts by the permitted utilization percentage, round down and report excess current.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (µA) = 90

Unavailable cuts reduce the sharing population. Equal current is a simplifying assumption.

## Correction

Confirm conducting cuts, then review per-cut current in a qualified model.

After the change you should see Result (µA) = 0. Compare the two JSON files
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

Why can equal sharing underestimate the worst via current?

Unavailable cuts reduce the sharing population. Equal current is a simplifying assumption. Confirm conducting cuts, then review per-cut current in a qualified model.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    cuts unavailable limit_ua utilization_pct demand_ua

    tclsh check.tcl 12 2 100 80 890
    bash check.sh 12 2 100 80 890
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    max(0, (890 - ((((12 - 2) * 100) * 80)//100))) = 90 µA
    max(0, (890 - ((((12 - 0) * 100) * 80)//100))) = 0 µA
    max(0, (660 - ((((8 - 1) * 120) * 75)//100))) = 30 µA
