#!/bin/bash
# heavy.sh WAITSECS CMD...: take the shared turn, run CMD with a watch on load and swap, then give the turn back (only ever our own)
L=/private/tmp/birdseye-heavy.lock; W=$1; shift
ld(){ sysctl -n vm.loadavg | awk '{print $2}'; }; sw(){ sysctl -n vm.swapusage | sed -E 's/.*used = ([0-9.]+)M.*/\1/'; }
T=$(( $(date +%s) + W )); while :; do
  if awk "BEGIN{exit !($(ld)<8 && $(sw)<12288)}" && mkdir $L 2>/dev/null; then break; fi
  [ $(date +%s) -ge $T ] && { echo "NO TURN: $(cat $L/* 2>/dev/null) load $(ld) swap $(sw)"; exit 75; }; sleep 5; done
echo "London $(date)" > $L/london; cp $L/london $L/who; echo "turn taken $(date +%T) load $(ld) swap $(sw)"
bye(){ for p in $(pgrep -f "remote-debugging-port=9653.*scratchpad/eye/prof"); do kill -9 $p 2>/dev/null; done; for p in $(lsof -tnP -iTCP:8931 -sTCP:LISTEN); do ps -o command= -p $p | grep -q 'rserve.mjs.*museum-galleries' && kill $p; done; [ -f $L/london ] && rm -f $L/london $L/who && rmdir $L; echo "turn given back $(date +%T) load $(ld) swap $(sw)"; }
trap bye EXIT; "$@" & C=$!
while kill -0 $C 2>/dev/null; do sleep 3; if awk "BEGIN{exit !($(ld)>15 || $(sw)>14336)}"; then echo "STOPPED: load $(ld) swap $(sw)"; pkill -P $C; kill $C; break; fi; done; wait $C 2>/dev/null
