#!/usr/bin/env bash
set -euo pipefail
if (( $# != 5 )); then
    echo 'usage: bash check.sh banks lanes stages direct expanded' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
banks=$1
lanes=$2
stages=$3
direct=$4
expanded=$5
result=$(( ((((banks * lanes) * stages) + direct) - expanded) ))
printf 'Result (calls) = %s\n' "$result"
