#!/usr/bin/env bash
set -euo pipefail
if (( $# != 5 )); then
    echo 'usage: bash check.sh cells corners modes exclusions completed' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
cells=$1
corners=$2
modes=$3
exclusions=$4
completed=$5
result=$(( ((((cells * corners) * modes) - exclusions) - completed) ))
printf 'Result (jobs) = %s\n' "$result"
