#!/usr/bin/env python3
"""Run fixed local controls only. Use trusted PATH, profiles and PDK installations."""
import base64, json, hashlib, math, os, re, shutil, subprocess, sys, tempfile, time, signal, argparse
from pathlib import Path
from xml.etree import ElementTree as ET
ASSETS='ewogICJib3VuZGFyeTE4MCI6ICJBQVlBQWdKWUFCd0JBZ2ZxQUF3QUVnQUFBQUFBQUFmcUFBd0FFZ0FBQUFBQUFBQU9BZ1pGUkVkRlgxTlZTVlJGQUJRREJUNUJpVGRMeHFmd09VUzRMNkNiV2xRQUhBVUNCK29BREFBU0FBQUFBQUFBQitvQURBQVNBQUFBQUFBQUFBZ0dCbEpKVEV3QUJBZ0FBQVlOQWdBREFBWU9BZ0FBQUN3UUEvLy8vMkQvLy85Z0FBQVI1UC8vLzJBQUFCSGtBQUFGVVAvLy8yQUFBQVZRLy8vL1lQLy8vMkFBQkJFQUFBUUlBQUFHRFFJQUFnQUdEZ0lBQUFBc0VBTUFBQUFBQUFBQUFBQUFFVVFBQUFBQUFBQVJSQUFBQkxBQUFBQUFBQUFFc0FBQUFBQUFBQUFBQUFRUkFBQUVDQUFBQmcwQ0FBVUFCZzRDQUFBQUxCQURBQUFDNVAvLy96Z0FBQU9ZLy8vL09BQUFBNWdBQUFnTUFBQUM1QUFBQ0F3QUFBTGsvLy8vT0FBRUVRQUFCQWdBQUFZTkFnQUZBQVlPQWdBQUFDd1FBd0FBQm56Ly8vODRBQUFITVAvLy96Z0FBQWN3QUFBSURBQUFCbndBQUFnTUFBQUdmUC8vL3pnQUJCRUFBQVFJQUFBR0RRSUFCUUFHRGdJQUFBQXNFQU1BQUFvVS8vLy9PQUFBQ3NqLy8vODRBQUFLeUFBQUNBd0FBQW9VQUFBSURBQUFDaFQvLy84NEFBUVJBQUFFQ0FBQUJnMENBQVVBQmc0Q0FBQUFMQkFEQUFBTnJQLy8vemdBQUE1Zy8vLy9PQUFBRG1BQUFBZ01BQUFOckFBQUNBd0FBQTJzLy8vL09BQUVFUUFBQkFnQUFBWU5BZ0FGQUFZT0FnQUFBQ3dRQXdBQUFtd0FBQWNjQUFBTzJBQUFCeHdBQUE3WUFBQUlEQUFBQW13QUFBZ01BQUFDYkFBQUJ4d0FCQkVBQUFRSUFBQUdEUUlBQ0FBR0RnSUFBQUFzRUFNQUFBRWlBQUFDQ0FBQUFjSUFBQUlJQUFBQndnQUFBcWdBQUFFaUFBQUNxQUFBQVNJQUFBSUlBQVFSQUFBRUNBQUFCZzBDQUFnQUJnNENBQUFBTEJBREFBQUV1Z0FBQWdnQUFBVmFBQUFDQ0FBQUJWb0FBQUtvQUFBRXVnQUFBcWdBQUFTNkFBQUNDQUFFRVFBQUJBZ0FBQVlOQWdBSUFBWU9BZ0FBQUN3UUF3QUFDRklBQUFJSUFBQUk4Z0FBQWdnQUFBanlBQUFDcUFBQUNGSUFBQUtvQUFBSVVnQUFBZ2dBQkJFQUFBUUlBQUFHRFFJQUNBQUdEZ0lBQUFBc0VBTUFBQXZxQUFBQ0NBQUFESW9BQUFJSUFBQU1pZ0FBQXFnQUFBdnFBQUFDcUFBQUMrb0FBQUlJQUFRUkFBQUVDQUFBQmcwQ0FBZ0FCZzRDQUFBQUxCQURBQUFQZ2dBQUFnZ0FBQkFpQUFBQ0NBQUFFQ0lBQUFLb0FBQVBnZ0FBQXFnQUFBK0NBQUFDQ0FBRUVRQUFCQWdBQUFZTkFnQUtBQVlPQWdBQUFDd1FBd0FBQU5MLy8vMXNBQUFDRXYvLy9Xd0FBQUlTQUFBQytBQUFBTklBQUFMNEFBQUEwdi8vL1d3QUJCRUFBQVFJQUFBR0RRSUFDZ0FHRGdJQUFBQXNFQU1BQUFScUFBQUJ1QUFBQmFvQUFBRzRBQUFGcWdBQUIwUUFBQVJxQUFBSFJBQUFCR29BQUFHNEFBUVJBQUFFQ0FBQUJnMENBQW9BQmc0Q0FBQUFMQkFEQUFBSUF2Ly8vV3dBQUFsQy8vLzliQUFBQ1VJQUFBTDRBQUFJQWdBQUF2Z0FBQWdDLy8vOWJBQUVFUUFBQkFnQUFBWU5BZ0FLQUFZT0FnQUFBQ3dRQXdBQUM1b0FBQUc0QUFBTTJnQUFBYmdBQUF6YUFBQUhSQUFBQzVvQUFBZEVBQUFMbWdBQUFiZ0FCQkVBQUFRSUFBQUdEUUlBQ2dBR0RnSUFBQUFzRUFNQUFBOHkvLy85YkFBQUVITC8vLzFzQUFBUWNnQUFBdmdBQUE4eUFBQUMrQUFBRHpMLy8vMXNBQVFSQUFBRUNBQUFCZzBDQUFvQUJnNENBQUFBTEJBRC8vLy9KUC8vL09BQUFCSWcvLy84NEFBQUVpRC8vLzV3Ly8vL0pQLy8vbkQvLy84ay8vLzg0QUFFRVFBQUJBZ0FBQVlOQWdBS0FBWU9BZ0FBQUN3UUEvLy8veVFBQUFaQUFBQVNJQUFBQmtBQUFCSWdBQUFIMFAvLy95UUFBQWZRLy8vL0pBQUFCa0FBQkJFQUFBUUlBQUFHRFFJQUN3QUdEZ0lBQUFBc0VBUC8vLytjQUFBR3BBQUFBR1FBQUFha0FBQUFaQUFBQjJ6Ly8vK2NBQUFIYlAvLy81d0FBQWFrQUFRUkFBQUVDQUFBQmcwQ0FBd0FCZzRDQUFBQUxCQUQvLy8vSkFBQUJrQUFBQURjQUFBR1FBQUFBTndBQUFsZy8vLy9KQUFBQ1dELy8vOGtBQUFHUUFBRUVRQUFCQWNBQUFRRUFBPT0iLAogICJib3VuZGFyeTE3OSI6ICJBQVlBQWdKWUFCd0JBZ2ZxQUF3QUVnQUFBQUFBQUFmcUFBd0FFZ0FBQUFBQUFBQU9BZ1pGUkVkRlgxTlZTVlJGQUJRREJUNUJpVGRMeHFmd09VUzRMNkNiV2xRQUhBVUNCK29BREFBU0FBQUFBQUFBQitvQURBQVNBQUFBQUFBQUFBZ0dCbEpKVEV3QUJBZ0FBQVlOQWdBREFBWU9BZ0FBQUN3UUEvLy8vMkQvLy85Z0FBQVI0UC8vLzJBQUFCSGdBQUFGVVAvLy8yQUFBQVZRLy8vL1lQLy8vMkFBQkJFQUFBUUlBQUFHRFFJQUFnQUdEZ0lBQUFBc0VBTUFBQUFBQUFBQUFBQUFFVUFBQUFBQUFBQVJRQUFBQkxBQUFBQUFBQUFFc0FBQUFBQUFBQUFBQUFRUkFBQUVDQUFBQmcwQ0FBVUFCZzRDQUFBQUxCQURBQUFDNVAvLy96Z0FBQU9YLy8vL09BQUFBNWNBQUFnTUFBQUM1QUFBQ0F3QUFBTGsvLy8vT0FBRUVRQUFCQWdBQUFZTkFnQUZBQVlPQWdBQUFDd1FBd0FBQm52Ly8vODRBQUFITHYvLy96Z0FBQWN1QUFBSURBQUFCbnNBQUFnTUFBQUdlLy8vL3pnQUJCRUFBQVFJQUFBR0RRSUFCUUFHRGdJQUFBQXNFQU1BQUFvUy8vLy9PQUFBQ3NYLy8vODRBQUFLeFFBQUNBd0FBQW9TQUFBSURBQUFDaEwvLy84NEFBUVJBQUFFQ0FBQUJnMENBQVVBQmc0Q0FBQUFMQkFEQUFBTnFmLy8vemdBQUE1Yy8vLy9PQUFBRGx3QUFBZ01BQUFOcVFBQUNBd0FBQTJwLy8vL09BQUVFUUFBQkFnQUFBWU5BZ0FGQUFZT0FnQUFBQ3dRQXdBQUFtd0FBQWNjQUFBTzFBQUFCeHdBQUE3VUFBQUlEQUFBQW13QUFBZ01BQUFDYkFBQUJ4d0FCQkVBQUFRSUFBQUdEUUlBQ0FBR0RnSUFBQUFzRUFNQUFBRWlBQUFDQ0FBQUFjSUFBQUlJQUFBQndnQUFBcWdBQUFFaUFBQUNxQUFBQVNJQUFBSUlBQVFSQUFBRUNBQUFCZzBDQUFnQUJnNENBQUFBTEJBREFBQUV1UUFBQWdnQUFBVlpBQUFDQ0FBQUJWa0FBQUtvQUFBRXVRQUFBcWdBQUFTNUFBQUNDQUFFRVFBQUJBZ0FBQVlOQWdBSUFBWU9BZ0FBQUN3UUF3QUFDRkFBQUFJSUFBQUk4QUFBQWdnQUFBandBQUFDcUFBQUNGQUFBQUtvQUFBSVVBQUFBZ2dBQkJFQUFBUUlBQUFHRFFJQUNBQUdEZ0lBQUFBc0VBTUFBQXZuQUFBQ0NBQUFESWNBQUFJSUFBQU1od0FBQXFnQUFBdm5BQUFDcUFBQUMrY0FBQUlJQUFRUkFBQUVDQUFBQmcwQ0FBZ0FCZzRDQUFBQUxCQURBQUFQZmdBQUFnZ0FBQkFlQUFBQ0NBQUFFQjRBQUFLb0FBQVBmZ0FBQXFnQUFBOStBQUFDQ0FBRUVRQUFCQWdBQUFZTkFnQUtBQVlPQWdBQUFDd1FBd0FBQU5MLy8vMXNBQUFDRXYvLy9Xd0FBQUlTQUFBQytBQUFBTklBQUFMNEFBQUEwdi8vL1d3QUJCRUFBQVFJQUFBR0RRSUFDZ0FHRGdJQUFBQXNFQU1BQUFScEFBQUJ1QUFBQmFrQUFBRzRBQUFGcVFBQUIwUUFBQVJwQUFBSFJBQUFCR2tBQUFHNEFBUVJBQUFFQ0FBQUJnMENBQW9BQmc0Q0FBQUFMQkFEQUFBSUFQLy8vV3dBQUFsQS8vLzliQUFBQ1VBQUFBTDRBQUFJQUFBQUF2Z0FBQWdBLy8vOWJBQUVFUUFBQkFnQUFBWU5BZ0FLQUFZT0FnQUFBQ3dRQXdBQUM1Y0FBQUc0QUFBTTF3QUFBYmdBQUF6WEFBQUhSQUFBQzVjQUFBZEVBQUFMbHdBQUFiZ0FCQkVBQUFRSUFBQUdEUUlBQ2dBR0RnSUFBQUFzRUFNQUFBOHUvLy85YkFBQUVHNy8vLzFzQUFBUWJnQUFBdmdBQUE4dUFBQUMrQUFBRHk3Ly8vMXNBQVFSQUFBRUNBQUFCZzBDQUFvQUJnNENBQUFBTEJBRC8vLy9KUC8vL09BQUFCSWMvLy84NEFBQUVoei8vLzV3Ly8vL0pQLy8vbkQvLy84ay8vLzg0QUFFRVFBQUJBZ0FBQVlOQWdBS0FBWU9BZ0FBQUN3UUEvLy8veVFBQUFaQUFBQVNIQUFBQmtBQUFCSWNBQUFIMFAvLy95UUFBQWZRLy8vL0pBQUFCa0FBQkJFQUFBUUlBQUFHRFFJQUN3QUdEZ0lBQUFBc0VBUC8vLytjQUFBR3BBQUFBR1FBQUFha0FBQUFaQUFBQjJ6Ly8vK2NBQUFIYlAvLy81d0FBQWFrQUFRUkFBQUVDQUFBQmcwQ0FBd0FCZzRDQUFBQUxCQUQvLy8vSkFBQUJrQUFBQURjQUFBR1FBQUFBTndBQUFsZy8vLy9KQUFBQ1dELy8vOGtBQUFHUUFBRUVRQUFCQWNBQUFRRUFBPT0iCn0='
JOBS='controls inventory klayout magic netgen ngspice sky130 yosys openroad sky130-view gf180-view ihp-view'.split()
# Strict, flat record inventory. Counts stored shapes once in each definition.
PDK_MAP={
 'sky130-view':('sky130A',68,20,'sky130_fd_sc_hd'),
 'gf180-view':('gf180mcuD',34,0,'gf180mcu_fd_sc_mcu7t5v0'),
 'ihp-view':('ihp-sg13g2',8,0,'sg13g2_stdcell')}
