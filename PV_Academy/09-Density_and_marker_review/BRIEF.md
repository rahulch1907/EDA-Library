# Density and marker review

Qualify window coverage and compare two runs.

The previous release had fewer fill markers. Confirm identical window definitions, exclusions and hierarchy scope before treating the difference as a regression. Work in square micrometers for areas.

## 1. Compute a minimum fill deficit

Metal is already clipped to the eligible region. Round the minimum required area up to a whole square micrometer and return missing area.

Why round up when a minimum area is fractional?

## 2. Check maximum density after fill

Compute excess union area over the rounded-down maximum allowed fill area.

What is the difference between gross inserted area and net new metal?

## 3. Count full sliding windows

Only fully contained square windows count. Start at zero on each axis. Return total positions minus positions scanned.

Why add one after computing the number of window steps?

## 4. Measure eligible fill area

Subtract the union of keepouts and routed area outside keepouts. Return eligible area minus reported area.

When is summing individual exclusions safe?

## 5. Reconcile changed and resolved markers

The baseline and current counts use unique marker keys. Return observed minus predicted current count.

Why can an identical overall count hide a newly failing rule?

## 6. Remove duplicate tile markers

Double and triple counts are disjoint groups of unique markers seen exactly twice or three times. Find deduplicated count minus target.

Why does a triple-reported marker require removing two records?

## Incident · The denominator changed

    Window area           10,000 µm²
    Excluded area          2,000 µm²
    Metal after clipping   3,200 µm²
    Minimum density           40%
    Report A  32%        Report B  40%

The training rule removes exclusions from the denominator. Which result is valid?

1. Report B meets the minimum exactly.
2. Report A proves an 8 percentage point deficit.
3. Both fail because 40% requires a strict excess.

## Review

Keep window bounds and denominator definitions next to any density value. Group repeated markers by a stable key and inspect new and resolved sets separately.
