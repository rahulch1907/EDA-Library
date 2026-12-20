"""Recover overlap-adjusted diffusion area. Find union area of two drain rectangles minus reported target. Overlap is already in square nm."""
import json
import math
import sys
from pathlib import Path

EXAMPLE = {'rect_w': 120, 'rect_h': 80, 'extra_w': 40, 'extra_h': 50, 'overlap': 400, 'target': 11000}

def measure(rect_w, rect_h, extra_w, extra_h, overlap, target):
    if any(v < 0 or v > 99999 for v in (rect_w, rect_h, extra_w, extra_h, overlap, target,)):
        raise ValueError("Use fields from 0 to 99999")
    return rect_w*rect_h+extra_w*extra_h-overlap-target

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
    return 'Result (nm²) = ' + json.dumps(output, ensure_ascii=False, allow_nan=False)

if __name__ == "__main__":
    try:
        if len(sys.argv)!=2:
            raise ValueError("usage: python3 check.py input.json")
        print(solve(json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))))
    except (OSError, ValueError, IndexError, KeyError, TypeError, ArithmeticError) as exc:
        sys.exit("Check input: " + str(exc))
