# Advanced PV · V15.300

Open Advanced PV in the EDA Library to work interactively. The five track files contain 150 cases numbered 151 through 300. These are exercises in one release. Each includes its own technical background, evidence, four choices, a zero-based answer, a worked explanation, a common mistake and a follow-up deliverable. The references index into the sources of the same file. The references cover the principles. All numerical fixtures and qualification policies are for training.

## Independent engineering projects

Pick one project folder. Read input.json and write your own program. Python users can start with solve.py. This file deliberately leaves the algorithm to you. Run python3 solve.py in your working copy. Submit output.json in Projects with the same project and set selected, or use the command line. Numeric tolerance is 0.0001 absolute. The separate engineering deliverable is for human review.

Include the input revision and assumptions, a minimal failing case, an alternative fix you ruled out, a before/after table and at least one negative control. Keep implementation, data, results and the review note together. Record your runtime and dependencies. Never place restricted data in a submission.

## Local command line

Use Node.js 20+ from this folder. No external packages or network calls are required.

    node pv.cjs defaults
    node pv.cjs run grid
    node pv.cjs run lvs my-lvs-input.json
    node pv.cjs assignment 1 12 > input.json
    node pv.cjs grade 1 12 output.json

Use 1 through 5 for the project and 1 through 999 for the reproducible set. The grade command exits 0 for success, 1 for failing cases and 2 for invalid requests. Each project folder contains set 1. Run accepts a single model input in the format shown by defaults or downloaded with the Input JSON button. Available models are lvs, pattern, antenna, analog, rc, discharge, grid and release.

## Limits

These are transparent teaching models. The grader uses the same models as the interactive exercises, so a passing grade measures agreement with their contract. Flat four-terminal MOS comparison is bounded. Pattern analysis uses rectangles and ideal two-color constraints. Antenna ratios use a serial area model. Analog estimates are illustrative. The RC tree and one-pole supply model ignore inductance. Discharge paths do not simulate device triggering. The release gate checks a synthetic ledger. Native tool execution requires local licensed tools and an authorized deck. Open Qualification lab for local workflow examples. Use your approved signoff environment for real decisions.
