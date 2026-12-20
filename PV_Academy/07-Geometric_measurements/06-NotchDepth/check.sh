#!/usr/bin/env bash
set -euo pipefail
if (( $# != 5 )); then
    echo 'usage: bash check.sh mouth depth trigger shallow deep' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
mouth=$1
depth=$2
trigger=$3
shallow=$4
deep=$5
result=$(( (0 > (((depth >= trigger) ? deep : shallow) - mouth) ? 0 : (((depth >= trigger) ? deep : shallow) - mouth)) ))
printf 'Result (nm) = %s\n' "$result"
