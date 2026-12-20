# PPA studio · Rahul’s EDA Library V15

## Pick your first task

Open the parent index.html and choose PPA studio. The default study contains fictional ALU results for practice. The independent example in alu16.v is a registered 16-bit unit with eight operations. It is separate from your thesis RTL. The example figures are invented for learning and cannot support process, performance or research claims.

1. On the Dashboard, select Nangate45. Pin the 1.5 ns, 50% run as a reference. Click a higher utilization point on the same curve and compare setup, hold, area and power. The deltas are selected value minus reference value.
2. Choose Set limits. Try a minimum target of 550 MHz. Switch between lowest power and smallest area. The four summary metrics can come from different variants. Use the selected row for one coherent result.
3. Choose Timing paths. The supplied synthetic text deliberately repeats one max endpoint. Its worst setup slack is −0.120 ns. The endpoint total over the listed max paths is −0.120 ns. Select min to see the separate −0.018 ns hold failure.
4. Go to Platforms. Compare matched period and utilization where possible. Switch to independent optima to see how much the choice of constraints matters. Different library assumptions still matter at matched targets.

## Generate an OpenROAD experiment

Keep your working Ubuntu, EDA tools, PDKs and existing ORFS projects in place. Extract V15 to a fresh HDD folder. Use small studies first. A complete implementation flow may consume substantial CPU time and disk space. The Python script creates new folders under its output parent. It never cleans existing ORFS results.

The planner supports one self-contained Verilog source, one top and one clock. Use simple module and port names. To use your own design, replace the example source and set the matching top and clock. Add a study label covering the RTL revision, corner, voltage and switching assumptions. This label is documentation only. Set actual analysis options in your own ORFS environment.

Choose platforms installed in your flow/platforms directory. Supply comma-separated periods in ns and whole-number target utilization percentages. The maximum is 120 combinations. Each time setting controls both the SDC values and interpretation of reported slack for that platform. Power settings convert raw totals to mW. Check the units against the loaded technology and version, especially when switching platforms. Defaults are editable. Use compatible analysis settings across the study.

Use Save project to download source and settings for later editing. Open project restores a saved JSON. Download sweep.py to embed the current design and settings in a portable Python script. The bundled script is preconfigured for the ALU, Nangate45, three periods and three utilization targets. Editing a separate .v file does not change an already exported script. Re-export from the planner after edits. Treat scripts and plan JSON containing your design as private.

## Ubuntu commands

The offline dashboard needs only a browser. Real execution needs Python 3.9+, GNU Make and a working native installation of OpenROAD-flow-scripts with its required tools and platform files. Use a shell where a normal ORFS example already works. No installation is performed. Review trusted RTL, Makefiles and scripts before use.

From the PPA_Project folder, optionally test the supplied ALU in a fresh directory with Icarus Verilog.

~~~bash
iverilog -g2012 -s tb_alu16 -o alu16_test alu16.v tb_alu16.sv
vvp alu16_test
~~~

Expected testbench message is PASS 9 ALU vectors. The testbench applies inputs before a rising edge and samples the registered result afterward. It is only a smoke test.

From the folder containing the chosen sweep.py, use an existing output parent with adequate free space. Keep the flow and output paths free of spaces and shell metacharacters. The path to the script itself may contain spaces when quoted. To put outputs on the HDD, replace the example output parent with your actual mounted directory.

~~~bash
FLOW="$HOME/OpenROAD-flow-scripts/flow"
OUT="$HOME/ppa_work"
mkdir -p "$OUT"
python3 sweep.py
python3 sweep.py --prepare --limit 1 --out "$OUT"
~~~

Preview lists variants without writing anything. Preparation creates a new ppa_<time>_<id> directory with design.v, a planned results.json, a work directory and a folder per requested point. Inspect v001/config.mk and v001/constraint.sdc. The template budgets I/O delays and uncertainty as percentages of the period, uses zero min I/O delays and assumes one synchronous interface. Real projects need reviewed min/max constraints, loads, drivers, clock definitions and exceptions. For complex projects adapt the script or use your existing flow and import reports directly.

