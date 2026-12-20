"""Positive controls, injected violations and input integrity checks."""
import json
import subprocess
import sys
import unittest
from checker import ROOT, change_order, evaluate, fixture, read


def rows(data):
    return {r["check"]: r for r in evaluate(data)["rows"]}


class Controls(unittest.TestCase):
    def setUp(self):
        self.good = fixture(2)

    def test_stage_controls(self):
        residual = {
            "EM/CORE/V34/c1": ["MEAN", "RMS", "PEAK"],
            "IR/CORE": ["FLOOR"],
            "STACK/U/VGD": ["DURATION"],
            "STACK/U/VDS": ["PEAK"],
        }
        original = {
            "ESD/X_POS": ["WIRE", "CAPACITY"],
            "ESD/X_NEG": ["NO_ROUTE"],
            "RING/RA": ["ARC"],
            **residual,
        }
        for stage, reference in enumerate([original, residual, {}]):
            with self.subTest(stage=stage):
                result = rows(fixture(stage))
                actual = {k: r["issues"] for k, r in result.items() if r["issues"]}
                self.assertEqual(actual, reference)
                self.assertEqual(len(result), (22, 22, 23)[stage])

    def test_esd_direction_and_device_sequence(self):
        del self.good["esd"]["edges"]["AD"]
        found = rows(self.good)
        self.assertEqual(found["ESD/X_POS"]["issues"], ["NO_ROUTE"])
        self.assertEqual(found["ESD/X_NEG"]["issues"], [])
        self.assertEqual(found["ESD/X_NEG"]["evidence"]["candidates"][0]["path"], ["DA", "ND"])

    def test_esd_voltage_is_independent(self):
        self.good["esd"]["edges"]["AD"]["v0_mV"] += 257
        candidate = rows(self.good)["ESD/X_POS"]
        self.assertEqual(candidate["issues"], ["VOLTAGE"])
        self.assertAlmostEqual(candidate["evidence"]["candidates"][0]["V_mV"], 4701)

    def test_alternate_path(self):
        initial = fixture(0)
        edges = initial["esd"]["edges"]
        edges["ALT"] = dict(edges["AD"], max_mA=1200, wire_mohm=115)
        candidates = rows(initial)["ESD/X_POS"]["evidence"]["candidates"]
        self.assertEqual(len(candidates), 2)
        self.assertEqual(candidates[0]["issues"], [])
        self.assertEqual(candidates[0]["wire_mohm"], 385)
        self.assertEqual(candidates[0]["path"], ["PU", "PC", "ALT"])

    def test_wrap_and_net(self):
        self.good["rings"]["RD"]["contacts"]["D1"]["net"] = "AG"
        ring = rows(self.good)["RING/RD"]
        self.assertEqual(ring["issues"], ["BIAS", "ARC"])
        self.assertEqual(ring["evidence"]["arcs"][0]["worst_s_um"], 4)
        self.assertEqual(ring["evidence"]["arcs"][0]["radius_um"], 21)

    def test_open_ring(self):
        self.good["rings"]["RA"]["closed"] = False
        ring = rows(self.good)["RING/RA"]
        self.assertEqual(ring["issues"], ["OPEN"])
        self.assertEqual(ring["evidence"]["arcs"], [])

    def test_weighted_sharing(self):
        before, after = rows(fixture(0)), rows(self.good)
        branch = "EM/CORE/V34/c1"
        self.assertAlmostEqual(before[branch]["evidence"]["share"], 2 / 3)
        e = after[branch]["evidence"]
        self.assertAlmostEqual(e["share"], 0.4)
        self.assertAlmostEqual(e["mean_mA"], 485 * 0.4 / 15)
        self.assertAlmostEqual(e["rms_mA"], (30785 / 15)**0.5 * 0.4)
        self.assertAlmostEqual(e["peak_mA"], 42)

    def test_return_drop_and_off_mask(self):
        ir = rows(self.good)["IR/CORE"]["evidence"]
        self.assertAlmostEqual(ir["trace"]["WAKE"]["ground_mV"], 26.25)
        self.assertAlmostEqual(ir["margin_mV"], 6.75)
        self.assertFalse(ir["trace"]["OFF"]["on"])
        self.good["rails"]["CORE"]["groups"]["M4R"]["R_mohm"]["wire"] = 320
        self.assertEqual(rows(self.good)["IR/CORE"]["issues"], ["FLOOR"])

    def test_missing_cut(self):
        del self.good["rails"]["CORE"]["groups"]["V34"]["R_mohm"]["c3"]
        bad = rows(self.good)
        self.assertEqual(bad["EM/CORE/V34/c1"]["issues"], ["MEAN", "RMS", "PEAK"])
        self.assertAlmostEqual(bad["IR/CORE"]["evidence"]["margin_mV"], -5.85)

    def test_gate_counter_and_peak(self):
        self.good["windows"]["EXIT"]["GU"] = 800
        key = "STACK/U/VGD"
        self.assertEqual(rows(self.good)[key]["issues"], [])
        self.good["windows"]["WAKE"]["GU"] = 800
        self.assertEqual(rows(self.good)[key]["issues"], ["DURATION"])
        self.good["windows"]["EXIT"]["GU"] = 900
        self.assertEqual(rows(self.good)[key]["evidence"]["above_gate_ns"], 1)
        self.good["windows"]["WAKE"]["GU"] = 700
        self.assertEqual(rows(self.good)[key]["issues"], ["PEAK"])

    def test_guarded_changes(self):
        first = read(ROOT / "eco1.json")
        second = read(ROOT / "eco2.json")
        data = fixture(0)
        with self.assertRaises(ValueError):
            change_order(data, second)
        data["rings"]["RA"]["contacts"]["A4"]["net"] = "DG"
        with self.assertRaises(ValueError):
            change_order(data, first)
        self.assertNotIn("DA", data["esd"]["edges"])
        self.assertEqual(data["esd"]["edges"]["AD"]["wire_mohm"], 140)

    def test_coverage_and_bad_resistance(self):
        del self.good["esd"]["paths"]["X_NEG"]
        with self.assertRaises(ValueError):
            evaluate(self.good)
        bad = fixture(2)
        bad["rails"]["ADC"]["groups"]["V45"]["R_mohm"]["c1"] = 0
        with self.assertRaises(ValueError):
            evaluate(bad)

    def test_command_exit_codes(self):
        for stage, code in [(0, 1), (1, 1), (2, 0), (3, 2)]:
            run = subprocess.run([sys.executable, "-B", str(ROOT / "checker.py"),
                                  "--stage", str(stage), "--json"],
                                 capture_output=True, text=True)
            self.assertEqual(run.returncode, code)
            if stage < 3:
                self.assertEqual(len(json.loads(run.stdout)["failed"]), (7, 4, 0)[stage])


if __name__ == "__main__":
    unittest.main()
