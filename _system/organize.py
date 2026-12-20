#!/usr/bin/env python3
"""Offline package organiser for Rahul. Requires Python 3.9+ standard library.
Only the named archive and, on an explicit checkout, a fresh working file
are written. Packages are data. No package is executed or unpacked.
"""
import argparse
import csv
import hashlib
import io
import json
import os
from pathlib import Path
import re
import shutil
import stat
import sys
import tempfile
from datetime import datetime, timezone
from contextlib import contextmanager

ROOT = Path(__file__).resolve().parent.parent
META = ROOT / '_system'
INBOX = ROOT / '00_Inbox'
RECORDS = META / 'receipts'
GROUPS = {
 'LVS': ('01_LVS', 'Layout vs schematic', 'Netlists, comparison, connectivity, reduction and report checks'),
 'DRC': ('02_DRC', 'Design rules', 'Geometry, rule decks, markers, runsets and regressions'),
 'PEX': ('03_PEX', 'Parasitic extraction', 'RC networks, extracted netlists, SPEF and corner checks'),
 'REL': ('04_ESD_EMIR', 'ESD and EM/IR', 'Reliability, current density, IR drop and electrical checks'),
 'PDK': ('05_PDK', 'PDK development', 'Layer maps, device models, PCells and qualification'),
 'SIM': ('06_SPICE', 'Circuit simulation', 'SPICE, characterization, PVT and Monte Carlo'),
 'RTL': ('07_RTL_DV', 'RTL and verification', 'Verilog, testbenches, synthesis checks and formal verification'),
 'PD': ('08_Physical_Design', 'Physical design', 'OpenROAD, ICC2, Innovus and flow automation'),
 'STA': ('09_STA_PPA', 'Timing and PPA', 'Constraints, timing, power, area and experiment comparisons'),
 'UTIL': ('10_Utilities', 'Shared utilities', 'Reusable Python, Bash, Tcl and other helper scripts'),
 'ENV': ('11_Infrastructure', 'EDA infrastructure', 'WSL, Docker, tool inventory and environment checks'),
 'ML': ('12_AI_ML', 'ML for EDA', 'Features, models, datasets and reproducible experiments'),
 'DATA': ('13_Test_Data', 'Test data', 'GDS, SPICE pairs, golden reports and examples'),
 'DOC': ('14_References', 'References', 'Personal notes, public manuals and build instructions'),
 'MINE': ('90_My_Versions', 'My changes', 'Frozen copies of your edited scripts. Keep originals intact.'),
 'RUN': ('91_Run_Results', 'Selected results', 'Small reports, CSV exports and evidence from completed runs')
}
EXTS=set('zip py tcl sh bash csh tcsh pl rb awk ps1 txt md csv tsv json yaml yml toml ini cfg log rpt pdf html ipynb v sv vh svh vhd f sdc mk spice sp spi scs cir cdl lib lef def spef sdf gds gdsii oas drc lvs svrf pvl pxl rs lyx lyp lytech lym macro'.split())
PATTERN=re.compile(r'([A-Za-z]+)__([A-Za-z0-9][A-Za-z0-9-]{0,25})__([A-Za-z0-9][A-Za-z0-9-]{0,48})__v([0-9]{3,5})\.([A-Za-z0-9]{1,12})',re.I)
DEVICE=re.compile(r'(CON|NUL|PRN|AUX|COM[0-9]|LPT[0-9])$',re.I)
EXAMPLE='LVS__Calibre__ReportParser__v001.zip'

def decode(filename):
    m=PATTERN.fullmatch(filename)
    if not m:
        raise ValueError('expected e.g. ' + EXAMPLE)
    area,tool,name,version,ext=m.groups()
    area=area.upper()
    if area not in GROUPS or ext.lower() not in EXTS:
        raise ValueError('unknown area or extension, see START.html')
    if DEVICE.fullmatch(tool) or DEVICE.fullmatch(name) or not int(version):
        raise ValueError('use a regular name and versions from v001')
    version='v'+format(int(version),'03d')
    key='__'.join([area,tool,name,version])
    filename=key+'.'+ext.lower()
    return {'key':key,'area':area,'tool':tool,'name':name,'version':version,
            'path':'/'.join([GROUPS[area][0],tool,name,filename])}

def link(path):
    if path.is_symlink():
        return True
    try:
        return bool(getattr(path.lstat(),'st_file_attributes',0)&0x400)
    except FileNotFoundError:
        return False

