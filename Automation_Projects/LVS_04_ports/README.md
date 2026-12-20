# Audit pin order and bindings

Compare two .SUBCKT root headers by index. Keep the first block as the reference and the second as the candidate. Each wrong position is one finding.

## Reproduce

    node project.cjs original.txt
    node project.cjs repaired.txt
    node project.cjs challenge.txt csv
    node project.cjs --test

Use Node.js 20 or later. Exit 1 means review findings, 0 means clear and 2 means an input or execution error. The syntax and batch tools capture parse errors as findings. The --test option verifies that all expected findings are reproduced.

## Explain the evidence

Both examples in the original pair contain the same four pin names. The first two slots are reversed. A set comparison would erase this distinction.

Restore the advertised slot order in the candidate and confirm callers bind the correct nets. A header-only change can change the meaning of a positional call.

## Challenge

Predict the number of flagged rows in challenge.txt. Trace every flag to its source. Compare with challenge-result.json only after making a prediction.

What does a pin set comparison lose?

1. The total number of distinct names.
2. The spelling of each retained name.
3. The binding between slot number and formal name.

## Python exercise

Count different slots, including every unmatched trailing pin. Use ordered, nonempty pin lists.

    cd python
    python3 grade.py
    python3 grade.py --reference

Implement measure in exercise.py before grading. The first command checks your solution against three examples. The second grades check.py. Tests cover supplied examples only. Keep original files for regression testing.

## Answer

3 flagged row(s) in the challenge. The binding between slot number and formal name.

Synthetic inputs. A clear screen is limited to this project and cannot certify signoff.
