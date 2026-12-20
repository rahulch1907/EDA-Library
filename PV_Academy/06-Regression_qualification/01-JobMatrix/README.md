# Audit scheduled jobs

Compute outstanding jobs for a complete cell, corner and mode matrix after unique exclusions.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (jobs) = 5

A small missing group can represent one absent mode rather than random job failures.

## Correction

Join scheduled job keys against completed results and list missing combinations.

After the change you should see Result (jobs) = 0. Compare the two JSON files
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

Why is counting log files weaker than joining job keys?

A small missing group can represent one absent mode rather than random job failures. Join scheduled job keys against completed results and list missing combinations.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    cells corners modes exclusions completed

    tclsh check.tcl 18 3 2 6 97
    bash check.sh 18 3 2 6 97
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    ((((18 * 3) * 2) - 6) - 97) = 5 jobs
    ((((18 * 3) * 2) - 6) - 102) = 0 jobs
    ((((12 * 4) * 2) - 8) - 84) = 4 jobs