def inside(root,relative):
    p=root
    for part in Path(relative).parts:
        if part in ('.','..') or '/' in part or '\\' in part or ':' in part:
            raise ValueError('unexpected path')
        p=p/part
        if link(p):
            raise ValueError('link or junction skipped: '+str(p))
    if not p.resolve().is_relative_to(root.resolve()):
        raise ValueError('outside archive')
    return p

def digest(path):
    h=hashlib.sha256()
    with path.open('rb') as f:
        for buf in iter(lambda:f.read(2**20),b''):
            h.update(buf)
    return h.hexdigest()

def replace_generated(path,text):
    # Only the two derived catalog files are regenerated.
    tmp=None
    try:
        with tempfile.NamedTemporaryFile(mode='w',encoding='utf-8',newline='',dir=META,delete=False) as f:
            tmp=Path(f.name)
            f.write(text)
            f.flush()
            os.fsync(f.fileno())
        os.replace(tmp,path)
    finally:
        if tmp and tmp.exists():
            tmp.unlink()

def ledger():
    entries={}
    for path in sorted(RECORDS.glob('*.json')):
        if link(path):
            raise ValueError('linked receipt')
        item=json.loads(path.read_text(encoding='utf-8'))
        d=decode(Path(item['path']).name)
        if (any(item[k]!=v for k,v in d.items()) or d['key'].lower()!=path.stem
                or not re.fullmatch('[a-f0-9]{64}',item['sha256'])):
            raise ValueError('invalid receipt '+path.name)
        inside(ROOT,item['path'])
        entries[path.stem]=item
    return entries

def catalog(items):
    rows=sorted(items.values(), key=lambda t: (t['path'].split('/')[0],t['tool'].lower(),t['name'].lower(),-int(t['version'][1:])))
    doc={'groups':GROUPS,'rows':rows,'exts':sorted(EXTS)}
    replace_generated(META/'catalog.js','window.ARCHIVE='+json.dumps(doc,ensure_ascii=True,separators=(',',':'))+';\n')
    out=io.StringIO(newline='')
    fields='key area tool name version path bytes sha256 added description source'.split()
    w=csv.DictWriter(out,fields)
    w.writeheader()
    w.writerows(rows)
    replace_generated(META/'Catalog.csv','\ufeff'+out.getvalue())

def validate(item):
    path=inside(ROOT,item['path'])
    if not path.is_file():
        return 'MISSING'
    if path.stat().st_size!=item['bytes'] or digest(path)!=item['sha256']:
        return 'CHANGED'
    return 'OK'

def copy_new(source,dest,sha):
    dest.parent.mkdir(parents=True,exist_ok=True)
    with source.open('rb') as src, dest.open('xb') as dst:
        shutil.copyfileobj(src,dst,2**20)
        dst.flush()
        os.fsync(dst.fileno())
    if digest(dest)!=sha:
        raise ValueError('copy verification failed, keep the original and inspect '+str(dest))

def accept(src,items,commit,description='',source='Inbox',date=''):
    if link(src) or not src.is_file() or not stat.S_ISREG(src.stat().st_mode):
        return 'SKIP','accepts ordinary files only'
    # Browser duplicate suffixes are compared by bytes, never by name alone.
    name=re.sub(r' \(\d+\)(?=\.[^.]+$)','',src.name)
    p=decode(name)
    key=p['key'].lower()
    size=src.stat().st_size
    if not size:
        return 'SKIP','empty input'
    sha=digest(src)
    dest=inside(ROOT,p['path'])
    if key in items:
        old=items[key]
        if old['sha256']==sha and Path(old['path']).name.lower()==name.lower() and validate(old)=='OK':
            return 'SAME','already stored and verified'
        return 'CONFLICT','this version already exists. Check the files or use a new version.'
    for item in items.values():
        if item['area']==p['area'] and item['tool'].lower()==p['tool'].lower():
            if item['tool']!=p['tool'] or (item['name'].lower()==p['name'].lower() and item['name']!=p['name']):
                return 'CONFLICT','match the tool and package capitalization already in the catalog'
    if dest.exists():
        if not dest.is_file() or size!=dest.stat().st_size or sha!=digest(dest):
            return 'CONFLICT','unregistered file is already at destination'
    if not commit:
        return 'PLAN',p['path']
    if not dest.exists():
        if shutil.disk_usage(ROOT).free < size + 16*1024*1024:
            return 'SKIP','insufficient free space'
        copy_new(src,dest,sha)
    if dest.stat().st_size!=size or digest(dest)!=sha:
        raise ValueError('verification failed')
    p.update(bytes=size,sha256=sha,added=date or datetime.now(timezone.utc).date().isoformat(),
             description=description or re.sub('([a-z])([A-Z])',r'\1 \2',p['name']).replace('-',' '),source=source)
    with (RECORDS/(key+'.json')).open('x',encoding='utf-8') as f:
        json.dump(p,f,indent=2,ensure_ascii=False)
        f.write('\n')
        f.flush()
        os.fsync(f.fileno())
    items[key]=p
    return 'ADDED',p['path']

