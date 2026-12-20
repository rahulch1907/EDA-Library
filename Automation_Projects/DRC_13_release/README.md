# Reconcile the DRC release ledger

Balance baseline against retained plus removed. Balance current against retained plus new. Every new marker needs review. Count one hold per bad cell and rule combination.

## Reproduce

    node project.cjs original.txt
    node project.cjs repaired.txt
    node project.cjs challenge.txt csv
    node project.cjs --test

Use Node.js 20 or later. Exit 1 means review findings, 0 means clear and 2 means an input or execution error. The syntax and batch tools capture parse errors as findings. The --test option verifies that all expected findings are reproduced.

## Explain the evidence

The buffer has one unreviewed new marker even though its total fell. The inverter loses one baseline marker without recording a removal. These are different failures of release evidence.

Recover the exact marker sets and account for each removal. Review each new marker before updating reviewed counts. A balanced ledger still needs independent rule coverage evidence.

## Challenge

Predict the number of flagged rows in challenge.txt. Trace every flag to its source. Compare with challenge-result.json only after making a prediction.

What must happen before lower totals support a release decision?

1. Reconcile marker identities, scope and review disposition.
2. Subtract one total from the other.
3. Discard the old run once a new one exists.

## Python exercise

Rows contain baseline, retained, introduced, removed and current. Count rows failing either conservation check.

    cd python
    python3 grade.py
    python3 grade.py --reference

Implement measure in exercise.py before grading. The first command checks your solution against three examples. The second grades check.py. Tests cover supplied examples only. Keep original files for regression testing.

## Answer

1 flagged row(s) in the challenge. Reconcile marker identities, scope and review disposition.

Synthetic inputs. A clear screen is limited to this project and cannot certify signoff.
