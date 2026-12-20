#!/usr/bin/env python3
"""Rill release jobs. Python 3.9+. Use only trusted local solutions with evaluate."""
import argparse, collections, concurrent.futures, csv, hashlib, json, math, os, pathlib, random, re, subprocess, sys, tempfile, time
from xml.etree import ElementTree as ET
from pathlib import Path
C = collections.Counter
def ensure(b,m):
    if not b: raise ValueError(m)
titles=['Triage a 500-cell LVS release','Normalize two netlists','Generate rule boundary tests','Audit changed markers and waivers','Correlate three verification engines','Reduce a coupled RC tree','Audit a shared supply rail','Schedule a constrained farm','Reconcile a sharded regression','Qualify a timing ECO']
briefs=[
 'A new deck produces 1,842 mismatch records across 500 cells in the initial set. Join the run log to the cell manifest. Classify each mismatch by first divergence in this order — changed source hash, changed stream hash, changed recognition class, changed width, then connectivity. Count records in each category. Compare bytes as opaque strings. For other sets use the supplied row count.',
 'Handle flat M cards in D G S B model order, positive W/L using n or u suffixes, unordered parameters and leading * comments. Ignore case, spaces, device IDs and line order. For NMOS only, allow D/S exchange. Compare bags after unit conversion to integer nm. Count shared cards, surplus source and layout cards, layout lines including changed cards (excluding comments/blank lines), and total layout W in nm.',
 'Create a boundary matrix on the integer nm grid. For every unique qualified rule ID, probe the limit minus one, exactly the limit and plus one. For min, only a value below fails. For max, only above fails. Treat repeated identical definitions as one. Return number of unique rules, total probes, dirty probes, clean probes and the sum of dirty probe values in nm.',
 'Identity is the exact tuple of rule, hierarchy path, x and y. Deduplicate each run. Count unique existing, resolved and new markers before waivers. A waiver applies only to one exact new identity through the listed ISO date inclusive. Return the covered count and remaining new count. Coordinates are integer nm.',
 'Normalize each detector to canonical IDs with aliases. The manifest defines a positive or negative control at every site. Ignore duplicate hits from one tool. For each expected positive, count how many sites are missed per tool. For expected negatives count false positive tool-site pairs. Count sites with any disagreement among the three tools, irrespective of the expectation.',
 'Each row gives a parent, child, resistance in Ω, ground and coupled capacitance in fF. Reconstruct the tree rooted at IN. Use effective C = ground + factor × coupled. Return total ground, total coupling and effective load in fF. Also return the largest Elmore first moment in ps with this factor and with factor 0. Round only the two delays, to four decimal places.',
 'A single supply trunk feeds independent branches. Each branch carries a specified mA through parallel identical vias and one wire. Use Rbranch = wire + via/count. The total differential loss is trunk drop plus branch drop plus local VSS bounce. Return total mA, trunk drop and peak differential loss in mV, number of branches strictly over the voltage budget, and number exceeding per-cut current. Round continuous outputs to four decimals.',
 'Dispatch FIFO jobs to identical slots under a shared RAM cap. At an event, release all completed jobs then launch from the head while both resources permit. Never backfill around a blocked head. A job that exceeds total memory is rejected before queueing. Return makespan in seconds, peak GB, peak active jobs, rejects and sum of all start times in seconds.',
 'Reconcile expected test IDs against unordered evidence. Reject stale revisions and unknown IDs first, counting such rows once. For each planned ID consider only the highest attempt number among retained rows. Count IDs with no rows, duplicate highest attempts, unique highest rows with a wrong result, and unique highest rows that match. A duplicate is never a pass.',
 'Compare paired endpoints by stable name. Count missing baseline endpoints in the candidate, new setup violations and new hold violations across common endpoints (nonnegative to negative in ps). Compute the worst candidate setup slack in ps including added endpoints, and the total candidate cell area in integer site units. A missing path is never treated as zero slack.'
]
fields=[
 'source stream model width connection','matched sourceOnly layoutOnly layoutCount widthNm','rules probes dirty clean sumNm','existing resolved new waived open','Calibre Pegasus ICV falseHits disagreements','groundFf coupledFf loadFf worstPs quietPs','totalMa trunkMv peakMv irFailures viaFailures','seconds peakGb active rejected sumStarts','discarded missing duplicate wrong passed','missing setup hold wnsPs area'
]
follow=[
 'Isolate a failing leaf and one unaffected sibling. Name the first diverging input. Propose the smallest rollback and a retest list.',
 'Produce a per-model difference file. Include a directional device and a gate swap as negative controls.',
 'Write a generator for the physical test shapes. Export the signed expected results and show a strict-to-inclusive mutation caught by your probes.',
 'Produce a CSV of unwaived changes. Test an expiry on the run date and a marker at the same coordinate in another instance.',
 'Separate a shared escape from a tool disagreement. Write a per-tool correlation matrix and explain how an alias can mask a failure.',
 'Report the dominant segment and compare both factors with a reduced SPICE simulation. Explain the difference between a first moment and a crossing time.',
 'Identify the limiting branch. Compare adding vias with changing the shared trunk and document the change in both criteria.',
 'Chart occupancy and report lost slot seconds. Propose a different deterministic ordering and quantify its effect on makespan.',
 'Export a failed-only rerun plan. Preserve original attempts and demonstrate that stale evidence cannot close a release.',
 'Review setup, hold, area and missing endpoints separately. State whether to release, constrain again, or revert with the evidence you need.'
]
def problem(n,seed=1):
    ensure(1<=n<=10 and 1<=seed<=9999999,'Choose project 1–10 and a positive set ≤9999999.')
    rng=random.Random(160000*n+seed); r=rng.randint; pick=rng.choice; shuffle=rng.shuffle
    if n==1:
        cells={}; events=[]
        for j in range(500):
            name='C%03d'%j; group=r(0,19)
            cells[name]=['S'+str(j),'S'+str(j+(group==0)),'G'+str(j),'G'+str(j+(group==1))]
        names=list(cells)
        for j in range(1842 if seed==1 else r(850,2400)):
            cell=names[j] if j<500 else pick(names)
            m=pick(['NLV','PHV','NMOS','PLV']);v=r(4,32)*100
            events.append([cell,'M'+str(j),m,('CORE' if m=='PHV' or r(0,8)==0 else m),v,v+pick([0,0,0,2,10])])
        shuffle(events)
        return dict(columns='cell -> oldSource newSource oldStream newStream | event -> cell device oldModel newModel oldWnm newWnm',cells=cells,events=events)
    if n==2:
        a=['* Schematic'];b=['* Extracted']
        for j in range(45):
            d,g,s,m=pick('XY'),pick('AB'),pick('VW'),pick(['NMOS','HVN']);w=r(5,17)
            a.append(f'M{j} {d} {g} {s} VSS {m} W={w/10}u L=180n')
            if r(0,5)==0:continue
            if r(0,1):d,s=s,d
            b.append(f'mX{j} {d}  {g} {s} vss {m.lower()} l=0.18u w={w*100+pick([0,0,0,1])}n')
        shuffle(b);return {'source':'\n'.join(a),'layout':'\n'.join(b)}
    if n==3:
        a=[['R%03d'%j,pick(['min','max']),r(50,640)] for j in range(r(9,32))]
        return dict(rules=a+[pick(a) for _ in range(4)])
    if n==4:
        a=[[pick(['M1_W','M1_S','G_L']),f'TOP/U{r(0,9)}',r(1,12)*10,r(1,15)*10] for _ in range(155)]
        return dict(before=a[:100],after=a[35:]+a[50:60],date='2026-12-20',waivers=[[row,pick(['2026-11-01','2026-12-20','2027-01-10'])] for row in a[84::2]])
    if n==5:
        controls={'T%03d'%j:bool(r(0,1)) for j in range(130)}
        aliases={};hits={}
        for t in ['Calibre','Pegasus','ICV']:
            a={t[0]+k[1:]:k for k in controls}
            h=[key for key,site in a.items() if controls[site]!=(r(0,9)==0)]
            aliases[t]=a;hits[t]=h+h[:4]
        return dict(controls=controls,aliases=aliases,hits=hits)
    if n==6:
        a=[];names=['IN']
        for j in range(27):
            k='N'+str(j);a.append([pick(names),k,r(20,720),r(2,30),r(0,15)]);names.append(k)
        shuffle(a);return dict(tree=a,factor=pick([1,1.5,2]))
    if n==7:return dict(columns='mA wireOhm viaOhm cuts bounceMv',trunk=r(1,4)/100,budgetMv=24,limitMa=4,branches=[[r(1,16),r(1,15)/10,1.2,r(1,6),r(0,12)] for _ in range(36)])
    if n==8:return dict(slots=r(3,8),memoryGb=r(14,30),columns='durationSeconds requiredGb',queue=[[r(2,90),r(1,19)] for _ in range(90)])
    if n==9:
        plan={f'C{j}':pick(['CLEAN','DIRTY']) for j in range(90)};a=[]
        for k,v in plan.items():
            if r(0,9)==0:continue
            a.append([k,'B',1,v])
            if r(0,3)==0:a.append([k,'B',2,pick(['ERROR',v])])
            if r(0,9)==0:a.append(a[-1])
            if r(0,4)==0:a.append([k,'A',3,'CLEAN'])
        shuffle(a);return dict(columns='id revision attempt result',release='B',plan=plan,events=a+[['foreign','B',1,'CLEAN']])
    before={f'Q{j}':[r(-10,40),r(-1,18)] for j in range(95)}
    after={k:[x+r(-20,16),y+r(-7,5)] for k,(x,y) in before.items() if r(0,12)!=0}
    after['eco0']=[r(-10,10),12]
    return dict(columns='endpoint -> setupPs holdPs',before=before,after=after,cells=[r(1,8) for _ in range(225)])
