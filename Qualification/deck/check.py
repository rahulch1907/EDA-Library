"""Atlas fixture audit plus optional KLayout .lyrdb validation. Standard library only."""
import argparse
import csv
import hashlib
import itertools
import json
import math
from pathlib import Path
import re
import shutil
import struct
import subprocess
import sys
import tempfile
import xml.etree.ElementTree as ET

ROOT=Path(__file__).resolve().parent

def ensure(test, message):
    if not test:
        raise ValueError(message)

def decode(payload, layer_names):
    """Only handles the BOUNDARY + untranslated-axis SREF subset used by these fixtures."""
    cells={}
    refs={}
    i=0
    tags=[]
    while i<len(payload):
        size,tag,fmt=struct.unpack_from('>HBB',payload,i)
        ensure(size>=4 and size%2==0 and i+size<=len(payload),'bad GDS record')
        buf=payload[i+4:i+size]
        i+=size
        tags.append(tag)
        if tag==3:
            for part,target in [(buf[:8],1e-3),(buf[8:],1e-9)]:
                v=16**(part[0]-64)*int.from_bytes(part[1:],'big')/(1<<56)
                ensure(math.isclose(v,target,rel_tol=1e-12),'wrong units')
        elif tag==6:
            name=buf.rstrip(b'\0').decode('ascii')
            ensure(name not in cells and len(name)<=32,'invalid structure name')
            cells[name]=[]
            refs[name]=[]
        elif tag in (8,10):
            kind=tag
        elif tag==13:
            layer=layer_names[int.from_bytes(buf,'big')]
        elif tag==14:
            ensure(buf==b'\0\0','unmapped datatype')
        elif tag==18:
            child=buf.rstrip(b'\0').decode('ascii')
        elif tag==16:
            pts=[list(p) for p in struct.iter_unpack('>ii',buf)]
            if kind==8:
                ensure(pts[0]==pts[-1] and len(pts) in (5,9),'unexpected polygon')
                ensure(all((x==u)^(y==v) for (x,y),(u,v) in zip(pts,pts[1:])),'bad edge')
                cells[name].append([layer,pts[:-1]])
            else:
                ensure(len(pts)==1,'invalid reference')
                refs[name].append((child,*pts[0]))
    ensure(tags[:4]==[0,1,2,3] and tags[-1]==4,'invalid library envelope')
    return cells,refs

