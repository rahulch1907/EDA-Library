#!/usr/bin/env python3
"""Educational path-based CDL audit for the SENSE workshop. Python 3.9+."""
import argparse
from collections import Counter
from dataclasses import dataclass
from decimal import Decimal
from hashlib import sha256
import json
from pathlib import Path
import re
import sys

BASE = Path(__file__).resolve().parent
TOP = "SENSE"
CASES = ("clean", "dirty", "fixed")
ROLES = {"M": "D G S B", "Q": "C B E SUB", "D": "A K", "R": "A B", "C": "G W"}
FACTOR = {"": 0, "K": 3, "U": -6, "N": -9, "P": -12, "F": -15}
IDENT = re.compile(r"[A-Z_][A-Z0-9_]*")
NUMBER = re.compile(r"((?:[0-9]+(?:[.][0-9]*)?|[.][0-9]+)(?:E[+-]?[0-9]{1,2})?)([KUNPF]?)")
RTOL = Decimal("0.01")


def require(condition, message):
    if not condition:
        raise ValueError(message)


def identifier(word, where):
    require(IDENT.fullmatch(word), f"{where} invalid name {word!r}")
    return word


def quantity(token, where):
    match = NUMBER.fullmatch(token.upper())
    require(match is not None, f"{where} unsupported numeric value {token!r}")
    mantissa, suffix = match.groups()
    require(len(mantissa) <= 18, f"{where} mantissa too long")
    result = Decimal(mantissa).scaleb(FACTOR[suffix])
    require(result > 0, f"{where} expected a positive physical value")
    return result


def show(value):
    return format(value.normalize(), "f") if isinstance(value, Decimal) else str(value)


@dataclass
class Part:
    name: str
    nets: tuple
    model: str
    params: dict
    where: str

    @property
    def kind(self):
        return self.name[0]


@dataclass
class Cell:
    ports: tuple
    parts: dict


def instance(tokens, where):
    name = identifier(tokens[0], where)
    kind = name[0]
    params = {}
    if kind == "X":
        require(len(tokens) >= 3, f"{where} missing instance ports or target")
        nets, model = tokens[1:-1], identifier(tokens[-1], where)
    else:
        require(kind in ROLES, f"{where} unsupported element {kind}")
        n = len(ROLES[kind].split())
        expected = n + 2 + (2 if kind == "M" else 0)
        require(len(tokens) == expected, f"{where} wrong field count for {name}")
        nets = tokens[1:n + 1]
        if kind in ("R", "C"):
            model = kind
            params[kind] = quantity(tokens[-1], where)
        else:
            model = identifier(tokens[n + 1], where)
        if kind == "M":
            for field in tokens[-2:]:
                key, eq, number = field.partition("=")
                require(eq and key in ("W", "L") and key not in params,
                        f"{where} require W and L exactly once")
                params[key] = quantity(number, where)
    return Part(name, tuple(identifier(net, where) for net in nets), model, params, where)


def parse(text, filename):
    cells, active = {}, None
    for line_no, line in enumerate(text.splitlines(), 1):
        line = line.strip()
        if not line or line.startswith("*"):
            continue
        where = f"{filename}:{line_no}"
        tokens = line.upper().split()
        head = tokens[0]
        if head == ".SUBCKT":
            require(active is None and len(tokens) >= 3, f"{where} invalid cell declaration")
            active = identifier(tokens[1], where)
            require(active not in cells, f"{where} duplicate cell {active}")
            ports = tuple(identifier(p, where) for p in tokens[2:])
            require(len(ports) == len(set(ports)), f"{where} duplicate formal")
            cells[active] = Cell(ports, {})
        elif head == ".ENDS":
            require(active and tokens[1:] == [active], f"{where} expected .ends {active}")
            active = None
        else:
            require(active is not None, f"{where} element outside subcircuit")
            item = instance(tokens, where)
            row = cells[active].parts
            require(item.name not in row, f"{where} duplicate element {item.name}")
            row[item.name] = item
    require(active is None, f"{filename} unclosed cell {active}")
    require(TOP in cells, f"{filename} missing {TOP}")
    for name, cell in cells.items():
        require(cell.parts, f"{filename} empty cell {name}")
        for item in cell.parts.values():
            if item.kind == "X":
                require(item.model in cells, f"{item.where} unknown target {item.model}")
                require(len(item.nets) == len(cells[item.model].ports),
                        f"{item.where} wrong port count for {item.model}")
    return cells


