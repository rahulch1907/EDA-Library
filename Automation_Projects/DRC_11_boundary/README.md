# Test strict rule boundaries

For each rule check observations against a strict minimum. Require measurements one nm below, exactly at and one nm above the limit. Each missing or wrong observation is a flag.

## Reproduce

    node project.cjs original.txt
    node project.cjs repaired.txt
    node project.cjs challenge.txt csv
    node project.cjs --test

Use Node.js 20 or later. Exit 1 means review findings, 0 means clear and 2 means an input or execution error. The syntax and batch tools capture parse errors as findings. The --test option verifies that all expected findings are reproduced.

## Explain the evidence

A check using ≤ instead of < can agree on both neighbors while disagreeing at equality. Observing only the obvious failures would miss this regression.

Confirm the rule wording and database grid. Restore a passing equality control. Run each side of the boundary again and retain both observed and expected states.

## Challenge

Predict the number of flagged rows in challenge.txt. Trace every flag to its source. Compare with challenge-result.json only after making a prediction.

Which observation distinguishes < from ≤ on an integer grid?

1. A measurement two grid steps below.
2. A measurement equal to the threshold.
3. A measurement two grid steps above.

## Python exercise

Each row contains measured nm, minimum nm and observed flag (1 for violation). Count disagreements with the strict minimum rule.

    cd python
    python3 grade.py
    python3 grade.py --reference

Implement measure in exercise.py before grading. The first command checks your solution against three examples. The second grades check.py. Tests cover supplied examples only. Keep original files for regression testing.

## Answer

2 flagged row(s) in the challenge. A measurement equal to the threshold.

Synthetic inputs. A clear screen is limited to this project and cannot certify signoff.
