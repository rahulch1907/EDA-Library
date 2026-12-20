"""Worked solution for case 1. Count paired signatures by leaf master."""
import collections,json,sys
q=json.load(sys.stdin)
if q['id']!=1:raise SystemExit('Use the first Meridian ticket.')
d=q['input']
groups=collections.Counter()
paths=set()
for path,device,signature in d['events']:
    paths.add(path)
    groups[d['instances'][path],signature]+=1
lead=sorted(groups,key=lambda key:(-groups[key],key))[0]
n=len(d['events'])
print(json.dumps(dict(paths=len(paths),groups=len(groups),peak=groups[lead],
                      residual=n-groups[lead],hold=sum(count>=n*d['fraction'] for count in groups.values()))))
