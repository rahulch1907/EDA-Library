# Native DRC and LVS runs

Run the commands on a licensed Linux host where your team has set up the approved tool release, technology files and environment. The browser cannot check out a license or certify results. These examples describe public workflows. The installed tool reference and your PDK run guide take precedence.

## Start with a control cell

1. Pick a small cell that already passes in the approved flow. Export its GDSII layout and matching SPICE or CDL reference from the same revision. Check top names, pin labels, power aliases and layer mapping.
2. In the configured shell, use `command -v calibre`, `command -v pegasus` or `command -v icv`. Confirm the executable belongs to the intended installation. Record the release, deck revision, switches, include paths and input checksums.
3. Create a fresh working directory per job. Use absolute input paths. Preserve the PDK directory structure and any required include settings. Confirm the deck permits this working directory.
4. Start with one job. Rerun a copy with an intentional spacing error for DRC or an open connection for LVS. Confirm the corresponding marker or mismatch appears. A working control pair is essential before launching a batch.

Each command below represents a separate job. Replace the example paths and top cell `AMP` with your own inputs. Keep confidential decks, layouts, logs and credentials in the approved environment.

## Siemens Calibre

Use the project's approved **SVRF batch control file**. A saved Calibre Interactive form and a batch rules file have different roles. Confirm that the resolved control file selects the intended layout path, system and primary cell. For DRC check the summary report and results database. For LVS also verify the source path, source system, source primary, report and extraction settings. An included deck can own these fields already.

```sh
calibre -drc -hier /project/jobs/drc.svrf
calibre -spice layout_extracted.spi -lvs -hier /project/jobs/lvs.svrf
```

The second example requests a layout netlist for the comparison. If your approved flow separates extraction and comparison, follow its two stages and verify the extracted netlist is current. In Calibre Interactive, inspect Rules, Inputs and Outputs before launching. Use RVE to locate DRC results or cross-probe LVS discrepancies. Check the final comparison verdict as a complete field. Searching for `CORRECT` alone also matches `INCORRECT`.

Sources include [batch examples](https://github.com/DrashiJain25114/Design-of-4-input-XOR-Gate-using-2x1-MUX), [SVRF job and extraction examples](https://github.com/Shubham8270/calibre-drc-lvs-mastery/blob/main/notes/chapter-05/README.md), [NC State's interactive flow](https://eda.ncsu.edu/freepdk/freepdk45/) and [an ASAP7 header conflict](https://github.com/The-OpenROAD-Project/asap7/issues/18).

## Cadence Pegasus

Check `pegasus -h` for the installed release. This example uses a GDSII stream, a PVL rules file and a CDL reference for LVS. The source top must identify the reference subcircuit. The current directory is the output directory for each invocation.

```sh
pegasus -drc -run_dir . -ui_data -gds /project/in/amp.gds -top_cell AMP /project/jobs/drc.pvl
pegasus -lvs -run_dir . -ui_data -top_cell AMP -source_top_cell AMP -source_cdl /project/in/amp.cdl -gds /project/in/amp.gds /project/jobs/lvs.pvl
```

In the Virtuoso Pegasus menu, use **Open Run**. For the documented teaching flow, select the DRC database for rule markers or the LVS run directory for the comparison view. Cross-probe both endpoints of a short. After a repair, stream out again and compare the input checksum with the earlier run.

See [Clemson's Pegasus walkthrough, pages 5–6](https://clemsoncadenceproject.github.io/pegasusdrclvs.pdf) and [Cadence's Results Viewer guide](https://community.cadence.com/cadence_blogs_8/b/di/posts/pegasus-get-your-wings-pegasus-results-viewer).

## Synopsys IC Validator

The PXL runset determines the operations. Select a DRC runset for geometry checks and an LVS runset that performs extraction and comparison for matching. Verify the schematic format before using the SPICE example. The layout override can replace a library merge list. Preserve the approved merge configuration if the design depends on other streams.

```sh
icv -i /project/in/amp.gds -f GDSII -c AMP /project/jobs/drc.rs
icv -i /project/in/amp.gds -f GDSII -c AMP -s /project/in/amp.sp -sf SPICE /project/jobs/lvs.rs
```

Inspect the run information and final verdict in `AMP.RESULTS` where produced. Review skipped checks, extraction status and comparison status separately. Use `AMP.LAYOUT_ERRORS` and `AMP.LVS_ERRORS` when available. In your configured VUE and IC Validator WorkBench session, load the matching layer map before highlighting the failing path.

See [Synopsys on extraction and comparison](https://www.synopsys.com/glossary/what-is-layout-versus-schematic-checking.html), [Berkeley Hammer's IC Validator integration](https://github.com/ucb-bar/hammer-synopsys-plugins) and [a standalone invocation reference](https://pdverse.net/prepsprint/pnr/running-icv-command-line).

## Decide what the run proved

| Evidence | Classification | Next action |
| --- | --- | --- |
| Missing executable, license denial, timeout or abort | Execution error | Fix the environment and rerun in an empty directory. |
| Zero exit code but missing, stale or ambiguous report | Inconclusive | Check output paths, completion and the precise report format. |
| Incorrect top, unexpected black boxes, skipped rule groups or missing devices | Coverage gap | Compare run settings with the known-good control. |
| Completed DRC with unwaived markers | DRC violation | Record rule, hierarchy path, coordinates and first failing geometry. |
| Completed LVS with differences | LVS mismatch | Resolve connectivity first, then device recognition and properties. |
| Expected coverage and explicit clean verdict | Candidate pass | Retain the evidence and apply the project's waiver and review process. |

For each job keep the executed arguments, exit status, timestamps, reports, rule counts or comparison summary and relevant viewer database. Compare two tools only after aligning the design revision, run options, layer map and waiver policy. Use a sanitized summary for any permitted transfer outside the run directory.
