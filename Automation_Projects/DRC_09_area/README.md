# Check per-shape metal area

Compare the area of each supplied M1 rectangle to the nm² threshold. Rectangles are independent source shapes. No union or hole reconstruction is implied.

## Reproduce

    node project.cjs original.txt
    node project.cjs repaired.txt
    node project.cjs challenge.txt csv
    node project.cjs --test

Use Node.js 20 or later. Exit 1 means review findings, 0 means clear and 2 means an input or execution error. The syntax and batch tools capture parse errors as findings. The --test option verifies that all expected findings are reproduced.

## Explain the evidence

The first rectangle covers 8900 nm², so the remaining requirement is 100 nm². A second rectangle with surplus metal cannot offset a local area shortfall.

Check the actual rule for how shapes are grouped. In this fixture extend the first rectangle by 1 nm across a 100 nm edge and retest adjacent spacing.

## Challenge

Predict the number of flagged rows in challenge.txt. Trace every flag to its source. Compare with challenge-result.json only after making a prediction.

Why is summing the areas unsafe for a per-shape check?

1. Every metal rectangle has identical width.
2. A large shape can conceal a smaller failing shape.
3. The area threshold uses linear nm.

## Python exercise

Rows contain outer width and height, internal hole width and height, then minimum nm². Count deficits after removing the hole.

    cd python
    python3 grade.py
    python3 grade.py --reference

Implement measure in exercise.py before grading. The first command checks your solution against three examples. The second grades check.py. Tests cover supplied examples only. Keep original files for regression testing.

## Answer

2 flagged row(s) in the challenge. A large shape can conceal a smaller failing shape.

Synthetic inputs. A clear screen is limited to this project and cannot certify signoff.
