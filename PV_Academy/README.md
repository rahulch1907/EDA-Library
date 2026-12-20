# Rahul’s PV Academy · V12

Start in the PV Academy section of index.html. All ten chapters work in a browser. The separate Academy ZIP contains the same course scripts and examples as the PV_Academy folder in the full release.

## First session

1. In chapter 1 open **Account for included definitions**. Read the case brief. Two lists contain 35 and 15 required definitions, with four names in both. Their union contains 46. The reference needs 48, so two are missing.
2. For the challenge, 43 + 24 − 3 gives 64 supplied definitions. Subtract 64 from 65. Enter 2 and 1 in Calculate, then check both.
3. In Formula, enter the expression below. Try omitting overlap to see a counterexample. Solve it again with the overlap restored.

       needed - bundled - imported + overlap

4. In Scripts, switch languages and compare the data path. Python reads JSON. Tcl and Bash use positional arguments. The expected result follows each command as a comment.
5. In Solution, examine the corrected input. Two more distinct definitions are supplied. Open Edit inputs to test a different combination. Save your reasoning in Notes.
6. Select Chapter review. Flag each nonzero outcome regardless of sign, then diagnose the incident using the evidence. Submit all seven decisions. Save the review to keep an account of your answers, calculations and next checks.

Calculations and formulas earn separate checks. Passing both completes one Academy lab. Chapter reviews have their own progress. Manual package completion and the earlier practice counters stay separate. My progress can export and merge completed checks, saved notes, stars and workflows. The current lesson is remembered in this browser when local storage is available. Unsubmitted answers are temporary.

## Four study days

| Day | Chapters | What to save |
| --- | --- | --- |
| 1 | 01 Netlist intake and 02 Device recognition | A definition inventory and an explanation of the first lost channel |
| 2 | 03 Connectivity tracing, 04 Hierarchy and scope, 05 Device properties | A terminal-level witness, affected paths and a normalized width example |
| 3 | 06 Regression qualification, 07 Geometric measurements, 08 Cuts and enclosure | A fresh-job ledger, threshold test and worst-side enclosure decision |
| 4 | 09 Density and marker review, 10 Parasitics and reliability | A window calculation, coupling reconciliation and a three-language CSV |

Start with one lab in each chapter if you have limited time. Use the linked studios for layouts, extraction, hierarchy or rule practice. The case brief describes the surrounding problem. Each lesson uses an independent fixture.

## Run locally

Keep the existing Ubuntu installation and PDKs on your USB drive. Extract the archive to a new folder on the HDD. In Ubuntu, change to the extracted PV_Academy directory. Use Python 3.9 or newer, Tcl 8.6 and Bash with 64-bit arithmetic. Python uses only the standard library. Start with one language if the other interpreters are unavailable.

    python3 practice.py --chapter 1 --language python
    python3 practice.py --chapter 1 --language tcl
    python3 practice.py --chapter 1 --language bash
    python3 practice.py --report pv-results.csv

Each of the first three commands checks 18 examples. The final command runs 60 labs × 3 inputs × 3 languages, for 540 comparisons. Choose a fresh CSV name on each run. A missing interpreter or an output difference produces a failure. Check the actual and expected columns for that row. A match means the script reproduced the expected finding. A matching test may still report a deliberate design problem.

For the first exercise, run these commands from its folder.

    cd 01-Netlist_intake/01-IncludeClosure
    python3 check.py sample.json
    tclsh check.tcl 48 35 15 4
    bash check.sh 48 35 15 4

All three print Result (definitions) = 2. Change the imported count from 15 to 17 to obtain 0. The original, corrected and challenge data have corresponding expected text files. Copy a JSON example to a new filename before experimenting. Keep the originals for regression checks.

Run center in the website runs the Python entry for each new package against two examples or a custom input through a portable job or the local WSL launcher. The Academy runner tests all three languages and all three examples. Terminal CSV files and browser progress are independent.

## Reading the results

- Read the unit and direction in each prompt. A measured value minus its target can be negative. A shortfall clamped at zero has no negative values.
- The formula editor accepts field names, whole numbers, parentheses, +, -, *, //, min, max, abs, when(condition, yes, no) and comparisons. Double slash rounds the quotient down. A comparison returns 1 or 0. There is no variable assignment. The browser checks three supplied examples and one arithmetic variation per field. Passing this finite set does not prove equivalence on every possible input.
- Use integers from 0 to 99999 for raw input fields. Use whole percentages between 0 and 100 for percentage fields. Counts, areas, excluded sets and coordinate intervals must make physical sense. The exercises intentionally leave some of that validation to you.
- These examples use synthetic reports and simple geometry. They teach reconciliation and debugging. They do not parse complete vendor logs or run production signoff decks. Record the actual rule, revision, corner, measurement convention and hierarchy coverage when reviewing authorized work.

