# Compare MOS properties

Align MOS cards by expanded path. Compare the model, ordered D G S B terminals, W, L, M and NF exactly. W and L are displayed in nm. The first deck is the denominator for percent changes.

## Reproduce

    node project.cjs original.txt
    node project.cjs repaired.txt
    node project.cjs challenge.txt csv
    node project.cjs --test

Use Node.js 20 or later. Exit 1 means review findings, 0 means clear and 2 means an input or execution error. The syntax and batch tools capture parse errors as findings. The --test option verifies that all expected findings are reproduced.

## Explain the evidence

The PM width changes from 600 to 550 nm. In the NM row NF changes independently. Combining those discrepancies into a single width ratio hides the nature of the change.

Normalize units first. Keep the raw NF and M fields, check the source convention, then restore the intended width and finger count. This audit assumes identical instance paths.

## Challenge

Predict the number of flagged rows in challenge.txt. Trace every flag to its source. Compare with challenge-result.json only after making a prediction.

Why compare NF independently of W?

1. NF always encodes channel length.
2. A source can already report a total width.
3. NF identifies the well terminal.

## Python exercise

Rows contain positive reference and measured widths in nm. Count widths outside an inclusive 1% band using integer products.

    cd python
    python3 grade.py
    python3 grade.py --reference

Implement measure in exercise.py before grading. The first command checks your solution against three examples. The second grades check.py. Tests cover supplied examples only. Keep original files for regression testing.

## Answer

3 flagged row(s) in the challenge. A source can already report a total width.

Synthetic inputs. A clear screen is limited to this project and cannot certify signoff.
