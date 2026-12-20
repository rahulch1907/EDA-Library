# Compare positional headers

Count different slots, including every unmatched trailing pin. Use ordered, nonempty pin lists.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Finding count = 2

Both examples in the original pair contain the same four pin names. The first two slots are reversed. A set comparison would erase this distinction.

## Correction

Restore the advertised slot order in the candidate and confirm callers bind the correct nets. A header-only change can change the meaning of a positional call.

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

What does a pin set comparison lose?

The binding between slot number and formal name. Both examples in the original pair contain the same four pin names. The first two slots are reversed. A set comparison would erase this distinction.

## Coding assignment

Implement measure in exercise.py. Try python3 grade.py to check all three datasets. Compare against the function in check.py with python3 grade.py --reference. This smaller exercise uses normalized records. The independent project uses the original text fixture.
