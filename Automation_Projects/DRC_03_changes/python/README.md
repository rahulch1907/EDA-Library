# Track newly introduced markers

Use multiset subtraction to count candidate occurrences left over after consuming the matching baseline keys.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Finding count = 1

One original box vanishes, another appears. The marker total stays at two. Consuming matched occurrences prevents a duplicated candidate box from reusing a single baseline record.

## Correction

Review removed and introduced sets separately. A shifted marker can appear in both lists. Check the shape identity and placement before declaring a regression.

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

Why use occurrence counts for an exact marker diff?

One baseline box must match at most one candidate occurrence. One original box vanishes, another appears. The marker total stays at two. Consuming matched occurrences prevents a duplicated candidate box from reusing a single baseline record.

## Coding assignment

Implement measure in exercise.py. Try python3 grade.py to check all three datasets. Compare against the function in check.py with python3 grade.py --reference. This smaller exercise uses normalized records. The independent project uses the original text fixture.
