# Reconcile boundary endpoints

Count missing distinct endpoint visits. Device, port and separate global records are disjoint.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (terminals) = 3

A repeated visit to one endpoint can hide another endpoint that was never reached.

## Correction

Deduplicate by full instance path and terminal role before counting.

After the change you should see Result (terminals) = 0. Compare the two JSON files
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

Which keys should identify a unique MOS endpoint?

A repeated visit to one endpoint can hide another endpoint that was never reached. Deduplicate by full instance path and terminal role before counting.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    device_ends external_ports globals_count visits duplicates

    tclsh check.tcl 74 12 4 92 5
    bash check.sh 74 12 4 92 5
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    ((((74 + 12) + 4) - 92) + 5) = 3 terminals
    ((((74 + 12) + 4) - 95) + 5) = 0 terminals
    ((((60 + 8) + 2) - 72) + 2) = 0 terminals
