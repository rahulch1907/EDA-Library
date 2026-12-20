#!/usr/bin/env bash
set -euo pipefail
if (( $# != 5 )); then
    echo 'usage: bash check.sh crossings dummy blocked both found' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
crossings=$1
dummy=$2
blocked=$3
both=$4
found=$5
result=$(( ((((crossings - dummy) - blocked) + both) - found) ))
printf 'Result (channels) = %s\n' "$result"
