#!/usr/bin/env bash
set -euo pipefail
runner="$(dirname -- "$0")/jobs.py"
dest="$(mktemp -d ./attempts.XXXXXX)"
echo "$dest"
status=0
for workers in 1 4; do
  time python3 -I -B "$runner" evaluate "${2:-1}" "${1:?Supply your trusted Python script}" --runs "${3:-10}" --workers "$workers" > "$dest/results-$workers.json" || status=1
done
exit "$status"
