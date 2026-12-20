# Check maximum density after fill

Compute excess union area over the rounded-down maximum allowed fill area.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (µm²) = 350

A fill candidate can solve a minimum problem but exceed the ceiling in another window.

## Correction

Audit candidate overlap against the original layer before accepting the fill.

After the change you should see Result (µm²) = 0. Compare the two JSON files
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

What is the difference between gross inserted area and net new metal?

A fill candidate can solve a minimum problem but exceed the ceiling in another window. Audit candidate overlap against the original layer before accepting the fill.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    usable original added overlap max_pct

    tclsh check.tcl 8000 4900 1250 200 70
    bash check.sh 8000 4900 1250 200 70
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    max(0, (((4900 + 1250) - 200) - ((8000 * 70)//100))) = 350 µm²
    max(0, (((4900 + 900) - 200) - ((8000 * 70)//100))) = 0 µm²
    max(0, (((4100 + 500) - 100) - ((6000 * 72)//100))) = 180 µm²
