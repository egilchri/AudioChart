cd /private/tmp/claude-501/s/618649730987/scratchpad; W=/Users/edgargilchrist/tools/AudioChart/.claude/worktrees/central-park-rocks
for i in $(seq 180); do if bash heavy.sh start > h.txt 2>&1; then cat h.txt
  perl -e 'alarm 240; exec @ARGV' node full.mjs; echo "flight exit $?"
  for r in new-york-harbor sf-bay london boston-harbor; do perl -e 'alarm 50; exec @ARGV' node err2.mjs 9591 http://127.0.0.1:8795 $r | cut -c1-110; done
  perl -e 'alarm 90; exec @ARGV' node $W/test/test_birdseye_footprint.mjs http://127.0.0.1:8795 9591 | tail -4 | cut -c1-200; echo "footprint exit ${PIPESTATUS[0]}"
  kill $(cat c1.pid) $(cat s95.pid); rm -f c1.pid s95.pid; sleep 15; cd $W
  for t in test_parser.js test_query.js test_birdseye_static.js test_tube.js test_air_desk.mjs test_ship_feed.mjs test_route_hazard_clearance.js; do node test/$t > /dev/null 2>&1; echo "$t exit $?"; done
  uptime; node test/test_channel_routing.js > $OLDPWD/cr6.log 2>&1; echo "channel exit $?"; grep FAIL $OLDPWD/cr6.log | cut -c1-110
  sysctl vm.swapusage; uptime; bash /private/tmp/claude-501/s/618649730987/scratchpad/heavy.sh stop; exit 0; fi; sleep 20; done; echo "NEVER FREE"; cat h.txt
