#!/usr/bin/env bash
set -euo pipefail
if (( $# != 4 )); then
    echo 'usage: bash check.sh parent_hidden nested_hidden intersection reported' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
parent_hidden=$1
nested_hidden=$2
intersection=$3
reported=$4
result=$(( (((parent_hidden + nested_hidden) - intersection) - reported) ))
printf 'Result (devices) = %s\n' "$result"
