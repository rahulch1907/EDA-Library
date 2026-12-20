"""Regenerate the fictional Atlas deck, cards and 1 nm GDSII test cases, Python 3.9+."""
import csv
import hashlib
import json
import struct
from pathlib import Path

ROOT = Path(__file__).resolve().parent
VARIANTS = ('clean','boundary','fail')
LAYERS = {
    'NW': (1,'N-well'), 'OD': (2,'Active diffusion'), 'NP': (3,'N implant'),
    'PP': (4,'P implant'), 'PO': (5,'Gate polysilicon'), 'HVO': (6,'Thick oxide marker'),
    'RPO': (7,'Poly resistor body marker'), 'CA': (8,'Contact cut'),
    'M1': (10,'Lower routing metal'), 'V1': (11,'Intermetal via cut'),
    'M2': (12,'Upper routing metal'), 'MIM': (13,'Capacitor overlap marker'),
    'OP': (14,'Passivation opening')
}

def box(layer,x,y,w,h):
    assert w>0 and h>0
    return [layer, [[x,y],[x,y+h],[x+w,y+h],[x+w,y]]]

def notch(layer,g):
    return [[layer, [[0,0],[0,1300],[600,1300],[600,600],[600+g,600],
                     [600+g,1300],[1200+g,1300],[1200+g,0]]]]

def transistor(w=260,extension=240,reach=420,hv=False,halo=250):
    shapes=[box('OD',0,0,reach+w+750,660),box('PO',reach,-extension,w,660+2*extension)]
    if hv:
        shapes.append(box('HVO',reach-halo,-halo,w+2*halo,660+2*halo))
    return shapes

def cuts(key,delta=0,gap=None,lower=160,upper=160):
    c,lo,hi=(160,'OD','M1') if key=='CA' else (200,'M1','M2')
    span=2*c+gap if gap is not None else c+delta
    # Vary only the left landing edge. Deliberately keep the rest generous.
    out=[box(lo,-lower,-300,span+lower+300,c+600),
         box(hi,-upper,-330,span+upper+330,c+660),box(key,0,0,c+delta,c)]
    if gap is not None:
        out.append(box(key,c+gap,0,c,c))
    return out

def capacitor(w=900,lower=260,upper=240):
    return [box('M1',-lower,-300,w+lower+300,1500),
            box('M2',-upper,-280,w+upper+280,1460),box('MIM',0,0,w,900)]

def cap_via(g):
    return [box('M1',-300,-300,2200,1500),box('M2',-280,-280,2150,1460),
            box('MIM',0,0,900,900),box('V1',900+g,350,200,200)]

