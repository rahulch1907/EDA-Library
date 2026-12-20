#!/usr/bin/env bash
set -euo pipefail
if (( $# != 3 )); then
    echo 'usage: bash check.sh current retained approved_new' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
current=$1
retained=$2
approved_new=$3
result=$(( ((current - retained) - approved_new) ))
printf 'Result (findings) = %s\n' "$result"
