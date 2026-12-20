# Locate dummy devices retained in a bank

Find extracted minus intended live devices. Spare live devices are outside the rows.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (devices) = 6

Repeated excess equal to the row count suggests one unexpected channel per row.

## Correction

Check dummy recognition separately from the spare-device inventory.

After the change you should see Result (devices) = 0. Compare the two JSON files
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

How can the shape of a count delta point toward repeated dummy leakage?

Repeated excess equal to the row count suggests one unexpected channel per row. Check dummy recognition separately from the spare-device inventory.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    rows live_per_row spare_live extracted

    tclsh check.tcl 6 12 2 80
    bash check.sh 6 12 2 80
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    ((80 - (6 * 12)) - 2) = 6 devices
    ((74 - (6 * 12)) - 2) = 0 devices
    ((84 - (8 * 10)) - 4) = 0 devices
