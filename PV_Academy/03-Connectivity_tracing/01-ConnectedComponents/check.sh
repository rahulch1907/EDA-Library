#!/usr/bin/env bash
set -euo pipefail
if (( $# != 4 )); then
    echo 'usage: bash check.sh pieces contacts redundant target' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
pieces=$1
contacts=$2
redundant=$3
target=$4
result=$(( (((pieces - contacts) + redundant) - target) ))
printf 'Result (islands) = %s\n' "$result"
