# Compare marker revisions

Match candidate boxes one to one against baseline occurrences. Flag new markers and scope warnings. Keep removed markers visible. Coordinate matching is exact in nm.

## Reproduce

    node project.cjs original.txt
    node project.cjs repaired.txt
    node project.cjs challenge.txt csv
    node project.cjs --test

Use Node.js 20 or later. Exit 1 means review findings, 0 means clear and 2 means an input or execution error. The syntax and batch tools capture parse errors as findings. The --test option verifies that all expected findings are reproduced.

## Explain the evidence

One original box vanishes, another appears. The marker total stays at two. Consuming matched occurrences prevents a duplicated candidate box from reusing a single baseline record.

Review removed and introduced sets separately. A shifted marker can appear in both lists. Check the shape identity and placement before declaring a regression.

## Challenge

Predict the number of flagged rows in challenge.txt. Trace every flag to its source. Compare with challenge-result.json only after making a prediction.

Why use occurrence counts for an exact marker diff?

1. One baseline box must match at most one candidate occurrence.
2. A bounding box uniquely identifies the physical root cause.
3. It makes rule and cell names optional.

## Python exercise

Use multiset subtraction to count candidate occurrences left over after consuming the matching baseline keys.

    cd python
    python3 grade.py
    python3 grade.py --reference

Implement measure in exercise.py before grading. The first command checks your solution against three examples. The second grades check.py. Tests cover supplied examples only. Keep original files for regression testing.

## Answer

2 flagged row(s) in the challenge. One baseline box must match at most one candidate occurrence.

Synthetic inputs. A clear screen is limited to this project and cannot certify signoff.
