#!/usr/bin/env bash
set -euo pipefail
if (( $# != 4 )); then
    echo 'usage: bash check.sh frontier children leaves_per_child visited' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
frontier=$1
children=$2
leaves_per_child=$3
visited=$4
result=$(( (((frontier * children) * leaves_per_child) - visited) ))
printf 'Result (leaves) = %s\n' "$result"
