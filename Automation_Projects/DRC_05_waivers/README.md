# Audit waiver scope and expiry

Put a review date before the CSV. Flag each row with an expired approval or mismatched cell or rule. Expiry is inclusive. The checker never suppresses a marker.

## Reproduce

    node project.cjs original.txt
    node project.cjs repaired.txt
    node project.cjs challenge.txt csv
    node project.cjs --test

Use Node.js 20 or later. Exit 1 means review findings, 0 means clear and 2 means an input or execution error. The syntax and batch tools capture parse errors as findings. The --test option verifies that all expected findings are reproduced.

## Explain the evidence

One exception expired the day before review. The other belongs to a different cell. A matching rule name is insufficient when the approval has narrower scope.

Retain the evidence and request review under the correct scope. The repaired fixture represents separately confirmed approvals. Never extend a real expiry simply to clear a check.

## Challenge

Predict the number of flagged rows in challenge.txt. Trace every flag to its source. Compare with challenge-result.json only after making a prediction.

Is an approval valid on its listed expiry date in this policy?

1. No, comparison is strictly before expiry.
2. Yes, regardless of scope.
3. Yes, through that date if the scope also matches.

## Python exercise

Rows contain review and expiry dates in YYYYMMDD plus actual and approved rule IDs. Count expired or wrong-rule approvals.

    cd python
    python3 grade.py
    python3 grade.py --reference

Implement measure in exercise.py before grading. The first command checks your solution against three examples. The second grades check.py. Tests cover supplied examples only. Keep original files for regression testing.

## Answer

1 flagged row(s) in the challenge. Yes, through that date if the scope also matches.

Synthetic inputs. A clear screen is limited to this project and cannot certify signoff.