@contextmanager
def lock():
    guard=META/'busy.lock'
    try:
        guard.mkdir()
    except FileExistsError:
        raise ValueError('archive is busy. For interrupted imports, see the recovery note in README.txt')
    try:
        yield
    finally:
        guard.rmdir()

def process(items,commit):
    errors=0
    files=sorted(INBOX.iterdir())
    if not files:
        print('Inbox empty. Copy a package into 00_Inbox first.')
    for f in files:
        try:
            result,message=accept(f,items,commit)
        except (ValueError,OSError) as error:
            result,message='SKIP',str(error)
        print(f'{result:9} {f.name}   {message}')
        errors+=int(result not in ('PLAN','ADDED','SAME'))
    if commit:
        catalog(items)
        print('Catalog refreshed. Originals remain in 00_Inbox. Reopen START.html.')
    else:
        print('Preview only. No files changed.')
    return int(errors>0)

def verify(items):
    issues=0
    if not items:
        print('No receipts found. Check the extracted folder.')
        return 1
    for p in items.values():
        try:
            result=validate(p)
        except OSError as e:
            result=str(e)
        issues+=int(result!='OK')
        print(result,p['path'])
    known={p['path'] for p in items.values()}
    for folder,_,_ in GROUPS.values():
        base=inside(ROOT,folder)
        if not base.is_dir():
            print('MISSING FOLDER',folder)
            issues+=1
            continue
        def onerror(e):
            raise e
        for parent,dirs,files in os.walk(base,onerror=onerror,followlinks=False):
            for d in dirs[:]:
                if link(Path(parent)/d):
                    dirs.remove(d)
                    print('LINK SKIPPED',d)
                    issues+=1
            for f in files:
                path=(Path(parent)/f).relative_to(ROOT).as_posix()
                if path not in known and f.lower() not in {'desktop.ini','thumbs.db','.ds_store'}:
                    print('UNTRACKED',path)
                    issues+=1
    print(f'{len(items)} registered files checked, {issues} issue(s).')
    return int(issues>0)

def checkout(items,key):
    # Only an explicit request in Rahul's own distribution may copy a package out.
    if os.environ.get('WSL_DISTRO_NAME')!='Ubuntu-USB' or sys.platform!='linux':
        raise ValueError('run checkout inside Ubuntu-USB')
    p=items.get(key.lower())
    if not p or validate(p)!='OK':
        raise ValueError('missing key or integrity check failed')
    drive=Path('/mnt/w')
    if not drive.is_mount() or not (drive/'WSL/Ubuntu/ext4.vhdx').is_file():
        raise ValueError('cannot confirm physical W: free space. No copy made.')
    if min(shutil.disk_usage(drive).free,shutil.disk_usage(Path.home()).free)<20*1024**3+p['bytes']:
        raise ValueError('checkout would leave under 20 GiB free. No copy made.')
    source=inside(ROOT,p['path'])
    dest=inside(Path.home(),Path('EDA_Automation/work')/p['area']/p['tool']/p['name']/p['version']/source.name)
    if dest.exists():
        if dest.is_file() and digest(dest)==p['sha256']:
            print('Already available',dest)
            return 0
        raise ValueError('working copy differs. Keep your edits. No copy made.')
    copy_new(source,dest,p['sha256'])
    print('Verified working copy:',dest)
    return 0

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action',choices=['preview','import','verify','refresh','checkout'])
    parser.add_argument('key',nargs='?')
    args=parser.parse_args()
    for s in ['00_Inbox','_system','_system/receipts']:
        if not inside(ROOT,s).is_dir():
            raise ValueError('extract the complete folder. Missing '+s)
    if args.action in ['import','refresh']:
        with lock():
            items=ledger()
            if args.action=='refresh':
                catalog(items)
                return 0
            return process(items,True)
    items=ledger()
    if args.action=='verify':
        return verify(items)
    if args.action=='checkout':
        return checkout(items,args.key or '')
    return process(items,False)

if __name__=='__main__':
    try:
        sys.exit(main())
    except (OSError,ValueError,TypeError,KeyError) as exc:
        print('Stopped:',exc,file=sys.stderr)
        sys.exit(2)
