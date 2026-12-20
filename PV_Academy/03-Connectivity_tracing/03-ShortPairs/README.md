# Count implicated net pairs

Count unordered pairs of intended nets in disjoint merged groups of two, three and four.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (pairs) = 11

A single four-net island implicates six distinct net pairs. This is not a count of physical bridges.

## Correction

Group the pair warnings by conductor before locating the bridge.

After the change you should see Result (pairs) = 0. Compare the two JSON files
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

Why can many pair warnings share one physical cause?

A single four-net island implicates six distinct net pairs. This is not a count of physical bridges. Group the pair warnings by conductor before locating the bridge.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    groups2 groups3 groups4

    tclsh check.tcl 2 1 1
    bash check.sh 2 1 1
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    ((groups2 + (3 * groups3)) + (6 * groups4)) = 11 pairs
    ((groups2 + (3 * groups3)) + (6 * groups4)) = 0 pairs
    ((groups2 + (3 * groups3)) + (6 * groups4)) = 10 pairs
