#!/usr/bin/env python3
"""Local WSL test harness. Run only code you trust. No web server."""
import argparse, concurrent.futures, datetime, hashlib, json, os, shlex, shutil, signal, subprocess, sys, tempfile, time
from pathlib import Path
ROOT=Path(__file__).resolve().parent
os.chdir(ROOT)
TOOLS={'Python':('python3','py'),'Bash':('bash','sh'),'Tcl':('tclsh','tcl')}
def load():
    cfg=json.loads(Path('project.json').read_text())
    tool,ext=TOOLS[cfg['language']]
    name='solution.'+ext
    if not shutil.which(tool) or not Path(name).is_file():
        raise SystemExit('Missing '+tool+' or '+name)
    tests=cfg['tests']
    if not 1<=len(tests)<=100 or not all(isinstance(x.get('input'),str) and isinstance(x.get('expected'),str) and len(x['input'])<65536 for x in tests):
        raise ValueError('Use 1–100 input and expected-output pairs')
    return tool,name,tests

def run_test(i):
    tool,name,tests=load()
    case=tests[i]
    start=time.monotonic()
    with tempfile.TemporaryDirectory() as folder, tempfile.TemporaryFile() as src, tempfile.TemporaryFile() as out, tempfile.TemporaryFile() as err:
        src.write(case['input'].encode())
        src.seek(0)
        job=subprocess.Popen([tool,str(ROOT/name)],stdin=src,stdout=out,stderr=err,cwd=folder,start_new_session=True)
        timeout=False
        while True:
            pid,code,usage=os.wait4(job.pid,os.WNOHANG)
            if pid:
                break
            if time.monotonic()-start>10:
                timeout=True
                try:
                    os.killpg(job.pid,signal.SIGKILL)
                except ProcessLookupError:
                    pass
                _,code,usage=os.wait4(job.pid,0)
                break
            time.sleep(.003)
        job.returncode=os.waitstatus_to_exitcode(code)
        out.seek(0)
        err.seek(0)
        actual=out.read(8193)
        value=actual[:8192].decode(errors='replace').strip()
        passed=job.returncode==0 and not timeout and len(actual)<=8192 and value==case['expected'].strip()
        return dict(case=i+1,passed=passed,ms=round((time.monotonic()-start)*1000,2),peakKiB=usage.ru_maxrss,exit=job.returncode,
                    actual=value,expected=case['expected'],stderr=err.read(2048).decode(errors='replace'),timeout=timeout)

def git_info():
    if not shutil.which('git'):
        return [],'Git unavailable'
    def git(*cmd):
        r=subprocess.run(['git','--no-pager',*cmd],capture_output=True,text=True,timeout=8)
        return r.stdout.strip() if not r.returncode else ''
    if git('rev-parse','--is-inside-work-tree')!='true':
        return [],'Outside a Git repository'
    commits=[row.split('|',2) for row in git('log','-25','--format=%h|%as|%s','--','.').splitlines()]
    return commits,git('status','--short','--','.')[:4000] or 'Clean'

def batch(jobs,selection=None):
    tool,name,tests=load()
    ids=list(range(len(tests))) if selection is None else [selection]
    with concurrent.futures.ThreadPoolExecutor(max_workers=jobs) as pool:
        rows=list(pool.map(run_test,ids))
    commits,status=git_info()
    stamp=datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')
    report=dict(schema='studio99',tool=tool,sha256=hashlib.sha256(Path(name).read_bytes()).hexdigest(),timestamp=stamp,
                jobs=jobs,rows=rows,commits=commits,status=status)
    path=Path('report-'+stamp+'.json')
    with path.open('x') as f:
        json.dump(report,f,indent=2)
    print(sum(r['passed'] for r in rows),'/',len(rows),'passed ·',path)
    for r in rows:
        if not r['passed'] or selection is not None:
            print(r)
    return all(r['passed'] for r in rows)

def debug(i,line):
    tool,name,tests=load()
    print('Input for this test\n'+tests[i]['input'])
    if tool=='python3':
        import pdb, runpy, io
        # Separate command input from the exercise's data stream.
        console_in, console_out = sys.stdin, sys.stdout
        debugger=pdb.Pdb(stdin=console_in,stdout=console_out,readrc=False)
        debugger.use_rawinput=False
        error=debugger.set_break(str(ROOT/name),line)
        if error:
            raise ValueError(error)
        debugger.cmdqueue.append('continue')
        try:
            sys.stdin=io.StringIO(tests[i]['input'])
            debugger.runcall(runpy.run_path,str(ROOT/name),run_name='__main__')
        finally:
            sys.stdin=console_in
            sys.stdout=console_out
            debugger.clear_all_breaks()
    else:
        cmd=[tool,'-x',name] if tool=='bash' else [tool,name]
        subprocess.run(cmd,input=tests[i]['input'],text=True)

def console(jobs):
    print('Commands: test | run N | debug N LINE | source | git | diff | deps | quit')
    while True:
        try:
            bits=shlex.split(input('studio> '))
            if not bits:
                continue
            op=bits[0]
            if op in ('quit','exit'):
                break
            tool,name,tests=load()
            if op=='test':
                batch(jobs)
            elif op in ('run','debug'):
                n=int(bits[1])-1
                if not 0<=n<len(tests):
                    raise ValueError('Case out of range')
                if op=='debug':
                    debug(n,int(bits[2]) if len(bits)>2 else 1)
                else:
                    batch(1,n)
            elif op=='source':
                print('\n'.join('%4d %s'%(i,t) for i,t in enumerate(Path(name).read_text().splitlines(),1)))
            elif op=='git':
                print(git_info())
            elif op=='diff':
                subprocess.run(['git','--no-pager','diff','--no-ext-diff','--',name,'project.json'])
            elif op=='deps':
                for t in (*[v[0] for v in TOOLS.values()],'git'):
                    print(t,shutil.which(t) or 'missing')
            else:
                print('Choose test, run N, debug N LINE, source, git, diff, deps or quit.')
        except (IndexError,ValueError,OSError) as e:
            print(e)
        except EOFError:
            break

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--jobs',type=int,choices=range(1,9),default=1)
    p.add_argument('--repeat',type=int,default=1)
    p.add_argument('--every',type=int,default=3600,help='seconds between batches')
    p.add_argument('--console',action='store_true')
    a=p.parse_args()
    if not 1<=a.repeat<=100 or a.every<1:
        p.error('Use 1–100 runs and a positive wait')
    if a.console:
        console(a.jobs)
    else:
        good=True
        for j in range(a.repeat):
            if j:
                time.sleep(a.every)
            good=batch(a.jobs) and good
        sys.exit(0 if good else 1)

