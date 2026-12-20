"""Deterministic educational checks for the synthetic SENSOR_BRIDGE fixture."""

import argparse
import copy
import json
import math
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent
EPS = 1e-9
ORDER = ["RUN", "WAKE", "EXIT", "SLEEP", "OFF"]


def require(test, message):
    if not test:
        raise ValueError(message)


def as_object(pairs):
    out = {}
    for key, value in pairs:
        require(key not in out, f"duplicate JSON key {key}")
        out[key] = value
    return out


def read(file):
    return json.loads(Path(file).read_text(encoding="utf-8"), object_pairs_hook=as_object)


def change_order(original, eco):
    """Apply a revision exactly once to an isolated copy. Reject stale or duplicate edits."""
    require(eco["from"] == original["case"], "wrong starting revision")
    result = copy.deepcopy(original)
    edited = set()
    for change in eco["changes"]:
        key = change["key"]
        require(key not in edited, f"repeated edit {key}")
        edited.add(key)
        *parts, leaf = key.split(".")
        require(parts and parts[0] in ("esd", "rings", "rails", "windows"), f"bad edit {key}")
        parent = result
        for part in parts:
            parent = parent[part]
        if "add" in change:
            require(set(change) == {"key", "add"} and leaf not in parent, f"cannot add {key}")
            parent[leaf] = copy.deepcopy(change["add"])
        else:
            require(set(change) == {"key", "old", "new"}, f"bad replacement {key}")
            require(leaf in parent and parent[leaf] == change["old"], f"stale value {key}")
            parent[leaf] = copy.deepcopy(change["new"])
    result["case"] = eco["to"]
    return result


def fixture(stage, folder=ROOT):
    require(stage in (0, 1, 2), "use stage 0, 1 or 2")
    data = read(folder / "bridge.json")
    for number in range(1, stage + 1):
        data = change_order(data, read(folder / f"eco{number}.json"))
    require(data["case"] == f"SENSOR_BRIDGE_A{stage}", "wrong final revision")
    return data


def numbers(obj, keys, positive=False):
    for key in keys:
        x = obj[key]
        require(type(x) in (int, float) and math.isfinite(x) and (x > 0 if positive else x >= 0),
                f"invalid {key} value {x}")


def validate(data):
    """Check coverage for this particular lab. No inferred order or default limits."""
    def exactly(obj, keys):
        require(isinstance(obj, dict) and set(obj) == set(keys.split()), f"expected {keys}")

    require(data["order"] == ORDER, "window order changed")
    exactly(data["windows"], " ".join(ORDER))
    for name, row in data["windows"].items():
        exactly(row, "ns ADC CORE PAD X GU GL")
        numbers(row, ["ns"], True)
        numbers(row, ["ADC", "CORE", "PAD", "X", "GU"])
        if row["GL"] != "CORE":
            numbers(row, ["GL"])
        if name == "OFF":
            require(row["CORE"] == 0, "OFF core demand must be zero")
    exactly(data["rails"], "ADC CORE")
    for name, rail in data["rails"].items():
        numbers(rail, ["nom_mV", "floor_mV"], True)
        require(rail["nom_mV"] >= rail["floor_mV"], "floor above supply")
        exactly(rail["groups"], "M4 V45 M5R" if name == "ADC" else "M3 V34 M4R")
        for group_id, group in rail["groups"].items():
            side = "return" if group_id.endswith("R") else "feed"
            require(group["side"] == side, f"wrong side for {group_id}")
            numbers(group, ["mean_mA", "rms_mA", "peak_mA"], True)
            branches = group["R_mohm"]
            require(isinstance(branches, dict) and branches, "group has no conductors")
            numbers(branches, branches, True)
    exactly(data["rings"], "RA RD")
    for ring in data["rings"].values():
        numbers(ring, ["w_um", "h_um", "max_arc_um"], True)
        require(type(ring["closed"]) is bool, "closed must be boolean")
        length = 2 * (ring["w_um"] + ring["h_um"])
        for contact in ring["contacts"].values():
            numbers(contact, ["s"])
            require(contact["s"] < length, "contact outside perimeter")
    stack = data["stack"]
    numbers(stack, ["gate_mV", "gate_pulse_mV", "drain_mV", "allow_ns"], True)
    require(stack["gate_pulse_mV"] >= stack["gate_mV"], "gate pulse below DC limit")
    exactly(stack["devices"], "U L")
    for device in stack["devices"].values():
        exactly(device, "g d s")
        require(set(device.values()) <= {"GU", "GL", "PAD", "X", "ZERO"}, "unknown terminal")
    esd = data["esd"]
    exactly(esd["paths"], "A_POS A_NEG X_POS X_NEG")
    for row in esd["paths"].values():
        numbers(row, ["mA", "wire_max_mohm", "ceiling_mV"], True)
        require(isinstance(row["via"], list) and row["via"], "missing device sequence")
    for edge in esd["edges"].values():
        numbers(edge, ["wire_mohm", "v0_mV", "dyn_mohm"])
        numbers(edge, ["max_mA"], True)


