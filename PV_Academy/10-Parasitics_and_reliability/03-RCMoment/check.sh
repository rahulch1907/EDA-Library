#!/usr/bin/env bash
set -euo pipefail
if (( $# != 5 )); then
    echo 'usage: bash check.sh trunk_ohm leaf_ohm near_ff far_ff target_fs' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
trunk_ohm=$1
leaf_ohm=$2
near_ff=$3
far_ff=$4
target_fs=$5
result=$(( (((trunk_ohm * (near_ff + far_ff)) + (leaf_ohm * far_ff)) - target_fs) ))
printf 'Result (fs) = %s\n' "$result"
