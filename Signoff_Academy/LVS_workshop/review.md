# Worked review | SENSE

## 1. Evidence and coverage

The top is SENSE. Schematic S11 is shared by baseline G41, suspect G42 and corrected G43. Each LANE contains MDRV, MREAD, RSET, QBIAS and a VC with CV and DWS. Two banks of two lanes give 4 × 6 = 24 leaves. DGUARD brings the reference to 25. The baseline layout adds MEDGE for 26. Its exact W17 match explains the normal pass. Strict mode removes the exception and exposes one extra device.

The stale control compares a G43 layout identity with the G41 evidence record. Code 2 indicates unusable input provenance. A successful direct comparison cannot retroactively validate the older record.

## 2. First wrong connection

| Branch | Reference BANK.NB | Layout BANK.NB | Reference LANE.NB | Layout LANE.NB | First divergence |
|---|---|---|---|---|---|
| XE/XM | BE | BE | BE | RET | BANK calls XM |
| XW/XM | BW | BW | BW | RET | BANK calls XM |
| XE/XP | BE | BE | BE | BE | None |

The G42 top-level bank calls carry independent body rails correctly. The XM call in dirty.cdl line 24 supplies RET as both the fifth and sixth LANE arguments. Restore the sixth argument to NB at the shared BANK boundary. The two MREAD bodies recover distinct bias nets. Positive lanes already agree.

BANK marker V13 at (22,9) maps to (122,29) in XW and (278,29) in XE. The marker says a landing exists on RET. Review the contact cut and both adjacent conductors against the NB route in the original layout. An open would leave a disconnected region. Hard continuity to RET supports the wrong-strap explanation. The two bias errors may affect threshold through body bias.

## 3. Plate mapping

The reference path is `SENSE/XW/XP/XVAR/CV`. The extracted path is `SENSE/XW/XP/XAD/XVAR/CV`. The canonical path equals the reference path. In the extracted adapter, W receives OUT = WP, G receives T = TW and B receives SUB. Its internal XVAR passes G, W, B, giving CV gate TW and well WP. DWS connects SUB to WP.

Reversing the outer two actuals changes both CV pins and the DWS cathode in each lane. That creates 4 × 3 = 12 terminal rows despite an unchanged device count. Preserving the ordered substitutions is essential.

## 4. Root causes and repair controls

| Owner | Rows | Paths | Evidence and correction |
|---|---:|---:|---|
| LANE/MDRV | 8 | 4 | The MVSD side reaches RET. Restore the drift-side drain to OUT and the source to RET. Recheck all four driver terminal pairs. |
| BANK/XM | 2 | 2 | V13 reaches the wrong strap. Restore the NB landing in BANK and verify both top transforms. |
| LANE/RSET | 4 | 4 | Restore the high-R gap and re-extract resistance. Keep the original tolerance. |
| LANE/DRED | 4 | 4 | The adapter-owned DWS and the extra DRED both cover local IW7. Keep DWS and remove duplicate emission for that footprint. |
| SENSE/MEDGE | 1 | 1 | G9 is on CLK. Reconnect it to RET and re-evaluate the narrow exception. |
| Total | 19 | 15 | Five underlying corrections cover all repeated symptoms. |

Only the last two groups change unmatched-device counts. G42 has 25 + 4 + 1 = 30 layout leaves. Four internal DWS diodes and one top DGUARD remain after repair. A separate diode could connect the same two nets on another island, so grouping solely by net names would erase real junction area.

The 2 kΩ reference allows 1980 through 2020 Ω inclusive. With sheet resistance 200 Ω/square, G42 gives 200 × 10.20 / 1 = 2040 Ω, a 2% excess. G43 gives 200 × 10.05 / 1 = 2010 Ω, a 0.5% excess. Both comparison and marker arithmetic agree.

## 5. Profile reconciliation and exception review

The normalized K review reports 19 findings. Enabling D/S exchange removes eight, leaving 11. Accepting ±3% on R removes four more, leaving seven. Suppressing DRED by name leaves three. Profile N still sees both body discrepancies and the extra perimeter device. The permissive rules conceal several real discrepancies, so a smaller count carries no additional assurance.

W17 covers only `SENSE/MEDGE`, model EDGE_FILL, W = 1 µm, L = 0.5 µm, with D,G,S,B all RET. In G42 the gate reaches CLK, so the exemption fails. In G43 the G9 landing and all four ordered nets agree. Strict mode shows the extra device again. The tests also change its path, dimensions, model and gate independently to ensure each variation is rejected.

## 6. Release note

Hold G42 against S11. The strict engineering policy leaves 19 unwaived rows on 15 paths. Repairing the five groups in table order should leave 11, 9, 5, 1 and finally 0 outstanding rows. G43 clears the workshop comparison with 25 source leaves, 26 extracted leaves, one approved W17 addition and zero residual differences.

Limit that disposition to the supplied text and policy. Before a production release, regenerate extraction from the controlled stream and deck, independently cross-probe both body landings, confirm the asymmetric driver orientation, inspect junction ownership and run process-specific geometry and electrical checks. Review body-bias and tuning behavior with the relevant models. Archive input identities, tool versions, report databases, exact setup and the waiver approval with the release revision.
