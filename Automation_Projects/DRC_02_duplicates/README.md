# Find duplicate markers

Use the complete cell, rule, layer and bounding box as a key. Each key repeated at least twice earns one flag. Preserve original line numbers.

## Reproduce

    node project.cjs original.txt
    node project.cjs repaired.txt
    node project.cjs challenge.txt csv
    node project.cjs --test

Use Node.js 20 or later. Exit 1 means review findings, 0 means clear and 2 means an input or execution error. The syntax and batch tools capture parse errors as findings. The --test option verifies that all expected findings are reproduced.

## Explain the evidence

The same box carries two different rule IDs. One rule repeats at that box. Dropping the rule from the key would suppress independent evidence.

Inspect the contributing lines and tile ownership. Deduplicate only confirmed repetitions of the same event. The CSV contains bounding boxes, so distinct shapes can still share a key.

## Challenge

Predict the number of flagged rows in challenge.txt. Trace every flag to its source. Compare with challenge-result.json only after making a prediction.

Which pair requires further review before deduplication?

1. Two copies of one verified event.
2. Two rules at identical coordinates.
3. One file compared with its exact copy.

## Python exercise

Each row contains cell, rule and box ID. Count occurrences beyond the first for each complete key.

    cd python
    python3 grade.py
    python3 grade.py --reference

Implement measure in exercise.py before grading. The first command checks your solution against three examples. The second grades check.py. Tests cover supplied examples only. Keep original files for regression testing.

## Answer

2 flagged row(s) in the challenge. Two rules at identical coordinates.

Synthetic inputs. A clear screen is limited to this project and cannot certify signoff.
