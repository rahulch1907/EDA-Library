#!/usr/bin/env bash
set -euo pipefail
if (( $# != 4 )); then
    echo 'usage: bash check.sh expired wrong_scope both outstanding' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
expired=$1
wrong_scope=$2
both=$3
outstanding=$4
result=$(( (((expired + wrong_scope) - both) - outstanding) ))
printf 'Result (findings) = %s\n' "$result"
