# Qualification lab • V15.150

Open the full library's index.html and choose Qualification lab. This folder also works independently as a collection of local exercises. Browser tools run in plain JavaScript. The Python utilities use the standard library on Linux or WSL with Python 3.9 or newer. Only native jobs need installed EDA software. Keep sensitive designs, logs and credentials inside the environment approved for them.

## Analog layout and hierarchy

Start with the split input stage, then the location skew and mirror cases. Compare the W, L, body and centroid measurements. The pin order comes from the small SPICE reference. The browser binds M1 through Mn to active fingers by row and x position, using the 1,600 nm row pitch. Layers 2/0 and 5/0 are OD and vertical poly. Layer 90/0 covers dummies. An area-weighted center uses Σ(xWL)/Σ(WL) and the same formula for y. A common centroid alone cannot guarantee electrical matching. The layout and pin map are intentionally separate. The design does not extract signal connectivity from arbitrary metal, well or label geometry. For drawn connectivity, use the existing LVS extraction workbench.

Use layout/sensor.gds for the hierarchy drill. Begin with the local marker (500, 500) DBU on VIA_OPEN. Capture both transformed paths. Compare VIA_GOOD. Explain why repairing a cell definition changes multiple sites. Try tracing a repeated healthy cell. The index uses compressed array counts and jumps directly to a requested occurrence. It follows relative transforms. The viewer shows local boundaries and boxes, ignores text and paths and declines absolute transforms. Files are limited to 50 MB, fewer than 400,000 elements, 1.8 million vertices and 25,000 masters. Use KLayout beyond those limits. blocks.py rebuilds these synthetic examples. The sensor uses a different layer map from Atlas.

References
- [Stream format and array coordinates](https://photonics.intec.ugent.be/research/facilities/design/gds_key/gdsii.pdf)
- [Siemens on matched analog structures](https://static.sw.cdn.siemens.com/siemens-disw-assets/public/6V0NdHkMLhkcctEvGnmhrL/en-US/Siemens-SW-Advanced-symmetry-checking-ic-layout-CalWP-84047-C1-07-21.pdf)

## Languages, rules and devices

Look up a topic, run its experiment and record a counterexample. The index links public examples and references for installed documentation. Search prompts mark missing or release-specific syntax. The editor implements a finite grammar for mapping and Boolean operations in three dialects. It compares regions on 48 cells. Save drafts before leaving the tab. It cannot certify commercial syntax. The reference index is included in language-reference.json. The project folder contains the independent input sets. Device cases specify fictional model rules. Do not enable a reduction or pin swap globally just because it fixes one case.

Ten MOS decisions also have a live comparison after you commit to a verdict. The simplified matcher fixes pin names, scopes permutations to NSYM and combines eligible NU branches only. NF and NFIN are separate integers. When the finger convention is missing, choose Unknown and review it before accepting the result. The general simulator and foundry model library remain outside the teaching model.

The second editor mode checks 15 width or spacing rules per dialect. It measures three Atlas GDS cells and adds five probes. The uncompiled fragments in deck/fragments map 13 inputs and illustrate those 15 checks. Set up the tool-specific output and check the installed release before any native use. Inter-island spacing here is measured on two rectangles. Native treatment of notches, merges and corner projections can differ. The full set of 40 checks is in the KLayout deck.

## Atlas deck

Atlas is a fictional planar process. The 40 checks cover wells, implants, device recognition geometry, routing, contacts, vias and analog layers. The numerical limits are invented for these fixtures. Use the local layer map in deck/layers.csv. Each case changes one condition. Areas, edge contacts and exact sizes have their own boundary definitions. Read the individual probes. Markers in each summary are compared by category, independently of polygon fragmentation. The Python audit supports the supplied fixtures only.

From the deck directory run

    python3 check.py
    python3 check.py --run --out atlas_quick
    python3 check.py --full --out atlas_full

The last two commands need the KLayout executable. Import the resulting summary.json in Atlas deck. Open a .lyrdb and its matching GDS in KLayout to inspect actual marker coordinates. Use a fresh output directory each time. Run generate.py only in a working copy to regenerate the deck and fixtures. Review the [KLayout DRC reference](https://www.klayout.de/doc-qt5/about/drc_ref_layer.html).

## Regression automation

Run the following in this folder. These are synthetic orchestration tests and require no EDA installation.

    python3 test_flow.py
    python3 matrix.py 12000 > base.json
    python3 matrix.py 12000 --faults > changed.json
    python3 pvflow.py base.json --execute --out reference
    python3 pvflow.py changed.json --execute --out candidate --baseline reference/results.json

Expect PASS first, then HOLD with 31 unexpected cases. Import candidate/results.json. To distribute a matrix, run separate --shard 1/2 and --shard 2/2 jobs with distinct output folders. Each partial job returns 1 to prevent accidental release. A coordinator should accept 1 for partial reports, then check the final merge.

    python3 pvflow.py base.json --out joined --merge s1/results.json s2/results.json --baseline reference/results.json

Results contain expected and observed status, duration and change classification. The runner writes JUnit XML for CI. Exit 0 means the configured expectations passed, 1 holds the gate and 2 indicates invalid configuration or input. A baseline comparison holds new, removed and changed verdicts. Changes in hashed inputs cause reexecution. They are not by themselves a verdict change. The runner uses bounded local workers and per-profile slot limits. Slots are per invocation. Coordinate shared licenses and total CPU across hosts using your scheduler. The merge requires the same manifest, resolved paths, tools and input hashes. This is a local runner with manual sharding. It is not a shared queue, a license manager or a production signoff service.

## Licensed tools

Read native-guide.md first. Choose one of six templates. Edit a copy from a trusted source. These manifests can execute programs with your user permissions. No tool or proprietary deck is included. Use absolute paths for executable overrides. Relative input paths are resolved against the manifest. Set release, argv, files and report path. Inventory every significant include and model file in files using additional unique keys. Each run starts in a fresh attempt directory. The report must be a new file inside that directory. Calibre control files must resolve to the same paths and top as your input inventory. Report paths and contents vary by installation.

Replace all four Python multiline regexes. Require an explicit completion marker, distinct anchored clean and dirty verdicts, and a fatal error marker. Check known pass, intentional failure, skipped rules, no license and truncation. A nonzero exit is treated as an execution error. Use a reviewed local wrapper when the standard flow returns other codes on expected violations or stores its verdict in multiple files. Confirm top, deck revision and actual coverage manually. Avoid ambiguous matches such as CORRECT anywhere in INCORRECT.

    python3 pvflow.py Calibre_DRC.json
    python3 pvflow.py Calibre_DRC.json --execute --out dry_cell --jobs 1 --retries 1

Use --resume with the same output folder for an interrupted run. Review the old results before reuse. A cached case requires matching identity and report digest. Errors and timeouts can retry. A recovered case remains flaky and holds the release. Do not reuse a directory with an active .running lock. For an interrupted process, confirm all jobs stopped and use a fresh output directory if uncertain. Keep audit.json and console.log private. The sample harness in test_flow.py uses subprocess stand-ins to verify orchestration only.

## Independent projects

Choose your own language, runtime and data structures. Each project has 144 records per set. Return a single output JSON object with the exact IDs. The grader compares the values only. Document your algorithm, invariants, failure cases and runtime. Keep the script and input hashes together. Export progress and notes using My progress. Save rule fragments, reports and imported files separately.

