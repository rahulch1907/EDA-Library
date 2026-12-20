#!/usr/bin/env bash
set -euo pipefail
if (( $# != 4 )); then
    echo 'usage: bash check.sh needed bundled imported overlap' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
needed=$1
bundled=$2
imported=$3
overlap=$4
result=$(( (((needed - bundled) - imported) + overlap) ))
printf 'Result (definitions) = %s\n' "$result"
