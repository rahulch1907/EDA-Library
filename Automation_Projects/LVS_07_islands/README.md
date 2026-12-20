# Isolate opens and shorts

Use stable terminal identities in a correspondence CSV. Group in both directions. One split reference group or one merged candidate group earns one flag.

## Reproduce

    node project.cjs original.txt
    node project.cjs repaired.txt
    node project.cjs challenge.txt csv
    node project.cjs --test

Use Node.js 20 or later. Exit 1 means review findings, 0 means clear and 2 means an input or execution error. The syntax and batch tools capture parse errors as findings. The --test option verifies that all expected findings are reproduced.

## Explain the evidence

OUT is split while S and T share one conductor. These two errors cancel in the total number of nets. A single physical merge may involve several net pairs.

Trace the U1.Y to U2.A route and check cut landings. Independently isolate the conductor joining U3.D and U4.D. Rebuild both directions after repair.

## Challenge

Predict the number of flagged rows in challenge.txt. Trace every flag to its source. Compare with challenge-result.json only after making a prediction.

What supports a possible short despite a correct overall count?

1. An internal net has a new name.
2. The output pin appears first.
3. Several reference nets map to the same extracted conductor.

## Python exercise

Rows pair a reference net and candidate net at an endpoint. Count split reference groups plus merged candidate groups.

    cd python
    python3 grade.py
    python3 grade.py --reference

Implement measure in exercise.py before grading. The first command checks your solution against three examples. The second grades check.py. Tests cover supplied examples only. Keep original files for regression testing.

## Answer

1 flagged row(s) in the challenge. Several reference nets map to the same extracted conductor.

Synthetic inputs. A clear screen is limited to this project and cannot certify signoff.
