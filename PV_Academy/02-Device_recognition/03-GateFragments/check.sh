#!/usr/bin/env bash
set -euo pipefail
if (( $# != 3 )); then
    echo 'usage: bash check.sh pieces accepted_joins expected' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
pieces=$1
accepted_joins=$2
expected=$3
result=$(( ((pieces - accepted_joins) - expected) ))
printf 'Result (pieces) = %s\n' "$result"
