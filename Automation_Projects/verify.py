"""Verify every supplied project and Python reference in this directory."""
import sys,subprocess
from pathlib import Path
root=Path(__file__).parent.resolve()
folders=sorted([*root.glob('LVS_*'),*root.glob('DRC_*')])
if len(folders)!=25:raise SystemExit('Expected 25 project folders')
for folder in folders:
    subprocess.run(['node','project.cjs','--test'],cwd=folder,check=True)
    subprocess.run([sys.executable,'-B','grade.py','--reference'],cwd=folder/'python',check=True)
print('All 75 evidence tables and 75 Python reference cases matched.')

