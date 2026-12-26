#!/bin/zsh
S=/private/tmp/claude-501/s/190133706550/scratchpad; W=/Users/edgargilchrist/tools/AudioChart/.claude/worktrees/boston-218568; cd $W
until [ $(sysctl -n vm.loadavg | awk '{print int($2)}') -lt 8 ] && mkdir /private/tmp/birdseye-heavy.lock 2>/dev/null; do sleep 5; done
echo "Boston $(date +%H:%M) tests" > /private/tmp/birdseye-heavy.lock/who
trap 'kill $(awk "{print \$2}" $S/pids) 2>/dev/null; rm -rf /private/tmp/birdseye-heavy.lock' EXIT
for t in test_channel_routing.js test_route_hazard_clearance.js; do p=$(git ls-files | grep "\(^\|/\)$t$" | head -1); node $p > $S/$t.log 2>&1; echo "$t $?"; tail -2 $S/$t.log; done
( source $S/up.sh ); for i in {1..30}; do curl -s -o /dev/null http://127.0.0.1:9771/json && break; sleep 1; done
node test/test_birdseye_footprint.mjs http://127.0.0.1:8871/www 9771 > $S/fp.log 2>&1; echo "footprint $?"; tail -4 $S/fp.log
