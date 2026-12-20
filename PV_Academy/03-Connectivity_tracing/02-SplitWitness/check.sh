#!/usr/bin/env bash
set -euo pipefail
if (( $# != 4 )); then
    echo 'usage: bash check.sh whole double_split triple_split observed' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
whole=$1
double_split=$2
triple_split=$3
observed=$4
result=$(( (((observed - whole) - double_split) - triple_split) ))
printf 'Result (fragments) = %s\n' "$result"
