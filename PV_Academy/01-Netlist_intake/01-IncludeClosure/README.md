# Account for included definitions

Find required definitions minus distinct supplied definitions. All listed names belong to the required set.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (definitions) = 2

A definition present in both sources contributes once. Counting the overlap twice hides missing masters.

## Correction

Resolve the missing include and audit the distinct name set again.

After the change you should see Result (definitions) = 0. Compare the two JSON files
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

Why can two large library files still omit required masters?

A definition present in both sources contributes once. Counting the overlap twice hides missing masters. Resolve the missing include and audit the distinct name set again.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    needed bundled imported overlap

    tclsh check.tcl 48 35 15 4
    bash check.sh 48 35 15 4
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    (((48 - 35) - 15) + 4) = 2 definitions
    (((48 - 35) - 17) + 4) = 0 definitions
    (((65 - 43) - 24) + 3) = 1 definitions
