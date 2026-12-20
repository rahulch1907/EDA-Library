"""Python 3 starter. Work on a copy, in the folder containing input.json."""
import json
from pathlib import Path
here = Path(__file__).resolve().parent

def solve(case):
    # Implement the contract in input.json for one input. Return the named fields.
    raise NotImplementedError("Implement solve(case) first")

if __name__ == "__main__":
    assignment = json.loads((here / "input.json").read_text(encoding="utf-8"))
    results = {row["id"]: solve(row["input"]) for row in assignment["cases"]}
    (here / "output.json").write_text(
        json.dumps(results, indent=2, allow_nan=False) + "\n", encoding="utf-8")

