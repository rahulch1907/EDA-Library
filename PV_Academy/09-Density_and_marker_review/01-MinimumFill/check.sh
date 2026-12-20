#!/usr/bin/env bash
set -euo pipefail
if (( $# != 4 )); then
    echo 'usage: bash check.sh window excluded metal floor_pct' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
window=$1
excluded=$2
metal=$3
floor_pct=$4
if (( excluded > window )); then exit 2; fi
result=$(( (0 > (((((window - excluded) * floor_pct) + 99)/100) - metal) ? 0 : (((((window - excluded) * floor_pct) + 99)/100) - metal)) ))
printf 'Result (µm²) = %s\n' "$result"
