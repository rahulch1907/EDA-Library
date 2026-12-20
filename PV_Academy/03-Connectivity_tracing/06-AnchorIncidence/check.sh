#!/usr/bin/env bash
set -euo pipefail
if (( $# != 5 )); then
    echo 'usage: bash check.sh device_ends external_ports globals_count visits duplicates' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
device_ends=$1
external_ports=$2
globals_count=$3
visits=$4
duplicates=$5
result=$(( ((((device_ends + external_ports) + globals_count) - visits) + duplicates) ))
printf 'Result (terminals) = %s\n' "$result"
