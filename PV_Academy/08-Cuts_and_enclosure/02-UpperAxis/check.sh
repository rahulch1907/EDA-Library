#!/usr/bin/env bash
set -euo pipefail
if (( $# != 6 )); then
    echo 'usage: bash check.sh west east south north req_x req_y' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
west=$1
east=$2
south=$3
north=$4
req_x=$5
req_y=$6
result=$(( ((0 > (req_x - (west < east ? west : east)) ? 0 : (req_x - (west < east ? west : east))) > (req_y - (south < north ? south : north)) ? (0 > (req_x - (west < east ? west : east)) ? 0 : (req_x - (west < east ? west : east))) : (req_y - (south < north ? south : north))) ))
printf 'Result (nm) = %s\n' "$result"
