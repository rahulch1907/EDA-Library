#!/usr/bin/env bash
set -euo pipefail
if (( $# != 4 )); then
    echo 'usage: bash check.sh instances bad_pins repaired residual' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
instances=$1
bad_pins=$2
repaired=$3
residual=$4
result=$(( (((instances * bad_pins) - repaired) - residual) ))
printf 'Result (terminals) = %s\n' "$result"
