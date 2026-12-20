#!/usr/bin/env bash
set -euo pipefail
if (( $# != 4 )); then
    echo 'usage: bash check.sh nominal measured lower_margin upper_margin' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
nominal=$1
measured=$2
lower_margin=$3
upper_margin=$4
result=$(( ((0 > ((nominal - lower_margin) - measured) ? 0 : ((nominal - lower_margin) - measured)) > ((measured - nominal) - upper_margin) ? (0 > ((nominal - lower_margin) - measured) ? 0 : ((nominal - lower_margin) - measured)) : ((measured - nominal) - upper_margin)) ))
printf 'Result (nm) = %s\n' "$result"
