# Detect lost path prefixes

Each instance owns independent local nets and shares a common set of rails. Find the canonical net deficit.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (nets) = 3

Identical internal names can collide after path prefixes are stripped.

## Correction

Qualify local nets by instance and keep approved global rails shared.

After the change you should see Result (nets) = 0. Compare the two JSON files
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

Why should globally scoped rails escape normal path prefixing?

Identical internal names can collide after path prefixes are stripped. Qualify local nets by instance and keep approved global rails shared.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    instances private_per shared resolved

    tclsh check.tcl 8 3 4 25
    bash check.sh 8 3 4 25
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    (((8 * 3) + 4) - 25) = 3 nets
    (((8 * 3) + 4) - 28) = 0 nets
    (((10 * 2) + 6) - 26) = 0 nets
