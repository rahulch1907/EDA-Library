# Diff baseline and candidate runs

Compare two status tables by cell name. Flag each missing, failing, skipped or errored candidate cell. Retain recoveries and unchanged passes as evidence.

## Reproduce

    node project.cjs original.txt
    node project.cjs repaired.txt
    node project.cjs challenge.txt csv
    node project.cjs --test

Use Node.js 20 or later. Exit 1 means review findings, 0 means clear and 2 means an input or execution error. The syntax and batch tools capture parse errors as findings. The --test option verifies that all expected findings are reproduced.

## Explain the evidence

BUF was repaired but MUX regressed and NOR disappeared. The raw failure totals remain equal. Taking the union of keys makes the lost coverage visible.

Rerun the missing cell and localize the new failure. Store a separate recovery list. Match revisions, options and corner scope before interpreting any improvement.

## Challenge

Predict the number of flagged rows in challenge.txt. Trace every flag to its source. Compare with challenge-result.json only after making a prediction.

What makes a disappearing result a coverage issue?

1. Its prior status was PASS.
2. The report was sorted differently.
3. A previously scheduled cell has no fresh verdict.

## Python exercise

Count distinct baseline passing cells absent from the current passing list. Duplicates must be ignored.

    cd python
    python3 grade.py
    python3 grade.py --reference

Implement measure in exercise.py before grading. The first command checks your solution against three examples. The second grades check.py. Tests cover supplied examples only. Keep original files for regression testing.

## Answer

2 flagged row(s) in the challenge. A previously scheduled cell has no fresh verdict.

Synthetic inputs. A clear screen is limited to this project and cannot certify signoff.
