# Cluster neighboring markers

Group by cell, rule and layer. Connect rectangles whose Euclidean box separation is at most 50 nm. Flag each connected component containing at least three markers.

## Reproduce

    node project.cjs original.txt
    node project.cjs repaired.txt
    node project.cjs challenge.txt csv
    node project.cjs --test

Use Node.js 20 or later. Exit 1 means review findings, 0 means clear and 2 means an input or execution error. The syntax and batch tools capture parse errors as findings. The --test option verifies that all expected findings are reproduced.

## Explain the evidence

The first and third boxes are 100 nm apart, yet each is 40 nm from the middle box. Transitive connectivity creates a single three-marker cluster. The distant fourth box stays separate.

Follow the linking marker before treating the whole cluster as one repair. Inspect each associated rule independently and retain the contributing line numbers.

## Challenge

Predict the number of flagged rows in challenge.txt. Trace every flag to its source. Compare with challenge-result.json only after making a prediction.

Can two boxes farther than the radius share a cluster?

1. Only if their coordinates match exactly.
2. Yes, through a chain of qualifying neighbors.
3. Never, because every pair must be neighbors.

## Python exercise

Sort point coordinates in nm. Join adjacent points at most 50 nm apart. Count connected groups with at least three points.

    cd python
    python3 grade.py
    python3 grade.py --reference

Implement measure in exercise.py before grading. The first command checks your solution against three examples. The second grades check.py. Tests cover supplied examples only. Keep original files for regression testing.

## Answer

2 flagged row(s) in the challenge. Yes, through a chain of qualifying neighbors.

Synthetic inputs. A clear screen is limited to this project and cannot certify signoff.
