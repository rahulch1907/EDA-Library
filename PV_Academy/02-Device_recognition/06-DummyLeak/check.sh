#!/usr/bin/env bash
set -euo pipefail
if (( $# != 4 )); then
    echo 'usage: bash check.sh rows live_per_row spare_live extracted' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
rows=$1
live_per_row=$2
spare_live=$3
extracted=$4
result=$(( ((extracted - (rows * live_per_row)) - spare_live) ))
printf 'Result (devices) = %s\n' "$result"
