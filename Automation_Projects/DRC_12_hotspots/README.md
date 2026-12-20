# Prioritize cell and rule hotspots

Rank marker counts by cell, rule and layer, independent of distance. Flag groups with at least three occurrences. These are workload counts before deduplication.

## Reproduce

    node project.cjs original.txt
    node project.cjs repaired.txt
    node project.cjs challenge.txt csv
    node project.cjs --test

Use Node.js 20 or later. Exit 1 means review findings, 0 means clear and 2 means an input or execution error. The syntax and batch tools capture parse errors as findings. The --test option verifies that all expected findings are reproduced.

## Explain the evidence

A distant occurrence still contributes to the BUF / W1 / M1 workload. The cluster tool can split those boxes into separate neighborhoods. Ranking does not establish common cause.

Review raw and deduplicated counts side by side. Inspect the highest-volume group first, then split it spatially to identify candidate fixes.

## Challenge

Predict the number of flagged rows in challenge.txt. Trace every flag to its source. Compare with challenge-result.json only after making a prediction.

Why can the hotspot count differ from the cluster count?

1. Clusters ignore layer names.
2. The ranking silently discards duplicate rows.
3. Ranking ignores distance while clustering uses it.

## Python exercise

Each row has a cell and rule. Count distinct groups with at least three occurrences, ignoring spatial distance.

    cd python
    python3 grade.py
    python3 grade.py --reference

Implement measure in exercise.py before grading. The first command checks your solution against three examples. The second grades check.py. Tests cover supplied examples only. Keep original files for regression testing.

## Answer

2 flagged row(s) in the challenge. Ranking ignores distance while clustering uses it.

Synthetic inputs. A clear screen is limited to this project and cannot certify signoff.
