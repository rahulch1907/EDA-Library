# Check asymmetric property limits

Return positive distance outside the allowed width interval. The upper and lower margins differ.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (nm) = 5

A symmetric approximation can accept an oversize device or reject a permitted undersize device.

## Correction

Apply the separate upper and lower limits to the same reference property.

After the change you should see Result (nm) = 0. Compare the two JSON files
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

Where should inclusive endpoint behavior be tested?

A symmetric approximation can accept an oversize device or reject a permitted undersize device. Apply the separate upper and lower limits to the same reference property.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    nominal measured lower_margin upper_margin

    tclsh check.tcl 500 517 10 12
    bash check.sh 500 517 10 12
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    max(0, ((500 - 10) - 517), ((517 - 500) - 12)) = 5 nm
    max(0, ((500 - 10) - 512), ((512 - 500) - 12)) = 0 nm
    max(0, ((800 - 15) - 777), ((777 - 800) - 8)) = 8 nm
