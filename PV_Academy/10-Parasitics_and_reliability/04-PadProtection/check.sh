#!/usr/bin/env bash
set -euo pipefail
if (( $# != 3 )); then
    echo 'usage: bash check.sh upper_only lower_only neither' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
upper_only=$1
lower_only=$2
neither=$3
result=$(( ((upper_only + lower_only) + neither) ))
printf 'Result (pads) = %s\n' "$result"
