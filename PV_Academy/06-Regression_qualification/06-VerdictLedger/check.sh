#!/usr/bin/env bash
set -euo pipefail
if (( $# != 5 )); then
    echo 'usage: bash check.sh expected passed failed inconclusive skipped' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
expected=$1
passed=$2
failed=$3
inconclusive=$4
skipped=$5
result=$(( ((((expected - passed) - failed) - inconclusive) - skipped) ))
printf 'Result (jobs) = %s\n' "$result"
