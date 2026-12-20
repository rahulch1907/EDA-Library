# Count extra fragments of intended nets

Each category counts original nets in a fixed inventory. Subtract original net count from current fragments, even after repair.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (fragments) = 7

A net split into three fragments contributes two extra islands, not three.

## Correction

Collect terminal lists for each fragment and verify the reunion of each original net.

After the change you should see Result (fragments) = 0. Compare the two JSON files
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

How many joins are needed to reconnect three isolated pieces?

A net split into three fragments contributes two extra islands, not three. Collect terminal lists for each fragment and verify the reunion of each original net.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    whole double_split triple_split observed

    tclsh check.tcl 10 3 2 22
    bash check.sh 10 3 2 22
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    (((22 - 10) - 3) - 2) = 7 fragments
    (((15 - 10) - 3) - 2) = 0 fragments
    (((24 - 20) - 2) - 0) = 2 fragments
