#!/usr/bin/env bash
set -euo pipefail
if (( $# != 4 )); then
    echo 'usage: bash check.sh active n_tag p_tag dual' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
active=$1
n_tag=$2
p_tag=$3
dual=$4
result=$(( (((active - n_tag) - p_tag) + (2 * dual)) ))
printf 'Result (channels) = %s\n' "$result"
