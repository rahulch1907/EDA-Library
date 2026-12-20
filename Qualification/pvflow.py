#!/usr/bin/env python3
"""Local DRC/LVS batch runner. A manifest is executable code. Review before use."""
import argparse, concurrent.futures as cf, datetime, hashlib, json, os, re, shutil
import signal, subprocess, sys, threading, time, xml.etree.ElementTree as ET
from collections import Counter
from pathlib import Path

def encode(x): return json.dumps(x,sort_keys=True,separators=(',',':'),ensure_ascii=True)
def digest(data): return hashlib.sha256(data).hexdigest()
def check(ok,why):
    if not ok: raise ValueError(why)
def put(path,data):
    temp=path.with_suffix(path.suffix+'.part')
    temp.write_text(data+'\n',encoding='utf8')
    temp.replace(path)
def read(path): return json.loads(Path(path).read_text(encoding='utf8'))
def fhash(path):
    h=hashlib.sha256()
    with path.open('rb') as f:
        for b in iter(lambda:f.read(1024*1024),b''): h.update(b)
    return h.hexdigest()
def parse_report(text,patterns):
    # Every marker is supplied by the engineer for this exact tool and deck release.
    hits={k:bool(re.search(patterns[k],text,re.M)) for k in ['complete','clean','dirty','fatal']}
    if hits['fatal']: return 'ERROR','fatal marker'
    if not hits['complete']: return 'INCOMPLETE','completion marker missing'
    if hits['dirty']==hits['clean']: return 'INCOMPLETE','ambiguous or missing verdict'
    return ('CLEAN' if hits['clean'] else 'DIRTY'),'report classified'
def validate(doc):
    check(doc.get('schema')=='pvflow/1','Expected pvflow/1')
    check(isinstance(doc.get('cases'),list) and doc['cases'],'No cases')
    ids=set()
    for case in doc['cases']:
        name=case['id']
        check(re.fullmatch('[A-Za-z0-9][A-Za-z0-9_.-]{0,89}',name) and name.lower() not in ids,'Invalid or duplicate ID '+name)
        ids.add(name.lower())
        check(case['expect'] in ['CLEAN','DIRTY'],'Use CLEAN or DIRTY')
        check(case['mode'] in ['DRC','LVS'],'Unknown mode')
        p=doc['profiles'][case['profile']]
        check(p['tool'] in ('Calibre','Pegasus','ICV','Fixture'),'Unknown adapter')
        check(0<int(p['slots'])<=256 and 0<float(p['timeout'])<=604800,'Check slots or timeout')
        if p['tool']=='Fixture':
            check(case['observed'] in ('CLEAN','DIRTY','INCOMPLETE','ERROR'),'Unknown fixture')
            continue
        a=p['argv']
        check(isinstance(a,list) and len(a)>0 and all(type(s)==str and s for s in a),'Use a nonempty argv list')
        check(p.get('release') and p.get('release')!='REPLACE','Enter tool and deck release')
        report=Path(p['report'])
        check(not report.is_absolute() and '..' not in report.parts and report.name and report.name!='console.log','Use a fresh relative report')
        for k in ['complete','dirty','clean','fatal']:
            pat=p['patterns'][k]
            check(pat and 'REPLACE' not in pat and not re.search(pat,'',re.M),'Configure '+k+' regex for this release')
        need=['deck'] if p['tool']=='Calibre' else ['layout','deck']+(['source'] if case['mode']=='LVS' else [])
        check(all(k in case['files'] for k in need),'Missing named inputs')
        for k in need:
            check('{'+k+'}' in ' '.join(a),'Unused '+k+' input')
    return doc

