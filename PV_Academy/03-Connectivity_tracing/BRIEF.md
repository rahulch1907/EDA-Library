# Connectivity tracing

Distinguish opens, shorts and harmless net renaming.

A comparator reports both a split output and an unexpected supply merge. Reconcile independent conductor islands, terminal incidences and aliases before choosing a physical fix.

## 1. Count independent joins

Compute remaining islands minus target. Redundant contacts connect endpoints already joined.

Why can one new via leave the number of nets unchanged?

## 2. Count extra fragments of intended nets

Each category counts original nets in a fixed inventory. Subtract original net count from current fragments, even after repair.

How many joins are needed to reconnect three isolated pieces?

## 3. Count implicated net pairs

Count unordered pairs of intended nets in disjoint merged groups of two, three and four.

Why can many pair warnings share one physical cause?

## 4. Separate aliases from physical merges

Each approved alias independently contracts two names. Return expected canonical net count minus observed canonical count.

What is the risk of treating matching supply prefixes as equivalent?

## 5. Check gate fanout per driver

Count expected gate and monitor loads missing from the traced fanout of one driver.

Why can a three-load fanout loss come from one broken contact?

## 6. Reconcile boundary endpoints

Count missing distinct endpoint visits. Device, port and separate global records are disjoint.

Which keys should identify a unique MOS endpoint?

## Incident · Equal net counts, broken output

    Reference   OUT = U1.Y U2.A    S = U3.D    T = U4.D
    Extracted   N1  = U1.Y         N2 = U2.A
                N3  = U3.D U4.D
    Both sides report three nets.

Which two pieces of evidence explain the matching total?

1. One renamed net and an unused pin.
2. A global name change affecting all three nets.
3. A split at OUT and a merge between S and T.

## Review

Save the shortest witness path for the first split or merge. Recheck endpoints after every edit. Net totals can agree even when individual connections differ.
