#!/usr/bin/env bash
set -euo pipefail
if (( $# != 4 )); then
    echo 'usage: bash check.sh track notch_top notch_bottom minimum' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
track=$1
notch_top=$2
notch_bottom=$3
minimum=$4
result=$(( (0 > (((minimum - track) + notch_top) + notch_bottom) ? 0 : (((minimum - track) + notch_top) + notch_bottom)) ))
printf 'Result (nm) = %s\n' "$result"
