# Check projected spacing

Measure gaps between separated M1 rectangles with positive edge projection. Count each facing pair below the nm limit. Diagonal-only pairs are excluded.

## Reproduce

    node project.cjs original.txt
    node project.cjs repaired.txt
    node project.cjs challenge.txt csv
    node project.cjs --test

Use Node.js 20 or later. Exit 1 means review findings, 0 means clear and 2 means an input or execution error. The syntax and batch tools capture parse errors as findings. The --test option verifies that all expected findings are reproduced.

## Explain the evidence

The facing x gap is 179 − 120 = 59 nm. The vertical gap is exactly 60 nm and remains legal. A corner distance belongs to a different measurement policy.

Capture the two edges and the common projected interval. Move the second track to x=180 and recheck both orientations before accepting the fix.

## Challenge

Predict the number of flagged rows in challenge.txt. Trace every flag to its source. Compare with challenge-result.json only after making a prediction.

When is a diagonal pair excluded here?

1. When neither axis has positive common projection.
2. When both rectangles lie on M1.
3. Only when their widths are identical.

## Python exercise

Rows contain positive gap, common projection and spacing threshold in nm. Count strictly undersized gaps with positive projection.

    cd python
    python3 grade.py
    python3 grade.py --reference

Implement measure in exercise.py before grading. The first command checks your solution against three examples. The second grades check.py. Tests cover supplied examples only. Keep original files for regression testing.

## Answer

2 flagged row(s) in the challenge. When neither axis has positive common projection.

Synthetic inputs. A clear screen is limited to this project and cannot certify signoff.
