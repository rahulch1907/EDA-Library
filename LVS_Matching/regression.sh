#!/usr/bin/env bash
# From the extracted LVS_Matching folder, run bash regression.sh
set -euo pipefail
cd -- "$(dirname -- "$0")"
command -v node >/dev/null || { echo 'Node.js 18+ is required' >&2; exit 2; }
command -v tclsh >/dev/null || { echo 'Tcl 8.6 is required' >&2; exit 2; }
tclsh batch.tcl | awk -F '\t' '
NR == 1 { print; next }
{ print; n++; if ($5 == 1) ok++; if ($4 == "Mismatch") mismatch++ }
END {
  printf "%d of %d checks passed, including %d expected mismatches\n", ok,n,mismatch > "/dev/stderr"
  if (ok != n || !n) exit 1
}'
