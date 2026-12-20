# Netlist intake

Reconcile a schematic export before debugging the layout.

The analog team delivered a revised reference for a two-channel buffer. A stale include or dropped pin can generate many apparent device failures. Check the export inventory before handing the pair to the comparator.

## 1. Account for included definitions

Find required definitions minus distinct supplied definitions. All listed names belong to the required set.

Why can two large library files still omit required masters?

## 2. Expand bus pins before import

Each equal-width bus expands into individual pins. Calculate expected pins minus exported pins.

What error can a bus count alone miss?

## 3. Reconcile call slots across arrays

Every cell needs its signal and supply pins explicitly connected. Count missing actual positions across the array.

Why group slot errors by master before editing instances?

## 4. Check subcircuit closure

Only the open count includes commented headers. Return active openings minus active endings.

Why is a zero directive balance insufficient for valid nesting?

## 5. Find unexpected roots

Count extra roots after excluding named test roots. Called is the number of distinct defined masters referenced by another cell.

Why might automatic top inference choose the wrong circuit?

## 6. Track mixed model revisions

Subtract current and explicitly approved legacy calls from total calls. The two approved lists are disjoint.

Which evidence would distinguish a model substitution from an extraction error?

## Incident · A missing buffer master

    Top calls    X17 A Y VDD VSS BUF2
    Read files   top.sp, io.sp
    Unresolved   BUF2 (24 calls)
    Manifest     cells_r4.sp defines BUF2

What would you check before investigating 24 missing devices?

1. Rename Y to OUT throughout the layout.
2. Check the active include list and load the intended cells_r4.sp revision.
3. Skip every BUF2 instance in the comparison.

## Review

Keep the original export, top name, interface list and master revision together. Resolve source omissions before comparing extraction options.
