#!/usr/bin/env bash
set -euo pipefail
if (( $# != 4 )); then
    echo 'usage: bash check.sh pitch half_a half_b minimum' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
pitch=$1
half_a=$2
half_b=$3
minimum=$4
result=$(( (0 > (((minimum - pitch) + half_a) + half_b) ? 0 : (((minimum - pitch) + half_a) + half_b)) ))
printf 'Result (nm) = %s\n' "$result"
