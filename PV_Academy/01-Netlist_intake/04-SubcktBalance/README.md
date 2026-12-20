# Check subcircuit closure

Only the open count includes commented headers. Return active openings minus active endings.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Result (directives) = 2

A text search counted disabled headers. A nonzero remainder after filtering suggests a structural error.

## Correction

Tokenize active statements and pair each .SUBCKT with its own .ENDS.

After the change you should see Result (directives) = 0. Compare the two JSON files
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

Why is a zero directive balance insufficient for valid nesting?

A text search counted disabled headers. A nonzero remainder after filtering suggests a structural error. Tokenize active statements and pair each .SUBCKT with its own .ENDS.

## Three-language practice

Run these from the extracted package. Arguments follow the field order below. Use integers from 0 to 99999 in the stated units.

    opened closed ignored

    tclsh check.tcl 42 37 3
    bash check.sh 42 37 3
    python3 check.py challenge.json

Worked arithmetic for the original, corrected and challenge examples

    ((42 - 3) - 37) = 2 directives
    ((42 - 3) - 39) = 0 directives
    ((52 - 4) - 48) = 0 directives
