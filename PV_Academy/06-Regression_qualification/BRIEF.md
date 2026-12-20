# Regression qualification

Decide whether a release comparison has enough evidence.

A new runset reports fewer mismatches than yesterday. Before accepting the change, reconcile skipped cells, stale results, waiver scope and changed devices. Each measure tells you which records to inspect next.

## 1. Audit scheduled jobs

Compute outstanding jobs for a complete cell, corner and mode matrix after unique exclusions.

Why is counting log files weaker than joining job keys?

## 2. Remove stale and duplicate reports

Return expected minus usable records. Stale and duplicate records overlap.

How can a copied result survive a filename-only freshness check?

## 3. Find genuinely new mismatches

Count unapproved new findings after matching stable baseline witnesses. Approved new findings are distinct from retained ones.

How can a run have fewer findings and still introduce a regression?

## 4. Recover actionable waived findings

All invalid waivers are expired or out of scope. Return invalid covered findings minus already reopened findings.

Why audit waived markers when the visible result is clean?

## 5. Account for changed signatures

Subtract reviewed deltas from distinct added, removed and modified cell signatures.

Which details must survive netlist normalization to make change detection useful?

## 6. Reconcile final job statuses

One exclusive status is expected for every job. Count jobs missing a verdict. Zero means complete accounting only.

Why does a balanced status ledger still require engineering review?

## Incident · A surprisingly clean regression

    Scheduled jobs        48
    Distinct fresh passes 44
    Distinct stale files   2
    No report              2
    Failures in dashboard  0

Which release note is justified?

1. 44 fresh passes. Rerun the four uncovered jobs before drawing a conclusion.
2. 48 passes. The failure counter is zero.
3. 46 passes. Previous reports count automatically.

## Review

A reduced failure count alone is inconclusive. Retain the exact job list, input revision, completed results, exclusions and reviewed differences. Require every selected job to be accounted for.