@dataclass
class Leaf:
    part: Part
    nets: tuple
    raw_path: str
    trace: tuple


def flatten(cells):
    """Resolve the actual node supplied to each primitive pin. Preserve call provenance."""
    leaves, seen_cells = {}, set()
    visits = 0

    def expand(name, actuals, raw, key, trace, active):
        nonlocal visits
        visits += 1
        require(visits <= 10000 and len(active) < 64, "hierarchy budget exceeded")
        require(name not in active, f"{raw} recursive call to {name}")
        seen_cells.add(name)
        cell = cells[name]
        env = dict(zip(cell.ports, actuals))
        for p in cell.parts.values():
            path = raw + "/" + p.name
            canonical = key + "/" + p.name
            resolved = tuple(env.get(net, key + "/" + net) for net in p.nets)
            if p.kind == "X":
                # The sole path exception is the declared pin-only layout adapter.
                if name == "LANE" and p.name == "XAD" and p.model == "ADAPT":
                    adapter = cells[p.model]
                    require(list(adapter.parts) == ["XVAR"] and
                            adapter.parts["XVAR"].model == "VC" and
                            set(adapter.parts["XVAR"].nets) == set(adapter.ports) and
                            len(adapter.parts["XVAR"].nets) == len(adapter.ports),
                            f"{p.where} adapter must be a pure VC port permutation")
                    canonical = key
                connections = dict(zip(cells[p.model].ports, resolved))
                step = {"call": path, "cell": p.model, "at": p.where, "bound": connections}
                expand(p.model, resolved, path, canonical, trace + (step,), active + (name,))
            else:
                require(canonical not in leaves, f"{path} duplicate normalized device path")
                require(len(leaves) < 50000, "primitive budget exceeded")
                leaves[canonical] = Leaf(p, resolved, path, trace)

    expand(TOP, cells[TOP].ports, TOP, TOP, (), ())
    unused = sorted(set(cells) - seen_cells)
    require(not unused, f"unreachable cells {unused}")
    return leaves


def load_waivers(data):
    require(isinstance(data, list), "waivers must be a list")
    rules = {}
    for rule in data:
        require(isinstance(rule, dict) and
                set(rule) == {"id", "top", "path", "kind", "model", "nets", "parameters", "reason"},
                "waiver schema mismatch")
        require(rule["top"] == TOP and rule["kind"] == "M" and
                isinstance(rule["nets"], list) and len(rule["nets"]) == 4 and
                isinstance(rule["parameters"], dict) and set(rule["parameters"]) == {"W", "L"},
                "only four-pin MOS waiver records are supported")
        require(all(isinstance(s, str) and s.strip() for s in
                    [rule["id"], rule["path"], rule["model"], rule["reason"],
                     *rule["nets"], *rule["parameters"].values()]), "invalid waiver fields")
        require(rule["path"] not in rules and "*" not in rule["path"], "ambiguous waiver")
        rule = dict(rule)
        rule["parameters"] = {k: quantity(v, rule["id"]) for k, v in rule["parameters"].items()}
        rules[rule["path"]] = rule
    return rules


def waived(path, leaf, rules):
    rule = rules.get(path)
    if (rule and leaf.raw_path == path and rule["kind"] == leaf.part.kind and
            leaf.part.model == rule["model"] and tuple(rule["nets"]) == leaf.nets and
            leaf.part.params == rule["parameters"]):
        return rule["id"]
    return None


def details(leaf):
    if leaf is None:
        return None
    return {"raw_path": leaf.raw_path, "at": leaf.part.where, "model": leaf.part.model,
            "nets": dict(zip(ROLES[leaf.part.kind].split(), leaf.nets)),
            "si": {k: show(v) for k, v in leaf.part.params.items()},
            "ancestors": leaf.trace}


