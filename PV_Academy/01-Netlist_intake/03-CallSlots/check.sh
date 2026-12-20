#!/usr/bin/env bash
set -euo pipefail
if (( $# != 4 )); then
    echo 'usage: bash check.sh instances signals supplies actual' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
instances=$1
signals=$2
supplies=$3
actual=$4
result=$(( ((instances * (signals + supplies)) - actual) ))
printf 'Result (slots) = %s\n' "$result"
