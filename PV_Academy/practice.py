#!/usr/bin/env python3
"""Run the original synthetic course examples in one or all supported languages."""
import argparse,csv,json,subprocess,sys
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from collections import Counter
root=Path(__file__).resolve().parent
cases=[('sample.json','expected.txt'),('corrected.json','alternate-expected.txt'),('challenge.json','challenge-expected.txt')]
langs={'python':[sys.executable,'-I','-B','check.py'],'tcl':['tclsh','check.tcl'],'bash':['bash','check.sh']}
def check(args):
    row,lang,case=args
    name,out=case
    folder=(root/row['path']).resolve()
    if root not in folder.parents:
        raise ValueError('Invalid course folder')
    data=json.loads((folder/name).read_text(encoding='utf8'))
    values=[str(data[k]) for k in row['fields']]
    cmd=langs[lang]+([name] if lang=='python' else values)
    target=(folder/out).read_text(encoding='utf8').strip()
    try:
        p=subprocess.run(cmd,cwd=folder,capture_output=True,timeout=8,text=True,encoding='utf-8')
        actual=p.stdout.strip() if p.returncode==0 else p.stderr.strip() or f'Exit {p.returncode}'
        ok=p.returncode==0 and actual==target
    except (OSError,subprocess.TimeoutExpired) as e:
        actual=str(e);ok=False
    return [row['chapter'],row['name'],lang,name,target,actual,'PASS' if ok else 'FAIL']
def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--chapter',type=int,choices=range(1,11))
    parser.add_argument('--language',choices=['all',*langs],default='all')
    parser.add_argument('--report',help='New CSV filename. An existing report is never overwritten.')
    args=parser.parse_args()
    lessons=json.loads((root/'index.json').read_text(encoding='utf-8'))
    items=[r for r in lessons if not args.chapter or r['chapter']==args.chapter]
    if len(items)!=(6 if args.chapter else 60):parser.error('Incomplete course index')
    selected=list(langs) if args.language=='all' else [args.language]
    jobs=[(row,lang,c) for row in items for lang in selected for c in cases]
    if args.report and Path(args.report).exists():parser.error('Choose a new report filename')
    with ThreadPoolExecutor(max_workers=3) as pool:
        results=list(pool.map(check,jobs))
    if args.report:
        with open(args.report,'x',encoding='utf8',newline='') as f:
            w=csv.writer(f)
            w.writerow(['chapter','lab','language','input','expected','actual','status'])
            w.writerows(results)
    errors=[r for r in results if r[-1]=='FAIL']
    for r in errors[:10]:print(' | '.join(map(str,r)),file=sys.stderr)
    counts=Counter(r[2] for r in results if r[-1]=='PASS')
    for lang in selected:print(lang,counts[lang],'/',len(items)*3)
    print(f'{len(jobs)-len(errors)} of {len(jobs)} examples matched their expected output.')
    return int(bool(errors))
if __name__=='__main__':raise SystemExit(main())