def geometric_checks(shapes):
    """A second, deliberately restricted model for the supplied separated boxes and U shapes."""
    area_limits={'M1':80000,'M2':120000}
    groups={}
    violations=set()
    def flag(key,bad):
        if bad: violations.add(key)
    def grow(b,x,y=None):
        y=x if y is None else y
        return b[0]-x,b[1]-y,b[2]+x,b[3]+y
    def clip(a,b):
        return max(a[0],b[0]),max(a[1],b[1]),min(a[2],b[2]),min(a[3],b[3])
    def width(a):
        return min(a[2]-a[0],a[3]-a[1])
    def cover(key,b,layers,n):
        target=grow(b,n)
        flag(key,not any(clip(target,a)==target for k in layers for a in groups.get(k,[])))
    for k,pts in shapes:
        xs,ys=zip(*pts)
        b=min(xs),min(ys),max(xs),max(ys)
        groups.setdefault(k,[]).append(b)
        area=abs(sum(a[0]*c[1]-a[1]*c[0] for a,c in zip(pts,pts[1:]+pts[:1])))//2
        if k in area_limits:
            flag(k+'_A',area<area_limits[k])
        if len(pts)==8:
            ensure(k in ('M1','M2'),'unexpected slot')
            flag(k+'_N',pts[4][0]-pts[3][0] < (240 if k=='M1' else 280))
        if k in ('CA','V1'):
            n=160 if k=='CA' else 200
            flag(k+'_BOX',b[2]-b[0]!=n or b[3]-b[1]!=n or area!=n*n)
    for k,w,s in [('NW',1200,900),('OD',300,320),('PO',160,200),('M1',200,220),('M2',240,260),
                  ('V1',0,220),('CA',0,180),('MIM',600,0),('RPO',260,0),('OP',1400,0)]:
        for a in groups.get(k,[]):
            flag(k+'_W',width(a)<w)
        for a,b in itertools.combinations(groups.get(k,[]),2):
            x,y,u,v=clip(a,b)
            flag(k+'_S',math.hypot(max(0,x-u),max(0,y-v))<s)
    for rid,k,mask,d in [('CA_BASE','CA',['PO','OD'],80),('CA_M1','CA',['M1'],60),
                         ('V1_M1','V1',['M1'],70),('V1_M2','V1',['M2'],85),
                         ('MIM_M1','MIM',['M1'],180),('MIM_M2','MIM',['M2'],120),
                         ('RPO_PO','RPO',['PO'],80),('OP_M2','OP',['M2'],320)]:
        for b in groups.get(k,[]): cover(rid,b,mask,d)
    for a,b in itertools.product(groups.get('MIM',[]),groups.get('V1',[])):
        flag('MIM_V1',width(clip(a,grow(b,250)))>0)
    for a,b in itertools.product(groups.get('NP',[]),groups.get('PP',[])):
        flag('IMP_X',width(clip(a,b))>0)
    for active in groups.get('OD',[]):
        for imp in ('NP','PP'):
            for marker in groups.get(imp,[]):
                intersection=clip(active,marker)
                if width(intersection)>=0: cover(imp+'_ENC',active,[imp],160)
                if width(intersection)>0 and imp=='PP': cover('PP_WELL',intersection,['NW'],320)
        for po in groups.get('PO',[]):
            gate=clip(active,po)
            if width(gate)<=0: continue
            flag('GATE_L',width(gate)<180)
            flag('OD_END',clip(active,grow(gate,220,0))!=grow(gate,220,0))
            flag('PO_END',clip(po,grow(gate,0,150))!=grow(gate,0,150))
            for oxide in groups.get('HVO',[]):
                if width(clip(gate,oxide))>=0:
                    flag('HV_L',width(gate)<320)
                    cover('HV_ENC',gate,['HVO'],160)
            for ca in groups.get('CA',[]):
                flag('CA_GATE',width(clip(gate,grow(ca,120)))>0)
    return violations

