"""Offline regressions for the supplied Rill 180 practice fixtures."""
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from xml.etree import ElementTree as ET

from rill import checks, geometry, metal_gaps, spice, validate
from views import (BASE, compare_rects, compare_spice, display, load_json,
                   parse_models, read_gds, read_kit)


class Rill(unittest.TestCase):
    def setUp(self):
        self.kit = read_kit()
        self.tech, self.sym, self.rows, self.models = self.kit
        self.ref = load_json(BASE/"examples/n4.json")
        self.gds = (BASE/"examples/n4.gds").read_bytes()
        self.sp = (BASE/"examples/n4_extracted.sp").read_text(encoding="utf8")

    def row(self, **overrides):
        cfg = self.ref | overrides
        validate(cfg, self.kit)
        dev = self.sym["devices"][cfg["kind"]]
        shapes = geometry(cfg, dev)
        rules = self.tech["common"] | self.tech["revisions"][cfg["rev"]]
        return shapes, checks(shapes, rules, dev)

    def command(self, *args, code=0):
        run = subprocess.run([sys.executable, "-B", str(BASE/"rill.py"), *args],
                             cwd=BASE, capture_output=True, text=True)
        msg = run.stdout + run.stderr
        self.assertEqual(run.returncode, code, msg)
        return msg

    def test_default_export(self):
        shapes, issues = self.row()
        self.assertEqual(issues, [])
        self.assertEqual(len(shapes), 21)
        self.assertIn(("OD",0,0,4420,1200),shapes)
        self.assertIn(("CA",3970,520,4130,680),shapes)
        observed = read_gds(self.gds,self.tech)
        self.assertEqual(compare_rects(shapes, observed), [])
        self.assertEqual(compare_spice(self.sp,self.ref), [])
        self.assertEqual(compare_spice(spice(self.ref),self.ref), [])

    def test_all_models_and_limits(self):
        for kind in ("NMOS","PMOS","NHV","PHV"):
            minimum = 320 if kind.endswith("HV") else 180
            for rev, land in (("A",60),("B",90)):
                for nf in (1,4,12):
                    for delta in (-1,0,1):
                        with self.subTest(kind=kind, rev=rev, nf=nf, delta=delta):
                            _, issues = self.row(kind=kind, length=minimum+delta,
                                                 rev=rev, land=land, fingers=nf)
                            self.assertEqual(issues, [f"GATE_L [{i}]" for i in range(nf)]
                                             if delta < 0 else [])

    def test_land_and_metal(self):
        for rev, minimum in (("A",60),("B",90)):
            for land in (minimum-1,minimum,minimum+1):
                self.assertEqual(len(self.row(rev=rev,land=land)[1]),
                                 5 if land < minimum else 0)
        self.assertEqual(len(self.row(rev="B")[1]),5)
        pair = [(0,0,200,200),(440,0,640,200)]
        gap = metal_gaps(pair)[0][2]
        self.assertEqual(gap,240)
        self.assertGreaterEqual(gap,self.tech["revisions"]["A"]["M1_S"])
        self.assertLess(gap,self.tech["revisions"]["B"]["M1_S"])
        self.assertEqual(metal_gaps(pair+[(200,0,440,200)]), [])

    def test_other_rule_limits(self):
        self.assertEqual(self.row(width=599)[1],["OD_W [0]"])
        self.assertEqual(self.row(width=600)[1],[])
        self.assertEqual(self.row(rev="B",land=160, gap=520)[1],
                         [f"M1_S [{i},{i-1}]" for i in range(1,5)])
        for name, bad in (("width",True),("fingers",13),("fingers",0),("rev","C"),
                          ("length",1.5),("kind","N1"),("corner","fast")):
            with self.subTest(key=name,bad=bad), self.assertRaises(ValueError):
                validate(self.ref | {name:bad},self.kit)

    def test_spice_faults(self):
        for original, bad, diagnostic in (
                ("D G S B\n","S G D B\n","PORT_ORDER"),
                ("M1 D G S B","M1 D G N1 B","DIFFUSION M1"),
                ("M1 D G S B","M1 D N2 S B","GATE_NET M1"),
                ("M1 D G S B","M1 D G S G","BULK_NET M1"),
                ("NMOS","NHV","MODEL M1"),
                ("1200n","1201n","WIDTH M1"),("180n","179n","LENGTH M1")):
            with self.subTest(bad=bad):
                self.assertEqual(compare_spice(self.sp.replace(original,bad,1),self.ref),
                                 [diagnostic])
        self.assertEqual(compare_spice(self.sp,self.ref|{"fingers":5}),["FINGER_COUNT"])
        for bad in (".SUBCKT RILL D G S B\n.ENDS RILL", self.sp.replace("1200n","1.2u"),
                    self.sp.replace("M2 ","M1 ")):
            with self.assertRaises(ValueError):
                compare_spice(bad, self.ref)

    def test_unsupported_stream_and_missing_cut(self):
        for data in (b"", self.gds[:-4], self.gds+self.gds,
                     self.gds.replace(b"RILL",b"CELL",1),
                     self.gds.replace(bytes.fromhex("00060e020000"),
                                      bytes.fromhex("00060e020001"),1)):
            with self.assertRaises(ValueError):
                read_gds(data,self.tech)
        expected, _ = self.row()
        observed = read_gds(self.gds,self.tech)
        observed.remove(("CA",290,520,450,680))
        self.assertEqual(compare_rects(expected,observed),
                         ["MISSING ('CA', 290, 520, 450, 680) x1"])

    def test_library_and_map(self):
        self.assertEqual(set(self.models),{"tt","slow"})
        with self.assertRaisesRegex(ValueError,"DUPLICATE_MODEL"):
            parse_models(".lib x\n"+".model NMOS NMOS (LEVEL=1 VTO=0.4 KP=1u LAMBDA=0.1)\n"*2)
        with tempfile.TemporaryDirectory() as scratch:
            folder = Path(scratch)/"kit"
            shutil.copytree(BASE/"kit",folder)
            for name, before, after, diag in (
                    ("models.lib", "PHV PMOS", "XHV PMOS", "MODEL_SET"),
                    ("stream.csv", "BOUNDARY,11,0", "BOUNDARY,10,0", "STREAM_COLLISION"),
                    ("symbols.json", "per_finger_nm", "total_nm", "WIDTH_CONVENTION")):
                path = folder/name
                orig = path.read_text(encoding="utf8")
                path.write_text(orig.replace(before,after,1),encoding="utf8")
                with self.assertRaisesRegex(ValueError,diag):
                    read_kit(folder)
                path.write_text(orig,encoding="utf8")
        xml = ET.fromstring(display(self.rows))
        self.assertEqual(len(xml.findall("properties")),10)
        self.assertEqual(xml.findtext("properties/source"), "1/0@1")

    def test_cli(self):
        self.command("--gds","examples/n4.gds","--spice","examples/n4_extracted.sp")
        self.assertIn("5 differences",self.command("examples/dirty_land.json",code=1))
        self.assertIn("DIFFUSION M1",self.command("--spice","examples/dirty_open.sp",code=1))
        self.assertIn("PORT_ORDER",self.command("--spice","examples/dirty_order.sp",code=1))
        self.command("--gds","examples/n4.json",code=2)
        with tempfile.TemporaryDirectory() as tmp:
            target = Path(tmp)/"out"
            self.command("examples/p3.json","--out",target)
            self.assertEqual(load_json(target/"manifest.json")["total_width_nm"],3000)
            self.assertIn(".lib models.lib slow",(target/"op.cir").read_text(encoding="utf8"))
            self.assertEqual(len((target/"layout.csv").read_text().splitlines()),21)
            self.command("--out",target,code=2)


if __name__ == "__main__":
    unittest.main(verbosity=2)
