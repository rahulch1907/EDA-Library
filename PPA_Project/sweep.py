#!/usr/bin/env python3
"""Offline PPA studio runner. Python 3.9+. Bare invocation only previews the plan."""
import argparse, base64, datetime, hashlib, json, math, os, re, secrets, shutil, subprocess, sys, time
from pathlib import Path

EMBEDDED = 'eyJuYW1lIjogImFsdTE2IiwgImNsb2NrIjogImNsayIsICJjb250ZXh0IjogIkFMVTE2IFx1MDBiNyB0ZWFjaGluZyBzd2VlcCIsICJwZXJpb2RzIjogWzEuMjUsIDEuNSwgMS43NV0sICJ1dGlscyI6IFs0MCwgNTUsIDcwXSwgImlvIjogMTAsICJ1bmNlcnRhaW50eSI6IDQsICJ0aHJlYWRzIjogNCwgInBsYXRmb3JtcyI6IFt7ImlkIjogIm5hbmdhdGU0NSIsICJ0aW1lIjogIm5zIiwgInBvd2VyIjogIlcifV0sICJydGwiOiAiLy8gSW5kZXBlbmRlbnQsIHNpbmdsZS1jbG9jayBleGFtcGxlIGZvciBQUEEgc3dlZXBzLiBPbmUgcmVzdWx0IHBlciByaXNpbmcgZWRnZS5cbi8vIERyaXZlIG9wLCBhLCBiIGJlZm9yZSB0aGUgZWRnZS4gQWRkaXRpb24gYW5kIHN1YnRyYWN0aW9uIHdyYXAgdG8gMTYgYml0cy5cbm1vZHVsZSBhbHUxNihpbnB1dCB3aXJlIGNsaywgaW5wdXQgd2lyZSBbMTU6MF0gYSwgYiwgaW5wdXQgd2lyZSBbMjowXSBvcCxcbiAgICAgICAgICAgICBvdXRwdXQgcmVnIFsxNTowXSB5KTtcbiAgICBhbHdheXMgQChwb3NlZGdlIGNsaykgYmVnaW5cbiAgICAgICAgY2FzZSAob3ApXG4gICAgICAgICAgICAzJ2QwOiB5IDw9IGEgKyBiO1xuICAgICAgICAgICAgMydkMTogeSA8PSBhIC0gYjtcbiAgICAgICAgICAgIDMnZDI6IHkgPD0gYSAmIGI7XG4gICAgICAgICAgICAzJ2QzOiB5IDw9IGEgfCBiO1xuICAgICAgICAgICAgMydkNDogeSA8PSBhIF4gYjtcbiAgICAgICAgICAgIDMnZDU6IHkgPD0gYSA8PCBiWzM6MF07XG4gICAgICAgICAgICAzJ2Q2OiB5IDw9IGEgPj4gYlszOjBdO1xuICAgICAgICAgICAgMydkNzogeSA8PSB7MTUnYjAsIGEgPCBifTtcbiAgICAgICAgICAgIGRlZmF1bHQ6IHkgPD0gMTYnYjA7XG4gICAgICAgIGVuZGNhc2VcbiAgICBlbmRcbmVuZG1vZHVsZVxuIn0='
FIELDS = {
    'setup': 'finish__timing__setup__ws', 'hold': 'finish__timing__hold__ws',
    'tns': 'finish__timing__setup__tns', 'power': 'finish__power__total',
    'area': 'finish__design__instance__area', 'drc': 'detailedroute__route__drc_errors'
}

def check(ok, message):
    if not ok:
        raise ValueError(message)

def number(v):
    try:
        x=float(v) if not isinstance(v,bool) else float('nan')
        return x if math.isfinite(x) and abs(x)<1e12 else None
    except (ValueError,TypeError,OverflowError):
        return None

