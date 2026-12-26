cd /private/tmp/claude-501/s/618649730987/scratchpad; sleep 30; for i in $(seq 330); do if bash heavy.sh start > h3.log; then node live.mjs; bash heavy.sh stop; exit; fi; sleep 10; done; echo no turn
