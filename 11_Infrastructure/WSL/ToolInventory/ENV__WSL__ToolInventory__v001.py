#!/usr/bin/env python3
"""Print a small local inventory. Run in your normal Ubuntu shell with python3.
Finds commands on PATH, without executing them, inspecting licenses or testing
functionality. No recursive file scan. To save it use shell output redirection.
"""
import json
from pathlib import Path
import os, shutil, sys
from datetime import datetime, timezone
home=Path.home()
def compact(path):
    if not path:
        return None
    path=Path(path)
    return str(Path('~')/path.relative_to(home)) if path.is_relative_to(home) else str(path)
def drive_status(letter):
    mount=Path('/mnt')/letter
    if not mount.is_mount():
        return 'not mounted in this shell'
    try:
        return round(shutil.disk_usage(mount).free/(2**30),2)
    except OSError:
        return 'mount unavailable'
tools='python3 tclsh bash git make docker openroad sta yosys klayout magic netgen ngspice Xyce xschem iverilog vvp verilator'.split()
envs=['EDA_Practice/.venv','EDA_Tools/librecell/.venv','OpenLane/venv']
roots=[home/'PDKs/ciel',home/'.ciel',home/'OpenROAD-flow-scripts/flow/platforms']
if os.environ.get('PDK_ROOT'):
    roots.append(Path(os.environ['PDK_ROOT']).expanduser())
def names(path):
    try:
        return sorted(d.name for d in path.iterdir() if d.is_dir() and not d.name.startswith('.'))
    except OSError:
        return None
print(json.dumps({
    'utc':datetime.now(timezone.utc).isoformat(timespec='seconds'),
    'distro':os.environ.get('WSL_DISTRO_NAME'),
    'python':sys.version.split()[0],
    'windows_W_free_GiB_if_mounted':drive_status('w'),
    'linux_home_free_GiB_virtual':round(shutil.disk_usage(home).free/2**30,2),
    'on_PATH':{t:compact(shutil.which(t)) for t in tools},
    'venv_python_file_present':{e:(home/e/'bin/python').is_file() for e in envs},
    'kit_and_platform_folders':{compact(r):names(r) for r in roots},
    'note':'A missing native command may still be available inside Docker. This inventory does not test tool execution.'
},indent=2))
