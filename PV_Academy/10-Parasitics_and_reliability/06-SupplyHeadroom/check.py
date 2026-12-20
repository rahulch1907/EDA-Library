"""Estimate static supply loss. Multiply current in mA by total series resistance in mΩ. Return voltage loss above the permitted µV limit."""
import json
import math
import sys
from pathlib import Path

EXAMPLE = {'current_ma': 20, 'route_mohm': 120, 'return_mohm': 55, 'allowed_uv': 3200}

def measure(current_ma, route_mohm, return_mohm, allowed_uv):
    if any(v < 0 or v > 99999 for v in (current_ma, route_mohm, return_mohm, allowed_uv,)):
        raise ValueError("Use fields from 0 to 99999")
    return max(0,current_ma*(route_mohm+return_mohm)-allowed_uv)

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
    return 'Result (µV) = ' + json.dumps(output, ensure_ascii=False, allow_nan=False)

if __name__ == "__main__":
    try:
        if len(sys.argv)!=2:
            raise ValueError("usage: python3 check.py input.json")
        print(solve(json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))))
    except (OSError, ValueError, IndexError, KeyError, TypeError, ArithmeticError) as exc:
        sys.exit("Check input: " + str(exc))
