S=/private/tmp/claude-501/s/712512866041/scratchpad; cd /Users/edgargilchrist/tools/AudioChart/.claude/worktrees/museum-galleries
echo "== browser checks"; bash $S/heavy.sh 1500 bash $S/chk2.sh 2>&1 | tail -60
echo "== after pictures"; ROUTE=sample.json GAP=1400 LIMIT=250000 bash $S/heavy.sh 1500 bash $S/mow/mow.sh z 1 kensington chelsea westminster fulham lewisham wapping
echo "== routing"; node test/test_channel_routing.js > $S/t_chan.log 2>&1; echo "exit $?"; tail -5 $S/t_chan.log; grep -c "KNOWN-FAILING" $S/t_chan.log
