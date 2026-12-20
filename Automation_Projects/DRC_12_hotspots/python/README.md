# Rank high-volume groups

Each row has a cell and rule. Count distinct groups with at least three occurrences, ignoring spatial distance.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Finding count = 1

A distant occurrence still contributes to the BUF / W1 / M1 workload. The cluster tool can split those boxes into separate neighborhoods. Ranking does not establish common cause.

## Correction

Review raw and deduplicated counts side by side. Inspect the highest-volume group first, then split it spatially to identify candidate fixes.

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

Why can the hotspot count differ from the cluster count?

Ranking ignores distance while clustering uses it. A distant occurrence still contributes to the BUF / W1 / M1 workload. The cluster tool can split those boxes into separate neighborhoods. Ranking does not establish common cause.

## Coding assignment

Implement measure in exercise.py. Try python3 grade.py to check all three datasets. Compare against the function in check.py with python3 grade.py --reference. This smaller exercise uses normalized records. The independent project uses the original text fixture.
