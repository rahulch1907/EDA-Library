#!/usr/bin/env python3
"""Filter unquoted classification CSV. Use python3 triage.py candidate.csv > changes.csv"""
import re
import sys
from pathlib import Path
mode, prefix = 'ALL', ''
if len(sys.argv) != 2:
    sys.exit('Supply one CSV path.')
lines = Path(sys.argv[1]).read_text(encoding='utf-8-sig').splitlines()
if not 2 <= len(lines) <= 5001 or lines[0] != 'id,expected,observed':
    sys.exit('Invalid header or number of rows.')
seen, changes = set(), ['id,classification']
for i, row in enumerate(lines[1:], 2):
    if not re.fullmatch(r'[A-Za-z0-9_][A-Za-z0-9_.-]{0,62},[01],[01]', row):
        sys.exit(f'Invalid row {i}')
    key, expected, actual = row.split(',')
    if key in seen:
        sys.exit(f'Duplicate ID on row {i}')
    seen.add(key)
    if expected != actual and key.startswith(prefix):
        state = 'EXTRA' if actual == '1' else 'MISSING'
        if mode in ('ALL', state):
            changes.append(f'{key},{state}')
print('\n'.join(changes))
