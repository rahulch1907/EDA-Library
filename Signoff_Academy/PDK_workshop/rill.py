#!/usr/bin/env python3
"""Build a Rill 180 practice view set and audit optional browser exports."""
import argparse
import csv
import json
from math import hypot
from pathlib import Path
import shutil
import sys

from views import (BASE, compare_rects, compare_spice, display, load_json,
                   read_gds, read_kit, require)


def validate(c, kit):
    tech, sym, _, corners = kit
    limits = {"fingers":(1,12), "width":(480,4000), "length":(120,540),
              "land":(0,160), "gap":(520,1400)}
    require(set(c) == set(limits) | {"rev","kind","corner"}, "CONFIG_KEYS")
    require(c["rev"] in tech["revisions"], "CONFIG_REVISION")
    require(c["kind"] in sym["devices"], "CONFIG_DEVICE")
    require(c["corner"] in corners, "CONFIG_CORNER")
    for key, (lo,hi) in limits.items():
        require(type(c[key]) is int and lo <= c[key] <= hi, "CONFIG_RANGE " + key)


def geometry(c, device):
    """Return named integer rectangles in the RILL browser row convention."""
    nf, w, length, gap, land = (c[k] for k in ("fingers","width","length","gap","land"))
    pitch = gap + length
    end = gap + nf * pitch
    rects = [("OD", 0, 0, end, w)]
    for name, margin in ((device["implant"], 160), ("NW", 380), ("HV", 180)):
        if name == "NW" and not device["well"]:
            continue
        if name == "HV" and not device["hv"]:
            continue
        rects.append((name, -margin, -margin, end+margin, w+margin))
    for i in range(nf):
        x = gap + i*pitch
        rects.append(("PO", x, -200, x+length, w+860))
    rects.append(("PO", gap-120, w+620, end-gap+120, w+860))
    y, half = w//2, 80+land
    for i in range(nf+1):
        x = gap//2 + i*pitch
        rects.append(("CA", x-80, y-80, x+80, y+80))
        bottom, top = (y-half, w+660) if i%2 else (-660, y+half)
        rects.append(("M1", x-half, bottom, x+half, top))
    rects.extend([
        ("M1", -220, -800, end+220, -400),
        ("M1", -220, w+400, end+220, w+800),
        ("V1", -100, w+500, 100, w+700),
        ("M2", -220, w+400, 220, w+1200)])
    return rects


def metal_gaps(boxes):
    """Distances only between distinct touching-connected M1 components."""
    groups = list(range(len(boxes)))
    pairs = []
    for i, (x,y,u,v) in enumerate(boxes):
        for j, (a,b,c,d) in enumerate(boxes[:i]):
            gap = hypot(max(0,x-c,a-u), max(0,y-d,b-v))
            if gap == 0:
                groups = [groups[i] if g == groups[j] else g for g in groups]
            else:
                pairs.append((i,j,gap))
    return [(i,j,d) for i,j,d in pairs if groups[i] != groups[j]]


def checks(rects, rules, device):
    """Local geometry checks for rows produced by geometry()."""
    issues = []
    def layers(name):
        return [box[1:] for box in rects if box[0] == name]
    def inside(outer, inner, margin):
        a,b,c,d = outer
        x,y,u,v = inner
        return min(x-a, y-b, c-u, d-v) >= margin
    def check(passed, identifier, index=0):
        if not passed:
            issues.append(f"{identifier} [{index}]")

    od, = layers("OD")
    _,_,end,w = od
    check(w >= rules["OD_W"], "OD_W")
    check(any(inside(r,od,rules["IMP_ENC"]) for r in layers(device["implant"])), "IMP_ENC")
    if device["well"]:
        check(any(inside(r,od,rules["WELL_ENC"]) for r in layers("NW")), "WELL_ENC")
    gates = sorted(r for r in layers("PO") if r[1] < w and r[3] > 0)
    minimum = rules["GATE_L_HV" if device["hv"] else "GATE_L"]
    for i, (x,y,u,v) in enumerate(gates):
        check(min(-y, v-w) >= rules["PO_EXT"], "PO_EXT", i)
        check(u-x >= minimum, "GATE_L", i)
        if device["hv"]:
            check(any(inside(r,(x,0,u,w),rules["HV_ENC"]) for r in layers("HV")),
                  "HV_ENC", i)
    islands = [(x,0,u,w) for x,u in zip([0]+[g[2] for g in gates],
                                         [g[0] for g in gates]+[end])]
    for cut, supports in (("CA", ["SD","M1"]), ("V1", ["M1","M2"])):
        for i, box in enumerate(layers(cut)):
            x,y,u,v = box
            check(u-x == v-y == rules[cut+"_SIZE"], cut+"_SIZE", i)
            for layer in supports:
                rule = cut+"_"+layer
                options = islands if layer == "SD" else layers(layer)
                check(any(inside(r,box,rules[rule]) for r in options), rule, i)
    for i, (x,y,u,v) in enumerate(layers("M1")):
        check(min(u-x,v-y) >= rules["M1_W"], "M1_W", i)
    for i,j,d in metal_gaps(layers("M1")):
        check(d >= rules["M1_S"], "M1_S", f"{i},{j}")
    return issues


