"""Deterministic synthetic volume and gate testing. No EDA executables."""
import sys,json
n=int(sys.argv[1]) if len(sys.argv)>1 else 12000
if not 1<=n<=250000: raise SystemExit('Choose 1 to 250000')
fault='--faults' in sys.argv
cases=[]
for i in range(1,n+1):
    expected='DIRTY' if i%4==0 else 'CLEAN'
    actual=('INCOMPLETE' if i%997==0 else ('CLEAN' if expected=='DIRTY' else 'DIRTY') if i%613==0 else expected) if fault else expected
    cases.append(dict(id='CORE_%06d'%i,mode='LVS' if i%5 else 'DRC',profile='training',expect=expected,observed=actual))
print(json.dumps(dict(schema='pvflow/1',profiles=dict(training=dict(tool='Fixture',slots=8,timeout=30)),cases=cases)))
