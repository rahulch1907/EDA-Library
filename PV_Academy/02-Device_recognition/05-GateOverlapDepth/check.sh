#!/usr/bin/env bash
set -euo pipefail
if (( $# != 5 )); then
    echo 'usage: bash check.sh active_low active_high gate_low gate_high required' >&2
    exit 2
fi
for value in "$@"; do
    [[ "$value" =~ ^(0|[1-9][0-9]{0,4})$ ]] || { echo 'Expected decimal 0 to 99999' >&2; exit 2; }
done
active_low=$1
active_high=$2
gate_low=$3
gate_high=$4
required=$5
result=$(( (0 > (required - ((active_low - gate_low) < (gate_high - active_high) ? (active_low - gate_low) : (gate_high - active_high))) ? 0 : (required - ((active_low - gate_low) < (gate_high - active_high) ? (active_low - gate_low) : (gate_high - active_high)))) ))
printf 'Result (nm) = %s\n' "$result"
