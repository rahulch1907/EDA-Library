# Measure eligible fill area

Subtract the union of keepouts and routed area outside keepouts. Return eligible area minus reported area.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (µm²) = 300

Subtracting both keepouts independently removes their shared area twice.

## Correction

Build the keepout union first and clip routing to its complement.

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

When is summing individual exclusions safe?

Subtracting both keepouts independently removes their shared area twice. Build the keepout union first and clip routing to its complement.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    window keepout_a keepout_b common routed reported

    tclsh check.tcl 10000 2200 900 300 3400 3500
    bash check.sh 10000 2200 900 300 3400 3500
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    (((((10000 - 2200) - 900) + 300) - 3400) - 3500) = 300 µm²
    (((((10000 - 2200) - 900) + 300) - 3400) - 3800) = 0 µm²
    (((((7200 - 800) - 600) + 100) - 2000) - 3900) = 0 µm²
