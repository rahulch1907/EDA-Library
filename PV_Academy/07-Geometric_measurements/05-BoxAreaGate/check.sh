#!/usr/bin/env bash
set -euo pipefail
if (( $# != 5 )); then
    echo 'usage: bash check.sh box_w box_h hole_w hole_h min_area' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
box_w=$1
box_h=$2
hole_w=$3
hole_h=$4
min_area=$5
result=$(( (0 > ((min_area - (box_w * box_h)) + (hole_w * hole_h)) ? 0 : ((min_area - (box_w * box_h)) + (hole_w * hole_h))) ))
printf 'Result (nm²) = %s\n' "$result"
