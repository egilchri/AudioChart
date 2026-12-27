cd /private/tmp/claude-501/s/618649730987/scratchpad; rm -rf gap8795 gap8796
for i in $(seq 120); do if bash heavy.sh start > h2.log; then node serve95.mjs live/www 8796 > s96.log 2>&1 & P=$!; trap "kill $P; bash heavy.sh stop" EXIT; sleep 1; node gap.mjs 8796; node gap.mjs 8795; exit; fi; sleep 5; done; echo no turn
