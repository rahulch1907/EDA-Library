# Device properties

Diagnose size, geometry and reduction discrepancies.

The device topology pairs successfully, yet the property report still fails. The two exports use different conventions for W, area and perimeter. Reconcile their units and definitions before discussing tolerances.

## 1. Reconstruct a mixed-width bank

Calculate actual minus target width for wide center fingers and narrower edge fingers.

Why can the count of fingers agree while W still differs?

## 2. Compare two length conventions

In this teaching convention effective L equals drawn L minus two end corrections. Return effective minus reference.

How could applying an end correction twice shift the entire histogram?

## 3. Recover overlap-adjusted diffusion area

Find union area of two drain rectangles minus reported target. Overlap is already in square nm.

When does adding drawn areas double-count junction geometry?

## 4. Remove shared perimeter

Two adjacent diffusion rectangles share an edge. Compute exposed union perimeter minus target.

Why does perimeter need twice the shared-edge correction?

## 5. Check asymmetric property limits

Return positive distance outside the allowed width interval. The upper and lower margins differ.

Where should inclusive endpoint behavior be tested?

## 6. Find absent device properties

Calculate required values minus observed required values. The reported field count includes optional values.

Why distinguish an absent property from an explicit zero?

## Incident · The fourfold width error

    Same model, body, L and endpoints
    Source    W = 0.25 µm per finger   NF = 4
    Layout    W = 1000 nm total        NF = 4
    Adapter   compared 250 nm with 1000 nm

Which step addresses the discrepancy in this example?

1. Set the tolerance to 750 nm.
2. Multiply both width fields by four.
3. Compare 4 × 250 nm with the reported total of 1000 nm.

## Review

Keep the raw property values alongside normalized values. Review the model and body ties before combining branches. Avoid broadening comparison tolerances to remove unexplained findings.
