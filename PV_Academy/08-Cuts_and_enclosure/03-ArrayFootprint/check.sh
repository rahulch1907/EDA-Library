#!/usr/bin/env bash
set -euo pipefail
if (( $# != 5 )); then
    echo 'usage: bash check.sh count cut gap enclosure landing' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
count=$1
cut=$2
gap=$3
enclosure=$4
landing=$5
result=$(( (0 > ((((count * cut) + ((count - 1) * gap)) + (2 * enclosure)) - landing) ? 0 : ((((count * cut) + ((count - 1) * gap)) + (2 * enclosure)) - landing)) ))
printf 'Result (nm) = %s\n' "$result"
