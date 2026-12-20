# Explain series and parallel reduction

Compare strict topology, then enable series resistor and compatible parallel reduction. Only the reduced verdict contributes a flag. Inspect the intermediate operations.

## Reproduce

    node project.cjs original.txt
    node project.cjs repaired.txt
    node project.cjs challenge.txt csv
    node project.cjs --test

Use Node.js 20 or later. Exit 1 means review findings, 0 means clear and 2 means an input or execution error. The syntax and batch tools capture parse errors as findings. The --test option verifies that all expected findings are reproduced.

## Explain the evidence

A private degree-two junction allows 100 Ω and 200 Ω to combine into 300 Ω. A second 300 Ω branch is in parallel, so the resulting network is 150 Ω. A branch at the junction changes the reduction conditions.

Check whether N has another endpoint or is a port. If it is private, compare the reduced resistance with 150 Ω. Preserve the trace so the two operations remain auditable.

## Challenge

Predict the number of flagged rows in challenge.txt. Trace every flag to its source. Compare with challenge-result.json only after making a prediction.

What blocks series collapse at an intermediate node?

1. A third terminal attached to the junction.
2. Equal resistor values.
3. The resistor names starting with R.

## Python exercise

Rows contain two resistance values, node degree, port bit and proposed series resistance. Count unsafe or incorrect proposals.

    cd python
    python3 grade.py
    python3 grade.py --reference

Implement measure in exercise.py before grading. The first command checks your solution against three examples. The second grades check.py. Tests cover supplied examples only. Keep original files for regression testing.

## Answer

1 flagged row(s) in the challenge. A third terminal attached to the junction.

Synthetic inputs. A clear screen is limited to this project and cannot certify signoff.
