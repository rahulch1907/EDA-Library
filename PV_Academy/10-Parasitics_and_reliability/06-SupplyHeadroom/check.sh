#!/usr/bin/env bash
set -euo pipefail
if (( $# != 4 )); then
    echo 'usage: bash check.sh current_ma route_mohm return_mohm allowed_uv' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
current_ma=$1
route_mohm=$2
return_mohm=$3
allowed_uv=$4
result=$(( (0 > ((current_ma * (route_mohm + return_mohm)) - allowed_uv) ? 0 : ((current_ma * (route_mohm + return_mohm)) - allowed_uv)) ))
printf 'Result (µV) = %s\n' "$result"