def audit_stream(path,layer,purpose):
    import struct,collections
    need(0<path.stat().st_size<=33554432,'Use one uncompressed GDS up to 32 MiB.')
    raw=path.read_bytes()
    count=collections.Counter();cells=set();dbu=None;i=0;end=False;shape=None;cell=None;refs=0
    def real8(b):
        return (-1 if b[0]&128 else 1)*int.from_bytes(b[1:],'big')*16.0**((b[0]&127)-64)/2**56
    while i<len(raw):
        need(i+4<=len(raw),'Incomplete record header.')
        n,t,d=struct.unpack_from('>HBB',raw,i)
        need(n%2==0 and n>=4 and i+n<=len(raw),'Invalid record length.')
        v=raw[i+4:i+n];i+=n
        if t==3:
            need(len(v)==16 and d==5,'Malformed UNITS.');dbu=real8(v[8:])*1e9
        elif t==6:
            need(cell is None and v not in cells,'Duplicate or nested cell.');cell=v;cells.add(v)
        elif t==7:cell=None
        elif t in (8,9,45):
            need(cell and shape is None,'Geometry outside a cell.');shape=[None,None];coordinates=False
        elif t in (10,11):refs+=1
        elif shape is not None and t in (13,14,46):
            need(len(v)==2,'Malformed layer record.');shape[0 if t==13 else 1]=int.from_bytes(v,'big')
        elif t==16 and shape is not None:coordinates=len(v)>=16 and len(v)%8==0
        elif t==17 and shape is not None:
            need(None not in shape and coordinates,'Geometry without complete layer or coordinates.')
            count[tuple(shape)]+=1;shape=None
        elif t==4:end=True;break
    need(end and cell is None and shape is None and dbu and dbu>0 and cells,'Missing ENDLIB, cell or scale.')
    return dict(streamSha256=hashlib.sha256(raw).hexdigest(),dbuNm=round(dbu,9),definitions=len(cells),references=refs,
                shapes=sum(count.values()),drawingPair=f'{layer}/{purpose}',metal1=count[layer,purpose],
                otherMetal1={str(p):n for (l,p),n in count.items() if l==layer and p!=purpose})
