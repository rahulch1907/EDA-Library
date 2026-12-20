# Detect unresolved or incomplete calls

Rows contain actual count and formal count. A negative formal count means the master is missing. Count invalid call sites.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Finding count = 1

The slash before a CDL master is a separator. The lookup key INV_X2 occurs twice but never appears as a definition. The checker gives one finding per call site.

## Correction

Resolve the intended library revision and use the matching master. Compare pin counts as a separate step. A known master with a missing supply is still an invalid binding.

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

Which information distinguishes an absent master from an incomplete call?

Definition lookup followed by formal and actual counts. The slash before a CDL master is a separator. The lookup key INV_X2 occurs twice but never appears as a definition. The checker gives one finding per call site.

## Coding assignment

Implement measure in exercise.py. Try python3 grade.py to check all three datasets. Compare against the function in check.py with python3 grade.py --reference. This smaller exercise uses normalized records. The independent project uses the original text fixture.