def prepare(doc,folder,allow_missing=False):
    cache={}
    def fingerprint(path):
        if path not in cache:
            if path.is_file(): cache[path]=fhash(path)
            elif allow_missing: cache[path]='MISSING'
            else: raise FileNotFoundError(str(path))
        return cache[path]
    jobs=[]
    for i,c in enumerate(doc['cases']):
        p=doc['profiles'][c['profile']]
        args=[];pins={}
        if p['tool']!='Fixture':
            paths={k:(folder/v).resolve() for k,v in c['files'].items()}
            pins={k:fingerprint(f) for k,f in paths.items()}
            exe=shutil.which(p['argv'][0])
            if not exe and not allow_missing: raise FileNotFoundError(p['argv'][0])
            if exe: pins['_exe']=fingerprint(Path(exe))
            args=[exe or p['argv'][0]]+[s.format_map(dict(paths,top=c['top'],source_top=c.get('source_top',c['top']),id=c['id'])) for s in p['argv'][1:]]
        key=digest(encode([c,p,pins,args]).encode())
        jobs.append((i,c,p,key,args,pins))
    return jobs

def execute(job,out,resume,retries,slots):
    i,c,p,key,args,pins=job
    meta=dict(id=c['id'],mode=c['mode'],tool=p['tool'],profile=c['profile'],expect=c['expect'],key=key)
    if p['tool']=='Fixture':
        return dict(meta,verdict=c['observed'],reason='synthetic verdict',seconds=0,attempts=1,flaky=False)
    jobdir=out/c['id']
    jobdir.mkdir(exist_ok=True)
    result=jobdir/'result.json'
    if resume and result.is_file():
        old=read(result)
        if old.get('key')==key and old['verdict'] in ('CLEAN','DIRTY') and not old.get('flaky'):
            rp=jobdir/old['attempt']/p['report']
            if rp.is_file() and fhash(rp)==old.get('report_sha256'): return dict(old,cached=True)
    started=time.monotonic()
    for attempt in range(1,retries+2):
        temp=jobdir/('try-'+str(time.time_ns()))
        temp.mkdir()
        status='ERROR';reason='launch failed';rc=None;report_hash=''
        with slots[c['profile']], (temp/'console.log').open('wb') as log:
            try:
                proc=subprocess.Popen(args,cwd=temp,stdin=subprocess.DEVNULL,stdout=log,stderr=subprocess.STDOUT,start_new_session=True)
                try: rc=proc.wait(timeout=p['timeout'])
                except subprocess.TimeoutExpired:
                    if os.name=='posix':
                        try: os.killpg(proc.pid,signal.SIGKILL)
                        except ProcessLookupError: pass
                    else: proc.kill()
                    proc.wait();status='TIMEOUT';reason='deadline exceeded'
                if rc is not None:
                    report=temp/p['report']
                    if rc!=0: reason='nonzero exit'
                    elif not report.is_file() or temp.resolve() not in report.resolve().parents:
                        status,reason='INCOMPLETE','fresh local report missing'
                    elif report.stat().st_size>32*1024*1024:
                        status,reason='INCOMPLETE','use a summary under 32 MiB'
                    else:
                        data=report.read_bytes()
                        report_hash=digest(data)
                        status,reason=parse_report(data.decode('utf8','replace'),p['patterns'])
            except OSError as e: reason=str(e)
        row=dict(meta,verdict=status,reason=reason,exit=rc,attempt=temp.name,attempts=attempt,
                 seconds=round(time.monotonic()-started,4),report_sha256=report_hash,
                 flaky=attempt>1 and status in ('CLEAN','DIRTY'))
        put(temp/'audit.json',encode(dict(row,argv=args,input_hashes=pins,release=p['release'])))
        put(result,encode(row))
        if status in ('CLEAN','DIRTY','INCOMPLETE'): break
    return row

