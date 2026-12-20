# Check a clipped density ratio

Rows contain window area, excluded area, clipped union metal and percentage floor. Use a positive eligible area. Count windows below the minimum without rounding.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Finding count = 1

The first two metal shapes overlap by 1000 nm². Their individual areas sum to 5500 nm², but the union covers only 4500 of 10000 nm². That difference reverses the 50% decision.

## Correction

Review the eligible region and union once. Clip per window, then compare integer products to avoid rounding near the threshold. Recheck adjacent windows after adding fill.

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

When does a sum of clipped areas overstate coverage?

When clipped shapes overlap. The first two metal shapes overlap by 1000 nm². Their individual areas sum to 5500 nm², but the union covers only 4500 of 10000 nm². That difference reverses the 50% decision.

## Coding assignment

Implement measure in exercise.py. Try python3 grade.py to check all three datasets. Compare against the function in check.py with python3 grade.py --reference. This smaller exercise uses normalized records. The independent project uses the original text fixture.
