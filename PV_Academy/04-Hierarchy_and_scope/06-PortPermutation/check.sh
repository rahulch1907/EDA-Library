#!/usr/bin/env bash
set -euo pipefail
if (( $# != 3 )); then
    echo 'usage: bash check.sh swapped_calls other_positions mismatched' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
swapped_calls=$1
other_positions=$2
mismatched=$3
result=$(( ((mismatched - (2 * swapped_calls)) - other_positions) ))
printf 'Result (bindings) = %s\n' "$result"
