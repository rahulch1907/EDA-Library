# Check gate fanout per driver

Count expected gate and monitor loads missing from the traced fanout of one driver.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (loads) = 3

A single open on a shared branch can remove several loads at once.

## Correction

Walk backward from missing gates until their routes first meet.

After the change you should see Result (loads) = 0. Compare the two JSON files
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

Why can a three-load fanout loss come from one broken contact?

A single open on a shared branch can remove several loads at once. Walk backward from missing gates until their routes first meet.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    blocks loads_per_block local extra_sinks traced

    tclsh check.tcl 4 6 2 1 24
    bash check.sh 4 6 2 1 24
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    ((((4 * 6) + 2) + 1) - 24) = 3 loads
    ((((4 * 6) + 2) + 1) - 27) = 0 loads
    ((((5 * 8) + 1) + 2) - 41) = 2 loads
