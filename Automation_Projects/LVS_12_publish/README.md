# Generate an HTML and CSV review

Gate each declared job on PASS, exact revision and zero open issues. A job earns at most one hold with every reason retained. Export the evidence table as HTML or CSV.

## Reproduce

    node project.cjs original.txt
    node project.cjs repaired.txt
    node project.cjs challenge.txt csv
    node project.cjs --test

Use Node.js 20 or later. Exit 1 means review findings, 0 means clear and 2 means an input or execution error. The syntax and batch tools capture parse errors as findings. The --test option verifies that all expected findings are reproduced.

## Explain the evidence

The stale inverter report belongs to r3. The failed buffer has three outstanding issues. Both need attention, but counting each reason as a separate job inflates the queue.

Refresh the stale report and clear each outstanding failure. Export the HTML for reading and CSV for filtering. This ledger covers supplied rows only, so verify the job manifest separately.

## Challenge

Predict the number of flagged rows in challenge.txt. Trace every flag to its source. Compare with challenge-result.json only after making a prediction.

What evidence belongs with a published job verdict?

1. Only the final color of its dashboard row.
2. The exact revision, completion status and open issue count.
3. Only the report file size.

## Python exercise

Rows have verdict, actual revision, target revision and open count. Count jobs that must be held, once per job.

    cd python
    python3 grade.py
    python3 grade.py --reference

Implement measure in exercise.py before grading. The first command checks your solution against three examples. The second grades check.py. Tests cover supplied examples only. Keep original files for regression testing.

## Answer

1 flagged row(s) in the challenge. The exact revision, completion status and open issue count.

Synthetic inputs. A clear screen is limited to this project and cannot certify signoff.
