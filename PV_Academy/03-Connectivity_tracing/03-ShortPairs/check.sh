#!/usr/bin/env bash
set -euo pipefail
if (( $# != 3 )); then
    echo 'usage: bash check.sh groups2 groups3 groups4' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
groups2=$1
groups3=$2
groups4=$3
result=$(( ((groups2 + (3 * groups3)) + (6 * groups4)) ))
printf 'Result (pairs) = %s\n' "$result"