def validate(p):
    for k in ['name','clock']:
        check(isinstance(p[k],str) and re.fullmatch('[A-Za-z_][A-Za-z0-9_]{0,62}',p[k]),'Use simple identifiers for top and clock.')
    check(isinstance(p['context'],str) and 0<len(p['context'].strip())<=120,'Provide a short revision and analysis label.')
    for key,lo,hi in [('periods',0.01,10000),('utils',1,95)]:
        a=p[key]
        check(isinstance(a,list) and a and all(type(x) in (int,float) and lo<=x<=hi and (key!='utils' or int(x)==x) for x in a) and len(a)==len(set(a)), 'Invalid or duplicate '+key)
    for k,v in [('io',45),('uncertainty',30),('threads',64)]:
        check(type(p[k]) is int and (1 if k=='threads' else 0)<=p[k]<=v,'Invalid '+k)
    ids=set()
    for target in p['platforms']:
        name=target['id']
        check(re.fullmatch('[a-zA-Z0-9][a-zA-Z0-9_-]{0,39}', name) and name not in ids,'Invalid or duplicate platform')
        ids.add(name)
        check(target['time'] in ['ps','ns'] and target['power'] in ['W','mW','uW'],'Confirm time and power units.')
    check(0<len(ids)*len(p['periods'])*len(p['utils'])<=120,'Select 1 to 120 variants.')
    check(isinstance(p['rtl'],str) and 0<len(p['rtl'].encode())<=524288 and re.search(r'\bmodule\s+'+p['name']+r'\b',p['rtl']),'Select one self-contained RTL source containing the named top.')
    return p

def variants(p):
    rows=[]
    for period in p['periods']:
        for util in p['utils']:
            for tech in p['platforms']:
                i=len(rows)+1
                rows.append(dict(id=f'v{i:03}',platform=tech['id'],period=period,util=util,state='planned'))
    return rows

def texts(p,r,root):
    tech=next(t for t in p['platforms'] if t['id']==r['platform'])
    native=r['period']*(1000 if tech['time']=='ps' else 1)
    clk=p['clock']
    delay=native*p['io']/100
    variant=root/r['id']
    sdc=f"""# One clock, numeric values in {tech['time']}. Review all I/O assumptions.
set clk_port [get_ports {{{clk}}}]
create_clock -name core_clk -period {native:.12g} $clk_port
set_clock_uncertainty {native*p['uncertainty']/100:.12g} [get_clocks core_clk]
set data_in [all_inputs -no_clocks]
set_input_delay -clock core_clk -max {delay:.12g} $data_in
set_input_delay -clock core_clk -min 0 $data_in
set_output_delay -clock core_clk -max {delay:.12g} [all_outputs]
set_output_delay -clock core_clk -min 0 [all_outputs]
"""
    config=f"""export DESIGN_NAME = {p['name']}
export DESIGN_NICKNAME = {p['name']}
export PLATFORM = {r['platform']}
export VERILOG_FILES = {root}/design.v
export SDC_FILE = {variant}/constraint.sdc
export CORE_UTILIZATION = {r['util']}
export CORE_ASPECT_RATIO = 1
export CORE_MARGIN = 2
"""
    return config,sdc

def raw(paths):
    data={}
    for path in paths:
        if not path.is_file():continue
        check(path.stat().st_size<=8*1024*1024,'Metrics file exceeds 8 MiB.')
        obj=json.loads(path.read_text())
        check(isinstance(obj,dict),'Expected flat JSON metrics.')
        for k,v in obj.items():
            if k not in FIELDS.values():continue
            check(k not in data or data[k]==v,'Conflicting values for '+k)
            data[k]=v
    return data

def metrics(data,tech):
    result={}
    for name,key in FIELDS.items():
        x=number(data.get(key))
        if x is not None:
            if name in ['setup','hold','tns']:x/=1000 if tech['time']=='ps' else 1
            if name=='power':x*={'W':1000,'mW':1,'uW':0.001}[tech['power']]
            if (name in ['area','power'] and x<=0) or (name=='drc' and (x<0 or int(x)!=x)) or (name=='tns' and x>0):x=None
        result[name]=x
    return result

def relative(r,p):
    return Path(r['platform'])/p['name']/r['id']

def inspect_row(root,p,r):
    log=root/'work'/'logs'/relative(r,p)
    tech=next(x for x in p['platforms'] if x['id']==r['platform'])
    try:
        values=metrics(raw([log/'6_report.json',log/'5_2_route.json']),tech)
        missing=[k for k,v in values.items() if v is None]
        gds=root/'work'/'results'/relative(r,p)/'6_final.gds'
        if not gds.is_file() or not gds.stat().st_size:missing.append('6_final.gds')
        r.update(values)
        if r.get('exitCode')!=0:
            r.update(state='failed',note='Review '+r['id']+'/make.log')
        elif missing:
            r.update(state='incomplete',note='Missing or invalid: '+', '.join(missing))
        else:r.update(state='complete',note='')
    except (OSError,ValueError) as e:
        r.update(state='incomplete' if r.get('exitCode')==0 else 'failed',note=str(e)[:200])