def result(rows, name, issues, **evidence):
    rows.append(dict(check=name, issues=issues, evidence=evidence))


def routes(edges, target, node, via, seen):
    """Enumerate simple directed paths matching the exact device sequence."""
    if not via:
        if node == target:
            yield []
        return
    for label, edge in sorted(edges.items()):
        dest = edge["dst"]
        if edge["src"] == node and edge["device"] == via[0] and dest not in seen:
            for trail in routes(edges, target, dest, via[1:], seen | {dest}):
                yield [label] + trail


def esd_checks(esd, rows):
    edges = esd["edges"]
    for name, rule in esd["paths"].items():
        candidates = []
        start = rule["src"]
        for path in routes(edges, rule["dst"], start, rule["via"], {start}):
            chain = [edges[key] for key in path]
            wire = sum(edge["wire_mohm"] for edge in chain)
            limit = min(edge["max_mA"] for edge in chain)
            voltage = sum(edge["v0_mV"] + rule["mA"] *
                          (edge["wire_mohm"] + edge["dyn_mohm"]) / 1000 for edge in chain)
            issues = []
            if wire > rule["wire_max_mohm"] + EPS:
                issues.append("WIRE")
            if rule["mA"] > limit + EPS:
                issues.append("CAPACITY")
            if voltage > rule["ceiling_mV"] + EPS:
                issues.append("VOLTAGE")
            candidates.append(dict(path=path, wire_mohm=wire, rating_mA=limit,
                                   V_mV=voltage, issues=issues))
        candidates.sort(key=lambda c: (len(c["issues"]), c["wire_mohm"], c["path"]))
        issues = candidates[0]["issues"] if candidates else ["NO_ROUTE"]
        result(rows, "ESD/" + name, issues, candidates=candidates)


def ring_checks(rings, rows):
    for name, ring in rings.items():
        length = 2 * (ring["w_um"] + ring["h_um"])
        wrong, arcs, valid, issues = [], [], [], []
        for key, contact in ring["contacts"].items():
            if contact["net"] == ring["bias"]:
                valid.append(contact["s"])
            elif contact["net"] is not None:
                wrong.append(key)
        if wrong:
            issues.append("BIAS")
        if not ring["closed"]:
            issues.append("OPEN")
        if not valid:
            issues.append("NO_CONTACT")
        if valid and ring["closed"]:
            valid.sort()
            for a, b in zip(valid, valid[1:] + [valid[0] + length]):
                arcs.append({"start_um": a, "end_um": b % length,
                             "worst_s_um": ((a + b) / 2) % length, "radius_um": (b - a) / 2})
            arcs.sort(key=lambda a: -a["radius_um"])
            if arcs[0]["radius_um"] > ring["max_arc_um"] + EPS:
                issues.append("ARC")
        result(rows, "RING/" + name, issues, wrong_net=wrong, arcs=arcs)


def rail_checks(rails, windows, rows):
    """Solve series conductor groups with parallel branches and a shared group current."""
    total = sum(w["ns"] for w in windows.values())
    voltages = {}
    for name, rail in rails.items():
        resistance = {"feed": 0.0, "return": 0.0}
        for key, group in rail["groups"].items():
            conductors = group["R_mohm"]
            eq = 1 / math.fsum(1 / r for r in conductors.values())
            resistance[group["side"]] += eq
            for branch, r in conductors.items():
                share = eq / r
                series = [(w["ns"], w[name] * share) for w in windows.values()]
                metrics = {
                    "mean_mA": math.fsum(t * abs(i) for t, i in series) / total,
                    "rms_mA": math.sqrt(math.fsum(t * i ** 2 for t, i in series) / total),
                    "peak_mA": max(abs(i) for t, i in series),
                }
                issues = [metric.split("_")[0].upper() for metric, value in metrics.items()
                          if value > group[metric] + EPS]
                result(rows, f"EM/{name}/{key}/{branch}", issues, share=share, **metrics)
        voltages[name] = {}
        trace = {}
        for label, w in windows.items():
            disabled = label == "OFF" and name == "CORE"
            nominal = 0 if disabled else rail["nom_mV"]
            supply = nominal - w[name] * resistance["feed"] / 1000
            ground = w[name] * resistance["return"] / 1000
            local = supply - ground
            voltages[name][label] = local
            trace[label] = dict(on=not disabled, supply_mV=supply,
                                ground_mV=ground, local_mV=local)
        worst = min((label for label in trace if trace[label]["on"]),
                    key=lambda label: voltages[name][label])
        headroom = voltages[name][worst] - rail["floor_mV"]
        result(rows, "IR/" + name, ["FLOOR"] if headroom < -EPS else [],
               worst=worst, margin_mV=headroom, R_mohm=resistance, trace=trace)
    return voltages


