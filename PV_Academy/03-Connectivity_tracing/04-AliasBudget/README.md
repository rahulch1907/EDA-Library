# Separate aliases from physical merges

Each approved alias independently contracts two names. Return expected canonical net count minus observed canonical count.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (nets) = 2

Overbroad alias mapping can reduce the name count while hiding a physical distinction.

## Correction

Rebuild the approved alias groups and trace the missing canonical ports.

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

What is the risk of treating matching supply prefixes as equivalent?

Overbroad alias mapping can reduce the name count while hiding a physical distinction. Rebuild the approved alias groups and trace the missing canonical ports.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    raw approved_links expected

    tclsh check.tcl 46 5 43
    bash check.sh 46 5 43
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    ((43 - 46) + 5) = 2 nets
    ((43 - 48) + 5) = 0 nets
    ((64 - 70) + 6) = 0 nets
