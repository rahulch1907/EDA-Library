#!/usr/bin/env bash
set -euo pipefail
if (( $# != 5 )); then
    echo 'usage: bash check.sh reports stale duplicate both expected' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
reports=$1
stale=$2
duplicate=$3
both=$4
expected=$5
result=$(( ((((expected - reports) + stale) + duplicate) - both) ))
printf 'Result (reports) = %s\n' "$result"
