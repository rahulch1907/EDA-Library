#!/usr/bin/env bash
set -euo pipefail
if (( $# != 5 )); then
    echo 'usage: bash check.sh west east south north limit' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
west=$1
east=$2
south=$3
north=$4
limit=$5
result=$(( (0 > (limit - (((west < east ? west : east) < south ? (west < east ? west : east) : south) < north ? ((west < east ? west : east) < south ? (west < east ? west : east) : south) : north)) ? 0 : (limit - (((west < east ? west : east) < south ? (west < east ? west : east) : south) < north ? ((west < east ? west : east) < south ? (west < east ? west : east) : south) : north))) ))
printf 'Result (nm) = %s\n' "$result"
