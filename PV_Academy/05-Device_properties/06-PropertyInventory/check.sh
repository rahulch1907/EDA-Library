#!/usr/bin/env bash
set -euo pipefail
if (( $# != 4 )); then
    echo 'usage: bash check.sh paired required_per_device fields_seen optional_seen' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
paired=$1
required_per_device=$2
fields_seen=$3
optional_seen=$4
result=$(( (((paired * required_per_device) - fields_seen) + optional_seen) ))
printf 'Result (values) = %s\n' "$result"
