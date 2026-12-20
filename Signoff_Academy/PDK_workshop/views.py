"""Small, strict cross-view readers for the Rill 180 training format."""
import csv
import json
import math
import re
import struct
from collections import Counter
from pathlib import Path
from xml.etree import ElementTree as ET

BASE = Path(__file__).resolve().parent
PORTS = ["D", "G", "S", "B"]
KINDS = {"NMOS", "PMOS", "NHV", "PHV"}


def require(ok, why):
    if not ok:
        raise ValueError(why)


def load_json(path):
    def unique(pairs):
        require(len(pairs) == len(dict(pairs)), "DUPLICATE_KEY " + str(path))
        return dict(pairs)
    data = json.loads(Path(path).read_text(encoding="utf8"), object_pairs_hook=unique)
    require(isinstance(data, dict), "JSON_OBJECT " + str(path))
    return data


def parse_models(text):
    """Parse only our explicit, single-line level 1 cards."""
    banks = {}
    section = None
    for n, line in enumerate(text.splitlines(), 1):
        line = line.strip().upper()
        if not line or line.startswith("*"):
            continue
        words = line.split()
        if words[0] == ".LIB":
            require(len(words) == 2 and section is None, f"SECTION at {n}")
            section = words[1].lower()
            require(section not in banks, f"DUPLICATE_SECTION {section}")
            banks[section] = {}
        elif words[0] == ".ENDL":
            require(section is not None and words == [".ENDL", section.upper()],
                    f"END_SECTION at {n}")
            section = None
        else:
            match = re.fullmatch(
                r"\.MODEL\s+(\w+)\s+([NP]MOS)\s+\(LEVEL=1 VTO=(-?\d+\.\d+) "
                r"KP=(\d+)U LAMBDA=(\d+\.\d+)\)", line)
            require(section is not None and match, f"MODEL_FORMAT at {n}")
            dev, polarity, vto, kp, lam = match.groups()
            require(dev not in banks[section], f"DUPLICATE_MODEL {section}/{dev}")
            require(int(kp) > 0 and float(lam) >= 0 and
                    float(vto) * (1 if polarity == "NMOS" else -1) > 0,
                    f"MODEL_VALUE {section}/{dev}")
            banks[section][dev] = polarity
    require(section is None, "OPEN_MODEL_SECTION")
    return banks


def read_kit(folder=BASE / "kit"):
    tech = load_json(folder / "rill.tech.json")
    sym = load_json(folder / "symbols.json")
    require(tech["process"] == "Rill 180" and tech["top"] == sym["cell"] == "RILL",
            "PROCESS_BINDING")
    require((tech["database_nm"], tech["user_unit_nm"], tech["units"]) == (1, 1000, "nm"),
            "UNIT_BINDING")
    require(tech["contacts"] == {"CA": ["OD","M1"], "V1": ["M1","M2"]}, "VIA_BINDING")
    require(sym["terminals"] == PORTS, "SYMBOL_ORDER")
    require(sym["width_parameter"] == "per_finger_nm", "WIDTH_CONVENTION")
    require(set(sym["devices"]) == KINDS, "DEVICE_LIST")
    with (folder / "stream.csv").open(encoding="utf8", newline="") as fh:
        rows = list(csv.DictReader(fh))
    mapping = {}
    ids = set()
    for r in rows:
        key = int(r["layer"]), int(r["datatype"])
        name = r["name"]
        require(r["purpose"] == "drawing" and r["element"] == "BOUNDARY" and key[1] == 0,
                "STREAM_PURPOSE " + name)
        require(name not in mapping and key not in ids, "STREAM_COLLISION " + name)
        require(re.fullmatch("#[0-9a-fA-F]{6}", r["color"]), "DISPLAY_COLOR " + name)
        ids.add(key)
        mapping[name] = key[0]
    require(mapping == tech["stream"], "STREAM_BINDING")
    models = parse_models((folder / "models.lib").read_text(encoding="utf8"))
    require(set(models) == {"tt","slow"}, "CORNER_SET")
    for corner, device_map in models.items():
        require(set(device_map) == KINDS, "MODEL_SET " + corner)
        for kind, pol in device_map.items():
            pmos = kind.startswith("P")
            expected = dict(implant="PP" if pmos else "NP", well=pmos,
                            hv=kind.endswith("HV"), polarity="PMOS" if pmos else "NMOS")
            require(sym["devices"][kind] == expected and pol == expected["polarity"],
                    f"MODEL_BINDING {corner}/{kind}")
    return tech, sym, rows, models


