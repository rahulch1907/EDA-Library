const Lex150={
 "sources": [
  {
   "title": "FreePDK45 · LVS deck",
   "url": "https://github.com/mflowgen/freepdk-45nm/blob/master/calibre-lvs.rule"
  },
  {
   "title": "FreePDK45 · DRC deck",
   "url": "https://github.com/mflowgen/freepdk-45nm/blob/master/calibre-drc-block.rule"
  },
  {
   "title": "Cadence · PVL Rules Writer and sample decks",
   "url": "https://community.cadence.com/cadence_blogs_8/b/cic/posts/physical-verification-language-rules-writer-new-online-course-is-out-now"
  },
  {
   "title": "Cadence Community · stream layers and internal IDs",
   "url": "https://community.cadence.com/cadence_technology_forums/f/custom-ic-design/31477/layer-numbers-rule-deck"
  },
  {
   "title": "Cadence Community · label precedence",
   "url": "https://community.cadence.com/cadence_technology_forums/f/custom-ic-skill/46572/how-to-define-label-order-in-pvs"
  },
  {
   "title": "Cadence Community · Pegasus LVS settings example",
   "url": "https://community.cadence.com/cadence_technology_forums/f/custom-ic-design/51876/pegasus-lvs-how-to-enforce-agreement-of-fins-per-finger-parameter/1383983"
  },
  {
   "title": "SNUG 2017 · ICV enclosure, edge and DFM examples",
   "url": "https://www.researchgate.net/publication/325396145_In_Design_DFM_Rule_Scoring_and_Fixing_Method_using_ICV"
  },
  {
   "title": "brICk · Calibre controls, hierarchy and black boxes",
   "url": "https://github.com/electronicvisions/brick/blob/master/doc/calibre.tex"
  },
  {
   "title": "ASAP7 · DRC header conflicts",
   "url": "https://github.com/The-OpenROAD-Project/asap7/issues/18"
  },
  {
   "title": "Cadence Community · multiple power domains",
   "url": "https://community.cadence.com/cadence_technology_forums/f/custom-ic-design/65206/unmatched-schematic-pin-label/1406359"
  },
  {
   "title": "Synopsys · IC Validator User Guide O-2018.06, chapters 1–3, 6 and 10 · support login",
   "url": "https://solvnetplus.synopsys.com/s/"
  },
  {
   "title": "Cadence Community · labels, text types and attachment",
   "url": "https://community.cadence.com/cadence_technology_forums/f/custom-ic-design/46575/texttopin-issue/1368894"
  },
  {
   "title": "Synopsys · IC Validator run options",
   "url": "https://www.synopsys.com/videos/ic-validator-functions.html"
  },
  {
   "title": "Synopsys · running selected checks",
   "url": "https://www.synopsys.com/videos/drc-thirteen.html"
  },
  {
   "title": "Siemens Community · effective properties and parallel resistors",
   "url": "https://community.sw.siemens.com/s/question/0D5Vb00000KzWSTKA3/problem-with-lvs-reduce-parallel-resistors"
  },
  {
   "title": "Synopsys · debugging intermediate geometry",
   "url": "https://www.synopsys.com/implementation-and-signoff/resources/videos/drc-seven.html"
  },
  {
   "title": "IC Validator · public training path and API topics",
   "url": "https://www.synopsys.com/content/dam/synopsys/external-hosting/lms/ace-learning-paths.pdf#page=19"
  },
  {
   "title": "SkyWater SKY130 · exported LVS settings for a decoupling cell",
   "url": "https://foss-eda-tools.googlesource.com/skywater-pdk/libs/sky130_fd_sc_hd/%2B/refs/heads/new-spice/cells/decap/sky130_fd_sc_hd__decap_8.lvs.report"
  }
 ],
 "rows": [
  {
   "topic": "Layout format",
   "family": "Run controls",
   "meaning": "Select the stream reader for the physical database.",
   "example": "Stream one inverter as GDSII and confirm the expected cell and layer count before extraction.",
   "pitfall": "A file extension can survive a format conversion. Check the stream header.",
   "refs": [
    7,
    5,
    10
   ],
   "svrf": "LAYOUT SYSTEM",
   "pvl": "layout_format",
   "pxl": "library · format"
  },
  {
   "topic": "Layout path",
   "family": "Run controls",
   "meaning": "Identify every physical input used by the run.",
   "example": "Compare two revisions containing 18 and 19 references. Record the resolved file hash and reference count.",
   "pitfall": "An included file can supply a second layout path. Read the resolved configuration.",
   "refs": [
    7,
    8,
    10
   ],
   "svrf": "LAYOUT PATH",
   "pvl": "Look up layout path",
   "pxl": "library · library_name"
  },
  {
   "topic": "Layout top",
   "family": "Run controls",
   "meaning": "Set the cell from which physical hierarchy is traversed.",
   "example": "Choose a leaf of a two-inverter chain. Expect one inverter in that run and two in the parent run.",
   "pitfall": "A valid leaf name can yield a clean result over the wrong scope.",
   "refs": [
    7,
    5,
    10
   ],
   "svrf": "LAYOUT PRIMARY",
   "pvl": "layout_primary",
   "pxl": "library · cell"
  },
  {
   "topic": "Source format",
   "family": "Run controls",
   "meaning": "Choose the reader for the schematic representation.",
   "example": "Read one CDL cell with an explicit substrate pin and verify all four MOS terminals appear.",
   "pitfall": "Different netlist dialects treat bulk pins and parameter delimiters differently.",
   "refs": [
    7,
    5
   ],
   "svrf": "SOURCE SYSTEM",
   "pvl": "schematic_format",
   "pxl": "Look up source format"
  },
  {
   "topic": "Schematic input",
   "family": "Run controls",
   "meaning": "Select the reference netlist and its dependencies.",
   "example": "Compare two reference files differing in just one gate net. Expect a connectivity change.",
   "pitfall": "A cached netlist can make a repaired design look broken.",
   "refs": [
    7,
    10
   ],
   "svrf": "SOURCE PATH",
   "pvl": "Look up schematic input",
   "pxl": "schematic · schematic_library_file"
  },
  {
   "topic": "Schematic top",
   "family": "Run controls",
   "meaning": "Select the reference subcircuit that corresponds to the physical top.",
   "example": "Use AMP_CORE and AMP_PAD on the same GDS. Verify the expected two extra pads only for the wrapper.",
   "pitfall": "The first subcircuit in a file can be a primitive.",
   "refs": [
    7,
    5,
    10
   ],
   "svrf": "SOURCE PRIMARY",
   "pvl": "schematic_primary",
   "pxl": "schematic · cell"
  },
  {
   "topic": "Layout name case",
   "family": "Run controls",
   "meaning": "Specify case sensitivity for names read from the physical design.",
   "example": "Put DATA and data on separate pins. In a case-sensitive read they should retain two spellings.",
   "pitfall": "Extraction and comparison can apply different name rules.",
   "refs": [
    0,
    5
   ],
   "svrf": "LAYOUT CASE",
   "pvl": "layout_case_sensitive",
   "pxl": "Look up layout name case"
  },
  {
   "topic": "Schematic name case",
   "family": "Run controls",
   "meaning": "Preserve or fold upper and lower case during source import.",
   "example": "Read a source with nets A and a. Check their count before comparing either side.",
   "pitfall": "Once names are folded during read, a stricter compare stage cannot recover them.",
   "refs": [
    0,
    5
   ],
   "svrf": "SOURCE CASE",
   "pvl": "schematic_case_sensitive",
   "pxl": "Look up schematic name case"
  },
  {
   "topic": "Grid precision",
   "family": "Run controls",
   "meaning": "Determine how physical coordinates map to integer database units.",
   "example": "At 1,000 units per µm, a 0.091 µm segment spans 91 units.",
   "pitfall": "A second rounding step can turn a one-unit failure into a boundary pass.",
   "refs": [
    0,
    1
   ],
   "svrf": "PRECISION · LAYOUT USE DATABASE PRECISION",
   "pvl": "Look up grid precision",
   "pxl": "Look up grid precision"
  },
  {
   "topic": "DRC marker database",
   "family": "Run controls",
   "meaning": "Set the output for geometric errors and review markers.",
   "example": "Place two isolated narrow wires in a clean cell. Inspect their locations in the new results database.",
   "pitfall": "Reused paths can leave old markers visible after a failed job.",
   "refs": [
    7,
    8,
    12
   ],
   "svrf": "DRC RESULTS DATABASE",
   "pvl": "Look up drc marker database",
   "pxl": "run_options"
  },
  {
   "topic": "DRC summary",
   "family": "Run controls",
   "meaning": "Select the report containing rule counts and run coverage.",
   "example": "Run a failing width control and a passing control. Confirm the width check executes on both.",
   "pitfall": "A zero count is meaningless when the requested rule was skipped.",
   "refs": [
    8
   ],
   "svrf": "DRC SUMMARY REPORT",
   "pvl": "Look up drc summary",
   "pxl": "Look up drc summary"
  },
  {
   "topic": "LVS comparison report",
   "family": "Run controls",
   "meaning": "Locate the circuit comparison and its final verdict.",
   "example": "Break a gate connection in a matched pair. Require a fresh mismatch in the reference comparison.",
   "pitfall": "The extraction log alone cannot certify agreement.",
   "refs": [
    0,
    7
   ],
   "svrf": "LVS REPORT",
   "pvl": "Look up lvs comparison report",
   "pxl": "Look up lvs comparison report"
  },
  {
   "topic": "Mismatch reporting limit",
   "family": "Run controls",
   "meaning": "Bound how many discrepancies appear in the written report.",
   "example": "Set a cap of 10 on 20 independent mismatches. Verify whether the summary retains the total.",
   "pitfall": "A reporting cap changes the visible evidence. It cannot fix errors.",
   "refs": [
    0,
    5
   ],
   "svrf": "LVS REPORT MAXIMUM",
   "pvl": "lvs_report_max",
   "pxl": "Look up mismatch reporting limit"
  },
  {
   "topic": "Layer and datatype mapping",
   "family": "Layers and geometry",
   "meaning": "Bind a GDS layer-purpose pair to an internal layer identifier.",
   "example": "Map 10/0 to ID 201 while keeping 10/7 separate. Only the drawing should appear on 201.",
   "pitfall": "The internal ID can differ from both the stream number and the editor layer ID.",
   "refs": [
    3,
    10
   ],
   "svrf": "LAYER MAP · DATATYPE",
   "pvl": "layer_map -datatype",
   "pxl": "assign"
  },
  {
   "topic": "Layer naming",
   "family": "Layers and geometry",
   "meaning": "Assign a readable name to the layer used by later operations.",
   "example": "Bind M1 to mapped ID 201. Verify the same polygon count before and after naming.",
   "pitfall": "Reusing an existing internal ID can silently combine purposes.",
   "refs": [
    3,
    2,
    10
   ],
   "svrf": "LAYER",
   "pvl": "layer_def",
   "pxl": "polygon_layer · assign"
  },
  {
   "topic": "Rule block",
   "family": "Layers and geometry",
   "meaning": "Collect a check and its descriptive name for reporting.",
   "example": "Give width and spacing distinct names. A width-only defect should identify the width block.",
   "pitfall": "A renamed check may appear as one deletion plus one new failure in old baselines.",
   "refs": [
    1,
    2
   ],
   "svrf": "Named check with braces",
   "pvl": "rule",
   "pxl": "Look up rule block"
  },
  {
   "topic": "Intersection",
   "family": "Layers and geometry",
   "meaning": "Keep geometry covered by both input layers.",
   "example": "Cross a 180 nm poly strip over 660 nm of active. Expect a 118,800 nm² gate region.",
   "pitfall": "Intersecting polygons clips them. Selecting a touching polygon can retain its entire area.",
   "refs": [
    1,
    10
   ],
   "svrf": "AND",
   "pvl": "Look up intersection",
   "pxl": "and"
  },
  {
   "topic": "Union",
   "family": "Layers and geometry",
   "meaning": "Combine regions and count overlapping coverage once.",
   "example": "Two 100 nm squares overlap across a 20 nm strip. Their union covers 18,000 nm².",
   "pitfall": "Adding areas without removing the overlap yields 20,000 nm².",
   "refs": [
    1,
    6
   ],
   "svrf": "OR",
   "pvl": "Look up union",
   "pxl": "or"
  },
  {
   "topic": "Difference",
   "family": "Layers and geometry",
   "meaning": "Subtract the second region from the first.",
   "example": "Remove a full-height 20 nm stripe from the middle of a 100 nm square. Expect two pieces totaling 8,000 nm².",
   "pitfall": "Reversing the operands gives an empty result in this test.",
   "refs": [
    1,
    10
   ],
   "svrf": "NOT",
   "pvl": "Look up difference",
   "pxl": "not"
  },
  {
   "topic": "Shape interaction",
   "family": "Layers and geometry",
   "meaning": "Select whole shapes that meet a qualifying second region.",
   "example": "Cover a corner of one of two isolated gates with a Vt marker. Only the covered gate should qualify.",
   "pitfall": "A positive overlap test does not settle how point contact is treated. Include a point control.",
   "refs": [
    0,
    10
   ],
   "svrf": "INTERACT",
   "pvl": "Look up shape interaction",
   "pxl": "interacting"
  },
  {
   "topic": "Exclude interacting shapes",
   "family": "Layers and geometry",
   "meaning": "Retain whole candidates that avoid a disqualifying layer.",
   "example": "Of three repair patches, let one overlap a keepout. Two candidates should remain.",
   "pitfall": "Subtracting the blocked area could leave a partial patch with insufficient enclosure.",
   "refs": [
    0,
    6
   ],
   "svrf": "NOT INTERACT",
   "pvl": "Look up exclude interacting shapes",
   "pxl": "not_interacting"
  },
  {
   "topic": "Layout extent",
   "family": "Layers and geometry",
   "meaning": "Construct an enclosing region for subsequent complement operations.",
   "example": "Place two 1 µm squares five µm apart along X. Check whether the enclosing region spans the empty gap.",
   "pitfall": "An unrelated remote shape can enlarge a synthesized substrate region.",
   "refs": [
    0,
    10
   ],
   "svrf": "EXTENT",
   "pvl": "Look up layout extent",
   "pxl": "chip_extent"
  },
  {
   "topic": "Minimum width",
   "family": "Dimensional checks",
   "meaning": "Measure opposing inward-facing edges of material.",
   "example": "For a 100 nm minimum, try 99, 100 and 101 nm. A strict below-limit check flags only 99.",
   "pitfall": "A narrow neck can escape a bounding-box test.",
   "refs": [
    1,
    2,
    10
   ],
   "svrf": "INTERNAL",
   "pvl": "inte",
   "pxl": "internal1"
  },
  {
   "topic": "Same-layer spacing",
   "family": "Dimensional checks",
   "meaning": "Measure outward-facing edges on one layer.",
   "example": "With an 80 nm minimum, try distinct islands at 79 and 80 nm. Only the first should fail.",
   "pitfall": "Test same-polygon notches separately from distinct islands.",
   "refs": [
    1,
    2,
    10
   ],
   "svrf": "EXTERNAL",
   "pvl": "exte",
   "pxl": "external1"
  },
  {
   "topic": "Two-layer spacing",
   "family": "Dimensional checks",
   "meaning": "Check proximity between distinct material or derived layers.",
   "example": "Keep a contact and field poly 49 nm apart under a 50 nm limit. Expect a marker. Move to 50 nm and repeat.",
   "pitfall": "Check intersection and touch settings before assuming an overlap also generates a spacing error.",
   "refs": [
    1,
    2,
    6
   ],
   "svrf": "EXTERNAL",
   "pvl": "exte",
   "pxl": "external2"
  },
  {
   "topic": "Enclosure margin",
   "family": "Dimensional checks",
   "meaning": "Measure the distance from an inner feature to the boundary of its covering material.",
   "example": "Place a cut with margins 39, 60, 60 and 60 nm. A 40 nm minimum fails on the first side.",
   "pitfall": "Also check a fully uncovered cut. An edge operation may need a separate coverage test.",
   "refs": [
    1,
    2,
    6
   ],
   "svrf": "ENCLOSURE",
   "pvl": "enc",
   "pxl": "enclose_error"
  },
  {
   "topic": "Opposite-side enclosure",
   "family": "Dimensional checks",
   "meaning": "Allow a preferred pair of opposite faces to provide the required landing margin.",
   "example": "Require 40 nm on two opposite sides and zero elsewhere. Left and right at 40 qualify. Left and top alone do not.",
   "pitfall": "Counting qualifying sides loses orientation.",
   "refs": [
    1
   ],
   "svrf": "RECTANGLE ENCLOSURE · OPPOSITE",
   "pvl": "Look up opposite-side enclosure",
   "pxl": "Look up opposite-side enclosure"
  },
  {
   "topic": "Cut coverage",
   "family": "Dimensional checks",
   "meaning": "Find the portion of a cut outside a required landing layer.",
   "example": "A 200 nm square cut protruding by 10 nm along one full side leaves 2,000 nm² uncovered.",
   "pitfall": "Complete coverage can still violate a positive enclosure requirement.",
   "refs": [
    1,
    10
   ],
   "svrf": "NOT",
   "pvl": "Look up cut coverage",
   "pxl": "not"
  },
  {
   "topic": "Forbidden overlap",
   "family": "Dimensional checks",
   "meaning": "Report intersections between mutually exclusive markers.",
   "example": "Overlap two implant types by 5 × 100 nm. Expect a 500 nm² conflict.",
   "pitfall": "A zero-area boundary touch is a distinct case.",
   "refs": [
    1,
    10
   ],
   "svrf": "AND",
   "pvl": "Look up forbidden overlap",
   "pxl": "and"
  },
  {
   "topic": "Gate extension",
   "family": "Dimensional checks",
   "meaning": "Check the portion of a gate that projects past the active edge.",
   "example": "Require 70 nm beyond active. Extend by 69 nm at one end and 80 nm at the other. The shorter end should fail.",
   "pitfall": "Swap gate and active and the rule starts measuring the wrong overhang.",
   "refs": [
    1
   ],
   "svrf": "ENCLOSURE",
   "pvl": "Look up gate extension",
   "pxl": "Look up gate extension"
  },
  {
   "topic": "Enclosure edge selection",
   "family": "Edges and patterns",
   "meaning": "Select the responsible edge on a chosen side of an enclosure pair.",
   "example": "Draw one undersized M1 landing. Select the covering layer and check that the returned segment lies on M1.",
   "pitfall": "Reversing layer roles can highlight the cut edge when you intend to grow metal.",
   "refs": [
    6
   ],
   "svrf": "Look up enclosure edge selection",
   "pvl": "Look up enclosure edge selection",
   "pxl": "enclose_edge · output_layer"
  },
  {
   "topic": "Radial distance",
   "family": "Edges and patterns",
   "meaning": "Explore how a distance check handles non-overlapping edge projections.",
   "example": "Offset two corners by 30 and 40 nm. Their radial separation is 50 nm. A 51 nm radial limit can catch a gap a projection-only test misses.",
   "pitfall": "Other angle filters can still reject the candidate. Check the returned pair.",
   "refs": [
    6
   ],
   "svrf": "Look up radial distance",
   "pvl": "Look up radial distance",
   "pxl": "extension = RADIAL"
  },
  {
   "topic": "Endpoint projection",
   "family": "Edges and patterns",
   "meaning": "Select the extension policy used when measurement continues past an endpoint.",
   "example": "Shift a 100 nm edge along its direction until parallel projections stop overlapping. Record whether the final marker terminates at both tips.",
   "pitfall": "A long edge alongside a short one can conceal which pair produced the marker.",
   "refs": [
    6
   ],
   "svrf": "Look up endpoint projection",
   "pvl": "Look up endpoint projection",
   "pxl": "extension_look_past = POINT_TO_POINT"
  },
  {
   "topic": "Intersection class",
   "family": "Edges and patterns",
   "meaning": "Choose which crossing angles participate in an edge calculation.",
   "example": "Use 45°, 90° and 135° test intersections. Distinguish the acute case from the right-angle control.",
   "pitfall": "A polygon interior angle can differ from the angle measured between oriented edges.",
   "refs": [
    6
   ],
   "svrf": "Look up intersection class",
   "pvl": "Look up intersection class",
   "pxl": "intersecting · ACUTE"
  },
  {
   "topic": "Occlusion policy",
   "family": "Edges and patterns",
   "meaning": "Inspect whether an intervening edge prevents a farther pair from participating.",
   "example": "Insert a 20 nm strip between two candidates separated by 80 nm. Compare edge IDs with and without the strip.",
   "pitfall": "The correct visibility choice depends on the operation, intervening material and containment relationship.",
   "refs": [
    6
   ],
   "svrf": "Look up occlusion policy",
   "pvl": "Look up occlusion policy",
   "pxl": "look_thru · NOT_CONTAINED"
  },
  {
   "topic": "Point contact",
   "family": "Edges and patterns",
   "meaning": "Distinguish contact at one vertex from contact along a segment.",
   "example": "Compare two 100 nm squares meeting at one point with another pair sharing a 100 nm edge. Only the first has zero-dimensional contact.",
   "pitfall": "A zero distance by itself cannot distinguish these cases.",
   "refs": [
    6
   ],
   "svrf": "Look up point contact",
   "pvl": "Look up point contact",
   "pxl": "relational · POINT_TOUCH"
  },
  {
   "topic": "Interacting edges",
   "family": "Edges and patterns",
   "meaning": "Restrict a result to boundary segments touching a derived marker.",
   "example": "Put a 20 nm marker on the middle of a 100 nm edge. Inspect the selected interval and endpoints.",
   "pitfall": "Check whether the operation emits full edges or just qualifying fragments.",
   "refs": [
    6
   ],
   "svrf": "Look up interacting edges",
   "pvl": "Look up interacting edges",
   "pxl": "touching_edge"
  },
  {
   "topic": "Edge extension",
   "family": "Edges and patterns",
   "meaning": "Lengthen a selected segment along its tangent.",
   "example": "Extend both ends of a straight 90 nm segment by 5 nm each. The intended length becomes 100 nm.",
   "pitfall": "Growing a wire perpendicular to the segment changes width instead.",
   "refs": [
    10
   ],
   "svrf": "Look up edge extension",
   "pvl": "Look up edge extension",
   "pxl": "extend_edge"
  },
  {
   "topic": "Edge length",
   "family": "Edges and patterns",
   "meaning": "Filter straight segments using their measured lengths.",
   "example": "Create a jog with 19 and 21 nm segments. A below-20 nm condition selects the 19 nm segment.",
   "pitfall": "Merging collinear segments before filtering changes the available lengths.",
   "refs": [
    10
   ],
   "svrf": "Look up edge length",
   "pvl": "Look up edge length",
   "pxl": "length_edge"
  },
  {
   "topic": "Edge orientation",
   "family": "Edges and patterns",
   "meaning": "Select edges at a chosen angle.",
   "example": "Draw a rectangle plus a 45° chamfer. Require a single diagonal segment after normalizing orientation.",
   "pitfall": "The reversed direction may be represented as 225°.",
   "refs": [
    10
   ],
   "svrf": "Look up edge orientation",
   "pvl": "Look up edge orientation",
   "pxl": "angle_edge"
  },
  {
   "topic": "Cut center spacing",
   "family": "Edges and patterns",
   "meaning": "Measure center separation rather than the nearest boundary gap.",
   "example": "Two 100 nm square vias at 180 nm pitch have an 80 nm edge gap and 180 nm center spacing.",
   "pitfall": "A constant gap-to-pitch correction fails for unequal cut sizes.",
   "refs": [
    10
   ],
   "svrf": "Look up cut center spacing",
   "pvl": "Look up cut center spacing",
   "pxl": "center_to_center1"
  },
  {
   "topic": "Minimum island area",
   "family": "Edges and patterns",
   "meaning": "Check individual connected regions against an area limit.",
   "example": "A 100 × 190 nm island has area 19,000 nm². It fails a 20,000 nm² minimum even when width passes.",
   "pitfall": "A linearly scaled threshold is wrong for an area in squared database units.",
   "refs": [
    10
   ],
   "svrf": "Look up minimum island area",
   "pvl": "Look up minimum island area",
   "pxl": "area"
  },
  {
   "topic": "Rectangle filtering",
   "family": "Edges and patterns",
   "meaning": "Keep rectangular features of the desired dimensions.",
   "example": "Compare a 160 × 160 nm contact with a clipped-corner copy. Only the original has four right angles.",
   "pitfall": "Equal bounding boxes do not guarantee equal shape.",
   "refs": [
    10
   ],
   "svrf": "Look up rectangle filtering",
   "pvl": "Look up rectangle filtering",
   "pxl": "rectangles"
  },
  {
   "topic": "Grid violations",
   "family": "Edges and patterns",
   "meaning": "Detect vertices away from an allowed manufacturing grid.",
   "example": "At 5 nm pitch and zero origin, test X coordinates 195, 196 and 200 nm. Only 196 is off-grid.",
   "pitfall": "A translated cell can violate grid alignment even with locally legal coordinates.",
   "refs": [
    10
   ],
   "svrf": "Look up grid violations",
   "pvl": "Look up grid violations",
   "pxl": "off_grid · off_grid_xy"
  },
  {
   "topic": "Local density",
   "family": "Edges and patterns",
   "meaning": "Measure material coverage inside a sampling window.",
   "example": "Place 36 µm² of merged metal in a 10 × 10 µm window. Density is 36 percent.",
   "pitfall": "An edge window with a smaller usable area needs the correct denominator.",
   "refs": [
    10
   ],
   "svrf": "Look up local density",
   "pvl": "Look up local density",
   "pxl": "density"
  },
  {
   "topic": "Density gradient",
   "family": "Edges and patterns",
   "meaning": "Compare coverage in neighboring windows to detect abrupt changes.",
   "example": "Adjacent windows at 32 and 58 percent differ by 26 percentage points. An absolute 20-point cap would fail.",
   "pitfall": "Distinguish percentage points from a relative percentage change.",
   "refs": [
    10
   ],
   "svrf": "Look up density gradient",
   "pvl": "Look up density gradient",
   "pxl": "gradient_density"
  },
  {
   "topic": "Layout difference",
   "family": "Edges and patterns",
   "meaning": "Identify coverage present on exactly one of two revisions.",
   "example": "Move a 100 nm square by 10 nm along X. Two strips remain, together covering 2,000 nm².",
   "pitfall": "A geometric XOR cannot detect a label-only change.",
   "refs": [
    10
   ],
   "svrf": "Look up layout difference",
   "pvl": "Look up layout difference",
   "pxl": "xor"
  },
  {
   "topic": "Contour bias",
   "family": "Edges and patterns",
   "meaning": "Expand or contract shapes to produce a process-derived region.",
   "example": "Apply a positive 10 nm bias to each face of a 100 nm square with square corners. Expect a 120 nm span.",
   "pitfall": "Narrow gaps may close before the next step.",
   "refs": [
    10
   ],
   "svrf": "Look up contour bias",
   "pvl": "Look up contour bias",
   "pxl": "size"
  },
  {
   "topic": "Hole extraction",
   "family": "Edges and patterns",
   "meaning": "Recover enclosed empty areas for slot or void checks.",
   "example": "Remove a 20 nm square from the center of a 100 nm square. The enclosed hole has area 400 nm².",
   "pitfall": "Opening a slit from the void to the outer boundary changes the topology.",
   "refs": [
    10
   ],
   "svrf": "Look up hole extraction",
   "pvl": "Look up hole extraction",
   "pxl": "donut_holes"
  },
  {
   "topic": "Interaction count",
   "family": "Edges and patterns",
   "meaning": "Select candidates meeting a required number of distinct shapes.",
   "example": "Overlay two isolated vias on one pad and one via on a second. A two-interaction test selects the first pad.",
   "pitfall": "If the two via shapes merge, the operation can see one object.",
   "refs": [
    10
   ],
   "svrf": "Look up interaction count",
   "pvl": "Look up interaction count",
   "pxl": "interacting · count"
  },
  {
   "topic": "Derived-layer inspection",
   "family": "Edges and patterns",
   "meaning": "Trace a failing region to the first transformation that lost it.",
   "example": "Count 12 active regions, 10 gate intersections and 9 recognized gates. Inspect the one lost between intersection and classification.",
   "pitfall": "A final error database may omit the intermediate layer that explains the loss.",
   "refs": [
    15
   ],
   "svrf": "Look up derived-layer inspection",
   "pvl": "Look up derived-layer inspection",
   "pxl": "ICV Layer Debugger"
  },
  {
   "topic": "Selected-check execution",
   "family": "Edges and patterns",
   "meaning": "Run a focused rule subset while developing a reproducer.",
   "example": "From a 40-rule suite select just M1 width and verify its result count. Run all 40 before closing the fix.",
   "pitfall": "A subset run cannot establish full-deck coverage.",
   "refs": [
    1,
    13
   ],
   "svrf": "GROUP",
   "pvl": "Look up selected-check execution",
   "pxl": "Run-only job options"
  },
  {
   "topic": "Via-mediated connection",
   "family": "Connectivity and ports",
   "meaning": "Join two conductor layers only through a qualifying cut.",
   "example": "Overlap M1 and M2 and add one valid via. Check for one net. Remove the via and expect two nets.",
   "pitfall": "Projected overlap across routing levels does not establish electrical contact.",
   "refs": [
    0,
    2,
    10
   ],
   "svrf": "CONNECT · BY",
   "pvl": "connect",
   "pxl": "connect"
  },
  {
   "topic": "Soft connection",
   "family": "Connectivity and ports",
   "meaning": "Propagate a connection into a less conductive region under directional rules.",
   "example": "Drive one well from two different rail taps. Review the conflicting assignments before topology comparison.",
   "pitfall": "Treating the well as an ordinary ideal metal can conceal the distinction between a soft conflict and a routed short.",
   "refs": [
    2,
    10
   ],
   "svrf": "Look up soft connection",
   "pvl": "sconnect",
   "pxl": "sconnect"
  },
  {
   "topic": "Soft-connection audit",
   "family": "Connectivity and ports",
   "meaning": "Check conflicts left by directional substrate or well connections.",
   "example": "Give a common well taps named VDD1 and VDD2, then repeat with VDD1 on both. The first is the conflict control.",
   "pitfall": "A switch governing whether a job aborts is distinct from a rule that creates a conflict marker.",
   "refs": [
    5,
    10
   ],
   "svrf": "Look up soft-connection audit",
   "pvl": "lvs_abort -softchk",
   "pxl": "soft_check"
  },
  {
   "topic": "Text purpose mapping",
   "family": "Connectivity and ports",
   "meaning": "Read stream labels on their own text purpose.",
   "example": "Use 31/0 drawing geometry and text on 31/5. The text map should deliver one label and no extra polygons.",
   "pitfall": "The drawing datatype is a different field from a text type.",
   "refs": [
    11,
    10
   ],
   "svrf": "Look up text purpose mapping",
   "pvl": "layer_map -texttype",
   "pxl": "assign_text"
  },
  {
   "topic": "Net label attachment",
   "family": "Connectivity and ports",
   "meaning": "Transfer a label to the conductor at the intended anchor.",
   "example": "Move the origin of OUT from the center of a pad to 1 nm beyond its edge. Check for an unattached label.",
   "pitfall": "The rendered glyph can overlap a wire even though the anchor misses it.",
   "refs": [
    0,
    11,
    10
   ],
   "svrf": "TEXT LAYER",
   "pvl": "attach · text_layer",
   "pxl": "text_net"
  },
  {
   "topic": "Text-based ports",
   "family": "Connectivity and ports",
   "meaning": "Expose eligible labels as circuit interface pins.",
   "example": "Put two eligible pin labels on one top cell and an annotation on a separate purpose. Expect two interface pins.",
   "pitfall": "Promoting annotation text can create spurious ports.",
   "refs": [
    0,
    11
   ],
   "svrf": "PORT LAYER TEXT",
   "pvl": "port -text_layer",
   "pxl": "Look up text-based ports"
  },
  {
   "topic": "Label hierarchy depth",
   "family": "Connectivity and ports",
   "meaning": "Choose which hierarchy levels may contribute labels.",
   "example": "Place NET_A only inside a child and NET_B only on the parent. With top-only text processing, check that NET_A is absent.",
   "pitfall": "Child labels can collide when a leaf is repeated across many instances.",
   "refs": [
    4
   ],
   "svrf": "Look up label hierarchy depth",
   "pvl": "text_depth",
   "pxl": "Look up label hierarchy depth"
  },
  {
   "topic": "Label precedence",
   "family": "Connectivity and ports",
   "meaning": "Decide which attached name is preferred when several labels compete.",
   "example": "Give one connected stack an M1 label IN and an M2 label BIAS. Swap the priority and inspect the chosen name and conflict report.",
   "pitfall": "Renaming a connected component cannot remove a real short.",
   "refs": [
    4
   ],
   "svrf": "Look up label precedence",
   "pvl": "label_precedence",
   "pxl": "Look up label precedence"
  },
  {
   "topic": "Virtual connectivity",
   "family": "Connectivity and ports",
   "meaning": "Explore a deliberate logical join of disconnected fragments carrying eligible names.",
   "example": "Draw two isolated VDD islands. Compare their raw physical component count with their count after the approved virtual join.",
   "pitfall": "A logical join can hide a missing strap. Confirm physical integrity separately.",
   "refs": [
    4,
    9
   ],
   "svrf": "Look up virtual connectivity",
   "pvl": "virtual_connect -name",
   "pxl": "Look up virtual connectivity"
  },
  {
   "topic": "Power net classification",
   "family": "Connectivity and ports",
   "meaning": "Identify supply names for circuit interpretation.",
   "example": "Classify AVDD and DVDD as supplies. Verify that two physically isolated domains still have separate identities.",
   "pitfall": "Two nets can use the same voltage and still require isolation.",
   "refs": [
    0,
    5,
    9
   ],
   "svrf": "LVS POWER NAME",
   "pvl": "lvs_power_name",
   "pxl": "Look up power net classification"
  },
  {
   "topic": "Ground net classification",
   "family": "Connectivity and ports",
   "meaning": "Identify reference rails and their permitted names.",
   "example": "Keep separate AGND and DGND pins. Add a direct bridge and check that the resulting domain conflict is reported.",
   "pitfall": "A blanket ground alias can conceal an unintended connection.",
   "refs": [
    0,
    5,
    9
   ],
   "svrf": "LVS GROUND NAME",
   "pvl": "lvs_ground_name",
   "pxl": "Look up ground net classification"
  },
  {
   "topic": "Port participation",
   "family": "Connectivity and ports",
   "meaning": "Control whether external terminals are part of the comparison.",
   "example": "Delete one pin from a matched three-pin interface. With port checking enabled, look for a discrepancy.",
   "pitfall": "Matching device graphs do not prove that the exported interfaces agree.",
   "refs": [
    0,
    5
   ],
   "svrf": "LVS IGNORE PORTS",
   "pvl": "lvs_ignore_ports",
   "pxl": "Look up port participation"
  },
  {
   "topic": "Port spelling",
   "family": "Connectivity and ports",
   "meaning": "Check agreement of external pin names in addition to topology.",
   "example": "Rename OUT to Y without changing any wire. A strict name check should report the changed interface.",
   "pitfall": "Automatic name normalization can make the test inconclusive.",
   "refs": [
    17,
    5
   ],
   "svrf": "LVS CHECK PORT NAMES",
   "pvl": "lvs_compare_port_names",
   "pxl": "Look up port spelling"
  },
  {
   "topic": "Name case at comparison",
   "family": "Connectivity and ports",
   "meaning": "Apply a case policy to already imported objects.",
   "example": "Compare Vref against VREF with original spelling preserved. A strict name comparison should distinguish them.",
   "pitfall": "A broad case fold could also combine distinct model names.",
   "refs": [
    17,
    9
   ],
   "svrf": "LVS COMPARE CASE",
   "pvl": "lvs_compare_case",
   "pxl": "Look up name case at comparison"
  },
  {
   "topic": "Global supply ports",
   "family": "Connectivity and ports",
   "meaning": "Determine whether globally referenced signals also participate as interface pins.",
   "example": "Run a child with one explicit input and an implicit global supply. Inspect whether the extracted interface includes the second pin.",
   "pitfall": "A global name inside a subcircuit can alter its apparent pin count.",
   "refs": [
    17,
    5
   ],
   "svrf": "LVS GLOBALS ARE PORTS",
   "pvl": "lvs_global_sigs_are_ports",
   "pxl": "Look up global supply ports"
  },
  {
   "topic": "Gate recognition mask",
   "family": "Extraction and properties",
   "meaning": "Intersect gate material with the correct active class before defining MOS devices.",
   "example": "Run a poly line across two isolated active strips. Expect two candidate gates before recognition filters.",
   "pitfall": "Field poly between the strips is not a third gate.",
   "refs": [
    0,
    10
   ],
   "svrf": "AND",
   "pvl": "Look up gate layer derivation",
   "pxl": "and"
  },
  {
   "topic": "Threshold classification",
   "family": "Extraction and properties",
   "meaning": "Separate gate candidates by device option markers.",
   "example": "Place a high-threshold marker on one of two gates. Expect one high-threshold and one base candidate if these are the only classes.",
   "pitfall": "Overlapping option markers can make classification ambiguous. Test exclusivity.",
   "refs": [
    0,
    6,
    10
   ],
   "svrf": "INTERACT · NOT INTERACT",
   "pvl": "Look up threshold classification",
   "pxl": "interacting · not_interacting"
  },
  {
   "topic": "Source and drain regions",
   "family": "Extraction and properties",
   "meaning": "Disconnect the channel region geometrically from the remaining diffusion.",
   "example": "Cut a single stripe with two crossing gates. Three diffusion segments should remain.",
   "pitfall": "Connecting the original continuous active strip can bypass the channels.",
   "refs": [
    0,
    10
   ],
   "svrf": "NOT",
   "pvl": "Look up source and drain regions",
   "pxl": "not"
  },
  {
   "topic": "Physical device definition",
   "family": "Extraction and properties",
   "meaning": "Bind the recognized body, terminal layers and model to a device class.",
   "example": "Extract a single four-terminal NMOS and compare the channel count and bulk connection to the reference.",
   "pitfall": "A valid gate polygon does not guarantee correct source, drain and bulk association.",
   "refs": [
    0,
    10
   ],
   "svrf": "DEVICE",
   "pvl": "Look up physical device definition",
   "pxl": "extract_devices"
  },
  {
   "topic": "Device subtype",
   "family": "Extraction and properties",
   "meaning": "Keep model variants distinct when the design requires it.",
   "example": "Swap a low-threshold MOS for a high-threshold MOS of identical size. Expect a model difference under strict matching.",
   "pitfall": "Setting a property and enforcing its comparison are separate operations.",
   "refs": [
    0,
    5
   ],
   "svrf": "LVS COMPONENT SUBTYPE PROPERTY",
   "pvl": "lvs_strict_subtypes",
   "pxl": "Look up device subtype"
  },
  {
   "topic": "Junction attributes",
   "family": "Extraction and properties",
   "meaning": "Measure source and drain area and perimeter for a recognized device.",
   "example": "For an isolated rectangular 0.2 × 0.6 µm region, verify area 0.12 µm² and full perimeter 1.6 µm before exclusions.",
   "pitfall": "Shared diffusion and gate-facing edge policies change effective device properties.",
   "refs": [
    0
   ],
   "svrf": "PROPERTY · area · perimeter",
   "pvl": "Look up junction attributes",
   "pxl": "Look up junction attributes"
  },
  {
   "topic": "Absolute property tolerance",
   "family": "Extraction and properties",
   "meaning": "Compare corresponding properties using a fixed physical margin.",
   "example": "For a 4 nm allowed difference in length, compare 100 nm against 103 and 105 nm. Only 105 exceeds the limit.",
   "pitfall": "Normalize units first. A plain number can be interpreted in meters or in the configured property unit.",
   "refs": [
    0
   ],
   "svrf": "TRACE PROPERTY · ABSOLUTE",
   "pvl": "Look up absolute property tolerance",
   "pxl": "Look up absolute property tolerance"
  },
  {
   "topic": "Property macro reuse",
   "family": "Extraction and properties",
   "meaning": "Apply the same extraction or comparison logic to multiple model variants.",
   "example": "Apply one gate-length calculation to three MOS models. Introduce a length fault in each variant and verify all three are caught.",
   "pitfall": "One missing macro invocation can leave an entire subtype unchecked.",
   "refs": [
    0,
    2
   ],
   "svrf": "DMACRO · CMACRO",
   "pvl": "Look up PVL macros",
   "pxl": "Look up property macro reuse"
  },
  {
   "topic": "Multiplier interpretation",
   "family": "Extraction and properties",
   "meaning": "Choose how a repeated primitive is represented during netlist import.",
   "example": "Compare a 1 µm MOS with multiplier 4 against four parallel 1 µm instances. Confirm the total effective width is 4 µm under the chosen convention.",
   "pitfall": "A separate finger count may already be reflected in the stated width.",
   "refs": [
    17,
    5
   ],
   "svrf": "LVS SPICE REPLICATE DEVICES",
   "pvl": "lvs_spice -replicate_devices",
   "pxl": "Look up multiplier interpretation"
  },
  {
   "topic": "Width and length order",
   "family": "Extraction and properties",
   "meaning": "Detect a source dialect that supplies the two geometry fields in reversed order.",
   "example": "Use W = 2 µm and L = 0.18 µm. Confirm these unequal numbers reach the intended comparison fields.",
   "pitfall": "A square device provides no evidence of a reversal.",
   "refs": [
    17,
    5
   ],
   "svrf": "LVS REVERSE WL",
   "pvl": "lvs_reverse_wl",
   "pxl": "Look up width and length order"
  },
  {
   "topic": "Floating terminal handling",
   "family": "Extraction and properties",
   "meaning": "Study how the source reader represents a missing or open terminal.",
   "example": "Leave two unrelated pins open and inspect whether their internal node identities remain distinct.",
   "pitfall": "Successful parsing cannot certify that an open terminal is intentional.",
   "refs": [
    17,
    5
   ],
   "svrf": "LVS SPICE ALLOW FLOATING PINS",
   "pvl": "lvs_spice -allow_floating_pins",
   "pxl": "Look up floating terminal handling"
  },
  {
   "topic": "Source parameter scope",
   "family": "Extraction and properties",
   "meaning": "Control treatment of repeated parameter declarations in a reference netlist.",
   "example": "Set the same local width twice, to 1 and 2 µm. Record either a diagnostic or the resolved value with its source line.",
   "pitfall": "An inherited parameter can mask an unexpected override.",
   "refs": [
    17,
    5
   ],
   "svrf": "LVS SPICE REDEFINE PARAM",
   "pvl": "lvs_spice -redefine_param",
   "pxl": "Look up source parameter scope"
  },
  {
   "topic": "Subcircuit parameter scale",
   "family": "Extraction and properties",
   "meaning": "Verify scaling applied to instance-level geometric parameters.",
   "example": "Pass 0.6 as a width under a 1 µm convention. Confirm the expanded primitive receives 600 nm exactly once.",
   "pitfall": "An explicit micro suffix plus global scaling may apply conversion twice.",
   "refs": [
    17,
    5
   ],
   "svrf": "LVS SPICE SCALE X PARAMETERS",
   "pvl": "lvs_spice -scale_x_parameters",
   "pxl": "Look up subcircuit parameter scale"
  },
  {
   "topic": "Extracted circuit export",
   "family": "Extraction and properties",
   "meaning": "Capture a device-level netlist for independent pin and property review.",
   "example": "Export a two-device inverter and verify both bodies, the shared output and the two gates on the input.",
   "pitfall": "Preserve the unreduced circuit alongside any simplified export.",
   "refs": [
    5,
    10
   ],
   "svrf": "Look up extracted circuit export",
   "pvl": "lvs_netlist",
   "pxl": "write_spice"
  },
  {
   "topic": "Parallel MOS reduction",
   "family": "LVS normalization",
   "meaning": "Combine eligible parallel transistors using deck-defined effective properties.",
   "example": "Use two equal-length parallel devices of widths 1 and 2 µm with identical models and body nets. Expect 3 µm under additive width reduction.",
   "pitfall": "Change one bulk connection as a negative control. A simple drain-gate-source key misses this difference.",
   "refs": [
    0,
    5
   ],
   "svrf": "LVS REDUCE PARALLEL MOS",
   "pvl": "lvs_reduce -parallel_mos",
   "pxl": "Look up parallel mos reduction"
  },
  {
   "topic": "Series MOS reduction",
   "family": "LVS normalization",
   "meaning": "Check whether stacked devices satisfy the qualified series-reduction policy.",
   "example": "Build two series transistors with a shared gate and an isolated middle node. Add a third branch at the middle node and verify the branch survives.",
   "pitfall": "A reduced LVS representation gives no guarantee of analog or timing equivalence.",
   "refs": [
    0,
    5
   ],
   "svrf": "LVS REDUCE SERIES MOS",
   "pvl": "lvs_reduce -series_mos",
   "pxl": "Look up series mos reduction"
  },
  {
   "topic": "Split-gate recognition",
   "family": "LVS normalization",
   "meaning": "Compare a segmented gate arrangement with its intended single device.",
   "example": "Compare four equal 0.5 µm slices to a 2 µm device under a total-width convention. Repeat with one slice connected to an unrelated gate.",
   "pitfall": "A correct total width can hide an incorrect control net if connectivity is omitted.",
   "refs": [
    17,
    5
   ],
   "svrf": "LVS REDUCE SPLIT GATES",
   "pvl": "lvs_reduce_split_gates",
   "pxl": "Look up split-gate recognition"
  },
  {
   "topic": "Parallel resistor reduction",
   "family": "LVS normalization",
   "meaning": "Compute equivalent resistance only across common endpoints and compatible models.",
   "example": "Place 100 Ω and 300 Ω in parallel. A simple ideal reduction gives 75 Ω.",
   "pitfall": "A user-defined resistor may need custom rules for geometry, terminals and multiplicity.",
   "refs": [
    14,
    5
   ],
   "svrf": "LVS REDUCE PARALLEL RESISTORS",
   "pvl": "lvs_reduce -parallel_resistors",
   "pxl": "Look up parallel resistor reduction"
  },
  {
   "topic": "Series resistor reduction",
   "family": "LVS normalization",
   "meaning": "Combine eligible resistor chains while preserving externally visible junctions.",
   "example": "Two ideal resistors of 120 and 180 Ω in series make 300 Ω. Export the midpoint as SENSE and require it to remain observable.",
   "pitfall": "A divider tap is part of the circuit even when no other device is attached.",
   "refs": [
    17,
    5
   ],
   "svrf": "LVS REDUCE SERIES RESISTORS",
   "pvl": "lvs_reduce -series_resistors",
   "pxl": "Look up series resistor reduction"
  },
  {
   "topic": "Parallel capacitor reduction",
   "family": "LVS normalization",
   "meaning": "Accumulate capacitance between identical terminal pairs.",
   "example": "Place 2 and 5 fF across the same two nets. Their ideal total is 7 fF.",
   "pitfall": "Different bottom-plate connections or models may forbid a merge.",
   "refs": [
    17,
    5
   ],
   "svrf": "LVS REDUCE PARALLEL CAPACITORS",
   "pvl": "lvs_reduce -parallel_caps",
   "pxl": "Look up parallel capacitor reduction"
  },
  {
   "topic": "Series capacitor reduction",
   "family": "LVS normalization",
   "meaning": "Inspect reduction across an internal node shared only by compatible capacitors.",
   "example": "Combine ideal 3 and 6 fF capacitors in series. The equivalent is 2 fF. Attach a bias resistor to the midpoint to prevent a simple merge.",
   "pitfall": "A hidden substrate terminal makes a two-terminal model inadequate.",
   "refs": [
    17,
    5
   ],
   "svrf": "LVS REDUCE SERIES CAPACITORS",
   "pvl": "lvs_reduce -series_caps",
   "pxl": "Look up series capacitor reduction"
  },
  {
   "topic": "Parallel diode reduction",
   "family": "LVS normalization",
   "meaning": "Preserve polarity while aggregating eligible diode instances.",
   "example": "Connect two unit diodes in parallel, then reverse one. The second network must retain both orientations.",
   "pitfall": "Summing areas before considering polarity can hide a reversed clamp.",
   "refs": [
    17,
    5
   ],
   "svrf": "LVS REDUCE PARALLEL DIODES",
   "pvl": "lvs_reduce -parallel_diodes",
   "pxl": "Look up parallel diode reduction"
  },
  {
   "topic": "Parallel bipolar reduction",
   "family": "LVS normalization",
   "meaning": "Combine compatible devices only when all required transistor terminals correspond.",
   "example": "Compare two identical unit emitters to a two-unit model under an area-based policy. Move one base to a second net as the negative control.",
   "pitfall": "Shared collector geometry alone does not imply a parallel pair.",
   "refs": [
    17,
    5
   ],
   "svrf": "LVS REDUCE PARALLEL BIPOLAR",
   "pvl": "lvs_reduce -parallel_bipolar",
   "pxl": "Look up parallel bipolar reduction"
  },
  {
   "topic": "Reduction order",
   "family": "LVS normalization",
   "meaning": "Choose the precedence between eligible series and parallel transformations.",
   "example": "Use two parallel 100 Ω resistors in series with a 50 Ω resistor. The equivalent is 100 Ω. Compare intermediate counts under each order.",
   "pitfall": "An order difference may change diagnostics even when the final equivalent value agrees.",
   "refs": [
    17,
    5
   ],
   "svrf": "LVS REDUCTION PRIORITY",
   "pvl": "lvs_reduction_priority",
   "pxl": "Look up reduction order"
  },
  {
   "topic": "Device pin permutation",
   "family": "LVS normalization",
   "meaning": "Permit only model-authorized exchanges of terminal roles.",
   "example": "Swap source and drain on a symmetric MOS, then on an explicitly asymmetric high-voltage device. Under a selective policy only the first may match.",
   "pitfall": "A blanket swap rule can conceal a source-specific body or drain structure.",
   "refs": [
    17,
    5
   ],
   "svrf": "LVS BUILTIN DEVICE PIN SWAP",
   "pvl": "lvs_builtin_device_pin_swap",
   "pxl": "Look up device pin permutation"
  },
  {
   "topic": "Capacitor orientation",
   "family": "LVS normalization",
   "meaning": "Control whether capacitor terminals may exchange roles.",
   "example": "Reverse the two terminals of a 10 fF capacitor with an asymmetric plate model. Expect a discrepancy if plate roles are fixed.",
   "pitfall": "Equal nominal capacitance cannot establish plate symmetry.",
   "refs": [
    17,
    5
   ],
   "svrf": "LVS ALL CAPACITOR PINS SWAPPABLE",
   "pvl": "lvs_all_cap_pins_swappable",
   "pxl": "Look up capacitor orientation"
  },
  {
   "topic": "Unused-device filtering",
   "family": "LVS normalization",
   "meaning": "Define which inactive devices may be removed during comparison.",
   "example": "Compare a circuit with and without an authorized dummy device. Record the device count before and after filtering. A real output transistor must remain.",
   "pitfall": "A broad filter may erase a floating active transistor that needs repair.",
   "refs": [
    0,
    5
   ],
   "svrf": "LVS FILTER UNUSED MOS",
   "pvl": "lvs_filter -mos",
   "pxl": "Look up unused-device filtering"
  },
  {
   "topic": "Logic gate recognition",
   "family": "LVS normalization",
   "meaning": "Group transistor arrangements into recognizable logic structures for comparison.",
   "example": "Use a complementary inverter and a copy with the PMOS gate tied high. Only the correct copy should behave as the intended inverter.",
   "pitfall": "A logic-level reduction can make physical diagnosis harder. Retain transistor-level evidence.",
   "refs": [
    0,
    5
   ],
   "svrf": "LVS RECOGNIZE GATES",
   "pvl": "lvs_recognize_gates",
   "pxl": "Look up logic gate recognition"
  },
  {
   "topic": "Black-box comparison",
   "family": "Hierarchy and reporting",
   "meaning": "Check an agreed interface while excluding a selected cell interior.",
   "example": "Break one internal connection, then separately remove a declared pin. A box can conceal the first change. The interface check should catch the second.",
   "pitfall": "Record the cell revision and a separate internal verification result before relying on a box.",
   "refs": [
    7,
    5
   ],
   "svrf": "LVS BOX LAYOUT · LVS BOX SOURCE",
   "pvl": "lvs_black_box",
   "pxl": "Look up black-box comparison"
  },
  {
   "topic": "Unbalanced hierarchy",
   "family": "Hierarchy and reporting",
   "meaning": "Handle a subcircuit preserved on only one side of the comparison.",
   "example": "Flatten one of two identical buffer instances only in the source. Check whether the underlying transistor connectivity still agrees.",
   "pitfall": "Expanding the whole chip can multiply discrepancies from one repeated cell.",
   "refs": [
    17,
    5
   ],
   "svrf": "LVS EXPAND UNBALANCED CELLS",
   "pvl": "lvs_expand_unbalanced_cells",
   "pxl": "Look up unbalanced hierarchy"
  },
  {
   "topic": "Hierarchy checkpoints",
   "family": "Hierarchy and reporting",
   "meaning": "Identify corresponding blocks so repeated circuitry can be compared at useful boundaries.",
   "example": "Map a 64-instance memory bit cell to its schematic counterpart. Check the mapping log and one purposely broken instance.",
   "pitfall": "The missing-cell abort policy only handles absent mappings. It does not create the mapping.",
   "refs": [
    7,
    5
   ],
   "svrf": "HCELL file",
   "pvl": "lvs_abort -missing_hcell",
   "pxl": "Look up hierarchy checkpoints"
  },
  {
   "topic": "Parameterized hierarchy",
   "family": "Hierarchy and reporting",
   "meaning": "Preserve subcircuit variants whose parameters affect physical interpretation.",
   "example": "Place two instances of the same subcircuit at widths 1 and 3 µm. Verify that the two widths survive elaboration.",
   "pitfall": "Caching by cell name alone can merge distinct variants.",
   "refs": [
    17,
    5
   ],
   "svrf": "LVS PRESERVE PARAMETERIZED CELLS",
   "pvl": "lvs_preserve_parameterized_cells",
   "pxl": "Look up parameterized hierarchy"
  },
  {
   "topic": "Generated net names",
   "family": "Hierarchy and reporting",
   "meaning": "Identify names assigned by a tool rather than by a designer.",
   "example": "Rename internal n101 to n205 while leaving a named VREF port fixed. A topology-based internal comparison can still agree.",
   "pitfall": "A loose numeric-name pattern can accidentally classify an intentional test pin as anonymous.",
   "refs": [
    17,
    5
   ],
   "svrf": "LVS NON USER NAME NET",
   "pvl": "lvs_non_user_name -net",
   "pxl": "Look up generated net names"
  },
  {
   "topic": "Reported units",
   "family": "Hierarchy and reporting",
   "meaning": "Expose the units used to print measured device properties.",
   "example": "Check whether 0.18 µm and 180 nm describe the same length before triaging the mismatch.",
   "pitfall": "Rounded display values may conceal a small difference in the underlying data.",
   "refs": [
    17,
    5
   ],
   "svrf": "LVS REPORT UNITS",
   "pvl": "lvs_report_units",
   "pxl": "Look up reported units"
  },
  {
   "topic": "Comparison verdict",
   "family": "Hierarchy and reporting",
   "meaning": "Read the circuit match status after extraction and normalization.",
   "example": "Give a two-inverter chain a missing internal connection. Check that comparison completed and a mismatch appears in the current run.",
   "pitfall": "A process exit or a successful netlist export cannot substitute for the final comparison result.",
   "refs": [
    0,
    10
   ],
   "svrf": "LVS REPORT",
   "pvl": "Look up comparison summary",
   "pxl": "compare"
  },
  {
   "topic": "Cross-reference export",
   "family": "Hierarchy and reporting",
   "meaning": "Maintain a trace from circuit names back to layout instances.",
   "example": "Follow two instances of the same amplifier to separate physical paths. Each occurrence should resolve independently.",
   "pitfall": "A cell master name cannot identify a unique occurrence.",
   "refs": [
    10
   ],
   "svrf": "Look up cross-reference export",
   "pvl": "Look up cross-reference export",
   "pxl": "write_xref_spice"
  },
  {
   "topic": "Hierarchical flattening",
   "family": "Hierarchy and reporting",
   "meaning": "Expand selected child instances for local diagnosis while retaining other levels.",
   "example": "Expand a repeated child with four occurrences and three polygons each. Inspect 12 transformed polygons before merging.",
   "pitfall": "Geometric union may reduce the count when neighboring instances abut.",
   "refs": [
    10
   ],
   "svrf": "Look up hierarchical flattening",
   "pvl": "Look up hierarchical flattening",
   "pxl": "flatten_by_cells"
  },
  {
   "topic": "Error properties",
   "family": "ICV feature analysis",
   "meaning": "Associate feature measurements with each error object for triage.",
   "example": "Generate four enclosure errors and record one measured margin per error. Compare property count and marker count.",
   "pitfall": "One error can group several edge pairs. Verify the aggregation level.",
   "refs": [
    6
   ],
   "svrf": "Look up error properties",
   "pvl": "Look up error properties",
   "pxl": "drc_features_error"
  },
  {
   "topic": "Error distance aggregation",
   "family": "ICV feature analysis",
   "meaning": "Aggregate distances stored on an error set inside a feature callback.",
   "example": "Two measured contributions of 15 and 25 nm sum to 40 nm. The minimum is still 15 nm.",
   "pitfall": "Using a sum as the worst margin can rank failures incorrectly.",
   "refs": [
    6
   ],
   "svrf": "Look up error distance aggregation",
   "pvl": "Look up error distance aggregation",
   "pxl": "df_error_sum_distance"
  },
  {
   "topic": "Edge-driven repair patch",
   "family": "ICV feature analysis",
   "meaning": "Generate a variable-width adjustment from a stored edge property.",
   "example": "For 60 nm desired enclosure and 42 nm measured, derive an 18 nm outward adjustment. Check spacing to the next net.",
   "pitfall": "A local repair may introduce a new bridge or spacing failure.",
   "refs": [
    6
   ],
   "svrf": "Look up edge-driven repair patch",
   "pvl": "Look up edge-driven repair patch",
   "pxl": "edge_size_by_property"
  },
  {
   "topic": "Cell versus chip statistics",
   "family": "ICV feature analysis",
   "meaning": "Choose whether an analysis reports individual cell data or assembled top-level data.",
   "example": "Repeat a leaf with one defect 100 times. Distinguish the one master issue from 100 placed occurrences.",
   "pitfall": "A per-cell summary and a flattened count cannot be compared directly.",
   "refs": [
    6
   ],
   "svrf": "Look up cell versus chip statistics",
   "pvl": "Look up cell versus chip statistics",
   "pxl": "context · TOP · BY_CELL"
  },
  {
   "topic": "Feature-level context",
   "family": "ICV feature analysis",
   "meaning": "Choose which secondary features can contribute to an edge calculation.",
   "example": "Place an error strip against one segment and a second strip at the endpoint only. Inspect which strip contributes under an edge-contact policy.",
   "pitfall": "An endpoint coincidence can bring an unrelated neighbor into a repair calculation.",
   "refs": [
    6
   ],
   "svrf": "Look up feature-level context",
   "pvl": "Look up feature-level context",
   "pxl": "drc_features_edge · include_touch"
  },
  {
   "topic": "Geometric net selection",
   "family": "ICV feature analysis",
   "meaning": "Restrict geometry to nets that satisfy electrical selection criteria.",
   "example": "Create three independent traces. Select the one carrying BIAS and verify no shapes from the other two remain.",
   "pitfall": "Name-based selection cannot resolve an ambiguous or missing label reliably.",
   "refs": [
    10
   ],
   "svrf": "Look up geometric net selection",
   "pvl": "Look up geometric net selection",
   "pxl": "net_polygon_select"
  },
  {
   "topic": "Net device fanout",
   "family": "ICV feature analysis",
   "meaning": "Count participating devices on a selected electrical node.",
   "example": "Drive two transistor gates from IN and one from ENABLE. Under a gate-terminal filter, expect fanouts of two and one.",
   "pitfall": "A device with multiple connected terminals can be counted differently from a terminal total.",
   "refs": [
    10
   ],
   "svrf": "Look up net device fanout",
   "pvl": "Look up net device fanout",
   "pxl": "net_device_count"
  },
  {
   "topic": "Redundant via audit",
   "family": "ICV feature analysis",
   "meaning": "Review multiple cut paths between two conductor levels.",
   "example": "Compare one cut with two valid cuts at the same landing. Remove either of the two and verify that a conductive path remains.",
   "pitfall": "Two drawn cuts are ineffective if one misses the landing or both share an upstream open.",
   "refs": [
    10
   ],
   "svrf": "Look up redundant via audit",
   "pvl": "Look up redundant via audit",
   "pxl": "redundant_vias"
  }
 ]
};