def audit_views(job,root,record,path=None):
    variant,layer,purpose,library=PDK_MAP[job]
    if path is None:
        p=root if root.name==variant else root/variant
        ref=p/'libs.ref'
        candidates=[ref/library/'gds'/(library+'.gds'),ref/'gds'/library/(library+'.gds')]
        for folder in [ref/library/'gds',ref/'gds'/library]:
            if folder.is_dir():candidates.extend(sorted(folder.glob('*inv*.gds'))[:8])
        path=next((x for x in candidates if x.is_file() and x.stat().st_size<=33554432),None)
        if path is None:raise Skip('No supported '+variant+' standard-cell stream. Select your trusted GDS with the CLI --gds option.')
    record['variant']=variant;record['stream']=audit_stream(path,layer,purpose)
    need(record['stream']['metal1']>0,'No first-metal geometry at the documented drawing pair. Check layer purposes and stream selection.')
    record['status']='INFO'
    return 'Drawing pair present. Counts precede instance expansion. Check the process separately. Rill contacts and SG13G2 Metal1 both use 8/0.'


def inventory(root):
    out=[]
    for name in ['sky130A','sky130B','gf180mcuA','gf180mcuB','gf180mcuC','gf180mcuD','ihp-sg13g2','sg13g2']:
        folder=root/name if root.name!=name else root
        if not folder.is_dir():continue
        views=[]
        for suffix in ['libs.tech/magic/'+name+'.magicrc','libs.tech/netgen/'+name+'_setup.tcl','libs.tech/ngspice/sm141064.ngspice','libs.tech/ngspice/sky130.lib.spice','libs.tech/klayout','libs.tech/ngspice','libs.ref','libs.tech/xschem']:
            f=folder/suffix
            if f.is_dir():views.append([suffix,'folder'])
            elif f.is_file():
                h=hashlib.sha256()
                with f.open('rb') as buf:
                    for b in iter(lambda:buf.read(65536),b''):h.update(b)
                views.append([suffix,h.hexdigest()])
        out.append(dict(variant=name,views=views))
    return out