def spice(c):
    lines = [".SUBCKT RILL D G S B"]
    for i in range(1, c["fingers"]+1):
        lines.append(f"M{i} D G S B {c['kind']} W={c['width']}n L={c['length']}n")
    return "\n".join(lines+[".ENDS RILL",""])


def bench(c):
    bias = ("VS s 0 1.2\nVD d 0 0\nVG g 0 0.2" if c["kind"].startswith("P")
            else "VS s 0 0\nVD d 0 1.2\nVG g 0 1")
    return ("Rill 180 teaching operating point\n"
            f".lib models.lib {c['corner']}\n.include rill.sp\n"
            + bias + "\nXrow d g s s RILL\n.op\n.end\n")


def build(c, kit, rects, folder):
    """Create only in a fresh output directory after all checks pass."""
    tech, _, rows, _ = kit
    folder.mkdir(parents=True, exist_ok=False)
    with (folder / "layout.csv").open("w", newline="", encoding="utf8") as fh:
        writer = csv.writer(fh)
        writer.writerow(["name","gds_layer","datatype","x0_nm","y0_nm","x1_nm","y1_nm"])
        for name, *box in rects:
            writer.writerow([name,tech["stream"][name],0,*box])
    audit = {"kit_release":tech["release"], "input":c,
             "effective_rules_nm":tech["common"] | tech["revisions"][c["rev"]],
             "pitch_nm":c["gap"]+c["length"], "total_width_nm":c["width"]*c["fingers"],
             "rectangles":len(rects), "generator":"rill.py 1.0"}
    for name, content in {"rill.sp":spice(c), "rill.lyp":display(rows), "op.cir":bench(c),
                         "manifest.json":json.dumps(audit, indent=2)+"\n"}.items():
        (folder / name).write_text(content, encoding="utf8")
    shutil.copyfile(BASE / "kit" / "models.lib", folder / "models.lib")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("config", type=Path, nargs="?", default=BASE/"examples"/"n4.json")
    parser.add_argument("--spice", type=Path, action="append", default=[],
                        help="compare a RILL subcircuit, repeat for additional views")
    parser.add_argument("--gds", type=Path, help="compare a flat RILL browser stream")
    parser.add_argument("--out", type=Path, help="create a fresh view directory on pass")
    args = parser.parse_args()
    try:
        kit, c = read_kit(), load_json(args.config)
        validate(c, kit)
        tech, sym, _, _ = kit
        device = sym["devices"][c["kind"]]
        rules = tech["common"] | tech["revisions"][c["rev"]]
        rects = geometry(c, device)
        issues = checks(rects, rules, device) + compare_spice(spice(c), c)
        print(f"Rill 180 {c['rev']} {c['kind']} {c['corner']}   {c['fingers']} fingers   "
              f"{len(rects)} expected rectangles   pitch {c['length']+c['gap']} nm")
        for file in args.spice:
            more = compare_spice(file.read_text(encoding="utf8"), c)
            print(f"SPICE {file}   {len(more)} differences")
            issues.extend(f"{file.name} {x}" for x in more)
        if args.gds:
            require(args.gds.stat().st_size <= 65536, "GDS_SIZE")
            more = compare_rects(rects, read_gds(args.gds.read_bytes(), tech))
            print(f"GDS {args.gds}   {len(more)} differences")
            issues.extend(more)
        if issues:
            print(*issues, sep="\n")
            print(f"FAIL   {len(issues)} differences or rule markers")
            return 1
        if args.out:
            build(c,kit,rects,args.out)
            print("Created", args.out)
        print("PASS   supplied views and generated row checks")
        return 0
    except (ValueError, OSError, KeyError, TypeError) as exc:
        print("REJECT", exc, file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