def stack_checks(spec, windows, voltages, rows):
    terminal = {}
    for label, w in windows.items():
        terminal[label] = {"ZERO": 0, "PAD": w["PAD"], "GU": w["GU"], "X": w["X"],
                           "GL": voltages["CORE"][label] if w["GL"] == "CORE" else w["GL"]}
    for name, device in spec["devices"].items():
        for pair in ("gs", "gd", "ds"):
            a, b = (device[pin] for pin in pair)
            signed = {key: node[a] - node[b] for key, node in terminal.items()}
            worst = max(signed, key=lambda key: abs(signed[key]))
            gate = pair.startswith("g")
            hard = spec["gate_pulse_mV"] if gate else spec["drain_mV"]
            issues = []
            if abs(signed[worst]) > hard + EPS:
                issues.append("PEAK")
            streak = longest = 0
            if gate:
                for label, value in signed.items():
                    if abs(value) > spec["gate_mV"] + EPS:
                        streak += windows[label]["ns"]
                    else:
                        streak = 0
                    longest = max(longest, streak)
                if longest > spec["allow_ns"] + EPS:
                    issues.append("DURATION")
            result(rows, f"STACK/{name}/V{pair.upper()}", issues, signed_mV=signed,
                   worst=worst, peak_mV=abs(signed[worst]), above_gate_ns=longest if gate else None)


def evaluate(data):
    validate(data)
    rows = []
    windows = {name: data["windows"][name] for name in data["order"]}
    esd_checks(data["esd"], rows)
    ring_checks(data["rings"], rows)
    voltages = rail_checks(data["rails"], windows, rows)
    stack_checks(data["stack"], windows, voltages, rows)
    failed = [r["check"] for r in rows if r["issues"]]
    return {"fixture": data["case"], "failed": failed, "rows": rows}


def describe(row):
    key = row["check"].split("/")[0]
    e = row["evidence"]
    if key == "ESD":
        if not e["candidates"]:
            return "no directed match"
        c = e["candidates"][0]
        return (f"{' > '.join(c['path'])}   {c['wire_mohm']} mohm   "
                f"{c['rating_mA']} mA   {c['V_mV']:.2f} mV")
    if key == "RING":
        s = f"wrong ties {e['wrong_net']}" if e["wrong_net"] else ""
        if not e["arcs"]:
            return "arc unavailable " + s
        arc = e["arcs"][0]
        return f"distance {arc['radius_um']:g} um at {arc['worst_s_um']:g} um {s}".strip()
    if key == "EM":
        return (f"mean {e['mean_mA']:.2f}   rms {e['rms_mA']:.2f}   "
                f"peak {e['peak_mA']:.2f} mA")
    if key == "IR":
        v = e["trace"][e["worst"]]["local_mV"]
        return f"{e['worst']}   {v:.2f} mV   margin {e['margin_mV']:+.2f} mV"
    suffix = "" if e["above_gate_ns"] is None else f"   excursion {e['above_gate_ns']} ns"
    return f"peak {e['peak_mV']:.2f} mV at {e['worst']}{suffix}"


def main():
    parser = argparse.ArgumentParser(description="Synthetic reliability workshop")
    parser.add_argument("--stage", type=int, choices=(0, 1, 2), default=0)
    parser.add_argument("--folder", type=Path, default=ROOT, help="folder containing the exercise inputs")
    parser.add_argument("--json", action="store_true", help="include all candidates and voltage histories")
    opts = parser.parse_args()
    try:
        report = evaluate(fixture(opts.stage, opts.folder))
    except (ValueError, KeyError, IndexError, TypeError, AttributeError, OSError, ArithmeticError) as error:
        print("Invalid workshop input -", error, file=sys.stderr)
        return 2
    if opts.json:
        print(json.dumps(report, indent=2, allow_nan=False))
    else:
        print(report["fixture"], " |  illustrative electrical checks only")
        for row in report["rows"]:
            state = "FAIL" if row["issues"] else "PASS"
            issue = ",".join(row["issues"])
            print(f"{state:4}  {row['check']:22} {issue:16} {describe(row)}")
        print(f"{len(report['failed'])} failed rows of {len(report['rows'])}")
    return int(bool(report["failed"]))


if __name__ == "__main__":
    sys.exit(main())
