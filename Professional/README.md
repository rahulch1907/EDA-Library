# Rahul’s EDA Library • Engineering studio V16.400

Open index.html in the full release, or start with these files on Linux or WSL. The training pack runs offline. The source links lead to external documentation. The 400 checkpoints are eight groups of 50. The first seven groups each use ten cases with five checks. The final group uses five graded outputs for each of ten independent projects. Independent engineering judgment, scripts and notebook prose are reviewed by you. Scores and notes stay in your browser unless exported.

## Local execution

Run these commands from Professional. A packaged copy contains all required support files. Use Python 3.9+ and optionally Node.js 18+. Do this only with trusted tools, startup files, technology scripts and models. The Windows launcher may have a different PATH from a login shell. If needed, source your environment in WSL, set PDK_ROOT and start the parent folder's server from that shell.

    python3 -I -B tools/native.py inventory
    python3 -I -B tools/native.py controls
    python3 -I -B tools/native.py all > local.json
    python3 -I -B ../_system/eda_runner.py --serve --open

Point PDK_ROOT at the directory containing your installed variants, for example a Ciel installation with sky130A, gf180mcuD and ihp-sg13g2. Alternatively add --pdk-root /absolute/path to the CLI. Inventory lists common views and hashes selected files. Verify your actual revision links separately. The packaged job does not search the disk or install dependencies. The last command needs the full ZIP. Open the private session link printed in WSL, then Engineering studio → Local tools. The online site never launches commands on your PC. The optional import reads saved JSON in your browser. Logs may contain local paths.

Fixed controls cover a KLayout gate pair, Magic SKY130 metal paint and DRC, Netgen resistor comparison, ngspice RC and SKY130 TT sweeps, Yosys synthesis, and OpenROAD LEF linking. A successful control is scoped to that input. The three GDS audits read real installed standard-cell streams where available. They count BOUNDARY, PATH and BOX geometry once per definition, without expanding instances. Text is excluded. Check the drawing purpose, DBU and digest manually. The selected process is an assumption. Results cannot establish foundry identity. For example, the five Rill contacts also match SG13G2 Metal1 at 8/0. Check technology metadata independently. A present pair returns INFO. Use these commands for other installed files up to 32 MiB.

    python3 -I -B tools/native.py sky130-view --gds sky_cell.gds
    python3 -I -B tools/native.py gf180-view --gds gf_cell.gds
    python3 -I -B tools/native.py ihp-view --gds ihp_cell.gds

The GF180MCU and SG13G2 lessons include model or stack cases and guided experiments. There is no claim of native qualification for these PDKs. Consult the examples and sources in the first track. CLI exit 0 means controls met their own checks or inventory only, 1 means an error, 2 means a skip or review. Inspect every row. A Magic run needs a visual review. An absent tool or model must stay SKIP. The terminal controls are distinct from the 245 earlier bundled exercises.

## Device engineering

    node tools/cell.cjs test
    node tools/cell.cjs build coupons/boundary180/config.json new_cell
    node tools/cell.cjs check coupons/boundary180/config.json new_cell/layout.gds
    cp coupons/boundary179/layout.gds input.gds
    klayout -b -r gate.drc

Read PROCESS.md first. The KLayout fragment writes gate.lyrdb. Its input is the standard device coupon. It only checks the minimum dimension of OD intersected with PO. Re-run at 180 and 181 nm and inspect the category. The in-app mask viewer is restricted to one fictional family. Use the other hierarchy and lab pages for multi-cell and rule editing tasks.

## Independent engineering projects

    python3 -I -B tools/jobs.py export 1 > input.json
    cp tools/starter.py solve.py
    python3 -I -B solve.py < input.json > output.json
    python3 -I -B tools/jobs.py check 1 output.json
    python3 -I -B tools/jobs.py evaluate 1 solve.py --runs 20 --workers 2 > attempts.json
    python3 -I -B tools/jobs.py reference 1
    python3 -I -B tools/jobs.py test --runs 100

Edit solve.py before using it. Never run an untrusted submission. The evaluator executes the script on your computer with your normal permissions, a fresh temporary working directory, isolated Python mode and a ten-second timeout per attempt. It is not a security sandbox. Supply a Python program consuming one job object on standard input. Print a single JSON object of finite numbers with exactly the field names in the assignment. Tolerance is 0.0001. A failed batch exits nonzero. Replay a failed input with export N --set SEED. The browser and provided inputs use set 1. Runtime inputs are drawn afresh. This is self-study with an inspectable oracle. The worked Python algorithms are in solve() in tools/jobs.py. Change the project number from 1 to 10.

