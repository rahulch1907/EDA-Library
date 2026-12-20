import sys, json
job=json.load(sys.stdin)
data=job['data']
# Compute one number for each exact field name. See the brief in the input.
out={k:None for k in job['fields']}
print(json.dumps(out,allow_nan=False))
