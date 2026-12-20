#!/usr/bin/env bash
set -euo pipefail
if (( $# != 5 )); then
    echo 'usage: bash check.sh left_edge right_edge left_bias right_bias limit' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
left_edge=$1
right_edge=$2
left_bias=$3
right_bias=$4
limit=$5
result=$(( (0 > ((((limit - right_edge) + left_edge) + left_bias) + right_bias) ? 0 : ((((limit - right_edge) + left_edge) + left_bias) + right_bias)) ))
printf 'Result (nm) = %s\n' "$result"