def solve(n,d):
    if n==1:
        c=[0]*5
        for name,_,m1,m2,w1,w2 in d['events']:
            a,b,x,y=d['cells'][name]
            c[0 if a!=b else 1 if x!=y else 2 if m1!=m2 else 3 if w1!=w2 else 4]+=1
        return c
    if n==2:
        def norm(t):
            z=C()
            for line in t.upper().splitlines():
                if not line.strip() or line.lstrip().startswith('*'):continue
                _,a,g,b,bk,m,*params=line.split()
                if m=='NMOS':a,b=sorted([a,b])
                props={p[0]:round(float(p[2:-1])*(1000 if p[-1]=='U' else 1)) for p in params}
                z[a,g,b,bk,m,props['W'],props['L']]+=1
            return z
        a,b=map(norm,[d['source'],d['layout']])
        return [sum(c.values()) for c in [a&b,a-b,b-a,b]]+[sum(k[-2]*v for k,v in b.items())]
    if n==3:
        rules={k:(mode,v) for k,mode,v in d['rules']};size=len(rules)
        return [size,3*size,size,2*size,sum(v+(1 if m=='max' else -1) for m,v in rules.values())]
    if n==4:
        a,b=[set(map(tuple,d[k])) for k in ('before','after')]
        live={tuple(x) for x,expiry in d['waivers'] if expiry>=d['date']}
        return list(map(len,[a&b,a-b,b-a,(b-a)&live,(b-a)-live]))
    if n==5:
        a=[{d['aliases'][k][v] for v in d['hits'][k]} for k in ('Calibre','Pegasus','ICV')]
        truth={k for k,v in d['controls'].items() if v}
        return [len(truth-u) for u in a]+[sum(len(u-truth) for u in a),len(set.union(*a)-set.intersection(*a))]
    if n==6:
        def delay(f):
            paths={v:(p,R) for p,v,R,c,u in d['tree']};load=C()
            for _,v,_,c,u in d['tree']:
                while v!='IN':load[v]+=c+f*u;v=paths[v][0]
            def walk(v):
                if v=='IN':return 0
                p,R=paths[v];return walk(p)+R*load[v]/1000
            return round(max(map(walk,paths)),4)
        g=sum(x[3] for x in d['tree']);cc=sum(x[4] for x in d['tree'])
        return [g,cc,g+d['factor']*cc,delay(d['factor']),delay(0)]
    if n==7:
        total=sum(x[0] for x in d['branches']);drop=total*d['trunk']
        v=[drop+i*(r+u/k)+b for i,r,u,k,b in d['branches']]
        return [total,round(drop,4),round(max(v),4),sum(x>d['budgetMv']+1e-9 for x in v),sum(x[0]/x[3]>d['limitMa'] for x in d['branches'])]
    if n==8:
        q=collections.deque((t,m) for t,m in d['queue'] if m<=d['memoryGb']);rejects=len(d['queue'])-len(q)
        now=peak=active=starts=0;running=[]
        while q or running:
            running=[x for x in running if x[0]>now];used=sum(x[1] for x in running)
            while q and len(running)<d['slots'] and used+q[0][1]<=d['memoryGb']:
                t,m=q.popleft();running.append((now+t,m));used+=m;starts+=now
            peak=max(used,peak);active=max(active,len(running))
            if running:now=min(x[0] for x in running)
        return [now,peak,active,rejects,starts]
    if n==9:
        rows=collections.defaultdict(list);c=[0]*5
        for k,rev,iteration,status in d['events']:
            if rev!=d['release'] or k not in d['plan']:c[0]+=1
            else:rows[k].append((iteration,status))
        for k,v in d['plan'].items():
            if not rows[k]:c[1]+=1;continue
            m=max(a for a,_ in rows[k]);top=[x for a,x in rows[k] if a==m]
            c[2 if len(top)>1 else 3 if top[0]!=v else 4]+=1
        return c
    a,b=d['before'],d['after']
    return [len(a.keys()-b.keys())]+[sum(a[k][i]>=0>b[k][i] for k in a.keys()&b.keys()) for i in [0,1]]+[min(x[0] for x in b.values()),sum(d['cells'])]