def data():
    cards,preview={},{}
    def add(id,category,title,expression,description,limit,probe,values,draw):
        assert id not in cards and len(values)==3
        cards[id]=dict(id=id,category=category,title=title,expression=expression,
                       description=description,limit=limit,probe=probe)
        preview[id]={s:draw(v) for s,v in zip(VARIANTS,values)}
    def minimum(id,category,title,expr,description,n,what,draw):
        add(id,category,title,expr,description,f'≥ {n} nm',
            f'{what} from {n+40} to {n}, then {n-1} nm. Only the last case should flag.',
            [n+40,n,n-1],draw)
    for key,title,category,w,s in [('NW','N-well','Wells and implants',1200,900),
                                    ('OD','Active','Wells and implants',300,320),
                                    ('PO','Poly','Transistors',160,200),
                                    ('M1','Metal 1','Routing',200,220),
                                    ('M2','Metal 2','Routing',240,260)]:
        l=key.lower()
        minimum(key+'_W',category,title+' width',f'{l}.width({w}.nm)',
                f'Measure the internal gap between opposing {key} edges. A narrow neck can fail even on a wide polygon.',
                w,f'Reduce the width of a 2400 nm long {key} strip',lambda d:[box(key,0,0,d,2400)])
        minimum(key+'_S',category,title+' isolation',f'{l}.isolated({s}.nm)',
                f'Check distinct merged {key} islands. A gap inside one island is a notch and escapes this check.',
                s,f'Close the gap between two 1600 nm {key} squares',
                lambda d:[box(key,0,0,1600,1600),box(key,1600+d,0,1600,1600)])
    for key,h,w,n in [('M1',200,400,240),('M2',240,500,280)]:
        area=(w*h)/1e6
        add(key+'_A','Routing',key+' island area',f'{key.lower()}.with_area(nil, {area:.3f}.um2)',
            'Flag tiny merged islands. The longest side changes while the short side stays on the legal width.',
            f'≥ {area:.3f} µm²',f'Keep height {h} nm and compare lengths {w+40}, {w} and {w-1} nm.',
            [w+40,w,w-1],lambda d:[box(key,0,0,d,h)])
        minimum(key+'_N','Routing',key+' notch',f'{key.lower()}.notch({n}.nm)',
                'Find inward gaps on one continuous U-shaped conductor. A split into two islands changes the applicable rule.',
                n,'Reduce the mouth of a 700 nm deep slot',lambda d:notch(key,d))
    for key,c,s in [('CA',160,180),('V1',200,220)]:
        l=key.lower()
        add(key+'_BOX','Contacts and vias',key+' fixed cut',
            f'{l} - {l}.rectangles.with_bbox_width({c}.nm).with_bbox_height({c}.nm)',
            'Check the merged cut outline. A long rectangle, a square of the wrong size and abutting cuts all fail.',
            f'Exactly {c} × {c} nm',f'Compare two legal {c} nm cuts, one legal cut and one {c+1} × {c} nm cut.',
            [0,1,2],lambda i:cuts(key,gap=s+100) if i==0 else cuts(key,delta=i-1))
        minimum(key+'_S','Contacts and vias',key+' cut spacing',f'{l}.isolated({s}.nm)',
                'Compare two distinct cuts on a common landing. The distance is edge to edge, independent of net name.',
                s,f'Reduce the gap between two {c} nm cuts',lambda d:cuts(key,gap=d))
    for key,land,expr,n,side in [('CA','base','(od | po)',80,'lower'),('CA','M1','m1',60,'upper'),
                                  ('V1','M1','m1',70,'lower'),('V1','M2','m2',85,'upper')]:
        desc='Use the union of active and poly as a geometric landing. Electrical isolation needs a separate connectivity check.' if land=='base' else f'The full expanded {key} must be covered by {land}. A missing landing also fails.'
        minimum(key+'_'+land.upper(),'Contacts and vias',f'{land.capitalize() if land=="base" else land} enclosure of {key}',
                f'{key.lower()}.sized({n}.nm) - {expr}',desc,n,f'Reduce only the left {land} margin',
                lambda d:cuts(key,**{side:d}))
    minimum('GATE_L','Transistors','Core channel length','gate.width(180.nm)',
            'Use the narrow dimension of the poly and active intersection. This model assumes a vertical gate and a longer channel width.',
            180,'Reduce the poly span across 660 nm active',lambda d:transistor(w=d))
    minimum('HV_L','Transistors','Thick oxide channel length','hv_gate.width(320.nm)',
            'A gate touching the HVO marker must satisfy the stricter limit as well as the core limit.',
            320,'Shorten the marked channel',lambda d:transistor(w=d,hv=True))
    minimum('HV_ENC','Transistors','Oxide marker enclosure','hv_gate.sized(160.nm) - hvo',
            'Require full marker coverage around any gate selected by contact with HVO. A completely absent marker needs schematic review.',
            160,'Reduce the HVO halo',lambda d:transistor(w=400,hv=True,halo=d))
    minimum('PO_END','Transistors','Poly endcap','gate.sized(0.nm, 150.nm) - po',
            'Extend the gate vertically and find material missing from poly at the field edge. Horizontal devices require a rotated check.',
            150,'Retract both ends of a vertical poly stripe',lambda d:transistor(extension=d))
    minimum('OD_END','Transistors','Diffusion beyond gate','gate.sized(220.nm, 0.nm) - od',
            'Check active coverage at both source and drain ends along the horizontal current direction.',
            220,'Reduce only the left diffusion reach',lambda d:transistor(reach=d))
    minimum('CA_GATE','Contacts and vias','Contact to gate keepout','ca.sized(120.nm) & gate',
            'Overlap of expanded contact and channel is forbidden. The square-corner halo includes diagonal corners.',
            120,'Move the contact toward the right gate edge',
            lambda d:transistor()+[box('CA',680+d,240,160,160),box('M1',680+d-100,140,360,360)])
    minimum('PP_WELL','Wells and implants','P-active well enclosure','(od & pp).sized(320.nm) - nw',
            'Assume every PP-covered active area is a PMOS diffusion. Substrate taps need a separate recognition layer in a real process.',
            320,'Reduce the well margin on the left',
            lambda d:[box('OD',0,0,900,800),box('PP',-250,-250,1400,1300),box('NW',-d,-450,900+d+500,1750)])
    for imp in ['NP','PP']:
        minimum(imp+'_ENC','Wells and implants',imp+' enclosure of active',
                f'od.interacting({imp.lower()}).sized(160.nm) - {imp.lower()}',
                f'Once {imp} touches a diffusion island it must cover its expanded outline. Unmarked active is allowed in this partial process.',
                160,f'Reduce the left {imp} extension',
                lambda d:[box('OD',0,0,900,800),box(imp,-d,-200,900+d+250,1200)]+([box('NW',-500,-500,1900,1800)] if imp=='PP' else []))
    add('IMP_X','Wells and implants','Opposite implant overlap','np & pp',
        'Report positive area common to both implant masks. Coincident boundary edges alone are permitted.',
        'No shared area','Compare a 40 nm gap, edge contact and 1 nm of overlap.',[40,0,-1],
        lambda g:[box('NP',0,0,600,600),box('PP',600+g,0,600,600)])
    minimum('MIM_W','Analog and pads','Capacitor plate width','mim.width(600.nm)',
            'Check the dielectric marker before using it to define the intended plate footprint.',
            600,'Reduce the shorter side of a marked capacitor',lambda d:capacitor(w=d))
    for plate,n,side in [('M1',180,'lower'),('M2',120,'upper')]:
        minimum('MIM_'+plate,'Analog and pads',plate+' plate enclosure',f'mim.sized({n}.nm) - {plate.lower()}',
                f'Require {plate} beneath the expanded marker everywhere. The two capacitor plates have different margins.',
                n,f'Reduce the left {plate} overhang',lambda d:capacitor(**{side:d}))
    minimum('MIM_V1','Analog and pads','Via to capacitor keepout','v1.sized(250.nm) & mim',
            'Keep vias outside the capacitor dielectric and its square-corner guard band. Connectivity of the plates is outside this check.',
            250,'Move the via toward the right capacitor edge',cap_via)
    minimum('RPO_W','Analog and pads','Poly resistor body width','rpo.width(260.nm)',
            'The marker selects the resistive section of poly. Body width influences the number of squares.',
            260,'Reduce the marker width on a broad poly strip',
            lambda d:[box('PO',-300,-300,1000,1900),box('RPO',0,0,d,1200)])
    minimum('RPO_PO','Analog and pads','Poly resistor coverage','rpo.sized(80.nm) - po',
            'Check poly continuity across the marked resistor body plus its margin. A contact model is needed for resistance extraction.',
            80,'Trim the left poly margin',lambda d:[box('PO',-d,-200,600+d,1600),box('RPO',0,0,360,1200)])
    minimum('OP_W','Analog and pads','Pad window width','op.width(1400.nm)',
            'Check the narrow side of a passivation opening before testing underlying top-metal coverage.',
            1400,'Reduce the opening width',lambda d:[box('M2',-500,-500,2600,3200),box('OP',0,0,d,2100)])
    minimum('OP_M2','Analog and pads','Pad metal surround','op.sized(320.nm) - m2',
            'Check metal under the complete opening and surrounding border. This exercise omits pad stress and bond-wire rules.',
            320,'Trim the left pad metal',lambda d:[box('M2',-d,-500,d+2200,3200),box('OP',0,0,1600,2100)])
    return list(cards.values()),preview

