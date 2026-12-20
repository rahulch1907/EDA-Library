# Compare model histograms

Count distinct models whose observed multiplicity differs from the required list. Each row is one card.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Finding count = 2

A single MN definition is instantiated twice. A model typo removes both expected NM cards and creates two unexpected NMX cards. Card counts deliberately ignore M and NF.

## Correction

Start at X1/MN and X2/MN. Locate the shared definition and restore its NM model. Confirm that the expected inventory includes each intended model and no unexpected cards.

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

Why can one change in a leaf definition produce two affected paths?

Both calls expand the same master. A single MN definition is instantiated twice. A model typo removes both expected NM cards and creates two unexpected NMX cards. Card counts deliberately ignore M and NF.

## Coding assignment

Implement measure in exercise.py. Try python3 grade.py to check all three datasets. Compare against the function in check.py with python3 grade.py --reference. This smaller exercise uses normalized records. The independent project uses the original text fixture.
