# Audit bidirectional connectivity

Rows pair a reference net and candidate net at an endpoint. Count split reference groups plus merged candidate groups.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Finding count = 2

OUT is split while S and T share one conductor. These two errors cancel in the total number of nets. A single physical merge may involve several net pairs.

## Correction

Trace the U1.Y to U2.A route and check cut landings. Independently isolate the conductor joining U3.D and U4.D. Rebuild both directions after repair.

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

What supports a possible short despite a correct overall count?

Several reference nets map to the same extracted conductor. OUT is split while S and T share one conductor. These two errors cancel in the total number of nets. A single physical merge may involve several net pairs.

## Coding assignment

Implement measure in exercise.py. Try python3 grade.py to check all three datasets. Compare against the function in check.py with python3 grade.py --reference. This smaller exercise uses normalized records. The independent project uses the original text fixture.
