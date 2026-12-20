#!/usr/bin/env bash
set -euo pipefail
if (( $# != 4 )); then
    echo 'usage: bash check.sh drawn left_trim right_trim reference' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
drawn=$1
left_trim=$2
right_trim=$3
reference=$4
result=$(( (((drawn - left_trim) - right_trim) - reference) ))
printf 'Result (nm) = %s\n' "$result"
