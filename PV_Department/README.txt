Rahul’s EDA Library · PV department V15.40

Getting started
Double-click index.html, then open PV department. All five workspaces run locally in the page. The Department ZIP contains the first 500-cell assignment, the assignment catalogue, the replay utility, the scanner and this guide. Each assignment can also generate its own full case ZIP from Brief. All examples are synthetic.

1   LVS lab · V15.11–17
Select a CMOS cell. Choose Clean baseline, then Inject to make a fresh puzzle. In Select mode, pick a gate in the layout or tap a device name in the schematic. Probe drain, gate, source or bulk. The stage menu reveals active, poly, channels, terminals and routed nets. Use Root causes to test individual reversals against the clean baseline and extract a combined repair. A successful trial demonstrates one working repair. Multiple explanations can exist.

Edit geometry in nm. Draw places rectangular polygons. Move a rectangle or pin by dragging it. Resize moves the selected upper-right corner. To place an M2 label, type a unique pin name, choose Label and tap the shape. Save a JSON project before changing cells to keep your baseline, reference and edits. Open flat GDS accepts the generated single-cell rectangular CMOS teaching stack after layer mapping. Raw assignment GDS contains additional stream layers. Inspect it in the viewer or use Probe extracted layout in Investigation.

The device library generates illustrative SPICE cards and checks terminal choices. The physical extractor handles vertical CMOS gates, one implant per active stripe and the documented 1 nm stack. The hierarchy exercise uses two banks of placed masters with translations, mirrors and rotation. Edit master opens a separate local copy.

2   Rule lab · V15.18–24
Choose an example in Runset IDE. Type a prefix and press Tab for completion. Run checks compares polygons with the target. Compare three profiles translates supported operations and rechecks each translation. Build documentation creates a Markdown qualification report. In Geometry drag the red and blue shapes to test contact, area, separation and containment. Coverage shows untested outcomes. Mutations alters operators, layer bindings and thresholds. Select a mutation to compare it with the previous version in Revisions. The minimizer is in Automation.

The lab uses a small grammar. SVRF, PVL and PXL are teaching profiles. The // @ probes are browser directives. Commercial verification tools and full runset languages are outside this model. Always validate real decks with the approved tool and technology in an authorized environment.

3   Automation · V15.25–31
Drag packages into Workflow. Use the buttons for keyboard reordering. The arrows indicate execution order. Each step runs its own fixture pair in isolation. The portable Python job can be run on Linux or WSL with python3 -I -B workflow.py --report results.json. For live use extract the full library into a new folder, run Start_WSL.cmd from Windows and open the temporary local link. Use Review queue and Run in WSL. The launcher accepts only the original hash-checked packages. It does not execute code from the free-text editors. The standalone HTML has no background server.

In Workflow, Report pipeline passes results from one operation to the next. Use the arrows or drag the steps. Python ZIP includes the two input reports and a replayable flow. Extract it and run python3 -I -B flow.py to generate result.csv.

Use Parser to name columns in a delimited report. Load a clean baseline first, then a candidate. Log groups normalizes repeating diagnostic text. History accepts snapshots and Run center results. Release gate checks missing or new IDs, changed expectations and unwaived discrepancies. A waiver uses id,YYYY-MM-DD,reason and remains valid through the given UTC day. Export snapshots regularly.

4   Storage · V15.32–39
Point Scan folder at a personal folder. The chart shows selected bytes. The browser computes SHA-256 for files up to 32 MB where Web Crypto is available. Larger files remain unchecked. Organize builds a new categorized ZIP from selected source files. The name plan never modifies originals. Notes and history are separate local collections with export and import.

In WSL run these commands individually from the folder containing vault40.py. Substitute your own paths. Use a separate drive for backups. The optional text index contains private file excerpts. Keep it with your own data.
python3 -I -B vault40.py tools tools.json
python3 -I -B vault40.py scan "/mnt/d/EDA" index.json --index
python3 -I -B vault40.py backup "/mnt/d/EDA" "/mnt/e/EDA_copy"
python3 -I -B vault40.py verify "/mnt/e/EDA_copy/data" "/mnt/e/EDA_copy/manifest.json"
python3 -I -B vault40.py restore "/mnt/e/EDA_copy" "/mnt/d/EDA_restored"

Open index imports an index or tools JSON. The scanner reads files in chunks for hashing. PDF text needs pdftotext and covers up to 50 pages per file. Previews are limited to 120 KB per file and 22 million characters overall. The browser accepts manifests up to 85 MB or 250,000 files. Use smaller folders for larger collections. Backups copy regular files only. Symlinks, metadata and empty directories are excluded. Backup and restore refuse existing destinations. An interrupted or failed copy must be kept separate until verified. Use a dedicated WSL export for the Ubuntu distribution.

5   Assignments · V15.40
Start PV01 in Brief. A 500-cell CMOS library previously matched. The new stream map discards or misclassifies part of its geometry. Inspect the diagnostic clusters and failing cell evidence. Choose witnesses from failing cells and one clean control. In Repair, mark suspect aliases, check the process contract and edit the MAP lines. Each line assigns a stream number to CONT, VIA1, M1 or IGNORE. Unlisted standard drawing layers keep their original meaning. This is a local mapping exercise.

For automation credit run python3 triage.py candidate.csv > changes.csv in the case directory, or implement your own equivalent. Output id,classification followed by one row per failing cell, using EXTRA for new flags. Import it in Repair. Cite a failing ID, the original failure count, all faulty stream numbers and required layer names in your engineering report. Rerun and grade the entire batch. Download Review ZIP for the maps, evidence and scores. All grading checks are deterministic. Explanation quality, coding style and authorship require human review.

Scoring
Diagnosis 20 · corrected extraction 25 · triage output 20 · witness coverage 15 · cited evidence 10 · mapping justification 10. A perfect score marks an assignment complete. Due dates are optional practice targets. The local clock starts only when you press Start. Export drafts separately before moving the site. Use My progress to transfer completion marks.

Optional replay with Node.js 20 or newer
The replay utility regenerates the original synthetic testcase from its assignment number and applies a text map. It does not read edited GDS files. Pass a fresh output folder to export full evidence or omit it for a summary. Only numeric assignments 1 through 50 are accepted. Run from the PV_Department folder.
node replay.cjs 1
node replay.cjs 1 PV01/release.map rerun-01
node replay.cjs 1 repair.map after-repair
node replay.cjs 20 - case-20

Share only synthetic or approved personal examples. No physical drive has been changed by the site. The browser stores your preferences locally, so keep regular exports on a separate drive.
