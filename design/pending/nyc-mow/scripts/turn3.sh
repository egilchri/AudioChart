cd /private/tmp/claude-501/s/618649730987/scratchpad; V="bk-sunset-park:401 bk-sunset-park:467 bk-bed-stuy:449 hoboken:143 jersey-city:73 nj-fort-lee:613 qn-long-island-city:550 bk-williamsburg:241 bk-williamsburg:57 bk-williamsburg:8 bk-williamsburg:277 $1"
for i in $(seq 18); do grep -qi portsmouth /private/tmp/birdseye-heavy.lock/* 2>/dev/null && break; sleep 10; done   # Portsmouth goes first
for i in $(seq 330); do if bash heavy.sh start > h2.log; then node serve95.mjs live/www 8796 > s96.log 2>&1 & P=$!; trap "kill $P; bash heavy.sh stop" EXIT; cat h2.log; sleep 1
node pair.mjs old 8796 $V || exit; node mem.mjs; node pair.mjs new 8795 $V; node mem.mjs; uptime; exit; fi; sleep 10; done; echo no turn; tail -1 h2.log