def deck(rows):
    lines=['# Atlas 1.0 | Synthetic planar two-metal teaching process | KLayout DRC',
           '# Use -rd layout_file=... -rd report_file=... with the batch executable.',
           'source($layout_file || "fixtures/all_fail.gds")',
           'report("Atlas 1.0 training checks", $report_file || "atlas.lyrdb")',
           '', '# Drawn layer map']
    for key,(layer,desc) in LAYERS.items():
        lines.append(f'{key.lower()} = input({layer}, 0)   # {desc}')
    lines+=['','# Gate recognition assumes vertical poly strips.',
            'gate = od & po','hv_gate = gate.interacting(hvo)']
    for group in dict.fromkeys(r['category'] for r in rows):
        lines.extend(['', '# '+group])
        for r in rows:
            if r['category']==group:
                lines.append(f'({r["expression"]}).output("{r["id"]}", "{r["title"]}")')
    return '\n'.join(lines)+'\n'

def rec(tag,fmt=0,data=b''):
    if len(data)%2: data+=b'\x00'
    return struct.pack('>HBB',len(data)+4,tag,fmt)+data

def real8(v):
    exponent=64
    while v<1/16: v*=16; exponent-=1
    while v>=1: v/=16; exponent+=1
    return bytes([exponent])+int(round(v*(1<<56))).to_bytes(7,'big')

