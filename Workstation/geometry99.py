"""Measure real geometry via KLayout. Distances are in integer database units."""
import argparse, json, hashlib
from pathlib import Path
try:
    import klayout.db as db
except ImportError:
    import pya as db

def measure(path, other=None, layer="10/0", cut="11/0", rule="width", limit=100, top=None):
    def load(p):
        ly = db.Layout()
        ly.read(str(p))
        return ly
    def region(ly, name, pair):
        cell = ly.cell(name)
        ix = ly.find_layer(*map(int, pair.split('/')))
        if cell is None or ix is None:
            return db.Region()
        return db.Region(cell.begin_shapes_rec(ix)).merged()
    a = load(path)
    b = load(other) if other else None
    if b and abs(a.dbu - b.dbu) > 1e-12:
        raise ValueError("Use the same database units in both layouts")
    tops = {c.name for ly in [a,b] if ly for c in ly.top_cells()}
    if top:
        if top not in tops:
            raise ValueError("No such top cell")
        tops = {top}
    if limit <= 0 or len(layer.split('/')) != 2 or len(cut.split('/')) != 2:
        raise ValueError("Use positive limit and layer/datatype pairs")
    rows = []
    for name in sorted(tops):
        r = region(a, name, layer)
        if b:
            s = region(b, name, layer)
            added, removed = s-r, r-s
            state = "new" if a.cell(name) is None else "removed" if b.cell(name) is None else "common"
            rows.append(dict(cell=name, state=state, added=added.area(), removed=removed.area(),
                             xor=(r ^ s).area(), changed=state != "common" or not (r ^ s).is_empty()))
            continue
        if rule == 'enclose':
            vias = region(a, name, cut)
            count = sum(1 for p in vias.each() if not (db.Region(p).sized(limit)-r).is_empty())
            applicable = not vias.is_empty()
        else:
            applicable = not r.is_empty()
            if rule == 'width':
                count = r.width_check(limit).size()
            elif rule == 'space':
                count = r.space_check(limit).size()
            else:
                count = sum(p.area() < limit for p in r.each())
        rows.append(dict(cell=name, markers=count, flag=bool(count) if applicable else None))
    digest=hashlib.sha256()
    with Path(path).open('rb') as stream:
        for chunk in iter(lambda: stream.read(1048576), b''):
            digest.update(chunk)
    return dict(schema="geometry99", sha256=digest.hexdigest(), dbu_um=a.dbu, layer=layer, cut=cut, rule="xor" if b else rule, limit=limit, rows=rows)

if __name__ == '__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('path')
    p.add_argument('--other')
    p.add_argument('--layer',default='10/0')
    p.add_argument('--cut',default='11/0')
    p.add_argument('--top')
    p.add_argument('--rule',choices=['width','space','area','enclose'],default='width')
    p.add_argument('--limit',type=int,default=100)
    print(json.dumps(measure(**vars(p.parse_args())),indent=2))

