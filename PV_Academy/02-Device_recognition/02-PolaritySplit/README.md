# Reconcile exclusive implant labels

Count channels without exactly one polarity. The two tag counts both include dual-tagged channels.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (channels) = 4

Dual-tagged and untagged channels can cancel in a simple sum.

## Correction

Check the exclusive N and P regions separately and inspect both ambiguous classes.

After the change you should see Result (channels) = 0. Compare the two JSON files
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

Why can N plus P equal the total while classification still fails?

Dual-tagged and untagged channels can cancel in a simple sum. Check the exclusive N and P regions separately and inspect both ambiguous classes.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    active n_tag p_tag dual

    tclsh check.tcl 52 28 24 2
    bash check.sh 52 28 24 2
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    (((52 - 28) - 24) + (2 * 2)) = 4 channels
    (((52 - 28) - 24) + (2 * 0)) = 0 channels
    (((60 - 29) - 30) + (2 * 1)) = 3 channels
