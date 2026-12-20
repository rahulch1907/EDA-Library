# Rill 180  •  Process integration manual, revisions A and B

Rill is a fictional planar process for controlled experiments. No Rill number qualifies a chip for fabrication. Process identity is part of the test. Never use Rill limits on real foundry data.

## Mask sequence and cross section

Begin with a p-type substrate. Define an n-well around P-channel active regions. Active (OD) identifies silicon openings bounded by isolation. The selected oxide option (HV) distinguishes the long-channel population. Poly (PO) over gate dielectric crosses active to create the channels. NP and PP label the intended n+ or p+ source and drain implant. CA lands on doped diffusion under M1. V1 joins M1 to M2 through the interlayer dielectric. The simplified section in Foundry cuts across one gate. The straps and the probe locations are out of that cut. No STI dimensions, spacers, silicide, tap resistance or implant simulation are included.

## Stream contract

GDSII cell RILL. Flat rectangular boundaries on a 1 nm database grid. One user unit is 1 µm. Datatype zero. NW 1, OD 2, NP 3, PP 4, PO 5, HV 6, CA 8, M1 10, V1 11, M2 12. Up to 200 rectangles, |coordinate| below 1 mm. Use only the documented row topology. Text, paths, transformations, hierarchical instances, arbitrary polygon editing, unused conductor checks, redundant or mixed partial implants and arbitrary wells are outside the comparison model. For general hierarchy use Qualification lab.

## Design checks in nm

| ID | Condition | A | B |
|---|---|---:|---:|
| OD_W | Single OD height | 600 | 600 |
| IMP_ENC | Implant around OD | 140 | 140 |
| WELL_ENC | NW around PP active | 300 | 300 |
| PO_EXT | Strip overhang at each end | 180 | 180 |
| GATE_L | Standard / HV | 180 / 320 | 180 / 320 |
| HV_ENC | HV around any channel it overlaps | 120 | 120 |
| CA_SIZE | Exact square | 160 | 160 |
| CA_SD | Source or drain around CA | 80 | 80 |
| CA_M1 | Metal around CA | 60 | 90 |
| M1_W | Smaller primitive side | 200 | 200 |
| M1_S | Euclidean gap on distinct components | 220 | 250 |
| V1_SIZE | Exact square | 200 | 200 |
| V1_M1 / V1_M2 | Either metal around V1 | 80 | 80 |

All minima include equality. One rectangle per required enclosure must fully support the cut. Width uses unmerged primitives. Intercomponent spacing runs after connectivity, so a bridge can suppress a spacing check and still create an LVS failure. Missing landings can appear under a missing-layer ID. There is no general density, antenna or fill deck. The included KLayout example independently checks only standard gate width on the uniform boundary pair.

## Extraction and parameter contract

OD begins at (0,0). Vertical nonoverlapping PO strips cross OD from below to above. Their intersections form channels sorted by x. The rest of OD becomes successive diffusion islands. Exactly one implant contains OD. NP outside NW selects NMOS, PP inside NW selects PMOS. Any HV area overlap changes that channel to NHV or PHV and triggers enclosure. Invalid polarity and well combinations become UNKNOWN. A device has W equal to OD height and L equal to the strip width. Fingers range from 1 to 12. Gate pitch is gap + L. End x is gap + fingers × pitch. Every CA is centred at floor(gap/2) + index × pitch and floor(W/2). M1 landing half-width equals 80 + land. The PCell accepts illegal combinations for fault injection.

Same-layer PO, M1 and M2 rectangles join on touch including corners. Cuts require positive overlap to conduct at each interface. The probes are S on M1 at (0,−600), G on PO at (first gate x,W+740), and D on M2 at (0,W+1050). B is an implicit common bulk. Unprobed components receive local N numbers. Compare the extracted finger count, D/S unordered, G fixed, exact model and W/L. The two SPICE files use D G S B order. They describe topology and contain no transistor model cards. The wrong-implant and missing-well tests intentionally fail recognition. Ensure a PMOS is selected for the missing-well control.

## Qualification procedure

1. Save clean revision A with 4 × 1200/180 and an 80 nm landing. Test L=179,180,181. Only the first should violate GATE_L. Compare the external gate.lyrdb when KLayout is available.
2. Retain the reference. Delete CA0, disconnect the first gate, short M1 and remove V1 in separate copies. Confirm each first divergence in the extracted netlist. Clean geometry alone cannot release a design.
3. Run A geometry under B. Five CA_M1 checks should fail. Increase land to 90 and rerun. Check all electrical ports again. Sweep 89/90/91. Also inspect a 240 nm gap in a disconnected M1 pair under both revisions.
4. For HV use L=320. Check a complete marker and a partial one. For PMOS delete the well on a separate run. Reject an empty comparison and distinguish a parser rejection from a dirty layout.
5. Freeze each config, both netlists, stream, rule revision, tool versions and expected IDs with the run record. Review the example matrix in coupons/manifest.json. Reproduce any changed verdict with one coupon before considering a waiver.

## Parasitic coupon

Illustrative M1 Rsh 0.08 Ω/square, V1 1.2 Ω per cut, area capacitance 0.2 fF/µm², long-edge capacitance 0.05 fF/µm. These values are for exercise 186 only and the associated five-part module. Extract a strip as Rsh × length / width plus parallel vias, capacitance as area × Ca + two lengths × Ce. Use the project RC tree for distributed delay. A simulator requires a separate model corner and extracted connectivity review.
