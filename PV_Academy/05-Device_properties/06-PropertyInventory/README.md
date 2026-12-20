# Find absent device properties

Calculate required values minus observed required values. The reported field count includes optional values.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (values) = 6

A parser default can turn absent parameters into plausible numeric zeroes.

## Correction

Classify each absence against the required model schema before comparing numeric values.

After the change you should see Result (values) = 0. Compare the two JSON files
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

Why distinguish an absent property from an explicit zero?

A parser default can turn absent parameters into plausible numeric zeroes. Classify each absence against the required model schema before comparing numeric values.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    paired required_per_device fields_seen optional_seen

    tclsh check.tcl 20 4 77 3
    bash check.sh 20 4 77 3
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    (((20 * 4) - 77) + 3) = 6 values
    (((20 * 4) - 83) + 3) = 0 values
    (((12 * 6) - 74) + 2) = 0 values
