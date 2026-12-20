# Check both via landings

Measure every V1 cut against M1 and M2 independently. Require the specified nm enclosure on all sides. Count one violation per failing cut and landing layer.

## Reproduce

    node project.cjs original.txt
    node project.cjs repaired.txt
    node project.cjs challenge.txt csv
    node project.cjs --test

Use Node.js 20 or later. Exit 1 means review findings, 0 means clear and 2 means an input or execution error. The syntax and batch tools capture parse errors as findings. The --test option verifies that all expected findings are reproduced.

## Explain the evidence

The cut begins 25 nm from the M1 left edge but only 15 nm from the M2 left edge. A lower-metal-only test passes. Positive overlap is weaker than full enclosure.

Calculate west, east, south and north extensions for each metal. Move the cut to (30,30), then verify the opposite edges still satisfy the limit.

## Challenge

Predict the number of flagged rows in challenge.txt. Trace every flag to its source. Compare with challenge-result.json only after making a prediction.

How many measurements define the worst margin for one rectangular landing?

1. Only the horizontal offset.
2. Only the overlap area.
3. Four signed side distances.

## Python exercise

Each row has west, east, south, north and required nm. Count failed landings once, even if two sides are deficient.

    cd python
    python3 grade.py
    python3 grade.py --reference

Implement measure in exercise.py before grading. The first command checks your solution against three examples. The second grades check.py. Tests cover supplied examples only. Keep original files for regression testing.

## Answer

2 flagged row(s) in the challenge. Four signed side distances.

Synthetic inputs. A clear screen is limited to this project and cannot certify signoff.
