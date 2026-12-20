# Audit source and drain landings

Each MOS contributes two ends. A shared landing accounts for two, a single or isolated end for one. Count unexplained ends.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (ends) = 2

One physical landing can serve two terminals. Counting it once creates a false deficit.

## Correction

Trace both sides of shared diffusion and reconcile the remaining unexplained ends.

After the change you should see Result (ends) = 0. Compare the two JSON files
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

Does a fully tallied isolated terminal imply connectivity is correct?

One physical landing can serve two terminals. Counting it once creates a false deficit. Trace both sides of shared diffusion and reconcile the remaining unexplained ends.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    mos shared singles isolated

    tclsh check.tcl 19 12 11 1
    bash check.sh 19 12 11 1
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    ((((2 * 19) - (2 * 12)) - 11) - 1) = 2 ends
    ((((2 * 19) - (2 * 12)) - 13) - 1) = 0 ends
    ((((2 * 26) - (2 * 17)) - 16) - 1) = 1 ends
