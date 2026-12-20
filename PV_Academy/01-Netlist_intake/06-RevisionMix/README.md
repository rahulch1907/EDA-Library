# Track mixed model revisions

Subtract current and explicitly approved legacy calls from total calls. The two approved lists are disjoint.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (calls) = 6

An unreviewed mix of model revisions can look like device substitutions.

## Correction

Record each call's resolved source and align it with the reviewed model set.

After the change you should see Result (calls) = 0. Compare the two JSON files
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

Which evidence would distinguish a model substitution from an extraction error?

An unreviewed mix of model revisions can look like device substitutions. Record each call's resolved source and align it with the reviewed model set.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    calls current approved_legacy

    tclsh check.tcl 86 71 9
    bash check.sh 86 71 9
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    ((86 - 71) - 9) = 6 calls
    ((86 - 77) - 9) = 0 calls
    ((90 - 80) - 10) = 0 calls