def assignment(n,seed):
    return dict(project=n,title=titles[n-1],brief=briefs[n-1],fields=fields[n-1].split(),deliverable=follow[n-1],data=problem(n,seed))
def ref(n,d):return dict(zip(fields[n-1].split(),solve(n,d)))
def grade(gold,reply):
    if type(reply)!=dict:raise ValueError('Output must be a JSON object.')
    return [k for k,v in gold.items() if type(reply.get(k)) not in (int,float) or not math.isfinite(reply[k]) or abs(reply[k]-v)>.0001]+sorted(reply.keys()-gold.keys())
def evaluate(n,path,count,workers):
    # Explicit CLI use only. This executes the user's own trusted program, with no sandbox.
    ensure(path.is_file(),'Use a trusted Python script.');path=path.resolve()
    seeds=random.SystemRandom().sample(range(2,9999999),count)
    def run(seed):
        start=time.monotonic();q=assignment(n,seed)
        try:
            with tempfile.TemporaryDirectory() as wd:
                p=subprocess.run([sys.executable,'-I','-B',str(path)],cwd=wd,text=True,input=json.dumps(q),capture_output=True,timeout=10)
                errors=grade(ref(n,q['data']),json.loads(p.stdout)) if p.returncode==0 else ['exit '+str(p.returncode)]
        except (ValueError,OverflowError,subprocess.TimeoutExpired) as exc:errors=[type(exc).__name__]
        return dict(seed=seed,failed=errors,ms=round((time.monotonic()-start)*1000,2))
    with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as pool:rows=list(pool.map(run,seeds))
    return {'schema':'rill-job/1','project':n,'script':hashlib.sha256(path.read_bytes()).hexdigest(),'passed':sum(not x['failed'] for x in rows),'runs':rows}
