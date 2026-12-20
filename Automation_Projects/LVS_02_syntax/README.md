# Validate a netlist before launch

Run the supported parser to its first blocking error. Check card names, terminals, W and L, hierarchy expansion and closing statements. A parse failure counts once.

## Reproduce

    node project.cjs original.txt
    node project.cjs repaired.txt
    node project.cjs challenge.txt csv
    node project.cjs --test

Use Node.js 20 or later. Exit 1 means review findings, 0 means clear and 2 means an input or execution error. The syntax and batch tools capture parse errors as findings. The --test option verifies that all expected findings are reproduced.

## Explain the evidence

The first transistor repeats W. Accepting the last value silently discards the original width. A parser error stops expansion, so later errors may still be hidden.

Keep the reviewed W=600n value and remove the duplicate field. Parse again, then inspect the normalized device list before comparing connectivity.

## Challenge

Predict the number of flagged rows in challenge.txt. Trace every flag to its source. Compare with challenge-result.json only after making a prediction.

What is the defensible response to two W values on one card?

1. Keep the larger value automatically.
2. Add them as parallel fingers.
3. Reject the ambiguity and verify the intended value.

## Python exercise

Rows hold parameter names for a single MOS. Count rows with repeated names, ignoring ASCII case.

    cd python
    python3 grade.py
    python3 grade.py --reference

Implement measure in exercise.py before grading. The first command checks your solution against three examples. The second grades check.py. Tests cover supplied examples only. Keep original files for regression testing.

## Answer

1 flagged row(s) in the challenge. Reject the ambiguity and verify the intended value.

Synthetic inputs. A clear screen is limited to this project and cannot certify signoff.
