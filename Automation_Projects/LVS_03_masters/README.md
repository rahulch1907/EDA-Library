# Resolve missing subcircuits

Scan every single-line X call, including unused scopes. Check the final master token and positional arity against local .SUBCKT headers. Parameters and include loading are outside this scan.

## Reproduce

    node project.cjs original.txt
    node project.cjs repaired.txt
    node project.cjs challenge.txt csv
    node project.cjs --test

Use Node.js 20 or later. Exit 1 means review findings, 0 means clear and 2 means an input or execution error. The syntax and batch tools capture parse errors as findings. The --test option verifies that all expected findings are reproduced.

## Explain the evidence

The slash before a CDL master is a separator. The lookup key INV_X2 occurs twice but never appears as a definition. The checker gives one finding per call site.

Resolve the intended library revision and use the matching master. Compare pin counts as a separate step. A known master with a missing supply is still an invalid binding.

## Challenge

Predict the number of flagged rows in challenge.txt. Trace every flag to its source. Compare with challenge-result.json only after making a prediction.

Which information distinguishes an absent master from an incomplete call?

1. Definition lookup followed by formal and actual counts.
2. The number of MOS devices in the top.
3. Only the first letter of the instance.

## Python exercise

Rows contain actual count and formal count. A negative formal count means the master is missing. Count invalid call sites.

    cd python
    python3 grade.py
    python3 grade.py --reference

Implement measure in exercise.py before grading. The first command checks your solution against three examples. The second grades check.py. Tests cover supplied examples only. Keep original files for regression testing.

## Answer

1 flagged row(s) in the challenge. Definition lookup followed by formal and actual counts.

Synthetic inputs. A clear screen is limited to this project and cannot certify signoff.
