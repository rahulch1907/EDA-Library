"""Run from the exercise folder. Only run code you have reviewed."""
import sys,json
from pathlib import Path
if len(sys.argv)>2 or sys.argv[1:] not in ([],['--reference']):
    raise SystemExit('Use python3 grade.py [--reference]')
if len(sys.argv)==2:
    from check import measure
else:
    from exercise import measure
root=Path(__file__).parent
errors=0
for filename,expected in zip(('sample','corrected','challenge'),(1, 0, 3)):
    data=json.loads((root/(filename+'.json')).read_text(encoding='utf-8'))
    try:
        out=measure(**data)
        ok=type(out) is int and out==expected
        print(filename,'PASS' if ok else 'REVIEW','expected',expected,'got',out)
        errors+=int(not ok)
    except Exception as e:
        print(filename,type(e).__name__,str(e))
        errors+=1
raise SystemExit(int(errors>0))
