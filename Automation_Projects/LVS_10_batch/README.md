# Run a batch regression

Run independent small LVS comparisons. Use JOB name, two netlists separated by ---, and === between jobs. Each mismatch, parser error or inconclusive job counts once.

## Reproduce

    node project.cjs original.txt
    node project.cjs repaired.txt
    node project.cjs challenge.txt csv
    node project.cjs --test

Use Node.js 20 or later. Exit 1 means review findings, 0 means clear and 2 means an input or execution error. The syntax and batch tools capture parse errors as findings. The --test option verifies that all expected findings are reproduced.

## Explain the evidence

The buffer fails even though the independent inverter job can pass. One job contributes at most one failure to the batch ledger, even if it carries multiple symptoms.

Read the first reported difference for each failing job. Review the full pair before correcting calls and widths. A malformed deck is isolated to its job so the remaining cases still run.

## Challenge

Predict the number of flagged rows in challenge.txt. Trace every flag to its source. Compare with challenge-result.json only after making a prediction.

Why retain errors as separate job statuses?

1. A parser failure gives no circuit comparison verdict.
2. An error is evidence of clean connectivity.
3. It lets you ignore a missing cell.

## Python exercise

Each row contains process exit code and comparison status. Count jobs without both exit 0 and MATCH.

    cd python
    python3 grade.py
    python3 grade.py --reference

Implement measure in exercise.py before grading. The first command checks your solution against three examples. The second grades check.py. Tests cover supplied examples only. Keep original files for regression testing.

## Answer

1 flagged row(s) in the challenge. A parser failure gives no circuit comparison verdict.

Synthetic inputs. A clear screen is limited to this project and cannot certify signoff.
