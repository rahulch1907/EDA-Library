"""Run with python3 -B -m unittest -v test_triage from this folder."""
import json
from pathlib import Path
import subprocess
import sys
import unittest

import triage as t


def text(name):
    return (t.BASE / name).read_text(encoding="utf-8")


REFERENCE = text("reference.cdl")
CLEAN = text("clean.cdl")
DIRTY = text("dirty.cdl")
FIXED = text("fixed.cdl")
RULES = t.load_waivers(json.loads(text("waivers.json")))


class Workshop(unittest.TestCase):
    def check(self, layout, trace=None):
        return t.audit(REFERENCE, layout, RULES, trace)

    def test_baseline_and_independent_repair(self):
        for layout in (CLEAN, FIXED):
            report = self.check(layout)
            self.assertEqual((report["reference_leaves"], report["layout_leaves"]), (25, 26))
            self.assertEqual(report["issues"], [])
            self.assertEqual([w["id"] for w in report["waived"]], ["W17"])

    def test_dirty_distribution(self):
        report = self.check(DIRTY)
        self.assertEqual(report["by_type"], {"terminal": 10, "parameter": 4, "extra": 5})
        self.assertEqual(report["affected_paths"], 15)
        self.assertEqual(report["waived"], [])
        self.assertEqual(report["layout_leaves"], 30)

    def test_wrong_ancestor_binding(self):
        trace = self.check(DIRTY, "SENSE/XE/XM/MREAD")["trace"]
        self.assertEqual([x["bound"]["NB"] for x in trace["reference"]["ancestors"]], ["BE", "BE"])
        self.assertEqual([x["bound"]["NB"] for x in trace["layout"]["ancestors"]], ["BE", "RET"])
        self.assertEqual(trace["layout"]["nets"]["S"], "SENSE/XE/XM/SNS")

    def test_adapter_keeps_raw_paths(self):
        trace = self.check(CLEAN, "SENSE/XW/XP/XVAR/CV")["trace"]
        self.assertEqual(trace["layout"]["raw_path"], "SENSE/XW/XP/XAD/XVAR/CV")
        self.assertEqual(trace["layout"]["nets"], {"G": "TW", "W": "WP"})
        self.assertEqual(trace["reference"]["si"], trace["layout"]["si"])

    def test_bad_adapter_is_visible(self):
        swapped = CLEAN.replace("XAD OUT T SUB", "XAD T OUT SUB")
        self.assertEqual(self.check(swapped)["by_type"], {"terminal": 12})
        malformed = CLEAN.replace("XVAR G W B VC", "XVAR G G B VC")
        with self.assertRaisesRegex(ValueError, "permutation"):
            self.check(malformed)

    def test_resistor_inclusive_edges_and_just_outside(self):
        for value, expected_count in (("1980", 0), ("2020", 0), ("1979.99", 4), ("2020.01", 4)):
            changed = CLEAN.replace("RSET SNS RET 2000", f"RSET SNS RET {value}")
            self.assertEqual(len(self.check(changed)["issues"]), expected_count)

    def test_waiver_scope_is_exact(self):
        for old, new in [("MEDGE RET RET", "MEDGE RET CLK"), ("MEDGE", "MEDGEX"),
                         ("EDGE_FILL", "OTHER"), ("W=1u", "W=1.1u")]:
            result = self.check(CLEAN.replace(old, new))
            self.assertEqual(result["by_type"], {"extra": 1})
            self.assertEqual(result["waived"], [])
        self.assertEqual(t.audit(REFERENCE, CLEAN, {})["by_type"], {"extra": 1})

    def test_missing_and_model(self):
        missing = CLEAN.replace("DGUARD SUB HV DW", "")
        self.assertEqual(self.check(missing)["by_type"], {"missing": 1})
        model = CLEAN.replace("VNPN", "VOTHER")
        self.assertEqual(self.check(model)["by_type"], {"model": 4})

    def test_errors_never_return_a_partial_pass(self):
        for bad in [CLEAN.replace("XAD OUT T SUB", "XAD OUT T"),
                    CLEAN.replace("XAD OUT T SUB ADAPT", "XAD OUT T SUB UNKNOWN"),
                    CLEAN.replace("CV G W 3e-14", "CV G W 30meg"),
                    CLEAN.replace("DWS B W DW", "DWS B W DW\nDWS B W DW"),
                    CLEAN.replace("DWS B W DW", "XLOOP G W B VC"),
                    CLEAN.replace("MDRV OUT", "MDRV 0"),
                    CLEAN.replace("CV G W", ".include external\nCV G W"),
                    CLEAN.replace("SENSE WP WN", "SENSE WN WP"),
                    CLEAN.replace(".ends SENSE", "")]:
            with self.subTest(fragment=bad[:25]):
                with self.assertRaises(ValueError):
                    self.check(bad)

    def test_cli_and_bound_evidence(self):
        for case, status in (("clean", 0), ("dirty", 1), ("fixed", 0)):
            result = subprocess.run([sys.executable, "-B", str(t.BASE / "triage.py"),
                                     case, "--json", "--check-evidence"],
                                    capture_output=True, text=True, check=False)
            self.assertEqual(result.returncode, status, result.stderr)
            report = json.loads(result.stdout)
            record = json.loads(text("evidence/" + case + ".json"))
            profile = record["profiles"][0]
            self.assertEqual(len(report["issues"]), sum(profile["residual_by_field"].values()))
            self.assertTrue(report["evidence_inputs_checked"])

    def test_cli_quarantines_stale_evidence(self):
        result = subprocess.run([sys.executable, "-B", str(t.BASE / "triage.py"), "clean",
                                 "--layout", str(t.BASE / "fixed.cdl"), "--check-evidence"],
                                capture_output=True, text=True, check=False)
        self.assertEqual(result.returncode, 2)
        self.assertIn("quarantine", result.stderr)


if __name__ == "__main__":
    unittest.main()
