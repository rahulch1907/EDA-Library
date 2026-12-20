#!/usr/bin/env bash
set -euo pipefail
if (( $# != 6 )); then
    echo 'usage: bash check.sh lo_a hi_a lo_b hi_b cut margin' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
lo_a=$1
hi_a=$2
lo_b=$3
hi_b=$4
cut=$5
margin=$6
result=$(( (0 > ((cut + (2 * margin)) - (0 > ((hi_a < hi_b ? hi_a : hi_b) - (lo_a > lo_b ? lo_a : lo_b)) ? 0 : ((hi_a < hi_b ? hi_a : hi_b) - (lo_a > lo_b ? lo_a : lo_b)))) ? 0 : ((cut + (2 * margin)) - (0 > ((hi_a < hi_b ? hi_a : hi_b) - (lo_a > lo_b ? lo_a : lo_b)) ? 0 : ((hi_a < hi_b ? hi_a : hi_b) - (lo_a > lo_b ? lo_a : lo_b))))) ))
printf 'Result (nm) = %s\n' "$result"
