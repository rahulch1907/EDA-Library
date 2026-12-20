# Count devices hidden by overlapping boxes

Calculate the unique hidden count minus the reported hidden count for two overlapping exclusion sets.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (devices) = 40

Summing excluded subtrees can count nested devices twice. An incomplete report can also omit a branch.

## Correction

Compute the union of excluded device paths and retain the root reason for each exclusion.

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

How can two black-box lists overlap even if the listed masters differ?

Summing excluded subtrees can count nested devices twice. An incomplete report can also omit a branch. Compute the union of excluded device paths and retain the root reason for each exclusion.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    parent_hidden nested_hidden intersection reported

    tclsh check.tcl 120 64 40 104
    bash check.sh 120 64 40 104
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    (((120 + 64) - 40) - 104) = 40 devices
    (((120 + 64) - 40) - 144) = 0 devices
    (((84 + 48) - 24) - 96) = 12 devices
