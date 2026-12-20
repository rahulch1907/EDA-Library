#!/usr/bin/env bash
set -euo pipefail
if (( $# != 3 )); then
    echo 'usage: bash check.sh opened closed ignored' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
opened=$1
closed=$2
ignored=$3
result=$(( ((opened - ignored) - closed) ))
printf 'Result (directives) = %s\n' "$result"
