"""Restore an archive of reviewed wheels to a new virtual environment."""
import argparse, subprocess, sys
from pathlib import Path
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('vault',type=Path)
p.add_argument('new_venv',type=Path)
p.add_argument('--apply',action='store_true')
a=p.parse_args()
if a.new_venv.exists() or a.new_venv.is_symlink():
    p.error('Choose an unused venv path')
subprocess.run([sys.executable,str(Path(__file__).with_name('vault99.py')),str(a.vault),'--verify'],check=True)
import json
names=json.loads((a.vault/'manifest.json').read_text())['files']
wheels=[str(a.vault/n) for n in names if n.endswith('.whl')]
if not wheels:
    p.error('No archived wheels')
print('Create',a.new_venv,'with',wheels)
if a.apply:
    subprocess.run([sys.executable,'-m','venv',str(a.new_venv)],check=True)
    subprocess.run([str(a.new_venv/'bin'/'python'),'-m','pip','install','--no-index','--only-binary=:all:',*wheels],check=True)

