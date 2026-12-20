"""Measure eligible fill area. Subtract the union of keepouts and routed area outside keepouts. Return eligible area minus reported area."""
import json
import math
import sys
from pathlib import Path

EXAMPLE = {'window': 10000, 'keepout_a': 2200, 'keepout_b': 900, 'common': 300, 'routed': 3400, 'reported': 3500}

def measure(window, keepout_a, keepout_b, common, routed, reported):
    if any(v < 0 or v > 99999 for v in (window, keepout_a, keepout_b, common, routed, reported,)):
        raise ValueError("Use fields from 0 to 99999")
    return window-keepout_a-keepout_b+common-routed-reported

def validate(x, sample, level=0):
    if type(x) is not type(sample):
        raise ValueError("unexpected type")
    if type(x) is int and abs(x)>1_000_000_000:
        raise ValueError("integer out of range")
    if isinstance(x, str) and (not x.strip() or len(x)>200):
        raise ValueError("expected text of 1 to 200 characters")
    if isinstance(x, dict):
        if x.keys()!=sample.keys():
            raise ValueError("match the example fields")
        for key in x:
            validate(x[key],sample[key],level+1)
    if isinstance(x,list):
        if len(x)>500 or not x and level>1:
            raise ValueError("bad list length")
        if level>1 and len(x)!=len(sample):
            raise ValueError("match the example row width")
        for i, value in enumerate(x):
            validate(value, sample[i if level>1 else 0],level+1)

def solve(obj):
    validate(obj, EXAMPLE)
    output = measure(**obj)
    return 'Result (µm²) = ' + json.dumps(output, ensure_ascii=False, allow_nan=False)

if __name__ == "__main__":
    try:
        if len(sys.argv)!=2:
            raise ValueError("usage: python3 check.py input.json")
        print(solve(json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))))
    except (OSError, ValueError, IndexError, KeyError, TypeError, ArithmeticError) as exc:
        sys.exit("Check input: " + str(exc))
