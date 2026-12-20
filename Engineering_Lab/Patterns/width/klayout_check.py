"""Check Rahul's integer-grid rectangular pattern kit with the KLayout database API."""
import json
from pathlib import Path
try:
    import klayout.db as db
except ImportError:
    import pya as db


def require(ok, reason):
    if not ok:
        raise ValueError(reason)


def run(folder):
    job = json.loads((folder / 'job.json').read_text(encoding='utf-8'))
    require(job['format'] == 'rahul.qualification.1', 'Invalid job version')
    probe = job['probe']
    kind, cmp = probe['kind'], probe['cmp']
    require(kind in ('width', 'space', 'area', 'enclose') and cmp in ('<', '<='), 'Unsupported probe')
    require(type(probe['limit']) is int and 0 < probe['limit'] < 100000, 'Invalid threshold')
    d = probe['limit'] + int(cmp == '<=')
    ly = db.Layout()
    ly.read(str(folder / 'patterns.gds'))
    require(abs(ly.dbu - 0.001) < 1e-10, 'Expected 1 nm database units')
    cells = job['cells']
    require(0 < len(cells) == len({c['name'] for c in cells}) == ly.cells() <= 300, 'Invalid cell list')
    rows = []
    for item in cells:
        cell = ly.cell(item['name'])
        require(cell is not None and not list(cell.each_inst()), 'Expected a flat cell')
        regions = {}
        for idx in ly.layer_indices():
            shapes = cell.shapes(idx)
            if shapes.is_empty():
                continue
            info = ly.get_info(idx)
            key = f'{info.layer}/{info.datatype}'
            require(key in item['layers'], 'Unexpected layer in ' + cell.name)
            actual = []
            for obj in shapes.each():
                require(obj.is_box() or obj.is_polygon(), 'Expected a rectangle')
                box = obj.bbox()
                require(obj.is_box() or obj.polygon.area() == box.area(), 'Expected a filled box')
                actual.append([box.left, box.bottom, box.right, box.top])
            require(sorted(actual) == sorted(item['layers'][key]), 'Geometry differs in ' + cell.name)
            regions[key] = db.Region(shapes)
        require(regions.keys() == item['layers'].keys(), 'A layer is missing')
        m = regions['10/0']
        if kind == 'width':
            found = not m.width_check(d).is_empty()
        elif kind == 'space':
            found = not m.space_check(d).is_empty()
        elif kind == 'enclose':
            found = not m.enclosing_check(regions['11/0'], d).is_empty()
        else:
            found = any(poly.area() < d for poly in m.each())
        rows.append(dict(id=cell.name, expected=item['expected'], observed=found))
    v = getattr(db, '__version__', None)
    if not v and hasattr(db, 'Application'):
        v = db.Application.instance().version()
    return dict(format='rahul.klayout.1', version=str(v or 'KLayout DB'), spec=job['spec'], rows=rows)


if __name__ == '__main__':
    root = Path(__file__).resolve().parent if '__file__' in globals() else Path.cwd()
    result = run(root)
    path = root / 'klayout-results.json'
    with path.open('x', encoding='utf-8') as stream:
        json.dump(result, stream, indent=2)
    print(len(result['rows']), 'cells checked.', sum(r['expected'] != r['observed'] for r in result['rows']), 'differences.')
    print(path)
