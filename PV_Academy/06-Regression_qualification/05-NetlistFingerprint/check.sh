#!/usr/bin/env bash
set -euo pipefail
if (( $# != 4 )); then
    echo 'usage: bash check.sh added removed changed explained' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
added=$1
removed=$2
changed=$3
explained=$4
result=$(( (((added + removed) + changed) - explained) ))
printf 'Result (cells) = %s\n' "$result"