class Skip(Exception):pass
def need(v,reason):
    if not v:raise ValueError(reason)
def work(job,root,folder,record):
    def put(name,txt):
        (folder/name).write_text(txt,encoding='utf8')
    def get(name):
        return (folder/name).read_text(errors='replace')
    def run(name,*argv,allow_nonzero=False):
        exe=shutil.which(name)
        if not exe:raise Skip(name+' absent from PATH')
        t=time.monotonic();log=folder/'out.log'
        with log.open('wb') as w:
            p=subprocess.Popen([os.path.abspath(exe),*argv],stdout=w,stderr=subprocess.STDOUT,stdin=subprocess.DEVNULL,cwd=folder,start_new_session=True)
            try:rc=p.wait(timeout=40)
            except subprocess.TimeoutExpired:
                os.killpg(p.pid,signal.SIGKILL);p.wait();raise ValueError(name+' exceeded 40 s')
        with log.open('rb') as f:
            f.seek(max(0,log.stat().st_size-65536));s=f.read().decode(errors='replace')
        record['steps'].append(dict(tool=name,exit=rc,seconds=round(time.monotonic()-t,3),tail=s[-1600:]))
        need(rc==0 or allow_nonzero,name+' failed with status '+str(rc))
        return s
    if job=='inventory':
        record['tools']={k:bool(shutil.which(k)) for k in ['klayout','magic','netgen','ngspice','yosys','openroad','sta','bash','tclsh']}
        record['pdks']=inventory(root)
        record['status']='INFO'
        return 'Only detected paths and file hashes. A missing view may use another installation layout.'
    if job=='controls':
        put('summary.tcl','set n 0\nforeach x $argv {incr n $x}\nputs "total=$n"\n')
        put('check.sh','set -euo pipefail\ntclsh summary.tcl 98 74 532 425 713 | grep -Fx total=1842\n')
        need(run('bash','check.sh').strip()=='total=1842','Bash or Tcl arithmetic failed.')
        return 'Python launched Bash and Tcl. All five categories total 1,842.'
    if job=='klayout':
        if not shutil.which('klayout'):raise Skip('klayout absent from PATH')
        for name,expected in [('boundary180',False),('boundary179',True)]:
            (folder/'input.gds').write_bytes(base64.b64decode(json.loads(base64.b64decode(ASSETS))[name]))
            report=folder/'gate.lyrdb';report.unlink(missing_ok=True)
            put('gate.drc',DECK)
            run('klayout','-b','-r','gate.drc')
            db=ET.parse(report);rows=db.findall('.//items/item')
            need(bool(rows)==expected and all('GATE_L' in str(x.findtext('category')) for x in rows),name+' unexpected markers')
        return 'KLayout measured Rill channel width on the 180/179 nm pair. One rule only.'
    sky=root if root.name=='sky130A' else root/'sky130A'
    if job=='magic':
        rc=sky/'libs.tech/magic/sky130A.magicrc'
        if not rc.is_file():raise Skip('Set PDK_ROOT to a trusted folder containing sky130A/libs.tech/magic.')
        put('control.tcl','''load coupon
box values 0 0 1000 1000
paint metal1
drc check
drc catchup
puts "RILL_MAGIC [tech name] [drc list count total]"
quit -noprompt
''')
        s=run('magic','-dnull','-noconsole','-rcfile',str(rc.resolve()),'control.tcl')
        need(re.search(r'RILL_MAGIC\s+sky130\S*\s+\d+',s,re.I),'Missing sky130 technology or DRC count.')
        record['status']='REVIEW'
        return 'SKY130 paint and DRC returned a count. Inspect the log and confirm the loaded rules and painted metal.'
    if job=='netgen':
        src='.subckt TOP A B C\nR1 A B 1000\nR2 B C 2000\n.ends TOP\n'
        put('ref.spice',src);put('empty.tcl','# Bare resistor topology only\n')
        for i in [0,1]:
            put('layout.spice',src if not i else src.replace('.ends','R3 A C 4000\n.ends'))
            run('netgen','-batch','lvs','ref.spice TOP','layout.spice TOP','empty.tcl',f'lvs{i}.log')
            text=get(f'lvs{i}.log')
            good=bool(re.search(r'Circuits match uniquely|Netlists match uniquely',text,re.I))
            bad=bool(re.search(r'not match|mismatch|do not match|failed to match',text,re.I))
            record['steps'][-1]['comparison']=text[-850:]
            need((good and not bad) if i==0 else (bad and not good),'Review resistor control '+str(i))
        return 'The matched pair and an added-resistor error were distinguished.'
    if job in ('ngspice','sky130'):
        if job=='sky130':
            lib=sky/'libs.tech/ngspice/sky130.lib.spice'
            if not lib.is_file():raise Skip('No sky130A TT model library at PDK_ROOT.')
            need(not any(x in str(lib) for x in '\r\n"'),'Check model library path.')
            deck=f'''SKY130 TT NMOS sweep
.lib "{lib.resolve()}" tt
VD d 0 1.8
VG g 0 0
X1 d g 0 0 sky130_fd_pr__nfet_01v8 L=0.15 W=1
.dc VG 0 1.8 0.01
.measure dc i_on find i(VD) at=1.8
.measure dc i_off find i(VD) at=0
.end
'''
        else:deck='''Rill lumped RC
V1 in 0 pulse(0 1 1n 1p 1p 10n 25n)
R1 in out 1k
C1 out 0 1p
.tran 2p 8n
.measure tran t50 trig v(in) val=0.5 rise=1 targ v(out) val=0.5 rise=1
.end
'''
        put('test.spice',deck)
        s=run('ngspice','-n','-b','test.spice')
        def measure(key):
            match=re.search('(?im)^\\s*'+key+r'\s*=\s*([0-9.eE+-]+)',s);need(match,'No '+key+' measurement.')
            v=float(match[1]);need(math.isfinite(v),'Non-finite measurement.')
            record.setdefault('values',{})[key]=v;return v
        if job=='sky130':
            need(measure('i_on')<0 and abs(measure('i_on'))>abs(measure('i_off')),'Expected more drain current at 1.8 V.')
            return 'TT sweep produced a larger drain current magnitude at high gate bias. Values are in A.'
        need(abs(measure('t50')*1e9-math.log(2))<.015,'RC crossing outside ±15 ps.')
        return 'Transient crossing agrees with ln(2) × 1 ns to 15 ps. t50 is in seconds.'
    if job=='yosys':
        put('alu.v',RTL)
        run('yosys','-p','read_verilog alu.v; synth -top rill_alu; check -assert; write_json out.json')
        top=json.loads(get('out.json'))['modules']['rill_alu'];count=len(top['cells'])
        need(count>0 and len(top['ports']['y']['bits'])==16,'Unexpected mapped circuit.')
        return str(count)+' synthesized cells and a 16-bit output. Confirm function separately.'
    if job=='openroad':
        put('smoke.tcl','''read_lef mini.lef
read_verilog mini.v
link_design coupon
set block [ord::get_db_block]
puts "RILL_OPENROAD [$block getName] [llength [$block getInsts]]"
''')
        put('mini.v','module coupon(input a,output y); INV u1 (.A(a),.Y(y)); endmodule\n')
        put('mini.lef','''VERSION 5.8 ;
BUSBITCHARS "[]" ;
DIVIDERCHAR "/" ;
UNITS
 DATABASE MICRONS 1000 ;
END UNITS
LAYER M1
 TYPE ROUTING ;
 DIRECTION HORIZONTAL ;
 PITCH 0.4 ;
 WIDTH 0.2 ;
END M1
MACRO INV
 CLASS CORE ;
 ORIGIN 0 0 ;
 SIZE 2 BY 2 ;
 PIN A
  DIRECTION INPUT ;
  PORT
   LAYER M1 ;
   RECT 0 0 0.2 0.2 ;
  END
 END A
 PIN Y
  DIRECTION OUTPUT ;
  PORT
   LAYER M1 ;
   RECT 1.8 1.8 2 2 ;
  END
 END Y
END INV
END LIBRARY
''')
        s=run('openroad','-no_init','-exit','smoke.tcl')
        need('RILL_OPENROAD coupon 1' in s,'Expected one linked instance.')
        return 'A synthetic LEF cell linked to its Verilog instance. No placement or timing performed.'
    raise ValueError('Unknown job.')
