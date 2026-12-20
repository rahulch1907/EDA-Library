# Test both width axes

Rows contain width, height and minimum in nm. Count rectangles with a short side strictly below the minimum.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Finding count = 1

The first track is vertical while the second is horizontal. Reading x span alone misses a short y span. A legal rectangle at exactly 100 nm distinguishes < from ≤.

## Correction

Compute both spans, compare the smaller to the minimum and inspect its margin. Widen the offending track and rerun spacing. This rectangle model omits connected polygons.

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

Why include a rotated narrow control?

It catches a width implementation that tests only x span. The first track is vertical while the second is horizontal. Reading x span alone misses a short y span. A legal rectangle at exactly 100 nm distinguishes < from ≤.

## Coding assignment

Implement measure in exercise.py. Try python3 grade.py to check all three datasets. Compare against the function in check.py with python3 grade.py --reference. This smaller exercise uses normalized records. The independent project uses the original text fixture.
