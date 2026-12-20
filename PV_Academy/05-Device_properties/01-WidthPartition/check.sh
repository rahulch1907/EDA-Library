#!/usr/bin/env bash
set -euo pipefail
if (( $# != 5 )); then
    echo 'usage: bash check.sh full_fingers full_nm edge_fingers edge_nm target' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
full_fingers=$1
full_nm=$2
edge_fingers=$3
edge_nm=$4
target=$5
result=$(( (((full_fingers * full_nm) + (edge_fingers * edge_nm)) - target) ))
printf 'Result (nm) = %s\n' "$result"
