#!/usr/bin/env bash
set -euo pipefail
if (( $# != 4 )); then
    echo 'usage: bash check.sh scalar buses bits exported' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
scalar=$1
buses=$2
bits=$3
exported=$4
result=$(( ((scalar + (buses * bits)) - exported) ))
printf 'Result (pins) = %s\n' "$result"
