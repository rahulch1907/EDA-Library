# Find genuinely new mismatches

Count unapproved new findings after matching stable baseline witnesses. Approved new findings are distinct from retained ones.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (findings) = 5

A flat total hides newly failing devices when older findings disappear.

## Correction

Compare stable paths, terminal roles and property keys before assigning a regression owner.

After the change you should see Result (findings) = 0. Compare the two JSON files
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

How can a run have fewer findings and still introduce a regression?

A flat total hides newly failing devices when older findings disappear. Compare stable paths, terminal roles and property keys before assigning a regression owner.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    current retained approved_new

    tclsh check.tcl 30 22 3
    bash check.sh 30 22 3
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    ((30 - 22) - 3) = 5 findings
    ((25 - 22) - 3) = 0 findings
    ((18 - 10) - 4) = 4 findings
