# Rahul’s verification projects · V13 through V15

Open index.html and choose Automation projects. There are 12 LVS and 13 DRC projects. Each has an independent Python coding lab. Runset studio contains 33 exercises with three notation profiles. All use synthetic training data. Treat the outputs as review aids and keep restricted data outside this personal site.

## Start with a real input

In V13, select Parse a SPICE/CDL inventory. Read the model counts, then inspect X1/MN and X2/MN. Both paths point into the same INV definition. Change NMX to NM in that definition and analyze again. Two findings should disappear. You can switch to the supplied repaired example at any time.

In V14, try Measure clipped metal density. Two overlapping M1 rectangles cover 4500 nm² of the first 10000 nm² window. Increasing the second right boundary from 45 to 50 nm adds 500 nm². Inspect both windows again.

Open the Challenge tab. Predict the number of flagged rows on a separate, fixed input. Select an explanation and check both. A successful challenge is recorded in My progress. This is independent of package completion. Input edits and guesses stay in this tab. Save custom input files before changing datasets. Export My progress before switching between hosted and disk editions.

## Practice sequence

| Track | Projects | Output to keep |
| --- | --- | --- |
| V13, intake | 01–04 | Expanded device inventory, parse error line, master lookup, pin order |
| V13, diagnosis | 05–08 | Normalized property comparison, reduction trace, terminal witness, parent path |
| V13, regression | 09–12 | Log evidence, job verdicts, baseline delta, release report |
| V14, qualification | 01–05 | Coverage pairs, repeated keys, introduced markers, clusters and waiver dates |
| V14, measurements | 06–10 | Width, spacing, landing, area and density calculations |
| V14, release | 11–13 | Threshold neighbors, high-volume groups and a balanced change ledger |
| V15, rule writing | 01–15 foundations and 16–33 extended practice | A fragment in each profile and a geometry comparison on four cells |

## How the examples work

Open a project folder in Ubuntu. The bundled Node.js 20+ program and the website use the same analysis code. Python 3.9+ is sufficient for the normalized coding exercises. No npm or pip packages are used.

    cd LVS_01_inventory
    node project.cjs original.txt
    node project.cjs repaired.txt
    node project.cjs challenge.txt csv
    node project.cjs --test

The ordinary commands print JSON by default, with optional html or csv output. Exit code 1 means the investigation found review items. Code 2 means a command or input error. The syntax checker and batch runner deliberately record deck errors as review items. The self-test compares the entire evidence table against the stored output, including expected defects. For a readable report, save the HTML output to a fresh name or use the HTML button in the browser.

    cd python
    python3 grade.py
    python3 grade.py --reference

Edit exercise.py to implement measure. The starter deliberately raises NotImplementedError. The first command tests your code. The second tests the worked solution in check.py. Run center executes the reference on sample.json and corrected.json. The exercise also has a third challenge.json. The normalized rows teach one part of each larger investigation, so their counts may differ from the text project.

Run python3 verify.py in Automation_Projects to check the 75 original evidence tables and 75 reference Python cases. Use Runset_Practice/grade.cjs for the separate rule exercises. Its README describes each form and the GDS file.

## Input contracts and interpretation

- Inputs are UTF-8 text up to 65,536 characters. Use three hyphens on an otherwise empty line between blocks. Batch jobs use three equals signs between jobs. Preserve literal CSV headers and avoid quoted fields. Study the original and repaired inputs side by side before supplying your own.
- Netlists use a restricted literal SPICE/CDL subset with a single root, M/R/C/X cards and scalar pins. The expansion engine limits inputs to 180 expanded devices and 1200 calls. The master scan reads single-line declarations and calls. It cannot resolve external includes or parameter expressions. Use the exact-path projects only when identities are aligned. An inconclusive comparison requires manual review.
- The synthetic log scanner uses keyword evidence and a training trailer. Production report conventions vary by tool and version. A final PASS, a successful process exit and a complete comparison are distinct pieces of evidence.
- Markers use the seven-column box CSV shown in the sample. An exact match includes cell, rule, layer and all four bounds. Clustering uses Euclidean separation of axis-aligned boxes and transitive grouping. Waiver dates are inclusive and apply only to the supplied cell and rule. Validate real waivers against additional scope, approval, deck and geometry information.
- Measurement inputs use a first-line threshold, then the separator and positive-area rectangles in integer nm. Width and projected spacing require separated rectangles. Enclosure checks one containing plate per layer. The area check uses per-row area. Density computes a union and clips it to each explicit window. No commercial deck, process limits or signoff claims are included.

## Two end-to-end assignments

1. In LVS_10_batch, run the original and repaired batches. Record one status per JOB in the V13 delta format. Normalize a Match to PASS, Mismatch to FAIL and input problems to ERROR. Compare the tables, then prepare the job, revision and issue ledger for project 12. A successful submission accounts for every job, identifies the repaired buffer and reports zero unexplained missing jobs.
2. In DRC_03_changes, compare the original marker sets. The baseline has two boxes. There is one retained, one new and one removed. Copy those counts into DRC_13_release for the matching scope, first with zero and then with one reviewed. The hold should clear only after the new item has been reviewed. Use the exact-boundary task in Runset studio to document why the new geometry needs investigation.

