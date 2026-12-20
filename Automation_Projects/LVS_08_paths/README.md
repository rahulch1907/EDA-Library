# Trace a hierarchical mismatch

Compare exact named paths and pin contracts before checking the flattened circuit. Each local contract discrepancy is a finding. The summary carries the flat verdict separately.

## Reproduce

    node project.cjs original.txt
    node project.cjs repaired.txt
    node project.cjs challenge.txt csv
    node project.cjs --test

Use Node.js 20 or later. Exit 1 means review findings, 0 means clear and 2 means an input or execution error. The syntax and batch tools capture parse errors as findings. The --test option verifies that all expected findings are reproduced.

## Explain the evidence

The second call reverses input and output. Two wrong bindings at one call can create many downstream symptoms. An edit to one master can instead repeat on several paths.

Compare X2 against the header for INV. Correct the two arguments at the parent call, then repeat the contract and flattened comparisons. Retain both source line numbers.

## Challenge

Predict the number of flagged rows in challenge.txt. Trace every flag to its source. Compare with challenge-result.json only after making a prediction.

Which edit affects every use of a repeated master?

1. Changing a device in the shared definition.
2. Changing only the path shown in a report.
3. Renaming one parent label in a separate top.

## Python exercise

Rows hold a master name and a mismatched definition line. Count distinct source locations, even when many paths repeat them.

    cd python
    python3 grade.py
    python3 grade.py --reference

Implement measure in exercise.py before grading. The first command checks your solution against three examples. The second grades check.py. Tests cover supplied examples only. Keep original files for regression testing.

## Answer

2 flagged row(s) in the challenge. Changing a device in the shared definition.

Synthetic inputs. A clear screen is limited to this project and cannot certify signoff.