For a scale test run bash tools/batch.sh solve.py 1 100 after implementing your solution. Compare serial and parallel runtimes and investigate the first failed seed. Preserve the seed and script digest. Write an independent review explaining false assumptions and a rollback. The last 50 questions cover output fields. A full review also needs code, edge controls and your decision report.

## RTL through physical design

Use your own OpenROAD-flow-scripts checkout, environment and installed Nangate45 platform. This small registered 16-bit ALU exercises add, subtract, XOR and AND. Use a path without spaces. Read flow/config.mk and constraint.sdc before running. The target is a 2 ns teaching constraint. There is no reset. Sample y after the rising edge. The expected result wraps to 16 bits. A full run can take substantial disk space and time.

    export ORFS_ROOT="$HOME/OpenROAD-flow-scripts"
    source "$ORFS_ROOT/env.sh"
    bash flow/run_orfs.sh

The script uses a fresh variant and checks for a nonempty final stream. It logs input and output hashes. Inspect the variant under the flow logs and reports. Compare pre-route and post-route setup and hold, unconstrained endpoints, overflow, utilization, DRC, power and final area. Change one constraint, repeat and establish why any endpoint disappeared. Re-open the final GDS and check the top cell. Validate logical equivalence separately. Neither a nonempty GDS nor clean timing alone establishes readiness.

## Comparing extraction fragments

    node tools/corners.cjs
    node tools/corners.cjs single.spef cards.dspf OUT 1

The first command runs the same example as the browser. The last two arguments choose the root node and coupling factor. Check for additional or missing nodes before attributing timing movement to a single parasitic.

## Licensed handoff

Open Qualification lab → Native runs and read the six profile examples in the full ZIP. Use an approved workspace with the matching release manual, binary, licenses and foundry deck. Keep private process material there. SVRF, TVF, PVL and PXL fragments illustrate constrained operations or pseudocode where marked. No full commercial compiler, rule manual, license or foundry deck is distributed.

For Calibre, preserve the RVE result path, LVS correspondence, selected SVRF/TVF output, and input revision before starting xRC. For Pegasus retain your PVL mapping, run summary, marker database and resolved top before Quantus. For IC Validator preserve the PXL runset, ICVWB layer display and hierarchy trace before StarRC. For each extractor, verify compatible technology data, units, ground convention, coupling threshold, metal fill policy, device inclusion, hierarchy mapping, corner and output type. Use the same source and destination probes across runs. Compare total C, source of coupling and branch resistance before comparing delays.

The RC bench accepts deliberately small fragments. Enter the stated SPEF units with a single rooted net and flattened R/C cards in SI for the second input. Resolve name maps, suffixes, and capacitor duplication upstream. No mesh reduction, nonlinear model or signoff extraction is performed. Factor 0 suppresses coupling, 1 is a quiet aggressor and 2 approximates opposite transitions. Compare both limits and explain the waveform assumptions. The calculated delay is the maximum Elmore first moment in ps.

## Primary references

- https://www.siemens.com/en-us/products/ic/calibre-design/circuit-verification/xrc/
- https://www.cadence.com/en_US/home/tools/digital-design-and-signoff/silicon-signoff/quantus-extraction-solution.html
- https://www.synopsys.com/implementation-and-signoff/signoff/starrc.html
- https://www.klayout.de/doc/manual/drc_layer.html
- https://opencircuitdesign.com/magic/commandref/drc.html
- https://opencircuitdesign.com/netgen/tutorial/tutorial.html
- https://ngspice.sourceforge.io/docs/ngspice-manual.pdf
- https://yosyshq.readthedocs.io/projects/yosys/en/stable/getting_started/example_synth.html
- https://openroad-flow-scripts.readthedocs.io/en/latest/

## Release boundary

The browser examples, metrics and industrial incidents are original training material. The open-source EDA commands and external commercial workflows require verification against the installed release. The offline pack includes the dataset and reference algorithms. Keep proprietary inputs and identifying run logs off shared services.
