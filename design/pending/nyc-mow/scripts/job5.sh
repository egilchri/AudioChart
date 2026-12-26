S=/private/tmp/claude-501/s/618649730987/scratchpad; cd $S; W=/Users/edgargilchrist/tools/AudioChart/.claude/worktrees/central-park-rocks
for i in $(seq 180); do if bash heavy.sh start > h.txt 2>&1; then cat h.txt
  perl -e 'alarm 130; exec @ARGV' node sights.mjs; echo "flight exit $?"
  for r in new-york-harbor sf-bay london boston-harbor; do perl -e 'alarm 50; exec @ARGV' node err2.mjs 9591 http://127.0.0.1:8795 $r | cut -c1-80; done
  kill $(cat c1.pid) $(cat s95.pid); rm -f c1.pid s95.pid; sleep 10; cd $W; rm -f $S/t_*.txt
  for t in test_parser.js test_query.js test_birdseye_static.js test_tube.js test_air_desk.mjs test_ship_feed.mjs test_route_hazard_clearance.js; do (node test/$t > /dev/null 2>&1; echo "$t exit $?" > $S/t_$t.txt) & done; wait; cat $S/t_*.txt
  node test/test_channel_routing.js > $S/cr6.log 2>&1; echo "channel exit $?"; grep FAIL $S/cr6.log | cut -c1-110
  uptime; bash $S/heavy.sh stop; exit 0; fi; sleep 20; done; echo "NEVER FREE"; cat h.txt
