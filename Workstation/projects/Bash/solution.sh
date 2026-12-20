#!/usr/bin/env bash
set -eu
count=0
while read -r cell status; do
  if [[ "$status" == FAIL ]]; then count=$((count+1)); fi
done
printf "%s\n" "$count"
