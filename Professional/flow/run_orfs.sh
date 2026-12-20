#!/usr/bin/env bash
# Run from a trusted OpenROAD-flow-scripts installation with its environment loaded.
set -euo pipefail
: "${ORFS_ROOT:?Set ORFS_ROOT to the OpenROAD-flow-scripts checkout}"
here="$(cd -- "$(dirname -- "$0")" && pwd)"
[[ -f "$ORFS_ROOT/flow/Makefile" ]] || { echo "Missing ORFS flow/Makefile" >&2; exit 1; }
if [[ "$here" =~ [[:space:]] ]]; then echo "Use a path without spaces in WSL" >&2; exit 1; fi
export RILL_SRC="$here"
export FLOW_VARIANT="rill_$(date -u +%Y%m%d_%H%M%S)_$$"
mkdir -p "$here/runs"
dest="$here/runs/$FLOW_VARIANT"
mkdir "$dest"
printf '%s\n' "$FLOW_VARIANT" > "$dest/variant.txt"
sha256sum "$here"/{alu.v,config.mk,constraint.sdc} > "$dest/inputs.sha256"
git -C "$ORFS_ROOT" rev-parse HEAD > "$dest/revision.txt" || echo unknown > "$dest/revision.txt"
make -C "$ORFS_ROOT/flow" DESIGN_CONFIG="$here/config.mk" FLOW_VARIANT="$FLOW_VARIANT" 2>&1 | tee "$dest/build.log"
results="$ORFS_ROOT/flow/results/nangate45/rill_alu/$FLOW_VARIANT"
test -s "$results/6_final.gds"
sha256sum "$results/6_final.gds" | tee "$dest/output.sha256"
printf 'Inspect timing, congestion, DRC and power before acceptance.\n%s\n' "$results"
