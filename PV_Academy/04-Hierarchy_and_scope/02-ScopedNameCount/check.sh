#!/usr/bin/env bash
set -euo pipefail
if (( $# != 4 )); then
    echo 'usage: bash check.sh instances private_per shared resolved' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
instances=$1
private_per=$2
shared=$3
resolved=$4
result=$(( (((instances * private_per) + shared) - resolved) ))
printf 'Result (nets) = %s\n' "$result"