def stream(cells,top):
    stamp=struct.pack('>12h',*([2026,12,18,0,0,0]*2))
    chunks=[rec(0,2,struct.pack('>h',600)),rec(1,2,stamp),rec(2,6,b'ATLAS'),
            rec(3,5,real8(0.001)+real8(1e-9))]
    for name,shapes in cells.items():
        chunks.extend([rec(5,2,stamp),rec(6,6,name.encode('ascii'))])
        for key,pts in shapes:
            xy=b''.join(struct.pack('>ii',*point) for point in pts+[pts[0]])
            chunks.extend([rec(8),rec(13,2,struct.pack('>h',LAYERS[key][0])),rec(14,2,b'\0\0'),
                           rec(16,3,xy),rec(17)])
        chunks.append(rec(7))
    if len(cells)>1:
        chunks.extend([rec(5,2,stamp),rec(6,6,top.encode('ascii'))])
        for i,name in enumerate(cells):
            chunks.extend([rec(10),rec(18,6,name.encode('ascii')),
                           rec(16,3,struct.pack('>ii',(i%8)*10000,(i//8)*10000)),rec(17)])
        chunks.append(rec(7))
    return b''.join(chunks+[rec(4)])

def build(root):
    cards,preview=data()
    (root/'fixtures').mkdir(exist_ok=True,parents=True)
    (root/'atlas.drc').write_text(deck(cards),encoding='utf8')
    (root/'catalog.json').write_text(json.dumps(cards,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    (root/'preview.json').write_text(json.dumps(preview,separators=(',',':'))+'\n',encoding='utf8')
    with (root/'layers.csv').open('w',newline='',encoding='utf8') as f:
        writer=csv.writer(f)
        writer.writerow(['name','layer','datatype','purpose'])
        for key,(layer,desc) in LAYERS.items(): writer.writerow([key,layer,0,desc])
    records=[]
    def save(name,cells,top,expected):
        payload=stream(cells,top)
        (root/'fixtures'/name).write_bytes(payload)
        records.append(dict(file=name,top=top,expected=expected,sha256=hashlib.sha256(payload).hexdigest()))
    for variant in VARIANTS:
        all_cells={}
        for rid,fixtures in preview.items():
            name=rid+'_'+variant.upper()
            all_cells[name]=fixtures[variant]
            save(rid+'_'+variant+'.gds',{name:fixtures[variant]},name,[rid] if variant=='fail' else [])
        save('all_'+variant+'.gds',all_cells,'ATLAS_'+variant.upper(),list(preview) if variant=='fail' else [])
    (root/'manifest.json').write_text(json.dumps(records,indent=2)+'\n',encoding='utf8')
    print(f'Built {len(cards)} rules, {len(records)-3} one-rule fixtures and 3 hierarchical layouts.')

if __name__=='__main__':
    build(ROOT)
