# Measure minimum track width

Use the shorter dimension of every separated M1 rectangle. The integer above --- is the minimum width in nm. Flag each rectangle strictly below it.

## Reproduce

    node project.cjs original.txt
    node project.cjs repaired.txt
    node project.cjs challenge.txt csv
    node project.cjs --test

Use Node.js 20 or later. Exit 1 means review findings, 0 means clear and 2 means an input or execution error. The syntax and batch tools capture parse errors as findings. The --test option verifies that all expected findings are reproduced.

## Explain the evidence

The first track is vertical while the second is horizontal. Reading x span alone misses a short y span. A legal rectangle at exactly 100 nm distinguishes < from ≤.

Compute both spans, compare the smaller to the minimum and inspect its margin. Widen the offending track and rerun spacing. This rectangle model omits connected polygons.

## Challenge

Predict the number of flagged rows in challenge.txt. Trace every flag to its source. Compare with challenge-result.json only after making a prediction.

Why include a rotated narrow control?

1. It catches a width implementation that tests only x span.
2. It changes the rule threshold.
3. Rotation always creates a notch.

## Python exercise

Rows contain width, height and minimum in nm. Count rectangles with a short side strictly below the minimum.

    cd python
    python3 grade.py
    python3 grade.py --reference

Implement measure in exercise.py before grading. The first command checks your solution against three examples. The second grades check.py. Tests cover supplied examples only. Keep original files for regression testing.

## Answer

2 flagged row(s) in the challenge. It catches a width implementation that tests only x span.

Synthetic inputs. A clear screen is limited to this project and cannot certify signoff.
