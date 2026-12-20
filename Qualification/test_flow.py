import json,sys,tempfile,subprocess,os
from pathlib import Path
from xml.etree import ElementTree as ET
root=Path(__file__).resolve().parent
def run(*args,code=0):
    p=subprocess.run([sys.executable,str(root/'pvflow.py'),*map(str,args)],cwd=t,text=True,capture_output=True)
    assert p.returncode==code,(p.returncode,p.stdout,p.stderr)
    print(p.stdout.strip()[:150] or p.stderr.strip()[:120])
def save(name,obj): (t/name).write_text(json.dumps(obj))
def get(name):return json.loads((t/name).read_text())
with tempfile.TemporaryDirectory() as temp:
    t=Path(temp)
    for name in ['good','bad']:
        flags=['--faults'] if name=='bad' else []
        save(name+'.json',json.loads(subprocess.check_output([sys.executable,str(root/'matrix.py'),'12000',*flags])))
    run('good.json','--execute','--out','base')
    run('bad.json','--execute','--out','changed','--baseline','base/results.json',code=1)
    change=get('changed/results.json')
    assert change['counts']['INCOMPLETE']==12 and sum(r['delta']=='changed' for r in change['rows'])==31
    for i in [1,2]:run('good.json','--execute','--out','s'+str(i),'--shard',str(i)+'/2',code=1)
    run('good.json','--out','total','--merge','s1/results.json','s2/results.json','--baseline','base/results.json')
    run('good.json','--out','short','--merge','s1/results.json',code=2)
    run('good.json','--out','dup','--merge','s1/results.json','s1/results.json',code=2)
    assert ET.parse(t/'total/junit.xml').getroot().get('failures')=='0'
    # A fake executable exercises the subprocess contract only.
    fixture=t/'shim.py'
    fixture.write_text("""import sys,time
from pathlib import Path
case=sys.argv[1]
if case=='timeout': time.sleep(24)
if case=='error': sys.exit(1)
if case=='flaky' and len(list(Path('..').glob('try-*')))<2:sys.exit(1)
if case!='missing':
    Path('out.txt').write_text({'dirty':'INCORRECT END','short':'CORRECT','both':'CORRECT INCORRECT END','fatal':'FATAL END CORRECT'}.get(case,'END CORRECT'))
""")
    profiles={};cases=[]
    for tool in ['Calibre','Pegasus','ICV']:
        profiles[tool]=dict(tool=tool,release='test-only',argv=[sys.executable,str(fixture),'{top}','{deck}','{layout}','{source}'],slots=2,timeout=8,report='out.txt',patterns=dict(complete='END',clean=r'\bCORRECT\b',dirty='INCORRECT',fatal='FATAL'))
        for c in ['clean','dirty','missing','short','both','fatal','error','flaky','timeout']:
            cases.append(dict(id=tool+'_'+c,mode='LVS',profile=tool,top=c,expect='DIRTY' if c=='dirty' else 'CLEAN',files=dict(deck='shim.py',source='shim.py',layout='shim.py')))
    doc=dict(schema='pvflow/1',profiles=profiles,cases=cases)
    save('sim.json',doc)
    run('sim.json')
    assert not (t/'runs').exists()
    run('sim.json','--execute','--retries','1','--jobs','8',code=1)
    out=get('runs/results.json')
    assert out['counts']==dict(CLEAN=6,DIRTY=3,INCOMPLETE=9,ERROR=6,TIMEOUT=3),out['counts']
    expected={tool+'_'+suffix for tool in ('Calibre','Pegasus','ICV') for suffix in ('clean','dirty')}
    actual={r['id'] for r in out['rows'] if r['pass']}
    assert actual==expected, (actual-expected,expected-actual)
    doc['cases']=[r for r in cases if r['top'] in ('clean','dirty')]
    save('sim.json',doc)
    run('sim.json','--execute','--resume')
    assert all(r.get('cached') for r in get('runs/results.json')['rows'])
    fixture.write_text(fixture.read_text()+'\n# changed')
    run('sim.json','--execute','--resume')
    assert all(not r.get('cached') for r in get('runs/results.json')['rows'])
    print('Local execution contract passed for three profiles with stand-ins. No vendor execution.')
