#!/usr/bin/env python3
"""Create a small private source ZIP for the archive. Python 3.9+.
From a project folder in Ubuntu or Windows, first preview the selected files:
  python3 pack.py . MINE__Calibre__ReportParser__v001.zip
Add --save after checking the list. The output ZIP is created in the current
directory, using exclusive creation. Existing files are never replaced.
Review all inputs for confidential content before saving. No secret scanner
can be inferred from these filename filters. Use only on your personal work.
"""
import argparse, os, re, stat
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
SKIP={'venv','env','node_modules','dist','build','__pycache__','results','runs','logs','keys','credentials','secrets'}
EXT=set('py sh tcl csh bash ps1 awk pl rb v sv vh svh vhd vhdl f sdc mk json yaml yml toml cfg ini txt md csv tsv sp spi spice cir scs cdl lvs drc svrf pvl pxl rs'.split())
def is_link(p):
    return p.is_symlink() or bool(getattr(p.lstat(),'st_file_attributes',0)&0x400)
def fail(exc):
    raise exc
def main():
    a=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawTextHelpFormatter)
    a.add_argument('folder',type=Path)
    a.add_argument('name')
    a.add_argument('--save',action='store_true')
    args=a.parse_args()
    if not re.fullmatch(r'MINE__[A-Za-z0-9][A-Za-z0-9-]{0,25}__[A-Za-z0-9][A-Za-z0-9-]{0,48}__v[0-9]{3,5}\.zip',args.name) or not int(args.name.rsplit('__v',1)[1].split('.')[0]):
        a.error('use a name like MINE__Calibre__ReportParser__v001.zip')
    folder=args.folder.resolve()
    if not folder.is_dir() or folder in (Path.home(),Path(folder.anchor)) or is_link(args.folder):
        a.error('select one personal project directory')
    files=[]
    size=0
    for root,dirs,names in os.walk(folder,followlinks=False,onerror=fail):
        dirs[:]=[s for s in dirs if not s.startswith('.') and s.lower() not in SKIP and not is_link(Path(root)/s)]
        for s in names:
            p=Path(root)/s
            if s.startswith('.') or is_link(p) or not stat.S_ISREG(p.stat().st_mode):
                continue
            if any(t in s.lower() for t in ('credential','token','password','secret','private-key','license.dat')):
                continue
            if p.suffix.lower()[1:] not in EXT and s.lower()!='makefile':
                continue
            size+=p.stat().st_size
            files.append(p)
            if size>100*2**20 or len(files)>3000:
                a.error('choose a smaller project. Limit is 100 MiB or 3000 selected files')
    if not files:
        a.error('no eligible source files found')
    files.sort()
    for p in files:
        print(p.relative_to(folder))
    print(len(files),'files,',size,'bytes before compression.')
    if not args.save:
        print('Preview only. Review the list before running again with --save.')
        return
    with ZipFile(args.name,'x',ZIP_DEFLATED) as z:
        for p in files:
            if is_link(p) or not p.resolve().is_relative_to(folder):
                raise ValueError('source changed')
            z.write(p,p.relative_to(folder).as_posix())
    with ZipFile(args.name) as z:
        if z.testzip() is not None:
            raise ValueError('archive verification failed')
    print('Created',args.name,'in',Path.cwd())
if __name__=='__main__':
    main()
