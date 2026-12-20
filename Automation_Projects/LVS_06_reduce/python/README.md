# Guard resistor junctions

Rows contain two resistance values, node degree, port bit and proposed series resistance. Count unsafe or incorrect proposals.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Finding count = 1

A private degree-two junction allows 100 Ω and 200 Ω to combine into 300 Ω. A second 300 Ω branch is in parallel, so the resulting network is 150 Ω. A branch at the junction changes the reduction conditions.

## Correction

Check whether N has another endpoint or is a port. If it is private, compare the reduced resistance with 150 Ω. Preserve the trace so the two operations remain auditable.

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

What blocks series collapse at an intermediate node?

A third terminal attached to the junction. A private degree-two junction allows 100 Ω and 200 Ω to combine into 300 Ω. A second 300 Ω branch is in parallel, so the resulting network is 150 Ω. A branch at the junction changes the reduction conditions.

## Coding assignment

Implement measure in exercise.py. Try python3 grade.py to check all three datasets. Compare against the function in check.py with python3 grade.py --reference. This smaller exercise uses normalized records. The independent project uses the original text fixture.
