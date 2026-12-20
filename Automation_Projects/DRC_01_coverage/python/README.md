# Find rules without paired controls

Rows contain rule ID and expected verdict. Count rules missing either PASS or FAIL examples.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Finding count = 2

The width rule has no illegal example. The spacing rule misses a deliberate violation. A clean output might indicate a disabled check rather than legal geometry.

## Correction

Restore the negative width control and inspect rule enablement for S1. Keep the legal controls to catch a fix that becomes too aggressive.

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

What catches a rule that flags every shape?

An expected-pass control. The width rule has no illegal example. The spacing rule misses a deliberate violation. A clean output might indicate a disabled check rather than legal geometry.

## Coding assignment

Implement measure in exercise.py. Try python3 grade.py to check all three datasets. Compare against the function in check.py with python3 grade.py --reference. This smaller exercise uses normalized records. The independent project uses the original text fixture.
