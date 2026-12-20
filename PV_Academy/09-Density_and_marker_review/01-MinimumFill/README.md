# Compute a minimum fill deficit

Metal is already clipped to the eligible region. Round the minimum required area up to a whole square micrometer and return missing area.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (µm²) = 180

The effective denominator excludes blocked regions.

## Correction

Intersect exclusions with the window before calculating the minimum legal integer area.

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

Why round up when a minimum area is fractional?

The effective denominator excludes blocked regions. Intersect exclusions with the window before calculating the minimum legal integer area.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    window excluded metal floor_pct

    tclsh check.tcl 10000 1000 3420 40
    bash check.sh 10000 1000 3420 40
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    max(0, (((((10000 - 1000) * 40) + 99)//100) - 3420)) = 180 µm²
    max(0, (((((10000 - 1000) * 40) + 99)//100) - 3600)) = 0 µm²
    max(0, (((((10000 - 800) * 38) + 99)//100) - 3590)) = 0 µm²
