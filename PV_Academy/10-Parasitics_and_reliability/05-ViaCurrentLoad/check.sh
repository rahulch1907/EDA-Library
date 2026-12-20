#!/usr/bin/env bash
set -euo pipefail
if (( $# != 5 )); then
    echo 'usage: bash check.sh cuts unavailable limit_ua utilization_pct demand_ua' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
cuts=$1
unavailable=$2
limit_ua=$3
utilization_pct=$4
demand_ua=$5
if (( unavailable > cuts )); then exit 2; fi
result=$(( (0 > (demand_ua - ((((cuts - unavailable) * limit_ua) * utilization_pct)/100)) ? 0 : (demand_ua - ((((cuts - unavailable) * limit_ua) * utilization_pct)/100))) ))
printf 'Result (µA) = %s\n' "$result"
