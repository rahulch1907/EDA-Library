#!/usr/bin/env python3
"""Build a separate vault. Preview is the default. Existing working trees stay untouched."""
import sys, argparse, hashlib, json, os, platform, re, shlex, subprocess, time, shutil
from pathlib import Path
from importlib.metadata import distributions
INDEX=json.loads(Path(__file__).with_name('resources99.json').read_text())
def capture(*args):
    return subprocess.check_output(args,text=True).strip()

def digest(path):
    h=hashlib.sha256()
    with path.open('rb') as f:
        for block in iter(lambda:f.read(1024*1024),b''):
            h.update(block)
    return h.hexdigest()

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('dest',type=Path)
    p.add_argument('--repos',nargs='+',type=int,choices=range(1,len(INDEX)+1),default=[])
    p.add_argument('--wheels',nargs='+',default=[])
    p.add_argument('--debs',nargs='+',default=[])
    p.add_argument('--snapshot',action='store_true')
    p.add_argument('--verify',action='store_true')
    p.add_argument('--apply',action='store_true')
    p.add_argument('--every',type=int,default=3600)
    p.add_argument('--repeat',type=int,default=1)
    a=p.parse_args()
    dest=a.dest.expanduser().resolve()
    if not 1<=a.repeat<=100 or a.every<30:
        p.error("1–100 iterations, interval at least 30 seconds")
    for value in a.wheels:
        if not re.fullmatch(r'[A-Za-z0-9][\w.-]*==[a-zA-Z0-9][\w.+-]*',value):
            p.error("Pin wheel requests as package==version")
    for value in a.debs:
        if not re.fullmatch(r'[a-z0-9][a-z0-9+.-]*(?:=[a-zA-Z0-9:~.+-]+)?',value):
            p.error("Use package or package=version for Ubuntu downloads")
    if a.verify:
        manifest=json.loads((dest/'manifest.json').read_text())
        failures=[]
        for name,expected in manifest['files'].items():
            path=(dest/name).resolve()
            if dest not in path.parents or not path.is_file() or digest(path)!=expected:
                failures.append(name)
        print('Files checked',len(manifest['files']),'Problems',failures)
        for rec in manifest['repos']:
            if rec['repo'] not in [v[1] for v in INDEX]:
                raise SystemExit('Unexpected repository')
            path=dest/'repos'/(rec['repo'].replace('/','--')+'.git')
            if dest not in path.resolve().parents or capture('git','-C',str(path),'rev-parse','HEAD')!=rec['commit']:
                failures.append(rec['repo'])
            else:
                subprocess.run(['git','-C',str(path),'fsck','--no-dangling'],check=True)
        raise SystemExit(int(bool(failures)))
    if a.apply:
        if dest.exists() and any(dest.iterdir()) and not (dest/'.workstation99').is_file():
            p.error("Choose a new empty vault directory")
        dest.mkdir(parents=True,exist_ok=True)
        (dest/'.workstation99').touch()
        for sub in ['repos','archives']:
            if (dest/sub).is_symlink():
                p.error("Refusing a symlink destination")
            (dest/sub).mkdir(exist_ok=True)
    def run(args,here=dest):
        print(here,shlex.join(args),flush=True)
        if a.apply:
            subprocess.run(args,cwd=here,check=True)
    for it in range(a.repeat if a.apply else 1):
        if it:
            time.sleep(a.every)
        manifest=dest/'manifest.json'
        repos={r['repo']:r for r in json.loads(manifest.read_text())['repos']} if manifest.is_file() else {}
        for n in a.repos:
            repo=INDEX[n-1][1]
            url='https://github.com/'+repo+'.git'
            target=dest/'repos'/(repo.replace('/','--')+'.git')
            if target.is_symlink():
                p.error("Refusing a symlink repository")
            if target.exists():
                if capture('git','-C',str(target),'remote','get-url','origin')!=url:
                    p.error('Origin changed')
                run(['git','-C',str(target),'fetch','origin','refs/heads/*:refs/heads/*'])
            else:
                run(['git','clone','--bare',url,str(target)])
            if a.apply:
                repos[repo]=dict(repo=repo,commit=capture('git','-C',str(target),'rev-parse','HEAD'))
        if a.wheels:
            run([sys.executable,'-m','pip','download','--only-binary=:all:','--dest','archives',*a.wheels])
        if a.debs:
            run(['apt-get','download',*a.debs],dest/'archives')
        if a.snapshot:
            print('Record current Python and installed Debian package versions')
            if a.apply:
                pins=sorted({d.metadata['Name']+'=='+d.version for d in distributions() if d.metadata['Name']})
                (dest/'python-pins.txt').write_text('\n'.join(pins)+'\n')
                if shutil.which('dpkg-query'):
                    (dest/'debian-pins.txt').write_text(capture('dpkg-query','-W','-f='+chr(36)+'{binary:Package}='+chr(36)+'{Version}\\n')+'\n')
        if a.apply:
            files={str(path.relative_to(dest)):digest(path) for path in [*(dest/'archives').iterdir(),*dest.glob('*-pins.txt')] if path.is_file() and not path.is_symlink()}
            record=dict(platform=platform.platform(),python=sys.version,files=files,repos=list(repos.values()))
            tmp=dest/'manifest.next'
            with tmp.open('x') as out:
                json.dump(record,out,indent=2)
            tmp.replace(manifest)
        else:
            print('Preview only. Add --apply for downloads or a new snapshot.')
if __name__=='__main__':
    main()

