#!/bin/bash
# queue.sh <cores> <command ...>   waits until that many cores are free, then runs the command.
# For everything heavy (tests, pictures), so that people and agents who work here at the same time do not drown the machine.
# Whoever came first is served first, and a command that dies gives its cores back. Two cores are only for commands that
# need just one: those are quick, and do not stand in line behind the big ones.
[ -n "$QUEUED" ] && { shift; exec "$@"; } # already has its cores
D=$(dirname "$(readlink -f "$0")")/../.cache/queue; mkdir -p "$D"
all=$(($(nproc) - 2)); [ $all -lt 1 ] && all=1
need=$1; shift; [ "$need" -gt $all ] && need=$all
exec {gate}>"$D/gate"
if [ "$need" = 1 ]; then all=$(nproc); else flock $gate; fi # only the first in line collects cores, so nobody waits for each other
held=()
while :; do
  for ((i = 1; i <= all && ${#held[@]} < need; i++)); do
    [[ " ${mine[*]} " == *" $i "* ]] && continue
    exec {fd}>"$D/core-$i"
    if flock -n $fd; then held+=($fd); mine+=($i); else exec {fd}>&-; fi
  done
  [ ${#held[@]} -ge "$need" ] && break
  sleep 0.3
done
exec {gate}>&-
(for fd in "${held[@]}"; do exec {fd}>&-; done; QUEUED=1 exec "$@")
