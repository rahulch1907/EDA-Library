# Device recognition

Find where transistor candidates disappear.

A gate stripe count looks healthy but a repeated row extracts too few channels. Work from candidate geometry through implant classification and terminal assignment. Each check uses a normalized count from one stage.

## 1. Remove overlapping exclusions

Compute eligible crossings minus recognized channels. Some dummy crossings are also blocked.

How do you audit an exclusion derived from two masks?

## 2. Reconcile exclusive implant labels

Count channels without exactly one polarity. The two tag counts both include dual-tagged channels.

Why can N plus P equal the total while classification still fails?

## 3. Join gate fragments by evidence

Each accepted join connects two previously separate components. Calculate final components minus the intended gate count.

Why count successful component joins instead of every touching pair?

## 4. Audit source and drain landings

Each MOS contributes two ends. A shared landing accounts for two, a single or isolated end for one. Count unexplained ends.

Does a fully tallied isolated terminal imply connectivity is correct?

## 5. Check a gate crossing at both edges

Compute the positive extension shortfall at the weaker vertical end. All coordinates use nm.

Why can a long enough poly shape still have a short end extension?

## 6. Locate dummy devices retained in a bank

Find extracted minus intended live devices. Spare live devices are outside the rows.

How can the shape of a count delta point toward repeated dummy leakage?

## Incident · Four channels vanish

    Crossings                 64
    Approved dummy exclusions   4
    Expected live channels     60
    Exactly one implant tag    56
    Both tags                   2
    Neither tag                 2

Where should the first four markers go?

1. Onto the two double-tagged and two untagged live crossings.
2. Onto the four approved dummies.
3. Onto any four extracted devices in the failing row.

## Review

Report the earliest stage that drops valid geometry. Keep excluded shapes and device counts in the same cell scope. A candidate is not yet an extracted MOS device.
