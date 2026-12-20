from check import solve
import json
from pathlib import Path

def read(p):
    return Path(__file__).with_name(p).read_text(encoding="utf-8").strip()

for sample, expected in [("sample.json","expected.txt"),("corrected.json","alternate-expected.txt")]:
    assert solve(json.loads(read(sample))) == read(expected), sample
try:
    solve({})
except ValueError:
    pass
else:
    raise AssertionError("missing fields accepted")
print("OK - two examples and invalid input")
