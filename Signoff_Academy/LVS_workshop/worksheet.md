# Student worksheet | SENSE, release G42

Create a notebook containing a run manifest, annotated instance traces, a root-cause table, a waiver decision and a release memo. Keep the original reference and waiver file unchanged. Use only the supplied evidence for claims about physical ownership. State any additional evidence you would request before a real release.

## 1. Establish the comparison boundary

Inspect `reference.cdl`, `clean.cdl` and `evidence/clean.json`. Identify the selected top, schematic revision and layout revision. Count the expanded reference leaves independently. Include the diode in each VC and the top guard.

Run the clean case with and without `--strict`. Explain the difference between raw instance counts and accepted differences. Then try the stale evidence control from the README. Why must it stop even though a direct comparison of G43 passes?

## 2. Expand an ancestor chain

Run each trace separately.

```sh
python3 -B triage.py dirty --trace SENSE/XE/XM/MREAD
python3 -B triage.py dirty --trace SENSE/XW/XM/MREAD
python3 -B triage.py dirty --trace SENSE/XE/XP/MREAD
```

For each side, substitute actual nets into formal ports at each boundary. Record the source line of the first wrong binding. Separate the effect of a shared master edit from a correction to one bank instance.

| Path | Source BANK.NB | Layout BANK.NB | Source LANE.NB | Layout LANE.NB | First divergence |
|---|---|---|---|---|---|
| XE/XM | | | | | |
| XW/XM | | | | | |
| XE/XP | | | | | |

Use the SENSE bank transforms below to convert marker V13 from `evidence/markers.csv` to two top-level coordinates in µm. The marker is already in BANK coordinates. Explain how you would distinguish an absent via from a tap connected to the wrong strap.

- XW maps local (x,y) to (100 + x, 20 + y).
- XE maps local (x,y) to (300 − x, 20 + y).

## 3. Separate path normalization from electrical mapping

Trace `SENSE/XW/XP/XVAR/CV` in the clean case. Write both raw paths, the canonical path and the final gate and well nets. Explain why accepting a new path component does not authorize a plate swap. Consider the effect of changing only `XAD OUT T SUB` to `XAD T OUT SUB`. Predict the affected CV and DWS terminals before consulting the corresponding test.

## 4. Group observations into repairs

Read the dirty comparison and the physical markers. Keep an issue row per differing terminal or parameter and one row per unmatched device. In a separate column count affected primitive paths. The same path may contribute multiple terminal disagreements.

| Candidate owner | Rows | Paths | Mask or model evidence | Minimum correction | Independent rerun |
|---|---:|---:|---|---|---|
| LANE/MDRV | | | | | |
| BANK/XM | | | | | |
| LANE/RSET | | | | | |
| LANE/DRED | | | | | |
| SENSE/MEDGE | | | | | |

Identify the drift-side net of the dirty driver. Compute the allowed resistor range and recover the dirty and fixed values from the P+ gap. Use R = sheet resistance × gap / width. Decide whether each explicit diode has its own physical footprint. An island ID is local to each lane unless marked top.

## 5. Reconcile the profiles and review W17

Open `evidence/dirty.json`. Starting with profile K, change one permission at a time in this order. Allow driver terminal exchange, then broaden R tolerance, then suppress DRED by name. Compute the remaining issue count after each change. Explain what still fails under N. Give a physical counterexample to filtering all equal-net diode pairs.

Compare every field of W17 with the dirty and fixed perimeter devices. Record which field breaks the contract, which evidence supports a repair and which negative control ensures the exception remains narrow.

## 6. Prepare a release decision

Before opening the fixed deck, make a working copy of the dirty deck in your own lab directory. Repair one cause at a time. Record how many findings disappear after each change and compare your final candidate with the release fixtures.

```sh
python3 -B triage.py dirty --layout my_candidate.cdl --json
python3 -B triage.py fixed --check-evidence
python3 -B -m unittest -v test_triage
```

State separately the dispositions of G42 and G43. Include the input identities, exact outstanding counts, waiver scope, retained independent devices and unresolved limitations. Name the next physical and electrical checks you would require before authorizing an actual tapeout.
