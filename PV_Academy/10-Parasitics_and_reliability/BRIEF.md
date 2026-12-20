# Parasitics and reliability

Follow a passing LVS result into electrical checks.

The layout matches its schematic. A new route still changes parasitic load and reduces current margin. Check the simplified extraction summaries first, then review the protection and supply paths. The final three checks use reliability examples.

## 1. Reconcile capacitance allocation

Add the declared percentage of mutual capacitance to ground capacitance, rounding down in aF. Return computed minus reported load.

Why can two load summaries differ when the coupling network agrees?

## 2. Check a via-rich RC path

For a strictly series route with equal segment and via values, return resistance above the budget.

What connectivity change invalidates a simple resistance sum?

## 3. Compare the first moment of an RC tree

Two resistors form a ladder. Return the far-node Elmore first moment minus target. Ohms times fF give fs.

Why does moving a load farther from the driver increase this estimate?

## 4. Audit complete protection evidence

Every signal pad in the exercise needs both reviewed paths. Find pads without a complete pair. The three counters are disjoint.

Why does the existence of a clamp cell alone fail to prove pad coverage?

## 5. Check a derated via array

Assume equal sharing. Derate the combined capacity of active cuts by the permitted utilization percentage, round down and report excess current.

Why can equal sharing underestimate the worst via current?

## 6. Estimate static supply loss

Multiply current in mA by total series resistance in mΩ. Return voltage loss above the permitted µV limit.

Which missing effects prevent this single-path estimate from qualifying dynamic IR drop?

## Incident · Two loads for one coupling network

    Grounded capacitance   900 aF
    Mutual capacitance     200 aF
    Report A              1000 aF  (half coupling)
    Report B              1100 aF  (full coupling)
    Matching corner and raw components

What explains the 100 aF difference?

1. The raw network must have lost a capacitor.
2. Different coupling allocation explains the entire difference.
3. LVS missed an open circuit on the aggressor.

## Review

Keep corner, extraction options, load definition, current assumptions and units with your report. The current and protection exercises are simplified screens and cannot establish reliability signoff.
