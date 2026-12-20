#!/usr/bin/env bash
set -euo pipefail
if (( $# != 4 )); then
    echo 'usage: bash check.sh ground mutual allocated total' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
ground=$1
mutual=$2
allocated=$3
total=$4
result=$(( ((ground + ((mutual * allocated)/100)) - total) ))
printf 'Result (aF) = %s\n' "$result"
