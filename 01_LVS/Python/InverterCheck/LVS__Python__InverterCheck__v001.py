#!/usr/bin/env python3
"""A small, offline LVS exercise for a CMOS inverter. Python 3.8+.

    python3 lvs_lab.py                 # trace and repair one connection in memory
    python3 lvs_lab.py --batch         # run six synthetic regression cases
    python3 lvs_lab.py --csv           # write the same results as CSV to stdout
    python3 lvs_lab.py --compare ref.sp ext.sp

Teaching subset only. Each text input has one .SUBCKT header, four-terminal
MOS lines (Mname drain gate source body model), and .ENDS. Device IDs, pin
names and terminal order are fixed. Internal net names can differ. No sizes,
device reduction, source/drain swapping, hierarchy, geometry extraction or
commercial tool formats. A match only covers these checks.
"""
import argparse
import csv
import sys
from collections import defaultdict
from pathlib import Path

REFERENCE = """.SUBCKT INV A Y VDD VSS
MP1 Y A VDD VDD PMOS
MN1 Y A VSS VSS NMOS
.ENDS INV"""
EXTRACTED = """.SUBCKT INV A Y VDD VSS
MP1 Y A VDD VDD PMOS
MN1 N7 A VSS VSS NMOS
.ENDS INV"""


def parse(text):
    """Map each named terminal and external pin to its net."""
    rows = [s.upper().split() for s in text.splitlines()
            if s.strip() and not s.lstrip().startswith("*")]
    if not rows or rows[0][0] != ".SUBCKT" or len(rows[0]) < 3:
        raise ValueError("missing or malformed .SUBCKT header")
    name, *pins = rows[0][1:]
    if len(set(pins)) != len(pins):
        raise ValueError("duplicate pin")
    if rows[-1] not in ([".ENDS"], [".ENDS", name]):
        raise ValueError("missing or incorrect .ENDS")
    nets = {"PIN." + pin: pin for pin in pins}
    models = {}
    for row in rows[1:-1]:
        if len(row) != 6 or not row[0].startswith("M") or len(row[0]) < 2:
            raise ValueError("expected Mname drain gate source body model")
        device, drain, gate, source, body, model = row
        if device in models:
            raise ValueError("duplicate device " + device)
        models[device] = model
        for terminal, net in zip("DGSB", (drain, gate, source, body)):
            nets[device + "." + terminal] = net
    if not models:
        raise ValueError("no MOS devices to compare")
    return (name, pins), models, nets


def splits(before, after):
    """Find terminals on one original net that now land on multiple nets."""
    groups = defaultdict(lambda: defaultdict(list))
    for terminal, old_net in before.items():
        groups[old_net][after[terminal]].append(terminal)
    evidence = []
    for name, parts in groups.items():
        if len(parts) > 1:
            detail = " | ".join(net + " [" + ", ".join(terms) + "]"
                                for net, terms in parts.items())
            evidence.append(name + " -> " + detail)
    return evidence


def compare(reference, extracted):
    try:
        header, devices, expected = parse(reference)
    except ValueError as error:
        return "INVALID", "reference input, " + str(error)
    try:
        other, observed, actual = parse(extracted)
    except ValueError as error:
        return "INVALID", "extracted input, " + str(error)
    if header != other:
        return "INTERFACE", "check the subcircuit name and ordered pin list"
    if devices.keys() != observed.keys():
        return "DEVICE", "unpaired IDs " + ", ".join(sorted(devices.keys() ^ observed.keys()))
    differences = [d for d in devices if devices[d] != observed[d]]
    if differences:
        return "MODEL", "check the model on " + ", ".join(differences)
    opened = splits(expected, actual)
    merged = splits(actual, expected)
    if opened and merged:
        return "REWIRED", "split " + " / ".join(opened) + " and merged " + " / ".join(merged)
    if opened:
        return "OPEN", "split " + " / ".join(opened)
    if merged:
        return "SHORT", "merged " + " / ".join(merged)
    return "MATCH", "same models and connectivity under the lab assumptions"


