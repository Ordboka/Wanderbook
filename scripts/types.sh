#!/bin/bash
# The type check, but it remembers the last one and looks only at what changed since.
# Several people and agents can check at once: each takes a memory nobody else is using. Any memory will do, a recent one is faster.
D=$(dirname "$(readlink -f "$0")")/../.cache/types; mkdir -p "$D"
if command -v flock >/dev/null; then
  for i in 1 2 3 4 5 6; do
    exec 8>"$D/$i.lock"
    flock -n 8 && { npx tsc --noEmit --incremental --tsBuildInfoFile "$D/$i.json" "$@" 8>&-; exit; }
  done
fi
exec npx tsc --noEmit "$@"