def audit():
    load=lambda f:json.loads((ROOT/f).read_text(encoding='utf8'))
    cards=load('catalog.json')
    preview=load('preview.json')
    manifest=load('manifest.json')
    ids=[row['id'] for row in cards]
    deck=(ROOT/'atlas.drc').read_text(encoding='utf8')
    with (ROOT/'layers.csv').open(encoding='utf8') as f:
        layers={int(r['layer']):r['name'] for r in csv.DictReader(f)}
    ensure(len(layers)==13 and all(f'{k.lower()} = input({n}, 0)' in deck for n,k in layers.items()),'layer map')
    ensure(len(ids)==len(set(ids))==40 and set(ids)==set(preview),'catalog count')
    ensure(sorted(re.findall(r'\.output\("([A-Z0-9_]+)"',deck))==sorted(ids),'DRC outputs')
    for card in cards:
        ensure(f'({card["expression"]}).output("{card["id"]}", "{card["title"]}")' in deck,card['id'])
    names={f'{r}_{s}.gds' for r in ids+['all'] for s in ('clean','boundary','fail')}
    ensure(len(names)==len(manifest) and {r['file'] for r in manifest}==names,'manifest coverage')
    for row in manifest:
        label=row['file']
        rid,variant=Path(label).stem.rsplit('_',1)
        combined=rid=='all'
        select=ids if combined else [rid]
        payload=(ROOT/'fixtures'/label).read_bytes()
        ensure(hashlib.sha256(payload).hexdigest()==row['sha256'],label+' changed')
        cells,refs=decode(payload,layers)
        top=row['top']
        ensure(len(cells)==len(select)+int(combined) and top in cells,label+' cell coverage')
        all_hits=set()
        for i,key in enumerate(select):
            cell=key+'_'+variant.upper()
            ensure(cells[cell]==preview[key][variant] and not refs[cell],label+' geometry mismatch')
            if combined:
                ensure(refs[top][i]==(cell,i%8*10000,i//8*10000),label+' placement mismatch')
            hits=geometric_checks(cells[cell])
            wanted={key} if variant=='fail' else set()
            ensure(hits==wanted,f'{label}: {cell} gave {hits}, expected {wanted}')
            all_hits.update(hits)
        if combined:
            ensure(len(refs[top])==len(select) and not cells[top],label+' assembly')
        ensure(all_hits==set(row['expected']),label+' inconsistent expected categories')
    print('Checked 40 rule mappings, 13 layers and all 123 GDS files with the fixture geometry model.')
    return manifest

def report_hits(path,top):
    root=ET.parse(path).getroot()
    ensure(root.tag=='report-database' and root.find('items') is not None,'missing marker table')
    ensure(root.findtext('top-cell')==top,'wrong report top')
    hits=set()
    for item in root.findall('items/item'):
        name=(item.findtext('category') or '').strip().strip("'"+chr(34))
        ensure(re.fullmatch('[A-Z0-9_]+',name),'unexpected marker category')
        hits.add(name)
    return hits

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    mode=parser.add_mutually_exclusive_group()
    mode.add_argument('--run',action='store_true',help='Run three aggregate GDS files in KLayout')
    mode.add_argument('--full',action='store_true',help='Run all 123 GDS files in KLayout')
    parser.add_argument('--klayout',default='klayout',help='KLayout executable')
    parser.add_argument('--out',type=Path,help='New report folder')
    args=parser.parse_args()
    manifest=audit()
    if not (args.run or args.full):
        print('No KLayout run requested. Use --run or --full for native execution.')
        return 0
    binary=shutil.which(args.klayout)
    ensure(binary,'KLayout executable unavailable. Use --klayout /path/to/klayout')
    if args.out:
        out=args.out.resolve()
        out.mkdir(parents=True,exist_ok=False)
    else:
        out=Path(tempfile.mkdtemp(prefix='atlas-',dir=ROOT))
    print('Run directory',out)
    results=[]
    for row in manifest:
        if not args.full and not row['file'].startswith('all_'): continue
        f=ROOT/'fixtures'/row['file']
        rdb=out/(f.stem+'.lyrdb')
        cmd=[binary,'-b','-r',str(ROOT/'atlas.drc'),'-rd','layout_file='+str(f),'-rd','report_file='+str(rdb)]
        result={'file':f.name,'expected':row['expected'],'passed':False}
        try:
            with (out/(f.stem+'.log')).open('wb') as log:
                run=subprocess.run(cmd,stdout=log,stderr=subprocess.STDOUT,cwd=ROOT,timeout=120)
            ensure(run.returncode==0,f'tool exit {run.returncode}')
            actual=report_hits(rdb,row['top'])
            result.update(actual=sorted(actual),passed=actual==set(row['expected']))
        except (ValueError,ET.ParseError,subprocess.TimeoutExpired,OSError) as exc:
            result['error']=str(exc)
        results.append(result)
        if not result['passed']: print('FAIL',result)
        (out/'summary.json').write_text(json.dumps(results,indent=2)+'\n',encoding='utf8')
    passed=sum(r['passed'] for r in results)
    print(f'{passed} / {len(results)} KLayout reports match their expected rule categories.')
    return 0 if passed==len(results) else 1

if __name__=='__main__':
    try:
        sys.exit(main())
    except (ValueError,OSError,struct.error,KeyError,IndexError) as error:
        sys.exit('Atlas check failed: '+str(error))