def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('action',choices=['export','reference','check','evaluate','demo','test'])
    p.add_argument('project',type=int,nargs='?',default=1);p.add_argument('file',type=Path,nargs='?');p.add_argument('--set',type=int,default=1);p.add_argument('--runs',type=int,default=12);p.add_argument('--workers',type=int,default=2)
    a=p.parse_args();n=a.project;ensure(1<=a.runs<=500 and 1<=a.workers<=8,'Use 1–500 runs and 1–8 workers.')
    q=assignment(n,a.set);obj=q;bad=False
    if a.action=='reference':obj=ref(n,q['data'])
    if a.action in ['evaluate','check']:ensure(a.file is not None,'Specify a local script or result file.')
    if a.action=='evaluate':
        obj=evaluate(n,a.file,a.runs,a.workers);bad=obj['passed']!=len(obj['runs'])
    if a.action=='check':
        obj={'failed':grade(ref(n,q['data']),json.loads(a.file.read_text()))};bad=bool(obj['failed'])
    if a.action=='demo':
        obj=[dict(assignment=(z:=assignment(i,1)),expected=ref(i,z['data'])) for i in range(1,11)]
    if a.action=='test':
        for i in range(1,11):
            for seed in range(1,a.runs+1):
                g=ref(i,problem(i,seed));ensure(len(g)==5 and not grade(g,g) and len(grade(g,{}))==5,'Regression failed.')
        obj={'projects':10,'sets':a.runs,'checks':50*a.runs}
    print(json.dumps(obj,indent=2,allow_nan=False));return int(bad)
if __name__=='__main__':sys.exit(main())
