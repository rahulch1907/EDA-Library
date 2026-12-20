#!/usr/bin/env bash
set -euo pipefail
if (( $# != 3 )); then
    echo 'usage: bash check.sh raw approved_links expected' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
raw=$1
approved_links=$2
expected=$3
result=$(( ((expected - raw) + approved_links) ))
printf 'Result (nets) = %s\n' "$result"
