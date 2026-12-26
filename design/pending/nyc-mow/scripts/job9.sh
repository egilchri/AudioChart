S=/private/tmp/claude-501/s/618649730987/scratchpad; cd $S; W=/Users/edgargilchrist/tools/AudioChart/.claude/worktrees/central-park-rocks
for i in $(seq 170); do if bash heavy.sh start > h.txt 2>&1; then cat h.txt
  W=16000 perl -e 'alarm 110; exec @ARGV' node look.mjs reload f0:40.7480:-73.9860:900:20:62; W=6000 node look.mjs keep f1:40.7655:-73.9770:900:200:62 met3:40.7797:-73.9640:300:70:35; CLOCK=20:30 W=15000 perl -e 'alarm 110; exec @ARGV' node look.mjs reload night:40.7580:-73.9790:1300:15:58
  perl -e 'alarm 240; exec @ARGV' node whole.mjs; echo "flight exit $?"
  perl -e 'alarm 100; exec @ARGV' node $W/test/test_birdseye_footprint.mjs http://127.0.0.1:8795 9591 | tail -8; echo footprint done
  for r in new-york-harbor sf-bay london boston-harbor; do perl -e 'alarm 60; exec @ARGV' node err2.mjs 9591 http://127.0.0.1:8795 $r | cut -c1-260; done
  bash heavy.sh stop >/dev/null; for k in $(seq 60); do bash heavy.sh start lockonly >/dev/null && break; sleep 20; done; cd $W; rm -f $S/t_*.txt
  for t in test_parser.js test_query.js test_birdseye_static.js test_tube.js test_air_desk.mjs test_ship_feed.mjs test_route_hazard_clearance.js; do (node test/$t > $S/o_$t.log 2>&1; echo "$t exit $?" > $S/t_$t.txt) & done; wait; cat $S/t_*.txt
  node test/test_channel_routing.js > $S/cr6.log 2>&1; echo "channel exit $?"; grep FAIL $S/cr6.log | cut -c1-110
  uptime; bash $S/heavy.sh stop; exit 0; fi; sleep 20; done; echo "NEVER FREE"; cat h.txt