def publish(rows,doc,out,baseline,sliced=False):
    before={}
    if baseline:
        old=read(baseline)
        check(old['schema']=='pv-results/1' and not old['partial'],'Invalid or partial baseline')
        before={r['id']:r for r in old['rows']}
    rows.sort(key=lambda x:x['id'])
    for r in rows:
        prev=before.pop(r['id'],None)
        r['delta']='new' if not prev else 'changed' if prev['verdict']!=r['verdict'] or prev['expect']!=r['expect'] or prev['tool']!=r['tool'] or prev['mode']!=r['mode'] else 'same'
        r['pass']=r['expect']==r['verdict'] and not r.get('flaky',False)
    nfail=sum(not r['pass'] for r in rows)
    deltas=Counter(r['delta'] for r in rows)
    hold=bool(nfail or sliced or before or (baseline and (deltas['changed'] or deltas['new'])))
    obj={'schema':'pv-results/1','manifest':digest(encode(doc).encode()),'utc':datetime.datetime.now(datetime.timezone.utc).isoformat(),
        'partial':sliced,'gate':'HOLD' if hold else 'PASS','counts':dict(Counter(r['verdict'] for r in rows)),
        'missing':sorted(before),'rows':rows}
    put(out/'results.json',encode(obj))
    xml=ET.Element('testsuite',name='PV regression',tests=str(len(rows)+1),failures=str(nfail+int(hold)))
    for r in rows:
        case=ET.SubElement(xml,'testcase',name=r['id'],classname=r['tool']+'.'+r['mode'],time=str(r['seconds']))
        if not r['pass']: ET.SubElement(case,'failure',message=r['verdict']).text=r['reason']
    gate=ET.SubElement(xml,'testcase',name='coverage-and-baseline')
    if hold: ET.SubElement(gate,'failure',message='Review incomplete coverage, expectation failures or baseline drift')
    put(out/'junit.xml',ET.tostring(xml,encoding='unicode'))
    print(obj['gate'],len(rows),'cases,',nfail,'unexpected,',len(before),'missing.',dict(deltas))
    return 1 if hold else 0

def main():
    a=argparse.ArgumentParser(description=__doc__)
    a.add_argument('manifest',type=Path)
    a.add_argument('--out',type=Path,default=Path('runs'))
    a.add_argument('--execute',action='store_true',help='Launch reviewed argv commands locally')
    a.add_argument('--resume',action='store_true')
    a.add_argument('--jobs',type=int,default=4)
    a.add_argument('--retries',type=int,default=0)
    a.add_argument('--shard',default='1/1',help='1-based i/n')
    a.add_argument('--baseline',type=Path)
    a.add_argument('--merge',type=Path,nargs='+',help='Supply all shard results.json files')
    args=a.parse_args()
    doc=validate(read(args.manifest))
    check(1<=args.jobs<=256 and 0<=args.retries<=5,'Check concurrency and retry limits')
    i,n=map(int,args.shard.split('/'))
    check(1<=i<=n<=len(doc['cases']),'Invalid shard')
    check(not (n>1 and (args.baseline or args.merge)),'Compare the merged run with the baseline')
    if args.merge:
        jobs=prepare(doc,args.manifest.resolve().parent)
        expected={c['id']:(key,c['expect'],p['tool'],c['mode']) for _,c,p,key,_,_ in jobs}
        rows=[]
        for path in args.merge:
            shard=read(path)
            check(shard.get('schema')=='pv-results/1' and shard['manifest']==digest(encode(doc).encode()),'Different manifest')
            for r in shard['rows']:
                check(expected.pop(r['id'],None)==(r['key'],r['expect'],r['tool'],r['mode']),'Duplicate, stale or foreign case')
                rows.append(r)
        check(not expected,'Incomplete shards')
    else:
        jobs=prepare(doc,args.manifest.resolve().parent,not args.execute)[i-1::n]
        if not args.execute:
            print('Preview only.',len(jobs),'cases. Check the release, paths and report patterns before --execute.')
            for _,c,p,key,argv,h in jobs[:12]:print(c['id'],encode(argv),[k for k in h if h[k]=='MISSING'])
            return 0
    out=args.out.resolve()
    if out.exists() and any(out.iterdir()) and not args.resume: raise ValueError('Use a fresh output folder or --resume')
    out.mkdir(parents=True,exist_ok=True)
    lock=out/'.running'
    lock.mkdir()
    try:
        if not args.merge:
            slots={k:threading.BoundedSemaphore(int(p['slots'])) for k,p in doc['profiles'].items() if any(j[1]['profile']==k for j in jobs)}
            with cf.ThreadPoolExecutor(max_workers=args.jobs) as pool:
                rows=list(pool.map(lambda job:execute(job,out,args.resume,args.retries,slots),jobs))
        return publish(rows,doc,out,args.baseline,n>1)
    finally: lock.rmdir()
if __name__=='__main__':
    try: sys.exit(main())
    except (KeyError,ValueError,OSError,TypeError,re.error) as err:
        print('Blocked:',err,file=sys.stderr);sys.exit(2)
