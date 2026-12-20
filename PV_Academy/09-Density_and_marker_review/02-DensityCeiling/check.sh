#!/usr/bin/env bash
set -euo pipefail
if (( $# != 5 )); then
    echo 'usage: bash check.sh usable original added overlap max_pct' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
usable=$1
original=$2
added=$3
overlap=$4
max_pct=$5
result=$(( (0 > (((original + added) - overlap) - ((usable * max_pct)/100)) ? 0 : (((original + added) - overlap) - ((usable * max_pct)/100))) ))
printf 'Result (µm²) = %s\n' "$result"
