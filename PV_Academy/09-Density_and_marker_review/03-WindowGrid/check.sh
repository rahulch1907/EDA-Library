#!/usr/bin/env bash
set -euo pipefail
if (( $# != 5 )); then
    echo 'usage: bash check.sh width height span step scanned' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
width=$1
height=$2
span=$3
step=$4
scanned=$5
if (( step == 0 || width < span || height < span )); then exit 2; fi
result=$(( (((((width - span)/step) + 1) * (((height - span)/step) + 1)) - scanned) ))
printf 'Result (windows) = %s\n' "$result"
