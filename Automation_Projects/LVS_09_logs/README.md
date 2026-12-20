# Parse and qualify an LVS log

Scan a synthetic text summary for failure evidence. Each suspicious line counts once. Require exactly one final RESULT PASS line. All tokens are training conventions.

## Reproduce

    node project.cjs original.txt
    node project.cjs repaired.txt
    node project.cjs challenge.txt csv
    node project.cjs --test

Use Node.js 20 or later. Exit 1 means review findings, 0 means clear and 2 means an input or execution error. The syntax and batch tools capture parse errors as findings. The --test option verifies that all expected findings are reproduced.

## Explain the evidence

A copied PASS trailer can survive a terminated comparison. The log scanner retains the nonzero opens and the abort on distinct lines. Adding every count is unsafe because log sections can overlap.

Locate the first abort, check the job identity and regenerate a complete summary. Compare terminal evidence against the report before accepting its final status.

## Challenge

Predict the number of flagged rows in challenge.txt. Trace every flag to its source. Compare with challenge-result.json only after making a prediction.

How should a PASS trailer after an abort be treated?

1. Let the final token override earlier evidence.
2. Hold the result and reconcile the run identity.
3. Add every numeric field to the short count.

## Python exercise

Return 1 when a PASS is absent, repeated, nonfinal or contradicted by ABORT or FATAL tokens. Use uppercase tokens.

    cd python
    python3 grade.py
    python3 grade.py --reference

Implement measure in exercise.py before grading. The first command checks your solution against three examples. The second grades check.py. Tests cover supplied examples only. Keep original files for regression testing.

## Answer

2 flagged row(s) in the challenge. Hold the result and reconcile the run identity.

Synthetic inputs. A clear screen is limited to this project and cannot certify signoff.
