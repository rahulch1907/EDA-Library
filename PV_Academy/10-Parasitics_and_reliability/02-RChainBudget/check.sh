#!/usr/bin/env bash
set -euo pipefail
if (( $# != 5 )); then
    echo 'usage: bash check.sh segments segment_mohm vias via_mohm budget' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
segments=$1
segment_mohm=$2
vias=$3
via_mohm=$4
budget=$5
result=$(( (0 > (((segments * segment_mohm) + (vias * via_mohm)) - budget) ? 0 : (((segments * segment_mohm) + (vias * via_mohm)) - budget)) ))
printf 'Result (mΩ) = %s\n' "$result"
