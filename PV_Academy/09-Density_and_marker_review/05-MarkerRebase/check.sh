#!/usr/bin/env bash
set -euo pipefail
if (( $# != 4 )); then
    echo 'usage: bash check.sh baseline removed introduced observed' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
baseline=$1
removed=$2
introduced=$3
observed=$4
result=$(( (((observed - baseline) + removed) - introduced) ))
printf 'Result (markers) = %s\n' "$result"
