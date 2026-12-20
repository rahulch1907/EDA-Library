# SENSOR_BRIDGE • Electrical reliability workshop

A 1.8 V sensor input crosses into a 0.9 V power-gated core. The ADC stays awake while the core turns off. Investigate two change orders and decide which revision clears the exercise. Deliver a short review with the failing path, measured value, applicable limit and remaining margin for each finding.

**Training scope.** Every topology, bias, current, time and threshold here is synthetic. Passing means that this small example meets its stated checks. Physical qualification requires the applicable process rules, validated extraction, device models, corner coverage and laboratory evidence. No foundry data, external services or commercial tools are needed for this workshop.

## Run the controls

Use Python 3.9 or newer from the extracted workshop folder. Run these commands individually. The first two checker runs intentionally return exit code 1.

```sh
python3 -B checker.py --stage 0
python3 -B checker.py --stage 1
python3 -B checker.py --stage 2
python3 -B -m unittest -v test_checker
```

On Windows, replace `python3` with `py -3`. The test suite treats the expected failures as successful controls. To capture all candidate paths, arc distances, branch currents and signed terminal histories, run `python3 -B checker.py --stage 2 --json > review.json`. Exit code 0 means all checked rows clear, 1 means electrical findings and 2 indicates a rejected input or argument. Check the exit code before using an automated run.

| Stage | Files applied in order | Expected failed rows | Exit |
| --- | --- | --- | --- |
| A0 | bridge.json | 7 of 22 | 1 |
| A1 | A0 plus eco1.json | 4 of 22 | 1 |
| A2 | A1 plus eco2.json | 0 of 23 | 0 |

`checker.py` reads its input files beside the script. Each change order checks the starting revision and old values before modifying an in-memory copy. The extra A2 row audits an added conductor. One row may report several failed metrics. `test_checker.py` includes positive, negative and boundary controls. Use `--folder` with a copy of the three input files to explore changes while preserving the controls.

## Read the model

- `bridge.json` contains the path requirements, directed device edges, ring geometry, supply network, transistor terminals and five operating windows. AG and DG are the analog and digital returns. AV is the analog supply node in the discharge graph. Normal operating currents use separate ADC and CORE models.
- The operating windows cover one 15 ns trace. RUN, WAKE, EXIT, SLEEP and OFF have durations of 5, 1, 2, 3 and 4 ns. The WAKE label represents a burst of switching activity. ADC and CORE columns give total load current in mA. PAD, X, GU and GL give local differential voltages in mV. The symbolic GL value CORE uses the computed differential core supply. All stack pins share an idealized local voltage reference.
- Resistance values use milliohms. Multiply mA by milliohms and divide by 1000 for mV. Compare unrounded values with inclusive limits. Pulse duration accumulates only while the magnitude strictly exceeds the sustained gate limit.
- The checker evaluates this fixed topology and required coverage. Changing a qualification limit changes the exercise. The supplied orders leave the limits intact.

## Investigation

### 1. Trace the discharge paths before ECO 1

Follow each directed path from its source to its sink using the exact ordered device classes in `via`. A candidate must be a simple path and carry the full requested pulse. The checker accepts a requirement if at least one candidate satisfies all three limits. Candidates are ordered by fewest issues, then wiring resistance and edge IDs. Each edge contributes its offset voltage plus the current through its dynamic and wire resistance.

```text
Rwire = sum(wire_mohm)
Icapacity = min(max_mA)
Vpath = sum(v0_mV + I_mA × (wire_mohm + dyn_mohm) / 1000)
```

Sketch SIG to AG and AG to SIG, then extend each direction across the domain boundary. Explain why the low-resistance MON edge cannot satisfy X_POS. Keep a missing route separate from an excessive resistance finding. Record the maximum current rating demanded of each shared edge.

### 2. Audit guard-ring collection

Unwrap each rectangular ring clockwise from its upper-left corner. Sort contacts tied to the intended bias and include the gap from the last contact to the first through the origin. A null net marks an unlanded site. An incorrect net creates a separate BIAS finding. For a closed ring the farthest distance to a valid contact is half the longest arc between adjacent valid contacts. If continuity is broken, the checker withholds arc credit.

Calculate the worst coordinate on RA before and after landing A4. Verify the corrected arc against 12 µm. Then audit RD with D1 tied to AG in a working copy. A useful review explains why wrong-net and spacing checks can both fail. This is a geometric latch-up susceptibility screen. It does not simulate injected substrate current or sustained parasitic conduction.

### 3. Reconstruct the EM and IR findings

Each rail is a chain of feed and return groups. Conductors inside a group are parallel. For each window, use the same group current through every series group. Compute each branch current using its actual conductance.

