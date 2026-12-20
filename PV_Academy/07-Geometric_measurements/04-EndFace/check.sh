#!/usr/bin/env bash
set -euo pipefail
if (( $# != 4 )); then
    echo 'usage: bash check.sh tip obstacle extension minimum' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
tip=$1
obstacle=$2
extension=$3
minimum=$4
result=$(( (0 > (((minimum - obstacle) + tip) + extension) ? 0 : (((minimum - obstacle) + tip) + extension)) ))
printf 'Result (nm) = %s\n' "$result"
