#!/usr/bin/env bash
set -euo pipefail
if (( $# != 4 )); then
    echo 'usage: bash check.sh nom_left nom_right shift_right minimum' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
nom_left=$1
nom_right=$2
shift_right=$3
minimum=$4
result=$(( (0 > (minimum - ((nom_left + shift_right) < (nom_right - shift_right) ? (nom_left + shift_right) : (nom_right - shift_right))) ? 0 : (minimum - ((nom_left + shift_right) < (nom_right - shift_right) ? (nom_left + shift_right) : (nom_right - shift_right)))) ))
printf 'Result (nm) = %s\n' "$result"
