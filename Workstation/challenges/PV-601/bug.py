import csv
with open("runs.csv") as f:
    data = csv.reader(f)
    next(data)
    rows = [(a,b,int(c)) for a,b,c in data]
print(sum(r[1] == "FAIL" for r in rows))
