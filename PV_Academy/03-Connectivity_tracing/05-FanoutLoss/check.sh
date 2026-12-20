#!/usr/bin/env bash
set -euo pipefail
if (( $# != 5 )); then
    echo 'usage: bash check.sh blocks loads_per_block local extra_sinks traced' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
blocks=$1
loads_per_block=$2
local=$3
extra_sinks=$4
traced=$5
result=$(( ((((blocks * loads_per_block) + local) + extra_sinks) - traced) ))
printf 'Result (loads) = %s\n' "$result"
