import sys

count = 0
for line in sys.stdin:
    fields = line.split()
    if fields and fields[-1] == "FAIL":
        count += 1
print(count)
