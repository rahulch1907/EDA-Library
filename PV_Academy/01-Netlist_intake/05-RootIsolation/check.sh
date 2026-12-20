#!/usr/bin/env bash
set -euo pipefail
if (( $# != 4 )); then
    echo 'usage: bash check.sh defined called test_roots intended' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
defined=$1
called=$2
test_roots=$3
intended=$4
result=$(( (((defined - called) - test_roots) - intended) ))
printf 'Result (roots) = %s\n' "$result"
