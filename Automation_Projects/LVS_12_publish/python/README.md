# Count release holds

Rows have verdict, actual revision, target revision and open count. Count jobs that must be held, once per job.

## Reproduce the case

Extract into a fresh directory. Open a terminal there with Python 3.9+.
All dependencies are in the standard library.

    python3 check.py sample.json
    python3 check.py corrected.json
    python3 test.py

## How to read the finding

Finding count = 2

The stale inverter report belongs to r3. The failed buffer has three outstanding issues. Both need attention, but counting each reason as a separate job inflates the queue.

## Correction

Refresh the stale report and clear each outstanding failure. Export the HTML for reading and CSV for filtering. This ledger covers supplied rows only, so verify the job manifest separately.

After the change you should see Finding count = 0. Compare the two JSON files
to identify which fields changed. Try a third input and record the expected result
before running the command. An exit code of zero means a calculation completed.

## Where to use it

Triage mismatches before a second layout-versus-schematic comparison. Use this check on normalized exports with reviewed
units, names and assumptions. This is a small teaching model, with synthetic
values. It cannot establish signoff or replace a tool-specific reader.

## Common errors

Match field spelling and types in the sample. Each row has fixed columns.
Use small integers in the displayed units, nonzero denominators and ordered
vectors of the illustrated length. Empty vectors may have no defined measure.
Check aggregation and corner selection before interpreting the metric.

## Interview

What evidence belongs with a published job verdict?

The exact revision, completion status and open issue count. The stale inverter report belongs to r3. The failed buffer has three outstanding issues. Both need attention, but counting each reason as a separate job inflates the queue.

## Coding assignment

Implement measure in exercise.py. Try python3 grade.py to check all three datasets. Compare against the function in check.py with python3 grade.py --reference. This smaller exercise uses normalized records. The independent project uses the original text fixture.