def compare(ref, lay, rules):
    rows, accepted = [], []

    def add(path, issue, role, expected, observed):
        rows.append(dict(path=path, issue=issue, role=role, expected=show(expected),
                         observed=show(observed), reference=details(ref.get(path)),
                         layout=details(lay.get(path))))

    for path in sorted(set(ref) | set(lay)):
        a, b = ref.get(path), lay.get(path)
        if a is None:
            exception = waived(path, b, rules)
            if exception:
                accepted.append({"id": exception, "path": path, "layout": details(b)})
            else:
                add(path, "extra", "-", "absent", b.part.model)
        elif b is None:
            add(path, "missing", "-", a.part.model, "absent")
        else:
            if a.part.model != b.part.model:
                add(path, "model", "-", a.part.model, b.part.model)
            for role, want, have in zip(ROLES[a.part.kind].split(), a.nets, b.nets):
                if want != have:
                    add(path, "terminal", role, want, have)
            for key, want in a.part.params.items():
                have = b.part.params[key]
                allowed = RTOL * want if key == "R" else Decimal(0)
                if abs(have - want) > allowed:
                    add(path, "parameter", key, want, have)
    return {"reference_leaves": len(ref), "layout_leaves": len(lay),
            "affected_paths": len({r["path"] for r in rows}), "issues": rows,
            "by_type": dict(sorted(Counter(r["issue"] for r in rows).items())),
            "waived": accepted}


def audit(reference, layout, rules, trace_path=None):
    ref_cells = parse(reference, "reference.cdl")
    lay_cells = parse(layout, "layout.cdl")
    require(ref_cells[TOP].ports == lay_cells[TOP].ports, "top port contract changed")
    ref, lay = flatten(ref_cells), flatten(lay_cells)
    result = compare(ref, lay, rules)
    if trace_path:
        trace_path = trace_path.upper()
        require(trace_path in ref or trace_path in lay, f"unknown canonical path {trace_path}")
        result["trace"] = {"path": trace_path, "reference": details(ref.get(trace_path)),
                           "layout": details(lay.get(trace_path))}
    return result


def digest(data):
    # Bind reports to exact bytes, including line endings.
    return sha256(data).hexdigest()


def verify_inputs(record, case, ref, lay, rules):
    expected = {"case": case, "top": TOP, "reference": digest(ref),
                "layout": digest(lay), "waivers": digest(rules)}
    require(record.get("inputs") == expected, "evidence input mismatch, quarantine this report")
    require(record.get("synthetic") is True, "only synthetic workshop reports are accepted")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("case", choices=CASES)
    parser.add_argument("--layout", type=Path, help="override the case layout with a local CDL file")
    parser.add_argument("--strict", action="store_true", help="disable the approved fill waiver")
    parser.add_argument("--trace", metavar="PATH", help="include both ancestor bindings for a canonical leaf")
    parser.add_argument("--json", action="store_true", help="emit one detailed JSON report on stdout")
    parser.add_argument("--check-evidence", action="store_true", help="check input identity of this case's simulated evidence")
    args = parser.parse_args()
    try:
        layout = args.layout or (BASE / (args.case + ".cdl"))
        ref = (BASE / "reference.cdl").read_bytes()
        lay = layout.read_bytes()
        rule_bytes = (BASE / "waivers.json").read_bytes()
        if args.check_evidence:
            require(not args.strict, "archived cases use the approved waiver policy")
            record = json.loads((BASE / "evidence" / (args.case + ".json")).read_text(encoding="utf-8"))
            verify_inputs(record, args.case, ref, lay, rule_bytes)
        rules = {} if args.strict else load_waivers(json.loads(rule_bytes))
        report = audit(ref.decode("utf-8"), lay.decode("utf-8"), rules, args.trace)
        report["case"] = args.case
        report["layout_input"] = layout.name
        report["evidence_inputs_checked"] = args.check_evidence
        report["status"] = "MISMATCH" if report["issues"] else "PASS"
    except (OSError, ValueError) as exc:
        print(f"INPUT ERROR | {exc}", file=sys.stderr)
        return 2
    if args.json:
        print(json.dumps(report, indent=2))
    else:
        print(report["status"], layout.name, "| leaves", report["reference_leaves"],
              "vs", report["layout_leaves"], "| issues", len(report["issues"]),
              "| affected paths", report["affected_paths"], "| waived", len(report["waived"]))
        if args.check_evidence:
            print("Archived input identities agree.")
        for row in report["issues"]:
            print(row["path"], row["issue"], row["role"], row["expected"], "->", row["observed"])
        for item in report["waived"]:
            print("WAIVED", item["id"], item["path"])
        if args.trace:
            print(json.dumps(report["trace"], indent=2))
    return int(bool(report["issues"]))


if __name__ == "__main__":
    sys.exit(main())
