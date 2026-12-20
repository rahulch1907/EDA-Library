# Remove stale and duplicate reports

Return expected minus usable records. Stale and duplicate records overlap.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (reports) = 4

An old copy and its duplicate can masquerade as two successful new runs.

## Correction

Keep one report per input fingerprint and compare revision and completion time.

After the change you should see Result (reports) = 0. Compare the two JSON files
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

How can a copied result survive a filename-only freshness check?

An old copy and its duplicate can masquerade as two successful new runs. Keep one report per input fingerprint and compare revision and completion time.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    reports stale duplicate both expected

    tclsh check.tcl 112 8 6 2 104
    bash check.sh 112 8 6 2 104
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    ((((104 - 112) + 8) + 6) - 2) = 4 reports
    ((((104 - 116) + 8) + 6) - 2) = 0 reports
    ((((84 - 94) + 7) + 4) - 1) = 0 reports
