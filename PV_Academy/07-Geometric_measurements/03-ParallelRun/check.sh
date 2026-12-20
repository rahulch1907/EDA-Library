#!/usr/bin/env bash
set -euo pipefail
if (( $# != 8 )); then
    echo 'usage: bash check.sh start_a end_a start_b end_b threshold gap tight wide' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
start_a=$1
end_a=$2
start_b=$3
end_b=$4
threshold=$5
gap=$6
tight=$7
wide=$8
result=$(( (0 > (((((end_a < end_b ? end_a : end_b) - (start_a > start_b ? start_a : start_b)) >= threshold) ? wide : tight) - gap) ? 0 : (((((end_a < end_b ? end_a : end_b) - (start_a > start_b ? start_a : start_b)) >= threshold) ? wide : tight) - gap)) ))
printf 'Result (nm) = %s\n' "$result"