def write_json(path,data):
    temp=path.with_suffix('.tmp')
    temp.write_text(json.dumps(data,indent=2,allow_nan=False)+'\n',encoding='utf-8')
    temp.replace(path)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    mode=parser.add_mutually_exclusive_group()
    mode.add_argument('--prepare',action='store_true',help='Materialize a new set of inputs without running make.')
    mode.add_argument('--run',action='store_true',help='Run make finish in an existing, configured ORFS environment.')
    parser.add_argument('--flow',type=Path,default=Path.home()/'OpenROAD-flow-scripts'/'flow')
    parser.add_argument('--out',type=Path,default=Path.cwd(),help='Parent directory for a new unique work folder')
    parser.add_argument('--limit',type=int,help='Use only the first N combinations')
    args=parser.parse_args()
    p=validate(json.loads(base64.b64decode(EMBEDDED).decode('utf-8')))
    rows=variants(p)
    if args.limit is not None:
        check(1<=args.limit<=len(rows),'Limit must be between 1 and the plan size.')
        rows=rows[:args.limit]
    print(p['name'],'|',p['context'],'|',len(rows),'variants')
    for r in rows:print(r['id'],r['platform'],r['period'],'ns',r['util'],'%')
    if not args.prepare and not args.run:
        print('Preview only. Use --prepare to create files or --run --limit 1 to execute one variant.')
        return 0
    flow=args.flow.expanduser().resolve()
    out=args.out.expanduser().resolve()
    for path in ([out,flow] if args.run else [out]):
        check(re.fullmatch(r'[/a-zA-Z0-9_.-]+',str(path)),'Use a simple absolute Linux path without spaces for ORFS and output.')
    if args.run:
        check(shutil.which('make') and (flow/'Makefile').is_file(),'Check make and --flow /path/to/OpenROAD-flow-scripts/flow.')
        for r in rows:
            check((flow/'platforms'/r['platform']/'config.mk').is_file(),'Missing platform '+r['platform']+'. Check the installed ORFS platform names.')
    stamp=datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%d_%H%M%S')+'_'+secrets.token_hex(3)
    root=out/('ppa_'+stamp)
    root.mkdir(parents=True,exist_ok=False)
    print('Workspace:',root,flush=True)
    (root/'design.v').write_text(p['rtl'],encoding='utf-8')
    (root/'work').mkdir()
    info={k:v for k,v in p.items() if k!='rtl'}
    info['rtlSha256']=hashlib.sha256(p['rtl'].encode()).hexdigest()
    report=dict(schema='eda.ppa/6',source='openroad',project=info,runs=rows)
    target=root/'results.json'
    for r in rows:
        folder=root/r['id']
        folder.mkdir()
        config,sdc=texts(p,r,root)
        (folder/'config.mk').write_text(config)
        (folder/'constraint.sdc').write_text(sdc)
        r['directory']=str(relative(r,p))
    write_json(target,report)
    if args.prepare:
        print('Review design.v and each config.mk and constraint.sdc. No tools were run.')
        return 0
    for i,r in enumerate(rows):
        folder=root/r['id']
        cmd=['make','-C',str(flow),'DESIGN_CONFIG='+str(folder/'config.mk'),'FLOW_VARIANT='+r['id'],
             'WORK_HOME='+str(root/'work'),'NUM_CORES='+str(p['threads']),'finish']
        print(f"[{i+1}/{len(rows)}]",' '.join(cmd),flush=True)
        start=time.monotonic()
        r.update(state='running',note='Check '+r['id']+'/make.log if interrupted.')
        write_json(target,report)
        try:
            with (folder/'make.log').open('x') as log:
                r['exitCode']=subprocess.run(cmd,stdout=log,stderr=subprocess.STDOUT).returncode
        except KeyboardInterrupt:
            r.update(state='failed',note='Interrupted')
            write_json(target,report)
            raise
        r['seconds']=round(time.monotonic()-start,2)
        inspect_row(root,p,r)
        write_json(target,report)
        print(r['id'],r['state'],r['note'],flush=True)
    print('Import into PPA studio:',target)
    return int(any(x['state']!='complete' for x in rows))

if __name__=='__main__':
    try:sys.exit(main())
    except (ValueError,KeyError,OSError,TypeError) as e:
        print('PPA error:',e,file=sys.stderr)
        sys.exit(2)

