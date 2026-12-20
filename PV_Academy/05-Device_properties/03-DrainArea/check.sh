#!/usr/bin/env bash
set -euo pipefail
if (( $# != 6 )); then
    echo 'usage: bash check.sh rect_w rect_h extra_w extra_h overlap target' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
rect_w=$1
rect_h=$2
extra_w=$3
extra_h=$4
overlap=$5
target=$6
result=$(( ((((rect_w * rect_h) + (extra_w * extra_h)) - overlap) - target) ))
printf 'Result (nm²) = %s\n' "$result"
