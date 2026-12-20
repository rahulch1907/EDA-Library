#!/usr/bin/env bash
set -euo pipefail
if (( $# != 6 )); then
    echo 'usage: bash check.sh window keepout_a keepout_b common routed reported' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
window=$1
keepout_a=$2
keepout_b=$3
common=$4
routed=$5
reported=$6
result=$(( (((((window - keepout_a) - keepout_b) + common) - routed) - reported) ))
printf 'Result (µm²) = %s\n' "$result"