DECK='''source("input.gds")
report("Rill core gate check", "gate.lyrdb")
gate = input(2, 0) & input(5, 0)
gate.width(0.180).output("GATE_L", "Channel dimension below 180 nm")
'''
RTL='''module rill_alu(input clk, input [15:0] a,b, input [1:0] op, output reg [15:0] y);
always @(posedge clk) begin
  case (op)
    0: y <= a + b;
    1: y <= a - b;
    2: y <= a ^ b;
    default: y <= a & b;
  endcase
end
endmodule
'''
def execute(job,root,path=None):
    row=dict(schema='rill-local/1',job=job,status='PASS',steps=[])
    try:
        if job in PDK_MAP:row['message']=audit_views(job,root,row,path)
        else:
            with tempfile.TemporaryDirectory(prefix='rill-') as td:row['message']=work(job,root,Path(td),row)
    except Skip as e:row.update(status='SKIP',message=str(e))
    except Exception as e:row.update(status='ERROR',message=str(e))
    return row
def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('job',choices=JOBS+['all']);p.add_argument('--pdk-root',type=Path,default=os.environ.get('PDK_ROOT',str(Path.home()/'.ciel')))
    p.add_argument('--gds',type=Path,help='One local standard-cell GDS for a selected PDK view check')
    a=p.parse_args();root=a.pdk_root.expanduser().absolute()
    if a.gds and a.job not in PDK_MAP:p.error('--gds requires a single PDK view check.')
    rows=[execute(k,root,a.gds) for k in (JOBS if a.job=='all' else [a.job])]
    print(json.dumps(rows if a.job=='all' else rows[0],indent=2))
    return 1 if any(r['status']=='ERROR' for r in rows) else 2 if any(r['status'] in ('SKIP','REVIEW') for r in rows) else 0
if __name__=='__main__':sys.exit(main())

