#!/usr/bin/env bash
set -euo pipefail
if (( $# != 4 )); then
    echo 'usage: bash check.sh perim_a perim_b shared target' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
perim_a=$1
perim_b=$2
shared=$3
target=$4
result=$(( (((perim_a + perim_b) - (2 * shared)) - target) ))
printf 'Result (nm) = %s\n' "$result"
