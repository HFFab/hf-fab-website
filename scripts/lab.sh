#!/bin/bash
set -eu
for mode in mobile desktop; do
  flags=()
  if [ "$mode" = desktop ]; then flags+=(--preset=desktop); fi
  file="$(mktemp --suffix=.json)"
  npx --no-install lighthouse "$1" "${flags[@]}" --output=json --output-path="$file" --chrome-flags="--headless --no-sandbox --ignore-certificate-errors" --quiet
  node scripts/scores.mjs "$mode" "$file"
  rm -f "$file"
done
