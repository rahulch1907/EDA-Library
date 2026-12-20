# Cuts and enclosure

Validate via arrays and both landing layers.

Two layers overlap and the net appears connected, but the cut array has marginal landings. Check every side independently. The dimensions below are illustrative integer nanometers.

## 1. Find the weakest lower landing

Given four measured enclosure distances, calculate the largest shortfall from a common minimum.

Why should a marker preserve the worst edge rather than an average?

## 2. Test orientation-dependent enclosure

Opposite edges share a limit by axis. Report the largest positive shortfall.

Why can a rotated cell change the relevant enclosure measurement?

## 3. Fit a row of cuts inside a landing

Each cut contributes its width. Adjacent pairs contribute one gap. Include both enclosure margins and return overflow.

Why does multiplying a pitch by the cut count misestimate the footprint?

## 4. Bound overlay displacement

The cut shifts right inside fixed metal. Compute the new worst enclosure deficit.

Why can unchanged total enclosure still leave a failing side?

## 5. Convert center pitch to edge spacing

Aligned neighboring cuts have different half widths. Calculate the gap deficit from center distance.

Which geometry data are needed to turn pitch into a gap?

## 6. Check shared landing overlap

Project both landing intervals onto one axis. Find how much span is missing for a cut and two margins inside their intersection.

Why is the smaller landing width alone insufficient for stacked cuts?

## Incident · A shifted via

    Lower metal     west 15   east 15 nm
    Upper metal     west 18   east  8 nm
    All N/S sides   20 nm or larger
    Minimum         12 nm on every side
    Constraint      move cut horizontally, metals fixed

Which diagnosis follows from the available horizontal margins?

1. A 4 nm move west fixes both landings.
2. A 4 nm move east fixes the upper landing.
3. Moving the cut alone cannot satisfy both layers.

## Review

Preserve the worst side and layer along with the measured margin. Recheck cut spacing and array fit after enlarging the landing or shifting a via.