def display(rows):
    root = ET.Element("layer-properties")
    for r in rows:
        entry = ET.SubElement(root, "properties")
        for tag in ("frame-color", "fill-color"):
            ET.SubElement(entry, tag).text = r["color"]
        ET.SubElement(entry, "name").text = r["name"]
        ET.SubElement(entry, "source").text = r["layer"] + "/" + r["datatype"] + "@1"
    ET.indent(root)
    return ET.tostring(root, encoding="unicode") + "\n"


def compare_spice(text, cfg):
    """Only the RILL browser export grammar, no expressions or include expansion."""
    lines = [x.upper().split() for x in text.splitlines()
             if x.strip() and not x.lstrip().startswith("*")]
    require(len(lines) >= 2 and lines[0][:2] == [".SUBCKT", "RILL"]
            and lines[-1] == [".ENDS", "RILL"], "SPICE_FORMAT")
    require(len(lines) > 2, "EMPTY_NETLIST")
    issues = [] if lines[0][2:] == PORTS else ["PORT_ORDER"]
    if len(lines) - 2 != cfg["fingers"]:
        issues.append("FINGER_COUNT")
    ids = set()
    for row in lines[1:-1]:
        require(len(row) == 8 and re.fullmatch("M[0-9]+", row[0]), "MOS_FORMAT")
        ident, d, g, s, b, model, w, length = row
        require(ident not in ids, "DUPLICATE_MOS " + ident)
        ids.add(ident)
        require(re.fullmatch("W=[0-9]+N", w) and re.fullmatch("L=[0-9]+N", length),
                "MOS_UNITS " + ident)
        for passed, code in (
            ({d,s} == {"D","S"}, "DIFFUSION"),
            (g == "G", "GATE_NET"), (b == "B", "BULK_NET"),
            (model == cfg["kind"], "MODEL"),
            (int(w[2:-1]) == cfg["width"], "WIDTH"),
            (int(length[2:-1]) == cfg["length"], "LENGTH")):
            if not passed:
                issues.append(code + " " + ident)
    return issues


def real8(raw):
    """Base-16 exponent, sign bit and a 56-bit fraction."""
    sign = -1 if raw[0] & 128 else 1
    return sign * 16.0 ** ((raw[0] & 127) - 64) * int.from_bytes(raw[1:], "big") / (1 << 56)


def read_gds(raw, tech):
    """Strict flat browser subset. Reject extensions to avoid silently dropping shapes."""
    at = 0

    def take(record, dtype, size=None):
        nonlocal at
        require(at + 4 <= len(raw), f"GDS_TRUNCATED at {at}")
        n, code, fmt = struct.unpack_from(">HBB", raw, at)
        require((code,fmt) == (record,dtype) and 4 <= n <= len(raw) - at and n % 2 == 0
                and (size is None or size + 4 == n), f"GDS_RECORD at {at}")
        at += n
        return raw[at - n + 4:at]

    take(0,2,2)
    take(1,2,24)
    take(2,6)
    units = take(3,5,16)
    require(math.isclose(real8(units[:8]), 0.001, rel_tol=1e-7)
            and math.isclose(real8(units[8:]), 1e-9, rel_tol=1e-7), "GDS_UNITS")
    take(5,2,24)
    require(take(6,6).rstrip(b"\0") == b"RILL", "GDS_TOP")
    names = {v:k for k,v in tech["stream"].items()}
    result = []
    while at + 4 <= len(raw) and raw[at + 2] == 8:
        require(len(result) < 200, "GDS_COUNT")
        take(8,0,0)
        layer = int.from_bytes(take(13,2,2), "big")
        require(layer in names and take(14,2,2) == b"\0\0", "GDS_LAYER")
        points = list(struct.iter_unpack(">ii", take(16,3,40)))
        take(17,0,0)
        xs, ys = zip(*points)
        x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
        require(max(abs(v) for v in xs + ys) < 1_000_000, "GDS_RANGE")
        require(x0 < x1 and y0 < y1 and points[0] == points[-1]
                and set(points) == {(x0,y0),(x0,y1),(x1,y0),(x1,y1)}
                and all((a == c) != (b == d)
                        for (a,b),(c,d) in zip(points, points[1:])), "GDS_NONRECT")
        result.append((names[layer], x0, y0, x1, y1))
    take(7,0,0)
    take(4,0,0)
    require(at == len(raw) and result, "GDS_TRAILING_OR_EMPTY")
    return result


def compare_rects(expected, observed):
    src, obs = Counter(expected), Counter(observed)
    return [f"{tag} {box} x{count}" for tag, delta in
            (("MISSING", src - obs), ("EXTRA", obs - src))
            for box, count in sorted(delta.items())]
