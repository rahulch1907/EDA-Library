# Parse a SPICE/CDL inventory

Expand a two-stage buffer and check the number of device cards by model. Use M, R, C or X cards with a single root. Separate the netlist from the expected inventory with ---.

## Reproduce

    node project.cjs original.txt
    node project.cjs repaired.txt
    node project.cjs challenge.txt csv
    node project.cjs --test

Use Node.js 20 or later. Exit 1 means review findings, 0 means clear and 2 means an input or execution error. The syntax and batch tools capture parse errors as findings. The --test option verifies that all expected findings are reproduced.

## Explain the evidence

A single MN definition is instantiated twice. A model typo removes both expected NM cards and creates two unexpected NMX cards. Card counts deliberately ignore M and NF.

Start at X1/MN and X2/MN. Locate the shared definition and restore its NM model. Confirm that the expected inventory includes each intended model and no unexpected cards.

## Challenge

Predict the number of flagged rows in challenge.txt. Trace every flag to its source. Compare with challenge-result.json only after making a prediction.

Why can one change in a leaf definition produce two affected paths?

1. Each MOS always counts as two devices.
2. Both calls expand the same master.
3. A slash in a CDL call duplicates its instance.

## Python exercise

Count distinct models whose observed multiplicity differs from the required list. Each row is one card.

    cd python
    python3 grade.py
    python3 grade.py --reference

Implement measure in exercise.py before grading. The first command checks your solution against three examples. The second grades check.py. Tests cover supplied examples only. Keep original files for regression testing.

## Answer

3 flagged row(s) in the challenge. Both calls expand the same master.

Synthetic inputs. A clear screen is limited to this project and cannot certify signoff.
