# Cluster one-dimensional markers

Sort point coordinates in nm. Join adjacent points at most 50 nm apart. Count connected groups with at least three points.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Finding count = 1

The first and third boxes are 100 nm apart, yet each is 40 nm from the middle box. Transitive connectivity creates a single three-marker cluster. The distant fourth box stays separate.

## Correction

Follow the linking marker before treating the whole cluster as one repair. Inspect each associated rule independently and retain the contributing line numbers.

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

Can two boxes farther than the radius share a cluster?

Yes, through a chain of qualifying neighbors. The first and third boxes are 100 nm apart, yet each is 40 nm from the middle box. Transitive connectivity creates a single three-marker cluster. The distant fourth box stays separate.

## Coding assignment

Implement measure in exercise.py. Try python3 grade.py to check all three datasets. Compare against the function in check.py with python3 grade.py --reference. This smaller exercise uses normalized records. The independent project uses the original text fixture.
