# Rahul’s EDA Library V15 · Device matching

The browser exercises work directly in index.html. They use synthetic SPICE examples with explicit teaching assumptions. A green circuit result describes the settings you selected. The diagnosis also checks which settings the exercise permits.

## Start with one parallel pair

1. Open Device matching and choose One device or two?
2. Select either extracted card to read its original line. Both branches share drain Y, gate A, source VSS and bulk VSS. Their model and channel length agree.
3. Enable Parallel & M. The two devices combine. Inspect Log to see the resulting 800 nm width, then select the diagnosis about equivalent parallel devices. Choose Check diagnosis.
4. Try exercise 6 with and without Swap D/S. A permissive switch can hide the reversed directional channel. Check the diagnosis with the required orientation preserved.
5. After identifying a fault, select Compare corrected pair. The correction changes the extracted teaching copy. Return to Original pair to repeat the experiment.

## Reading the workbench

Each bar represents one MOS card and its current effective width, on a common scale across the two sides. The divisions show NF, capped at 24 for display. M is included in the length. The bar is a width illustration, separate from the actual terminal order printed below it. A resistor or capacitor symbol represents a card with the listed endpoints. Click the card to inspect source lines. The diagrams are not physical layout geometry.

Use Devices for current groups, Log for reduction steps and mapped properties, and SPICE for raw inputs. A comparison can detect a mismatch even if a topology-only pairing exists. When topology differs, possible opens and shorts are clues based on common instance names. The first finding may be a symptom shared by several faults. An inconclusive result cannot pass.

### Width and terminal rules for this lab

- W is either total per copy or per finger, explicitly specified for both files in each case. Effective width is W × M or W × NF × M respectively. Effective width alone is insufficient to establish equivalence.
- Fold fingers multiplies per-finger W by NF, keeps total W unchanged and sets NF to one. Without it, NF stays an exact property. No physical finger merging is assumed outside this teaching profile.
- Parallel & M folds multiplicity into W, then combines MOS branches with the same terminal signature, model, exact length and remaining NF. Parallel resistances combine by reciprocal sum and parallel capacitances add. Gate and bulk always retain their roles.
- Swap D/S permits every MOS channel in the pair to reverse. Use it only when all affected models are symmetric under the exercise assumptions. Mixed symmetry requires a more specific policy than this global switch.
- Series R joins two different resistors only through an unanchored private node with exactly two incident ends and distinct outer nets. A tap, top pin or global reference can block the step. The workbench never replaces a series MOS chain with one transistor.
- The 1% band compares W, L, R and C against the absolute schematic value. The endpoints are inclusive, subject to numeric rounding. Model names, M and NF remain exact. The band cannot make incompatible branches eligible for grouping.

## Practice order

| Cases | Exercise | Key check |
| --- | --- | --- |
| 01–02 | Parallel widths and repeated copies | Reconcile raw cards with final devices. |
| 03–04 | Per-finger versus total W | Verify the export convention before using NF. |
| 05–06 | Terminal permutation | Distinguish a symmetric channel from a directional model. |
| 07–09 | Blocked merges | Check B, L and model separately. |
| 10–11 | Series resistance | Count all connections to the junction. |
| 12–13 | Width tolerance | Calculate the percentage against the reference. |
| 14 | Mixed bank | Normalize a bank with fingers, copies and reversed terminals. |

A case passes when the requested policy and selected diagnosis both agree with its evaluated result. The exact set of settings is part of the exercise. Reset clears the active selections. Completed exercises remain in My progress. Export and merge a backup to carry completion between browsers. Unsubmitted selections stay in local browser storage when enabled.

## Local pairs

Open pair accepts two small self-contained SPICE fragments. Use a single unambiguous .SUBCKT root with named ports per file. The browser preloads the current pair for experimentation. Local input stays in this tab and receives no exercise credit. Use Files to save your netlists, policy and JSON before leaving.

Use literal positive SI values or supported engineering suffixes, including k, u, n, p and f. MOS card order is instance, D, G, S, B, model, W, L and optional M and NF. The parser also accepts explicit R, C and X cards. Names are case-sensitive. Expressions, include directives, model libraries, commercial decks and mixed W conventions are outside this tool. See PV_Practice/README.md for exact limits, including 180 expanded devices, 1,200 instances, depth 24 and 800,000 characters per side.

## Terminal practice

From Rahul_Automation/LVS_Matching in Ubuntu, run the following commands individually. The browser and CLI use the same engine. The CLI needs Node.js 18 or newer. No npm packages are required.

    node match.cjs 01-parallel/reference.sp 01-parallel/extracted.sp 01-parallel/policy.json
    node match.cjs 07-bulk/reference.sp 07-bulk/extracted.sp 07-bulk/policy.json --status
    node match.cjs 07-bulk/reference.sp 07-bulk/corrected.sp 07-bulk/policy.json --status

The second command deliberately exits 1 and prints Mismatch. The third should exit 0 with Match. Invalid inputs exit 2. A normal invocation emits JSON. Use --status for a single verdict. The CLI compares under the selected policy. It does not grade the exercise diagnosis.

The policy JSON has a unit of total or finger and an enabled array of switch names. Valid names are fold, parallel, swap, series and tol. Copy an exercise folder before editing it. Change one property at a time and record your prediction before rerunning the pair.

For a batch run, Tcl 8.6 reads cases.tsv, runs all 14 originals and six corrected pairs and checks verdicts and exit codes. The Bash wrapper also prints a summary. Use either command.

    tclsh batch.tcl
    bash regression.sh

Choose Queue 8 Python labs in the browser to practice the supporting checks with small JSON inputs. These run separately through Run center or the portable job. The website does not require Node.js, Tcl or Bash for interactive practice.

This is a learning tool. Qualified PDK definitions, approved device policies and signoff tools govern production results. Use only examples you are authorized to process.
