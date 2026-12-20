# Check a gate crossing at both edges

Compute the positive extension shortfall at the weaker vertical end. All coordinates use nm.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (nm) = 9

A stripe may cross ACTIVE yet fall short at one end under the practice rule.

## Correction

Measure both overhangs and inspect the gate end with the smaller margin.

After the change you should see Result (nm) = 0. Compare the two JSON files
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

Why can a long enough poly shape still have a short end extension?

A stripe may cross ACTIVE yet fall short at one end under the practice rule. Measure both overhangs and inspect the gate end with the smaller margin.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    active_low active_high gate_low gate_high required

    tclsh check.tcl 100 500 80 506 15
    bash check.sh 100 500 80 506 15
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    max(0, (15 - min((100 - 80), (506 - 500)))) = 9 nm
    max(0, (15 - min((100 - 80), (515 - 500)))) = 0 nm
    max(0, (10 - min((200 - 193), (670 - 650)))) = 3 nm
