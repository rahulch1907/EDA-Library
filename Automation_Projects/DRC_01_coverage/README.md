# Qualify rule coverage

Group test cases by rule. Require an expected pass and an expected failure for every listed rule. Flag missing control classes and each unexpected observation separately.

## Reproduce

    node project.cjs original.txt
    node project.cjs repaired.txt
    node project.cjs challenge.txt csv
    node project.cjs --test

Use Node.js 20 or later. Exit 1 means review findings, 0 means clear and 2 means an input or execution error. The syntax and batch tools capture parse errors as findings. The --test option verifies that all expected findings are reproduced.

## Explain the evidence

The width rule has no illegal example. The spacing rule misses a deliberate violation. A clean output might indicate a disabled check rather than legal geometry.

Restore the negative width control and inspect rule enablement for S1. Keep the legal controls to catch a fix that becomes too aggressive.

## Challenge

Predict the number of flagged rows in challenge.txt. Trace every flag to its source. Compare with challenge-result.json only after making a prediction.

What catches a rule that flags every shape?

1. Only illegal layouts.
2. A larger count of rule names.
3. An expected-pass control.

## Python exercise

Rows contain rule ID and expected verdict. Count rules missing either PASS or FAIL examples.

    cd python
    python3 grade.py
    python3 grade.py --reference

Implement measure in exercise.py before grading. The first command checks your solution against three examples. The second grades check.py. Tests cover supplied examples only. Keep original files for regression testing.

## Answer

2 flagged row(s) in the challenge. An expected-pass control.

Synthetic inputs. A clear screen is limited to this project and cannot certify signoff.
