# Geometric measurements

Translate rectangle coordinates into rule evidence.

A small routing fragment fails several width and spacing checks. Use the declared coordinate system and measurement direction in each brief. These are deliberately simple rectangular examples, not foundry limits.

## 1. Measure a narrowed route

Opposing notches overlap in projection. Find the width deficit at the narrowest remaining neck.

Why can a nominal wire-width report miss a neck-down?

## 2. Check the closest facing edges

Two metal edges face across a positive gap. Both biases grow into it. Calculate remaining spacing deficit.

How can two small edge biases cause a larger spacing loss?

## 3. Select a spacing tier by overlap

Choose wide spacing when the shared projection reaches the threshold, otherwise tight spacing. Return the deficit.

Which length selects a parallel-run spacing tier?

## 4. Measure tip clearance after extension

A route tip grows toward a perpendicular obstruction inside the check window. Compute the final clearance deficit.

Why might a tip extension fix one rule and break another?

## 5. Check metal area after a cutout

A fully internal rectangular cutout removes conductor area. Return the missing net metal area.

When is bounding-box area an incorrect substitute for polygon area?

## 6. Apply a depth-qualified notch rule

A notch deeper than or equal to the trigger uses the larger mouth limit. Return the positive shortfall.

What paired examples distinguish a strict threshold from an inclusive one?

## Incident · A threshold at exactly 80 nm

    Parallel extents  A [20,140]   B [60,175] nm
    Gap               36 nm
    Training rule     overlap ≥ 80 nm requires 40 nm
                      shorter runs require 30 nm

What is the spacing result?

1. Pass by 6 nm because the overlap must exceed 80 nm.
2. A 4 nm shortfall at the longer-run threshold.
3. A 44 nm shortfall because 80 nm is the minimum gap.

## Review

Record the layer, rule, two measured edges, coordinate unit and signed shortfall. A width correction can introduce a new spacing violation nearby. Recheck the neighborhood.
