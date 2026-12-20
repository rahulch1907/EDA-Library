#!/usr/bin/env bash
set -euo pipefail
if (( $# != 3 )); then
    echo 'usage: bash check.sh calls current approved_legacy' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
calls=$1
current=$2
approved_legacy=$3
result=$(( ((calls - current) - approved_legacy) ))
printf 'Result (calls) = %s\n' "$result"