def regression(as_csv):
    # Change one connection or line at a time. Add your own case here.
    cases = [
        ("control", REFERENCE, "MATCH"),
        ("drain_open", EXTRACTED, "OPEN"),
        ("gate_on_supply", REFERENCE.replace("MN1 Y A", "MN1 Y VDD"), "REWIRED"),
        ("wrong_model", REFERENCE.replace("NMOS", "PMOS"), "MODEL"),
        ("missing_nmos", REFERENCE.replace("MN1 Y A VSS VSS NMOS\n", ""), "DEVICE"),
        ("truncated", REFERENCE.split(".ENDS")[0], "INVALID"),
    ]
    passed = 0
    writer = csv.writer(sys.stdout, lineterminator="\n")
    if as_csv:
        writer.writerow(["case", "expected", "observed", "test", "evidence"])
    for name, data, expected in cases:
        observed, reason = compare(REFERENCE, data)
        passed += int(expected == observed)
        result = "PASS" if expected == observed else "FAIL"
        if as_csv:
            writer.writerow([name, expected, observed, result, reason])
        else:
            print(f"{name:17}  expected {expected:9}  got {observed:9}  {result}")
            print("  " + reason)
    if not as_csv:
        print(f"\n{passed}/{len(cases)} tests met their expected outcomes.")
        print("A test passes when the checker correctly recognizes the case.")
    return int(passed != len(cases))


def lesson():
    print("LVS lab 01  |  Why can two devices on each side still fail?")
    print("\nMOS order    device  drain  gate  source  body  model")
    print("\nReference schematic\n" + REFERENCE)
    print("\nExtracted connectivity (synthetic)\n" + EXTRACTED)
    print("\nFind the changed terminal. Which output connection is missing?")
    if not sys.stdin.isatty():
        print("Run in an interactive terminal to try the repair.")
        return 0
    try:
        answer = input("Enter the terminal as device.pin (D, G, S or B), or Enter for help > ")
        if answer.strip().upper() == "MN1.D":
            print("Correct. The NMOS drain is on N7.")
        else:
            print("Compare the first net after MN1 in each listing. That is MN1.D.")
        status, reason = compare(REFERENCE, EXTRACTED)
        print("\nBefore repair   " + status + "   " + reason)
        print("The reference connects both drains to Y. MN1.D is isolated on N7.")
        print("In a layout, trace the path from the drain contact to Y.")
        print("This evidence alone cannot distinguish a missing via from a metal gap.")
        for attempt in range(2):
            net = input("\nWhich net should replace N7 on MN1.D? > ").strip().upper()
            if not net or len(net.split()) != 1:
                print("Enter one net name from the schematic.")
                continue
            repaired = EXTRACTED.replace("MN1 N7 ", "MN1 " + net + " ")
            status, reason = compare(REFERENCE, repaired)
            print("After trial     " + status + "   " + reason)
            if status == "MATCH":
                print("You restored the shared output in memory. No files changed.")
                break
            print("Hint: look at the first net after MP1 in the reference.")
        else:
            print("The corrected line is MN1 Y A VSS VSS NMOS. Try again.")
            return 1
    except (EOFError, KeyboardInterrupt):
        print("\nPractice stopped. No files changed.")
        return 1
    print("\nNext, run python3 lvs_lab.py --batch to check all six cases.")
    return 0


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--batch", action="store_true", help="check the expected outcomes")
    mode.add_argument("--csv", action="store_true", help="print the regression table as CSV")
    mode.add_argument("--compare", nargs=2, metavar=("REFERENCE", "EXTRACTED"),
                      type=Path, help="read two small netlists in the teaching subset")
    args = parser.parse_args()
    if args.batch or args.csv:
        return regression(args.csv)
    if args.compare:
        try:
            status, reason = compare(*(path.read_text(encoding="utf-8") for path in args.compare))
        except (OSError, UnicodeError) as error:
            parser.error(str(error))
        print(status, reason)
        return 2 if status == "INVALID" else int(status != "MATCH")
    return lesson()


if __name__ == "__main__":
    sys.exit(main())
