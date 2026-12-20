#!/usr/bin/env python3
"""Local, non-destructive storage utilities for the PV department. Python 3.9+."""
import argparse
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import platform
import shutil
import subprocess
import sys

TEXT = set("py sh bash tcl svrf pvl pxl rs sp spice cdl cir v sv md txt log rpt csv json".split())
LIMIT = 120000
def digest(path):
    h = hashlib.sha256()
    with path.open('rb') as src:
        for chunk in iter(lambda: src.read(2**20), b''):
            h.update(chunk)
    return h.hexdigest()


def tools():
    result = {}
    for name in 'python3 tclsh bash node yosys openroad klayout netgen magic ngspice Xyce sta iverilog verilator docker pdftotext calibre icv pegasus'.split():
        result[name] = shutil.which(name)
    return dict(platform=platform.platform(), python=platform.python_version(), tools=result)


def read_index(p):
    if p.suffix.lower()[1:] in TEXT:
        with p.open('rb') as f:
            return f.read(LIMIT).decode('utf-8', 'replace')
    if p.suffix.lower() == '.pdf':
        if not shutil.which('pdftotext'):
            raise ValueError('Install poppler-utils for PDF text')
        r = subprocess.run(['pdftotext','-f','1','-l','50','-enc','UTF-8',str(p),'-'],
                           stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, timeout=25, check=True)
        return r.stdout[:LIMIT].decode('utf-8','replace')
    return ''


def scan(root, index):
    found = []
    errors = []
    budget = 22000000
    def walk_error(e):
        errors.append(str(e))
    for base, dirs, files in os.walk(root, onerror=walk_error, followlinks=False):
        for n in sorted(files):
            file = Path(base) / n
            if file.is_symlink() or not file.is_file():
                continue
            rel = file.relative_to(root).as_posix()
            try:
                st = file.stat()
                item = dict(path=rel, size=st.st_size, sha256=digest(file))
                if file.stat().st_mtime_ns != st.st_mtime_ns:
                    raise ValueError("Changed during scan")
            except (OSError, ValueError) as e:
                errors.append(rel+' · '+str(e))
                continue
            if index and budget > 0:
                try:
                    item['text'] = read_index(file)[:budget]
                    budget -= len(item['text'])
                except (ValueError, OSError, subprocess.SubprocessError) as e:
                    item['warning'] = str(e)
            found.append(item)
    return dict(format='rahul.vault.1', files=found, errors=errors, environment=tools(), indexLimitReached=index and not budget)


def safe(parent, rel):
    parent = parent.resolve()
    p = PurePosixPath(rel)
    if not rel or p.is_absolute() or '..' in p.parts or '\\' in rel or ':' in rel or p.as_posix()!=rel or rel=='.':
        raise ValueError('Unsafe relative path')
    out = parent
    for part in p.parts:
        out = out / part
        if out.is_symlink():
            raise ValueError('Symlink in path')
    if parent not in out.resolve().parents:
        raise ValueError('Path leaves the root')
    return out


def copy_verified(src, dest, records):
    if dest.exists() or dest.is_symlink() or src in dest.resolve().parents or dest.resolve() in src.parents:
        raise ValueError('Choose a new destination outside the source tree.')
    if not records:
        raise ValueError('No files to copy.')
    dest.mkdir(parents=True, exist_ok=False)
    for rec in records:
        a, b = safe(src, rec['path']), safe(dest, rec['path'])
        if not a.is_file() or a.stat().st_size != rec['size']:
            raise ValueError('Source differs from manifest · '+str(a))
        b.parent.mkdir(parents=True, exist_ok=True)
        with a.open('rb') as reader, b.open('xb') as writer:
            shutil.copyfileobj(reader,writer,2**20)
        if digest(b) != rec['sha256']:
            raise ValueError('Verification failed · '+str(b))
    print(len(records), 'files copied and verified.')


def write(path, data):
    with path.open('x',encoding='utf8') as f:
        json.dump(data,f,ensure_ascii=False)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('operation',choices=['scan','backup','verify','restore','tools'])
    cli.add_argument('source',type=Path,help='Folder, or output JSON for tools')
    cli.add_argument('target',type=Path,nargs='?',help='Output file for scan, existing manifest for verify, new folder otherwise')
    cli.add_argument('--index',action='store_true',help='Include local text previews and searchable PDF text in scan output')
    a = cli.parse_args()
    op, src, dst = a.operation, a.source.resolve(), a.target
    if op=='tools':
        return write(src,dict(format='rahul.vault.1',files=[],environment=tools()))
    if dst is None or not src.is_dir():
        cli.error('Use a source directory and a target.')
    if op=='scan':
        data = scan(src,a.index)
        write(dst,data)
        print(len(data['files']),'files.',len(data['errors']),'read errors.')
        return 1 if data['errors'] else 0
    if op=='backup':
        data = scan(src,False)
        if data['errors']:
            raise ValueError('Unreadable files. Run scan for details before making a backup.')
        if dst.exists() or dst.is_symlink() or src in dst.resolve().parents:
            raise ValueError('Choose a new backup folder outside the source tree.')
        copy_verified(src,dst/'data',data['files'])
        write(dst/'manifest.json',data)
        return
    if op=='restore':
        data = json.loads((src/'manifest.json').read_text(encoding='utf8'))
        if data['format']!='rahul.vault.1' or (src/'data').is_symlink():
            raise ValueError('Invalid backup.')
        return copy_verified(src/'data',dst,data['files'])
    data = json.loads(dst.read_text(encoding='utf8'))
    if data['format']!='rahul.vault.1' or not data['files'] or data.get('errors'):
        raise ValueError('Expected a complete non-empty vault manifest.')
    bad = 0
    for rec in data['files']:
        path = safe(src,rec['path'])
        if not path.is_file() or digest(path)!=rec['sha256']:
            print('Changed or missing',rec['path'])
            bad += 1
    print(len(data['files']),'checked,',bad,'changed or missing.')
    return int(bool(bad))


if __name__=='__main__':
    try:
        sys.exit(main())
    except (OSError,ValueError,KeyError,TypeError) as exc:
        sys.exit('Stopped. Any incomplete copy must be kept separate. '+str(exc))
