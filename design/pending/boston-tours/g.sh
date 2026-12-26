#!/bin/zsh
# usage: r.sh views.json [query] ; takes the lock, renders, always cleans up
S=/private/tmp/claude-501/s/190133706550/scratchpad; W=/Users/edgargilchrist/tools/AudioChart/.claude/worktrees/boston-218568
for i in {1..9}; do l=$(sysctl -n vm.loadavg | awk '{print int($2)}'); w=$(sysctl -n vm.swapusage | awk '{print int($6)}'); [ $l -lt 8 ] && [ $w -lt 12000 ] && break; sleep 5; done; [ $l -ge 8 -o $w -ge 12000 ] && { echo BUSY $l $w; exit 4; }
mkdir /private/tmp/birdseye-heavy.lock 2>/dev/null || { echo LOCKED; cat /private/tmp/birdseye-heavy.lock/*; exit 3; }
echo "Boston $(date +%H:%M) tour flight" > /private/tmp/birdseye-heavy.lock/who
uptime; sysctl -n vm.swapusage
trap 'kill $(awk "{print \$2}" $S/pids) 2>/dev/null; rm -rf /private/tmp/birdseye-heavy.lock' EXIT
( source $S/up.sh ); cd $S; for i in {1..30}; do curl -s -o /dev/null http://127.0.0.1:9771/json && break; sleep 1; done; timeout 100 node fly.mjs "$1" "$2" "$3" "$4"; cd $W; timeout 80 node test/test_birdseye_footprint.mjs http://127.0.0.1:8871/www 9771; echo footprint $?
