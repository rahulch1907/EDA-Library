# Deduct internal cutouts

Rows contain outer width and height, internal hole width and height, then minimum nm². Count deficits after removing the hole.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Finding count = 1

The first rectangle covers 8900 nm², so the remaining requirement is 100 nm². A second rectangle with surplus metal cannot offset a local area shortfall.

## Correction

Check the actual rule for how shapes are grouped. In this fixture extend the first rectangle by 1 nm across a 100 nm edge and retest adjacent spacing.

After the change you should see Finding count = 0. Compare the two JSON files
to identify which fields changed. Try a third input and record the expected result
before running the command. An exit code of zero means a calculation completed.

## Where to use it

Qualify a geometry regression before reviewing individual markers. Use this check on normalized exports with reviewed
units, names and assumptions. This is a small teaching model, with synthetic
values. It cannot establish signoff or replace a tool-specific reader.

## Common errors

Match field spelling and types in the sample. Each row has fixed columns.
Use small integers in the displayed units, nonzero denominators and ordered
vectors of the illustrated length. Empty vectors may have no defined measure.
Check aggregation and corner selection before interpreting the metric.

## Interview

Why is summing the areas unsafe for a per-shape check?

A large shape can conceal a smaller failing shape. The first rectangle covers 8900 nm², so the remaining requirement is 100 nm². A second rectangle with surplus metal cannot offset a local area shortfall.

## Coding assignment

Implement measure in exercise.py. Try python3 grade.py to check all three datasets. Compare against the function in check.py with python3 grade.py --reference. This smaller exercise uses normalized records. The independent project uses the original text fixture.
