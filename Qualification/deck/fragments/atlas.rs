// Atlas 1.0    *    PXL    *    study fragment
// Uncompiled. Review includes, units, layer bindings and output settings in your release.
// Dimensions in micrometres. Spacing tests use distinct rectangular islands.
// The PXL variant returns intermediate results. Bind to your local output flow.

NW = assign({{1, 0}});
OD = assign({{2, 0}});
NP = assign({{3, 0}});
PP = assign({{4, 0}});
PO = assign({{5, 0}});
HVO = assign({{6, 0}});
RPO = assign({{7, 0}});
CA = assign({{8, 0}});
M1 = assign({{10, 0}});
V1 = assign({{11, 0}});
M2 = assign({{12, 0}});
MIM = assign({{13, 0}});
OP = assign({{14, 0}});

// N-well width   >= 1200 nm
NW_W = internal1(NW, < 1.200);

// N-well isolation   >= 900 nm
NW_S = external1(NW, < 0.900);

// Active width   >= 300 nm
OD_W = internal1(OD, < 0.300);

// Active isolation   >= 320 nm
OD_S = external1(OD, < 0.320);

// Poly width   >= 160 nm
PO_W = internal1(PO, < 0.160);

// Poly isolation   >= 200 nm
PO_S = external1(PO, < 0.200);

// Metal 1 width   >= 200 nm
M1_W = internal1(M1, < 0.200);

// Metal 1 isolation   >= 220 nm
M1_S = external1(M1, < 0.220);

// Metal 2 width   >= 240 nm
M2_W = internal1(M2, < 0.240);

// Metal 2 isolation   >= 260 nm
M2_S = external1(M2, < 0.260);

// CA cut spacing   >= 180 nm
CA_S = external1(CA, < 0.180);

// V1 cut spacing   >= 220 nm
V1_S = external1(V1, < 0.220);

// Capacitor plate width   >= 600 nm
MIM_W = internal1(MIM, < 0.600);

// Poly resistor body width   >= 260 nm
RPO_W = internal1(RPO, < 0.260);

// Pad window width   >= 1400 nm
OP_W = internal1(OP, < 1.400);
