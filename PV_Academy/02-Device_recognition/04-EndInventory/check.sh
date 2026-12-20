#!/usr/bin/env bash
set -euo pipefail
if (( $# != 4 )); then
    echo 'usage: bash check.sh mos shared singles isolated' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
mos=$1
shared=$2
singles=$3
isolated=$4
result=$(( ((((2 * mos) - (2 * shared)) - singles) - isolated) ))
printf 'Result (ends) = %s\n' "$result"
