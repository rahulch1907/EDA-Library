# Find the root edit count

Rows hold a master name and a mismatched definition line. Count distinct source locations, even when many paths repeat them.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Finding count = 1

The second call reverses input and output. Two wrong bindings at one call can create many downstream symptoms. An edit to one master can instead repeat on several paths.

## Correction

Compare X2 against the header for INV. Correct the two arguments at the parent call, then repeat the contract and flattened comparisons. Retain both source line numbers.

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

Which edit affects every use of a repeated master?

Changing a device in the shared definition. The second call reverses input and output. Two wrong bindings at one call can create many downstream symptoms. An edit to one master can instead repeat on several paths.

## Coding assignment

Implement measure in exercise.py. Try python3 grade.py to check all three datasets. Compare against the function in check.py with python3 grade.py --reference. This smaller exercise uses normalized records. The independent project uses the original text fixture.
