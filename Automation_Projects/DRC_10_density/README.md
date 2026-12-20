# Measure clipped metal density

Union all M1 rectangles before clipping to each WINDOW. The first line is an integer minimum percentage. Flag windows below it using the exact area ratio.

## Reproduce

    node project.cjs original.txt
    node project.cjs repaired.txt
    node project.cjs challenge.txt csv
    node project.cjs --test

Use Node.js 20 or later. Exit 1 means review findings, 0 means clear and 2 means an input or execution error. The syntax and batch tools capture parse errors as findings. The --test option verifies that all expected findings are reproduced.

## Explain the evidence

The first two metal shapes overlap by 1000 nm². Their individual areas sum to 5500 nm², but the union covers only 4500 of 10000 nm². That difference reverses the 50% decision.

Review the eligible region and union once. Clip per window, then compare integer products to avoid rounding near the threshold. Recheck adjacent windows after adding fill.

## Challenge

Predict the number of flagged rows in challenge.txt. Trace every flag to its source. Compare with challenge-result.json only after making a prediction.

When does a sum of clipped areas overstate coverage?

1. When clipped shapes overlap.
2. When windows use integer coordinates.
3. When every shape lies outside the window.

## Python exercise

Rows contain window area, excluded area, clipped union metal and percentage floor. Use a positive eligible area. Count windows below the minimum without rounding.

    cd python
    python3 grade.py
    python3 grade.py --reference

Implement measure in exercise.py before grading. The first command checks your solution against three examples. The second grades check.py. Tests cover supplied examples only. Keep original files for regression testing.

## Answer

2 flagged row(s) in the challenge. When clipped shapes overlap.

Synthetic inputs. A clear screen is limited to this project and cannot certify signoff.
