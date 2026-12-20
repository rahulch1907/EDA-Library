# Enforce a property band

Rows contain positive reference and measured widths in nm. Count widths outside an inclusive 1% band using integer products.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Finding count = 1

The PM width changes from 600 to 550 nm. In the NM row NF changes independently. Combining those discrepancies into a single width ratio hides the nature of the change.

## Correction

Normalize units first. Keep the raw NF and M fields, check the source convention, then restore the intended width and finger count. This audit assumes identical instance paths.

After the change you should see Finding count = 0. Compare the two JSON files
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

Why compare NF independently of W?

A source can already report a total width. The PM width changes from 600 to 550 nm. In the NM row NF changes independently. Combining those discrepancies into a single width ratio hides the nature of the change.

## Coding assignment

Implement measure in exercise.py. Try python3 grade.py to check all three datasets. Compare against the function in check.py with python3 grade.py --reference. This smaller exercise uses normalized records. The independent project uses the original text fixture.
