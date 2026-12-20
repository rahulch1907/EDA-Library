# Signoff academy   /   Rahul’s EDA Library V17.1000

This folder is self-contained. Use the full offline edition or private page for the visual labs. The corpus includes 900 technical exercises across nine tracks, plus 100 graded deliverables from twenty workplace assignments. The first problem is 17.001 and the last is 17.1000. Each module includes its source links, a scenario, inputs, five short questions, explanations and hands-on follow-ups. Public references explain the principles. All teaching data and incidents are illustrative.

## Where to begin

For rule and LVS work, try 17.001–200 with the geometry and extraction experiments. Tackle tickets 1, 2, 4 and 7 in that order. Try them twice, changing the evidence on the second run. For PDK development start with track 3, build a clean device package, and run the PDK workshop. The PEX and reliability tracks continue with characterization, model statistics, connectivity and thermal checks. For a CAD portfolio, use the scheduling and ML experiments and cases 3, 16–19. End with ticket 20 and present an evidence-based release decision.

Checkpoints use explicit units. Enter a number without a unit unless the prompt requests a name. Exact string keys ignore repeated whitespace and letter case. Numbers allow absolute error 0.0001. Journal tasks and engineering decisions are self-reviewed. Browser scores reflect completed questions. Use the review queue to revisit guesses and revealed solutions.

## Assignment desk

Meridian is a fictional semiconductor design team. Deadlines are suggested effort budgets starting when you start a ticket. The baseline, seed 1 and revision 0, supplies five graded fields. Revision 1 changes the constraints using the same seed. If you use a different seed, the reference answers change too. Use a fresh report for each run. A single dataset is not sufficient evidence of generalization.

Node.js 18+ runs the local grader. Use a Linux or WSL terminal in this folder. No npm or pip installation is needed. Begin by checking the runtime and the worked example.

    node office.cjs selftest
    node office.cjs list
    node office.cjs export 1 input.json 1 0
    python3 -I -B example01.py < input.json > answer.json
    node office.cjs grade 1 answer.json 1 0
    node office.cjs evaluate 1 example01.py 12 > attempts.json

Edit a copy of starter.py for your own ticket. It initially returns missing values. For ticket 7, for example, create your own directory and avoid overwriting prior evidence.

    node office.cjs export 7 case7.json 1 0
    cp starter.py solution7.py
    python3 -I -B solution7.py < case7.json > result7.json
    node office.cjs grade 7 result7.json 1 0
    node office.cjs evaluate 7 solution7.py 20 > batch7.json

The harness passes one job as JSON on standard input. Print exactly one object with five finite numeric values on standard output. Send diagnostic text to standard error. Decimal outputs are checked against keys rounded to four decimal places with 0.0001 absolute tolerance. For classifications, 1 and 0 represent numeric flags. A grade or batch exits 1 on wrong results and 2 on an invalid invocation. Export refuses to replace an existing input. Evaluate accepts .py, .js, .cjs, .tcl or .sh and requires the corresponding interpreter. Those solutions are responsible for parsing JSON. Use only your own trusted programs. They run locally with your user privileges, a temporary working directory, a 10 s timeout and a 1 MiB output limit. This is not a security sandbox. Never upload proprietary decks or confidential run logs.

Evaluate generates fresh seeds, alternating baseline and amended requirements, and stores the script SHA-256 digest. Import the report into the matching assignment to inspect failures. The grader source and answers are inspectable for self-study. Reproduce a failure using its ticket ID, seed and revision.

    node office.cjs export 7 replay.json 321 1
    node office.cjs reference 7 - 321 1

## Evidence portfolio

Save one folder per assignment. Keep the inputs, your program, exact command, results, failing witness, decision, assumptions and rerun evidence. Include all tests that were skipped and who must resolve them. In the browser, stage your decision using the handoff form. Download the case, solution metrics and review as one bundle. For a blind review, ask a peer to change one assumption and check your rollback.

Use this rubric separately from the automatic score. Award 0 for absent evidence, 1 for partial and 2 for reproducible evidence in each category.

1. **Inputs** — controlled versions, units, assumptions and stable case identities.
2. **Diagnosis** — first divergence and minimal witness, with alternatives ruled out.
3. **Remedy** — minimal change, expected effects and rollback conditions.
4. **Regression** — positive and negative controls, amended inputs and retest evidence.
5. **Decision** — explicit hold or release, risks, uncertainties, owner and next action.

## Reproducible experiments

Run the same nine models in the browser or through Node. They use synthetic calibration data. Running an experiment writes to a new folder. You can edit the exported parameters.json, keeping values within the listed bounds, then rerun.

    node experiments.cjs list
    node experiments.cjs run 3 my_cell
    node experiments.cjs run 3 revised_cell my_cell/parameters.json
    node experiments.cjs examples

The examples command checks a reference solution to each challenge. It reveals goal settings, so try your own approach first. A failed goal emits its metrics and exits 1. In the initial state every experiment intentionally misses at least one gate. Rill device exports also include config.json for the V16 cell tool. The KLayout control checks only core gate width. The inverter tables are derived from a first-order RC approximation. They need independent SPICE characterization and a compatible reader before use in a real timing workflow.

## Workshops and boundaries

Read the README in each workshop before running its tests. The included files are educational data, with a limited parsing and modeling scope. The three workshops focus on PDK views, hierarchical LVS and reliability triage. The earlier Engineering studio still provides WSL setup, optional installed-tool checks and physical data export. Commercial syntax examples and flow profiles require validation using the authorized tools, installation manuals and correct foundry release. This package contains no commercial engine or proprietary process files. Reviewed URLs are stored in the course JSON files.

## Sources for practical models and further reading

- https://www.klayout.de/doc/manual/drc_runsets.html
- https://www.klayout.de/doc/manual/lvs_device_extractors.html
- https://openroad.readthedocs.io/en/latest/main/src/rcx/doc/calibration.html
- https://openroad.readthedocs.io/en/latest/main/openroad/psm/README.html
- https://openroad.readthedocs.io/en/latest/main/openroad/pad/README.html
- https://ngspice.sourceforge.io/docs/ngspice-manual.pdf
- https://scikit-learn.org/stable/common_pitfalls.html
- https://docs.python.org/3/library/json.html
- https://nodejs.org/api/child_process.html