Run the following only after checking the settings. Execution regenerates inputs in another fresh directory. It does not consume edits to a preparation directory.

~~~bash
python3 sweep.py --run --limit 1 --flow "$FLOW" --out "$OUT"
~~~

After reviewing that point, remove --limit 1 to run the full plan in a new folder. The runner invokes make finish once per variant with DESIGN_CONFIG, WORK_HOME, FLOW_VARIANT and NUM_CORES. It writes each console log to vNNN/make.log. Check synthesized cells, floorplan, placement, CTS, route and final timing in order. Paths underneath the new study folder follow these examples.

- work/logs/nangate45/alu16/v001/6_report.json
- work/logs/nangate45/alu16/v001/5_2_route.json
- work/results/nangate45/alu16/v001/6_final.gds
- work/reports/nangate45/alu16/v001/

Open the final layout in KLayout for review. Missing or renamed output files, nonzero tool exit codes and invalid numbers remain visible in results.json. Review the last make.log after interruptions. A successful script exit means all requested flows returned complete evidence. Timing and routing can still fail the dashboard screen. The script cannot establish signoff.

## Analyze evidence

Choose Import results and load results.json. The study replaces the current normalized results. Export your active study before switching or reloading. Use Export study for a portable JSON or spreadsheet-friendly CSV. The original tool files are separate and should be preserved. Learning records use My progress. They exclude projects, raw timing text and study files.

For earlier ORFS runs, expand Import raw ORFS metrics. Select the final report and detailed-route JSON for ONE variant together. A flat combined JSON also works. Check the units, name, period, target utilization and revision. When adding more runs choose a unique ID, match the project label and use the append option. The two raw files under examples are synthetic. Enter 1.25 ns, 40%, ns and W to see a 1.25 mW result with a setup violation. The raw mode relies on your confirmation that the run completed. A raw file alone cannot prove the final GDS was produced.

| Flat input field | Interpretation |
| --- | --- |
| finish__timing__setup__ws | Worst setup slack |
| finish__timing__hold__ws | Worst hold slack |
| finish__timing__setup__tns | Setup total negative slack |
| finish__design__instance__area | Instance area in µm² |
| finish__power__total | Total power in the selected unit |
| detailedroute__route__drc_errors | Detailed router marker count |

If names differ, map the exact keys from one verified analysis view before importing. Arbitrary nested and corner-suffixed keys are not combined. Zero total power or area is treated as invalid. A missing router count cannot substitute for zero. Passing requires complete evidence, nonnegative setup and hold slack, zero setup TNS and zero detailed-route markers. These are screening criteria for exploration. Review hold TNS, all endpoints, unconstrained paths, activity, parasitics, corners, LVS, DRC and other required signoff results separately.

The clock target is 1000 divided by period in ns, in MHz. The optimizer ranks only eligible variants within a platform. A Pareto point has no competitor equal or better in all three of period, power and area and strictly better in at least one. The chart connects sampled points for readability. It does not predict unmeasured performance.

Timing paths accepts a separate single-view text report. Use Startpoint, Endpoint, Path Group, Path Type max or min and a numeric slack line in the style of examples/paths.rpt. Reported max/min paths are treated as setup/hold examples. Exclude unrelated recovery/removal checks and multi-corner mixtures. The list is capped at 300 displayed paths, with aggregate counts computed on up to 5,000 parsed paths.

## Reference material

- ORFS design setup — https://openroad-flow-scripts.readthedocs.io/en/latest/user/AddingNewDesign.html
- Flow variables — https://openroad-flow-scripts.readthedocs.io/en/latest/user/FlowVariables.html
- Flow stages and targets — https://github.com/The-OpenROAD-Project/OpenROAD-flow-scripts/blob/master/flow/Makefile
- Example timing units — https://github.com/The-OpenROAD-Project/micro2022tutorial/blob/main/exercise4/constraint.sdc

The bundled exercises and ALU are independent teaching materials. Actual file conventions depend on the ORFS revision you use.

