#!/usr/bin/env bash
set -euo pipefail
if (( $# != 4 )); then
    echo 'usage: bash check.sh raw double_hits triple_hits expected' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
raw=$1
double_hits=$2
triple_hits=$3
expected=$4
result=$(( (((raw - double_hits) - (2 * triple_hits)) - expected) ))
printf 'Result (markers) = %s\n' "$result"
