# Reconcile final job statuses

One exclusive status is expected for every job. Count jobs missing a verdict. Zero means complete accounting only.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (jobs) = 5

An interrupted process can finish without writing a comparison verdict.

## Correction

Find missing terminal states, then separately investigate failed and inconclusive jobs.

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

Why does a balanced status ledger still require engineering review?

An interrupted process can finish without writing a comparison verdict. Find missing terminal states, then separately investigate failed and inconclusive jobs.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    expected passed failed inconclusive skipped

    tclsh check.tcl 120 103 5 3 4
    bash check.sh 120 103 5 3 4
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    ((((120 - 103) - 5) - 3) - 4) = 5 jobs
    ((((120 - 108) - 5) - 3) - 4) = 0 jobs
    ((((64 - 54) - 4) - 2) - 2) = 2 jobs
