# Remove shared perimeter

Two adjacent diffusion rectangles share an edge. Compute exposed union perimeter minus target.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (nm) = 40

Both source rectangles include the internal seam, which disappears from the union boundary.

## Correction

Trace the common seam and subtract it from both contributions.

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

Why does perimeter need twice the shared-edge correction?

Both source rectangles include the internal seam, which disappears from the union boundary. Trace the common seam and subtract it from both contributions.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    perim_a perim_b shared target

    tclsh check.tcl 640 520 100 920
    bash check.sh 640 520 100 920
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    (((640 + 520) - (2 * 100)) - 920) = 40 nm
    (((640 + 520) - (2 * 120)) - 920) = 0 nm
    (((500 + 400) - (2 * 50)) - 800) = 0 nm