```text
Req = 1 / sum(1 / Rbranch)
Ibranch = Igroup × Req / Rbranch
mean = sum(duration × abs(Ibranch)) / sum(duration)
RMS = sqrt(sum(duration × Ibranch²) / sum(duration))
peak = max(abs(Ibranch))
Vlocal = Vnom − Igroup × (Rfeed + Rreturn) / 1000
```

Audit cut c1 in CORE/V34. Compare mean, RMS and peak against 20, 24 and 48 mA. Include the zero-current OFF window in the current statistics. Only the CORE voltage floor is disabled in OFF. Find the worst active local voltage and separate the feed loss from the return rise. Check the ADC independently. Dynamic load changes are modeled as a sequence of resistive solutions. Inductance, decoupling, thermal feedback and inter-window settling are outside this model.

### 4. Check the mixed-voltage stack

U spans PAD to X with gate GU. L spans X to local ground with gate GL. Form the signed gate-to-source, gate-to-drain and drain-to-source differences at each window. Test their magnitudes. The absolute drain limit is 1100 mV. A gate pair may exceed 1000 mV for up to 2 contiguous ns, subject to an absolute ceiling of 1150 mV. Track duration separately for each pair, resetting at or below 1000 mV.

Calculate U’s signed gate-to-drain voltages in EXIT and SLEEP. Decide whether the window boundary resets the counter. Compare this result with the drain peak and check L after each change. In your review, distinguish a change in bias timing from an improvement in supply resistance.

## Change-order review key

| Check | A0 evidence | Resolution |
| --- | --- | --- |
| X_POS | PU, PC, AD give 410 mΩ and 1000 mA against 385 mΩ and 1200 mA | ECO 1 improves AD. The route reaches 355 mΩ, 1400 mA and 4444 mV against 4700 mV. |
| X_NEG | Missing DG to AG bridge | ECO 1 adds DA. DA then ND gives 195 mΩ and 1702 mV. |
| RA | Gap from 44 to 91 µm gives 23.5 µm at 67.5 µm | ECO 1 lands A4 at 68 µm. Worst distance becomes 12 µm. |
| CORE/V34/c1 | Conductance share 2/3, mean 21.56 mA, RMS 30.20 mA, peak 70 mA | ECO 2 adds c3. Share becomes 0.40, giving 12.93, 18.12 and 42 mA respectively. |
| CORE voltage | WAKE gives 802.35 mV against 825 mV | ECO 2 reduces M3 to 220 mΩ and V34 to 180 mΩ. With 250 mΩ return, WAKE reaches 831.75 mV. |
| U gate-to-drain | −1080 mV and −1110 mV form one 5 ns excursion | ECO 2 holds GU at 900 mV. The peak magnitude becomes 1000 mV. |
| U drain-to-source | SLEEP reaches 1270 mV | ECO 2 holds X at 900 mV through isolation. WAKE then sets the 1050 mV maximum. |

The ADC retains 17.74 mV of active headroom in EXIT. A2 passes the fixture, with zero spare margin on RA arc distance and the sustained U gate limit. For a fault study, remove the added c3 conductor from an in-memory A2 copy, as shown in `test_missing_cut`. The regression should recover both EM and IR findings and a CORE margin of −5.85 mV. Discuss why a clean nominal result leaves this sensitivity.

## Technical background

The links explain engineering principles. All example values and acceptance criteria were created for this exercise.

- [Siemens on ESD verification across domains](https://blogs.sw.siemens.com/calibre/2026/04/23/compute-complexity-in-esd-verification/)
- [Siemens on resistance and current density between layout coordinates](https://blogs.sw.siemens.com/calibre/2022/02/28/is-there-a-quick-and-easy-way-to-calculate-p2p-resistance-or-current-density-between-any-two-coordinates-in-my-ic-design-layout/)
- [Siemens on latch-up guard ring verification](https://blogs.sw.siemens.com/calibre/2025/09/23/safeguarding-ic-reliability-calibre-percs-latch-up-guard-ring-check/)
- [OpenROAD PDNSim and resistive network analysis](https://openroad.readthedocs.io/en/latest/_downloads/86b37e131fb3a938455f51249d86af88/PDNSim-documentation.pdf#page=3)
- [Siemens on multi-domain reliability checks](https://blogs.sw.siemens.com/calibre/2022/11/21/struggling-to-verify-the-reliability-of-your-multiple-power-domain-designs/)
- [Analog Devices on ESD diodes and electrical overstress](https://www.analog.com/en/resources/analog-dialogue/articles/esd-diodes-as-voltage-clamps.html)
